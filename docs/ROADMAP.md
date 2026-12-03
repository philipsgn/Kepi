# 🚀 LỘ TRÌNH PHÁT TRIỂN CHIẾN LƯỢC: PIGFLY (ROADMAP.MD)

> **Dự án:** PigFly (Ví Locket) — Mobile App Chi Tiêu Bằng Ảnh & Quét Mã QR  
> **Phiên bản:** NEW v4.0 (AI-First & Pop-Anime Gamification)  
> **Cập nhật:** Tháng 11/2026  
> **Quy ước trạng thái:** `[x]` Đã hoàn thành | `[/]` Đang triển khai | `[ ]` Chuẩn bị thực hiện

---

## 🏆 CÁC NỀN TẢNG ĐÃ HOÀN THÀNH (FOUNDATION ACHIEVED)

### 📌 Milestone M0: Trải Nghiệm Ghi Sổ 3 Giây Bằng Ảnh & VietQR (Hoàn tất 100%)
- [x] Kiến trúc Design System Hà Nội Thu Đông: Nền kem ngà `#FAF6EC`, xám trầm `#0E1620`, điểm nhấn nắng thu `#E59844`.
- [x] Tab 0 Sổ Nhật Ký (Home): Lịch ảnh 7 cột (tuần/tháng), thẻ `Hôm nay tiêu được` và thuật toán Rollover 100% kết chuyển số dư ngày.
- [x] Tab 2 Camera Photobooth (Trung tâm): Khung ngắm Locket 4:5, nút Shutter 1-chạm nhún xúc giác Haptics, chip giá nhanh $\le 3$s.
- [x] Quét mã VietQR Offline: Nhận diện chuẩn EMVCo quốc tế và NAPAS, tự động deeplink sang App ngân hàng chính thức với 0 rò rỉ STK.
- [x] Phân lập tuyệt đối các khoản `PENDING` (không tính vào ngân sách cho đến khi người dùng xác nhận).

### 📌 Milestone M1: Bảo Mật Native, Zero-STK Shield & Web PWA (Hoàn tất 100%)
- [x] Bóc tách biến động số dư Android Native 100% Offline (chặn 100% tin nhắn chứa OTP, mật khẩu).
- [x] Tiện ích Màn hình khóa Sticky Lock Screen banner theo dõi số dư và ghi nhanh 1-chạm.
- [x] Luồng Locket Bank Snapshot: Nhận thông báo ngân hàng $\rightarrow$ Mở camera ghim sẵn số tiền $\rightarrow$ Bấm chụp món đồ lưu kỷ niệm.
- [x] Xuất dữ liệu sao lưu CSV chuẩn UTF-8 BOM (`\uFEFF`) tương thích Excel và sao lưu JSON mã hóa.
- [x] Web PWA & CI/CD GitHub Actions: Tự động deploy lên GitHub Pages (`https://philipsgn.github.io/Kepi/`).

### 📌 Milestone M2: Chuyển Đổi Thương Hiệu PigFly & Hệ Thống 2 Theme Chuẩn WCAG (Hoàn tất 100%)
- [x] Chuyển đổi tên thương hiệu toàn diện sang **PigFly** với slogan: *"PigFly: Tiết kiệm – Duy trì – Sinh lời bền vững"*.
- [x] Gỡ bỏ triệt để lỗi linh vật đè chữ: Chuyển chú heo PigFly lên Greeting Header (Tab Home), làm sạch 100% khung ngắm 4:5 (Tab Camera).
- [x] Dọn sạch vĩnh viễn hardcode `~ khoảng 1 ly trà sữa` tại Tab Cá nhân (Profile).
- [x] Hệ thống 2 Theme độc bản: "Hồng Heo" (`pink` - Mặc định) và "Xanh Mint" (`mint` - Gradient đa tầng) đạt chuẩn WCAG AAA/AA.
- [x] Bộ kiểm thử tự động 53/53 tests PASSED 100% và TypeScript 0 lỗi.

---

## 🎯 CÁC CHẶNG CHIẾN LƯỢC TIẾP THEO (v4.1 WORKFLOW)

### 📌 GIAI ĐOẠN 1: PIGFLY v4.1 — AI-FIRST & GAMIFICATION ENGINE (HOÀN TẤT 100%)
*Trọng tâm: Song song 2 luồng phát triển AI (OCR, Voice, Vision) và Gamification (ActiDoo Pure Rules, Cờ Tỷ Phú, Mascot Lottie Moods).*

- [x] **1.1. Luồng AI-First (Dual-Scan, Voice & Vision) — Hoàn tất 100%:**
  - [x] AI Receipt OCR Parser: Nhận diện hóa đơn retail Việt Nam, bóc tách đơn vị bán, danh sách món, tổng tiền (`src/utils/ai/receiptOcrParser.ts`).
  - [x] Carousel Fallback UI: Cho phép chọn nhanh hoặc sửa tay các số tiền ứng viên trong $\le 3$s trên `LocketReviewModal.tsx`.
  - [x] Voice-to-Expense NLP Parser: Bóc tách tiếng Việt tự nhiên ("Ăn bún bò 50 cành") $\to$ tiền, danh mục, icon (`src/utils/ai/voiceExpenseParser.ts` & `CompactVoiceWaveSheet.tsx`).
  - [x] On-Device Vision Tagging: Phân loại hình ảnh ngoại tuyến 100% (`src/utils/ai/visionClassifier.ts`).
- [x] **1.2. Luồng Gamification Engine (Chuỗi Streak & Mascot Loop — Zero Virtual Points) — Hoàn tất 100%:**
  - [x] `gamificationStore.ts` & `rulesEngine.ts`: Quản lý 5 Tầng Mây theo Streak, Mascot Mood, Quyết định 112 (Bỏ hoàn toàn FEP ảo).
  - [x] Mini-Game "Cờ Tỷ Phú Đầu Tư Tài Chính": Bàn cờ 16 ô thử thách tài chính (`monopolyBoardEngine.ts`, `FinancialMonopolyModal.tsx`).
  - [x] Mascot Lottie Animation: 4 trạng thái cảm xúc (`FLYING_HIGH`, `CHILL`, `PANIC`, `STARVING`) trên Greeting Header Home (`PigFlyLottieMascot.tsx`).
  - [x] Android Native AppWidget Config Plugin (`plugins/withAppWidget.js`).

---

### 📌 GIAI ĐOẠN 2 (MILESTONE M3): OFFLINE-FIRST ROCK-SOLID ENGINE (TRỌNG TÂM SỐ 1 - ĐANG TRIỂN KHAI)
*Trọng tâm: Ưu tiên tuyệt đối trải nghiệm ngoại tuyến. Cho phép người dùng ra đường không có mạng 4G/Wifi vẫn chụp ảnh, ghi sổ, quét OCR hóa đơn và voice NLP mượt mà.*

- [x] **2.1. Động Cơ Lưu Trữ Hình Ảnh Bền Vững Ngoại Tuyến (Offline Persistence Engine):**
  - [x] Lưu trữ ảnh WebP nén (~50KB/ảnh, nén 95%) và thumbnail (240px) vĩnh viễn vào `DocumentDirectory` (`pigfly_photos/{YYYY-MM}/{txId}.webp`).
  - [x] Bảo vệ ảnh không bao giờ bị hệ điều hành dọn dẹp bộ nhớ xóa nhầm khi điện thoại đầy dung lượng.
  - [x] Cô lập thuật toán dọn dẹp cache `cleanOldPhotoCache` chỉ dọn file tạm trong `cacheDirectory`.
- [x] **2.2. Bộ Công Cụ Nhập Liệu AI Ngoại Tuyến $\le 3$s:**
  - [x] AI Receipt OCR Scanner với Carousel Fallback $\le 3$s.
  - [x] Voice-to-Expense NLP tiếng Việt tự nhiên $\le 2$s.
  - [x] On-Device Vision Classifier nhận diện đối tượng tiêu dùng.
- [/] **2.3. Phân Hệ Trực Quan Hóa Báo Cáo Anime & PigFly 3D Flight Simulator (Phase 2A - Đang Triển Khai):**
  - [/] Tab Thống Kê 3 chế độ xem (`[📸 Album | 📊 Phân tích | 📖 Tạp chí Anime]`) kết nối dữ liệu tài chính thời gian thực cho 3 chỉ số mới (Runway Score, Impulse Ratio, Savings Velocity).
  - [/] Khai tử Bàn cờ Cờ Tỷ Phú, thay bằng **PigFly 3D FPS Flight Simulator** (mô phỏng góc nhìn thứ nhất nhúng Three.js WebGL 60 FPS, 100% offline).
  - [/] Cơ chế mở khóa 4 thế giới đường bay 3D theo Chuỗi Streak thực tế (Mario World style: *Đất Mây Khởi Động $\to$ Hoàng Hôn Nắng Thu $\to$ Bầu Trời Mint $\to$ Đêm Sao Cực Quang*).
  - [/] Tích hợp Squad Room: Nút phóng chuyến bay 3D, haptic feedback và chia sẻ thành tích bay vào Squad Chat.
  - [x] SOS Overspending Alarm Protocol: Tự động kích hoạt còi cảnh báo cứu ví trong Squad Room khi người dùng chi tiêu vượt hạn mức ngày.
  - [x] Bảng xếp hạng tuần (Squad Leaderboard) thi đua tỷ lệ tiết kiệm và chuỗi ngày kỷ luật.
- [x] **2.4. Tiện Ích Native & Két Sao Lưu Cục Bộ (Offline Vault):**
  - [x] Android Native AppWidget Config Plugin ghim số dư và linh vật.
  - [x] Xuất / Nhập sao lưu toàn diện định dạng JSON & CSV (UTF-8 BOM).

---

### 📌 GIAI ĐOẠN 3 (MILESTONE M4): SUPABASE CLOUD READY & MULTI-DEVICE SYNC (TÍCH HỢP SAU KHI M3 ỔN ĐỊNH HOÀN TOÀN)
*Trọng tâm: Chỉ kích hoạt sau khi hệ thống Offline-First M3 đã hoạt động hoàn toàn ổn định. Đám mây đóng vai trò lớp Adapter mở rộng (Extension Layer).*

- [ ] **3.1. Supabase Cloud Database & Storage Adapter:**
  - [ ] Outbox Sync Worker đồng bộ ngầm 2 chiều khi có mạng (Zero-distraction, không ảnh hưởng thao tác offline).
  - [ ] Supabase PostgreSQL Database, Storage Bucket (`receipt-photos`) và RLS Multi-User Isolation.
  - [ ] Quản lý phiên đăng nhập đa thiết bị (Đồng bộ iPad / Điện thoại mới).
- [ ] **3.2. Cloud Aggregation & Kỷ Niệm Locket:**
  - [ ] Xử lý luồng tổng hợp dữ liệu lớn, tạo video recap và album kỷ niệm tự động (tương tự kiến trúc Locket gốc).

---

### 📌 GIAI ĐOẠN 4 (MILESTONE M5): ĐÓNG GÓI NATIVE BUILD EAS & PHÁT HÀNH STORE
*Trọng tâm: Đưa PigFly lên Google Play Store và Apple App Store.*

- [ ] **4.1. Chiến Lược Android-First (Expo SDK 58 + Dev Client + `@maplibre/maplibre-react-native` + TrackAsia Vietnam):**
  - [/] **Android Development Build (`expo-dev-client`):** Chuyển dịch trọng tâm sang Custom Native Android Dev Client trên **Expo SDK 58** (`react-native: 0.88` New Architecture mặc định, `compileSdk 37`, AGP 9, API Level $\ge 23$) bằng lệnh `npx expo prebuild --clean` $\to$ `npx expo run:android`.
  - [/] **Native MapLibre 60fps OpenGL + TrackAsia Vietnam:** Tích hợp `@maplibre/maplibre-react-native` (`^11.5.1+`) kết hợp style URL miễn phí của **TrackAsia Việt Nam** (0đ phí SDK, 200.000 lượt tải tile/tháng miễn phí, chi tiết đường phố & hẻm ngõ Việt Nam), tự động fallback về `NativeSlippyMap` khi mở trên **Expo Go**.
  - [ ] Đóng gói AppWidget Android (`plugins/withAppWidget.js`) vào APK/AAB sản xuất.
  - [ ] Cấu hình `NotificationListenerService` (`plugins/withNotificationListener.js`) đọc biến động số dư tự động trong file build Android.
- [ ] **4.2. Native iOS WidgetKit Extension:**
  - [ ] Xây dựng Swift WidgetKit Extension hiển thị chú heo PigFly và số dư `Hôm nay tiêu được` trên màn hình khóa iOS 16+.
- [ ] **4.3. Kiểm Toán Bảo Mật & Phát Hành Ứng Dụng:**
  - [ ] Kiểm toán 0 rò rỉ STK theo tiêu chuẩn Apple App Store Guideline 5.1.1 (Privacy).
  - [ ] Đóng gói EAS Build Production và phát hành bản Beta trên TestFlight & Google Play Internal Testing.
  - [ ] Ra mắt chính thức trên App Store & CH Play.

---

### 📌 GIAI ĐOẠN CUỐI (FINAL PHASE — QĐ 281): HỆ SINH THÁI NHIỆM VỤ HẰNG NGÀY & ĐỜI SỐNG 7 CÔNG TRÌNH 3D
*Trọng tâm: Sau khi hoàn thiện 100% logic Quản lý Chi tiêu cốt lõi, quay lại kích hoạt lớp nhiệm vụ & minigame đời sống trên nền 7 công trình 3D Pure Sightseeing:*

- [ ] **Quán Phở (2 Đầu Bếp + Chỉ 1 Chú Heo Phục Vụ):**
  - [ ] Bỏ biển số bàn chữ nhật trên cao; giữ 2 đầu bếp ở quầy & xóa toàn bộ NPC phục vụ thừa — chỉ có chú Heo làm phục vụ.
  - [ ] Chú Heo đi tới đầu quầy bếp lấy tô Phở (hiển thị **chú Heo cầm tô Phở rõ ràng, đẹp mắt** trên billboard 3D), bưng tới đúng vị trí thực khách có **mũi tên chỉa xuống trên đầu**, đạt KPI trong thời gian quy định (`25s`), tiêu thụ `1` phần **Thịt tươi** (`freshMeatStock`).
  - [ ] Chỉ dẫn xuất hiện theo **Proximity-Only** khi chú Heo đi sát tới quầy bếp hoặc thực khách.
- [ ] **Chợ Bến Thành (Tiếp Tế Thịt Tươi Cho Quán Phở):**
  - [ ] Khi Quán Phở hết thịt tươi (`0/10`), sang sạp thịt Chợ Bến Thành mua `+5` thịt tươi mang về.
- [ ] **Adidas (Chương Trình Sút Penalty):**
  - [ ] Bước vào khu Turf `kick_zone` thực hiện sút Penalty trước thủ môn #1 tính tiến độ nhiệm vụ.
- [ ] **Quán Cà Phê (Gặp Bạn Thân Heo AI):**
  - [ ] Ngồi góc Heo AI trò chuyện tâm sự & nhận gợi ý chi tiêu.
- [ ] **Chùa & Nhà Thờ Đức Bà (Lời Cầu Nguyện Bình An / Sức Khỏe):**
  - [ ] Ghi lời cầu nguyện bình an/sức khỏe khi lại gần Lư hương/Bàn thờ và hiển thị nhẹ nhàng trên UI.
- [ ] **Sân Vận Động (Đường Pitch 6 Làn — Đua Chạy Bộ Giữa Các Chú Heo):**
  - [ ] Đua chạy bộ 6 làn trên đường Pitch đỏ cùng 5 đối thủ 3D, tap tăng tốc & xếp hạng về đích.
- [ ] **Bảng Nhiệm Vụ Hằng Ngày (`PixelHubDashboard`):**
  - [ ] Kết hợp `Nhập chi tiêu hôm nay` + các nhiệm vụ 7 công trình để thưởng **Cám & Vé** nuôi Heo.

---

### 📌 ĐỢT NÂNG CẤP HIỆN TẠI (QĐ 310–311):
- [x] **Đợt 1 (Hoàn tất — QĐ 310):** Tắt Icon Bug 3D (`WebglTpsBannerShell`), dựng lại Quán Cà Phê 2D Sài Gòn 16-bit bố cục 50/50 (thu gọn ~22% khi mở bàn phím), và Đồng bộ Data 4 Chiều (`Settings` ↔ `Khám phá` ↔ `Chat / Cà Phê 2D` ↔ `Game & 7 Cảnh 3D`).
- [/] **Đợt 2 (Đang triển khai — QĐ 311):** Chuẩn hóa từ phải sang trái (`StatsView` → `JournalView` → `ProfileView` → Locket History): đồng bộ `isMoneyMasked` qua `usePreferencesStore`, phủ 100% Theme `tokens` (`Kem`/`Hồng`), và thưởng `+1 vé` khi ghi nhanh ở Vườn.
- [ ] **Đợt 3 (Chặng cuối cùng — QĐ 281):** Kích hoạt Hệ thống Nhiệm Vụ Hằng Ngày & Đời Sống 7 Công Trình 3D (`Phở`, `Chợ`, `Adidas`, `SVĐ`, `Chùa`, `Nhà Thờ`).
