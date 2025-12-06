/**
 * Export Manager
 * Handles exporting subdomain data to various formats
 * 
 * @module utils/exportManager
 * @author SubScope Team
 * @version 1.0.0
 */

/**
 * Export Manager Class
 * Provides multiple export formats for subdomain data
 */
class ExportManager {
  constructor() {
    this.supportedFormats = ['txt', 'json', 'csv', 'markdown', 'html'];
  }

  /**
   * Export data to specified format
   * 
   * @param {Object} data - Scan data to export
   * @param {string} format - Export format (txt, json, csv, etc.)
   * @param {Object} options - Export options
   * @returns {Promise<string>} Exported content
   * 
   * @example
   * await export(scanData, 'json', { pretty: true })
   */
  async export(data, format, options = {}) {
    if (!data) {
      throw new Error('No data provided for export');
    }

    if (!this.supportedFormats.includes(format)) {
      throw new Error(`Unsupported format: ${format}. Supported: ${this.supportedFormats.join(', ')}`);
    }

    console.log(`[ExportManager] Exporting to ${format.toUpperCase()}...`);

    let content = '';

    switch (format) {
      case 'txt':
        content = this.exportTXT(data, options);
        break;
      case 'json':
        content = this.exportJSON(data, options);
        break;
      case 'csv':
        content = this.exportCSV(data, options);
        break;
      case 'markdown':
        content = this.exportMarkdown(data, options);
        break;
      case 'html':
        content = this.exportHTML(data, options);
        break;
      default:
        throw new Error(`Format ${format} not implemented`);
    }

    console.log(`[ExportManager] Export completed. Size: ${content.length} bytes`);
    return content;
  }

  /**
   * Export to plain text format
   * One subdomain per line
   * 
   * @param {Object} data - Scan data
   * @param {Object} options - Export options
   * @returns {string} Plain text content
   */
  exportTXT(data, options = {}) {
    const subdomains = data.results || data.subdomains || [];
    
    if (subdomains.length === 0) {
      return '# No subdomains found\n';
    }

    let content = '';

    // Add header if requested
    if (options.includeHeader !== false) {
      content += `# SubScope Export - ${data.domain || 'Unknown'}\n`;
      content += `# Generated: ${new Date().toISOString()}\n`;
      content += `# Total: ${subdomains.length} subdomains\n`;
      content += `#\n`;
    }

    // Add subdomains
    subdomains.forEach(item => {
      const subdomain = typeof item === 'string' ? item : item.name;
      content += subdomain + '\n';
    });

    return content;
  }

  /**
   * Export to JSON format
   * Full structured data
   * 
   * @param {Object} data - Scan data
   * @param {Object} options - Export options
   * @returns {string} JSON content
   */
  exportJSON(data, options = {}) {
    const exportData = {
      domain: data.domain || 'Unknown',
      timestamp: data.timestamp || Date.now(),
      generated: new Date().toISOString(),
      total: (data.results || data.subdomains || []).length,
      sources: data.sources || [],
      subdomains: (data.results || data.subdomains || []).map(item => {
        if (typeof item === 'string') {
          return { name: item };
        }
        return {
          name: item.name,
          category: item.category || 'Unknown',
          source: item.source || 'unknown',
          sources: item.sources || [item.source],
          confidence: item.categoryConfidence || item.confidence,
          firstSeen: item.firstSeen
        };
      }),
      metadata: {
        tool: 'SubScope',
        version: '1.0.0',
        format: 'json'
      }
    };

    const indent = options.pretty !== false ? 2 : 0;
    return JSON.stringify(exportData, null, indent);
  }

  /**
   * Export to CSV format
   * Comma-separated values
   * 
   * @param {Object} data - Scan data
   * @param {Object} options - Export options
   * @returns {string} CSV content
   */
  exportCSV(data, options = {}) {
    const subdomains = data.results || data.subdomains || [];
    
    if (subdomains.length === 0) {
      return 'subdomain,category,source,confidence\n';
    }

    let content = '';

    // Header row
    const headers = options.headers || ['subdomain', 'category', 'source', 'sources', 'confidence'];
    content += headers.join(',') + '\n';

    // Data rows
    subdomains.forEach(item => {
      const subdomain = typeof item === 'string' ? item : item.name;
      const category = item.category || 'Unknown';
      const source = item.source || 'unknown';
      const sources = item.sources ? item.sources.join(';') : source;
      const confidence = item.categoryConfidence || item.confidence || '';

      // Escape commas in values
      const row = [
        this.escapeCSV(subdomain),
        this.escapeCSV(category),
        this.escapeCSV(source),
        this.escapeCSV(sources),
        confidence
      ];

      content += row.join(',') + '\n';
    });

    return content;
  }

  /**
   * Export to Markdown format
   * Human-readable report
   * 
   * @param {Object} data - Scan data
   * @param {Object} options - Export options
   * @returns {string} Markdown content
   */
  exportMarkdown(data, options = {}) {
    const subdomains = data.results || data.subdomains || [];
    const domain = data.domain || 'Unknown';
    const sources = data.sources || [];

    let content = '';

    // Header
    content += `# SubScope Report - ${domain}\n\n`;
    content += `**Generated:** ${new Date().toLocaleString()}\n\n`;

    // Summary
    content += `## Summary\n\n`;
    content += `- **Total Subdomains:** ${subdomains.length}\n`;
    content += `- **Sources Used:** ${sources.length} (${sources.join(', ')})\n`;
    content += `- **Scan Date:** ${new Date(data.timestamp || Date.now()).toLocaleString()}\n\n`;

    // Category breakdown
    const categories = {};
    subdomains.forEach(item => {
      const category = item.category || 'Unknown';
      categories[category] = (categories[category] || 0) + 1;
    });

    content += `## Categories\n\n`;
    Object.entries(categories).sort((a, b) => b[1] - a[1]).forEach(([category, count]) => {
      content += `- **${category}:** ${count}\n`;
    });
    content += `\n`;

    // Subdomain list by category
    content += `## Subdomains by Category\n\n`;
    
    for (const [category, count] of Object.entries(categories).sort((a, b) => b[1] - a[1])) {
      content += `### ${category} (${count})\n\n`;
      
      const categorySubdomains = subdomains
        .filter(item => (item.category || 'Unknown') === category)
        .slice(0, options.maxPerCategory || 50); // Limit per category

      categorySubdomains.forEach(item => {
        const subdomain = typeof item === 'string' ? item : item.name;
        const source = item.source ? ` \`[${item.source}]\`` : '';
        content += `- ${subdomain}${source}\n`;
      });

      content += `\n`;
    }

    // Footer
    content += `---\n`;
    content += `*Generated by SubScope v1.0.0*\n`;

    return content;
  }

  /**
   * Export to HTML format
   * Professional HTML report
   * 
   * @param {Object} data - Scan data
   * @param {Object} options - Export options
   * @returns {string} HTML content
   */
  exportHTML(data, options = {}) {
    const subdomains = data.results || data.subdomains || [];
    const domain = data.domain || 'Unknown';
    const sources = data.sources || [];

    // Category stats
    const categories = {};
    subdomains.forEach(item => {
      const category = item.category || 'Unknown';
      categories[category] = (categories[category] || 0) + 1;
    });

    let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SubScope Report - ${this.escapeHTML(domain)}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      background: #f5f5f5;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      border-radius: 10px;
      margin-bottom: 30px;
    }
    .header h1 { margin: 0 0 10px 0; }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .stat-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .stat-label { color: #666; font-size: 14px; }
    .stat-value { font-size: 32px; font-weight: bold; color: #667eea; }
    .category-section {
      background: white;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .category-header {
      font-size: 20px;
      font-weight: bold;
      margin-bottom: 15px;
      color: #333;
    }
    .subdomain-list {
      list-style: none;
      padding: 0;
    }
    .subdomain-item {
      padding: 10px;
      border-bottom: 1px solid #eee;
      font-family: 'Courier New', monospace;
      font-size: 14px;
    }
    .subdomain-item:last-child { border-bottom: none; }
    .source-badge {
      background: #e3f2fd;
      color: #1976d2;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      margin-left: 10px;
    }
    .footer {
      text-align: center;
      color: #666;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #ddd;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🔍 SubScope Report</h1>
    <p><strong>Domain:</strong> ${this.escapeHTML(domain)}</p>
    <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
  </div>

  <div class="stats">
    <div class="stat-card">
      <div class="stat-label">Total Subdomains</div>
      <div class="stat-value">${subdomains.length}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Sources Used</div>
      <div class="stat-value">${sources.length}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Categories</div>
      <div class="stat-value">${Object.keys(categories).length}</div>
    </div>
  </div>
`;

    // Subdomains by category
    for (const [category, count] of Object.entries(categories).sort((a, b) => b[1] - a[1])) {
      html += `
  <div class="category-section">
    <div class="category-header">${this.escapeHTML(category)} (${count})</div>
    <ul class="subdomain-list">
`;
      
      const categorySubdomains = subdomains
        .filter(item => (item.category || 'Unknown') === category)
        .slice(0, options.maxPerCategory || 100);

      categorySubdomains.forEach(item => {
        const subdomain = typeof item === 'string' ? item : item.name;
        const source = item.source || '';
        html += `      <li class="subdomain-item">
        ${this.escapeHTML(subdomain)}
        ${source ? `<span class="source-badge">${this.escapeHTML(source)}</span>` : ''}
      </li>\n`;
      });

      html += `    </ul>
  </div>
`;
    }

    html += `
  <div class="footer">
    <p>Generated by <strong>SubScope v1.0.0</strong></p>
    <p>Passive Subdomain Discovery Tool</p>
  </div>
</body>
</html>`;

    return html;
  }

  /**
   * Download exported content as file
   * 
   * @param {string} content - File content
   * @param {string} format - File format
   * @param {string} domain - Domain name for filename
   */
  async download(content, format, domain = 'subdomains') {
    const filename = this.generateFilename(domain, format);
    const mimeType = this.getMimeType(format);

    try {
      // Create blob
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);

      // Try Chrome downloads API first, fallback to direct download
      if (typeof chrome !== 'undefined' && chrome.downloads) {
        await chrome.downloads.download({
          url: url,
          filename: filename,
          saveAs: true
        });
        console.log('[ExportManager] Download initiated via Chrome API:', filename);
      } else {
        // Fallback: Create invisible link and click it
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        console.log('[ExportManager] Download initiated via link:', filename);
      }

      // Cleanup
      setTimeout(() => URL.revokeObjectURL(url), 1000);

    } catch (error) {
      console.error('[ExportManager] Download failed:', error);
      throw error;
    }
  }

  /**
   * Generate filename
   * 
   * @private
   * @param {string} domain - Domain name
   * @param {string} format - File format
   * @returns {string} Filename
   */
  generateFilename(domain, format) {
    const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const cleanDomain = domain.replace(/[^a-z0-9]/gi, '_');
    return `subscope_${cleanDomain}_${timestamp}.${format}`;
  }

  /**
   * Get MIME type for format
   * 
   * @private
   * @param {string} format - File format
   * @returns {string} MIME type
   */
  getMimeType(format) {
    const mimeTypes = {
      txt: 'text/plain',
      json: 'application/json',
      csv: 'text/csv',
      markdown: 'text/markdown',
      md: 'text/markdown',
      html: 'text/html'
    };

    return mimeTypes[format] || 'text/plain';
  }

  /**
   * Escape CSV value
   * 
   * @private
   * @param {string} value - Value to escape
   * @returns {string} Escaped value
   */
  escapeCSV(value) {
    if (value === null || value === undefined) {
      return '';
    }

    const str = String(value);
    
    // If contains comma, quote, or newline, wrap in quotes
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }

    return str;
  }

  /**
   * Escape HTML
   * 
   * @private
   * @param {string} value - Value to escape
   * @returns {string} Escaped HTML
   */
  escapeHTML(value) {
    if (value === null || value === undefined) {
      return '';
    }

    const div = document.createElement('div');
    div.textContent = String(value);
    return div.innerHTML;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  // Node.js environment
  module.exports = { ExportManager };
} else {
  // Browser/Service Worker environment (Chrome extension)
  const globalScope = typeof window !== 'undefined' ? window : self;
  globalScope.ExportManager = ExportManager;
}
