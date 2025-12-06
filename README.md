<div align="center">
  <img src="Logo/SubScope-Logo-PNG.png" alt="SubScope Logo" width="200"/>
  
  # SubScope
  
  **Passive OSINT Subdomain Discovery - Chrome Extension**
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![Version](https://img.shields.io/badge/version-1.0.0-green)](https://github.com/yusuwyildirim/SubScope)
  [![Chrome](https://img.shields.io/badge/Chrome-Extension-blue)](https://chrome.google.com/webstore)
  
  <p align="center">
    <i>Discover subdomains from 4 reliable OSINT sources - No active scanning, just passive intelligence</i>
  </p>
</div>

---

## 🎯 Features

SubScope is a lightweight and powerful Chrome extension that performs subdomain discovery using passive OSINT sources. It collects subdomain information from public sources **without sending any requests** to the target system.

### 🔍 4 Reliable OSINT Sources
- **crt.sh** - Certificate Transparency Logs (SSL certificate records)
- **HackerTarget** - DNS Enumeration API (DNS records)
- **AlienVault OTX** - Threat Intelligence Platform
- **Certspotter** - Certificate Monitoring

### 🚀 Performance & Reliability
- **Parallel scanning** - All sources run simultaneously
- **Retry mechanism** - Each source retries 2 times (exponential backoff)
- **Smart timeout** - 45-second timeout, optimized for large domains
- **Graceful degradation** - Other sources continue even if one fails

### 📊 Smart Data Processing
- **15 Category Classification** - Auto-categorizes subdomains
  - API, CDN, Cloud Services, Database, Development, Email, File Transfer, Mail
  - Monitoring, Payment, Production, Security, Staging, Storage, Test
- **Deduplication Engine** - Intelligently removes duplicates
- **Source tracking** - Shows which source each subdomain came from

### 💾 5 Export Formats
Download discovered subdomains in your preferred format:
- **TXT** - Simple line-by-line list
- **JSON** - Structured data (for API integration)
- **CSV** - For Excel/Sheets (subdomain, category, source)
- **Markdown** - Formatted table for documentation
- **HTML** - Professional report that opens in browser

### ⚙️ User-Friendly Interface
- **Dark theme** - Reduces eye strain
- **Real-time statistics** - Total, source count, time
- **Category filtering** - Subdomain list in 15 categories
- **Quick copy** - Copy to clipboard with one click
- **Domain editor** - Change active domain and start new scan

---

## 📦 Installation

### From Chrome Web Store (Coming Soon)
1. Search for "SubScope" on [Chrome Web Store](https://chrome.google.com/webstore)
2. Click **Add to Chrome** button
3. SubScope icon will appear in toolbar

### Manual Installation (Developer)
```bash
# Clone the repo
git clone https://github.com/yusuwyildirim/SubScope.git
cd SubScope
```

1. Open `chrome://extensions/` in Chrome
2. Enable **Developer mode** (top right)
3. Click **Load unpacked** → Select `SubScope/SubScope/` folder
4. ✅ Extension installed!

---

## 🎬 Usage

### Quick Start
1. Open any website (e.g., `tesla.com`)
2. Click **SubScope** icon in toolbar
3. Domain is auto-detected, click **Start Scan** button
4. Results will appear in 15-45 seconds!

### Use Cases

**🛡️ Bug Bounty & Security Research**
```bash
# Amazon.com scan
Total Found: 818 subdomains
Time: 15.7s
Sources: 4/4 successful

# Tesla.com scan
Total Found: 377 subdomains
Time: 32.0s
Sources: 4/4 successful
```
- Attack surface mapping
- Subdomain takeover detection
- Forgotten subdomain discovery

**🔎 Reconnaissance**
- Target organization infrastructure analysis
- CDN and cloud provider detection
- API endpoint discovery
- Development/staging environment detection

**📊 Competitor Analysis**
- Competitor subdomain analysis
- Technology stack detection
- Infrastructure footprint mapping

**🎓 Education & Learning**
- Learning OSINT techniques
- Subdomain enumeration practice
- Chrome extension development example

---

## 📊 Test Results

| Domain | Subdomain Count | Scan Time | Sources | Status |
|--------|-----------------|-----------|---------|--------|
| **tesla.com** | 377 | 32.0s | 4/4 | ✅ Success |
| **spotify.com** | 142 | 32.1s | 4/4 | ✅ Success |
| **netflix.com** | 322 | 1.9s | 4/4 | ✅ Success |
| **amazon.com** | 818 | 15.7s | 4/4 | ✅ Success |
| **google.com** | 500+ | 45.0s | 4/4 | ✅ Success |
| **github.com** | 200+ | 25.0s | 4/4 | ✅ Success |

**Average Success Rate:** 100% (All sources are CORS-friendly)

---

## 🛠️ Technical Details

### Architecture
```
SubScope/
├── manifest.json                  # Manifest V3 config
├── background/
│   └── background.js              # Service Worker (scan orchestration)
├── popup/
│   ├── popup.html                 # Main popup UI
│   ├── popup.js                   # UI logic + messaging
│   └── popup.css                  # Dark theme styling
├── utils/
│   ├── domainParser.js            # Domain validation & normalization
│   ├── deduplication.js           # Smart deduplication engine
│   ├── categorizer.js             # 15-category classifier
│   └── exportManager.js           # 5-format export handler
├── icons/                         # Extension icons (16x16, 48x48, 128x128)
└── docs/                          # Documentation & PRD
```

### Technologies
- **Manifest V3** - Chrome Extension API (modern security model)
- **Service Worker** - Background processing (scan orchestration)
- **Vanilla JavaScript** - Framework-free, lightweight (0 dependencies)
- **Chrome Storage API** - Scan cache & persistence
- **OSINT APIs** - 4 public API integrations

### Data Flow
```
[Popup] → chrome.runtime.sendMessage → [Service Worker]
                                            ↓
                                    Parallel OSINT Fetch
                              ┌────────────┼────────────┐
                         crt.sh    HackerTarget    AlienVault    Certspotter
                              └────────────┼────────────┘
                                            ↓
                                  Deduplication Engine
                                            ↓
                                  Subdomain Categorizer
                                            ↓
                                    chrome.storage.local
                                            ↓
[Popup] ← Response with categorized results ← [Service Worker]
```

### Fetch Optimization
- **Timeout strategy:** 45s (crt.sh), 20s (others)
- **Retry logic:** 2 attempts per source
- **Exponential backoff:** 1s, 2s, 3s wait times
- **Promise.allSettled:** Wait until all results complete

---

## 🔒 Privacy & Security

- ✅ **Zero telemetry** - No data sent anywhere
- ✅ **No backend** - All processing is local + public APIs
- ✅ **No API keys** - Free public endpoints only
- ✅ **No user tracking** - No analytics
- ✅ **Manifest V3 compliant** - Chrome's most secure standard
- ✅ **Open source** - Review and audit the code

### Permissions
```json
"permissions": ["activeTab", "storage"]
"host_permissions": [
  "https://crt.sh/*",
  "https://api.hackertarget.com/*",
  "https://otx.alienvault.com/*",
  "https://api.certspotter.com/*"
]
```

**Why are these permissions needed?**
- **activeTab**: To read the active tab's domain
- **storage**: To cache scan results
- **host_permissions**: To send requests to OSINT APIs (only these 4 domains)

---

## 🧪 OSINT Sources Details

### 1. crt.sh (Certificate Transparency)
- **Data Source:** SSL/TLS certificate logs
- **Reliability:** ⭐⭐⭐⭐⭐ (Most comprehensive)
- **Timeout:** 45 seconds
- **Limit:** First 1000 certificates (for performance)
- **Advantage:** Subdomain extraction from wildcard certificates

### 2. HackerTarget (DNS Enumeration)
- **Data Source:** DNS records
- **Reliability:** ⭐⭐⭐⭐
- **Timeout:** 20 seconds
- **Rate Limit:** Yes (free tier)
- **Advantage:** Active DNS records, IP addresses

### 3. AlienVault OTX (Threat Intelligence)
- **Data Source:** Passive DNS database
- **Reliability:** ⭐⭐⭐⭐
- **Timeout:** 20 seconds
- **API:** Public, free
- **Advantage:** Threat intelligence data, historical records

### 4. Certspotter (Certificate Monitoring)
- **Data Source:** Certificate issuance logs
- **Reliability:** ⭐⭐⭐⭐
- **Timeout:** 20 seconds
- **API:** Public, rate limited
- **Advantage:** Real-time certificate monitoring

---

## 📊 Performance Metrics

### Resource Usage
- **Memory:** ~5-8MB per scan (including deduplication maps)
- **CPU:** <5% during scan, <1% idle
- **Network:** ~500KB-2MB per scan (API responses)
- **Storage:** ~100-500KB per cached domain

### Optimizations
- **Set-based deduplication** - O(n) complexity
- **Lazy loading** - Load cache when popup opens
- **Parallel fetch** - 4 APIs simultaneously
- **Smart retry** - Only retry on transient errors
- **Certificate limit** - First 1000 certs from crt.sh (for large domains)

---

## 🐛 Troubleshooting

### "Content script not ready" error
**Cause:** Background script not ready yet  
**Solution:** Wait 1-2 seconds, extension will auto-retry

### Some sources timeout
**Cause:** API temporarily slow or rate limited  
**Solution:** Normal behavior, retry mechanism kicks in. Other sources continue working

### Subdomain count lower than expected
**Cause:** Small domain or sources hit rate limit  
**Solution:**
- Wait 5-10 minutes and try again
- For large domains (Google, Amazon), expect 500+
- For small domains, 10-50 is normal

### Export not working
**Cause:** chrome.downloads API blocked  
**Solution:** Extension uses automatic fallback (invisible `<a>` tag download). Browser may request download permission

### Categories appear incorrect
**Cause:** Categorizer is regex-based, may not be 100% accurate  
**Solution:** Category logic is open for improvement (PRs welcome!)

---

## 🤝 Contributing

We welcome contributions! 🎉

### Development Setup
```bash
git clone https://github.com/yusuwyildirim/SubScope.git
cd SubScope/SubScope
# In Chrome: chrome://extensions/ → Developer mode → Load unpacked
```

### Adding New OSINT Source
1. In `background/background.js` → Add `fetchFrom<Source>()` function
2. Add to `fetchFunctions` map
3. Add to `sources` array
4. In `manifest.json` → Add to `host_permissions`
5. Test and open PR!

**Requirements:**
- ✅ CORS-friendly API (Access-Control-Allow-Origin header)
- ✅ Public access (no API key required)
- ✅ Rate limit tolerance (with retry logic)
- ✅ JSON response format

### Coding Standards
- ✅ Pure vanilla JavaScript (no frameworks)
- ✅ Service Worker compatible (no `window` object)
- ✅ JSDoc comments
- ✅ Error handling (try-catch + graceful degradation)
- ✅ Retry logic (exponential backoff)
- ✅ Manifest V3 compliance

### Contribution Workflow
1. Fork the repo
2. Create feature branch (`git checkout -b feature/NewOSINTSource`)
3. Commit changes (`git commit -m 'Add SecurityTrails source'`)
4. Push to branch (`git push origin feature/NewOSINTSource`)
5. Open Pull Request

---

## 📚 Resources & References

### OSINT Tools
- [subfinder](https://github.com/projectdiscovery/subfinder) - CLI subdomain enumeration
- [amass](https://github.com/OWASP/Amass) - OWASP OSINT tool
- [sublist3r](https://github.com/aboul3la/Sublist3r) - Python subdomain enumerator

### Chrome Extension Development
- [Chrome Extension Manifest V3 Docs](https://developer.chrome.com/docs/extensions/mv3/)
- [Service Worker Best Practices](https://developer.chrome.com/docs/extensions/mv3/service_workers/)

### OSINT Resources
- [OSINT Framework](https://osintframework.com/)
- [IntelTechniques](https://inteltechniques.com/tools/)

---

## 📄 License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) file for details.

```
MIT License
Copyright (c) 2025 Yusuf Yıldırım
```

---

## 👨‍💻 Developer

**Yusuf Yıldırım**
- GitHub: [@yusuwyildirim](https://github.com/yusuwyildirim)

---

## 🙏 Acknowledgments

This project uses the following public OSINT sources:
- [crt.sh](https://crt.sh/) - Comodo Certificate Transparency
- [HackerTarget](https://hackertarget.com/) - Security tools & APIs
- [AlienVault OTX](https://otx.alienvault.com/) - Open Threat Exchange
- [Certspotter](https://sslmate.com/certspotter/) - SSLMate Certificate Monitoring

---

<div align="center">

**If you like this project, don't forget to give it a ⭐!**

Made with ❤️ by [Yusuf Yıldırım](https://github.com/yusuwyildirim)

[⬆ Back to Top](#-subscope)

</div>
