# ELEGODDUS WEB LAB - THEME BLUEPRINT

Tài liệu này là bản thiết kế (blueprint) để gửi cho các AI khác (như Gemini) hiểu được cấu trúc web của dự án Elegoddus Web Lab. Từ đó, AI có thể giúp bạn tạo ra một file HTML/CSS độc lập (chứa giao diện giả lập - mockup) một cách chuẩn xác, và tôi (Antigravity) có thể dễ dàng ghép đoạn CSS đó vào dự án thật.

---

## 1. Yêu cầu dành cho AI (Prompt for AI)
Khi tôi gửi tài liệu này cho bạn (AI), nhiệm vụ của bạn là tạo ra **1 file HTML duy nhất** chứa toàn bộ CSS bên trong thẻ `<style>` và Javascript bên trong thẻ `<script>`.
Bạn phải tuân thủ nghiêm ngặt **Cấu trúc HTML tiêu chuẩn** và **Hệ thống Class tiêu chuẩn** dưới đây. Tuyệt đối không tự ý đổi tên class. Bạn chỉ được phép dùng CSS để "thiết kế" lại giao diện cho các class này theo phong cách (theme) mà tôi yêu cầu.

---

## 2. Hệ thống Class Tiêu Chuẩn (Standard Classes)
Mọi component trong web đều phải dùng các class này. Bạn sẽ CSS trực tiếp vào các class này để định hình phong cách.
- `.elegoddus-container`: Khung bao bọc nội dung giữa màn hình.
- `.elegoddus-nav`: Thanh điều hướng ở trên cùng.
- `.elegoddus-card`: Các khối thẻ (card) chứa nội dung (form, thông tin, bài viết...).
- `.elegoddus-btn`: Nút bấm cơ bản.
- `.elegoddus-btn-primary`: Nút bấm chính (nổi bật hơn).
- `.elegoddus-input`: Ô nhập liệu (text, date, select...).
- `.elegoddus-title`: Tiêu đề lớn (h1, h2).
- `.elegoddus-text`: Đoạn văn bản bình thường (p, span).

---

## 3. Cấu trúc HTML Giả Lập (Sandbox Blueprint)
Hãy dùng cấu trúc HTML sau làm bộ khung gốc cho mọi theme mà bạn thiết kế:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Theme Sandbox</title>
  <style>
    /* CSS Variables - Dùng để quản lý màu sắc và thông số chung */
    :root {
      --background: #ffffff;
      --foreground: #09090b;
      --border: #e4e4e7;
      --primary: #2563eb;
      --radius: 0px; /* Góc cạnh */
      --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .dark {
      --background: #09090b;
      --foreground: #fafafa;
      --border: #27272a;
      --primary: #3b82f6;
    }

    body {
      background-color: var(--background);
      color: var(--foreground);
      font-family: sans-serif;
      margin: 0;
      transition: var(--transition);
    }

    /* ========================================= */
    /* HÃY THIẾT KẾ CÁC CLASS DƯỚI ĐÂY THEO THEME */
    /* ========================================= */
    
    .elegoddus-nav {
      /* Style cho navbar */
    }
    
    .elegoddus-container {
      /* Style cho container chính */
    }
    
    .elegoddus-card {
      /* Style cho the (card) */
    }
    
    .elegoddus-title {
      /* Style cho Tieu de */
    }
    
    .elegoddus-input {
      /* Style cho ô nhâp liêu */
    }
    
    .elegoddus-btn {
      /* Style cho nút bâm */
    }

    .elegoddus-btn-primary {
      /* Style cho nút bâm chính */
    }
  </style>
</head>
<body class="dark"> <!-- Đổi class 'dark' để test chế độ tối -->

  <!-- NAVBAR -->
  <nav class="elegoddus-nav">
    <div class="logo">Elegoddus Lab</div>
    <div class="links">
      <a href="#">Trang chủ</a>
      <a href="#">Tính năng</a>
    </div>
  </nav>

  <!-- NỘI DUNG CHÍNH -->
  <main class="elegoddus-container">
    <h1 class="elegoddus-title">Thử nghiệm. Sáng tạo. Phá vỡ.</h1>
    <p class="elegoddus-text">Đây là nội dung mô tả của giao diện web. Gọn gàng và góc cạnh.</p>
    
    <div class="elegoddus-card">
      <h2 class="elegoddus-title">Thông tin thẻ (Card)</h2>
      
      <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem;">
        <label class="elegoddus-text">Nhập tên của bạn</label>
        <input type="text" class="elegoddus-input" placeholder="Ví dụ: Trường..." />
      </div>

      <div style="margin-top: 2rem; display: flex; gap: 1rem;">
        <button class="elegoddus-btn">Hủy bỏ</button>
        <button class="elegoddus-btn elegoddus-btn-primary">Xác nhận</button>
      </div>
    </div>
  </main>

  <script>
    // Có thể chèn JS vào đây để xử lý hiệu ứng đặc biệt (nếu CSS không làm được)
  </script>
</body>
</html>
```

## 4. Tiêu chí Theme "Default" hiện tại (Góc cạnh, Gọn gàng, Mượt mà, Không 3D)
- **Góc cạnh**: Xóa bỏ các bo góc tròn trịa (`border-radius: 0`).
- **Gọn gàng**: Không dùng các hiệu ứng đổ bóng màu mè. Viền (border) nên là đường kẻ thẳng (solid 1px hoặc 2px).
- **Mượt mà**: Mọi tương tác (hover nút, đổi màu input) phải có `transition: all 0.3s ease` để trải nghiệm nhẹ nhàng.
- **Không 3D**: Lược bỏ background phức tạp (Three.js/Vanta). Dùng màu trơn hoặc pattern mờ nhẹ nhàng bằng SVG/CSS.
