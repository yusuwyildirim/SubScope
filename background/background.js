/**
 * SubScope Background Service Worker
 * Handles scan orchestration and communication with popup
 */

// Import utility modules (Service Worker compatible)
try {
  importScripts(
    '../utils/domainParser.js',
    '../utils/deduplication.js',
    '../utils/categorizer.js'
  );
  console.log('[Background] Service worker started successfully');
  console.log('[Background] Utilities loaded:', {
    DomainParser: typeof DomainParser !== 'undefined',
    DeduplicationEngine: typeof DeduplicationEngine !== 'undefined',
    SubdomainCategorizer: typeof SubdomainCategorizer !== 'undefined'
  });
} catch (error) {
  console.error('[Background] Failed to load utilities:', error);
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Background] Received message:', request);
  
  if (request.action === 'startScan') {
    handleScan(request.domain)
      .then(results => sendResponse(results))
      .catch(error => {
        console.error('[Background] Scan error:', error);
        sendResponse({
          success: false,
          error: error.message
        });
      });
    
    // Keep channel open for async response
    return true;
  }
});

/**
 * Handle scan request
 * @param {string} domain - Domain to scan
 * @returns {Promise<Object>} Scan results
 */
async function handleScan(domain) {
  console.log('[Background] Starting scan for:', domain);
  
  try {
    // Validate domain using utility
    if (!DomainParser.isValidDomain(domain)) {
      throw new Error('Invalid domain format');
    }
    
    // Normalize domain
    const normalizedDomain = DomainParser.normalizeDomain(domain);
    console.log('[Background] Normalized domain:', normalizedDomain);
    
    // Fetch subdomains from all sources (only CORS-friendly sources)
    const sources = ['crt.sh', 'hackertarget', 'alienvault', 'certspotter'];
    const results = await fetchFromAllSources(normalizedDomain, sources);
    
    console.log('[Background] Raw results:', results.length);
    
    // Deduplicate using utility
    const deduplicator = new DeduplicationEngine();
    const uniqueSubdomains = deduplicator.deduplicate(results);
    console.log('[Background] After deduplication:', uniqueSubdomains.length);
    
    // Log deduplication stats
    const stats = deduplicator.getStats(results, uniqueSubdomains);
    console.log('[Background] Deduplication stats:', stats);
    
    // Categorize using utility
    const categorizer = new SubdomainCategorizer();
    const categorizedSubdomains = categorizer.categorizeMultiple(uniqueSubdomains);
    console.log('[Background] Categorization complete');
    
    // Log category stats
    const categoryStats = categorizer.getCategoryStats(categorizedSubdomains);
    console.log('[Background] Category distribution:', categoryStats);
    
    // Save to storage
    await saveToStorage(normalizedDomain, categorizedSubdomains, sources, stats);
    
    return {
      success: true,
      results: categorizedSubdomains,
      sources: sources,
      total: categorizedSubdomains.length,
      stats: stats,
      categoryStats: categoryStats
    };
    
  } catch (error) {
    console.error('[Background] Scan failed:', error);
    throw error;
  }
}

/**
 * Fetch subdomains from all sources
 * @param {string} domain - Domain to scan
 * @param {Array<string>} sources - Source names
 * @returns {Promise<Array>} Combined results
 */
async function fetchFromAllSources(domain, sources) {
  const fetchFunctions = {
    'crt.sh': fetchFromCrtSh,
    'hackertarget': fetchFromHackerTarget,
    'alienvault': fetchFromAlienVault,
    'certspotter': fetchFromCertspotter
  };
  
  // Fetch from all sources in parallel
  const promises = sources.map(async (sourceName) => {
    try {
      const fetchFunc = fetchFunctions[sourceName];
      if (!fetchFunc) {
        console.warn(`[Background] Unknown source: ${sourceName}`);
        return [];
      }
      
      console.log(`[Background] Fetching from ${sourceName}...`);
      const results = await fetchFunc(domain);
      console.log(`[Background] ${sourceName} returned ${results.length} subdomains`);
      
      // Add source metadata
      return results.map(subdomain => ({
        name: subdomain,
        source: sourceName
      }));
      
    } catch (error) {
      console.error(`[Background] ${sourceName} failed:`, error);
      return [];
    }
  });
  
  const results = await Promise.allSettled(promises);
  
  // Extract successful results
  const allSubdomains = results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value);
  
  return allSubdomains;
}

/**
 * Fetch subdomains from crt.sh
 * @param {string} domain - Domain to search
 * @returns {Promise<Array<string>>} Array of subdomains
 */
async function fetchFromCrtSh(domain) {
  const endpoint = `https://crt.sh/?q=%.${domain}&output=json`;
  const timeout = 45000; // Increased to 45 seconds for large domains
  const maxRetries = 2;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[crt.sh] Attempt ${attempt}/${maxRetries}...`);
      const response = await fetchWithTimeout(endpoint, timeout);
    
    if (!response.ok) {
      console.warn(`[crt.sh] HTTP ${response.status}: ${response.statusText}`);
      return [];
    }
    
    const data = await response.json();
    
    // Extract subdomains from name_value field
    const subdomains = new Set();
    
    // Limit processing for performance (first 1000 certs)
    const limitedData = data.slice(0, 1000);
    
    limitedData.forEach(cert => {
      if (cert.name_value) {
        const names = cert.name_value.split('\n');
        names.forEach(name => {
          const cleaned = name.trim().toLowerCase();
          // Remove wildcards
          const withoutWildcard = cleaned.replace(/^\*\./, '');
          if (withoutWildcard && withoutWildcard.endsWith(domain) && !withoutWildcard.includes('*')) {
            subdomains.add(withoutWildcard);
          }
        });
      }
    });
    
    console.log(`[crt.sh] Processed ${limitedData.length} certificates, found ${subdomains.size} unique subdomains`);
      return Array.from(subdomains);
      
    } catch (error) {
      console.error(`[crt.sh] Attempt ${attempt} failed:`, error.message);
      
      // If last attempt, return empty
      if (attempt === maxRetries) {
        console.warn('[crt.sh] All retries exhausted, returning empty results');
        return [];
      }
      
      // Wait before retry (exponential backoff)
      const waitTime = 2000 * attempt;
      console.log(`[crt.sh] Waiting ${waitTime}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
  
  return [];
}

/**
 * Fetch subdomains from HackerTarget
 * @param {string} domain - Domain to search
 * @returns {Promise<Array<string>>} Array of subdomains
 */
async function fetchFromHackerTarget(domain) {
  const endpoint = `https://api.hackertarget.com/hostsearch/?q=${domain}`;
  const timeout = 20000; // Increased to 20 seconds
  const maxRetries = 2;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[HackerTarget] Attempt ${attempt}/${maxRetries}...`);
      const response = await fetchWithTimeout(endpoint, timeout);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const text = await response.text();
    
    // Check for rate limit or error
    if (text.includes('error') || text.includes('limit')) {
      console.warn('[HackerTarget] Rate limit or error:', text);
      return [];
    }
    
    // Parse plain text format: subdomain,ip
    const lines = text.split('\n');
    const subdomains = [];
    
    lines.forEach(line => {
      const parts = line.trim().split(',');
      if (parts.length >= 1 && parts[0]) {
        const subdomain = parts[0].trim().toLowerCase();
        if (subdomain.endsWith(domain)) {
          subdomains.push(subdomain);
        }
      }
    });
    
      return subdomains;
      
    } catch (error) {
      console.error(`[HackerTarget] Attempt ${attempt} failed:`, error.message);
      
      // If last attempt, return empty
      if (attempt === maxRetries) {
        console.warn('[HackerTarget] All retries exhausted, returning empty results');
        return [];
      }
      
      // Wait before retry
      const waitTime = 1000 * attempt;
      console.log(`[HackerTarget] Waiting ${waitTime}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
  
  return [];
}

/**
 * Fetch subdomains from AlienVault OTX
 * @param {string} domain - Domain to search
 * @returns {Promise<Array<string>>} Array of subdomains
 */
async function fetchFromAlienVault(domain) {
  const endpoint = `https://otx.alienvault.com/api/v1/indicators/domain/${domain}/passive_dns`;
  const timeout = 20000; // Increased to 20 seconds
  const maxRetries = 2;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[AlienVault] Attempt ${attempt}/${maxRetries}...`);
      const response = await fetchWithTimeout(endpoint, timeout);
    
    if (!response.ok) {
      console.warn(`[AlienVault] HTTP ${response.status}: ${response.statusText}`);
      return [];
    }
    
    const data = await response.json();
    const subdomains = new Set();
    
    // AlienVault returns passive_dns array with hostname field
    if (data.passive_dns && Array.isArray(data.passive_dns)) {
      data.passive_dns.forEach(record => {
        if (record.hostname) {
          const hostname = record.hostname.trim().toLowerCase();
          // Only include if it ends with our domain
          if (hostname.endsWith(domain) && !hostname.includes('*')) {
            subdomains.add(hostname);
          }
        }
      });
    }
    
    console.log(`[AlienVault] Found ${subdomains.size} unique subdomains`);
      return Array.from(subdomains);
      
    } catch (error) {
      console.error(`[AlienVault] Attempt ${attempt} failed:`, error.message);
      
      // If last attempt, return empty
      if (attempt === maxRetries) {
        console.warn('[AlienVault] All retries exhausted, returning empty results');
        return [];
      }
      
      // Wait before retry
      const waitTime = 1500 * attempt;
      console.log(`[AlienVault] Waiting ${waitTime}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
  
  return [];
}

/**
 * Fetch subdomains from Certspotter
 * @param {string} domain - Domain to search
 * @returns {Promise<Array<string>>} Array of subdomains
 */
async function fetchFromCertspotter(domain) {
  const endpoint = `https://api.certspotter.com/v1/issuances?domain=${domain}&include_subdomains=true&expand=dns_names`;
  const timeout = 20000;
  const maxRetries = 2;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[Certspotter] Attempt ${attempt}/${maxRetries}...`);
      const response = await fetchWithTimeout(endpoint, timeout);
      
      if (!response.ok) {
        console.warn(`[Certspotter] HTTP ${response.status}: ${response.statusText}`);
        return [];
      }
      
      const data = await response.json();
      const subdomains = new Set();
      
      // Certspotter returns array of issuances with dns_names
      if (Array.isArray(data)) {
        data.forEach(issuance => {
          if (issuance.dns_names && Array.isArray(issuance.dns_names)) {
            issuance.dns_names.forEach(name => {
              const cleaned = name.trim().toLowerCase().replace(/^\*\./, '');
              if (cleaned && cleaned.endsWith(domain) && !cleaned.includes('*')) {
                subdomains.add(cleaned);
              }
            });
          }
        });
      }
      
      console.log(`[Certspotter] Found ${subdomains.size} unique subdomains`);
      return Array.from(subdomains);
      
    } catch (error) {
      console.error(`[Certspotter] Attempt ${attempt} failed:`, error.message);
      
      if (attempt === maxRetries) {
        console.warn('[Certspotter] All retries exhausted, returning empty results');
        return [];
      }
      
      const waitTime = 1000 * attempt;
      console.log(`[Certspotter] Waiting ${waitTime}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
  
  return [];
}

/**
 * Fetch subdomains from Shodan InternetDB
 * @param {string} domain - Domain to search
 * @returns {Promise<Array<string>>} Array of subdomains
 */
async function fetchFromShodan(domain) {
  // DEPRECATED: CORS policy blocks extension access
  console.warn('[Shodan] Deprecated - CORS policy blocks extension access');
  return [];
}

/**
 * Fetch subdomains from ThreatCrowd
 * @param {string} domain - Domain to search
 * @returns {Promise<Array<string>>} Array of subdomains
 */
async function fetchFromThreatCrowd(domain) {
  // DEPRECATED: CORS policy blocks extension access
  console.warn('[ThreatCrowd] Deprecated - CORS policy blocks extension access');
  return [];
}

/**
 * Fetch subdomains from URLScan.io
 * @param {string} domain - Domain to search
 * @returns {Promise<Array<string>>} Array of subdomains
 */
async function fetchFromUrlScan(domain) {
  // DEPRECATED: CORS policy blocks extension access
  console.warn('[URLScan] Deprecated - CORS policy blocks extension access');
  return [];
}

/**
 * Fetch subdomains from AnubisDB
 * @param {string} domain - Domain to search
 * @returns {Promise<Array<string>>} Array of subdomains
 */
async function fetchFromAnubisDB(domain) {
  // DEPRECATED: CORS issues, API no longer accessible from extensions
  // Keeping function for backward compatibility but returning empty
  console.warn('[AnubisDB] Deprecated - CORS policy blocks extension access');
  return [];
}

/**
 * Fetch subdomains from RapidDNS
 * @param {string} domain - Root domain to search
 * @returns {Promise<string[]>} Array of subdomains
 */
async function fetchFromRapidDNS(domain) {
  // DEPRECATED: Timeout issues with HTML parsing, unreliable for large domains
  console.warn('[RapidDNS] Deprecated - Use AlienVault or crt.sh instead');
  return [];
}

/**
 * Fetch subdomains from BufferOver
 * @param {string} domain - Root domain to search
 * @returns {Promise<string[]>} Array of subdomains
 */
async function fetchFromBufferOver(domain) {
  // DEPRECATED: API no longer reliably accessible, frequent failures
  console.warn('[BufferOver] Deprecated - API unstable');
  return [];
}

/**
 * Fetch with timeout
 * @param {string} url - URL to fetch
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<Response>} Fetch response
 */
async function fetchWithTimeout(url, timeout) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json, text/plain, */*'
      }
    });
    
    clearTimeout(timeoutId);
    return response;
    
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      throw new Error('Request timeout');
    }
    
    throw error;
  }
}

/**
 * Save scan results to storage
 * @param {string} domain - Domain that was scanned
 * @param {Array} results - Scan results
 * @param {Array} sources - Sources used
 * @param {Object} stats - Deduplication statistics
 */
async function saveToStorage(domain, results, sources, stats = {}) {
  try {
    await chrome.storage.local.set({
      lastScan: {
        domain: domain,
        results: results,
        sources: sources,
        timestamp: Date.now(),
        total: results.length,
        stats: stats
      }
    });
    
    console.log('[Background] Saved scan results to storage');
    
  } catch (error) {
    console.error('[Background] Failed to save to storage:', error);
  }
}

// Service worker installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('[Background] Extension installed/updated:', details.reason);
  
  if (details.reason === 'install') {
    console.log('[Background] First install - initializing...');
    // Initialize default settings if needed
  }
});
