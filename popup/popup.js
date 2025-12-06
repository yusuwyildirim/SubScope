/**
 * SubScope Popup Script
 * Handles UI interactions and communication with background script
 */

// DOM Elements
const domainInput = document.getElementById('domain-input');
const editDomainBtn = document.getElementById('edit-domain-btn');
const scanBtn = document.getElementById('scan-btn');
const scanBtnText = document.getElementById('scan-btn-text');
const loadingSection = document.getElementById('loading-section');
const loadingProgress = document.getElementById('loading-progress');
const resultsSection = document.getElementById('results-section');
const emptySection = document.getElementById('empty-section');
const errorSection = document.getElementById('error-section');
const errorMessage = document.getElementById('error-message');
const subdomainList = document.getElementById('subdomain-list');
const totalCount = document.getElementById('total-count');
const sourceCount = document.getElementById('source-count');
const scanTime = document.getElementById('scan-time');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const exportBtn = document.getElementById('export-btn');
const copyBtn = document.getElementById('copy-btn');
const settingsBtn = document.getElementById('settings-btn');

// State
let currentDomain = '';
let scanResults = [];
let isScanning = false;

/**
 * Initialize popup
 */
async function init() {
  console.log('[Popup] Initializing...');
  
  try {
    // Get current tab domain
    const domain = await getCurrentTabDomain();
    
    if (domain) {
      currentDomain = domain;
      domainInput.value = domain;
      console.log('[Popup] Current domain:', domain);
    } else {
      showError('Unable to detect domain from current tab');
    }
    
    // Load last scan results if available
    await loadLastScan();
    
    // Setup event listeners
    setupEventListeners();
    
  } catch (error) {
    console.error('[Popup] Initialization error:', error);
    showError('Failed to initialize popup');
  }
}

/**
 * Get domain from current active tab
 * @returns {Promise<string|null>} Domain name or null
 */
async function getCurrentTabDomain() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.url) {
      console.warn('[Popup] No active tab or URL');
      return null;
    }
    
    // Parse URL and extract hostname
    const url = new URL(tab.url);
    const hostname = url.hostname;
    
    // Validate domain (skip localhost, IPs, etc.)
    if (hostname === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
      console.warn('[Popup] Invalid domain:', hostname);
      return null;
    }
    
    // Extract root domain (remove subdomain)
    const parts = hostname.split('.');
    if (parts.length >= 2) {
      // Handle multi-level TLDs (co.uk, com.tr, etc.)
      const rootDomain = parts.slice(-2).join('.');
      return rootDomain;
    }
    
    return hostname;
    
  } catch (error) {
    console.error('[Popup] Error getting current tab domain:', error);
    return null;
  }
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
  // Scan button
  scanBtn.addEventListener('click', handleScan);
  
  // Edit domain button
  editDomainBtn.addEventListener('click', handleEditDomain);
  
  // Search input
  searchInput.addEventListener('input', handleSearch);
  
  // Category filter
  categoryFilter.addEventListener('change', handleCategoryFilter);
  
  // Export button
  exportBtn.addEventListener('click', handleExport);
  
  // Copy button
  copyBtn.addEventListener('click', handleCopyAll);
  
  // Settings button
  settingsBtn.addEventListener('click', handleSettings);
}

/**
 * Handle scan button click
 */
async function handleScan() {
  if (isScanning) {
    console.log('[Popup] Scan already in progress');
    return;
  }
  
  const domain = domainInput.value.trim();
  
  if (!domain) {
    showError('Please enter a domain');
    return;
  }
  
  console.log('[Popup] Starting scan for:', domain);
  
  // Update UI state
  isScanning = true;
  scanBtn.disabled = true;
  scanBtnText.textContent = '⏳ Scanning...';
  hideAllSections();
  loadingSection.classList.remove('hidden');
  loadingProgress.textContent = 'Initializing...';
  
  try {
    const startTime = Date.now();
    
    // Send message to background script
    const response = await chrome.runtime.sendMessage({
      action: 'startScan',
      domain: domain
    });
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(1);
    
    console.log('[Popup] Scan completed:', response);
    
    if (response.success) {
      scanResults = response.results || [];
      displayResults(scanResults, response.sources || [], duration);
    } else {
      showError(response.error || 'Scan failed');
    }
    
  } catch (error) {
    console.error('[Popup] Scan error:', error);
    showError('Failed to scan: ' + error.message);
  } finally {
    // Reset UI state
    isScanning = false;
    scanBtn.disabled = false;
    scanBtnText.textContent = '🔍 Start Scan';
  }
}

/**
 * Display scan results
 * @param {Array} subdomains - Array of subdomain objects
 * @param {Array} sources - Array of source names
 * @param {string} duration - Scan duration in seconds
 */
function displayResults(subdomains, sources, duration) {
  hideAllSections();
  
  if (subdomains.length === 0) {
    emptySection.classList.remove('hidden');
    return;
  }
  
  // Update stats
  totalCount.textContent = subdomains.length;
  sourceCount.textContent = sources.length;
  scanTime.textContent = duration + 's';
  
  // Populate category filter
  populateCategoryFilter(subdomains);
  
  // Render subdomain list
  renderSubdomains(subdomains);
  
  // Show results section
  resultsSection.classList.remove('hidden');
  
  // Enable export/copy buttons
  exportBtn.disabled = false;
  copyBtn.disabled = false;
}

/**
 * Render subdomain list
 * @param {Array} subdomains - Array of subdomain objects
 */
function renderSubdomains(subdomains) {
  subdomainList.innerHTML = '';
  
  subdomains.forEach(subdomain => {
    const item = document.createElement('div');
    item.className = 'subdomain-item';
    
    const name = document.createElement('div');
    name.className = 'subdomain-name';
    name.textContent = subdomain.name;
    
    const meta = document.createElement('div');
    meta.className = 'subdomain-meta';
    
    // Category badge
    if (subdomain.category) {
      const categoryBadge = document.createElement('span');
      categoryBadge.className = 'category-badge';
      categoryBadge.textContent = subdomain.category;
      meta.appendChild(categoryBadge);
    }
    
    // Source badge
    if (subdomain.source) {
      const sourceBadge = document.createElement('span');
      sourceBadge.className = 'source-badge';
      sourceBadge.textContent = subdomain.source;
      meta.appendChild(sourceBadge);
    }
    
    item.appendChild(name);
    item.appendChild(meta);
    
    // Click to copy
    item.addEventListener('click', () => {
      copyToClipboard(subdomain.name);
      showNotification('Copied: ' + subdomain.name, 'success');
    });
    
    subdomainList.appendChild(item);
  });
}

/**
 * Populate category filter dropdown
 * @param {Array} subdomains - Array of subdomain objects
 */
function populateCategoryFilter(subdomains) {
  const categories = new Set(['all']);
  
  subdomains.forEach(subdomain => {
    if (subdomain.category) {
      categories.add(subdomain.category);
    }
  });
  
  categoryFilter.innerHTML = '';
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category === 'all' ? 'All Categories' : category;
    categoryFilter.appendChild(option);
  });
}

/**
 * Handle search input
 */
function handleSearch(event) {
  const query = event.target.value.toLowerCase().trim();
  
  const filtered = scanResults.filter(subdomain => {
    return subdomain.name.toLowerCase().includes(query);
  });
  
  renderSubdomains(filtered);
}

/**
 * Handle category filter
 */
function handleCategoryFilter(event) {
  const category = event.target.value;
  
  const filtered = category === 'all' 
    ? scanResults 
    : scanResults.filter(s => s.category === category);
  
  renderSubdomains(filtered);
}

/**
 * Handle edit domain
 */
function handleEditDomain() {
  domainInput.readOnly = false;
  domainInput.focus();
  domainInput.select();
  
  editDomainBtn.textContent = '✓';
  
  const confirmEdit = () => {
    domainInput.readOnly = true;
    editDomainBtn.textContent = '✏️';
    currentDomain = domainInput.value.trim();
    domainInput.removeEventListener('blur', confirmEdit);
  };
  
  domainInput.addEventListener('blur', confirmEdit);
}

/**
 * Handle export button
 */
async function handleExport() {
  if (scanResults.length === 0) {
    showNotification('No data to export', 'error');
    return;
  }

  // Create export manager
  const exportManager = new ExportManager();

  // Show export format selection (simple prompt for now)
  const formats = ['txt', 'json', 'csv', 'markdown', 'html'];
  
  // Create simple modal for format selection
  const format = await showExportFormatDialog(formats);
  
  if (!format) {
    return; // User cancelled
  }

  try {
    // Prepare export data
    const exportData = {
      domain: currentDomain,
      timestamp: Date.now(),
      sources: Array.from(new Set(scanResults.map(s => s.source))),
      results: scanResults,
      subdomains: scanResults
    };

    // Export and download
    const content = await exportManager.export(exportData, format);
    await exportManager.download(content, format, currentDomain);
    
    showNotification(`✅ Exported ${scanResults.length} subdomains as ${format.toUpperCase()}`, 'success');
    
  } catch (error) {
    console.error('[Popup] Export error:', error);
    showError('Export failed: ' + error.message);
  }
}

/**
 * Show export format selection dialog
 * @param {Array<string>} formats - Available formats
 * @returns {Promise<string|null>} Selected format or null
 */
async function showExportFormatDialog(formats) {
  return new Promise((resolve) => {
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    `;

    // Create dialog
    const dialog = document.createElement('div');
    dialog.style.cssText = `
      background: #2a2a2a;
      border-radius: 8px;
      padding: 24px;
      min-width: 250px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;

    dialog.innerHTML = `
      <h3 style="margin: 0 0 16px 0; color: #e0e0e0;">Select Export Format</h3>
      <div id="format-buttons" style="display: flex; flex-direction: column; gap: 8px;">
        ${formats.map(fmt => `
          <button class="format-btn" data-format="${fmt}" style="
            padding: 12px;
            background: #333;
            border: 1px solid #444;
            border-radius: 6px;
            color: #e0e0e0;
            cursor: pointer;
            text-transform: uppercase;
            font-weight: 600;
            transition: all 0.2s;
          ">
            ${fmt.toUpperCase()}
          </button>
        `).join('')}
      </div>
      <button id="cancel-btn" style="
        margin-top: 12px;
        padding: 10px;
        width: 100%;
        background: #1a1a1a;
        border: 1px solid #444;
        border-radius: 6px;
        color: #999;
        cursor: pointer;
      ">Cancel</button>
    `;

    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    // Add hover effect
    const formatButtons = dialog.querySelectorAll('.format-btn');
    formatButtons.forEach(btn => {
      btn.addEventListener('mouseenter', () => {
        btn.style.background = '#667eea';
        btn.style.borderColor = '#667eea';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.background = '#333';
        btn.style.borderColor = '#444';
      });
      btn.addEventListener('click', () => {
        const format = btn.getAttribute('data-format');
        document.body.removeChild(overlay);
        resolve(format);
      });
    });

    // Cancel button
    dialog.querySelector('#cancel-btn').addEventListener('click', () => {
      document.body.removeChild(overlay);
      resolve(null);
    });

    // Click outside to cancel
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        document.body.removeChild(overlay);
        resolve(null);
      }
    });
  });
}

/**
 * Handle copy all button
 */
async function handleCopyAll() {
  const subdomainNames = scanResults.map(s => s.name).join('\n');
  await copyToClipboard(subdomainNames);
  showNotification(`Copied ${scanResults.length} subdomains to clipboard`, 'success');
}

/**
 * Handle settings button
 */
function handleSettings() {
  // Show settings info modal
  showSettingsDialog();
}

/**
 * Show settings dialog (temporary v1.0)
 */
function showSettingsDialog() {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  `;

  const dialog = document.createElement('div');
  dialog.style.cssText = `
    background: #2a2a2a;
    border-radius: 8px;
    padding: 24px;
    min-width: 300px;
    max-width: 400px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  `;

  dialog.innerHTML = `
    <h3 style="margin: 0 0 16px 0; color: #e0e0e0;">⚙️ Settings & Info</h3>
    <div style="color: #ccc; line-height: 1.6;">
      <p><strong>Version:</strong> 1.0.0</p>
      <p><strong>OSINT Sources:</strong> 4 CORS-friendly sources</p>
      <ul style="padding-left: 20px; margin: 8px 0; font-size: 13px;">
        <li>✅ crt.sh (Certificate Transparency Logs)</li>
        <li>✅ HackerTarget (DNS Enumeration API)</li>
        <li>✅ AlienVault OTX (Threat Intelligence)</li>
        <li>✅ Certspotter (Certificate Monitoring)</li>
      </ul>
      <p><strong>Categories:</strong> 15 types</p>
      <p><strong>Export Formats:</strong> TXT, JSON, CSV, Markdown, HTML</p>
      <p><strong>Scan Timeout:</strong> 45 seconds max, 2 retries per source</p>
      <hr style="border: 1px solid #444; margin: 16px 0;">
      <p style="font-size: 12px; color: #999;">
        <strong>Note:</strong> Shodan, ThreatCrowd, URLScan removed due to<br>
        CORS restrictions in Chrome extensions. Only APIs with CORS<br>
        support can be accessed directly from extensions.
      </p>
      <p style="font-size: 12px; color: #999;">
        <strong>Performance:</strong> All sources run in parallel with retry logic<br>
        for maximum reliability and speed.
      </p>
      <hr style="border: 1px solid #444; margin: 16px 0;">
      <p style="text-align: center; font-size: 13px; color: #667eea;">
        <strong>💻 Developed by</strong><br>
        <a href="https://github.com/yusuwyildirim" target="_blank" style="color: #667eea; text-decoration: none; font-weight: 600;">
          yusuwyildirim
        </a>
      </p>
    </div>
    <button id="close-settings-btn" style="
      margin-top: 16px;
      padding: 10px;
      width: 100%;
      background: #667eea;
      border: none;
      border-radius: 6px;
      color: white;
      cursor: pointer;
      font-weight: 600;
    ">Close</button>
  `;

  overlay.appendChild(dialog);
  document.body.appendChild(overlay);

  // Close button
  dialog.querySelector('#close-settings-btn').addEventListener('click', () => {
    document.body.removeChild(overlay);
  });

  // Click outside to close
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      document.body.removeChild(overlay);
    }
  });
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    console.log('[Popup] Copied to clipboard:', text);
  } catch (error) {
    console.error('[Popup] Failed to copy to clipboard:', error);
  }
}

/**
 * Show error message
 * @param {string} message - Error message
 */
function showError(message) {
  hideAllSections();
  errorSection.classList.remove('hidden');
  errorMessage.textContent = '❌ ' + message;
}

/**
 * Show notification (simple toast)
 * @param {string} message - Notification message
 * @param {string} type - Notification type: 'info', 'success', 'error'
 */
function showNotification(message, type = 'info') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  
  toast.textContent = message;
  toast.className = `toast ${type}`;
  
  // Show toast
  setTimeout(() => toast.classList.add('show'), 10);
  
  // Hide after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

/**
 * Hide all content sections
 */
function hideAllSections() {
  loadingSection.classList.add('hidden');
  resultsSection.classList.add('hidden');
  emptySection.classList.add('hidden');
  errorSection.classList.add('hidden');
}

/**
 * Load last scan results from storage
 */
async function loadLastScan() {
  try {
    const data = await chrome.storage.local.get(['lastScan']);
    
    if (data.lastScan && data.lastScan.domain === currentDomain) {
      console.log('[Popup] Loaded last scan results');
      scanResults = data.lastScan.results || [];
      
      if (scanResults.length > 0) {
        displayResults(
          scanResults, 
          data.lastScan.sources || [], 
          '(cached)'
        );
      }
    }
  } catch (error) {
    console.error('[Popup] Error loading last scan:', error);
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
