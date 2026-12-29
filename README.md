# zeus-bails (anti-unduh)

Versi anti-unduh dari elaina-baileys 1.4.7 (ESM, Node >= 20), diolah untuk Revinza — https://revinzabotz.eu.cc

## Yang diubah

- Rich message (AIRich) default **tanpa unifiedResponse** untuk konten yang punya submessage proto: text, code, table, image/grid, reels, metadata, tip, map. Hasilnya tampil langsung, tanpa prompt "Unduh".
- Konten unified-only (product, post, source, widget, footerAction, suggest, video, html, footer text, footer section, embedded screen) tetap memakai unifiedResponse secara default, jadi kartunya tampil tapi bisa memunculkan prompt Unduh.
- Opsi eksplisit selalu dihormati: `includesUnifiedResponse: true` memaksa unified, `includesUnifiedResponse: false` memaksa tanpa unified dan konten unified-only diganti fallback teks informatif.
- Rich code dibatasi maks 250 blok hemat token (keyword + string berwarna, sisa kode utuh sebagai token default) supaya kode panjang tidak kepotong di sekitar 256 token warna WhatsApp. Kode pendek tetap full warna.
- Jalur **richMessage langsung** di `sendMessage` (tanpa AIRich di sisi pemanggil), meniru Baileys Rev. Field yang didukung: `title, text, foaText, code, table, map, image, images, imgv2, reels, metadata, tip, submessage, section, html, hscroll, widget, footerAction, video, productSingle, productMultiple, post, sources, suggestions, footer, footerSection, embeddedScreen, contextInfo`, plus opsi kirim `includesUnifiedResponse, bypassDownload, forwarded, forwardWrapper, notification` dan kawan-kawannya. Urutan field menentukan urutan tampil. Field yang tidak dikenal ditolak dengan error.

Nama API lama tidak berubah, tidak ada fitur yang dihapus.

## Install

```bash
npm install github:ZeusSync/ZeusBails
```

Atau dari file lokal:

```bash
npm install ./zeus-bails-antiunduh.tgz
```

Dependensi `@zeusinvertos/wangcap-id-bridge` dan `@zeusinvertos/anchorguard` (opsional) ditarik langsung dari GitHub (`github:ZeusSync/zeus-wangcap-bridge` dan `github:ZeusSync/zeus-anchorguard`), jadi tidak perlu ada di npm.

```js
import makeWASocket, { AIRich } from 'zeus-bails'
```

## Contoh rich anti-unduh

```js
const ai = new AIRich(conn)
ai.addText('Halo dari Revinza: https://revinzabotz.eu.cc')
ai.addCode('bash', 'npm install ./zeus-bails-antiunduh.tgz')
await ai.send(m.chat)
```

Text + code di atas tampil tanpa prompt Unduh.

## Contoh richMessage langsung (tanpa AIRich)

```js
await conn.sendMessage(m.chat, { richMessage: {
  title: 'RevinzaBotz',
  text: 'Halo Rev: https://revinzabotz.eu.cc',
  code: { language: 'bash', code: 'npm install ./zeus-bails-antiunduh.tgz' },
  table: [['Fitur', 'Status'], ['Rich text', 'Anti unduh']]
}})
```

Anti-unduh: `title, text, foaText, code, table, map, image, images, imgv2, reels, metadata, tip, submessage, section` berteks. Unified-only (berpotensi prompt Unduh): `html, hscroll, widget, footerAction, video, productSingle, productMultiple, post, sources, suggestions, footer, footerSection, embeddedScreen, section` mentah tanpa teks.

Kalau mau konten unified-only tetap tanpa unduh (jadi teks):

```js
await ai.send(m.chat, { includesUnifiedResponse: false })
```

## Catatan

- Batas ukuran rich code tetap ada: sekitar 2000 baris aman, 3000 baris bloknya bisa hilang di WhatsApp.
- Lisensi MIT asli dipertahankan di file LICENSE.


Catatan: dependensi @rexxhayanasi sudah diganti paket scoped milik Revinza yang ditarik dari GitHub: `@zeusinvertos/wangcap-id-bridge` (`github:ZeusSync/zeus-wangcap-bridge`) dan `@zeusinvertos/anchorguard` opsional (`github:ZeusSync/zeus-anchorguard`, fitur anti force-close).
