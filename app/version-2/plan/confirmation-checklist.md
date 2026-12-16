# Kế hoạch & Danh sách Confirm cho Portfolio Version 2 (Theo mẫu `https://krupowies.com/`)

> Đã kiểm tra trực tiếp `https://krupowies.com/` qua trình duyệt (cả Desktop & Mobile `390x844`). Dưới đây là cấu trúc thực tế của trang mẫu và các hạng mục bạn cần xác nhận để triển khai `app/version-2`.

---

## 1. Phân tích thực tế `https://krupowies.com/`

### Kiến trúc & Trải nghiệm cốt lõi
- **Concept:** Một hành lang kiến trúc 3D dài **208 mét** điều khiển bằng cuộn chuột (**Scroll-driven 3D Walkthrough** với Three.js + GSAP), đưa người xem đi qua **6 khu vực (zones)** với ánh sáng chuyển từ Tối → Sáng → Hoàng hôn/Tối → Đêm sao:
  1. **`01 HOME` — Plaza (`000m`, Dark):** Trời u ám, sàn lưới phản chiếu, chữ 3D khổng lồ (`KRUPOWIES`) có cổng phát sáng màu hổ phách (`#e8b482`), tiêu đề Hero 2 tông màu, badge uy tín (Social proof), link nhảy nhanh theo chuyên môn, địa điểm + **đồng hồ giờ địa phương realtime**, nút `SCROLL`.
  2. **`02 ABOUT` — Entrance Hall (`044m`, Light):** Hành lang sáng với kiến trúc vòm bê tông & dải đèn LED hổ phách; đứng giữa là **Avatar 3D toàn thân** (`avatar.glb`), chữ `ABOUT` trên sàn, bên phải là bio + **4 chỉ số KPI nổi bật** + danh sách đối tác/công ty từng làm việc.
  3. **`03 EXPERTISE` — Skills Hall (`067m`, Light):** Linh vật nhỏ (mascot) ở giữa hành lang + **các thẻ kỹ năng kính mờ (glassmorphic tech pills)** gắn dọc 2 bên tường 3D; bên trái có bộ lọc nhóm kỹ năng, click vào từng công nghệ sẽ lọc/gợi ý dự án liên quan.
  4. **`04 EXPERIENCE` — Career Corridor (`093m`, Light):** Các khối bia/monolith dựng dọc hành lang chia thành `Now` (hiện tại) và `Before` (trước đây), kèm các link báo chí/chứng nhận.
  5. **`05 SELECTED WORK` — Gallery (`124m`, Dark):** Không gian triển lãm tối với các bảng trưng bày 3D phát sáng chân đế, hiển thị **sơ đồ kiến trúc hệ thống (System Diagram)** cho từng dự án nổi bật + nút `Open case study ↗`, danh sách dự án phụ và mục bài viết kỹ thuật (*From the Trenches*).
  6. **`06 CONTACT` — Terrace (`203–208m`, Starry Night):** Bầu trời sao đêm, cổng ngoặc `[ ]` phát sáng hổ phách, email cỡ lớn có ký tự `@` nổi bật + nút `Copy email`, các nút link (`LinkedIn`, `GitHub`, `Save résumé`), và `BACK TO TOP`.

### Thành phần giao diện cố định (Persistent HUD) & Modals
- **Top HUD:**
  - Trái: Pill tên thương hiệu (`[||] Tên bạn`).
  - Giữa: Navbar dạng pill `01 HOME` → `06 CONTACT` (tự động đổi màu Light/Dark theo khu vực đang đứng).
  - Phải: Nút bật/tắt âm thanh (`Sound off/on`) + Pill trạng thái (`Open to new projects` với chấm màu).
- **Cạnh phải:** Thanh tiến độ dọc hiển thị tên khu vực + số mét (`Plaza 000 / 208 m`).
- **Case Study Modal (`#/work/:slug`):** Toàn màn hình nền tối (`#111114`), có bộ đếm `01 / N` + nút chuyển bài trước/sau, 3 cột metadata (`Industry`, `Role`, `Architecture`), **Sơ đồ hệ thống (System Diagram)**, `Overview`, `Challenge`, `Solution`, danh sách `What was built` đánh số `01–07`, và `Technology` tags.
- **Writing / Blog Modal (`#/writing/:slug`):** Trình đọc bài viết Markdown toàn màn hình (nếu có viết blog kỹ thuật).
- **Typography:** `Sora` (Display & Body) + `DM Mono` (số mét, nhãn kỹ thuật, metadata).
- **Mobile (`390x844`):** Vẫn giữ 3D WebGL toàn màn hình, gom navbar thành nút `MENU =` + nút `Sound`, đẩy phần chữ xuống dưới.

---

## 2. Những điều cần bạn Confirm để làm `app/version-2`

Bạn trả lời nhanh theo số thứ tự (ví dụ: `1A, 2B, 3A...`) hoặc ghi chú thêm ý riêng nhé:

### Nhóm 1: Phạm vi 3D & Tài nguyên (Assets)
1. **Mức độ giống với `krupowies.com`:**
   - **A. Full 3D Walkthrough (giống hệt cơ chế 6 zones / 208m):** Xây dựng hành lang 3D Three.js + GSAP điều khiển camera theo scroll, chuyển ánh sáng Light/Dark theo từng zone, HUD đổi màu tương ứng.
   - **B. Phiên bản 3D tinh gọn (Lighter 3D):** Giữ 6 zones & cấu trúc HUD/Modals y hệt, nhưng không gian 3D dùng hình khối kiến trúc tối giản (procedural geometry + ánh sáng/shader nhẹ) để load nhanh và dễ bảo trì.

2. **Avatar 3D & Mascot (ở Zone `02 ABOUT` và `03 EXPERTISE`):**
   - **A.** Bạn có sẵn file model 3D (`.glb` / `.gltf`) cho nhân vật/avatar hoặc mascot chưa?
   - **B.** Chưa có `.glb` — dùng **hình ảnh chân dung 2D tách nền** (trong `public/avatar-removebg-preview.png` / `vinh.png` của bạn) đặt làm billboard/hologram 3D trong hành lang, hoặc tạo nhân vật/mascot hình khối low-poly bằng code Three.js.

3. **Âm thanh (Sound Design):**
   - **A.** Có — thêm nút `Sound on/off` ở HUD với âm thanh tương tác nhẹ (Web Audio API tổng hợp hoặc file audio nhẹ).
   - **B.** Không cần âm thanh (ẩn nút Sound hoặc để trang trí).

---

### Nhóm 2: Nội dung & Dữ liệu cá nhân hóa
4. **Chữ 3D khổng lồ ở Zone `01 HOME` (Plaza):**
   - `krupowies.com` đặt chữ `KRUPOWIES` khổng lồ có cổng sáng ở chữ `O`. Bạn muốn đặt chữ gì ở cổng chào? (VD: `THANH VINH`, `VINH`, `VINHDEV`, v.v.)

5. **4 chỉ số KPI nổi bật ở Zone `02 ABOUT`:**
   - Bạn muốn hiển thị 4 con số nào của bản thân? (VD: số năm kinh nghiệm, số dự án đã hoàn thành, số công nghệ, GPA / chứng chỉ, v.v. — hoặc lấy theo CV hiện có trong `public/cv-nguyen-thanh-vinh.pdf`).

6. **Danh sách "Worked with" & "Featured in" (Zone `02` & `04`):**
   - Dùng danh sách công ty/dự án thực tế của bạn từ `version-1`, hay bỏ bớt mục `Featured in` (báo chí) nếu chưa có?

7. **Mục `05 SELECTED WORK` (Projects) & `System Diagram`:**
   - Bạn có bao nhiêu dự án muốn đưa vào `version-2`?
   - Khi mở **Case Study Modal**, bạn có muốn vẽ **Sơ đồ kiến trúc (System Diagram)** dạng SVG cho từng dự án giống mẫu không? (Mình có thể tự thiết kế sơ đồ dựa trên tech stack của từng dự án trong `version-1` để bạn duyệt).

8. **Mục Bài viết kỹ thuật (*From the Trenches* / Blog):**
   - **A.** Có — tạo sẵn 2–3 bài viết Markdown mẫu (hoặc bài bạn cung cấp) kèm Modal đọc bài.
   - **B.** Bỏ qua mục Blog, chỉ tập trung vào Projects.

9. **Ngôn ngữ & Thông tin Contact:**
   - Dùng **Tiếng Anh (EN)**, **Tiếng Việt (VI)**, hay **Song ngữ**?
   - Thành phố hiển thị cho đồng hồ Local Time ở Zone 1 (VD: `Ho Chi Minh City, Vietnam` / `Hanoi, Vietnam`)?
   - Trạng thái trên HUD góc phải: giữ `"Open to new projects"` / `"Open to work"` hay câu khác?

---

### Nhóm 3: Kỹ thuật, Route & Cài đặt
10. **Cài đặt thư viện:**
    - Để làm đúng chuẩn `krupowies.com`, cần cài thêm: `three`, `@types/three`, `gsap` (và có thể `lenis` hoặc `marked` nếu có blog). Bạn đồng ý để mình cài các package này vào `package.json` chứ?

11. **Định tuyến (Routing) & Bảo toàn `version-1`:**
    - `version-2` sẽ đặt tại route **`/version-2`** (giữ nguyên `/` là `version-1`), hay bạn muốn cấu hình thế nào?

12. **Font chữ:**
    - Dùng cặp font **`Sora` + `DM Mono`** giống hệt `krupowies.com` (qua `next/font/google`) luôn nhé?
