# Tech Store Web Admin

Dự án này bao gồm Frontend và Backend cho trang quản trị hệ thống Tech Store.

## 1. Frontend (`frontend-admin/`)
Sử dụng **React.js** (hoặc Next.js) kết hợp với các thư viện UI (Material UI hoặc Ant Design) để xây dựng trang quản trị.
- `src/pages/`: Chứa các màn hình quản trị theo yêu cầu (Dashboard, Products, Orders, Users, Categories, Reviews).
- `src/services/`: Nơi gọi API giao tiếp với Backend và Firebase.
- `src/components/`: Component dùng chung (Navbar, Sidebar, Tables, Modals).

## 2. Backend (`backend-api/`)
Sử dụng **Node.js (Express)** hoặc **Java Spring Boot**. Hệ thống thư mục này đang được thiết kế theo chuẩn Node.js Express kết hợp cùng Firebase Admin SDK.
- `src/config/`: Cấu hình Firebase Admin SDK và Cloudinary.
- `src/middlewares/`: Cấu hình check quyền (Admin Role) từ Firebase Auth token.
- `src/controllers/`: Xử lý request từ Frontend.
- `src/services/`: Logic nghiệp vụ (CRUD Firebase Firestore, tính toán thống kê).
- `src/routes/`: Định tuyến các API endpoints.

## Lưu ý về tích hợp
- **Ảnh Cloudinary:** Khi upload ảnh sản phẩm (nhỏ gọn nhất là thực hiện trực tiếp từ Frontend lên Cloudinary form thông qua preset, hoặc call qua Backend). Kết quả nhận được URL `https://...` lưu thẳng vào model `products` trên Firestore.
- **Bảo mật:** Backend tuyệt đối phải wrap các API bằng middleware verify Firebase Auth Token và check Custom Claim (chỉ định role `admin`).
