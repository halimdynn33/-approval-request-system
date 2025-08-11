# Deployment Seçenekleri

## 🚀 Seçenek 1: GitHub Pages (Önerilen - Ücretsiz)

### Adımlar:
1. **GitHub'da Repository Oluşturun**
   - GitHub.com'a gidin
   - "New repository" tıklayın
   - Repository adı: `approval-request-system`
   - Public seçin
   - "Create repository" tıklayın

2. **Dosyaları Yükleyin**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/KULLANICI_ADINIZ/approval-request-system.git
   git push -u origin main
   ```

3. **GitHub Pages Aktifleştirin**
   - Repository sayfasında "Settings" tıklayın
   - Sol menüden "Pages" seçin
   - Source: "Deploy from a branch" seçin
   - Branch: "main" seçin
   - "Save" tıklayın

4. **Link Alın**
   - 5-10 dakika sonra şu link aktif olacak:
   `https://KULLANICI_ADINIZ.github.io/approval-request-system/`

## 🌐 Seçenek 2: Netlify (Ücretsiz)

### Adımlar:
1. **Netlify.com'a gidin**
2. **"New site from Git" tıklayın**
3. **GitHub'ı seçin ve repository'nizi bağlayın**
4. **Deploy butonuna tıklayın**
5. **Link alın**: `https://RANDOM-NAME.netlify.app`

## 📁 Seçenek 3: Vercel (Ücretsiz)

### Adımlar:
1. **Vercel.com'a gidin**
2. **GitHub ile giriş yapın**
3. **"New Project" tıklayın**
4. **Repository'nizi seçin**
5. **"Deploy" tıklayın**
6. **Link alın**: `https://PROJECT-NAME.vercel.app`

## 🔧 Seçenek 4: Local Server (Geliştirme için)

### Python ile:
```bash
# Terminal'de proje klasörüne gidin
cd "C:\Users\HalimDayanan\OneDrive - Atlas Magnetics\Desktop\Cursor\Yeni klasör"

# Python server başlatın
python -m http.server 8000
```

Sonra tarayıcıda: `http://localhost:8000`

### Node.js ile:
```bash
# npx serve kullanın
npx serve .
```

## 📋 Hızlı GitHub Pages Kurulumu

1. **GitHub Desktop indirin** (eğer yoksa)
2. **Repository oluşturun**
3. **Dosyaları sürükleyip bırakın**
4. **Commit ve Push yapın**
5. **Settings > Pages > Enable**

## 🔗 Örnek Link Formatları

- **GitHub Pages**: `https://username.github.io/approval-request-system/`
- **Netlify**: `https://approval-system.netlify.app`
- **Vercel**: `https://approval-system.vercel.app`

## ⚡ En Hızlı Yöntem

1. **GitHub.com'da yeni repository oluşturun**
2. **Tüm dosyaları sürükleyip bırakın**
3. **Settings > Pages > Enable**
4. **5 dakika bekleyin**
5. **Link'i paylaşın!**

## 📱 Mobil Uyumluluk

Tüm seçenekler mobil uyumlu çalışacaktır. İş arkadaşlarınız telefonlarından da erişebilir.

## 🔒 Güvenlik Notu

- Şu an veriler tarayıcıda saklanıyor
- Her kullanıcının kendi verileri ayrı
- Gerçek kullanım için server-side storage önerilir
