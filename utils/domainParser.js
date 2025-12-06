/**
 * Domain Parser Utility
 * Handles domain extraction, validation, and normalization
 * 
 * @module utils/domainParser
 * @author SubScope Team
 * @version 1.0.0
 */

/**
 * Multi-level TLD list (common ones)
 * For domains like example.co.uk, example.com.tr
 */
const MULTI_LEVEL_TLDS = [
  'co.uk', 'co.jp', 'co.za', 'co.nz', 'co.kr', 'co.in',
  'com.au', 'com.br', 'com.cn', 'com.mx', 'com.tr', 'com.ar',
  'gov.uk', 'gov.au', 'gov.br',
  'ac.uk', 'ac.jp', 'ac.kr',
  'org.uk', 'net.uk',
  'edu.au', 'edu.cn'
];

/**
 * Extract root domain from URL or hostname
 * Handles subdomains and multi-level TLDs correctly
 * 
 * @param {string} urlOrHostname - URL or hostname to parse
 * @returns {string|null} Root domain or null if invalid
 * 
 * @example
 * extractRootDomain('https://www.api.example.com') // returns 'example.com'
 * extractRootDomain('mail.example.co.uk') // returns 'example.co.uk'
 * extractRootDomain('http://localhost') // returns null
 */
function extractRootDomain(urlOrHostname) {
  if (!urlOrHostname || typeof urlOrHostname !== 'string') {
    console.warn('[DomainParser] Invalid input:', urlOrHostname);
    return null;
  }

  try {
    let hostname = urlOrHostname;

    // If it's a URL, extract hostname
    if (urlOrHostname.includes('://')) {
      try {
        const url = new URL(urlOrHostname);
        hostname = url.hostname;
      } catch (e) {
        console.warn('[DomainParser] Invalid URL:', urlOrHostname);
        return null;
      }
    }

    // Normalize
    hostname = hostname.toLowerCase().trim();

    // Remove port if exists
    hostname = hostname.split(':')[0];

    // Check for localhost or IP addresses
    if (hostname === 'localhost' || 
        hostname === '127.0.0.1' ||
        /^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
      console.warn('[DomainParser] Localhost or IP address:', hostname);
      return null;
    }

    // Split into parts
    const parts = hostname.split('.');

    if (parts.length < 2) {
      console.warn('[DomainParser] Invalid domain structure:', hostname);
      return null;
    }

    // Check for multi-level TLD
    const lastTwoParts = parts.slice(-2).join('.');
    if (MULTI_LEVEL_TLDS.includes(lastTwoParts)) {
      // Multi-level TLD: example.co.uk
      if (parts.length >= 3) {
        return parts.slice(-3).join('.');
      }
      return hostname;
    }

    // Standard TLD: example.com
    return parts.slice(-2).join('.');

  } catch (error) {
    console.error('[DomainParser] Extraction error:', error);
    return null;
  }
}

/**
 * Validate domain format
 * Checks for valid domain structure and characters
 * 
 * @param {string} domain - Domain to validate
 * @returns {boolean} True if valid, false otherwise
 * 
 * @example
 * isValidDomain('example.com') // returns true
 * isValidDomain('exam ple.com') // returns false
 * isValidDomain('localhost') // returns false
 */
function isValidDomain(domain) {
  if (!domain || typeof domain !== 'string') {
    return false;
  }

  // Trim and lowercase
  domain = domain.trim().toLowerCase();

  // Length check (max 253 characters for full domain)
  if (domain.length === 0 || domain.length > 253) {
    return false;
  }

  // Check for invalid characters
  // Only alphanumeric, dots, and hyphens allowed
  if (!/^[a-z0-9.-]+$/.test(domain)) {
    return false;
  }

  // Check for dangerous characters
  if (/[<>"'`\s]/.test(domain)) {
    return false;
  }

  // Must have at least one dot
  if (!domain.includes('.')) {
    return false;
  }

  // Split into parts
  const parts = domain.split('.');

  // Each part must be valid
  for (const part of parts) {
    // Part must not be empty
    if (part.length === 0) {
      return false;
    }

    // Part must not exceed 63 characters
    if (part.length > 63) {
      return false;
    }

    // Part must not start or end with hyphen
    if (part.startsWith('-') || part.endsWith('-')) {
      return false;
    }

    // TLD (last part) must not be all numbers
    if (part === parts[parts.length - 1] && /^\d+$/.test(part)) {
      return false;
    }
  }

  // Valid domain regex (comprehensive)
  const domainRegex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/;
  
  return domainRegex.test(domain);
}

/**
 * Normalize domain
 * Removes www, protocol, trailing slashes, ports
 * 
 * @param {string} domain - Domain to normalize
 * @returns {string} Normalized domain
 * 
 * @example
 * normalizeDomain('https://www.example.com/') // returns 'example.com'
 * normalizeDomain('EXAMPLE.COM') // returns 'example.com'
 */
function normalizeDomain(domain) {
  if (!domain || typeof domain !== 'string') {
    return '';
  }

  let normalized = domain.trim().toLowerCase();

  // Remove protocol
  normalized = normalized.replace(/^https?:\/\//, '');

  // Remove trailing slash
  normalized = normalized.replace(/\/$/, '');

  // Remove port
  normalized = normalized.split(':')[0];

  // Remove www prefix (optional)
  normalized = normalized.replace(/^www\./, '');

  // Remove path if exists
  normalized = normalized.split('/')[0];

  // Remove query string if exists
  normalized = normalized.split('?')[0];

  return normalized;
}

/**
 * Extract subdomain from full domain name
 * Returns the subdomain part only
 * 
 * @param {string} fullDomain - Full domain including subdomain
 * @param {string} rootDomain - Root domain
 * @returns {string|null} Subdomain part or null
 * 
 * @example
 * extractSubdomain('api.example.com', 'example.com') // returns 'api'
 * extractSubdomain('www.api.example.com', 'example.com') // returns 'www.api'
 */
function extractSubdomain(fullDomain, rootDomain) {
  if (!fullDomain || !rootDomain) {
    return null;
  }

  fullDomain = fullDomain.toLowerCase().trim();
  rootDomain = rootDomain.toLowerCase().trim();

  // If they're the same, no subdomain
  if (fullDomain === rootDomain) {
    return null;
  }

  // Check if fullDomain ends with rootDomain
  if (!fullDomain.endsWith(rootDomain)) {
    return null;
  }

  // Extract subdomain part
  const subdomain = fullDomain.slice(0, -(rootDomain.length + 1)); // +1 for the dot

  return subdomain || null;
}

/**
 * Check if domain is wildcard
 * 
 * @param {string} domain - Domain to check
 * @returns {boolean} True if wildcard
 * 
 * @example
 * isWildcardDomain('*.example.com') // returns true
 * isWildcardDomain('example.com') // returns false
 */
function isWildcardDomain(domain) {
  if (!domain || typeof domain !== 'string') {
    return false;
  }

  return domain.trim().startsWith('*.');
}

/**
 * Remove wildcard from domain
 * 
 * @param {string} domain - Domain with potential wildcard
 * @returns {string} Domain without wildcard
 * 
 * @example
 * removeWildcard('*.example.com') // returns 'example.com'
 * removeWildcard('example.com') // returns 'example.com'
 */
function removeWildcard(domain) {
  if (!domain || typeof domain !== 'string') {
    return '';
  }

  return domain.trim().replace(/^\*\./, '');
}

/**
 * Get TLD from domain
 * 
 * @param {string} domain - Domain name
 * @returns {string|null} TLD or null
 * 
 * @example
 * getTLD('example.com') // returns 'com'
 * getTLD('example.co.uk') // returns 'co.uk'
 */
function getTLD(domain) {
  if (!domain || typeof domain !== 'string') {
    return null;
  }

  const parts = domain.toLowerCase().trim().split('.');

  if (parts.length < 2) {
    return null;
  }

  // Check for multi-level TLD
  const lastTwoParts = parts.slice(-2).join('.');
  if (MULTI_LEVEL_TLDS.includes(lastTwoParts)) {
    return lastTwoParts;
  }

  // Standard TLD
  return parts[parts.length - 1];
}

/**
 * Count subdomain depth
 * 
 * @param {string} fullDomain - Full domain
 * @param {string} rootDomain - Root domain
 * @returns {number} Depth level
 * 
 * @example
 * getSubdomainDepth('api.example.com', 'example.com') // returns 1
 * getSubdomainDepth('v1.api.example.com', 'example.com') // returns 2
 */
function getSubdomainDepth(fullDomain, rootDomain) {
  const subdomain = extractSubdomain(fullDomain, rootDomain);
  
  if (!subdomain) {
    return 0;
  }

  return subdomain.split('.').length;
}

// Export functions for use in other modules
// In Chrome extension, we'll use this as a global object
if (typeof module !== 'undefined' && module.exports) {
  // Node.js environment (for testing)
  module.exports = {
    extractRootDomain,
    isValidDomain,
    normalizeDomain,
    extractSubdomain,
    isWildcardDomain,
    removeWildcard,
    getTLD,
    getSubdomainDepth
  };
} else {
  // Browser/Service Worker environment (Chrome extension)
  const globalScope = typeof window !== 'undefined' ? window : self;
  globalScope.DomainParser = {
    extractRootDomain,
    isValidDomain,
    normalizeDomain,
    extractSubdomain,
    isWildcardDomain,
    removeWildcard,
    getTLD,
    getSubdomainDepth
  };
}
