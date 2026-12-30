# claude-tower-defense-game

**Penjaga Lembah**, game tower defense pixel art untuk browser. Dibuat dengan HTML, CSS, dan JavaScript murni, tanpa library dan tanpa proses build.

![Tampilan permainan](screenshot.png)

## Cara main

Buka `index.html` di browser. Tidak perlu instal apa pun.

- **Bangun menara:** tekan lahan berpapan kuning, lalu pilih menaranya.
- **Panggil musuh:** tekan tengkorak di ujung jalan.
- **Gerakkan pahlawan:** tekan Raka atau Laras, lalu tekan jalan tujuannya. Jurus mereka keluar otomatis.

| Tombol | Fungsi |
|---|---|
| `1` `2` | Gerakkan Raka, Laras |
| `3` `4` | Hujan meteor, bala bantuan |
| `G` | Panggil gelombang |
| `Z` dan panah | Zoom dan geser peta |
| `P` atau `Esc` | Jeda |

## Isi game

- 3 peta, masing-masing 10 gelombang, dengan 3 tingkat kesulitan
- 4 menara dengan 3 tingkat dan 2 cabang di tingkat 4
- 6 combo antar menara
- 2 pahlawan dengan combo Badai Api dan Ledakan Bara
- 13 jenis monster, lengkap dengan buku monster
- 6 combo musuh di tingkat Normal dan Sulit

## Isi folder

| File | Isi |
|---|---|
| `index.html` | Kerangka halaman |
| `style.css` | Tampilan menu dan tombol |
| `aset.js` | Semua gambar, dibuat lewat kode |
| `musik.js` | Soundtrack dan efek suara, dibuat lewat kode |
| `game.js` | Aturan permainan. Angka keseimbangan ada di bagian atas |
| `aset-png/` | Sprite dalam bentuk PNG, siap dipakai di engine lain |

Tiap file di `aset-png/karakter` berisi 4 kolom x 4 baris, satu frame 48x32 piksel. Urutan barisnya: diam (2 frame), jalan (4), serang (4), mati (3). Khusus `pahlawan.png`: 8 kolom, satu frame 64x46 piksel, dengan 8, 8, 6, dan 3 frame.

## Tentang proyek ini

Proyek ini dibuat sebagai eksperimen dan sarana belajar, bukan untuk tujuan komersial.

## Lisensi

Gratis dan bebas dipakai. Kode dan aset memakai [lisensi MIT](LICENSE): boleh dimainkan, disalin, diubah, dan dibagikan, asalkan teks lisensinya ikut disertakan.

Game ini dibuat dengan bantuan Claude dari Anthropic.
