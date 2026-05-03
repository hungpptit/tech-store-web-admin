# 🚀 Tech Store Admin Dashboard - Hệ Thống Quản Trị Cửa Hàng Công Nghệ Toàn Diện

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Ant Design](https://img.shields.io/badge/Ant%20Design-0170FE?style=for-the-badge&logo=antdesign&logoColor=white)](https://ant.design/)

**Tech Store Admin Dashboard** là một giải pháp quản trị doanh nghiệp (ERP thu nhỏ) hiện đại, được thiết kế để tối ưu hóa quy trình quản lý bán hàng, tồn kho và chăm sóc khách hàng cho các hệ thống bán lẻ thiết bị công nghệ. Dự án tập trung vào trải nghiệm người dùng mượt mà, khả năng xử lý dữ liệu thời gian thực và tính bảo mật cao.

## 📱 Hệ Sinh Thái Dự Án (Project Ecosystem)

Dự án này là thành phần cốt lõi trong hệ sinh thái quản lý Tech Store, được thiết kế theo mô hình kiến trúc hiện đại nhằm hỗ trợ đa nền tảng:

*   **Tech Store Admin Dashboard (Repo hiện tại):** Hệ thống điều hành trung tâm dành cho Admin và Nhân viên. Quản lý toàn bộ dữ liệu sản phẩm, biến động kho, xử lý đơn hàng và phản hồi khách hàng.
*   **Tech Store Mobile App:** Ứng dụng di động dành cho khách hàng mua sắm.
    *   🔗 **Xem chi tiết tại:** [Tech Store Mobile App Repository](https://github.com/hungpptit/tech-store-mobile/tree/master)

> **Ghi chú:** Hai hệ thống được tách biệt thành các Repository độc lập để dễ dàng quản lý, đóng gói và mở rộng quy mô (Scalability) trong tương lai nhưng vẫn chia sẻ chung cơ sở dữ liệu và Backend API.

---


## 👥 Đội Ngũ Phát Triển (Team Members)

Dự án được thực hiện bởi:

- **Phạm Tuấn Hưng** (Trưởng nhóm)
- **Nguyễn Tấn Quý**
- **Hồ Thuận Kiều**


---

## 📸 Hình Ảnh Minh Họa (Screenshots)

> **Lưu ý:** Để dự án chuyên nghiệp hơn, bạn hãy chụp ảnh màn hình các trang quan trọng và thay thế các link ảnh dưới đây.

| Dashboard Thống Kê | Quản Lý Sản Phẩm |
|:---:|:---:|
| ![Dashboard](./docs/screenshots/dashboard.png) | ![Products](./docs/screenshots/products.png) |

| Giao Diện Chat/Inbox | Lịch Sử Tồn Kho |
|:---:|:---:|
| ![Inbox](./docs/screenshots/inbox.png) | ![Stock](./docs/screenshots/stock.png) |

---

## ✨ Các Tính Năng Cốt Lõi (Core Features)

### 📊 1. Dashboard Thống Kê Thông Minh
*   Theo dõi doanh thu, đơn hàng và lượng khách hàng mới theo thời gian thực.
*   Biểu đồ trực quan hóa dữ liệu xu hướng bán hàng bằng **Recharts**.
*   Báo cáo nhanh các sản phẩm bán chạy nhất và trạng thái tồn kho cảnh báo.

### 📦 2. Quản Lý Sản Phẩm & Tồn Kho (Advanced Inventory)
*   Quản lý danh mục sản phẩm đa cấp, biến thể sản phẩm.
*   **Lịch sử kho hàng:** Theo dõi chi tiết mọi biến động nhập/xuất kho với nhật ký cụ thể.
*   Tích hợp **Cloudinary API** để tải lên và tối ưu hóa hình ảnh sản phẩm tự động.

### 💬 3. Hệ Thống Inbox & Chăm Sóc Khách Hàng
*   Chat trực tuyến thời gian thực với khách hàng thông qua **Firebase Firestore**.
*   Hệ thống thông báo đẩy (Push Notifications) giúp Admin không bỏ lỡ tin nhắn mới.
*   Giao diện hộp thư chuyên nghiệp, phân loại tin nhắn thông minh.

### 🛒 4. Quản Lý Đơn Hàng (Order Management)
*   Xử lý quy trình đơn hàng từ lúc đặt hàng đến khi giao hàng thành công.
*   Cập nhật trạng thái đơn hàng tự động và gửi email thông báo cho khách hàng.

### 🔐 5. Bảo Mật & Phân Quyền (Security & RBAC)
*   Xác thực người dùng qua Firebase Auth (Google & Email/Password).
*   **Custom Claims:** Hệ thống phân quyền chặt chẽ, chỉ những tài khoản có quyền `admin` mới được phép truy cập vào dashboard.
*   Middleware bảo vệ API, kiểm tra tính hợp lệ của Token trong mọi yêu cầu.

---

## 🛠 Công Nghệ Sử Dụng (Tech Stack)

### **Frontend**
- **Framework:** React.js (Vite)
- **Language:** TypeScript
- **UI Library:** Ant Design (antd)
- **State Management:** React Query (TanStack Query) & Context API
- **Visualization:** Recharts
- **Icons:** Lucide React / Ant Design Icons

### **Backend**
- **Environment:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** Google Cloud Firestore (NoSQL)
- **Authentication:** Firebase Admin SDK
- **Storage:** Cloudinary (Media management)
- **Security:** Helmet, CORS, JWT (via Firebase)

---

## 🏗 Kiến Trúc Hệ Thống (Architecture)

Dự án được tổ chức theo mô hình **Client-Server** tách biệt, giúp tăng khả năng mở rộng và bảo trì:

```text
tech-store-web-admin/
├── frontend-admin/         # React SPA (Vite + TS)
│   ├── src/components/     # UI Components dùng chung
│   ├── src/pages/          # Các trang nghiệp vụ (Dashboard, Inbox, Products...)
│   └── src/services/       # Tầng giao tiếp API & Firebase client
├── backend-api/            # Node.js API (Express + TS)
│   ├── src/controllers/    # Xử lý logic nghiệp vụ
│   ├── src/routes/         # Định nghĩa các Endpoints
│   ├── src/middlewares/    # Kiểm tra bảo mật & Auth
│   └── src/config/         # Cấu hình Firebase & Cloudinary
└── docs/                   # Tài liệu thiết kế & Database Schema
```

---

## 🚀 Cài Đặt & Chạy Thử (Installation)

### Yêu cầu hệ thống:
- Node.js (v18+)
- Tài khoản Firebase & Cloudinary

### Các bước thực hiện:

1. **Clone dự án:**
   ```bash
   git clone https://github.com/your-username/tech-store-web-admin.git
   ```

2. **Cấu hình Backend:**
   - Vào thư mục `backend-api`, tạo file `.env` và điền các thông tin:
     ```env
     PORT=5000
     CLOUDINARY_NAME=...
     CLOUDINARY_API_KEY=...
     CLOUDINARY_API_SECRET=...
     ```
   - Cài đặt và chạy:
     ```bash
     npm install
     npm run dev
     ```

3. **Cấu hình Frontend:**
   - Vào thư mục `frontend-admin`, cài đặt và chạy:
     ```bash
     npm install
     npm run dev
     ```

---

## 📝 Tổng Kết & Định Hướng Phát Triển

Dự án **Tech Store Admin Dashboard** là minh chứng cho khả năng nghiên cứu và áp dụng các tiêu chuẩn công nghiệp hiện đại vào quy trình phát triển phần mềm:

*   **Tư duy giải quyết vấn đề:** Hệ thống được tối ưu hóa để giải quyết bài toán quản lý tồn kho và chăm sóc khách hàng theo thời gian thực (Real-time), giúp doanh nghiệp vận hành mượt mà và chính xác.
*   **Tiêu chuẩn kỹ thuật cao:** Cam kết tuân thủ nguyên lý **Clean Code**, kiến trúc phân tầng rõ ràng (Separation of Concerns) và quản lý trạng thái dữ liệu chuyên nghiệp với **React Query**.
*   **Kinh nghiệm thực chiến:** Thành thạo quy trình phát triển sản phẩm từ thiết kế Database Schema cho đến triển khai Fullstack, xử lý các bài toán phức tạp về phân quyền (RBAC) và tối ưu hóa tài nguyên hình ảnh với Cloudinary.

Đây là nền tảng vững chắc để nhóm tiếp tục mở rộng thêm các tính năng nâng cao như AI Analytics (dự báo doanh thu) và tự động hóa quy trình kho hàng trong tương lai.

---
*Dự án được phát triển với sự tâm huyết từ nhóm 3 thành viên - 2026.*
