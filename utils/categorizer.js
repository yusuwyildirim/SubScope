/**
 * Subdomain Categorizer
 * Intelligent subdomain categorization based on keywords and patterns
 * 
 * @module utils/categorizer
 * @author SubScope Team
 * @version 1.0.0
 */

/**
 * Subdomain Categorizer Class
 * Provides advanced categorization with confidence scoring
 */
class SubdomainCategorizer {
  constructor() {
    /**
     * Category rules with keywords and patterns
     * @private
     */
    this.categoryRules = {
      'Web Services': {
        icon: '🌐',
        keywords: ['www', 'web', 'website', 'portal', 'app', 'dashboard', 'home', 'main'],
        patterns: [/^www\d*\./, /^web\d*\./],
        weight: 1.0
      },
      'API Services': {
        icon: '🔌',
        keywords: ['api', 'rest', 'graphql', 'mobile-api', 'webservice', 'ws'],
        patterns: [/^api[-.]?v?\d*\./, /^rest\./, /^graphql\./],
        weight: 1.0
      },
      'Mail Services': {
        icon: '📧',
        keywords: ['mail', 'smtp', 'imap', 'pop3', 'pop', 'webmail', 'mx', 'mx1', 'mx2', 'email'],
        patterns: [/^mail\d*\./, /^smtp\d*\./, /^mx\d+\./, /^pop\d*\./],
        weight: 1.0
      },
      'Development': {
        icon: '💻',
        keywords: ['dev', 'test', 'testing', 'staging', 'stage', 'demo', 'sandbox', 'qa', 'uat', 'preview'],
        patterns: [/^dev[-.]/, /^test[-.]/, /^staging[-.]/, /^qa[-.]/, /^uat[-.]/, /[-.]dev\./, /[-.]test\./],
        weight: 0.9
      },
      'Production': {
        icon: '🚀',
        keywords: ['prod', 'production', 'live', 'release'],
        patterns: [/^prod[-.]/, /^production[-.]/, /[-.]prod\./, /[-.]production\./],
        weight: 1.0
      },
      'Admin Panels': {
        icon: '🔐',
        keywords: ['admin', 'panel', 'dashboard', 'manage', 'management', 'control', 'cpanel', 'backend'],
        patterns: [/^admin[-.]/, /^panel[-.]/, /^manage[-.]/, /^control[-.]/, /^backend[-.]/, /[-.]admin\./],
        weight: 1.0
      },
      'CDN & Assets': {
        icon: '📦',
        keywords: ['cdn', 'static', 'assets', 'media', 'img', 'images', 'image', 'uploads', 'files', 'content', 'resources'],
        patterns: [/^cdn\d*\./, /^static[-.]/, /^assets[-.]/, /^media[-.]/, /^img\d*\./, /^images?\./],
        weight: 0.9
      },
      'Database': {
        icon: '🗄️',
        keywords: ['db', 'database', 'mysql', 'postgres', 'postgresql', 'mongo', 'mongodb', 'redis', 'sql'],
        patterns: [/^db\d*\./, /^database[-.]/, /^mysql[-.]/, /^postgres[-.]/, /^mongo[-.]/, /^redis[-.]/, /[-.]db\./],
        weight: 0.8
      },
      'Mobile': {
        icon: '📱',
        keywords: ['mobile', 'ios', 'android', 'm.', 'app'],
        patterns: [/^m\./, /^mobile[-.]/, /^ios[-.]/, /^android[-.]/, /^app[-.]mobile/],
        weight: 0.9
      },
      'Infrastructure': {
        icon: '🔧',
        keywords: ['vpn', 'firewall', 'router', 'gateway', 'proxy', 'ns', 'ns1', 'ns2', 'dns', 'nameserver'],
        patterns: [/^vpn\d*\./, /^ns\d+\./, /^dns\d*\./, /^proxy\d*\./, /^gateway\d*\./],
        weight: 0.8
      },
      'Monitoring': {
        icon: '📊',
        keywords: ['monitor', 'monitoring', 'grafana', 'prometheus', 'kibana', 'metrics', 'logs', 'logging', 'analytics'],
        patterns: [/^monitor[-.]/, /^grafana\./, /^prometheus\./, /^kibana\./, /^metrics[-.]/, /^logs?\./],
        weight: 0.8
      },
      'Security': {
        icon: '🛡️',
        keywords: ['siem', 'waf', 'ids', 'ips', 'security', 'secure', 'auth', 'sso', 'oauth'],
        patterns: [/^waf\./, /^siem\./, /^security[-.]/, /^auth[-.]/, /^sso\./, /^oauth\./],
        weight: 0.9
      },
      'Payment': {
        icon: '💳',
        keywords: ['pay', 'payment', 'checkout', 'billing', 'shop', 'store', 'cart', 'ecommerce'],
        patterns: [/^pay[-.]/, /^payment[-.]/, /^checkout\./, /^shop\./, /^store\./],
        weight: 0.9
      },
      'Cloud Services': {
        icon: '☁️',
        keywords: ['aws', 'azure', 'gcp', 'cloud', 's3', 'ec2', 'lambda'],
        patterns: [/^aws[-.]/, /^azure[-.]/, /^gcp[-.]/, /^cloud[-.]/, /\.s3\./, /\.ec2\./],
        weight: 0.8
      },
      'Internal Services': {
        icon: '🏢',
        keywords: ['intranet', 'internal', 'corp', 'corporate', 'private', 'local', 'office'],
        patterns: [/^intranet\./, /^internal[-.]/, /^corp[-.]/, /^private[-.]/, /[-.]internal\./],
        weight: 0.7
      }
    };

    /**
     * Default category for unmatched subdomains
     */
    this.defaultCategory = {
      name: 'Unknown',
      icon: '❓',
      confidence: 0
    };
  }

  /**
   * Categorize a single subdomain
   * Returns category with confidence score
   * 
   * @param {string} subdomain - Subdomain to categorize
   * @returns {Object} Category object with confidence
   * 
   * @example
   * categorize('api.example.com')
   * // returns { category: 'API Services', icon: '🔌', confidence: 1.0 }
   */
  categorize(subdomain) {
    if (!subdomain || typeof subdomain !== 'string') {
      return this.defaultCategory;
    }

    const normalized = subdomain.toLowerCase().trim();
    const matches = [];

    // Check each category
    for (const [categoryName, rules] of Object.entries(this.categoryRules)) {
      let score = 0;
      let matchCount = 0;

      // Check keywords
      for (const keyword of rules.keywords) {
        if (normalized.includes(keyword)) {
          score += 1.0 * rules.weight;
          matchCount++;
        }
      }

      // Check patterns (regex)
      for (const pattern of rules.patterns) {
        if (pattern.test(normalized)) {
          score += 1.5 * rules.weight; // Patterns have higher weight
          matchCount++;
        }
      }

      // If matches found, add to candidates
      if (score > 0) {
        matches.push({
          category: categoryName,
          icon: rules.icon,
          score: score,
          matchCount: matchCount,
          confidence: this.calculateConfidence(score, matchCount)
        });
      }
    }

    // If no matches, return default
    if (matches.length === 0) {
      return this.defaultCategory;
    }

    // Sort by score (descending) and return best match
    matches.sort((a, b) => b.score - a.score);
    
    return {
      category: matches[0].category,
      icon: matches[0].icon,
      confidence: matches[0].confidence,
      alternativeCategories: matches.slice(1, 3) // Top 2 alternatives
    };
  }

  /**
   * Calculate confidence score (0-1)
   * 
   * @private
   * @param {number} score - Raw match score
   * @param {number} matchCount - Number of matches
   * @returns {number} Confidence between 0 and 1
   */
  calculateConfidence(score, matchCount) {
    // Higher score and match count = higher confidence
    let confidence = Math.min(score / 3, 1.0); // Max out at score 3
    
    // Boost for multiple matches
    if (matchCount > 1) {
      confidence = Math.min(confidence * 1.2, 1.0);
    }

    return parseFloat(confidence.toFixed(2));
  }

  /**
   * Categorize multiple subdomains
   * 
   * @param {Array} subdomains - Array of subdomain strings or objects
   * @returns {Array} Array with category information added
   * 
   * @example
   * categorizeMultiple(['api.example.com', 'www.example.com'])
   * // returns [
   * //   { name: 'api.example.com', category: 'API Services', icon: '🔌' },
   * //   { name: 'www.example.com', category: 'Web Services', icon: '🌐' }
   * // ]
   */
  categorizeMultiple(subdomains) {
    if (!Array.isArray(subdomains)) {
      console.error('[Categorizer] Input must be an array');
      return [];
    }

    return subdomains.map(item => {
      // Handle both string and object formats
      const subdomain = typeof item === 'string' ? item : item.name;
      const categoryInfo = this.categorize(subdomain);

      // Return object with category info
      if (typeof item === 'object') {
        return {
          ...item,
          category: categoryInfo.category,
          categoryIcon: categoryInfo.icon,
          categoryConfidence: categoryInfo.confidence
        };
      } else {
        return {
          name: subdomain,
          category: categoryInfo.category,
          categoryIcon: categoryInfo.icon,
          categoryConfidence: categoryInfo.confidence
        };
      }
    });
  }

  /**
   * Get category statistics
   * 
   * @param {Array} categorizedSubdomains - Array of categorized subdomains
   * @returns {Object} Statistics by category
   * 
   * @example
   * getCategoryStats(categorized)
   * // returns { 'API Services': 15, 'Web Services': 25, ... }
   */
  getCategoryStats(categorizedSubdomains) {
    if (!Array.isArray(categorizedSubdomains)) {
      return {};
    }

    const stats = {};

    categorizedSubdomains.forEach(item => {
      const category = item.category || 'Unknown';
      stats[category] = (stats[category] || 0) + 1;
    });

    return stats;
  }

  /**
   * Filter subdomains by category
   * 
   * @param {Array} categorizedSubdomains - Array of categorized subdomains
   * @param {string} category - Category name to filter
   * @returns {Array} Filtered subdomains
   */
  filterByCategory(categorizedSubdomains, category) {
    if (!Array.isArray(categorizedSubdomains) || !category) {
      return [];
    }

    return categorizedSubdomains.filter(item => 
      item.category === category
    );
  }

  /**
   * Get all available categories
   * 
   * @returns {Array} Array of category objects
   */
  getAllCategories() {
    const categories = Object.entries(this.categoryRules).map(([name, rules]) => ({
      name: name,
      icon: rules.icon,
      keywords: rules.keywords.length,
      patterns: rules.patterns.length
    }));

    // Add default category
    categories.push({
      name: 'Unknown',
      icon: '❓',
      keywords: 0,
      patterns: 0
    });

    return categories;
  }

  /**
   * Add custom category rule
   * 
   * @param {string} name - Category name
   * @param {Object} rules - Category rules
   */
  addCategory(name, rules) {
    if (!name || typeof rules !== 'object') {
      console.error('[Categorizer] Invalid category definition');
      return;
    }

    this.categoryRules[name] = {
      icon: rules.icon || '📌',
      keywords: rules.keywords || [],
      patterns: rules.patterns || [],
      weight: rules.weight || 1.0
    };

    console.log('[Categorizer] Added custom category:', name);
  }

  /**
   * Remove category rule
   * 
   * @param {string} name - Category name to remove
   */
  removeCategory(name) {
    if (this.categoryRules[name]) {
      delete this.categoryRules[name];
      console.log('[Categorizer] Removed category:', name);
    }
  }
}

/**
 * Helper function: Quick categorization for single subdomain
 * 
 * @param {string} subdomain - Subdomain to categorize
 * @returns {string} Category name
 */
function quickCategorize(subdomain) {
  const categorizer = new SubdomainCategorizer();
  const result = categorizer.categorize(subdomain);
  return result.category || 'Unknown';
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  // Node.js environment
  module.exports = {
    SubdomainCategorizer,
    quickCategorize
  };
} else {
  // Browser/Service Worker environment (Chrome extension)
  const globalScope = typeof window !== 'undefined' ? window : self;
  globalScope.SubdomainCategorizer = SubdomainCategorizer;
  globalScope.quickCategorize = quickCategorize;
}
