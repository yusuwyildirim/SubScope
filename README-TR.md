<div align="center">
  <img src="Logo/SubScope-Logo-PNG.png" alt="SubScope Logo" width="200"/>
  
  # SubScope
  
  **Pasif OSINT ile Subdomain Keşfi - Chrome Extension**
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![Version](https://img.shields.io/badge/version-1.0.0-green)](https://github.com/yusuwyildirim/SubScope)
  [![Chrome](https://img.shields.io/badge/Chrome-Extension-blue)](https://chrome.google.com/webstore)
  
  <p align="center">
    <i>4 güvenilir OSINT kaynağından subdomain keşfi yapın - Aktif tarama yok, sadece pasif istihbarat</i>
  </p>
</div>

---

## 🎯 Özellikler

SubScope, Chrome tarayıcınızda pasif OSINT kaynakları kullanarak subdomain keşfi yapan hafif ve güçlü bir uzantıdır. Hedef sisteme **hiçbir istek göndermeden**, public kaynaklardan subdomain bilgisi toplar.

### 🔍 4 Güvenilir OSINT Kaynağı
- **crt.sh** - Certificate Transparency Logs (SSL sertifika kayıtları)
- **HackerTarget** - DNS Enumeration API (DNS kayıtları)
- **AlienVault OTX** - Threat Intelligence Platform (tehdit istihbaratı)
- **Certspotter** - Certificate Monitoring (sertifika izleme)

### 🚀 Performans & Güvenilirlik
- **Paralel tarama** - Tüm kaynaklar aynı anda çalışır
- **Retry mekanizması** - Her kaynak 2 kez dener (exponential backoff)
- **Akıllı timeout** - 45 saniye timeout, büyük domainler için optimize
- **Graceful degradation** - Bir kaynak başarısız olsa bile diğerleri çalışmaya devam eder

### 📊 Akıllı Veri İşleme
- **15 Kategori Sınıflandırma** - Subdomainleri otomatik kategorize eder
  - API, CDN, Cloud Services, Database, Development, Email, File Transfer, Mail
  - Monitoring, Payment, Production, Security, Staging, Storage, Test
- **Deduplication Engine** - Tekrar eden kayıtları akıllıca temizler
- **Kaynak takibi** - Her subdomain hangi kaynaktan geldiğini gösterir

### 💾 5 Export Formatı
Bulunan subdomainleri istediğiniz formatta indirin:
- **TXT** - Basit satır satır liste
- **JSON** - Yapılandırılmış veri (API entegrasyonu için)
- **CSV** - Excel/Sheets için (subdomain, kategori, kaynak)
- **Markdown** - Dokümantasyon için formatlı tablo
- **HTML** - Tarayıcıda açılabilir profesyonel rapor

### ⚙️ Kullanıcı Dostu Arayüz
- **Koyu tema** - Göz yorgunluğunu azaltır
- **Gerçek zamanlı istatistikler** - Total, kaynak sayısı, süre
- **Kategori filtreleme** - 15 kategoride subdomain listesi
- **Hızlı kopyalama** - Tek tıkla clipboard'a kopyala
- **Domain editör** - Aktif domain'i değiştir ve yeni tarama başlat

---

## 📦 Kurulum

### Chrome Web Store'dan (Yakında)
1. [Chrome Web Store](https://chrome.google.com/webstore) üzerinden "SubScope" arayın
2. **Add to Chrome** butonuna tıklayın
3. Toolbar'da SubScope ikonu görünecek

### Manuel Kurulum (Geliştirici)
```bash
# Repo'yu klonla
git clone https://github.com/yusuwyildirim/SubScope.git
cd SubScope
```

1. Chrome'da `chrome://extensions/` sayfasını açın
2. **Developer mode**'u aktif edin (sağ üst)
3. **Load unpacked** → `SubScope/SubScope/` klasörünü seçin
4. ✅ Extension yüklendi!

---

## 🎬 Kullanım

### Hızlı Başlangıç
1. Herhangi bir web sitesini açın (örn: `tesla.com`)
2. Toolbar'daki **SubScope** ikonuna tıklayın
3. Domain otomatik algılanır, **Start Scan** butonuna tıklayın
4. 15-45 saniye içinde sonuçlar gelecektir!

### Kullanım Senaryoları

**🛡️ Bug Bounty & Security Research**
```bash
# Amazon.com taraması
Total Found: 818 subdomains
Time: 15.7s
Sources: 4/4 successful

# Tesla.com taraması  
Total Found: 377 subdomains
Time: 32.0s
Sources: 4/4 successful
```
- Attack surface mapping
- Subdomain takeover kontrolü
- Forgotten subdomains tespiti

**🔎 Reconnaissance (Keşif)**
- Hedef organizasyon altyapı analizi
- CDN ve cloud provider tespiti
- API endpoint keşfi
- Development/staging environment tespiti

**📊 Competitor Analysis**
- Rakip şirket subdomain analizi
- Teknoloji stack tespiti
- Infrastructure footprint

**🎓 Eğitim & Öğrenme**
- OSINT teknikleri öğrenme
- Subdomain enumeration pratiği
- Chrome extension development örneği

---

## 📊 Test Sonuçları

| Domain | Subdomain Sayısı | Tarama Süresi | Kaynaklar | Durum |
|--------|------------------|---------------|-----------|-------|
| **tesla.com** | 377 | 32.0s | 4/4 | ✅ Başarılı |
| **spotify.com** | 142 | 32.1s | 4/4 | ✅ Başarılı |
| **netflix.com** | 322 | 1.9s | 4/4 | ✅ Başarılı |
| **amazon.com** | 818 | 15.7s | 4/4 | ✅ Başarılı |
| **google.com** | 500+ | 45.0s | 4/4 | ✅ Başarılı |
| **github.com** | 200+ | 25.0s | 4/4 | ✅ Başarılı |

**Ortalama Başarı Oranı:** %100 (Tüm kaynaklar CORS-friendly)

---

## 🛠️ Teknik Detaylar

### Mimari
```
SubScope/
├── manifest.json                  # Manifest V3 config
├── background/
│   └── background.js              # Service Worker (scan orchestration)
├── popup/
│   ├── popup.html                 # Ana popup arayüzü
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

### Teknolojiler
- **Manifest V3** - Chrome Extension API (modern security model)
- **Service Worker** - Background processing (scan orchestration)
- **Vanilla JavaScript** - Framework'süz, hafif (0 dependency)
- **Chrome Storage API** - Scan cache & persistence
- **OSINT APIs** - 4 public API entegrasyonu

### Veri Akışı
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

### Fetch Optimizasyonu
- **Timeout stratejisi:** 45s (crt.sh), 20s (others)
- **Retry logic:** 2 attempts per source
- **Exponential backoff:** 1s, 2s, 3s wait times
- **Promise.allSettled:** Tüm sonuçlar tamamlanana kadar bekle

---

## 🔒 Gizlilik & Güvenlik

- ✅ **Zero telemetry** - Hiçbir veri gönderilmez
- ✅ **No backend** - Tüm işlem local + public APIs
- ✅ **No API keys** - Ücretsiz public endpoints
- ✅ **No user tracking** - Analytics yok
- ✅ **Manifest V3 compliant** - Chrome'un en güvenli standardı
- ✅ **Open source** - Kodu incele, audit et

### İzinler
```json
"permissions": ["activeTab", "storage"]
"host_permissions": [
  "https://crt.sh/*",
  "https://api.hackertarget.com/*",
  "https://otx.alienvault.com/*",
  "https://api.certspotter.com/*"
]
```

**Neden bu izinler gerekli?**
- **activeTab**: Aktif sekmenin domain'ini okumak için
- **storage**: Scan sonuçlarını cache'lemek için
- **host_permissions**: OSINT API'lerine istek göndermek için (sadece bu 4 domain)

---

## 🧪 OSINT Kaynakları Detayları

### 1. crt.sh (Certificate Transparency)
- **Veri Kaynağı:** SSL/TLS sertifika logları
- **Güvenilirlik:** ⭐⭐⭐⭐⭐ (En kapsamlı)
- **Timeout:** 45 saniye
- **Limit:** İlk 1000 sertifika (performans için)
- **Avantaj:** Wildcard sertifikalardan subdomain çıkarımı

### 2. HackerTarget (DNS Enumeration)
- **Veri Kaynağı:** DNS kayıtları
- **Güvenilirlik:** ⭐⭐⭐⭐
- **Timeout:** 20 saniye
- **Rate Limit:** Var (ücretsiz tier)
- **Avantaj:** Aktif DNS kayıtları, IP adresleri

### 3. AlienVault OTX (Threat Intelligence)
- **Veri Kaynağı:** Passive DNS database
- **Güvenilirlik:** ⭐⭐⭐⭐
- **Timeout:** 20 saniye
- **API:** Public, ücretsiz
- **Avantaj:** Tehdit istihbaratı verileri, historical records

### 4. Certspotter (Certificate Monitoring)
- **Veri Kaynağı:** Certificate issuance logs
- **Güvenilirlik:** ⭐⭐⭐⭐
- **Timeout:** 20 saniye
- **API:** Public, rate limit var
- **Avantaj:** Real-time certificate monitoring

---

## 📊 Performans Metrikleri

### Resource Usage
- **Memory:** ~5-8MB per scan (deduplication maps dahil)
- **CPU:** <5% during scan, <1% idle
- **Network:** ~500KB-2MB per scan (API responses)
- **Storage:** ~100-500KB per cached domain

### Optimizasyonlar
- **Set-based deduplication** - O(n) complexity
- **Lazy loading** - Popup açıldığında cache load
- **Parallel fetch** - 4 API aynı anda
- **Smart retry** - Sadece geçici hatalarda retry
- **Certificate limit** - crt.sh'dan ilk 1000 cert (büyük domainler için)

---

## 🐛 Sorun Giderme

### "Content script not ready" hatası
**Sebep:** Background script henüz hazır değil  
**Çözüm:** 1-2 saniye bekleyin, extension otomatik retry yapacaktır

### Bazı kaynaklar timeout veriyor
**Sebep:** API geçici yavaş veya rate limit  
**Çözüm:** Normal durum, retry mekanizması devreye girer. Diğer kaynaklar çalışmaya devam eder

### Subdomain sayısı beklenenden az
**Sebep:** Domain küçük veya kaynaklar rate limit'e takıldı  
**Çözüm:** 
- 5-10 dakika bekleyip tekrar deneyin
- Büyük domainler (Google, Amazon) için 500+ beklenir
- Küçük domainler için 10-50 normaldir

### Export çalışmıyor
**Sebep:** chrome.downloads API bloğu  
**Çözüm:** Extension otomatik fallback kullanır (invisible `<a>` tag download). Tarayıcının download izni isteyebilir

### Kategoriler yanlış görünüyor
**Sebep:** Categorizer regex-based, %100 doğru olmayabilir  
**Çözüm:** Kategori öneri mantığı geliştirilmeye açık (PR bekliyoruz!)

---

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! 🎉

### Development Setup
```bash
git clone https://github.com/yusuwyildirim/SubScope.git
cd SubScope/SubScope
# Chrome'da chrome://extensions/ → Developer mode → Load unpacked
```

### Yeni OSINT Kaynağı Ekleme
1. `background/background.js` → `fetchFrom<Source>()` fonksiyonu ekle
2. `fetchFunctions` map'ine ekle
3. `sources` array'ine ekle
4. `manifest.json` → `host_permissions` ekle
5. Test et ve PR aç!

**Gereksinimler:**
- ✅ CORS-friendly API (Access-Control-Allow-Origin header)
- ✅ Public access (API key gerektirmemeli)
- ✅ Rate limit toleransı (retry logic ile)
- ✅ JSON response format

### Kodlama Standartları
- ✅ Pure vanilla JavaScript (no frameworks)
- ✅ Service Worker compatible (no `window` object)
- ✅ JSDoc comments
- ✅ Error handling (try-catch + graceful degradation)
- ✅ Retry logic (exponential backoff)
- ✅ Manifest V3 compliance

### Contribution Workflow
1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/NewOSINTSource`)
3. Commit yapın (`git commit -m 'Add SecurityTrails source'`)
4. Push edin (`git push origin feature/NewOSINTSource`)
5. Pull Request açın

---

## 📚 Kaynaklar & Referanslar

### OSINT Araçları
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

## 📄 Lisans

Bu proje **MIT Lisansı** ile lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakın.

```
MIT License
Copyright (c) 2025 Yusuf Yıldırım
```

---

## 👨‍💻 Geliştirici

**Yusuf Yıldırım**
- GitHub: [@yusuwyildirim](https://github.com/yusuwyildirim)

---

## 🙏 Teşekkürler

Bu proje aşağıdaki public OSINT kaynaklarını kullanmaktadır:
- [crt.sh](https://crt.sh/) - Comodo Certificate Transparency
- [HackerTarget](https://hackertarget.com/) - Security tools & APIs
- [AlienVault OTX](https://otx.alienvault.com/) - Open Threat Exchange
- [Certspotter](https://sslmate.com/certspotter/) - SSLMate Certificate Monitoring

---

<div align="center">

**Projeyi beğendiyseniz ⭐ vermeyi unutmayın!**

Made with ❤️ by [Yusuf Yıldırım](https://github.com/yusuwyildirim)

[⬆ Başa Dön](#-subscope)

</div>
