# Peta GIS Rute Kuliner dan Cafe Cimahi-Bandung

Aplikasi WebGIS statis untuk menampilkan sepuluh rute kuliner dan cafe dari Alun-Alun Cimahi menuju destinasi di wilayah Cimahi dan Bandung.

## Teknologi

- HTML5, CSS Grid, dan JavaScript ES Modules
- CrootJS 0.0.16 melalui jsDelivr
- OpenStreetMap sebagai basemap
- GeoJSON lokal dan OSRM untuk pembangkitan rute

## Menjalankan Lokal

```powershell
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Memperbarui Data Rute

```powershell
python scripts/generate_geojson.py
```

Script membutuhkan koneksi internet agar dapat memanggil OSRM Public API.

## Publikasi GitHub Pages

1. Push seluruh file ke branch `main`.
2. Buka **Settings > Pages** pada repository GitHub.
3. Pilih **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Simpan dan tunggu deployment selesai.
