# VTE9 CHANNEL TV & RADIO — V1.0

ເວັບໄຊທ໌ Static (HTML/CSS/JS) ບໍ່ຕ້ອງໃຊ້ Backend ຫຼື Database. ຮອງຮັບພາສາລາວ, Desktop/Tablet/Mobile.
ຂ່າວ ແລະ ລາຍການໃນໂຄງການ ແມ່ນຂໍ້ມູນຕົວຢ່າງ (Demo) ໃຫ້ປ່ຽນກ່ອນໃຊ້ງານຈິງ.

## 1. ວິທີ Run ໃນ Windows
- **ວິທີງ່າຍ:** ດັບເບິນຄລິກ `index.html` (ຈະໃຊ້ຂໍ້ມູນສຳຮອງຈາກ `js/data-fallback.js`).
- **ວິທີແນະນຳ:** ເປີດ Command Prompt ໃນໂຟນເດີໂຄງການ ແລ້ວພິມ `python -m http.server 8000`
  ຈາກນັ້ນເປີດ http://localhost:8000 — ຫຼືໃຊ້ VS Code + ສ່ວນເສີມ **Live Server**.
- ຫຼັງແກ້ໄຂ `data/*.json` ຕ້ອງໃຊ້ວິທີແນະນຳ (Server) ຈຶ່ງເຫັນຂໍ້ມູນໃໝ່. ການຊົມ Stream ຕ້ອງມີອິນເຕີເນັດ (ໂຫຼດ hls.js ຈາກ CDN).

## 2. TEST_MODE
ໃນ `js/config.js`: `TEST_MODE: true` = ໃຊ້ Test Stream | `false` = ໃຊ້ Stream ຈິງ.

## 3. ປ່ຽນ TV Stream
ແກ້ `TV_STREAM_URL` ໃນ `js/config.js` (ຮອງຮັບ `.m3u8` HLS ແລະ `.mp4`) ແລ້ວຕັ້ງ `TEST_MODE: false`.

## 4. ປ່ຽນ Radio Stream
ແກ້ `RADIO_STREAM_URL` ໃນ `js/config.js` (mp3 / aac / Icecast / Shoutcast / HLS).
ຕ້ອງການ Now Playing ຈາກເຊີບເວີ: ຕັ້ງ `NOWPLAYING_URL` ເປັນ JSON `{"title":"...","host":"..."}`.
ຖ້າບໍ່ຕັ້ງ ລະບົບຈະສະແດງຊື່ລາຍການຈາກ `data/programs.json` ຕາມເວລາ (ເຂດເວລາ Asia/Vientiane).
ໝາຍເຫດ: Stream ຕ້ອງເປັນ HTTPS ແລະ ອະນຸຍາດ CORS ຈຶ່ງຈະຫຼິ້ນໃນ GitHub Pages ໄດ້.

## 5. ປ່ຽນ Logo
ແທນຮູບ `images/logo.png` ແລະ `images/favicon.png` (ຫຼືແກ້ `LOGO` ໃນ `config.js`). ແກ້ Social/ເບີໂທ/ອີເມລ ໃນ `config.js` ດ້ວຍ.

## 6. ເພີ່ມ News
ເພີ່ມ Object ໃນ `data/news.json` (id ບໍ່ຊ້ຳ, category ໃຊ້: ການເມືອງ/ເສດຖະກິດ/ສັງຄົມ/ກິລາ/ຕ່າງປະເທດ),
ເກັບຮູບໃນ `images/news/`. ໃຊ້ `\n` ເພື່ອແຍກຍໍ້ໜ້າໃນ `content`.

## 7. ເພີ່ມ Program
ເພີ່ມ Object ໃນ `data/programs.json`: `time` (HH:MM), `title`, `type` (`TV` ຫຼື `Radio`), `description`, `host`.
ເພີ່ມ Video ໃນ `data/videos.json` (src ເປັນ mp4 ຫຼື m3u8).

## 8. Deploy GitHub Pages
1. ສ້າງ Repository ໃນ GitHub (ເຊັ່ນ `lao-media-tv-radio`) ແລ້ວອັບໂຫຼດໄຟລ໌ທັງໝົດ (`index.html` ຢູ່ root).
2. Settings → Pages → Source: **Deploy from a branch** → Branch: `main` / `(root)` → Save.
3. ລໍຖ້າສອງສາມນາທີ ຈະໄດ້ລິ້ງ `https://USERNAME.github.io/REPO/`.

## 9. ແຜນຂະຫຍາຍ
- **V2.0 Admin Panel:** ໂຄງສ້າງ `data/*.json` ແຍກຈາກ UI ແລ້ວ — Admin ແກ້ JSON ຜ່ານ API/Git ແທນການແກ້ມື. Stream URL ທັງໝົດຢູ່ `config.js` ບ່ອນດຽວ.
- **V3.0 Backend/DB:** ປ່ຽນ `loadData()` ໃນ `js/app.js` ໃຫ້ເອີ້ນ API (`/api/news` ...) ແທນ `data/*.json` — ໜ້າອື່ນບໍ່ຕ້ອງແກ້. ຮອງຮັບຫຼາຍຊ່ອງໂດຍປ່ຽນ `CONFIG` ເປັນ array.
- ຢ່າໃສ່ Password/API Secret ໃນ JavaScript (Static Site).
