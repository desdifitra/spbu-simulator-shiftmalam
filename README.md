# SPBU Simulator: Shift Malam
## Upload ke GitHub Pages
1. Buat repositori publik, lalu **Add file → Upload files**. Seret seluruh isi folder ini (semua file ada di satu tingkat, tanpa folder), lalu Commit.
2. **Settings → Pages → Deploy from a branch → main / (root) → Save**.
3. Buka `https://NAMAUSER.github.io/NAMAREPO/`.

Membuka `index.html` langsung dari file manager tidak akan jalan.
## Aset dan lisensi
- Mobil dan pohon: Kenney (CC0), gaya low-poly.
- Three.js r160 (MIT).
- Motor, bus, bangunan, tekstur, suara: dibuat lewat kode.
## Keterbatasan
Belum ada model realistis Vario, Beat, Avanza, atau Trans Jogja. Untuk menggantinya, taruh GLB berlisensi di repositori dan ubah `makeVehicle` di `world.js`.
Harga BBM adalah contoh (ubah `FUEL` di `game.js`).

Mobil dan pohon: Kenney Car Kit / City Kit, CC0 1.0 (www.kenney.nl).
