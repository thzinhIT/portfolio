# Kế hoạch nâng cấp & hoàn thiện Portfolio Version 3 (Theo hướng `https://diegogomes.nl/`)

> Tài liệu đối chiếu trực tiếp cấu trúc thực tế của `https://diegogomes.nl/` với bộ khung hiện có trong `app/version-3/` (`page.tsx`, `layout.tsx`, `v3.css`, `components/*`) và `package.json`.

---

## 0. Phương án đã chốt (Confirmed — 17/12/2026)

- **1. Bảng màu & Typography (`B`):** Nền tím đen (`#040306` / `#140C23`), chữ sáng `#EDECF1`, màu nhấn tím **`#B4A1FB`**, dùng cặp font **`Satoshi` + `JetBrains Mono`**.
- **2. Hero Stage (`B`):** Nâng cấp nền Hero lên **Three.js WebGL** (shader/particles tương tác chuột) giống sát `diegogomes.nl` (giữ kết hợp silhouette + `OrbitCards` xoay quanh đầu).
- **3. Cấu trúc Section (`A`):** Đủ bộ theo `diegogomes.nl` — bổ sung **Chapter Manifesto** (pin scroll) + **Services** dạng danh sách đánh số có hover preview.
- **4. Visual cho Selected Work (`A`):** Tự dựng **visual/mockup UI card bằng code** (SVG/Diagram sắc nét) kèm hiệu ứng parallax cho từng dự án.
- **5. Trải nghiệm tương tác (`A`):** Bật đủ cả 3 gồm **Intro mở màn** (có nút Skip), **Custom Cursor** (desktop `pointer: fine`) và **Sound toggle** (tái sử dụng `SoundEngine` từ `version-2`), kèm cài **`lenis`**.

---

## 1. Tóm tắt đối chiếu hiện trạng (`version-3` vs `diegogomes.nl`)

| Hạng mục | `diegogomes.nl` (Bản gốc) | `app/version-3/` (Hiện tại) | Khoảng trống cần làm |
| :--- | :--- | :--- | :--- |
| **Smooth Scroll & Scroll Director** | `Lenis` + `GSAP ScrollTrigger` điều phối các `chapter` theo timeline (`data-t0`/`data-t1`), đồng bộ progress bar `.hud-bar` & tên chapter hiện tại | Cuộn mặc định của trình duyệt; `hud-chapter` đang fix cứng `"01 / 05 — IDENTITY"` | Cài `lenis`, tích hợp `gsap` (`ScrollTrigger`, `SplitText`) và hook `ScrollDirector` |
| **HUD Frame & Navigation** | `.hud-frame`, 2 thước đo (`.hud-ruler--top/left`), 4 dấu `+` góc, nút `Film`, nút `Sound off/on`, nút `Menu`, bottom HUD có `timecode` + `chapter` + `geo` + `.hud-bar` | Đã có khung `1px`, top nav `TV.` + 3D flip (`FlipText`), bottom `timecode` + `SGN 10.82N 106.62E` | Thêm thước đo kỹ thuật nhẹ (ruler), 4 dấu `+` khung HUD, thanh `.hud-bar`, cập nhật chapter động, nút `Sound` & `Intro/Film` |
| **Hero Stage** | Pin khi cuộn + Three.js WebGL stage (`ShaderMaterial`, `InstancedMesh`) + fallback silhouette trắng + chữ khổng lồ `mix-blend-mode` + discipline pills | Silhouette (`Firefly_RemoveBackground.png`) + `I'M THANH VINH` (`mix-blend-difference`) + `OrbitCards` quay 3D bằng `requestAnimationFrame` | Giữ `OrbitCards` (hoặc nâng cấp thêm parallax/shader nhẹ), thêm pin scroll chuyển tiếp sang section dưới & hiệu ứng `SplitText` |
| **Selected Work & Modal** | Thanh nhảy nhanh `work-index`, card ảnh parallax (`.wk-par`), modal Case Study có scroll-storytelling & counter số liệu (`.vs-num`, `.er-build`) | Grid `CASE_STUDIES` 1+2 cột toàn text, mở `V3WorkModal` dạng overlay | Thêm ảnh/mockup preview có parallax nhẹ cho card, thanh nhảy nhanh index `01..04`, và KPI counter / mini architecture flow trong modal |
| **Manifesto (Chapter mới)** | Chapter pin (`.mf-pin`): dải AI/tool roll ngang (`.mf-roll-track`) + 5 nhịp chữ xuất hiện theo scroll (`.mf-b1`..`b5`) + spotlight | Chưa có | Xây mới section **Manifesto** nằm giữa Work và Services để tạo cao trào thị giác đặc trưng của `diegogomes.nl` |
| **Services / Stack** | Danh sách đánh số `01..04`, hover từng dòng hiển thị ảnh/preview nổi (`data-img`) | 4 card `SKILL_CLUSTERS` + CSS Marquee | Giữ marquee, chuyển hoặc bổ sung layout Services dạng danh sách đánh số `01..04` kèm preview card/visual khi hover |
| **About & Contact** | About bất đối xứng có chân dung (hover đổi clip/hiệu ứng); Contact có marquee + dải chữ cong tương tác kéo (`data-curved`) + copy email | About 2 cột + 4 KPI + Experience cards; Contact box có copy email | Thêm chân dung/visual ở About, hiệu ứng reveal từng dòng; ở Contact thêm dải chữ cong SVG/Canvas tương tác kéo nhẹ |
| **Audio & Custom Cursor** | Web Audio (`AudioContext` + `createOscillator`) + Custom cursor đổi nhãn theo vùng (`data-cursor`) | Chưa nối âm thanh (dù `version-2` đã có `SoundEngine`), chưa có custom cursor | Tái sử dụng/tách `SoundEngine` từ `app/version-2/components/audio-engine.ts` và thêm `CustomCursor` cho desktop (`pointer: fine`) |

---

## 2. Thư viện & Assets cần chuẩn bị

### Đã có sẵn trong `package.json` & `node_modules` (Không cần cài thêm)
- `gsap` (`^3.15.1`): đã bao gồm sẵn `ScrollTrigger`, `SplitText`, `ScrambleTextPlugin`, `Flip`, `Observer`, `CustomEase`.
- `three` (`^0.187.0`) + `@types/three`: sẵn sàng nếu cần nền shader/particle WebGL ở Hero.
- `@icons-pack/react-simple-icons` & `react-icons`: dùng cho `OrbitCards` và icon UI.
- `app/version-2/components/audio-engine.ts`: tái sử dụng được `SoundEngine` (Web Audio API).

### Cần cài thêm
- **`lenis`**: `npm install lenis` (thư viện smooth scroll duy nhất còn thiếu so với `diegogomes.nl`).

### Tài nguyên thiết kế (nếu chọn theo bản gốc)
- Font **Satoshi** (`.woff2`) nếu muốn đổi từ `Space Grotesk` sang đúng nét chữ dày của `diegogomes.nl`, kèm `JetBrains_Mono` từ `next/font/google`.
- Ảnh/mockup cho 4 dự án trong `CASE_STUDIES` (có thể chụp screenshot thật từ live URL hoặc dựng visual card/mockup SVG/PNG đặt trong `public/work/`).

---

## 3. Lộ trình triển khai đề xuất (4 Phase)

### Phase 1 — Nền tảng Scroll, HUD & Typography
- Cài `lenis`, tạo hook/component `V3ScrollDirector` khởi tạo `Lenis` đồng bộ `gsap.ticker` + `ScrollTrigger.update`.
- Nâng cấp HUD cố định trong `app/version-3/page.tsx`:
  - Cập nhật động `hud-chapter` (`01 / 06 — IDENTITY` ... `06 / 06 — CONTACT`) và thanh tiến độ `.hud-bar` dưới đáy.
  - Bổ sung 4 dấu `+` khung viền HUD, thước đo kỹ thuật mảnh (`.v3-hud-ruler`), và nút `Sound on/off` trên header.
- Chốt bảng màu & font trong `app/version-3/layout.tsx` và `app/version-3/v3.css`.

### Phase 2 — Intro mở màn, Hero Pin & Chuyển động chữ
- Thêm Intro ngắn (viewfinder / timecode boot ~1.2s có nút `Skip` và nhớ trạng thái trong `sessionStorage` để không gây phiền khi F5).
- Kết hợp `ScrollTrigger` pin nhẹ ở `#hero` để khi cuộn xuống, chữ `THANH VINH` + `OrbitCards` + silhouette tách lớp parallax trước khi chuyển sang `#work`.
- Áp dụng `SplitText` + `ScrollTrigger` cho tiêu đề các section (`chars` / `lines` reveal).

### Phase 3 — Chapter Manifesto, Work Parallax & Modal nâng cao
- Thêm **Chapter `03 · Manifesto`** giữa `#work` và `#services`: pin scroll ngắn với marquee công cụ AI/Frontend + 3–4 câu tuyên ngôn highlight theo tiến độ cuộn.
- Nâng cấp `#work`: thêm thanh nhảy nhanh `01..04`, preview visual/mockup có parallax trên mỗi card, và counter/sơ đồ kiến trúc trong `V3WorkModal`.
- Nâng cấp `#services` (dạng danh sách đánh số hover hiện preview) và `#about` (thêm khung ảnh chân dung `public/avatar.png` hoặc `vinh.png` có hiệu ứng hover).

### Phase 4 — Contact Interactive, Sound, Custom Cursor & Tối ưu
- Tích hợp `CustomCursor` (chỉ bật trên desktop `@media (pointer: fine)`) đổi nhãn `VIEW`, `OPEN`, `COPY`, `DRAG` theo `data-cursor`.
- Thêm dải chữ cong tương tác kéo (`SVG textPath` hoặc `Canvas`) ở `#contact`.
- Kết nối `SoundEngine` (tiếng click/hover subtle + toggle trên header).
- Kiểm tra responsive mobile, `prefers-reduced-motion`, `npm run lint` và `npm run build`.

---

## 4. Danh sách câu hỏi cần bạn Confirm để chốt hướng làm

Bạn có thể trả lời nhanh theo mã lựa chọn (VD: `1A, 2B, 3A, 4A, 5B`) hoặc ghi chú thêm yêu cầu riêng:

### 1. Bảng màu & Typography của `version-3`
- **A. Giữ bản sắc riêng hiện tại:** Nền `#0b0a0e` + màu nhấn xanh chanh **`#d4ff47`** + font `Space Grotesk` & `DM Mono`.
- **B. Giống sát `diegogomes.nl`:** Nền tím đen `#040306` / `#140C23` + màu nhấn tím lavender **`#B4A1FB`** + đổi sang font **`Satoshi` & `JetBrains Mono`**.
- **C. Lai (Hybrid):** Đổi font sang `Satoshi` + `JetBrains Mono` + nền `#040306` / `#140C23`, nhưng giữ màu nhấn `#d4ff47` (hoặc màu bạn chọn).

### 2. Hiệu ứng Hero & `OrbitCards`
- **A. Giữ `OrbitCards` hiện tại + nâng cấp GSAP Parallax/Pin:** Nhẹ, hiển thị logo tech stack rõ nét, thêm ScrollTrigger pin chuyển cảnh mượt.
- **B. Nâng cấp lên Three.js WebGL thực thụ:** Dùng `three` (`ShaderMaterial` / lưới không gian 3D / hạt tương tác chuột) phía sau silhouette giống sát `diegogomes.nl`.

### 3. Cấu trúc các Section & Manifesto
- **A. Đủ bộ theo `diegogomes.nl`:** Thêm **Manifesto** (pin scroll), **Services** đổi sang dạng list đánh số có hover preview, giữ Experience trong About.
- **B. Giữ bố cục hiện tại, chỉ thêm chuyển động:** Giữ nguyên thứ tự `Work → About & Experience → Skills → Contact`, chỉ nâng cấp animation `Lenis` + `GSAP ScrollTrigger` + `SplitText`.

### 4. Ảnh/Mockup cho phần `Selected Work`
- **A. Tự tạo visual/mockup UI card bằng code (SVG/CSS/Diagram):** Không phụ thuộc ảnh chụp bên ngoài, sắc nét trên mọi màn hình.
- **B. Dùng ảnh screenshot thật của từng dự án:** Bạn sẽ cung cấp ảnh (hoặc tôi dùng ảnh/mockup đặt vào `public/work/`) để làm hiệu ứng parallax giống `diegogomes.nl`.

### 5. Intro mở màn, Custom Cursor & Âm thanh
- **A. Bật đủ cả 3** (Intro ngắn có nút Skip + Custom Cursor trên desktop + Sound toggle tái sử dụng `SoundEngine` từ `version-2`).
- **B. Chỉ làm Custom Cursor + Sound toggle**, bỏ qua Intro mở màn để vào trang ngay lập tức.
- **C. Không cần Sound & Intro**, chỉ tập trung vào animation cuộn và Custom Cursor.

### 6. Cài đặt package `lenis`
- Bạn đồng ý để tôi chạy `npm install lenis` ngay khi bắt đầu triển khai chứ?
