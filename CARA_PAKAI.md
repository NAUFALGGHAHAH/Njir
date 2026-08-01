# Mini Panel — Cara Pakai

Panel sederhana untuk start/stop/lihat log bot atau proses apapun (Node.js, Python, dll) lewat browser.

## ⚠️ Batasan penting (baca dulu)
- Ini **jalan di 1 komputer/VPS kamu sendiri**, BUKAN di Vercel. Vercel tidak bisa menjalankan proses yang nyala terus-menerus (bot, server game).
- Belum ada login/password — siapapun yang bisa akses alamat panel ini bisa start/stop app. Jangan taruh di internet publik dulu sebelum ditambah autentikasi.
- Belum ada isolasi antar proses (Docker) — semua proses jalan langsung di sistem kamu. Jangan jalankan command yang tidak kamu percaya.
- Ini pondasi belajar (Tahap 1), bukan produk siap jual.

## Cara menjalankan

1. **Install Node.js** (kalau belum ada) dari https://nodejs.org — pilih versi LTS.

2. **Download folder `mini-panel` ini**, lalu buka terminal di dalam folder tersebut.

3. Install dependency:
   ```
   npm install
   ```

4. Jalankan server:
   ```
   node server.js
   ```

5. Buka browser ke:
   ```
   http://localhost:3000
   ```

6. Coba tambah app pertama, contoh:
   - Nama: `Test`
   - Command: `node -e "setInterval(()=>console.log('halo dari bot'), 2000)"`
   
   Klik **Start**, lalu klik **Logs** — kamu akan lihat output "halo dari bot" muncul tiap 2 detik.

7. Untuk bot Discord/Telegram kamu sendiri:
   - Command-nya misal: `node bot.js` atau `python bot.py`
   - Folder kerja: isi path folder tempat file bot itu berada (kalau di folder lain)

## Menjalankan 24 jam di VPS

Kalau nanti sudah punya VPS (Linux), supaya panel ini sendiri tetap nyala walau terminal ditutup, pakai `pm2`:

```
npm install -g pm2
pm2 start server.js --name mini-panel
pm2 save
pm2 startup
```

## Langkah selanjutnya (kalau mau lanjut belajar)

- **Tambah login** — supaya panel tidak bisa diakses sembarang orang
- **Docker per app** — supaya tiap bot terisolasi dan aman
- **Auto-restart** — kalau bot crash, otomatis nyala lagi
- **Multi-user** — kalau nanti mau dipakai orang lain

Kalau mau lanjut ke salah satu ini, bilang aja nanti — kita kerjakan bertahap.
