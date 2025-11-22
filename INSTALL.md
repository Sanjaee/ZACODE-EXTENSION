# Panduan Instalasi Cepat

## Langkah 1: Install Dependencies

```bash
npm install
```

## Langkah 2: Compile Extension

```bash
npm run compile
```

## Langkah 3: Package Extension (untuk distribusi)

```bash
npm run package
```

File `.vsix` akan dibuat di folder root.

## Langkah 4: Install Extension di Cursor/VS Code

### Metode 1: Install dari File .vsix

1. Buka Cursor atau VS Code
2. Tekan `Ctrl+Shift+P` (Windows/Linux) atau `Cmd+Shift+P` (Mac)
3. Ketik: `Extensions: Install from VSIX...`
4. Pilih file `zacode-clone-extension-1.0.0.vsix`

### Metode 2: Development Mode (untuk testing)

1. Buka folder extension ini di Cursor/VS Code
2. Tekan `F5` untuk menjalankan Extension Development Host
3. Di window baru yang terbuka, extension sudah aktif

## Cara Menggunakan

1. Tekan `Ctrl+Shift+P` untuk membuka Command Palette
2. Ketik: `Clone Zacode Repository`
3. Pilih repository yang ingin di-clone:
   - Flutter Template Login (FLUTTER-TEMPLATE-LOGIN)
   - Frontend Template Login (FE-TEMPLATE-LOGIN)
   - Backend Template Login (BE-TEMPLATE-LOGIN)
4. Pilih folder tujuan
5. Tunggu proses clone selesai

## Troubleshooting

### Error: "Git is not installed"
- Pastikan Git sudah terinstall di sistem
- Download dari: https://git-scm.com/downloads

### Error: "Cannot find module 'simple-git'"
- Jalankan: `npm install` lagi

### Extension tidak muncul di Command Palette
- Restart Cursor/VS Code
- Pastikan extension sudah terinstall dengan benar
- Cek di Extensions panel apakah extension aktif

