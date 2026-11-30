# Checklist Proyek Microstock Remotion (17 Master · 68 Varian · 136 Klip · 272 Listing)

Ringkasan progres pengerjaan repositori `remotion-stock`: seluruh kode sumber komposisi (`M01`–`M17`), pipeline metadata/CSV, dan skrip batch render sudah selesai dan terverifikasi lewat smoke test (`--scale=0.1`) dan `typecheck`. Tahap yang tersisa adalah sinkronisasi ke mesin render (MacBook Pro M1), render produksi 4K penuh, QA di NLE, dan upload ke agensi.

---

## Ringkasan Progres

| Bagian | Target | Status |
| :--- | :---: | :--- |
| Fondasi Proyek & Konfigurasi Remotion | 1 setup | `[x]` Selesai (`remotion@4.0.220`, `angle`) |
| Pipeline Metadata, CSV & Batch Render | 3 skrip | `[x]` Selesai (`136` klip / `272` listing) |
| Niche 1 — Optical & Glass Tech (`M01`–`M04`) | 32 klip | `[x]` Kode & smoke test selesai |
| Niche 2 — Kinetic Bento & Data Grids (`M05`–`M08`) | 32 klip | `[x]` Kode & smoke test selesai |
| Niche 3 — Functional HUD, Overlays & Transitions (`M09`–`M13`) | 40 klip | `[x]` Kode & smoke test selesai |
| Niche 4 — Luxury & Atmospheric Loops (`M14`–`M17`) | 32 klip | `[x]` Kode & smoke test selesai |
| Sync Git ke MacBook Pro M1 (`arm64`) | 1 tahap | `[ ]` Belum dijalankan |
| Full 4K Production Render (`scale=1`) | 136 klip | `[ ]` Belum dijalankan |
| QA Full-Res 4K & Upload Agency | 272 listing | `[ ]` Belum dijalankan |

---

## 1. Sudah Dikerjakan (`[x]`)

### 1.1 Fondasi Proyek & Konfigurasi
- [x] Setup `.gitignore`, `package.json`, `tsconfig.json`, dan `remotion.config.ts` (`remotion@4.0.220`, React `^18.3.1`, Three.js `^0.169.0`, `@react-three/fiber@^8.17.10`, `zod@3.22.3`, `Config.setChromiumOpenGlRenderer('angle')`).
- [x] Buat sistem palet OKLCH 2026 di `src/config/themes.ts` (`corporateLight`, `bioDigitalDark`, `liquidGlassTech`, `warmEditorial`) lengkap dengan helper `oklchToLinearRgb`, `oklchToRgba`, `mixOklch`, `OKLCH_GLSL_SNIPPET`, dan `ThemeKey`.
- [x] Buat utilitas animasi loop dan noise di `src/utils/loopMath.ts` (`getCircularPhase`, `easeOutExpo`, `easeOutSwiss`, `easeWipeSymmetric`, `getOverlayBackground`, `CHROMA_GREEN_HEX`) dan `src/utils/noiseAndRandom.ts` (`createSeededRandom`, `simplexNoise3D`).
- [x] Buat katalog 68 mutasi varian (`m01a`–`m17d`) dan registry master (`M01`–`M17`) di `src/config/variant-presets.json`, `src/config/variantPresets.ts`, dan `src/config/masterRegistry.ts`.

### 1.2 Pipeline Metadata, CSV, & Batch Render
- [x] Parser metadata `scripts/sync-metadata.mjs` → menghasilkan `src/data/clips-metadata.json` dan `src/data/batchMatrix.ts` (`136` klip: `N1=32`, `N2=32`, `N3=40`, `N4=32`).
- [x] Generator & validator CSV `scripts/export-csv.mjs` → menghasilkan `dist/metadata/adobe_stock_upload.csv` (`137` baris) dan `dist/metadata/shutterstock_upload.csv` (`137` baris), tervalidasi `136 clips (272 platform listings) with 0 errors`.
- [x] Skrip batch render `scripts/render-batch.mjs` dengan flag CLI (`--dry-run`, `--niche`, `--master`, `--clip`, `--limit`, `--scale`, `--concurrency`, `--gl`, `--skip-existing`, `--out-dir`).
- [x] Auto-deteksi arsitektur CPU di `scripts/render-batch.mjs` (`os.arch() === 'arm64'` menggunakan concurrency `4`–`6` otomatis di Apple Silicon M1, `x64` menggunakan concurrency `1` di Intel MacBook; default GL `angle`; output `96` H.264 loops, `20` ProRes 4444 Alpha `_alp.mov`, `20` Green Screen H.264 `_gs.mp4`).

### 1.3 Niche 1 — Optical & Glass Tech (`M01`–`M04`, 32 Klip / 64 Listing)
- [x] Helper WebGL/Three.js bersama di `src/shaders/commonGlsl.ts` dan `src/components/three/FullScreenShaderQuad.tsx`.
- [x] Implementasi 4 Master di `src/compositions/niche1/`:
  - [x] `M01` — `RibbedGlassMaster.tsx`
  - [x] `M02` — `CurvedPrismMaster.tsx`
  - [x] `M03` — `FrostedBlobsMaster.tsx`
  - [x] `M04` — `HoloSilkMaster.tsx`
  - [x] Barrel export `src/compositions/niche1/index.tsx`
- [x] Verifikasi Niche 1: `npm run typecheck`, render still `M01`–`M04`, uji loop seamless `M01` (`frame 0` vs `449`), dan 4 smoke render `--scale=0.1` + `ffprobe`.

### 1.4 Niche 2 — Kinetic Bento & Data Grids (`M05`–`M08`, 32 Klip / 64 Listing)
- [x] Implementasi 4 Master di `src/compositions/niche2/`:
  - [x] `M05` — `BentoGridMaster.tsx`
  - [x] `M06` — `BlueprintMaster.tsx`
  - [x] `M07` — `DotMatrixMaster.tsx`
  - [x] `M08` — `IsoLinesMaster.tsx`
  - [x] Barrel export `src/compositions/niche2/index.tsx`
- [x] Verifikasi Niche 2: `npm run typecheck`, render still `M05`–`M08`, uji loop seamless `M05` & `M07` (`frame 0` vs `449`), dan 4 smoke render `--scale=0.1` + `ffprobe`.

### 1.5 Niche 3 — Functional HUD, Overlays & Transitions (`M09`–`M13`, 40 Klip / 80 Listing)
- [x] Implementasi 5 Master di `src/compositions/niche3/` (mendukung mode Alpha `_alp.mov` ProRes 4444 & Chroma Green `#00FF00` `_gs.mp4`):
  - [x] `M09` — `WipeTransitionMaster.tsx`
  - [x] `M10` — `LowerThirdMaster.tsx`
  - [x] `M11` — `ViewfinderMaster.tsx`
  - [x] `M12` — `UiUtilityMaster.tsx`
  - [x] `M13` — `SocialIconsMaster.tsx`
  - [x] Barrel export `src/compositions/niche3/index.tsx`
- [x] Verifikasi Niche 3: `npm run typecheck`, 6 still check (termasuk cakupan penuh 100% `M09` di frame 45), dan 5 smoke render `--scale=0.1` untuk varian `_alp.mov` + `_gs.mp4` beserta `ffprobe`.

### 1.6 Niche 4 — Luxury & Atmospheric Loops (`M14`–`M17`, 32 Klip / 64 Listing) & Finalisasi Root
- [x] Implementasi 4 Master di `src/compositions/niche4/`:
  - [x] `M14` — `CausticsMaster.tsx`
  - [x] `M15` — `SilkWavesMaster.tsx`
  - [x] `M16` — `ArchPortalMaster.tsx`
  - [x] `M17` — `GlassOrbsMaster.tsx`
  - [x] Barrel export `src/compositions/niche4/index.tsx`
- [x] Update `src/Root.tsx` untuk mendaftarkan 4 `<Folder>` (`Niche-1-Optical-Glass`, `Niche-2-Kinetic-Bento`, `Niche-3-Functional-HUD`, `Niche-4-Luxury-Atmospheric`) dan seluruh `M01`–`M17`, serta hapus `src/compositions/MasterScaffold.tsx`.
- [x] Verifikasi menyeluruh: `npm run typecheck`, `npm run compositions` (`17` komposisi), still `M14`–`M17`, uji loop `M16` (`frame 0` vs `449`), 4 smoke render `--scale=0.1` + `ffprobe`, `npm run export:csv`, dan `npm run render:dry`. File sementara (`/tmp/*.png` & `dist/renders/`) sudah dibersihkan.

---

## 2. Belum Dikerjakan (`[ ]`)

### 2.1 Sinkronisasi ke MacBook Pro M1 (`arm64`)
- [ ] Commit dan push seluruh perubahan proyek dari MacBook kantor ke repositori Git.
- [ ] Di MacBook Pro M1 rumah: jalankan `git pull` dan `npm install` agar binary Remotion & Chromium native `arm64` terpasang.
- [ ] Jalankan `npm run render:dry` di MacBook Pro M1 untuk memastikan deteksi otomatis menampilkan `darwin-arm64` dan concurrency `4`–`6`.

### 2.2 Preview Opsional di Remotion Studio
- [ ] Jalankan `npm run dev` (`remotion studio src/index.ts`) untuk inspeksi visual cepat terhadap mutasi varian `m01a`–`m17d` sebelum render 4K memakan waktu panjang.

### 2.3 Render Produksi 4K Penuh (`dist/renders/`)
Jalankan per niche (disarankan di MacBook Pro M1 agar cepat dan aman dilanjutkan jika terhenti berkat `--skip-existing`):
- [ ] Render Niche 1 (32 klip H.264 4K):
  ```bash
  node scripts/render-batch.mjs --niche=1 --skip-existing
  ```
- [ ] Render Niche 2 (32 klip H.264 4K):
  ```bash
  node scripts/render-batch.mjs --niche=2 --skip-existing
  ```
- [ ] Render Niche 3 (40 klip: 20 ProRes 4444 Alpha `_alp.mov` + 20 Chroma Green `_gs.mp4`):
  ```bash
  node scripts/render-batch.mjs --niche=3 --skip-existing
  ```
- [ ] Render Niche 4 (32 klip H.264 4K):
  ```bash
  node scripts/render-batch.mjs --niche=4 --skip-existing
  ```
- *(Alternatif satu perintah penuh: `node scripts/render-batch.mjs --skip-existing`)*

### 2.4 Quality Assurance (QA) Hasil Render 4K
- [ ] Sampling putar ulang klip hasil render 4K di NLE (Premiere Pro / DaVinci Resolve / CapCut) atau VLC untuk memastikan transisi loop mulus tanpa stutter di detik ke-15.
- [ ] Uji transparansi file `_alp.mov` (Niche 3) di atas footage background video pada timeline NLE.
- [ ] Uji chroma key `#00FF00` pada file `_gs.mp4` (Niche 3) untuk memastikan tidak ada artefak tepi atau green spill yang mengganggu.
- [ ] Verifikasi jumlah akhir output di `dist/renders/` mencapai tepat `136` file video sesuai nama file di CSV.

### 2.5 Upload & Submit ke Microstock Agency
- [ ] Pastikan metadata final sudah ter-generate bersih (`npm run export:csv`).
- [ ] Upload `136` klip 4K + `dist/metadata/adobe_stock_upload.csv` ke portal kontributor **Adobe Stock** (`136` listing).
- [ ] Upload `136` klip 4K + `dist/metadata/shutterstock_upload.csv` ke portal kontributor **Shutterstock** (`136` listing).

### 2.6 Ekspansi Opsional (Fase Berikutnya)
- [ ] Pertimbangkan ekspansi ke `272` klip unik / `544` listing (penambahan variasi tema, orientasi vertikal `1080x1920`, atau frame rate `60fps`) sesuai catatan di `master_list_prompt_metadata_microstock_remotion_136_klip_272_listing.md`.

