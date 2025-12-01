# Troubleshooting: Dependency Installation Issues

## Masalah
Error `UNKNOWN: unknown error, rename` saat menjalankan `npm install`

## Penyebab
File di `node_modules` masih terkunci oleh proses Node.js atau VS Code yang sedang berjalan.

---

## ✅ Solusi 1: Gunakan Script Otomatis (RECOMMENDED)

Jalankan script PowerShell yang sudah disediakan:

```powershell
.\install-deps.ps1
```

Script ini akan:
1. Menghentikan semua proses Node.js
2. Membersihkan npm cache
3. Menginstall dependencies
4. Generate Prisma Client

---

## ✅ Solusi 2: Manual Step-by-Step

### Langkah 1: Tutup Semua Aplikasi
- Tutup VS Code **sepenuhnya**
- Tutup terminal PowerShell yang sedang menjalankan `npm run dev`
- Tutup browser yang mengakses `localhost:3000`

### Langkah 2: Kill Node Processes
Buka PowerShell **baru** sebagai Administrator, lalu jalankan:

```powershell
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force
```

### Langkah 3: Clean npm Cache
```powershell
npm cache clean --force
```

### Langkah 4: Install Dependencies
```powershell
npm install bcryptjs react-barcode react-to-print xlsx --legacy-peer-deps
```

### Langkah 5: Generate Prisma Client
```powershell
node node_modules/prisma/build/index.js generate
```

---

## ✅ Solusi 3: Restart Komputer (Jika Solusi 1 & 2 Gagal)

Jika masih error:
1. **Restart komputer** Anda
2. Setelah restart, buka PowerShell
3. Jalankan `.\install-deps.ps1`

---

## 🔍 Verifikasi Instalasi

Setelah instalasi berhasil, cek apakah dependencies sudah terinstall:

```powershell
# Cek bcryptjs
Test-Path "node_modules/bcryptjs"

# Cek react-barcode
Test-Path "node_modules/react-barcode"

# Cek react-to-print
Test-Path "node_modules/react-to-print"

# Cek xlsx
Test-Path "node_modules/xlsx"
```

Semua perintah di atas harus mengembalikan `True`.

---

## 🚀 Setelah Instalasi Berhasil

1. **Restart VS Code**
   - Tekan `Ctrl+Shift+P`
   - Ketik "Developer: Reload Window"
   - Tekan Enter

2. **Jalankan Development Server**
   ```powershell
   npm run dev
   ```

3. **Test Login**
   - Buka browser: `http://localhost:3000/login`
   - Email: `admin@example.com`
   - Password: `password123`

---

## ⚠️ Catatan Penting

### Mengapa `--legacy-peer-deps`?
Next.js 16 memiliki konflik peer dependency dengan beberapa package MUI. Flag `--legacy-peer-deps` mem-bypass konflik ini dengan aman.

### Mengapa `node node_modules/prisma/build/index.js`?
Karena Prisma tidak terinstall secara global, kita perlu menjalankannya langsung dari `node_modules`.

---

## 📞 Jika Masih Bermasalah

Jika semua solusi di atas gagal, coba:

1. **Hapus `node_modules` dan `package-lock.json`**
   ```powershell
   Remove-Item -Recurse -Force node_modules
   Remove-Item package-lock.json
   npm install
   ```

2. **Install dependencies satu per satu**
   ```powershell
   npm install bcryptjs --legacy-peer-deps
   npm install react-barcode --legacy-peer-deps
   npm install react-to-print --legacy-peer-deps
   npm install xlsx --legacy-peer-deps
   ```

3. **Gunakan Yarn sebagai alternatif**
   ```powershell
   npm install -g yarn
   yarn add bcryptjs react-barcode react-to-print xlsx
   ```
