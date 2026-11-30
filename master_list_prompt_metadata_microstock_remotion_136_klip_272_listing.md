# Master List Prompt & Metadata Microstock Remotion (4 Niche)

Dokumen ini berisi cetak biru lengkap produksi *motion graphic* berbasis **Remotion (React + Three.js/GLSL/SVG)** untuk **Adobe Stock** dan **Shutterstock**. Seluruh struktur nama file, judul, deskripsi, kata kunci, dan kategori telah disesuaikan dengan standar CSV dan kebijakan kurasi resmi masing-masing platform.

---

## 1. Ringkasan Matriks Produksi (136 Klip Unik = 272 Listing Platform)

| Niche | Master Engine | Variasi Unik (Mutasi 2-Sumbu) | Format Output Ganda | Klip Video Unik | Total Listing (Adobe + Shutterstock) |
| :--- | :---: | :---: | :--- | :---: | :---: |
| **1. Optical & Glass Tech** | 4 (M01–M04) | 16 | `16:9` (4K) & `9:16` (4K) | **32 Klip** | **64 Listing** |
| **2. Kinetic Bento & Data Grids** | 4 (M05–M08) | 16 | `16:9` (4K) & `9:16` (4K) | **32 Klip** | **64 Listing** |
| **3. Functional HUD, Overlays & Transitions** | 5 (M09–M13) | 20 | `ProRes 4444 Alpha (.mov)` & `Green Screen (.mp4)` | **40 Klip** | **80 Listing** |
| **4. Luxury & Atmospheric Loops** | 4 (M14–M17) | 16 | `9:16` (4K) & `16:9` (4K) | **32 Klip** | **64 Listing** |
| **TOTAL** | **17 Master** | **68 Variasi** | **Dual-Format** | **136 Klip 4K** | **272 Listing Metadata** |

> **Catatan Hitungan:** Jika Anda ingin mencapai **272 file video unik** (544 listing), cukup aktifkan 1 sumbu tambahan di CLI (misalnya merender setiap variasi Niche 3 ke `16:9` dan `9:16`, serta merender versi *Slow Ambient* dan *Dynamic Pulse* untuk Niche 1, 2, dan 4).

---

## 2. Referensi Resmi Kategori & Aturan CSV (Wajib Dipatuhi)

### A. Adobe Stock (21 Kategori Resmi — Pilih 1 per Aset)
*   **Header CSV:** `Filename,Title,Keywords,Category,Releases`
*   **Aturan Ketat:** Nama file $\le 30$ karakter (tanpa spasi), Judul $\le 70$ karakter (**tanpa tanda koma**, tanpa spesifikasi teknis seperti `4K`, `HD`, `60fps`, atau `ProRes`), 15–25 kata kunci diurutkan dari yang terkuat (10 pertama berbobot tertinggi).
*   **Kategori yang Dipakai dalam Proyek Ini:**
    *   `Graphic Resources` **(CSV ID: `8`)** — Backgrounds, tekstur, pola, elemen desain, transisi, komponen UI.
    *   `Technology` **(CSV ID: `19`)** — Antarmuka digital, AI, data, HUD, teknologi modern.
    *   `Business` **(CSV ID: `3`)** — Latar presentasi korporat, *grid* bisnis, visual profesional.
    *   `Buildings and Architecture` **(CSV ID: `2`)** — Lengkungan 3D minimalis, *blueprint* arsitektural.
    *   `Science` **(CSV ID: `16`)** — Visualisasi data matriks, simulasi gelombang optik/ilmiah.
    *   *(Daftar lengkap 21 ID resmi: 1 Animals, 2 Buildings and Architecture, 3 Business, 4 Drinks, 5 The Environment, 6 States of Mind, 7 Food, 8 Graphic Resources, 9 Hobbies and Leisure, 10 Industry, 11 Landscapes, 12 Lifestyle, 13 People, 14 Plants and Flowers, 15 Culture and Religion, 16 Science, 17 Social Issues, 18 Sports, 19 Technology, 20 Transport, 21 Travel).*

### B. Shutterstock VIDEO (19 Kategori Resmi — Pilih 1–2 per Aset)
*   **Header CSV:** `Filename,Description,Keywords,Categories,Mature Content,Editorial`
*   **PERINGATAN KRITIS (Sering Bikin CSV Ditolak):** Pada dokumentasi resmi Shutterstock, 7 kategori berikut **TIDAK TERSEDIA UNTUK VIDEO** (hanya untuk foto/vektor): ~~`Abstract`~~, ~~`Beauty/Fashion`~~, ~~`Celebrities`~~, ~~`Interiors`~~, ~~`Miscellaneous`~~, ~~`Parks/Outdoor`~~, ~~`Vintage`~~.
*   **19 Kategori Resmi Khusus Video Shutterstock:**
    `Animals/Wildlife`, `Arts`, `Backgrounds/Textures`, `Buildings/Landmarks`, `Business/Finance`, `Education`, `Food and Drink`, `Healthcare/Medical`, `Holidays`, `Industrial`, `Nature`, `Objects`, `People`, `Religion`, `Science`, `Signs/Symbols`, `Sports/Recreation`, `Technology`, `Transportation`.
*   **Aturan Ketat:** Deskripsi berupa kalimat bahasa Inggris faktual ($\le 200$ karakter direkomendasikan), 7–50 kata kunci bahasa Inggris dipisah koma, maksimal 2 kategori video resmi dipisah koma.

---

## 3. Tiga Pipeline Prompt Otomatisasi (Setup Awal)

### Pipeline Prompt 1 — Generator Palet Warna OKLCH (`themes.ts`)
> **Prompt:** "Buatkan file TypeScript `src/config/themes.ts` untuk Remotion yang berisi 4 palet warna profesional 2026 dalam ruang warna OKLCH (beserta fungsi konversi linear RGB untuk GLSL agar bebas warna keruh di titik transisi): 1) `corporateLight` (putih bersih, perak, biru slate lembut), 2) `bioDigitalDark` (abu-abu gelap `#090C12`, cyan, hijau emerald neon tipis), 3) `liquidGlassTech` (biru indigo, periwinkle, cyan optik, highlight putih kaca), 4) `warmEditorial` (krem hangat, peach terracotta lembut, ungu muted). Sertakan tipe `ThemeKey` untuk validasi Zod schema."

### Pipeline Prompt 2 — Generator Batch Render Matrix CLI (`render-batch.mjs`)
> **Prompt:** "Buatkan skrip Node.js `scripts/render-batch.mjs` menggunakan `@remotion/renderer` yang membaca array konfigurasi `BATCH_MATRIX` (berisi `filename`, `compositionId`, `width`, `height`, `fps`, `durationInFrames`, `codec`, `proresProfile`, dan `inputProps`). Pastikan skrip mendukung ekspor otomatis ke H.264 high-bitrate (`--crf=14`, `yuv420p`) untuk `.mp4` dan Apple ProRes 4444 (`pixelFormat: 'yuva444p10le'`) untuk aset transparan `.mov`, serta mencatat durasi render per klip."

### Pipeline Prompt 3 — Generator CSV Massal Adobe Stock & Shutterstock (`export-csv.mjs`)
> **Prompt:** "Buatkan skrip Node.js `scripts/export-csv.mjs` yang membaca file metadata JSON dari 136 klip dan mengekspor 2 file CSV UTF-8 terpisah: `adobe_stock_upload.csv` (validasi panjang Filename $\le 30$ karakter, Title $\le 70$ karakter tanpa koma, Category berupa ID angka 1–21) dan `shutterstock_upload.csv` (validasi Categories hanya mengizinkan 19 kategori video resmi Shutterstock dan menolak keras kategori foto seperti `Abstract` atau `Interiors`)."

---

## 4. NICHE 1 — Optical & Glass Tech Backgrounds (32 Klip / 64 Listing)
*Standar Teknis:* 4K (`3840x2160` untuk `16:9` & `2160x3840` untuk `9:16`), 30fps, 450 frame (15 detik), 100% *Seamless Loop* ($\theta = \frac{\text{frame}}{450} \times 2\pi$), *anti-banding grain* 2%, *copy space* 50%.

---

### M01 — Ribbed / Fluted Glass Gradient
**Master Engine Prompt (Remotion + `@remotion/three` GLSL):**
> "Bangun komponen Remotion `RibbedGlassMaster.tsx` menggunakan `@remotion/three` dan custom GLSL fragment shader. Buat animasi gradasi cair berbasis multi-harmonic sine wave (`sin(t) + 0.5*sin(2t)`) menggunakan ruang warna linear/OKLCH di balik permukaan kaca bergaris (*ribbed/fluted glass*). Tambahkan distorsi refraksi UV sinusoidal sesuai `ribDensity` dan `ribAngle`, *chromatic aberration* mikro (`0.003` pada kanal R/B di tepi garis), serta *procedural film grain* 2% anti-banding. Pastikan loop sempurna 450 frame (30fps) via fase melingkar `(cos(theta), sin(theta))` dan ekspos *props* Zod untuk `theme`, `ribDensity`, `ribAngle`, `speed`, dan `zoom`."

#### Variasi M01-A (Corporate Light — Garis Vertikal Renggang, Tempo Lambat)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `ribDensity: 18`, `ribAngle: 0°`, `speed: 1`, `zoom: 1.0`, ruang terang luas di tengah untuk teks presentasi.
*   **Clip 001 (`16:9`) — `m01a_ribglass_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `White ribbed glass gradient wave corporate background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `ribbed glass, gradient, white, background, seamless loop, corporate, minimalist, fluted glass, abstract, wave, clean, modern, presentation, light, glassmorphism, motion, bright, business`
    *   **Shutterstock:** Description: `Minimalist white and silver ribbed glass gradient background with smooth wavy light refraction in a seamless loop for corporate presentations.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `ribbed glass, fluted glass, white background, gradient, seamless loop, corporate, minimalist, presentation, wave, refraction, glassmorphism, clean, bright, modern, motion graphic, business, soft light, texture`
*   **Clip 002 (`9:16`) — `m01a_ribglass_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical white ribbed glass gradient minimalist background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, ribbed glass, gradient, white, background, seamless loop, minimalist, fluted glass, portrait, mobile, clean, modern, light, wave, glassmorphism, soft, bright, abstract`
    *   **Shutterstock:** Description: `Vertical minimalist white ribbed glass gradient background with subtle flowing light waves in a seamless loop for mobile social media stories.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `vertical video, ribbed glass, white background, gradient, seamless loop, minimalist, mobile, portrait, social media, fluted glass, clean, light, wave, glassmorphism, modern, motion graphic, bright, corporate`

#### Variasi M01-B (Bio-Digital Dark — Garis Diagonal Rapat, Aksen Neon)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `ribDensity: 42`, `ribAngle: 28°`, `speed: 2`, `zoom: 1.1`, kontras gelap elegan untuk teknologi AI & *cybersecurity*.
*   **Clip 003 (`16:9`) — `m01b_ribglass_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark neon diagonal ribbed glass abstract technology background` | Category: `Technology (ID: 19)` | Keywords: `dark, ribbed glass, neon, technology, background, seamless loop, diagonal, cyan, emerald, futuristic, abstract, gradient, artificial intelligence, digital, modern, glow, refraction, cyber`
    *   **Shutterstock:** Description: `Dark diagonal fluted glass background with glowing cyan and emerald neon gradient refraction looping seamlessly for AI and technology videos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `dark background, ribbed glass, neon, cyan, green, technology, futuristic, seamless loop, diagonal, artificial intelligence, digital, refraction, glow, gradient, modern, motion graphic, cyber, glass`
*   **Clip 004 (`9:16`) — `m01b_ribglass_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark neon diagonal fluted glass tech background loop` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, ribbed glass, neon, technology, background, seamless loop, cyan, diagonal, futuristic, mobile, portrait, digital, gradient, glow, modern, cyber, abstract`
    *   **Shutterstock:** Description: `Vertical dark diagonal ribbed glass background with glowing cyan and green neon light waves looping seamlessly for tech reels and ads.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, dark background, ribbed glass, neon, technology, futuristic, seamless loop, cyan, mobile, portrait, social media, digital, glow, gradient, modern, cyber, refraction, motion graphic`

#### Variasi M01-C (Liquid Glass Tech — Macro Close-Up, Pembiasan Kuat)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `ribDensity: 10`, `ribAngle: -15°`, `speed: 1`, `zoom: 1.8`, *chromatic aberration* `0.005` fokus makro lensa biru indigo.
*   **Clip 005 (`16:9`) — `m01c_ribglass_mac_169.mp4`**
    *   **Adobe Stock:** Title: `Blue liquid glass macro fluted lens refraction background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `blue, liquid glass, ribbed glass, macro, refraction, background, seamless loop, indigo, cyan, optical, prism, abstract, technology, modern, smooth, gradient, glass, wave`
    *   **Shutterstock:** Description: `Macro close-up of blue indigo liquid glass with wide fluted lens refraction and subtle chromatic aberration in a smooth seamless loop.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `blue background, liquid glass, macro, fluted glass, refraction, optical, prism, seamless loop, indigo, cyan, technology, modern, gradient, glassmorphism, chromatic aberration, smooth, wave, motion graphic`
*   **Clip 006 (`9:16`) — `m01c_ribglass_mac_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue liquid glass macro refraction background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, blue, liquid glass, macro, refraction, background, seamless loop, indigo, cyan, portrait, mobile, optical, glass, modern, gradient, prism, abstract, wave`
    *   **Shutterstock:** Description: `Vertical macro view of flowing blue liquid glass behind wide fluted glass ribs with smooth optical refraction looping seamlessly for mobile apps.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, blue background, liquid glass, macro, refraction, optical, seamless loop, mobile, portrait, indigo, cyan, technology, gradient, modern, prism, fluted glass, smooth, motion graphic`

#### Variasi M01-D (Warm Editorial — Garis Horizontal Lembut, Palet Peach)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `ribDensity: 24`, `ribAngle: 90°`, `speed: 1`, `zoom: 1.0`, arah gelombang terbalik, cocok untuk *brand* gaya hidup & kecantikan.
*   **Clip 007 (`16:9`) — `m01d_ribglass_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Warm pastel horizontal ribbed glass gradient background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `warm, pastel, peach, ribbed glass, gradient, background, seamless loop, horizontal, soft, lifestyle, editorial, cream, abstract, elegant, aesthetic, glass, wave, smooth`
    *   **Shutterstock:** Description: `Warm peach and cream pastel gradient moving softly behind horizontal fluted glass in a calm seamless loop for lifestyle and beauty branding.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `pastel background, warm gradient, peach, cream, ribbed glass, horizontal, seamless loop, lifestyle, beauty, aesthetic, soft, elegant, editorial, glassmorphism, wave, calm, motion graphic, design`
*   **Clip 008 (`9:16`) — `m01d_ribglass_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical warm pastel horizontal ribbed glass background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, warm, pastel, peach, ribbed glass, gradient, background, seamless loop, portrait, mobile, aesthetic, lifestyle, cream, soft, elegant, glass, modern, smooth`
    *   **Shutterstock:** Description: `Vertical warm pastel peach and cream gradient flowing behind horizontal ribbed glass in a seamless loop for beauty reels and social stories.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, pastel background, warm gradient, peach, ribbed glass, seamless loop, mobile, portrait, social media, beauty, lifestyle, aesthetic, soft, elegant, cream, glass, smooth, motion graphic`

---

### M02 — Curved Prism Lens Wave
**Master Engine Prompt (Remotion + `@remotion/three` GLSL):**
> "Buat komponen Remotion `CurvedPrismMaster.tsx` dengan fragment shader GLSL yang menyimulasikan lengkungan lensa prisma silinder (*curved cylindrical lens refraction*). Buat gelombang cahaya cair yang dibiaskan oleh 2–5 pita lengkung optik dengan pemisahan spektrum RGB tipis di puncak lengkungan dan *specular highlight* halus. Gunakan fase $\theta$ 450 frame untuk *seamless loop*, ruang warna OKLCH, *grain* 2%, dan *props* `theme`, `curveCount`, `curvature`, `dispersion`, `axis`."

#### Variasi M02-A (Corporate Light — Lengkungan Besar Halus)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `curveCount: 2`, `curvature: 0.35`, `dispersion: 0.002`, `axis: 'horizontal'`.
*   **Clip 009 (`16:9`) — `m02a_prism_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `Clean white curved prism glass wave corporate background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `prism, glass, white, curved, wave, background, seamless loop, corporate, clean, optical, minimalist, refraction, bright, light, modern, business, smooth, silver`
    *   **Shutterstock:** Description: `Clean white and silver curved prism glass wave with gentle optical refraction in a seamless loop for corporate keynotes and presentations.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `white background, prism, glass wave, optical, refraction, seamless loop, corporate, minimalist, clean, bright, presentation, modern, silver, business, smooth, light, motion graphic, texture`
*   **Clip 010 (`9:16`) — `m02a_prism_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical white curved prism glass minimalist background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, prism, glass, white, curved, background, seamless loop, minimalist, portrait, mobile, clean, optical, bright, wave, modern, corporate, light, smooth`
    *   **Shutterstock:** Description: `Vertical minimalist white curved glass prism background with soft flowing light refraction in a seamless loop for modern mobile interfaces.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `vertical video, white background, prism, curved glass, optical, seamless loop, minimalist, mobile, portrait, clean, bright, wave, modern, corporate, social media, light, smooth, motion graphic`

#### Variasi M02-B (Bio-Digital Dark — 5 Pita Prisma Tajam)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `curveCount: 5`, `curvature: 0.65`, `dispersion: 0.006`, `axis: 'diagonal'`.
*   **Clip 011 (`16:9`) — `m02b_prism_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark neon curved optical prism light waves technology background` | Category: `Technology (ID: 19)` | Keywords: `dark, prism, optical, neon, technology, background, seamless loop, cyan, green, futuristic, wave, refraction, digital, abstract, modern, light, glow, dispersion`
    *   **Shutterstock:** Description: `Dark futuristic background with five diagonal curved optical prism waves refracting cyan and emerald neon light in a seamless loop.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `dark background, prism, optical, neon, cyan, emerald, technology, futuristic, seamless loop, wave, refraction, digital, glow, modern, dispersion, light, motion graphic, futuristic tech`
*   **Clip 012 (`9:16`) — `m02b_prism_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark neon optical prism waves tech background loop` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, prism, optical, neon, technology, background, seamless loop, cyan, futuristic, mobile, portrait, wave, digital, glow, modern, refraction, abstract`
    *   **Shutterstock:** Description: `Vertical dark neon prism background with diagonal curved optical waves glowing in cyan and green in a seamless loop for tech social videos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, dark background, prism, neon, optical, technology, futuristic, seamless loop, mobile, portrait, cyan, wave, digital, glow, modern, social media, refraction, motion graphic`

#### Variasi M02-C (Liquid Glass Tech — Lensa Tunggal Macro)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `curveCount: 1`, `curvature: 0.85`, `dispersion: 0.007`, `axis: 'radial'`.
*   **Clip 013 (`16:9`) — `m02c_prism_mac_169.mp4`**
    *   **Adobe Stock:** Title: `Blue glass lens chromatic dispersion liquid wave background` | Category: `Technology (ID: 19)` | Keywords: `blue, lens, glass, liquid, chromatic, dispersion, background, seamless loop, optical, indigo, cyan, modern, technology, refraction, wave, macro, smooth, abstract`
    *   **Shutterstock:** Description: `Macro curved blue liquid glass lens with subtle chromatic spectrum dispersion and smooth flowing highlights in a seamless loop.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `blue background, liquid glass, lens, optical, chromatic dispersion, refraction, seamless loop, indigo, cyan, macro, technology, modern, smooth, wave, glow, motion graphic, futuristic, design`
*   **Clip 014 (`9:16`) — `m02c_prism_mac_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue liquid glass lens refraction background loop` | Category: `Technology (ID: 19)` | Keywords: `vertical, blue, liquid, glass, lens, refraction, background, seamless loop, portrait, mobile, indigo, cyan, optical, modern, technology, wave, smooth, macro`
    *   **Shutterstock:** Description: `Vertical macro blue liquid glass lens refraction background with smooth chromatic highlights looping seamlessly for mobile product promos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, blue background, liquid glass, lens, optical, refraction, seamless loop, mobile, portrait, indigo, cyan, technology, modern, smooth, wave, social media, promo, motion graphic`

#### Variasi M02-D (Warm Editorial — Gelombang Kaca Pastel)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `curveCount: 3`, `curvature: 0.45`, `dispersion: 0.003`, `axis: 'vertical'`.
*   **Clip 015 (`16:9`) — `m02d_prism_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Warm peach curved glass wave aesthetic gradient background` | Category: `Graphic Resources (ID: 8)` | Keywords: `warm, peach, curved, glass, wave, gradient, background, seamless loop, pastel, aesthetic, soft, elegant, cream, optical, lifestyle, modern, smooth, abstract`
    *   **Shutterstock:** Description: `Warm peach and cream curved glass prism waves glowing softly in a tranquil seamless loop for editorial, fashion, and lifestyle videos.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `warm background, peach, pastel, curved glass, prism, wave, seamless loop, aesthetic, lifestyle, editorial, soft, elegant, cream, gradient, optical, modern, smooth, motion graphic`
*   **Clip 016 (`9:16`) — `m02d_prism_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical warm peach curved glass aesthetic background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, warm, peach, curved, glass, aesthetic, background, seamless loop, pastel, portrait, mobile, soft, elegant, lifestyle, cream, gradient, wave, smooth`
    *   **Shutterstock:** Description: `Vertical warm pastel peach curved glass wave background with soft optical refraction in a seamless loop for beauty and lifestyle stories.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, warm background, peach, pastel, curved glass, seamless loop, mobile, portrait, aesthetic, beauty, lifestyle, social media, soft, elegant, gradient, wave, smooth, motion graphic`

---

### M03 — Frosted Glass Morphing Blobs
**Master Engine Prompt (Remotion + `@remotion/three` GLSL):**
> "Buat komponen Remotion `FrostedBlobsMaster.tsx` dengan metaball/organic blob shader di GPU di balik lapisan kaca buram (*frosted glass diffusion*) dengan mikro-tekstur kaca halus (*frosted grain* 2.5%). Gunakan interpolasi warna OKLCH untuk 4 sumber cahaya yang bermorfosis lambat secara siklis 450 frame dengan area kontras tenang 60% untuk keterbacaan teks. Ekspos *props* `theme`, `blobCount`, `frostIntensity`, `layoutOffset` (`center` vs `sideCopySpace`), dan `speed`."

#### Variasi M03-A (Corporate Light — Samping Kiri Copy Space)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `blobCount: 3`, `frostIntensity: 0.7`, `layoutOffset: 'rightFocus'` (kiri bersih untuk judul).
*   **Clip 017 (`16:9`) — `m03a_frost_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `White frosted glass soft light morphing background copy space` | Category: `Graphic Resources (ID: 8)` | Keywords: `frosted glass, white, soft, light, morphing, background, seamless loop, copy space, corporate, clean, minimalist, blur, modern, presentation, bright, gradient, business, smooth`
    *   **Shutterstock:** Description: `Clean white frosted glass background with soft morphing silver and pale blue light on the right side leaving generous copy space in a seamless loop.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `frosted glass, white background, copy space, corporate, minimalist, soft light, morphing, seamless loop, presentation, clean, bright, gradient, modern, business, glassmorphism, blurred, smooth, motion graphic`
*   **Clip 018 (`9:16`) — `m03a_frost_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical white frosted glass minimalist soft background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, frosted glass, white, minimalist, soft, background, seamless loop, portrait, mobile, clean, copy space, bright, gradient, modern, corporate, blur, light, smooth`
    *   **Shutterstock:** Description: `Vertical white frosted glass background with soft glowing light blobs and generous clean copy space in a seamless loop for mobile UI and stories.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `vertical video, frosted glass, white background, copy space, minimalist, mobile, portrait, seamless loop, clean, bright, gradient, soft light, modern, corporate, social media, glassmorphism, smooth, motion graphic`

#### Variasi M03-B (Bio-Digital Dark — Aura Gelap Difusi Tinggi)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `blobCount: 4`, `frostIntensity: 0.85`, `layoutOffset: 'centerAmbient'`.
*   **Clip 019 (`16:9`) — `m03b_frost_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark frosted glass emerald cyan aura ambient background loop` | Category: `Technology (ID: 19)` | Keywords: `dark, frosted glass, aura, cyan, emerald, ambient, background, seamless loop, gradient, technology, glow, modern, abstract, blur, digital, minimal, smooth, futuristic`
    *   **Shutterstock:** Description: `Dark frosted glass ambient background with diffused cyan and emerald glowing morphing aura in a smooth seamless loop for tech videos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `dark background, frosted glass, aura, cyan, emerald, neon glow, ambient, seamless loop, technology, digital, futuristic, gradient, blurred, modern, glassmorphism, smooth, motion graphic, minimal`
*   **Clip 020 (`9:16`) — `m03b_frost_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark frosted glass neon aura ambient background loop` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, frosted glass, neon, aura, ambient, background, seamless loop, cyan, portrait, mobile, glow, technology, gradient, modern, blur, futuristic, smooth`
    *   **Shutterstock:** Description: `Vertical dark frosted glass background with soft diffused cyan and green aura glowing slowly in a seamless loop for dark mode mobile promos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, dark background, frosted glass, aura, neon, cyan, mobile, portrait, seamless loop, technology, ambient, glow, gradient, modern, dark mode, social media, smooth, motion graphic`

#### Variasi M03-C (Liquid Glass Tech — Kontras Biru Tajam)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `blobCount: 5`, `frostIntensity: 0.45`, `layoutOffset: 'diagonalFlow'`.
*   **Clip 021 (`16:9`) — `m03c_frost_blu_169.mp4`**
    *   **Adobe Stock:** Title: `Blue indigo frosted glass fluid mesh gradient background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `blue, indigo, frosted glass, fluid, mesh gradient, background, seamless loop, cyan, modern, technology, corporate, smooth, liquid, glowing, abstract, digital, clean, wave`
    *   **Shutterstock:** Description: `Smooth blue and indigo fluid mesh gradient glowing behind matte frosted glass in a diagonal seamless loop for SaaS and corporate videos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `blue background, indigo, frosted glass, mesh gradient, fluid, seamless loop, technology, corporate, modern, cyan, glassmorphism, smooth, liquid, digital, presentation, glow, motion graphic, clean`
*   **Clip 022 (`9:16`) — `m03c_frost_blu_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue frosted glass fluid mesh gradient background` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, blue, frosted glass, fluid, mesh gradient, background, seamless loop, indigo, portrait, mobile, modern, technology, smooth, cyan, liquid, glowing, clean, abstract`
    *   **Shutterstock:** Description: `Vertical blue and indigo fluid mesh gradient seen through matte frosted glass in a seamless loop for tech app demos and social reels.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, blue background, frosted glass, mesh gradient, fluid, seamless loop, mobile, portrait, indigo, cyan, technology, modern, smooth, glassmorphism, social media, app demo, digital, motion graphic`

#### Variasi M03-D (Warm Editorial — Difusi Matahari Terbenam Lembut)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `blobCount: 3`, `frostIntensity: 0.75`, `layoutOffset: 'bottomGlow'`.
*   **Clip 023 (`16:9`) — `m03d_frost_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Warm peach frosted glass sunset aura gradient background loop` | Category: `States of Mind (ID: 6)` | Keywords: `warm, peach, frosted glass, aura, sunset, gradient, background, seamless loop, calm, wellness, pastel, soft, cream, aesthetic, meditative, smooth, blur, light`
    *   **Shutterstock:** Description: `Calming warm peach and cream gradient aura diffused through frosted glass in a slow seamless loop for wellness, beauty, and lifestyle content.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `warm background, frosted glass, peach, pastel, aura, sunset, gradient, seamless loop, calm, wellness, beauty, lifestyle, soft, aesthetic, cream, blurred, smooth, motion graphic`
*   **Clip 024 (`9:16`) — `m03d_frost_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical warm peach frosted glass calm aura background loop` | Category: `States of Mind (ID: 6)` | Keywords: `vertical, warm, peach, frosted glass, calm, aura, background, seamless loop, pastel, portrait, mobile, wellness, soft, aesthetic, gradient, cream, smooth, light`
    *   **Shutterstock:** Description: `Vertical calming warm peach and cream aura behind frosted glass in a slow seamless loop ideal for wellness, skincare, and quote reels.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, warm background, frosted glass, peach, pastel, aura, seamless loop, mobile, portrait, calm, wellness, skincare, beauty, aesthetic, gradient, soft, smooth, motion graphic`

---

### M04 — Holographic Dispersion Silk
**Master Engine Prompt (Remotion + `@remotion/three` GLSL):**
> "Bangun komponen Remotion `HoloSilkMaster.tsx` dengan domain-warped simplex noise 4D dalam koordinat melingkar untuk menciptakan gelombang sutra tipis dengan *iridescent thin-film interference* (efek pantulan holografis halus berbasis sudut normal permukaan). Tambahkan *film grain* 2% anti-banding, *copy space* luas, dan *props* `theme`, `warpScale`, `iridescenceStrength`, `foldFrequency`, dan `contrastMode`."

#### Variasi M04-A (Corporate Light — Sutra Mutiara Iridesen)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `warpScale: 1.4`, `iridescenceStrength: 0.35`, `foldFrequency: 2.5`, `contrastMode: 'highKey'`.
*   **Clip 025 (`16:9`) — `m04a_holosilk_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `White iridescent pearl holographic silk wave background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `white, iridescent, pearl, holographic, silk, wave, background, seamless loop, pastel, luxury, clean, modern, futuristic, smooth, satin, light, shimmering, abstract`
    *   **Shutterstock:** Description: `Iridescent white pearl holographic silk waves flowing smoothly in a seamless loop for luxury branding, clean tech, and modern presentations.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `white background, iridescent, pearl, holographic, silk, wave, seamless loop, luxury, clean, modern, pastel, shimmering, satin, futuristic, smooth, light, presentation, motion graphic`
*   **Clip 026 (`9:16`) — `m04a_holosilk_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical white pearl holographic silk wave background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, white, pearl, holographic, silk, wave, background, seamless loop, iridescent, portrait, mobile, luxury, clean, modern, pastel, smooth, light, shimmering`
    *   **Shutterstock:** Description: `Vertical white pearl holographic silk waves with soft iridescent shimmer looping seamlessly for luxury product ads and social media stories.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, white background, pearl, holographic, iridescent, silk, wave, seamless loop, mobile, portrait, luxury, clean, modern, pastel, social media, shimmering, smooth, motion graphic`

#### Variasi M04-B (Bio-Digital Dark — Sutra Prisma Gelap AI)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `warpScale: 2.4`, `iridescenceStrength: 0.7`, `foldFrequency: 4.0`, `contrastMode: 'deepDark'`.
*   **Clip 027 (`16:9`) — `m04b_holosilk_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark holographic iridescent silk wave AI technology background` | Category: `Technology (ID: 19)` | Keywords: `dark, holographic, iridescent, silk, wave, technology, background, seamless loop, artificial intelligence, futuristic, neon, cyan, fluid, digital, modern, glow, chrome, abstract`
    *   **Shutterstock:** Description: `Dark holographic silk waves with glowing cyan and emerald iridescent light folds looping seamlessly for artificial intelligence and fintech promos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `dark background, holographic, iridescent, silk, wave, technology, artificial intelligence, futuristic, seamless loop, neon, cyan, fluid, digital, modern, glow, liquid metal, motion graphic, fintech`
*   **Clip 028 (`9:16`) — `m04b_holosilk_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark holographic silk wave tech background loop` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, holographic, silk, wave, technology, background, seamless loop, iridescent, portrait, mobile, futuristic, neon, cyan, digital, modern, glow, fluid`
    *   **Shutterstock:** Description: `Vertical dark iridescent holographic silk wave background glowing in neon cyan and emerald in a seamless loop for futuristic mobile videos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, dark background, holographic, iridescent, silk, wave, technology, futuristic, seamless loop, mobile, portrait, neon, cyan, digital, modern, social media, glow, motion graphic`

#### Variasi M04-C (Liquid Glass Tech — Lipatan Cairan Biru)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `warpScale: 1.8`, `iridescenceStrength: 0.55`, `foldFrequency: 3.2`, `contrastMode: 'vibrant'`.
*   **Clip 029 (`16:9`) — `m04c_holosilk_blu_169.mp4`**
    *   **Adobe Stock:** Title: `Blue violet holographic liquid silk wave background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `blue, violet, holographic, liquid, silk, wave, background, seamless loop, iridescent, gradient, fluid, futuristic, technology, modern, smooth, glowing, abstract, digital`
    *   **Shutterstock:** Description: `Flowing blue and violet holographic liquid silk waves with smooth iridescent shimmer in a seamless loop for digital media and tech events.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `blue background, violet, holographic, liquid silk, wave, iridescent, seamless loop, fluid, gradient, futuristic, technology, modern, smooth, glowing, digital, stage backdrop, motion graphic, design`
*   **Clip 030 (`9:16`) — `m04c_holosilk_blu_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue violet holographic silk wave background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, blue, violet, holographic, silk, wave, background, seamless loop, portrait, mobile, iridescent, liquid, fluid, modern, technology, gradient, smooth, glowing`
    *   **Shutterstock:** Description: `Vertical blue and violet holographic liquid silk wave background looping seamlessly for modern mobile promos, music reels, and tech stories.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, blue background, violet, holographic, silk, wave, iridescent, seamless loop, mobile, portrait, fluid, gradient, modern, technology, social media, glowing, smooth, motion graphic`

#### Variasi M04-D (Warm Editorial — Sutra Rose Gold Hangat)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `warpScale: 1.2`, `iridescenceStrength: 0.4`, `foldFrequency: 2.0`, `contrastMode: 'softWarm'`.
*   **Clip 031 (`16:9`) — `m04d_holosilk_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Warm rose gold holographic silk wave elegant background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `warm, rose gold, peach, holographic, silk, wave, background, seamless loop, elegant, luxury, satin, iridescent, soft, fashion, beauty, smooth, shimmering, aesthetic`
    *   **Shutterstock:** Description: `Elegant warm rose gold and peach holographic silk waves flowing softly in a seamless loop for luxury fashion, cosmetics, and award visuals.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `rose gold, warm background, peach, holographic, silk, wave, seamless loop, luxury, elegant, fashion, beauty, satin, iridescent, soft, shimmering, aesthetic, smooth, motion graphic`
*   **Clip 032 (`9:16`) — `m04d_holosilk_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical warm rose gold holographic silk background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, warm, rose gold, holographic, silk, background, seamless loop, peach, portrait, mobile, luxury, elegant, aesthetic, beauty, soft, wave, smooth, satin`
    *   **Shutterstock:** Description: `Vertical warm rose gold and peach silk wave background with subtle holographic sheen looping seamlessly for luxury beauty and fashion reels.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, rose gold, warm background, peach, holographic, silk, wave, seamless loop, mobile, portrait, luxury, beauty, fashion, social media, elegant, soft, smooth, motion graphic`

---

## 5. NICHE 2 — Kinetic Bento & Data Grids (32 Klip / 64 Listing)
*Standar Teknis:* 4K (`16:9` & `9:16`), 30fps, 450 frame (15 detik), *Seamless Loop*, kurva *exponential ease-out* (`cubic-bezier(0.16, 1, 0.3, 1)`), *staggered rhythm* 2–4 frame, *copy space* terstruktur.

---

### M05 — Swiss Bento Modular Grid
**Master Engine Prompt (Remotion + React SVG/CSS Grid):**
> "Bangun komponen Remotion `BentoGridMaster.tsx` bergaya *Swiss Modernism*. Render *grid* modul kotak berujung membulat (*rounded bento cells*) dengan garis tepi `1px` tajam, pengisian gradasi mikro, dan animasi pergantian sorotan (*active tile highlight*), geseran garis pemisah, serta ekspansi sel secara bergiliran (*staggered spring/expo-out easing*) yang kembali ke konfigurasi awal di frame 450. Ekspos *props* `theme`, `columns`, `rows`, `borderRadius`, `staggerDelay`, dan `copySpaceCenter`."

#### Variasi M05-A (Corporate Light — Grid Minimalis Putih Bersih)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `columns: 6`, `rows: 4`, `borderRadius: 16`, `copySpaceCenter: true`.
*   **Clip 033 (`16:9`) — `m05a_bento_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `Minimalist white modular bento grid corporate background loop` | Category: `Business (ID: 3)` | Keywords: `bento grid, modular, white, minimalist, corporate, background, seamless loop, geometric, clean, presentation, modern, swiss design, layout, grid, business, architecture, interface, motion`
    *   **Shutterstock:** Description: `Minimalist white modular bento grid animation with smooth geometric tile transitions and center copy space looping seamlessly for business slides.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `bento grid, modular, white background, minimalist, corporate, business, presentation, geometric, seamless loop, clean, modern, layout, grid, swiss style, copy space, interface, animation, motion graphic`
*   **Clip 034 (`9:16`) — `m05a_bento_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical white modular bento grid minimalist background loop` | Category: `Business (ID: 3)` | Keywords: `vertical, bento grid, modular, white, minimalist, background, seamless loop, portrait, mobile, corporate, geometric, clean, modern, layout, grid, ui, business, motion`
    *   **Shutterstock:** Description: `Vertical white minimalist bento grid motion background with smooth modular geometric blocks looping seamlessly for mobile SaaS and corporate stories.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `vertical video, bento grid, modular, white background, minimalist, mobile, portrait, corporate, business, geometric, seamless loop, clean, modern, ui design, layout, social media, animation, motion graphic`

#### Variasi M05-B (Bio-Digital Dark — Grid Gelap Garis Neon Tipis)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `columns: 8`, `rows: 5`, `borderRadius: 6`, `copySpaceCenter: false` (seluruh layar ritmis).
*   **Clip 035 (`16:9`) — `m05b_bento_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark modular geometric grid glowing cyan tech background loop` | Category: `Technology (ID: 19)` | Keywords: `dark, grid, modular, geometric, technology, background, seamless loop, cyan, neon, futuristic, digital, interface, dashboard, modern, cyber, software, data, motion`
    *   **Shutterstock:** Description: `Dark mode modular geometric bento grid with subtle glowing cyan tile highlights animating rhythmically in a seamless loop for tech videos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `dark background, bento grid, modular, geometric, technology, cyan, neon, futuristic, seamless loop, digital, interface, software, data, dark mode, modern, dashboard, cyber, motion graphic`
*   **Clip 036 (`9:16`) — `m05b_bento_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark modular tech grid glowing cyan background loop` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, grid, modular, technology, background, seamless loop, cyan, neon, portrait, mobile, futuristic, digital, geometric, interface, modern, cyber, motion`
    *   **Shutterstock:** Description: `Vertical dark mode modular tech grid with glowing cyan highlights animating cleanly in a seamless loop for futuristic app promos and reels.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, dark background, modular grid, geometric, technology, cyan, neon, mobile, portrait, futuristic, seamless loop, digital, interface, app promo, dark mode, social media, modern, motion graphic`

#### Variasi M05-C (Liquid Glass Tech — Blok Kaca Translucent)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `columns: 5`, `rows: 3`, `borderRadius: 24`, sel kaca berbingkai *gradient border* biru.
*   **Clip 037 (`16:9`) — `m05c_bento_gls_169.mp4`**
    *   **Adobe Stock:** Title: `Blue glassmorphism modular bento tiles modern background loop` | Category: `Technology (ID: 19)` | Keywords: `blue, glassmorphism, bento, modular, tiles, background, seamless loop, modern, technology, ui, translucent, geometric, corporate, clean, indigo, digital, interface, grid`
    *   **Shutterstock:** Description: `Modern blue translucent glassmorphism bento tiles gliding and highlighting smoothly in a seamless loop for SaaS presentations and web headers.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `blue background, glassmorphism, bento grid, modular, tiles, technology, modern, seamless loop, translucent, ui design, interface, corporate, saas, geometric, indigo, digital, clean, motion graphic`
*   **Clip 038 (`9:16`) — `m05c_bento_gls_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue glassmorphism modular bento background loop` | Category: `Technology (ID: 19)` | Keywords: `vertical, blue, glassmorphism, bento, modular, background, seamless loop, portrait, mobile, technology, ui, geometric, modern, indigo, digital, clean, translucent, grid`
    *   **Shutterstock:** Description: `Vertical blue glassmorphism modular bento tile animation looping seamlessly for mobile tech showcases, fintech ads, and product reels.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, blue background, glassmorphism, bento grid, modular, mobile, portrait, technology, fintech, seamless loop, ui design, geometric, modern, indigo, digital, social media, clean, motion graphic`

#### Variasi M05-D (Warm Editorial — Grid Arsitektur Krem Hangat)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `columns: 4`, `rows: 3`, `borderRadius: 0` (siku tajam editorial), garis tipis warna *terracotta*.
*   **Clip 039 (`16:9`) — `m05d_bento_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Warm cream swiss grid geometric editorial background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `warm, cream, swiss grid, geometric, editorial, background, seamless loop, minimalist, architectural, lines, modern, design, beige, clean, layout, aesthetic, motion, modular`
    *   **Shutterstock:** Description: `Warm cream and terracotta Swiss editorial modular grid with sharp geometric lines animating calmly in a seamless loop for design portfolios.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `cream background, warm tones, swiss grid, geometric, editorial, minimalist, seamless loop, architectural, design, modern, beige, terracotta, clean, layout, aesthetic, modular, lines, motion graphic`
*   **Clip 040 (`9:16`) — `m05d_bento_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical warm cream swiss geometric grid background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, warm, cream, swiss grid, geometric, background, seamless loop, portrait, mobile, editorial, minimalist, aesthetic, design, modern, beige, clean, modular, lines`
    *   **Shutterstock:** Description: `Vertical warm cream Swiss minimalist geometric grid animating smoothly in a seamless loop for architecture, fashion, and editorial reels.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, cream background, swiss grid, geometric, editorial, minimalist, mobile, portrait, seamless loop, aesthetic, design, architecture, fashion, modern, beige, social media, clean, motion graphic`

---

### M06 — Blueprint Coordinate Schematic
**Master Engine Prompt (Remotion + SVG Vector Math):**
> "Buat komponen Remotion `BlueprintMaster.tsx` berbasis SVG berpresisi tinggi yang merender kisi koordinat arsitektural, simbol *crosshair* (`+`) di setiap persimpangan, garis ukur (*dimension ticks*) yang tergambar dengan `strokeDashoffset` teranimasi, serta lingkaran kompas tipis yang berputar sinkron. Pastikan *loop* 450 frame sempurna dengan easing *expo-out* dan ekspos *props* `theme`, `gridSpacing`, `crosshairStyle`, `scanLineEnabled`, dan `density`."

#### Variasi M06-A (Corporate Light — Kertas Teknis Putih Bersih)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `gridSpacing: 80`, `crosshairStyle: 'plus'`, `scanLineEnabled: true`, garis abu-abu presisi.
*   **Clip 041 (`16:9`) — `m06a_bluepr_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `Clean white technical blueprint grid coordinate background loop` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `blueprint, grid, white, technical, coordinate, architecture, background, seamless loop, schematic, engineering, minimalist, lines, clean, geometric, design, plan, modern, precision`
    *   **Shutterstock:** Description: `Clean white architectural blueprint grid with animated crosshair coordinates and precision measurement lines looping seamlessly for engineering.` | Categories: `Backgrounds/Textures, Industrial` | Keywords: `blueprint, white background, technical grid, coordinate, architecture, engineering, schematic, seamless loop, minimalist, lines, geometric, precision, design, industrial, clean, modern, plan, motion graphic`
*   **Clip 042 (`9:16`) — `m06a_bluepr_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical white technical blueprint grid coordinate background` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `vertical, blueprint, grid, white, technical, coordinate, background, seamless loop, portrait, mobile, architecture, engineering, minimalist, lines, clean, schematic, geometric, precision`
    *   **Shutterstock:** Description: `Vertical white architectural blueprint coordinate grid with animated technical lines and crosshairs looping seamlessly for mobile presentations.` | Categories: `Backgrounds/Textures, Industrial` | Keywords: `vertical video, blueprint, white background, technical grid, coordinate, architecture, engineering, mobile, portrait, seamless loop, minimalist, schematic, lines, precision, clean, modern, social media, motion graphic`

#### Variasi M06-B (Bio-Digital Dark — Skematik CAD Gelap Neon)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `gridSpacing: 60`, `crosshairStyle: 'target'`, `scanLineEnabled: true`, *radar sweep* tipis.
*   **Clip 043 (`16:9`) — `m06b_bluepr_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark futuristic CAD schematic coordinate grid tech background` | Category: `Technology (ID: 19)` | Keywords: `dark, schematic, blueprint, coordinate, grid, technology, background, seamless loop, futuristic, hud, cyan, engineering, cad, digital, cyber, technical, lines, radar`
    *   **Shutterstock:** Description: `Dark futuristic CAD blueprint grid with glowing cyan coordinate markers and scanning measurement lines looping seamlessly for tech and robotics.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `dark background, schematic, blueprint, cad, coordinate grid, technology, futuristic, hud, cyan, seamless loop, engineering, robotics, digital, technical, scanning, lines, cyber, motion graphic`
*   **Clip 044 (`9:16`) — `m06b_bluepr_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark futuristic schematic grid coordinate background` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, schematic, grid, coordinate, technology, background, seamless loop, portrait, mobile, futuristic, hud, cyan, blueprint, technical, digital, engineering, lines`
    *   **Shutterstock:** Description: `Vertical dark futuristic schematic coordinate grid with glowing cyan technical indicators looping seamlessly for engineering and tech reels.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, dark background, schematic, blueprint, coordinate grid, technology, futuristic, hud, mobile, portrait, cyan, seamless loop, engineering, digital, technical, social media, lines, motion graphic`

#### Variasi M06-C (Liquid Glass Tech — Blueprint Biru Klasik Modern)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `gridSpacing: 72`, `crosshairStyle: 'cross'`, latar biru insinyur modern dengan garis putih semi-transparan.
*   **Clip 045 (`16:9`) — `m06c_bluepr_blu_169.mp4`**
    *   **Adobe Stock:** Title: `Blue architectural blueprint grid measurement lines background` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `blue, blueprint, architecture, grid, measurement, lines, background, seamless loop, engineering, construction, technical, plan, schematic, geometric, modern, precision, drafting, design`
    *   **Shutterstock:** Description: `Classic modern blue architectural blueprint background with animated white drafting grid, coordinates, and scale ticks in a seamless loop.` | Categories: `Backgrounds/Textures, Industrial` | Keywords: `blue background, blueprint, architecture, drafting, grid, engineering, construction, technical, seamless loop, schematic, measurement, lines, plan, precision, modern, industrial, geometric, motion graphic`
*   **Clip 046 (`9:16`) — `m06c_bluepr_blu_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue architectural blueprint grid background loop` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `vertical, blue, blueprint, architecture, grid, background, seamless loop, portrait, mobile, engineering, technical, construction, lines, schematic, drafting, modern, geometric, plan`
    *   **Shutterstock:** Description: `Vertical blue architectural blueprint drafting grid with animated white technical lines looping seamlessly for construction and real estate reels.` | Categories: `Backgrounds/Textures, Industrial` | Keywords: `vertical video, blue background, blueprint, architecture, grid, engineering, construction, real estate, mobile, portrait, seamless loop, technical, drafting, lines, schematic, social media, modern, motion graphic`

#### Variasi M06-D (Warm Editorial — Sketsa Kertas Krem Arsitektur)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `gridSpacing: 96`, `crosshairStyle: 'dot'`, gaya sketsa buku arsitek berkelas.
*   **Clip 047 (`16:9`) — `m06d_bluepr_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Warm beige architectural schematic grid lines background loop` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `warm, beige, cream, architectural, grid, lines, background, seamless loop, minimalist, schematic, design, studio, drafting, geometric, clean, elegant, modern, technical`
    *   **Shutterstock:** Description: `Warm cream minimalist architectural schematic grid with fine animated drafting lines and dots looping seamlessly for interior design studios.` | Categories: `Backgrounds/Textures, Buildings/Landmarks` | Keywords: `cream background, beige, architectural, schematic, grid, drafting, minimalist, seamless loop, design studio, lines, geometric, elegant, modern, warm tones, clean, technical, architecture, motion graphic`
*   **Clip 048 (`9:16`) — `m06d_bluepr_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical warm beige architectural grid lines background loop` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `vertical, warm, beige, architectural, grid, lines, background, seamless loop, portrait, mobile, minimalist, cream, design, drafting, geometric, elegant, modern, clean`
    *   **Shutterstock:** Description: `Vertical warm beige architectural drafting grid with fine animated coordinate lines looping seamlessly for design and architecture reels.` | Categories: `Backgrounds/Textures, Buildings/Landmarks` | Keywords: `vertical video, beige background, cream, architectural, grid, drafting, minimalist, mobile, portrait, seamless loop, design, architecture, lines, geometric, social media, elegant, modern, motion graphic`

---

### M07 — Matrix Dot & Data Wave
**Master Engine Prompt (Remotion + HTML5 Canvas / Three.js InstancedMesh):**
> "Buat komponen Remotion `DotMatrixMaster.tsx` menggunakan `InstancedMesh` di `@remotion/three` (atau 2D Canvas berkinerja tinggi) untuk merender 2.500–4.000 titik matriks yang membentuk gelombang data 3D/2D menggunakan *periodic simplex noise* dalam koordinat melingkar 450 frame. Ubah radius dan opasitas titik secara halus mengikuti ketinggian gelombang (*depth attenuation*). Ekspos *props* `theme`, `dotGridSize`, `waveAmplitude`, `cameraTilt`, dan `dotShape` (`circle` vs `square`)."

#### Variasi M07-A (Corporate Light — Gelombang Titik Abu-Abu Elegan)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `dotGridSize: 50`, `waveAmplitude: 0.6`, `cameraTilt: 35°`, `dotShape: 'circle'`.
*   **Clip 049 (`16:9`) — `m07a_dotwav_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `White minimalist dot matrix data wave corporate background` | Category: `Science (ID: 16)` | Keywords: `dot matrix, data, wave, white, minimalist, corporate, background, seamless loop, particles, technology, analytics, clean, modern, business, digital, network, grid, smooth`
    *   **Shutterstock:** Description: `Minimalist white background with an undulating 3D dot matrix data wave flowing smoothly in a seamless loop for corporate analytics presentations.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `white background, dot matrix, data wave, particles, minimalist, corporate, business, analytics, seamless loop, technology, clean, modern, digital, network, 3d wave, presentation, smooth, motion graphic`
*   **Clip 050 (`9:16`) — `m07a_dotwav_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical white dot matrix data wave minimalist background` | Category: `Science (ID: 16)` | Keywords: `vertical, dot matrix, data, wave, white, minimalist, background, seamless loop, portrait, mobile, particles, corporate, clean, technology, analytics, modern, digital, smooth`
    *   **Shutterstock:** Description: `Vertical minimalist white dot matrix data wave flowing gently in a seamless loop for mobile business, finance, and data science stories.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `vertical video, white background, dot matrix, data wave, particles, minimalist, mobile, portrait, corporate, analytics, seamless loop, technology, clean, modern, digital, social media, smooth, motion graphic`

#### Variasi M07-B (Bio-Digital Dark — Lautan Partikel Data AI)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `dotGridSize: 70`, `waveAmplitude: 1.2`, `cameraTilt: 48°`, `dotShape: 'circle'`, titik puncak menyala hijau-cyan.
*   **Clip 051 (`16:9`) — `m07b_dotwav_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark glowing dot matrix wave big data AI technology background` | Category: `Technology (ID: 19)` | Keywords: `dark, dot matrix, wave, big data, artificial intelligence, technology, background, seamless loop, particles, cyan, neon, futuristic, digital, network, science, cyber, glowing, flow`
    *   **Shutterstock:** Description: `Dark futuristic 3D ocean of glowing cyan and emerald data particles forming a smooth seamless wave for AI, big data, and cybersecurity videos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `dark background, dot matrix, big data, artificial intelligence, particles, wave, technology, futuristic, cyan, neon, seamless loop, digital, network, cybersecurity, science, glowing, 3d, motion graphic`
*   **Clip 052 (`9:16`) — `m07b_dotwav_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark glowing dot matrix AI data wave background` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, dot matrix, data, wave, technology, background, seamless loop, artificial intelligence, portrait, mobile, particles, cyan, futuristic, digital, glowing, neon, cyber`
    *   **Shutterstock:** Description: `Vertical dark glowing cyan particle dot wave flowing smoothly in a seamless loop for artificial intelligence and tech social media reels.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, dark background, dot matrix, particles, wave, artificial intelligence, technology, futuristic, mobile, portrait, cyan, neon, seamless loop, big data, digital, social media, glowing, motion graphic`

#### Variasi M07-C (Liquid Glass Tech — Perspektif Top-Down Matriks Kotak)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `dotGridSize: 45`, `waveAmplitude: 0.8`, `cameraTilt: 0°` (ortografis dari atas), `dotShape: 'square'`.
*   **Clip 053 (`16:9`) — `m07c_dotwav_top_169.mp4`**
    *   **Adobe Stock:** Title: `Blue top down geometric square matrix wave digital background` | Category: `Technology (ID: 19)` | Keywords: `blue, matrix, square, wave, geometric, digital, background, seamless loop, technology, data, grid, pattern, top view, modern, halftone, cyber, rhythmic, corporate`
    *   **Shutterstock:** Description: `Top-down view of a blue geometric square matrix pulsing in rhythmic digital waves in a seamless loop for software and fintech visuals.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `blue background, square matrix, geometric, digital wave, technology, data, grid, pattern, top view, seamless loop, halftone, fintech, software, modern, rhythmic, corporate, indigo, motion graphic`
*   **Clip 054 (`9:16`) — `m07c_dotwav_top_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue geometric square matrix wave digital background` | Category: `Technology (ID: 19)` | Keywords: `vertical, blue, matrix, square, wave, geometric, background, seamless loop, portrait, mobile, technology, data, grid, digital, modern, pattern, rhythmic, halftone`
    *   **Shutterstock:** Description: `Vertical top-down blue geometric square dot matrix pulsing in smooth waves in a seamless loop for fintech and modern mobile app backdrops.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, blue background, square matrix, geometric, digital wave, mobile, portrait, technology, fintech, seamless loop, grid, pattern, modern, data, social media, rhythmic, halftone, motion graphic`

#### Variasi M07-D (Warm Editorial — Halftone Gelombang Organik)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `dotGridSize: 40`, `waveAmplitude: 0.5`, `cameraTilt: 20°`, `dotShape: 'circle'`, warna krem & *terracotta*.
*   **Clip 055 (`16:9`) — `m07d_dotwav_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Warm cream halftone dot wave minimalist design background` | Category: `Graphic Resources (ID: 8)` | Keywords: `warm, cream, halftone, dot, wave, minimalist, background, seamless loop, pattern, organic, beige, aesthetic, modern, design, geometric, smooth, gentle, subtle`
    *   **Shutterstock:** Description: `Warm cream and terracotta halftone dot pattern rippling in gentle organic waves in a seamless loop for modern branding and editorial content.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `cream background, warm tones, halftone, dot pattern, wave, minimalist, seamless loop, organic, editorial, design, beige, terracotta, aesthetic, modern, geometric, smooth, subtle, motion graphic`
*   **Clip 056 (`9:16`) — `m07d_dotwav_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical warm cream halftone dot wave minimalist background` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, warm, cream, halftone, dot, wave, background, seamless loop, portrait, mobile, minimalist, aesthetic, beige, pattern, modern, design, gentle, smooth`
    *   **Shutterstock:** Description: `Vertical warm cream and terracotta halftone dot wave flowing calmly in a seamless loop for minimalist editorial and lifestyle social videos.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, cream background, halftone, dot pattern, wave, minimalist, mobile, portrait, seamless loop, warm tones, aesthetic, editorial, lifestyle, social media, beige, modern, smooth, motion graphic`

---

### M08 — Minimalist Isometric Tech Lines
**Master Engine Prompt (Remotion + SVG Isometric Path Engine):**
> "Bangun komponen Remotion `IsoLinesMaster.tsx` yang menggambar jaringan jalur garis isometrik bersudut $30^\circ$/$150^\circ$ (gaya sirkuit modern super bersih, bukan *cyberpunk* ramai). Animasikan pulsa cahaya tipis (*data packets*) mengalir di sepanjang jalur SVG menggunakan `strokeDasharray` dan `strokeDashoffset` tersinkronisasi 450 frame. Sisakan area tenang di tengah untuk judul dan ekspos *props* `theme`, `pathDensity`, `pulseSpeed`, `lineThickness`, dan `perspectiveAngle`."

#### Variasi M08-A (Corporate Light — Jalur Sirkuit Minimalis Perak)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `pathDensity: 'low'`, `pulseSpeed: 1`, `lineThickness: 1.5`, jalur perak dengan pulsa biru lembut.
*   **Clip 057 (`16:9`) — `m08a_isolne_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `White minimalist isometric circuit lines corporate background` | Category: `Technology (ID: 19)` | Keywords: `isometric, circuit, lines, white, minimalist, corporate, background, seamless loop, technology, network, connection, clean, digital, data, modern, business, flow, geometric`
    *   **Shutterstock:** Description: `Clean white minimalist isometric technology lines with subtle blue data pulses flowing smoothly in a seamless loop for corporate IT videos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `white background, isometric, circuit lines, minimalist, technology, corporate, network, connection, data flow, seamless loop, clean, digital, modern, business, geometric, pulse, IT, motion graphic`
*   **Clip 058 (`9:16`) — `m08a_isolne_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical white minimalist isometric circuit lines background` | Category: `Technology (ID: 19)` | Keywords: `vertical, isometric, circuit, lines, white, minimalist, background, seamless loop, portrait, mobile, technology, network, clean, digital, data, modern, corporate, connection`
    *   **Shutterstock:** Description: `Vertical white minimalist isometric circuit pathways with clean flowing data pulses looping seamlessly for mobile technology explainers.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, white background, isometric, circuit lines, minimalist, technology, mobile, portrait, seamless loop, network, data flow, clean, digital, corporate, social media, geometric, modern, motion graphic`

#### Variasi M08-B (Bio-Digital Dark — Aliran Data Jaringan Gelap)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `pathDensity: 'high'`, `pulseSpeed: 2`, `lineThickness: 1.5`, pulsa neon cyan & hijau emerald.
*   **Clip 059 (`16:9`) — `m08b_isolne_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark isometric glowing circuit data flow technology background` | Category: `Technology (ID: 19)` | Keywords: `dark, isometric, circuit, data, flow, technology, background, seamless loop, glowing, cyan, neon, network, digital, microchip, futuristic, cyber, lines, connection`
    *   **Shutterstock:** Description: `Dark isometric circuit board pathways with glowing cyan and emerald digital data pulses streaming continuously in a seamless loop for tech.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `dark background, isometric, circuit, data flow, technology, futuristic, glowing, cyan, neon, network, microchip, digital, seamless loop, cybersecurity, lines, connection, modern, motion graphic`
*   **Clip 060 (`9:16`) — `m08b_isolne_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark isometric glowing circuit data tech background` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, isometric, circuit, data, technology, background, seamless loop, portrait, mobile, glowing, cyan, neon, futuristic, network, digital, cyber, lines`
    *   **Shutterstock:** Description: `Vertical dark isometric glowing cyan circuit data streams flowing smoothly in a seamless loop for cybersecurity, AI, and fintech reels.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, dark background, isometric, circuit, data flow, technology, futuristic, mobile, portrait, cyan, neon, seamless loop, network, digital, cybersecurity, social media, glowing, motion graphic`

#### Variasi M08-C (Liquid Glass Tech — Garis Paralel Diagonal Biru)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `pathDensity: 'medium'`, `pulseSpeed: 1`, `lineThickness: 2.5`, sudut $45^\circ$ meluncur cepat.
*   **Clip 061 (`16:9`) — `m08c_isolne_blu_169.mp4`**
    *   **Adobe Stock:** Title: `Blue diagonal digital speed lines network technology background` | Category: `Technology (ID: 19)` | Keywords: `blue, diagonal, lines, speed, network, technology, background, seamless loop, digital, data, stream, modern, futuristic, fiber optic, corporate, glowing, indigo, flow`
    *   **Shutterstock:** Description: `Modern blue diagonal glowing fiber optic speed lines streaming smoothly across an indigo backdrop in a seamless loop for telecom and SaaS.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `blue background, diagonal lines, speed lines, fiber optic, network, technology, data stream, seamless loop, digital, telecom, corporate, modern, futuristic, indigo, glowing, flow, saas, motion graphic`
*   **Clip 062 (`9:16`) — `m08c_isolne_blu_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue diagonal digital speed lines tech background` | Category: `Technology (ID: 19)` | Keywords: `vertical, blue, diagonal, lines, speed, technology, background, seamless loop, portrait, mobile, digital, network, data, modern, indigo, glowing, stream, futuristic`
    *   **Shutterstock:** Description: `Vertical blue diagonal glowing digital speed lines flowing smoothly in a seamless loop for high-speed telecom, software, and mobile ads.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, blue background, diagonal lines, speed lines, technology, mobile, portrait, seamless loop, digital, network, data stream, fiber optic, modern, indigo, social media, glowing, futuristic, motion graphic`

#### Variasi M08-D (Warm Editorial — Garis Geometris Emas Halus)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `pathDensity: 'low'`, `pulseSpeed: 1`, `lineThickness: 1.2`, garis *terracotta*/emas pada krem gelap.
*   **Clip 063 (`16:9`) — `m08d_isolne_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Warm minimalist geometric gold lines luxury background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `warm, minimalist, geometric, gold, lines, luxury, background, seamless loop, elegant, modern, architectural, cream, clean, sleek, design, subtle, linear, refined`
    *   **Shutterstock:** Description: `Minimalist warm cream background with fine geometric rose gold isometric lines gliding smoothly in a seamless loop for luxury branding.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `warm background, cream, gold lines, geometric, minimalist, luxury, elegant, seamless loop, architectural, modern, design, sleek, subtle, isometric, clean, linear, branding, motion graphic`
*   **Clip 064 (`9:16`) — `m08d_isolne_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical warm minimalist geometric gold lines background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, warm, minimalist, geometric, gold, lines, background, seamless loop, portrait, mobile, luxury, elegant, cream, architectural, modern, design, sleek, clean`
    *   **Shutterstock:** Description: `Vertical minimalist warm cream background with sleek geometric gold lines animating smoothly in a seamless loop for luxury brand reels.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, warm background, cream, gold lines, geometric, minimalist, luxury, mobile, portrait, seamless loop, elegant, architectural, modern, social media, design, sleek, clean, motion graphic`

---

## 6. NICHE 3 — Functional HUD, Overlays & Transitions (40 Klip / 80 Listing)
*Standar Teknis:* 4K (`3840x2160`), 60fps untuk transisi / 30fps untuk *overlay*. Setiap variasi dirender ke 2 format jual:
1.  **Format Alpha (`_alp.mov`):** `backgroundColor: 'transparent'`, Apple ProRes 4444 (`yuva444p10le`).
2.  **Format Green Screen (`_gs.mp4`):** `backgroundColor: '#00FF00'`, H.264 High Quality, **tanpa *drop shadow* lembut / *glow* / *motion blur* transparan** (100% bebas *green spill*), menggunakan warna objek non-hijau.

---

### M09 — Geometric Wipe Transitions
**Master Engine Prompt (Remotion + SVG ClipPath/Shape Layers):**
> "Bangun komponen Remotion `WipeTransitionMaster.tsx` berdurasi 90 frame (1.5 detik pada 60fps). Buat transisi geometris 3 lapis warna yang menutup layar penuh tepat di frame 45 (*full-screen coverage* selama 2 frame untuk titik potong editor) lalu terbuka mulus di frame 90 menggunakan kurva `cubic-bezier(0.83, 0, 0.17, 1)`. Wajib mendukung *prop* `bgMode: 'alpha' | 'greenScreen'` (matikan semua *blur/shadow* saat `greenScreen`, dan hindari warna hijau pada bilah transisi). Ekspos `shapeType` (`circleExpand`, `diagonalSlices`, `bentoShutters`, `radialIris`) dan `palette`."

#### Variasi M09-A (Expanding Concentric Circles — Monokrom Biru Korporat)
*   **Prompt Mutasi:** `shapeType: 'circleExpand'`, 3 lingkaran konsentris (navy, biru elektrik, putih bersih).
*   **Clip 065 (`Alpha .mov`) — `m09a_wipe_circ_alp.mov`**
    *   **Adobe Stock:** Title: `Blue geometric circle wipe transition alpha channel overlay` | Category: `Graphic Resources (ID: 8)` | Keywords: `transition, wipe, circle, geometric, alpha channel, transparent, blue, modern, motion, video editing, corporate, clean, overlay, shape, smooth, dynamic, minimalist, opener`
    *   **Shutterstock:** Description: `Modern blue and white concentric circle geometric wipe transition with transparent alpha channel for seamless video editing cuts.` | Categories: `Backgrounds/Textures, Signs/Symbols` | Keywords: `transition, wipe transition, circle, geometric, alpha channel, transparent, blue, video editing, overlay, modern, corporate, clean, shape, smooth, dynamic, minimalist, matte, motion graphic`
*   **Clip 066 (`Green Screen .mp4`) — `m09a_wipe_circ_gs.mp4`**
    *   **Adobe Stock:** Title: `Blue geometric circle wipe transition on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `transition, wipe, circle, green screen, chroma key, blue, geometric, video editing, modern, corporate, clean, shape, overlay, dynamic, smooth, minimalist, matte, motion`
    *   **Shutterstock:** Description: `Clean blue and white expanding circle geometric wipe transition on a solid green screen chroma key background for easy video editing.` | Categories: `Backgrounds/Textures, Signs/Symbols` | Keywords: `transition, wipe transition, circle, green screen, chroma key, blue, geometric, video editing, corporate, modern, clean, shape, overlay, dynamic, smooth, minimalist, template, motion graphic`

#### Variasi M09-B (Diagonal Multi-Slice — Hitam & Oranye Modern)
*   **Prompt Mutasi:** `shapeType: 'diagonalSlices'`, 5 bilah miring $35^\circ$ menyapu layar bergiliran (*staggered*).
*   **Clip 067 (`Alpha .mov`) — `m09b_wipe_diag_alp.mov`**
    *   **Adobe Stock:** Title: `Diagonal orange black bars wipe transition transparent alpha` | Category: `Graphic Resources (ID: 8)` | Keywords: `transition, wipe, diagonal, bars, alpha channel, transparent, orange, black, dynamic, modern, video editing, geometric, sleek, sports, promo, overlay, fast, shape`
    *   **Shutterstock:** Description: `Dynamic diagonal black, white, and orange geometric bars wipe transition with transparent alpha channel for fast-paced promo editing.` | Categories: `Backgrounds/Textures, Signs/Symbols` | Keywords: `transition, wipe transition, diagonal, bars, geometric, alpha channel, transparent, orange, black, dynamic, video editing, promo, fast, modern, sleek, overlay, shape, motion graphic`
*   **Clip 068 (`Green Screen .mp4`) — `m09b_wipe_diag_gs.mp4`**
    *   **Adobe Stock:** Title: `Diagonal orange black bars wipe transition on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `transition, wipe, diagonal, bars, green screen, chroma key, orange, black, dynamic, video editing, geometric, promo, fast, modern, sleek, shape, overlay, motion`
    *   **Shutterstock:** Description: `Fast diagonal black and orange geometric stripe wipe transition on a crisp green screen chroma key background for social and commercial cuts.` | Categories: `Backgrounds/Textures, Signs/Symbols` | Keywords: `transition, wipe transition, diagonal, bars, green screen, chroma key, orange, black, dynamic, video editing, geometric, promo, fast, modern, sleek, overlay, shape, motion graphic`

#### Variasi M09-C (Staggered Bento Shutters — Putih & Perak Minimalis)
*   **Prompt Mutasi:** `shapeType: 'bentoShutters'`, 4×3 blok kotak menutup layar secara acak terstruktur.
*   **Clip 069 (`Alpha .mov`) — `m09c_wipe_grid_alp.mov`**
    *   **Adobe Stock:** Title: `Minimalist white grid blocks wipe transition alpha channel` | Category: `Graphic Resources (ID: 8)` | Keywords: `transition, wipe, grid, blocks, alpha channel, transparent, white, minimalist, geometric, clean, corporate, modern, video editing, modular, tiles, shutter, overlay, motion`
    *   **Shutterstock:** Description: `Minimalist white and silver modular grid blocks wipe transition with transparent alpha channel for clean corporate and architectural edits.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `transition, wipe transition, grid, blocks, modular, alpha channel, transparent, white, minimalist, corporate, clean, video editing, geometric, tiles, modern, shutter, overlay, motion graphic`
*   **Clip 070 (`Green Screen .mp4`) — `m09c_wipe_grid_gs.mp4`**
    *   **Adobe Stock:** Title: `Minimalist white grid blocks wipe transition on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `transition, wipe, grid, blocks, green screen, chroma key, white, minimalist, geometric, corporate, clean, modern, video editing, modular, tiles, shutter, overlay, motion`
    *   **Shutterstock:** Description: `Clean white and silver modular grid tile wipe transition on a solid green screen chroma key background for business and presentation edits.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `transition, wipe transition, grid, blocks, green screen, chroma key, white, minimalist, corporate, clean, video editing, modular, geometric, tiles, modern, overlay, shutter, motion graphic`

#### Variasi M09-D (Geometric Radial Iris — Ungu Indigo & Magenta)
*   **Prompt Mutasi:** `shapeType: 'radialIris'`, kelopak geometris 8 sisi menutup dan membuka memutar.
*   **Clip 071 (`Alpha .mov`) — `m09d_wipe_iris_alp.mov`**
    *   **Adobe Stock:** Title: `Purple geometric iris shutter transition transparent alpha` | Category: `Graphic Resources (ID: 8)` | Keywords: `transition, iris, shutter, geometric, alpha channel, transparent, purple, magenta, modern, video editing, rotation, camera, dynamic, shape, overlay, clean, stylized, opener`
    *   **Shutterstock:** Description: `Modern purple and magenta geometric camera iris shutter wipe transition with transparent alpha channel for creative video cuts.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `transition, iris transition, shutter, geometric, alpha channel, transparent, purple, magenta, video editing, modern, rotation, camera, dynamic, overlay, shape, creative, clean, motion graphic`
*   **Clip 072 (`Green Screen .mp4`) — `m09d_wipe_iris_gs.mp4`**
    *   **Adobe Stock:** Title: `Purple geometric iris shutter transition on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `transition, iris, shutter, geometric, green screen, chroma key, purple, magenta, video editing, modern, rotation, camera, dynamic, shape, overlay, clean, creative, motion`
    *   **Shutterstock:** Description: `Creative purple and magenta geometric iris shutter transition on a pure green screen chroma key backdrop for seamless video editing.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `transition, iris transition, shutter, geometric, green screen, chroma key, purple, magenta, video editing, modern, rotation, camera, dynamic, overlay, shape, creative, clean, motion graphic`

---

### M10 — Minimalist Lower-Third Bars (Tanpa Teks)
**Master Engine Prompt (Remotion + SVG Crisp Vector):**
> "Bangun komponen Remotion `LowerThirdMaster.tsx` berdurasi 240 frame (8 detik pada 30fps): animasi masuk (frame 0–30, *expo-out*), diam tenang untuk ruang teks pembeli (frame 30–210), animasi keluar terbalik (frame 210–240). **TANPA TEKS PLACEHOLDER.** Fokus pada bentuk geometris super tajam, garis aksen vertikal, dan pita nama bersih di pojok kiri bawah (`safe title area`). Wajib dukung `bgMode: 'alpha' | 'greenScreen'` (bebas *green spill* dan tanpa warna hijau pada objek)."

#### Variasi M10-A (Clean Corporate Pill Bar — Putih & Biru Navy)
*   **Prompt Mutasi:** `style: 'pillBar'`, batang utama putih dengan tab aksen biru navy di sebelah kiri.
*   **Clip 073 (`Alpha .mov`) — `m10a_lwr3_corp_alp.mov`**
    *   **Adobe Stock:** Title: `Minimalist white blue lower third banner alpha channel` | Category: `Business (ID: 3)` | Keywords: `lower third, banner, title, alpha channel, transparent, minimalist, corporate, white, blue, clean, blank, template, video editing, broadcast, overlay, modern, business, bar`
    *   **Shutterstock:** Description: `Clean blank minimalist white and navy blue corporate lower third title bar with smooth in-and-out animation on transparent alpha channel.` | Categories: `Business/Finance, Signs/Symbols` | Keywords: `lower third, title bar, banner, blank, alpha channel, transparent, corporate, minimalist, white, blue, business, broadcast, video editing, overlay, clean, modern, interview, motion graphic`
*   **Clip 074 (`Green Screen .mp4`) — `m10a_lwr3_corp_gs.mp4`**
    *   **Adobe Stock:** Title: `Minimalist white blue lower third banner on green screen` | Category: `Business (ID: 3)` | Keywords: `lower third, banner, title, green screen, chroma key, minimalist, corporate, white, blue, clean, blank, video editing, broadcast, overlay, modern, business, bar, template`
    *   **Shutterstock:** Description: `Minimalist blank white and navy blue corporate lower third banner animating smoothly on a solid green screen chroma key background.` | Categories: `Business/Finance, Signs/Symbols` | Keywords: `lower third, title bar, banner, blank, green screen, chroma key, corporate, minimalist, white, blue, business, broadcast, video editing, overlay, clean, modern, interview, motion graphic`

#### Variasi M10-B (Breaking News / Broadcast Dual Strip — Merah & Gelap)
*   **Prompt Mutasi:** `style: 'dualStrip'`, dua pita tumpuk tajam (strip atas merah menyala, strip bawah abu-abu arang).
*   **Clip 075 (`Alpha .mov`) — `m10b_lwr3_news_alp.mov`**
    *   **Adobe Stock:** Title: `Red dark broadcast news lower third bar transparent alpha` | Category: `Graphic Resources (ID: 8)` | Keywords: `lower third, news, broadcast, red, dark, alpha channel, transparent, banner, headline, blank, title, television, video editing, overlay, modern, journalism, sleek, bar`
    *   **Shutterstock:** Description: `Sleek blank red and dark charcoal broadcast news lower third dual-bar banner with crisp animation on a transparent alpha channel.` | Categories: `Business/Finance, Signs/Symbols` | Keywords: `lower third, breaking news, broadcast, red, dark, alpha channel, transparent, headline, banner, blank, television, video editing, overlay, modern, journalism, title bar, sleek, motion graphic`
*   **Clip 076 (`Green Screen .mp4`) — `m10b_lwr3_news_gs.mp4`**
    *   **Adobe Stock:** Title: `Red dark broadcast news lower third bar on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `lower third, news, broadcast, red, dark, green screen, chroma key, banner, headline, blank, title, television, video editing, overlay, modern, journalism, sleek, bar`
    *   **Shutterstock:** Description: `Blank red and charcoal broadcast news dual-bar lower third title box animating cleanly on a pure green screen chroma key backdrop.` | Categories: `Business/Finance, Signs/Symbols` | Keywords: `lower third, breaking news, broadcast, red, dark, green screen, chroma key, headline, banner, blank, television, video editing, overlay, modern, journalism, title bar, sleek, motion graphic`

#### Variasi M10-C (Tech Wireframe Bracket — Cyan & Gelap)
*   **Prompt Mutasi:** `style: 'techBracket'`, bingkai siku futuristik cyan dengan kotak pengisi semi-solid gelap.
*   **Clip 077 (`Alpha .mov`) — `m10c_lwr3_tech_alp.mov`**
    *   **Adobe Stock:** Title: `Futuristic cyan tech HUD lower third frame alpha channel` | Category: `Technology (ID: 19)` | Keywords: `lower third, hud, tech, futuristic, cyan, alpha channel, transparent, frame, bracket, blank, title, digital, interface, cyber, video editing, overlay, modern, ui`
    *   **Shutterstock:** Description: `Futuristic dark and cyan tech HUD bracket lower third blank title frame animating smoothly on a transparent alpha channel for tech videos.` | Categories: `Technology, Signs/Symbols` | Keywords: `lower third, hud, futuristic, tech, cyan, alpha channel, transparent, bracket, frame, blank, title, digital, interface, ui, video editing, overlay, cyber, motion graphic`
*   **Clip 078 (`Green Screen .mp4`) — `m10c_lwr3_tech_gs.mp4`**
    *   **Adobe Stock:** Title: `Futuristic cyan tech HUD lower third frame on green screen` | Category: `Technology (ID: 19)` | Keywords: `lower third, hud, tech, futuristic, cyan, green screen, chroma key, frame, bracket, blank, title, digital, interface, cyber, video editing, overlay, modern, ui`
    *   **Shutterstock:** Description: `Futuristic solid dark and cyan tech HUD lower third bracket title frame animating cleanly on a green screen chroma key background.` | Categories: `Technology, Signs/Symbols` | Keywords: `lower third, hud, futuristic, tech, cyan, green screen, chroma key, bracket, frame, blank, title, digital, interface, ui, video editing, overlay, cyber, motion graphic`

#### Variasi M10-D (Editorial Thin Line Accent — Krem & Emas)
*   **Prompt Mutasi:** `style: 'editorialLine'`, garis tipis horizontal memanjang diikuti kotak tipis minimalis untuk dokumenter/wawancara elegan.
*   **Clip 079 (`Alpha .mov`) — `m10d_lwr3_edit_alp.mov`**
    *   **Adobe Stock:** Title: `Elegant minimalist gold line lower third alpha channel` | Category: `Graphic Resources (ID: 8)` | Keywords: `lower third, minimalist, elegant, gold, line, alpha channel, transparent, title, documentary, clean, blank, luxury, editorial, video editing, overlay, modern, sleek, simple`
    *   **Shutterstock:** Description: `Elegant minimalist gold line and cream blank lower third title animation on a transparent alpha channel for documentaries and interviews.` | Categories: `Arts, Signs/Symbols` | Keywords: `lower third, minimalist, elegant, gold, line, alpha channel, transparent, documentary, interview, blank, title, luxury, editorial, video editing, overlay, clean, modern, motion graphic`
*   **Clip 080 (`Green Screen .mp4`) — `m10d_lwr3_edit_gs.mp4`**
    *   **Adobe Stock:** Title: `Elegant minimalist gold line lower third on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `lower third, minimalist, elegant, gold, line, green screen, chroma key, title, documentary, clean, blank, luxury, editorial, video editing, overlay, modern, sleek, simple`
    *   **Shutterstock:** Description: `Minimalist elegant gold line and cream blank lower third animation on a crisp green screen chroma key background for interviews and vlogs.` | Categories: `Arts, Signs/Symbols` | Keywords: `lower third, minimalist, elegant, gold, line, green screen, chroma key, documentary, interview, blank, title, luxury, editorial, video editing, overlay, clean, modern, motion graphic`

---

### M11 — Camera Viewfinder & REC HUD
**Master Engine Prompt (Remotion + Crisp Monospace SVG HUD):**
> "Bangun komponen Remotion `ViewfinderMaster.tsx` berdurasi 450 frame (15 detik, 30fps, *loopable*). Render elemen *camera viewfinder* tajam: 4 siku bingkai sudut (*corner brackets*), indikator merah `REC` berkedip setiap 15 frame, *running timecode* (`00:00:00:00`), ikon baterai, penanda *crosshair* tengah, dan skala fokus/audio meter bergerak. Wajib dukung `bgMode: 'alpha' | 'greenScreen'` (garis putih solid `#FFFFFF` dan merah `#FF2A2A` super tajam agar mudah di-*key*)."

#### Variasi M11-A (Cinema DSLR Pro — Lengkap dengan Timecode & Audio Bar)
*   **Prompt Mutasi:** `hudStyle: 'cinemaPro'`, warna putih & merah `REC`, *timecode* dan indikator ISO/F-stop generik (tanpa merek kamera).
*   **Clip 081 (`Alpha .mov`) — `m11a_camhud_pro_alp.mov`**
    *   **Adobe Stock:** Title: `Cinema camera viewfinder REC screen HUD overlay alpha channel` | Category: `Technology (ID: 19)` | Keywords: `camera, viewfinder, rec, recording, hud, overlay, alpha channel, transparent, frame, timecode, screen, cinema, video, interface, focus, viewfinder frame, display, film`
    *   **Shutterstock:** Description: `Professional cinema camera viewfinder HUD overlay with blinking red REC light, running timecode, and focus frame on transparent alpha channel.` | Categories: `Technology, Signs/Symbols` | Keywords: `camera viewfinder, rec, recording, hud, overlay, alpha channel, transparent, cinema camera, timecode, viewfinder frame, screen, focus, battery, interface, video editing, film, camera screen, motion graphic`
*   **Clip 082 (`Green Screen .mp4`) — `m11a_camhud_pro_gs.mp4`**
    *   **Adobe Stock:** Title: `Cinema camera viewfinder REC HUD overlay on green screen` | Category: `Technology (ID: 19)` | Keywords: `camera, viewfinder, rec, recording, hud, overlay, green screen, chroma key, frame, timecode, screen, cinema, video, interface, focus, display, film, camera frame`
    *   **Shutterstock:** Description: `Professional cinema camera viewfinder recording HUD with blinking REC dot and running timecode on a solid green screen chroma key background.` | Categories: `Technology, Signs/Symbols` | Keywords: `camera viewfinder, rec, recording, hud, overlay, green screen, chroma key, cinema camera, timecode, viewfinder frame, screen, focus, battery, interface, video editing, film, camera screen, motion graphic`

#### Variasi M11-B (Drone / Aerial Telemetry HUD — Kompas & Elevasi)
*   **Prompt Mutasi:** `hudStyle: 'droneTelemetry'`, bilah kompas atas bergeser, garis cakrawala (*artificial horizon*) miring halus, tanpa angka bermerek.
*   **Clip 083 (`Alpha .mov`) — `m11b_camhud_drn_alp.mov`**
    *   **Adobe Stock:** Title: `Drone aerial camera HUD telemetry viewfinder alpha channel` | Category: `Technology (ID: 19)` | Keywords: `drone, hud, telemetry, viewfinder, overlay, alpha channel, transparent, aerial, compass, horizon, cockpit, aviation, camera, interface, screen, target, futuristic, navigation`
    *   **Shutterstock:** Description: `Minimalist drone aerial camera telemetry HUD overlay featuring a moving compass scale, horizon level, and altitude ticks on alpha channel.` | Categories: `Technology, Transportation` | Keywords: `drone, aerial, hud, telemetry, viewfinder, overlay, alpha channel, transparent, compass, horizon, aviation, navigation, camera screen, interface, futuristic, flight, uav, motion graphic`
*   **Clip 084 (`Green Screen .mp4`) — `m11b_camhud_drn_gs.mp4`**
    *   **Adobe Stock:** Title: `Drone aerial camera HUD telemetry overlay on green screen` | Category: `Technology (ID: 19)` | Keywords: `drone, hud, telemetry, viewfinder, overlay, green screen, chroma key, aerial, compass, horizon, aviation, camera, interface, screen, target, navigation, flight, uav`
    *   **Shutterstock:** Description: `Drone aerial telemetry camera HUD with animated compass bar and horizon indicators on a crisp green screen chroma key background.` | Categories: `Technology, Transportation` | Keywords: `drone, aerial, hud, telemetry, viewfinder, overlay, green screen, chroma key, compass, horizon, aviation, navigation, camera screen, interface, flight, uav, video editing, motion graphic`

#### Variasi M11-C (Security CCTV Surveillance — Sudut Tegas & Timestamp)
*   **Prompt Mutasi:** `hudStyle: 'cctvSecurity'`, label `CAM 01` dan `LIVE`, bingkai *grid* tipis di tepi.
*   **Clip 085 (`Alpha .mov`) — `m11c_camhud_cctv_alp.mov`**
    *   **Adobe Stock:** Title: `Security CCTV surveillance camera HUD frame alpha channel` | Category: `Technology (ID: 19)` | Keywords: `cctv, security, surveillance, camera, hud, overlay, alpha channel, transparent, live, rec, monitor, screen, frame, crime, safety, interface, digital, video`
    *   **Shutterstock:** Description: `Clean CCTV security surveillance camera monitor overlay with blinking LIVE indicator, corner brackets, and timecode on transparent alpha.` | Categories: `Technology, Signs/Symbols` | Keywords: `cctv, security camera, surveillance, hud, overlay, alpha channel, transparent, live, rec, monitor, screen, frame, timecode, safety, crime, video editing, interface, motion graphic`
*   **Clip 086 (`Green Screen .mp4`) — `m11c_camhud_cctv_gs.mp4`**
    *   **Adobe Stock:** Title: `Security CCTV surveillance camera HUD overlay on green screen` | Category: `Technology (ID: 19)` | Keywords: `cctv, security, surveillance, camera, hud, overlay, green screen, chroma key, live, rec, monitor, screen, frame, safety, interface, digital, video, timecode`
    *   **Shutterstock:** Description: `Security CCTV surveillance camera HUD overlay with blinking LIVE badge and running timecode on a solid green screen chroma key backdrop.` | Categories: `Technology, Signs/Symbols` | Keywords: `cctv, security camera, surveillance, hud, overlay, green screen, chroma key, live, rec, monitor, screen, frame, timecode, safety, video editing, interface, monitor screen, motion graphic`

#### Variasi M11-D (Clean Minimalist Vlog / Smartphone Frame — Ringkas)
*   **Prompt Mutasi:** `hudStyle: 'minimalRec'`, hanya 4 sudut tipis membulat, titik merah `REC`, dan ikon baterai ramping.
*   **Clip 087 (`Alpha .mov`) — `m11d_camhud_min_alp.mov`**
    *   **Adobe Stock:** Title: `Minimalist camera recording frame overlay transparent alpha` | Category: `Graphic Resources (ID: 8)` | Keywords: `camera, recording, rec, minimalist, frame, overlay, alpha channel, transparent, clean, vlog, viewfinder, video, modern, simple, screen, corner, ui, editing`
    *   **Shutterstock:** Description: `Ultra-clean minimalist camera recording frame with subtle rounded corner brackets and blinking red REC dot on a transparent alpha channel.` | Categories: `Technology, Signs/Symbols` | Keywords: `camera frame, recording, rec, minimalist, overlay, alpha channel, transparent, vlog, viewfinder, clean, modern, simple, screen, corner brackets, video editing, ui, social media, motion graphic`
*   **Clip 088 (`Green Screen .mp4`) — `m11d_camhud_min_gs.mp4`**
    *   **Adobe Stock:** Title: `Minimalist camera recording frame overlay on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `camera, recording, rec, minimalist, frame, overlay, green screen, chroma key, clean, vlog, viewfinder, video, modern, simple, screen, corner, ui, editing`
    *   **Shutterstock:** Description: `Clean minimalist camera viewfinder frame with blinking red REC indicator and battery icon on a solid green screen chroma key background.` | Categories: `Technology, Signs/Symbols` | Keywords: `camera frame, recording, rec, minimalist, overlay, green screen, chroma key, vlog, viewfinder, clean, modern, simple, screen, corner brackets, video editing, ui, social media, motion graphic`

---

### M12 — Progress Bars & Call-out Pointers
**Master Engine Prompt (Remotion + Precision SVG Anim):**
> "Bangun komponen Remotion `UiUtilityMaster.tsx` berdurasi 300 frame (10 detik pada 30fps). Menyediakan 4 tipe utilitas editor video yang tajam dan presisi: 1) *Sleek linear progress bar* (0% ke 100%), 2) *Circular percentage ring* (0% ke 100%), 3) *Animated call-out pointer line* (titik target berdenyut, garis siku menarik keluar, lalu kotak kosong siap diisi teks), 4) *Minimalist 10-second countdown timer*. Dukung `bgMode: 'alpha' | 'greenScreen'` (tanpa warna hijau pada objek, tepi vektor 100% solid)."

#### Variasi M12-A (Linear Progress Loading Bar 0–100% — Putih & Biru)
*   **Prompt Mutasi:** `utilType: 'linearProgress'`, bilah membulat modern mengisi mulus 0%–100% selama 10 detik.
*   **Clip 089 (`Alpha .mov`) — `m12a_ui_pbar_alp.mov`**
    *   **Adobe Stock:** Title: `Minimalist blue progress loading bar 0 to 100 alpha channel` | Category: `Technology (ID: 19)` | Keywords: `progress bar, loading, percentage, ui, alpha channel, transparent, blue, minimalist, interface, technology, indicator, download, upload, modern, clean, overlay, digital, graphic`
    *   **Shutterstock:** Description: `Sleek minimalist blue and white linear loading progress bar filling smoothly from 0 to 100 percent on a transparent alpha channel.` | Categories: `Technology, Signs/Symbols` | Keywords: `progress bar, loading bar, 0 to 100, percentage, ui, alpha channel, transparent, blue, minimalist, interface, technology, download, upload, indicator, overlay, clean, modern, motion graphic`
*   **Clip 090 (`Green Screen .mp4`) — `m12a_ui_pbar_gs.mp4`**
    *   **Adobe Stock:** Title: `Minimalist blue progress loading bar 0 to 100 green screen` | Category: `Technology (ID: 19)` | Keywords: `progress bar, loading, percentage, ui, green screen, chroma key, blue, minimalist, interface, technology, indicator, download, upload, modern, clean, overlay, digital, graphic`
    *   **Shutterstock:** Description: `Clean minimalist blue linear progress loading bar filling smoothly from 0 to 100 percent on a solid green screen chroma key background.` | Categories: `Technology, Signs/Symbols` | Keywords: `progress bar, loading bar, 0 to 100, percentage, ui, green screen, chroma key, blue, minimalist, interface, technology, download, upload, indicator, overlay, clean, modern, motion graphic`

#### Variasi M12-B (Circular Percentage Ring 0–100% — Cyan & Putih)
*   **Prompt Mutasi:** `utilType: 'circularProgress'`, cincin *stroke* presisi berputar 360° dengan angka persen *tabular-nums* di tengah.
*   **Clip 091 (`Alpha .mov`) — `m12b_ui_ring_alp.mov`**
    *   **Adobe Stock:** Title: `Circular loading ring percentage counter 0 to 100 alpha` | Category: `Technology (ID: 19)` | Keywords: `loading, circle, ring, percentage, counter, alpha channel, transparent, progress, infographic, ui, cyan, white, modern, technology, data, chart, overlay, clean`
    *   **Shutterstock:** Description: `Modern circular cyan and white loading ring counter smoothly animating from 0 to 100 percent on a transparent alpha channel for infographics.` | Categories: `Technology, Business/Finance` | Keywords: `circular progress, loading ring, percentage, counter, 0 to 100, alpha channel, transparent, infographic, chart, ui, cyan, technology, data, business, overlay, clean, modern, motion graphic`
*   **Clip 092 (`Green Screen .mp4`) — `m12b_ui_ring_gs.mp4`**
    *   **Adobe Stock:** Title: `Circular loading ring percentage counter on green screen` | Category: `Technology (ID: 19)` | Keywords: `loading, circle, ring, percentage, counter, green screen, chroma key, progress, infographic, ui, cyan, white, modern, technology, data, chart, overlay, clean`
    *   **Shutterstock:** Description: `Circular cyan and white percentage progress ring counting smoothly from 0 to 100 percent on a crisp green screen chroma key background.` | Categories: `Technology, Business/Finance` | Keywords: `circular progress, loading ring, percentage, counter, 0 to 100, green screen, chroma key, infographic, chart, ui, cyan, technology, data, business, overlay, clean, modern, motion graphic`

#### Variasi M12-C (Product Call-out Pointer Line — Tanpa Teks)
*   **Prompt Mutasi:** `utilType: 'calloutPointer'`, titik target berkedip, garis diagonal + horizontal menarik halus, kotak penanda kosong diam 7 detik lalu mundur.
*   **Clip 093 (`Alpha .mov`) — `m12c_ui_call_alp.mov`**
    *   **Adobe Stock:** Title: `Minimalist white callout pointer line blank overlay alpha` | Category: `Graphic Resources (ID: 8)` | Keywords: `callout, pointer, line, annotation, blank, alpha channel, transparent, white, minimalist, product, infographic, hud, video editing, overlay, target, modern, clean, label`
    *   **Shutterstock:** Description: `Clean minimalist white callout target dot and animated pointer line with blank label space on transparent alpha channel for product explainers.` | Categories: `Technology, Signs/Symbols` | Keywords: `callout, pointer, annotation, line, blank, alpha channel, transparent, white, minimalist, product demo, explainer, infographic, hud, target, label, video editing, overlay, motion graphic`
*   **Clip 094 (`Green Screen .mp4`) — `m12c_ui_call_gs.mp4`**
    *   **Adobe Stock:** Title: `Minimalist white callout pointer line blank on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `callout, pointer, line, annotation, blank, green screen, chroma key, white, minimalist, product, infographic, hud, video editing, overlay, target, modern, clean, label`
    *   **Shutterstock:** Description: `Minimalist white animated callout pointer line with pulsing target dot and blank text area on a solid green screen chroma key background.` | Categories: `Technology, Signs/Symbols` | Keywords: `callout, pointer, annotation, line, blank, green screen, chroma key, white, minimalist, product demo, explainer, infographic, hud, target, label, video editing, overlay, motion graphic`

#### Variasi M12-D (Minimalist 10-Second Countdown Timer — Lingkaran Bersih)
*   **Prompt Mutasi:** `utilType: 'countdown10'`, hitungan mundur `10` hingga `0` dengan cincin penyapu per detik, tipografi *geometric sans* putih & aksen oranye.
*   **Clip 095 (`Alpha .mov`) — `m12d_ui_cnt10_alp.mov`**
    *   **Adobe Stock:** Title: `Minimalist 10 second countdown timer circle alpha channel` | Category: `Graphic Resources (ID: 8)` | Keywords: `countdown, timer, ten seconds, circle, clock, alpha channel, transparent, minimalist, white, orange, modern, numbers, event, opener, video editing, overlay, clean, time`
    *   **Shutterstock:** Description: `Modern minimalist 10-second circular countdown timer with sweeping ring and bold clean numerals on a transparent alpha channel for live events.` | Categories: `Signs/Symbols, Technology` | Keywords: `countdown, timer, 10 seconds, ten seconds, circle, clock, alpha channel, transparent, minimalist, numbers, event, opener, modern, clean, video editing, overlay, time, motion graphic`
*   **Clip 096 (`Green Screen .mp4`) — `m12d_ui_cnt10_gs.mp4`**
    *   **Adobe Stock:** Title: `Minimalist 10 second countdown timer circle on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `countdown, timer, ten seconds, circle, clock, green screen, chroma key, minimalist, white, orange, modern, numbers, event, opener, video editing, overlay, clean, time`
    *   **Shutterstock:** Description: `Minimalist 10-second circular countdown timer with crisp white numerals and orange sweep ring on a solid green screen chroma key backdrop.` | Categories: `Signs/Symbols, Technology` | Keywords: `countdown, timer, 10 seconds, ten seconds, circle, clock, green screen, chroma key, minimalist, numbers, event, opener, modern, clean, video editing, overlay, time, motion graphic`

---

### M13 — Kinetic Social Action Icons (Tanpa Logo Merek)
**Master Engine Prompt (Remotion + Crisp Flat Vector SVG):**
> "Bangun komponen Remotion `SocialIconsMaster.tsx` berdurasi 180 frame (6 detik pada 30fps). Buat animasi elemen interaksi media sosial generik (*trademark-free*, dilarang meniru logo merek spesifik): 1) Tombol `SUBSCRIBE` merah membulat diklik kursor + lonceng notifikasi berdering, 2) Ikon jempol `LIKE` & hati meletup dengan partikel vektor tajam, 3) Kursor panah/tangan klik dengan riak lingkaran (*click ripple*), 4) Bilah pencarian (*search bar*) kosong yang diklik. Wajib dukung `bgMode: 'alpha' | 'greenScreen'` (warna tajam solid, bebas *green spill*)."

#### Variasi M13-A (Generic Subscribe Pill Button + Bell Ring)
*   **Prompt Mutasi:** `actionType: 'subscribeBell'`, tombol pil merah (`#E62117`) berubah abu-abu saat diklik kursor putih, ikon lonceng bergetar + partikel tajam.
*   **Clip 097 (`Alpha .mov`) — `m13a_soc_sub_alp.mov`**
    *   **Adobe Stock:** Title: `Red subscribe button click bell notification alpha channel` | Category: `Graphic Resources (ID: 8)` | Keywords: `subscribe, button, bell, notification, click, cursor, alpha channel, transparent, social media, red, icon, vlog, channel, video editing, overlay, modern, flat, animation`
    *   **Shutterstock:** Description: `Clean red rounded subscribe button being clicked by a cursor followed by a ringing notification bell icon on a transparent alpha channel.` | Categories: `Signs/Symbols, Technology` | Keywords: `subscribe, subscribe button, notification bell, click, cursor, social media, alpha channel, transparent, red, icon, vlog, creator, channel, video editing, overlay, modern, flat design, motion graphic`
*   **Clip 098 (`Green Screen .mp4`) — `m13a_soc_sub_gs.mp4`**
    *   **Adobe Stock:** Title: `Red subscribe button click bell notification green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `subscribe, button, bell, notification, click, cursor, green screen, chroma key, social media, red, icon, vlog, channel, video editing, overlay, modern, flat, animation`
    *   **Shutterstock:** Description: `Modern red subscribe button click and ringing notification bell animation on a solid green screen chroma key backdrop for video creators.` | Categories: `Signs/Symbols, Technology` | Keywords: `subscribe, subscribe button, notification bell, click, cursor, social media, green screen, chroma key, red, icon, vlog, creator, channel, video editing, overlay, modern, flat design, motion graphic`

#### Variasi M13-B (Thumbs Up Like & Heart Burst Pop)
*   **Prompt Mutasi:** `actionType: 'likeHeartPop'`, ikon jempol biru & hati merah muda muncul dengan *spring bounce* terkontrol dan 8 garis letupan vektor.
*   **Clip 099 (`Alpha .mov`) — `m13b_soc_like_alp.mov`**
    *   **Adobe Stock:** Title: `Like thumbs up heart icon pop animation alpha channel` | Category: `Graphic Resources (ID: 8)` | Keywords: `like, thumbs up, heart, icon, social media, alpha channel, transparent, pop, reaction, engagement, button, modern, flat, blue, red, overlay, vlog, animation`
    *   **Shutterstock:** Description: `Playful flat vector thumbs up like and red heart reaction icons popping with burst lines on a transparent alpha channel for social media edits.` | Categories: `Signs/Symbols, Technology` | Keywords: `like icon, thumbs up, heart, social media, reaction, engagement, alpha channel, transparent, pop, button, flat design, modern, vlog, creator, video editing, overlay, burst, motion graphic`
*   **Clip 100 (`Green Screen .mp4`) — `m13b_soc_like_gs.mp4`**
    *   **Adobe Stock:** Title: `Like thumbs up heart icon pop animation on green screen` | Category: `Graphic Resources (ID: 8)` | Keywords: `like, thumbs up, heart, icon, social media, green screen, chroma key, pop, reaction, engagement, button, modern, flat, blue, red, overlay, vlog, animation`
    *   **Shutterstock:** Description: `Flat vector thumbs up like and heart burst reaction icons popping cleanly on a solid green screen chroma key background for vloggers.` | Categories: `Signs/Symbols, Technology` | Keywords: `like icon, thumbs up, heart, social media, reaction, engagement, green screen, chroma key, pop, button, flat design, modern, vlog, creator, video editing, overlay, burst, motion graphic`

#### Variasi M13-C (Mouse Cursor Click Ripple — UI Tutorial)
*   **Prompt Mutasi:** `actionType: 'cursorClick'`, kursor panah putih berbingkai hitam meluncur ke tengah, melakukan klik (skala 0.85), memunculkan 2 cincin riak cepat.
*   **Clip 101 (`Alpha .mov`) — `m13c_soc_curs_alp.mov`**
    *   **Adobe Stock:** Title: `Mouse arrow cursor click ripple animation alpha channel` | Category: `Technology (ID: 19)` | Keywords: `cursor, mouse, click, arrow, pointer, ripple, alpha channel, transparent, ui, interface, tutorial, software, web, digital, icon, overlay, clean, modern`
    *   **Shutterstock:** Description: `Crisp white mouse arrow cursor gliding in and performing a click with expanding circular ripple rings on a transparent alpha channel.` | Categories: `Technology, Signs/Symbols` | Keywords: `mouse cursor, arrow, pointer, click, ripple, ui, interface, tutorial, software demo, alpha channel, transparent, web, digital, icon, video editing, overlay, clean, motion graphic`
*   **Clip 102 (`Green Screen .mp4`) — `m13c_soc_curs_gs.mp4`**
    *   **Adobe Stock:** Title: `Mouse arrow cursor click ripple animation on green screen` | Category: `Technology (ID: 19)` | Keywords: `cursor, mouse, click, arrow, pointer, ripple, green screen, chroma key, ui, interface, tutorial, software, web, digital, icon, overlay, clean, modern`
    *   **Shutterstock:** Description: `Clean mouse arrow pointer gliding and clicking with expanding circular ripple animation on a pure green screen chroma key backdrop.` | Categories: `Technology, Signs/Symbols` | Keywords: `mouse cursor, arrow, pointer, click, ripple, ui, interface, tutorial, software demo, green screen, chroma key, web, digital, icon, video editing, overlay, clean, motion graphic`

#### Variasi M13-D (Blank Search Bar Box + Magnifying Glass Click)
*   **Prompt Mutasi:** `actionType: 'searchBar'`, bilah pencarian putih membulat dengan ikon kaca pembesar biru kosong (pembeli menambah teks pencarian sendiri).
*   **Clip 103 (`Alpha .mov`) — `m13d_soc_srch_alp.mov`**
    *   **Adobe Stock:** Title: `Blank minimalist internet search bar animation alpha channel` | Category: `Technology (ID: 19)` | Keywords: `search bar, search, internet, web, blank, alpha channel, transparent, magnifying glass, ui, interface, browser, clean, minimalist, technology, overlay, digital, box, modern`
    *   **Shutterstock:** Description: `Clean blank minimalist white internet search bar box with animated magnifying glass icon click on a transparent alpha channel for explainers.` | Categories: `Technology, Signs/Symbols` | Keywords: `search bar, web search, internet, blank, magnifying glass, ui, interface, browser, alpha channel, transparent, minimalist, clean, technology, explainer, video editing, overlay, modern, motion graphic`
*   **Clip 104 (`Green Screen .mp4`) — `m13d_soc_srch_gs.mp4`**
    *   **Adobe Stock:** Title: `Blank minimalist internet search bar animation green screen` | Category: `Technology (ID: 19)` | Keywords: `search bar, search, internet, web, blank, green screen, chroma key, magnifying glass, ui, interface, browser, clean, minimalist, technology, overlay, digital, box, modern`
    *   **Shutterstock:** Description: `Minimalist blank white web search bar with blinking text cursor and magnifying glass click on a solid green screen chroma key background.` | Categories: `Technology, Signs/Symbols` | Keywords: `search bar, web search, internet, blank, magnifying glass, ui, interface, browser, green screen, chroma key, minimalist, clean, technology, explainer, video editing, overlay, modern, motion graphic`

---

## 7. NICHE 4 — Luxury & Atmospheric Loops (32 Klip / 64 Listing)
*Standar Teknis:* **Vertikal-First** (`9:16` 4K `2160x3840` + `16:9` 4K `3840x2160`), 30fps, 450 frame (15 detik), 100% *Seamless Loop*, *Fresnel rim light*, *grain* organik 2.5%, sangat cocok untuk *brand* kecantikan, properti, *fashion*, dan Reels/TikTok Ads.

---

### M14 — Caustic Light Shadows
**Master Engine Prompt (Remotion + `@remotion/three` GLSL):**
> "Bangun komponen Remotion `CausticsMaster.tsx` dengan fragment shader Voronoi/periodic caustic yang menyimulasikan bayangan bias cahaya air atau jendela kaca (*sunlight caustics*) jatuh miring ke permukaan dinding plester/marmer minimalis bertekstur mikro halus. Buat pergerakan riak cahaya sangat lambat, tenang, dan *loop* sempurna 450 frame. Ekspos *props* `theme`, `causticScale`, `lightAngle`, `softness`, dan `wallTextureStrength`."

#### Variasi M14-A (Warm Editorial — Bayangan Cahaya Sinar Pagi di Dinding Krem)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `causticScale: 3.5`, `lightAngle: 35°`, `softness: 0.6`, nuansa matahari pagi hangat.
*   **Clip 105 (`9:16`) — `m14a_caust_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical warm sunlight water caustic shadow wall background` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, sunlight, caustic, shadow, wall, warm, background, seamless loop, aesthetic, beige, cream, water light, minimalist, luxury, beauty, calm, mobile, portrait`
    *   **Shutterstock:** Description: `Vertical warm morning sunlight casting gentle rippling water caustic shadows on a minimalist cream plaster wall in a calm seamless loop.` | Categories: `Backgrounds/Textures, Nature` | Keywords: `vertical video, sunlight, shadow, water caustics, wall texture, warm background, cream, beige, minimalist, aesthetic, beauty, skincare, seamless loop, mobile, portrait, calm, luxury, motion graphic`
*   **Clip 106 (`16:9`) — `m14a_caust_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Warm sunlight water caustic shadows on beige wall background` | Category: `Graphic Resources (ID: 8)` | Keywords: `sunlight, caustic, shadow, wall, warm, beige, background, seamless loop, aesthetic, cream, water light, minimalist, luxury, beauty, calm, organic, soft, texture`
    *   **Shutterstock:** Description: `Warm sunlight rippling water caustic light and soft shadows gliding slowly across a minimalist beige wall in a serene seamless loop.` | Categories: `Backgrounds/Textures, Nature` | Keywords: `sunlight, shadow, water caustics, wall texture, warm background, cream, beige, minimalist, aesthetic, beauty, luxury, seamless loop, calm, organic, soft light, presentation, backdrop, motion graphic`

#### Variasi M14-B (Corporate Light — Refleksi Kaca Bersih Putih Perak)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `causticScale: 2.2`, `lightAngle: 15°`, `softness: 0.75`, bayangan kaca modern di dinding putih bersih.
*   **Clip 107 (`9:16`) — `m14b_caust_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical white minimalist glass light shadow reflection loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, white, minimalist, glass, light, shadow, reflection, background, seamless loop, clean, portrait, mobile, modern, aesthetic, bright, soft, luxury, architecture`
    *   **Shutterstock:** Description: `Vertical clean white minimalist background with soft rippling glass light reflections and subtle shadows looping seamlessly for skincare reels.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, white background, minimalist, glass reflection, light shadow, caustics, clean, bright, seamless loop, mobile, portrait, aesthetic, skincare, luxury, modern, soft, social media, motion graphic`
*   **Clip 108 (`16:9`) — `m14b_caust_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `White minimalist glass light reflection shadow background` | Category: `Graphic Resources (ID: 8)` | Keywords: `white, minimalist, glass, light, shadow, reflection, background, seamless loop, clean, bright, modern, aesthetic, soft, luxury, architecture, calm, subtle, texture`
    *   **Shutterstock:** Description: `Clean white architectural wall background illuminated by gentle rippling glass caustic reflections in a calm seamless loop for luxury brands.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `white background, minimalist, glass reflection, light shadow, caustics, clean, bright, seamless loop, luxury, architectural, aesthetic, soft, modern, calm, subtle, backdrop, presentation, motion graphic`

#### Variasi M14-C (Liquid Glass Tech — Cahaya Kolam Biru Bening)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `causticScale: 5.0`, `lightAngle: 0°`, `softness: 0.35`, pola riak cahaya air biru jernih.
*   **Clip 109 (`9:16`) — `m14c_caust_aqu_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue water caustic light ripple reflection loop` | Category: `The Environment (ID: 5)` | Keywords: `vertical, blue, water, caustic, ripple, light, reflection, background, seamless loop, aqua, pool, summer, portrait, mobile, fresh, clean, spa, wellness`
    *   **Shutterstock:** Description: `Vertical sparkling aqua blue water caustic light ripples shimmering calmly in a seamless loop for summer, spa, hydration, and resort reels.` | Categories: `Backgrounds/Textures, Nature` | Keywords: `vertical video, water caustics, blue background, ripple, aqua, pool, summer, spa, wellness, seamless loop, mobile, portrait, light reflection, fresh, clean, hydration, social media, motion graphic`
*   **Clip 110 (`16:9`) — `m14c_caust_aqu_169.mp4`**
    *   **Adobe Stock:** Title: `Blue water caustic light ripples underwater reflection loop` | Category: `The Environment (ID: 5)` | Keywords: `blue, water, caustic, ripple, light, reflection, background, seamless loop, aqua, pool, underwater, summer, spa, wellness, fresh, clean, shimmering, calm`
    *   **Shutterstock:** Description: `Shimmering aqua blue water caustic light reflections rippling smoothly in a tranquil seamless loop for spa, travel, and wellness videos.` | Categories: `Backgrounds/Textures, Nature` | Keywords: `water caustics, blue background, ripple, aqua, pool, underwater, summer, spa, wellness, seamless loop, light reflection, fresh, clean, shimmering, calm, travel, backdrop, motion graphic`

#### Variasi M14-D (Bio-Digital Dark — Cahaya Kaca Malam Misterius)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `causticScale: 3.0`, `lightAngle: -25°`, `softness: 0.45`, bias cahaya perak-cyan tipis di dinding gelap.
*   **Clip 111 (`9:16`) — `m14d_caust_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark moody water caustic light reflection background` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, dark, moody, caustic, light, reflection, background, seamless loop, luxury, portrait, mobile, night, cyan, silver, minimalist, dramatic, shimmer, sleek`
    *   **Shutterstock:** Description: `Vertical dark moody luxury background with delicate silver and cyan caustic light ripples gliding silently in a seamless loop for perfume ads.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, dark background, moody, luxury, water caustics, light reflection, silver, cyan, seamless loop, mobile, portrait, perfume, fashion, minimalist, dramatic, shimmer, social media, motion graphic`
*   **Clip 112 (`16:9`) — `m14d_caust_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark moody luxury glass caustic light reflection background` | Category: `Graphic Resources (ID: 8)` | Keywords: `dark, moody, luxury, caustic, light, reflection, background, seamless loop, night, silver, cyan, minimalist, dramatic, shimmer, sleek, shadow, elegant, modern`
    *   **Shutterstock:** Description: `Dark moody studio backdrop illuminated by subtle silver and cyan caustic glass light ripples in a slow seamless loop for luxury commercials.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `dark background, moody, luxury, caustic light, reflection, silver, cyan, seamless loop, minimalist, dramatic, elegant, shimmer, sleek, commercial, fashion, backdrop, night, motion graphic`

---

### M15 — Fluid Silk Monochrome Waves
**Master Engine Prompt (Remotion + `@remotion/three` Displacement Mesh):**
> "Bangun komponen Remotion `SilkWavesMaster.tsx` menggunakan `PlaneGeometry` beresolusi tinggi di `@remotion/three` dengan vertex displacement berbasis gelombang harmonik siklis 450 frame. Gunakan material PBR *satin matte* (`roughness: 0.35`, `metalness: 0.15`) dan pencahayaan *three-point soft studio* agar lipatan kain tampak lembut berkelas tanpa kontras menusuk mata. Ekspos *props* `theme`, `waveDensity`, `cameraAngle`, `sheenIntensity`, dan `fabricColor`."

#### Variasi M15-A (Warm Editorial — Sutra Champagne / Krem Mewah)
*   **Prompt Mutasi:** `fabricColor: '#E8DFD5'`, `waveDensity: 2.0`, `cameraAngle: 'angledSoft'`, pencahayaan keemasan lembut.
*   **Clip 113 (`9:16`) — `m15a_silk_chm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical champagne beige flowing silk fabric luxury background` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, champagne, beige, silk, fabric, luxury, background, seamless loop, wave, satin, elegant, cream, portrait, mobile, beauty, fashion, soft, smooth`
    *   **Shutterstock:** Description: `Vertical luxurious champagne beige satin silk fabric flowing in gentle slow-motion waves in a seamless loop for cosmetics and bridal reels.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, champagne, beige, silk, satin, fabric, luxury, wave, seamless loop, mobile, portrait, elegant, beauty, fashion, cosmetics, soft, smooth, motion graphic`
*   **Clip 114 (`16:9`) — `m15a_silk_chm_169.mp4`**
    *   **Adobe Stock:** Title: `Champagne beige flowing silk satin luxury wave background` | Category: `Graphic Resources (ID: 8)` | Keywords: `champagne, beige, silk, satin, luxury, wave, background, seamless loop, fabric, elegant, cream, beauty, fashion, soft, smooth, wedding, aesthetic, cloth`
    *   **Shutterstock:** Description: `Luxurious champagne beige silk satin waves rippling gently in slow motion in a seamless loop for high-end fashion, weddings, and beauty ads.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `champagne, beige, silk, satin, fabric, luxury, wave, seamless loop, elegant, beauty, fashion, wedding, cream, soft, smooth, aesthetic, backdrop, motion graphic`

#### Variasi M15-B (Corporate Light — Sutra Putih Murni Minimalis)
*   **Prompt Mutasi:** `fabricColor: '#F5F7FA'`, `waveDensity: 1.6`, `cameraAngle: 'topSoft'`, kontras sangat bersih untuk teks gelap.
*   **Clip 115 (`9:16`) — `m15b_silk_wht_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical pure white flowing silk satin clean background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, white, silk, satin, wave, clean, background, seamless loop, fabric, minimalist, portrait, mobile, pure, soft, elegant, wedding, bright, smooth`
    *   **Shutterstock:** Description: `Vertical pure white satin silk fabric undulating in calm minimal waves in a seamless loop for clean beauty, bridal, and corporate stories.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, white background, silk, satin, fabric, wave, minimalist, clean, seamless loop, mobile, portrait, pure, soft, elegant, wedding, bright, smooth, motion graphic`
*   **Clip 116 (`16:9`) — `m15b_silk_wht_169.mp4`**
    *   **Adobe Stock:** Title: `Pure white flowing silk satin minimalist wave background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `white, silk, satin, wave, minimalist, background, seamless loop, fabric, clean, pure, soft, elegant, wedding, corporate, bright, smooth, cloth, light`
    *   **Shutterstock:** Description: `Minimalist pure white flowing silk satin waves moving smoothly in a seamless loop with bright copy space for corporate and bridal videos.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `white background, silk, satin, fabric, wave, minimalist, clean, seamless loop, pure, soft, elegant, wedding, corporate, bright, smooth, presentation, backdrop, motion graphic`

#### Variasi M15-C (Bio-Digital Dark — Sutra Hitam Obsidian Mewah)
*   **Prompt Mutasi:** `fabricColor: '#111318'`, `waveDensity: 2.5`, `sheenIntensity: 0.7`, kilau *specular* perak tipis di puncak lipatan.
*   **Clip 117 (`9:16`) — `m15c_silk_blk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical black luxury flowing silk satin wave background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, black, luxury, silk, satin, wave, background, seamless loop, dark, fabric, portrait, mobile, sleek, elegant, fashion, obsidian, smooth, dramatic`
    *   **Shutterstock:** Description: `Vertical sleek black obsidian silk satin fabric rippling smoothly with subtle silver highlights in a seamless loop for luxury fashion reels.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `vertical video, black background, dark silk, satin, fabric, luxury, wave, seamless loop, mobile, portrait, sleek, elegant, fashion, obsidian, smooth, dramatic, social media, motion graphic`
*   **Clip 118 (`16:9`) — `m15c_silk_blk_169.mp4`**
    *   **Adobe Stock:** Title: `Black luxury flowing obsidian silk satin wave background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `black, luxury, silk, satin, wave, background, seamless loop, dark, fabric, sleek, elegant, fashion, obsidian, award, smooth, dramatic, cloth, modern`
    *   **Shutterstock:** Description: `Sleek dark black obsidian silk satin waves flowing smoothly with refined silver highlights in a seamless loop for luxury awards and fashion.` | Categories: `Backgrounds/Textures, Arts` | Keywords: `black background, dark silk, satin, fabric, luxury, wave, seamless loop, sleek, elegant, fashion, awards, obsidian, smooth, dramatic, commercial, stage backdrop, modern, motion graphic`

#### Variasi M15-D (Liquid Glass Tech — Sutra Biru Slate Modern)
*   **Prompt Mutasi:** `fabricColor: '#1E3A5F'`, `waveDensity: 2.2`, `sheenIntensity: 0.5`, lipatan diagonal biru korporat premium.
*   **Clip 119 (`9:16`) — `m15d_silk_blu_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical navy blue flowing silk satin corporate background` | Category: `Business (ID: 3)` | Keywords: `vertical, navy, blue, silk, satin, wave, background, seamless loop, corporate, luxury, portrait, mobile, fabric, elegant, smooth, modern, dark blue, sleek`
    *   **Shutterstock:** Description: `Vertical deep navy blue silk satin waves flowing gracefully in a seamless loop for executive corporate reels, finance, and luxury mobile ads.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `vertical video, navy blue, blue background, silk, satin, wave, corporate, business, luxury, seamless loop, mobile, portrait, elegant, smooth, modern, finance, fabric, motion graphic`
*   **Clip 120 (`16:9`) — `m15d_silk_blu_169.mp4`**
    *   **Adobe Stock:** Title: `Deep navy blue flowing silk satin wave corporate background` | Category: `Business (ID: 3)` | Keywords: `navy, blue, silk, satin, wave, corporate, background, seamless loop, luxury, fabric, elegant, smooth, modern, business, presentation, sleek, cloth, executive`
    *   **Shutterstock:** Description: `Deep navy blue flowing satin silk fabric waves gliding smoothly in a seamless loop for executive business keynotes and award ceremonies.` | Categories: `Backgrounds/Textures, Business/Finance` | Keywords: `navy blue, blue background, silk, satin, wave, corporate, business, presentation, luxury, seamless loop, elegant, smooth, modern, executive, awards, fabric, backdrop, motion graphic`

---

### M16 — Minimalist 3D Arch & Portal
**Master Engine Prompt (Remotion + `@remotion/three` 3D Geometry):**
> "Bangun komponen Remotion `ArchPortalMaster.tsx` di `@remotion/three` yang menyusun terowongan lengkungan arsitektural minimalis (*repeating 3D arches/portals*) secara prosedural. Kamera melaju lurus maju menembus persis 1–2 jarak antar lengkungan dari frame 0 ke 450 sehingga tercipta *infinite seamless tunnel loop*. Gunakan material batu travertine/keramik matte dengan pencahayaan *Fresnel rim* dan *volumetric-feel fog* lembut di ujung terowongan. Ekspos *props* `theme`, `archShape` (`roundArch`, `minimalRect`, `organicRing`), `spacing`, dan `fogColor`."

#### Variasi M16-A (Warm Editorial — Terowongan Lengkungan Batu Krem)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `archShape: 'roundArch'`, material *matte travertine* krem dengan cahaya hangat di kejauhan.
*   **Clip 121 (`9:16`) — `m16a_arch_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical minimalist beige architectural 3D arch tunnel loop` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `vertical, arch, architecture, minimalist, beige, tunnel, loop, seamless loop, corridor, cream, luxury, real estate, aesthetic, portal, modern, portrait, mobile, serene`
    *   **Shutterstock:** Description: `Vertical serene camera glide moving forward through minimalist cream architectural arches in an infinite seamless loop for luxury real estate.` | Categories: `Buildings/Landmarks, Backgrounds/Textures` | Keywords: `vertical video, architecture, arch, minimalist, tunnel, corridor, beige, cream, luxury, real estate, seamless loop, mobile, portrait, aesthetic, modern, portal, 3d animation, motion graphic`
*   **Clip 122 (`16:9`) — `m16a_arch_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Minimalist beige architectural 3D arch corridor seamless loop` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `arch, architecture, minimalist, beige, corridor, tunnel, seamless loop, cream, luxury, real estate, aesthetic, portal, modern, geometric, serene, light, gallery, space`
    *   **Shutterstock:** Description: `Smooth infinite camera glide passing through minimalist warm beige architectural arches bathed in soft daylight in a seamless loop.` | Categories: `Buildings/Landmarks, Backgrounds/Textures` | Keywords: `architecture, arch, minimalist, corridor, tunnel, beige, cream, luxury, real estate, seamless loop, aesthetic, modern, portal, gallery, daylight, geometric, 3d animation, motion graphic`

#### Variasi M16-B (Bio-Digital Dark — Portal Persegi Futuristik Neon)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `archShape: 'minimalRect'`, dinding gelap matte dengan garis tepi cahaya cyan tipis.
*   **Clip 123 (`9:16`) — `m16b_arch_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark futuristic neon portal corridor seamless loop` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, futuristic, neon, portal, corridor, tunnel, seamless loop, cyan, technology, sci fi, architecture, portrait, mobile, geometric, modern, glow, virtual`
    *   **Shutterstock:** Description: `Vertical infinite camera fly-through inside a dark minimalist rectangular tunnel lined with glowing cyan neon edges in a seamless loop.` | Categories: `Technology, Backgrounds/Textures` | Keywords: `vertical video, dark tunnel, futuristic, neon, portal, corridor, cyan, technology, sci-fi, seamless loop, mobile, portrait, geometric, modern, glow, metaverse, 3d animation, motion graphic`
*   **Clip 124 (`16:9`) — `m16b_arch_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark futuristic neon geometric portal tunnel seamless loop` | Category: `Technology (ID: 19)` | Keywords: `dark, futuristic, neon, portal, tunnel, corridor, seamless loop, cyan, technology, sci fi, geometric, architecture, glow, virtual, modern, digital, cyber, space`
    *   **Shutterstock:** Description: `Smooth infinite forward motion through a dark futuristic rectangular corridor accented with thin cyan neon light strips in a seamless loop.` | Categories: `Technology, Backgrounds/Textures` | Keywords: `dark tunnel, futuristic, neon, portal, corridor, cyan, technology, sci-fi, seamless loop, geometric, modern, glow, digital, metaverse, stage backdrop, cyber, 3d animation, motion graphic`

#### Variasi M16-C (Corporate Light — Terowongan Galeri Putih Bersih)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `archShape: 'roundArch'`, putih bersih *high-key* dengan kabut putih lembut di ujung.
*   **Clip 125 (`9:16`) — `m16c_arch_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical clean white minimalist architectural arch tunnel loop` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `vertical, white, minimalist, architecture, arch, tunnel, loop, seamless loop, clean, gallery, bright, modern, portrait, mobile, corridor, luxury, pure, geometric`
    *   **Shutterstock:** Description: `Vertical clean high-key white minimalist architectural arch corridor moving endlessly forward in a seamless loop for modern brand visuals.` | Categories: `Buildings/Landmarks, Backgrounds/Textures` | Keywords: `vertical video, white architecture, arch, minimalist, tunnel, corridor, clean, bright, gallery, seamless loop, mobile, portrait, modern, luxury, pure, geometric, 3d animation, motion graphic`
*   **Clip 126 (`16:9`) — `m16c_arch_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `Clean white minimalist architectural arch corridor tunnel loop` | Category: `Buildings and Architecture (ID: 2)` | Keywords: `white, minimalist, architecture, arch, corridor, tunnel, seamless loop, clean, gallery, bright, modern, corporate, luxury, pure, geometric, space, light, future`
    *   **Shutterstock:** Description: `Infinite forward camera glide through a pristine white minimalist gallery arch tunnel fading into bright light in a seamless loop.` | Categories: `Buildings/Landmarks, Backgrounds/Textures` | Keywords: `white architecture, arch, minimalist, corridor, tunnel, clean, bright, gallery, seamless loop, corporate, modern, luxury, pure, geometric, space, presentation, 3d animation, motion graphic`

#### Variasi M16-D (Liquid Glass Tech — Cincin Portal Kaca Biru)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `archShape: 'organicRing'`, cincin *torus* kaca buram biru melayang sejajar membentuk terowongan.
*   **Clip 127 (`9:16`) — `m16d_arch_rng_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical blue frosted glass rings portal tunnel seamless loop` | Category: `Technology (ID: 19)` | Keywords: `vertical, blue, glass, rings, portal, tunnel, seamless loop, futuristic, frosted, optical, technology, portrait, mobile, circle, modern, indigo, glow, abstract`
    *   **Shutterstock:** Description: `Vertical futuristic flight passing seamlessly through glowing blue frosted glass circular rings in an infinite loop for tech and AI reels.` | Categories: `Technology, Backgrounds/Textures` | Keywords: `vertical video, blue tunnel, glass rings, portal, futuristic, technology, seamless loop, mobile, portrait, frosted glass, optical, circle, indigo, modern, glow, ai, 3d animation, motion graphic`
*   **Clip 128 (`16:9`) — `m16d_arch_rng_169.mp4`**
    *   **Adobe Stock:** Title: `Blue frosted glass circular rings portal tunnel seamless loop` | Category: `Technology (ID: 19)` | Keywords: `blue, glass, rings, portal, tunnel, seamless loop, futuristic, frosted, optical, technology, circle, modern, indigo, glow, sci fi, depth, smooth, abstract`
    *   **Shutterstock:** Description: `Infinite smooth flight through luminous blue frosted glass circular portal rings in a seamless loop for innovation, SaaS, and tech intros.` | Categories: `Technology, Backgrounds/Textures` | Keywords: `blue tunnel, glass rings, portal, futuristic, technology, seamless loop, frosted glass, optical, circle, indigo, modern, glow, innovation, saas, intro, depth, 3d animation, motion graphic`

---

### M17 — Soft Glass Orbs & Bokeh
**Master Engine Prompt (Remotion + `@remotion/three` 3D Spheres + Shader Bokeh):**
> "Bangun komponen Remotion `GlassOrbsMaster.tsx` di `@remotion/three` dengan 12–18 bola kaca buram (*frosted glass spheres*) berbagai ukuran yang mengambang pada lintasan orbit harmonik 3D (`sin`/`cos` siklis 450 frame). Terapkan *Fresnel rim lighting* halus, lapisan latar *soft bokeh depth-of-field*, ruang tengah lega untuk teks, dan *grain* 2% anti-banding. Ekspos *props* `theme`, `orbCount`, `materialMode` (`frostedGlass`, `pearlMatte`, `darkChrome`), dan `orbitRadius`."

#### Variasi M17-A (Warm Editorial — Bola Mutiara Pastel Mengambang)
*   **Prompt Mutasi:** `theme: 'warmEditorial'`, `orbCount: 14`, `materialMode: 'pearlMatte'`, bola mutiara krem & *peach* lembut.
*   **Clip 129 (`9:16`) — `m17a_orbs_wrm_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical floating pastel pearl spheres luxury background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, spheres, orbs, pearl, pastel, floating, background, seamless loop, luxury, beauty, cream, peach, portrait, mobile, aesthetic, soft, minimalist, modern`
    *   **Shutterstock:** Description: `Vertical floating pastel peach and cream matte pearl spheres drifting slowly in soft focus in a seamless loop for skincare and beauty reels.` | Categories: `Backgrounds/Textures, Objects` | Keywords: `vertical video, floating spheres, orbs, pearl, pastel, peach, cream, luxury, beauty, skincare, seamless loop, mobile, portrait, aesthetic, soft, minimalist, 3d animation, motion graphic`
*   **Clip 130 (`16:9`) — `m17a_orbs_wrm_169.mp4`**
    *   **Adobe Stock:** Title: `Floating pastel cream pearl spheres aesthetic background loop` | Category: `Graphic Resources (ID: 8)` | Keywords: `spheres, orbs, pearl, pastel, floating, cream, background, seamless loop, luxury, beauty, peach, aesthetic, soft, minimalist, modern, bokeh, elegant, smooth`
    *   **Shutterstock:** Description: `Elegant matte cream and pastel peach pearl spheres floating gently in zero gravity in a serene seamless loop for cosmetics and lifestyle ads.` | Categories: `Backgrounds/Textures, Objects` | Keywords: `floating spheres, orbs, pearl, pastel, peach, cream, luxury, beauty, cosmetics, seamless loop, aesthetic, soft, minimalist, bokeh, elegant, lifestyle, 3d animation, motion graphic`

#### Variasi M17-B (Corporate Light — Bola Kaca Bening Minimalis)
*   **Prompt Mutasi:** `theme: 'corporateLight'`, `orbCount: 12`, `materialMode: 'frostedGlass'`, bola kaca buram putih di ruang terang.
*   **Clip 131 (`9:16`) — `m17b_orbs_lgt_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical floating white frosted glass spheres clean background` | Category: `Graphic Resources (ID: 8)` | Keywords: `vertical, white, frosted glass, spheres, orbs, floating, background, seamless loop, clean, minimalist, portrait, mobile, modern, corporate, bright, bubbles, smooth, aesthetic`
    *   **Shutterstock:** Description: `Vertical clean white minimalist background with translucent frosted glass spheres floating weightlessly in a smooth seamless loop for wellness.` | Categories: `Backgrounds/Textures, Objects` | Keywords: `vertical video, white background, frosted glass, spheres, orbs, floating, minimalist, clean, seamless loop, mobile, portrait, bright, modern, corporate, wellness, bubbles, 3d animation, motion graphic`
*   **Clip 132 (`16:9`) — `m17b_orbs_lgt_169.mp4`**
    *   **Adobe Stock:** Title: `Floating white frosted glass spheres minimalist background` | Category: `Graphic Resources (ID: 8)` | Keywords: `white, frosted glass, spheres, orbs, floating, minimalist, background, seamless loop, clean, modern, corporate, bright, science, bubbles, smooth, soft, translucent, light`
    *   **Shutterstock:** Description: `Minimalist clean white background with soft translucent frosted glass spheres drifting slowly in a seamless loop for corporate and medical tech.` | Categories: `Backgrounds/Textures, Objects` | Keywords: `white background, frosted glass, spheres, orbs, floating, minimalist, clean, seamless loop, corporate, medical, science, bright, modern, bubbles, smooth, translucent, 3d animation, motion graphic`

#### Variasi M17-C (Liquid Glass Tech — Bola Optik Biru Bercahaya)
*   **Prompt Mutasi:** `theme: 'liquidGlassTech'`, `orbCount: 16`, `materialMode: 'frostedGlass'`, tepi *Fresnel* biru elektrik & bokeh halus.
*   **Clip 133 (`9:16`) — `m17c_orbs_blu_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical floating blue glass spheres bokeh tech background` | Category: `Science (ID: 16)` | Keywords: `vertical, blue, glass, spheres, orbs, bokeh, background, seamless loop, floating, technology, science, portrait, mobile, modern, glowing, molecules, futuristic, smooth`
    *   **Shutterstock:** Description: `Vertical luminous blue frosted glass spheres floating gently with soft optical bokeh in a seamless loop for biotech, AI, and mobile tech ads.` | Categories: `Backgrounds/Textures, Science` | Keywords: `vertical video, blue background, glass spheres, orbs, bokeh, floating, science, biotech, technology, seamless loop, mobile, portrait, glowing, modern, futuristic, molecules, 3d animation, motion graphic`
*   **Clip 134 (`16:9`) — `m17c_orbs_blu_169.mp4`**
    *   **Adobe Stock:** Title: `Floating blue glowing glass spheres bokeh science background` | Category: `Science (ID: 16)` | Keywords: `blue, glowing, glass, spheres, orbs, bokeh, background, seamless loop, floating, science, technology, biotech, molecules, modern, futuristic, indigo, smooth, optical`
    *   **Shutterstock:** Description: `Luminous blue and indigo translucent glass orbs floating smoothly with soft depth-of-field bokeh in a seamless loop for science and tech.` | Categories: `Backgrounds/Textures, Science` | Keywords: `blue background, glass spheres, orbs, bokeh, floating, science, biotech, technology, seamless loop, glowing, indigo, modern, futuristic, molecules, optical, presentation, 3d animation, motion graphic`

#### Variasi M17-D (Bio-Digital Dark — Bola Krom Gelap & Kilau Neon)
*   **Prompt Mutasi:** `theme: 'bioDigitalDark'`, `orbCount: 15`, `materialMode: 'darkChrome'`, bola logam gelap memantulkan *rim light* cyan-emerald.
*   **Clip 135 (`9:16`) — `m17d_orbs_drk_916.mp4`**
    *   **Adobe Stock:** Title: `Vertical dark chrome spheres neon rim light tech background` | Category: `Technology (ID: 19)` | Keywords: `vertical, dark, chrome, spheres, orbs, neon, background, seamless loop, floating, metallic, luxury, technology, portrait, mobile, cyan, futuristic, sleek, modern`
    *   **Shutterstock:** Description: `Vertical sleek dark chrome metallic spheres floating slowly with glowing cyan neon rim reflections in a seamless loop for luxury tech reels.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `vertical video, dark background, chrome spheres, metallic orbs, neon, cyan, floating, luxury, technology, futuristic, seamless loop, mobile, portrait, sleek, modern, reflection, 3d animation, motion graphic`
*   **Clip 136 (`16:9`) — `m17d_orbs_drk_169.mp4`**
    *   **Adobe Stock:** Title: `Dark chrome metallic spheres neon rim light tech background` | Category: `Technology (ID: 19)` | Keywords: `dark, chrome, metallic, spheres, orbs, neon, background, seamless loop, floating, luxury, technology, cyan, futuristic, sleek, modern, reflection, glossy, digital`
    *   **Shutterstock:** Description: `Sleek floating dark metallic chrome spheres illuminated by sharp cyan and emerald rim lighting in a slow seamless loop for luxury tech videos.` | Categories: `Backgrounds/Textures, Technology` | Keywords: `dark background, chrome spheres, metallic orbs, neon, cyan, floating, luxury, technology, futuristic, seamless loop, sleek, modern, reflection, glossy, digital, intro, 3d animation, motion graphic`

---

## 8. Checklist Anti-Penolakan Sebelum Upload Batch

1.  **Cek Nama File (Adobe Stock $\le 30$ karakter):** Seluruh 136 nama file di dokumen ini berjumlah 20–26 karakter, huruf kecil semua, tanpa spasi, dan 100% unik.
2.  **Cek Judul & Keyword Adobe Stock:** Sudah bebas dari tanda koma di dalam judul, bebas istilah teknis terlarang (`4K`, `60fps`, `HD`, `ProRes`), dan 10 kata kunci terkuat ditaruh di urutan awal.
3.  **Cek Kategori Video Shutterstock:** Seluruh 136 entri **100% menggunakan 19 kategori khusus video resmi Shutterstock** dan sama sekali tidak memakai kategori foto terlarang (`Abstract`, `Interiors`, `Beauty/Fashion`, `Miscellaneous`).
4.  **Cek Transparansi & Green Screen (Niche 3):** Pastikan file `_alp.mov` dirender dengan codec Apple ProRes 4444 (`yuva444p10le`), sedangkan file `_gs.mp4` menggunakan latar solid `#00FF00` tanpa efek *glow/blur* pinggiran.