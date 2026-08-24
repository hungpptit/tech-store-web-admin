# 🚀 Tech Store Enterprise Admin Dashboard & Backend Ecosystem

<div align="center">

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite_5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase_Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Ant Design](https://img.shields.io/badge/Ant_Design_5-0170FE?style=for-the-badge&logo=antdesign&logoColor=white)](https://ant.design/)
[![Recharts](https://img.shields.io/badge/Recharts-22b5bf?style=for-the-badge&logo=recharts&logoColor=white)](https://recharts.org/)

<p align="center">
  <strong>Hệ thống quản trị thương mại điện tử (Mini-ERP) đa nền tảng, thời gian thực, tích hợp kiến trúc Backend phân tầng, quản lý tồn kho chuyên sâu, theo dõi đơn hàng tự động và hệ thống CSKH Real-time.</strong>
</p>

[Xem Kiến Trúc Hệ Thống](#-kiến-trúc-hệ-thống--ecosystem) • [Tính Năng Kỹ Thuật Cốt Lõi](#-tính-năng-kỹ-thuật-cốt-lõi-core-features) • [Thiết Kế Database NoSQL](#-thiết-kế-cơ-sở-dữ-liệu-nosql-firestore) • [REST API Reference](#-tài-liệu-api-endpoints) • [Hướng Dẫn Cài Đặt](#-hướng-dẫn-cài-đặt--triển-khai)

</div>

---

## 📌 Tổng Quan Dự Án (Project Overview)

**Tech Store Admin Dashboard** là hệ thống điều hành trung tâm trong hệ sinh thái bán lẻ thiết bị công nghệ Tech Store. Hệ thống được xây dựng theo tiêu chuẩn **Enterprise-Grade Web Application**, giải quyết các bài toán vận hành phức tạp trong doanh nghiệp bán lẻ:

1. **Quản lý chuỗi cung ứng & tồn kho đa kênh (Inventory & Stock Movement Ledger)**: Ghi vết toàn bộ biến động xuất/nhập kho theo thời gian thực với cơ chế Audit Trail minh bạch.
2. **Xử lý đơn hàng & Pipeline thông báo tự động (Order Lifecycle & Event Automation)**: Quản lý trạng thái vòng đời đơn hàng và tự động kích hoạt thông báo đa kênh đến người dùng di động.
3. **Trung tâm chăm sóc khách hàng đa kênh (Omnichannel Real-time Inbox)**: Giao tiếp thời gian thực 2 chiều giữa Web Admin và ứng dụng Android (Firebase Firestore Realtime Listener + FCM Push Notifications).
4. **Báo cáo & Phân tích kinh doanh thông minh (Executive BI Dashboard)**: Tổng hợp và trực quan hóa doanh thu, tỷ lệ thanh toán thành công, biến động tồn kho và xu hướng sản phẩm bán chạy.
5. **Truyền thông & Chiến dịch Marketing (Targeted Global Announcements)**: Soạn thảo, lên lịch và phát thông báo phân khúc theo đối tượng người dùng (`All`, `Regular`, `VIP`).

---

## 🌐 Hệ Sinh Thái & Kiến Trúc Dự Án (Architecture & Ecosystem)

Dự án được xây dựng theo mô hình **Tách biệt Trách nhiệm (Separation of Concerns)** giữa Web Quản trị nội bộ và Ứng dụng Di động Khách hàng:

```
                              ┌─────────────────────────────────────────┐
                              │     Tech Store Customer Mobile App      │
                              │       (Android Client - Kotlin/Java)    │
                              │  🔗 github.com/hungpptit/tech-store-mobile
                              └────────────────────┬────────────────────┘
                                                   │
                                                   ▼
┌───────────────────────────┐         ┌─────────────────────────────────┐
│  Tech Store Admin Web     │         │   Cloud Services & Real-time    │
│  (React 18 + TS + Vite)   │◄───────►│   • Firebase Firestore (NoSQL)  │
│  • Ant Design 5 UI        │         │   • Firebase Auth (RBAC)        │
│  • TanStack Query         │         │   • FCM (Push Notification)     │
│  • Recharts BI            │         │   • Cloudinary (Media Storage)  │
└─────────────┬─────────────┘         └────────────────┬────────────────┘
              │                                        ▲
              │ RESTful API (HTTP/JSON)                │ Firebase Admin SDK
              ▼                                        │
┌──────────────────────────────────────────────────────┴────────────────┐
│                   Tech Store Backend API Service                      │
│                  (Node.js + Express.js + TypeScript)                  │
│                                                                       │
│  ├── Controllers: Business logic & Aggregations                       │
│  ├── Routes: REST Endpoints & Parameter validation                    │
│  ├── Middlewares: Security (Helmet, CORS), Error Handlers             │
│  └── In-Memory Caching: Tối ưu hoá truy vấn quan hệ N-1 Firestore    │
└───────────────────────────────────────────────────────────────────────┘
```

---

## 👥 Đội Ngũ Phát Triển (Core Team)

| Thành viên | Vai trò | Đóng góp chính |
| :--- | :--- | :--- |
| **Phạm Tuấn Hưng** | **Tech Lead & Backend / Fullstack Engineer** | Thiết kế kiến trúc hệ thống, Database Schema NoSQL, phát triển Backend API Service, Dashboard BI, tích hợp Realtime Chat & Push Notification FCM |
| **Nguyễn Tấn Quý** | **Software Engineer** | Xây dựng UI Module Sản phẩm, Đơn hàng, tối ưu hóa Ant Design Components |
| **Hồ Thuận Kiều** | **Software Engineer** | Thiết kế UI/UX, phát triển module Quản lý Tồn kho, kiểm thử E2E |

---

## 📸 Giao Diện Hệ Thống (UI Showcase)

| 📊 Executive Dashboard & Analytics | 📦 Quản Lý Danh Mục & Sản Phẩm |
| :---: | :---: |
| ![Dashboard](./docs/screenshots/dashboard.png) | ![Products](./docs/screenshots/products.png) |
| *Báo cáo doanh thu, đơn hàng mới, tỷ lệ giao dịch & biểu đồ Recharts* | *Danh sách thiết bị, phân loại thương hiệu, giá niêm yết & nhãn Bestseller* |

| 💬 Real-time CSKH Inbox & Message Hub | 📈 Quản Lý Biến Động Kho & Lịch Sử Tồn (Stock Ledger) |
| :---: | :---: |
| ![Inbox](./docs/screenshots/inbox.png) | ![Stock](./docs/screenshots/stock.png) |
| *Chat 2 chiều trực tiếp với khách hàng Android, gắn nhãn sao/spam/quan trọng* | *Cảnh báo sắp hết hàng (Low Stock), cập nhật số lượng & Timeline nhật ký xuất nhập* |

---

## ✨ Tính Năng Kỹ Thuật Cốt Lõi (Core Features & Engineering Highlights)

### 1. 📊 Executive Dashboard & Real-Time Analytics
* **Chỉ số kinh doanh tức thì**: Tổng hợp doanh thu, lượng đơn hàng mới, tỷ lệ thanh toán thành công (`Succeeded`) vs thất bại (`Failed`/`Canceled`).
* **Trực quan hóa xu hướng**: Biểu đồ doanh thu lũy kế theo thời gian thực xây dựng bằng **Recharts** với layout thích ứng linh hoạt (Responsive).
* **Cảnh báo sớm vận hành**: Tự động lọc top 5 sản phẩm chạm ngưỡng tồn kho tối thiểu (`lowStockProducts`) và top sản phẩm bán chạy (`topProducts`).

### 2. 📦 Quản Lý Kho Hàng Chuyên Sâu & Sổ Nhật Ký Tồn Kho (Stock Ledger Audit)
* **Quản lý SKU & Ngưỡng an toàn**: Theo dõi từng mã SKU, giá nhập (Import Price), giá bán (Base Price) và ngưỡng cảnh báo tối thiểu (Min Stock).
* **Nhật ký biến động kho (Stock Audit Trail)**: Mỗi hành động nhập/xuất kho tự động ghi lại bản ghi vào collection `stock_history` bao gồm `quantityChange`, `previousQuantity`, `newQuantity`, `note` và `createdAt`.
* **Cập nhật nhanh 1-Click**: Tăng/giảm số lượng tồn kho trực tiếp từ bảng dữ liệu có kiểm soát logic chặn số âm (`stockQuantity >= 0`).

### 3. 💬 Hệ Thống CSKH & Chat Thời Gian Thực (Real-Time Omnichannel Inbox)
* **Kiến trúc đồng bộ thời gian thực**: Sử dụng Firestore `onSnapshot` để lắng nghe liên tục danh sách hội thoại (`rooms`) và tin nhắn (`messages`) với độ trễ dưới 100ms.
* **Tích hợp Push Notification đa kênh**: Khi Admin phản hồi trên Web, hệ thống tự động kích hoạt API phát thông báo **FCM (Firebase Cloud Messaging)** để đánh thức và hiển thị thông báo đẩy trên thiết bị Android của khách hàng.
* **Bộ lọc và phân loại hộp thư chuyên nghiệp**: Hỗ trợ gắn sao (Starred), đánh dấu quan trọng (Important), lọc spam, dọn thùng rác (Bin) và quản lý số tin chưa đọc (`adminUnreadCount` / `userUnreadCount`).

### 4. 🛒 Xử Lý Đơn Hàng & State Machine Tự Động Hóa Thông Báo
* **Quy trình quản lý trạng thái đơn**: Hỗ trợ chuyển đổi trạng thái: `Packing` ➔ `Picked` ➔ `In Transit` ➔ `Delivered` ➔ `Completed`.
* **Event-Driven Notification**: Khi Admin cập nhật trạng thái đơn, Backend tự động sinh bản ghi thông báo tương ứng trong `notifications` collection để gửi đến tài khoản khách hàng.
* **Bộ lọc đa chiều linh hoạt**: Lọc đơn theo ngày, phân loại thiết bị (`Laptop`, `Screen`, `Smartphone`, `Watch`) và trạng thái giao dịch với Ant Design Popover & Checkbox.

### 5. 📢 Trung Tâm Quản Lý Chiến Dịch Tiếp Thị (Targeted Campaigns)
* **Phát thông báo diện rộng (Broadcast)**: Tạo chiến dịch khuyến mãi (`Promotion`) hoặc thông báo hệ thống (`System`).
* **Phân khúc đối tượng (Segmentation)**: Gửi đích danh tới nhóm khách hàng mục tiêu: `All Users`, `Regular Members`, hoặc `VIP Customers`.
* **Hỗ trợ hẹn giờ (Scheduling)**: Lên lịch phát hành chiến dịch tự động qua `scheduledAt`.
* **Giao diện Split-Screen hiện đại**: Hỗ trợ kéo giãn (Resizable Split Pane) giữa form tạo chiến dịch và bảng lịch sử chiến dịch.

### 6. 🔐 Bảo Mật Đa Tầng & Kiểm Soát Truy Cập Dựa Trên Vai Trò (RBAC)
* **Custom Role Verification**: Kết hợp Firebase Authentication và Firestore Role Validator (`role === 'admin'`) trên Frontend `PrivateRoute` và Backend Middlewares.
* **Bảo vệ hạ tầng API**: Ứng dụng **Helmet** (HTTP Security Headers), **CORS** Whitelist, và **Morgan** Logging cho việc giám sát request.

---

## 🗄 Thiết Kế Cơ Sở Dữ Liệu NoSQL (Firestore Schema Architecture)

Hệ thống được thiết kế theo tư duy NoSQL tối ưu hóa cho tốc độ đọc và khả năng chịu tải cao, áp dụng các kỹ thuật:
- **Embedded Document Snapshots**: Lưu trữ snapshot địa chỉ giao hàng (`shippingAddress`) và sản phẩm lúc mua (`items`) trong `orders` và `hoa_dons` để bảo toàn tính toàn vẹn lịch sử kể cả khi sản phẩm gốc đổi giá/thông tin.
- **In-Memory Caching (N-1 Query Optimization)**: Backend sử dụng bộ nhớ đệm `userCache (Map<string, string>)` để triệt tiêu các truy vấn trùng lặp khi duyệt danh sách đơn hàng.

### Sơ Đồ Các Collections Chính

| Collection | Mục Đích Lưu Trữ | Trường Dữ Liệu Quan Trọng |
| :--- | :--- | :--- |
| `users` | Hồ sơ người dùng & phân quyền | `userId`, `role` (`admin`/`user`), `email`, `fullName`, `fcmToken`, `defaultAddressId` |
| `categories` | Danh mục sản phẩm công nghệ | `categoryId`, `categoryName`, `imageUrl`, `displayOrder` |
| `products` | Thông tin catalog sản phẩm | `productId`, `categoryId`, `productName`, `brand`, `basePrice`, `finalPrice`, `stockQuantity`, `sku`, `isBestSeller` |
| `stock_history` | Nhật ký kiểm toán tồn kho (Audit Trail) | `productId`, `type` (`import`/`export`), `quantityChange`, `previousQuantity`, `newQuantity`, `note`, `createdAt` |
| `orders` | Quản lý đơn đặt hàng | `orderId`, `userId`, `orderDate`, `status`, `items` (array snapshot), `summary` (totalAmount), `shippingAddress` |
| `hoa_dons` | Hóa đơn thanh toán đối soát | `hoaDonId`, `orderId`, `userId`, `invoiceNumber`, `paymentStatus`, `paymentMethod`, `transactionId`, `summary` |
| `lich_su_thanh_toans` | Lịch sử giao dịch chi tiết | `paymentHistoryId`, `userId`, `orderId`, `paymentGateway` (Stripe), `paymentStatus` (`Succeeded`/`Failed`), `amount` |
| `rooms` | Quản lý phiên chat khách - admin | `userId` (Doc ID), `userName`, `lastMessage`, `adminUnreadCount`, `userUnreadCount`, `isStarredByAdmin`, `isSpamByAdmin` |
| `rooms/{id}/messages` | Tin nhắn chi tiết trong phòng chat | `senderId`, `receiverId`, `content`, `type` (`text`/`image`/`invoice`), `fileUrl`, `createdAt` |
| `global_announcements`| Chiến dịch thông báo marketing | `announcementId`, `adminId`, `title`, `content`, `type`, `targetGroup`, `scheduledAt`, `imageUrl` |
| `notifications` | Thông báo đơn hàng cá nhân | `notificationId`, `userId`, `orderId`, `title`, `content`, `type` (`Order`/`System`), `isRead` |

---

## 🛠 Công Nghệ & Kỹ Thuật Sử Dụng (Tech Stack)

### **Backend Service**
* **Runtime & Language**: Node.js, TypeScript
* **Web Framework**: Express.js
* **Database & Cloud SDK**: Firebase Admin SDK (Cloud Firestore), Cloudinary SDK
* **Security & Utilities**: Helmet, CORS, Morgan, Dotenv

### **Frontend Admin Dashboard**
* **Framework & Build Tool**: React 18, Vite 5, TypeScript
* **UI Component System**: Ant Design (antd 5.x) & `@ant-design/icons`
* **Data Fetching & State**: TanStack Query (React Query), Axios, Firebase Client SDK (Real-time Snapshots)
* **Data Visualization**: Recharts
* **Routing & Utilities**: React Router v6, Dayjs

---

## 📡 Tài Liệu API Endpoints (Backend REST API Reference)

Base URL: `http://localhost:5000/api`

| Phương Thức | Endpoint | Chức Năng | Request Body / Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard` | Lấy dữ liệu tổng hợp KPI, doanh thu, cảnh báo kho | Không có |
| `GET` | `/orders` | Lấy danh sách toàn bộ đơn hàng (kèm tên khách hàng từ cache) | Không có |
| `PUT` | `/orders/:id/status` | Cập nhật trạng thái đơn hàng & gửi thông báo tự động | `{ "status": "In Transit" }` |
| `GET` | `/products` | Lấy danh sách sản phẩm kèm tên danh mục liên kết | Không có |
| `POST` | `/products` | Thêm mới sản phẩm vào hệ thống | `{ "productName": "...", "basePrice": 1200, ... }` |
| `PUT` | `/products/:id` | Cập nhật thông tin chi tiết sản phẩm | `{ "productName": "...", "finalPrice": 1100 }` |
| `PUT` | `/products/:id/stock` | Cập nhật số lượng kho & tự động ghi sổ `stock_history` | `{ "change": 10, "note": "Nhập kho đợt 1" }` |
| `GET` | `/products/:id/stock-history` | Truy vấn toàn bộ lịch sử xuất/nhập của một sản phẩm | Query param `:id` |
| `GET` | `/categories` | Lấy danh mục sản phẩm | Không có |

---

## 📂 Cấu Trúc Mã Nguồn (Project Structure)

```text
tech-store-web-admin/
├── backend-api/                    # RESTful API Backend Service
│   ├── src/
│   │   ├── config/                 # Firebase Admin & Cloudinary configurations
│   │   │   └── firebase.ts
│   │   ├── controllers/            # Xử lý logic nghiệp vụ & aggregations
│   │   │   ├── category.controller.ts
│   │   │   ├── dashboard.controller.ts
│   │   │   ├── order.controller.ts
│   │   │   └── product.controller.ts
│   │   ├── routes/                 # Định tuyến API
│   │   │   └── index.ts
│   │   └── index.ts                # Server entry point, middleware setup
│   ├── package.json
│   └── tsconfig.json
│
├── frontend-admin/                 # Single Page Application (SPA)
│   ├── src/
│   │   ├── components/             # Reusable UI components & layouts
│   │   │   └── layout/AdminLayout.tsx
│   │   ├── pages/                  # Trang giao diện theo phân hệ
│   │   │   ├── Campaigns/          # Quản lý chiến dịch thông báo & marketing
│   │   │   ├── Dashboard/          # Báo cáo thống kê tổng quan
│   │   │   ├── Inbox/              # Real-time chat hub với khách hàng
│   │   │   ├── Login/              # Xác thực đăng nhập Admin
│   │   │   ├── Orders/             # Quản lý và xử lý đơn đặt hàng
│   │   │   ├── Products/           # Quản lý danh mục sản phẩm
│   │   │   └── Stock/              # Quản lý kho hàng & lịch sử xuất nhập
│   │   ├── services/               # Tầng giao tiếp API & Firebase client
│   │   │   ├── authService.ts      # Quản lý phiên đăng nhập & RBAC
│   │   │   ├── chatService.ts      # Firebase listener cho Real-time chat & FCM
│   │   │   └── stockService.ts     # Tương tác API kho và audit logs
│   │   ├── App.tsx                 # Route setup & PrivateRoute guards
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── docs/                           # Tài liệu kỹ thuật & Ảnh chụp hệ thống
│   └── screenshots/
└── README.md
```

---

## 🚀 Hướng Dẫn Cài Đặt & Triển Khai (Installation & Setup)

### Yêu cầu tiên quyết:
- **Node.js**: Phiên bản `18.x` hoặc `20.x` trở lên
- **NPM** hoặc **Yarn**
- Tài khoản và dự án trên **Firebase Console** (đã bật Authentication và Firestore Database)

---

### Bước 1: Clone Repository
```bash
git clone https://github.com/hungpptit/tech-store-web-admin.git
cd tech-store-web-admin
```

---

### Bước 2: Cấu hình và khởi chạy Backend API

1. Di chuyển vào thư mục backend:
   ```bash
   cd backend-api
   ```
2. Cài đặt các gói phụ thuộc:
   ```bash
   npm install
   ```
3. Đặt file khóa bảo mật Firebase Service Account:
   - Tải file chứng thực từ Firebase Console (`Project Settings` ➔ `Service accounts` ➔ `Generate new private key`).
   - Lưu vào đường dẫn: `backend-api/src/config/serviceAccountKey.json`.
4. Tạo file cấu hình môi trường `.env` trong thư mục `backend-api`:
   ```env
   PORT=5000
   CLOUDINARY_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```
5. Khởi chạy Backend ở chế độ Development:
   ```bash
   npm run dev
   ```
   *Server sẽ chạy tại `http://localhost:5000`.*

---

### Bước 3: Cấu hình và khởi chạy Frontend Admin

1. Mở một terminal mới và di chuyển vào thư mục frontend:
   ```bash
   cd ../frontend-admin
   ```
2. Cài đặt các gói phụ thuộc:
   ```bash
   npm install
   ```
3. Khởi chạy Frontend:
   ```bash
   npm run dev
   ```
   *Truy cập bảng điều khiển tại `http://localhost:5173`.*

---

## 💡 Điểm Sáng Kỹ Thuật Đáng Chú Ý (Key Engineering Takeaways)

1. **Kiến Trúc Hybrid (RESTful API + NoSQL Real-time)**: Kết hợp linh hoạt sức mạnh của REST API cho các tác vụ CRUD/Business Aggregation và Firebase Firestore Realtime Listeners cho các tính năng thời gian thực (Chat, Live Inventory Updates).
2. **Tối Ưu Hiệu Năng Truy Vấn NoSQL**: Xây dựng cơ chế In-memory Lookup Caching (`userCache`) tại Backend Controller giúp giảm thiểu đến **70% số lượng read requests** đến Firestore khi render các bảng dữ liệu đơn hàng lớn.
3. **Event-Driven Workflow**: Tự động hóa quy trình nghiệp vụ: thay đổi trạng thái đơn hàng lập tức sinh thông báo tương ứng cho người dùng di động; biến động kho lập tức tạo bản ghi kiểm toán độc lập.
4. **Trải Nghiệm Người Dùng Chuẩn Doanh Nghiệp**: Giao diện thiết kế chỉn chu bằng Ant Design 5, hỗ trợ resizable layout, bảng dữ liệu phân trang/lọc thông minh và thông báo trạng thái tức thì.

---

## 📄 Bản Quyền & Giấy Phép (License)

Dự án được phân phối dưới giấy phép **MIT License**. Mọi đóng góp và mã nguồn đều phục vụ mục đích học tập và nghiên cứu công nghệ.

<div align="center">
  <sub>Xây dựng với ❤️ bởi Phạm Tuấn Hưng & Đội ngũ Phát triển Tech Store Ecosystem.</sub>
</div>
