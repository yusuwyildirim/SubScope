/**
 * Deduplication Engine
 * Advanced subdomain deduplication with normalization and source tracking
 * 
 * @module utils/deduplication
 * @author SubScope Team
 * @version 1.0.0
 */

/**
 * Deduplication Engine Class
 * Handles advanced deduplication with source attribution
 */
class DeduplicationEngine {
  constructor() {
    /**
     * @private
     * @type {Map<string, Object>}
     */
    this.seen = new Map();
    
    /**
     * @private
     * @type {Map<string, Array<string>>}
     */
    this.sourceMap = new Map();
  }

  /**
   * Normalize subdomain for comparison
   * Applies multiple normalization steps
   * 
   * @param {string} subdomain - Subdomain to normalize
   * @returns {string} Normalized subdomain
   * 
   * @example
   * normalize('WWW.Example.COM') // returns 'www.example.com'
   * normalize('https://example.com/') // returns 'example.com'
   */
  normalize(subdomain) {
    if (!subdomain || typeof subdomain !== 'string') {
      return '';
    }

    let normalized = subdomain;

    // 1. Trim whitespace
    normalized = normalized.trim();

    // 2. Convert to lowercase
    normalized = normalized.toLowerCase();

    // 3. Remove protocol
    normalized = normalized.replace(/^https?:\/\//, '');
    normalized = normalized.replace(/^ftp:\/\//, '');

    // 4. Remove trailing slash
    normalized = normalized.replace(/\/$/, '');

    // 5. Remove port number
    normalized = normalized.split(':')[0];

    // 6. Remove path
    normalized = normalized.split('/')[0];

    // 7. Remove query string
    normalized = normalized.split('?')[0];

    // 8. Remove fragment
    normalized = normalized.split('#')[0];

    // 9. Handle punycode (if needed)
    try {
      // Decode punycode domains (xn--)
      if (normalized.includes('xn--')) {
        // Basic punycode handling
        // For full support, would need punycode library
        console.log('[Deduplication] Punycode domain detected:', normalized);
      }
    } catch (e) {
      console.warn('[Deduplication] Punycode decode error:', e);
    }

    // 10. Remove multiple consecutive dots
    normalized = normalized.replace(/\.{2,}/g, '.');

    // 11. Remove leading/trailing dots
    normalized = normalized.replace(/^\.+|\.+$/g, '');

    return normalized;
  }

  /**
   * Deduplicate array of subdomains
   * Removes duplicates while preserving source information
   * 
   * @param {Array} subdomains - Array of subdomain objects or strings
   * @returns {Array} Deduplicated array with source attribution
   * 
   * @example
   * deduplicate([
   *   { name: 'www.example.com', source: 'crt.sh' },
   *   { name: 'WWW.EXAMPLE.COM', source: 'hackertarget' }
   * ])
   * // returns [{ name: 'www.example.com', sources: ['crt.sh', 'hackertarget'] }]
   */
  deduplicate(subdomains) {
    if (!Array.isArray(subdomains)) {
      console.error('[Deduplication] Input must be an array');
      return [];
    }

    // Reset state
    this.seen.clear();
    this.sourceMap.clear();

    // Process each subdomain
    subdomains.forEach(item => {
      // Handle both string and object formats
      let subdomain, source;
      
      if (typeof item === 'string') {
        subdomain = item;
        source = 'unknown';
      } else if (typeof item === 'object' && item.name) {
        subdomain = item.name;
        source = item.source || 'unknown';
      } else {
        console.warn('[Deduplication] Invalid item format:', item);
        return;
      }

      // Normalize subdomain
      const normalized = this.normalize(subdomain);

      if (!normalized) {
        console.warn('[Deduplication] Empty normalized subdomain:', subdomain);
        return;
      }

      // Check if already seen
      if (this.seen.has(normalized)) {
        // Add source to existing entry
        const sources = this.sourceMap.get(normalized) || [];
        if (!sources.includes(source)) {
          sources.push(source);
          this.sourceMap.set(normalized, sources);
        }
      } else {
        // New subdomain
        this.seen.set(normalized, {
          name: normalized,
          original: subdomain,
          firstSeen: Date.now()
        });
        this.sourceMap.set(normalized, [source]);
      }
    });

    // Build result array
    const result = [];
    
    for (const [normalized, data] of this.seen.entries()) {
      const sources = this.sourceMap.get(normalized) || [];
      
      result.push({
        name: normalized,
        source: sources[0], // Primary source
        sources: sources,   // All sources
        sourceCount: sources.length,
        firstSeen: data.firstSeen
      });
    }

    return result;
  }

  /**
   * Deduplicate with custom comparison function
   * Allows custom logic for determining duplicates
   * 
   * @param {Array} subdomains - Array of subdomains
   * @param {Function} compareFn - Custom comparison function
   * @returns {Array} Deduplicated array
   */
  deduplicateCustom(subdomains, compareFn) {
    if (!Array.isArray(subdomains)) {
      return [];
    }

    if (typeof compareFn !== 'function') {
      console.error('[Deduplication] compareFn must be a function');
      return this.deduplicate(subdomains);
    }

    const result = [];
    const seen = new Set();

    subdomains.forEach(item => {
      const key = compareFn(item);
      
      if (!seen.has(key)) {
        seen.add(key);
        result.push(item);
      }
    });

    return result;
  }

  /**
   * Merge multiple subdomain lists
   * Deduplicates across multiple sources
   * 
   * @param {Object} sourceLists - Object with source names as keys
   * @returns {Array} Merged and deduplicated array
   * 
   * @example
   * merge({
   *   'crt.sh': ['www.example.com', 'api.example.com'],
   *   'hackertarget': ['www.example.com', 'mail.example.com']
   * })
   */
  merge(sourceLists) {
    if (typeof sourceLists !== 'object' || sourceLists === null) {
      console.error('[Deduplication] sourceLists must be an object');
      return [];
    }

    const allSubdomains = [];

    // Convert to unified format
    for (const [source, subdomains] of Object.entries(sourceLists)) {
      if (!Array.isArray(subdomains)) {
        console.warn('[Deduplication] Invalid subdomain list for source:', source);
        continue;
      }

      subdomains.forEach(subdomain => {
        allSubdomains.push({
          name: subdomain,
          source: source
        });
      });
    }

    // Deduplicate
    return this.deduplicate(allSubdomains);
  }

  /**
   * Get statistics about deduplication
   * 
   * @param {Array} original - Original array
   * @param {Array} deduplicated - Deduplicated array
   * @returns {Object} Statistics object
   */
  getStats(original, deduplicated) {
    const originalCount = Array.isArray(original) ? original.length : 0;
    const deduplicatedCount = Array.isArray(deduplicated) ? deduplicated.length : 0;
    const removedCount = originalCount - deduplicatedCount;
    const removalRate = originalCount > 0 
      ? ((removedCount / originalCount) * 100).toFixed(2) 
      : 0;

    // Source distribution
    const sourceDistribution = {};
    if (Array.isArray(deduplicated)) {
      deduplicated.forEach(item => {
        if (item.sources && Array.isArray(item.sources)) {
          item.sources.forEach(source => {
            sourceDistribution[source] = (sourceDistribution[source] || 0) + 1;
          });
        }
      });
    }

    return {
      original: originalCount,
      deduplicated: deduplicatedCount,
      removed: removedCount,
      removalRate: removalRate + '%',
      sourceDistribution: sourceDistribution
    };
  }

  /**
   * Clear internal state
   */
  clear() {
    this.seen.clear();
    this.sourceMap.clear();
  }
}

/**
 * Helper function: Deduplicate simple array of strings
 * 
 * @param {Array<string>} subdomains - Array of subdomain strings
 * @returns {Array<string>} Deduplicated array
 */
function deduplicateSimple(subdomains) {
  if (!Array.isArray(subdomains)) {
    return [];
  }

  const engine = new DeduplicationEngine();
  const normalized = subdomains.map(s => engine.normalize(s));
  
  return [...new Set(normalized)].filter(s => s.length > 0);
}

/**
 * Helper function: Remove duplicates while preserving order
 * 
 * @param {Array} array - Array to deduplicate
 * @param {Function} keyFn - Function to extract comparison key
 * @returns {Array} Deduplicated array
 */
function deduplicateBy(array, keyFn) {
  if (!Array.isArray(array)) {
    return [];
  }

  const seen = new Set();
  const result = [];

  array.forEach(item => {
    const key = typeof keyFn === 'function' ? keyFn(item) : item;
    
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  });

  return result;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  // Node.js environment
  module.exports = {
    DeduplicationEngine,
    deduplicateSimple,
    deduplicateBy
  };
} else {
  // Browser/Service Worker environment (Chrome extension)
  const globalScope = typeof window !== 'undefined' ? window : self;
  globalScope.DeduplicationEngine = DeduplicationEngine;
  globalScope.deduplicateSimple = deduplicateSimple;
  globalScope.deduplicateBy = deduplicateBy;
}
