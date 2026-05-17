# Food Delivery System - Hybrid Architecture (REST + Event-Driven)

Dự án này là hệ thống **Food Delivery System** được thiết kế theo chuẩn **Kiến trúc Hybrid** (Kết hợp Đồng bộ REST API và Bất đồng bộ Event-Driven Architecture) sử dụng **Spring Boot 3**, **ReactJS**, **Apache Kafka** và **Docker Compose**.

---

## 1. Giải thích Kiến trúc Hybrid (Hybrid Architecture)

Hệ thống kết hợp hài hòa giữa 2 phương thức giao tiếp để tối ưu hóa hiệu năng và trải nghiệm người dùng:

### A. Đồng bộ (REST API - Synchronous)
Áp dụng cho các nghiệp vụ cần **phản hồi tức thời (immediate response)**, ảnh hưởng trực tiếp đến trải nghiệm điều hướng của khách hàng:
1. **User Authentication**: Đăng ký, đăng nhập và xác thực tài khoản.
2. **Food Listing & Detail**: Lấy danh sách món ăn, xem chi tiết món ăn (cần tải nhanh).
3. **Order Placement (Validation)**: Tạo đơn hàng ban đầu. Hệ thống gọi đồng bộ qua REST từ `order-service` sang `food-service` để kiểm tra món ăn có tồn tại và còn hàng không, tính giá tiền và lưu đơn hàng ở trạng thái `PENDING`. Sau đó trả ngay phản hồi HTTP 200 OK kèm mã đơn hàng về Frontend.

### B. Bất đồng bộ (Event-Driven - Asynchronous)
Áp dụng cho các nghiệp vụ phức tạp, xử lý nền hoặc tích hợp bên thứ ba (như cổng thanh toán, hệ thống email/sms) nơi **không yêu cầu phản hồi blocking ngay lập tức**:
1. **Payment Processing**: Sau khi lưu đơn hàng, `order-service` phát sự kiện `ORDER_CREATED` vào Kafka rồi lập tức phản hồi REST về Client. `payment-service` tiêu thụ (consume) sự kiện này, tiến hành xử lý thanh toán bất đồng bộ (giả lập trễ 2-3s và tỷ lệ thành công 80%), sau đó phát ra sự kiện `PAYMENT_SUCCESS` hoặc `PAYMENT_FAILED`.
2. **Notification & Live Update**: `notification-service` lắng nghe kết quả thanh toán từ Kafka, ghi nhận logs đồng thời đẩy thông báo Real-time về trình duyệt của khách hàng thông qua **WebSocket** để cập nhật trạng thái giao dịch ngay lập tức mà không cần client liên tục polling REST API.
3. **Order Status Synchronization**: `order-service` tiêu thụ sự kiện `PAYMENT_SUCCESS`/`PAYMENT_FAILED` từ Kafka để cập nhật lại trạng thái đơn hàng trong Database tương ứng.

---

## 2. Sơ đồ Kiến trúc Hệ thống (System Architecture)

```mermaid
graph TD
    %% Clients
    React[ReactJS Frontend - Port 3000]
    
    %% Gateway
    Gateway[Spring Cloud Gateway - Port 8080]

    %% REST Services
    subgraph REST_Microservices [Synchronous REST Services]
        UserService[User Service - Port 8081]
        FoodService[Food Service - Port 8082]
        OrderService[Order Service - Port 8083]
    end

    %% Event Broker
    Kafka[Apache Kafka Broker - Port 9092]

    %% Event Services
    subgraph Event_Driven_Services [Asynchronous Event-Driven Services]
        PaymentService[Payment Service - Port 8084]
        NotificationService[Notification Service - Port 8085]
    end

    %% Databases (Isolated per Service)
    UserDB[(User DB H2)]
    FoodDB[(Food DB H2)]
    OrderDB[(Order DB H2)]

    %% Connections
    React -->|HTTP Requests| Gateway
    Gateway -->|/api/users/**| UserService
    Gateway -->|/api/foods/**| FoodService
    Gateway -->|/api/orders/**| OrderService

    UserService --- UserDB
    FoodService --- FoodDB
    OrderService --- OrderDB

    OrderService -->|REST Sync Validation| FoodService
    
    %% Event Stream
    OrderService -->|Publish ORDER_CREATED| Kafka
    Kafka -->|Consume ORDER_CREATED| PaymentService
    PaymentService -->|Publish PAYMENT_SUCCESS / FAILED| Kafka
    
    Kafka -->|Consume PAYMENT_SUCCESS / FAILED| OrderService
    Kafka -->|Consume PAYMENT_SUCCESS / FAILED| NotificationService
    
    NotificationService -->|WebSocket Live Push| React
```

---

## 3. Luồng Đi của Sự kiện (Event Flow)

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách hàng (Frontend)
    participant Gateway as API Gateway
    participant Order as Order Service
    participant Food as Food Service
    participant Kafka as Kafka Broker
    participant Payment as Payment Service
    participant Notif as Notification Service

    User->>Gateway: POST /api/orders (Đơn hàng PENDING)
    Gateway->>Order: Forward Request
    Order->>Food: GET /api/foods/{id} (Kiểm tra món ăn & giá)
    Food-->>Order: Trả về thông tin món ăn (Còn hàng)
    Order->>Order: Lưu đơn hàng vào DB (Trạng thái: PENDING)
    Order->>Kafka: Phát sự kiện ORDER_CREATED
    Order-->>User: HTTP 200 OK (Đặt hàng thành công, đang chờ thanh toán)
    
    Note over Payment, Kafka: Xử lý Asynchronous phía sau
    Kafka->>Payment: Consume ORDER_CREATED
    Payment->>Payment: Giả lập thanh toán (Delay 2-3s, 80% Success)
    
    alt Thanh toán Thành công
        Payment->>Kafka: Phát sự kiện PAYMENT_SUCCESS
        Kafka->>Order: Consume PAYMENT_SUCCESS -> Cập nhật DB (PAYMENT_SUCCESS)
        Kafka->>Notif: Consume PAYMENT_SUCCESS
        Notif-->>User: WebSocket Push -> "Đơn hàng #X thanh toán thành công!"
    else Thanh toán Thất bại
        Payment->>Kafka: Phát sự kiện PAYMENT_FAILED
        Kafka->>Order: Consume PAYMENT_FAILED -> Cập nhật DB (PAYMENT_FAILED)
        Kafka->>Notif: Consume PAYMENT_FAILED
        Notif-->>User: WebSocket Push -> "Thanh toán thất bại cho đơn hàng #X"
    end
```

---

## 4. Danh sách các Cổng (Port Mappings)

| Dịch vụ / Hạ tầng | Cổng Ngoài (Host) | Cổng Trong (Container) | Công nghệ |
| :--- | :---: | :---: | :--- |
| **Frontend UI** | `3000` | `3000` | ReactJS + Vite + TailwindCSS |
| **API Gateway** | `8080` | `8080` | Spring Cloud Gateway |
| **User Service** | `8081` | `8081` | Spring Boot + JPA + H2 |
| **Food Service** | `8082` | `8082` | Spring Boot + JPA + H2 |
| **Order Service** | `8083` | `8083` | Spring Boot + JPA + H2 + Kafka |
| **Payment Service** | `8084` | `8084` | Spring Boot + Kafka |
| **Notification Service**| `8085` | `8085` | Spring Boot + WebSocket + Kafka |
| **Zookeeper** | `2181` | `2181` | Zookeeper |
| **Kafka Broker** | `9092` | `9092` | Apache Kafka |

---

## 5. Hướng dẫn Khởi chạy (Build & Run Guide)

### Yêu cầu hệ thống
* Java 21 hoặc cao hơn.
* Maven 3.8.x hoặc cao hơn.
* Docker và Docker Compose.

### Bước 1: Build toàn bộ mã nguồn Backend Java
Tại thư mục gốc (`food-delivery-system/`), chạy lệnh Maven để compile và đóng gói tất cả microservices:
```bash
mvn clean package -DskipTests
```
Lệnh này sẽ tự động tải các dependencies và tạo ra các file `.jar` trong thư mục `target/` của từng microservice module (`api-gateway/target/*.jar`, `user-service/target/*.jar`, v.v.).

### Bước 2: Khởi động hệ thống bằng Docker Compose
Sau khi build thành công file jar, khởi động toàn bộ hạ tầng (Kafka, Zookeeper) và các microservices + frontend bằng lệnh:
```bash
docker-compose up --build
```
Hệ thống sẽ build docker images cho từng service và khởi chạy đồng loạt.

---

## 6. Hướng dẫn Demo từng bước (Step-by-step Demo Flow)

1. **Truy cập Frontend**: Mở trình duyệt và truy cập `http://localhost:3000`.
2. **Đăng nhập (Sign In)**:
   * Trên trang Login hiện đại, sử dụng tính năng **Quick Credentials** ở phía dưới để đăng nhập nhanh:
     * Click **Customer (user/user)** để đăng nhập nhanh tài khoản khách hàng.
     * Hoặc click **Admin (admin/admin)** để đăng nhập tài khoản quản trị.
3. **Xem Danh Sách Món Ăn (Browse Menu)**: Sau khi đăng nhập, bạn sẽ được đưa đến trang chủ hiển thị 13 món ăn cực kỳ sang trọng với đầy đủ hình ảnh sinh động, giá cả và danh mục (Pizza, Burger, Pasta, Drink, Dessert). Bạn có thể tìm kiếm theo từ khóa hoặc lọc theo danh mục.
4. **Thêm Vào Giỏ Hàng (Cart)**: Click biểu tượng **Plus (+)** trên thẻ món ăn để thêm vào giỏ hàng hoặc click vào món ăn để xem chi tiết với các chỉ số sinh động (chuẩn bị, calo, organic) rồi chọn số lượng và click "Add to Cart".
5. **Thanh Toán (Checkout - Xem Luồng Đi Real-time)**:
   * Vào Giỏ hàng, click **Proceed to Checkout**.
   * Nhập thông tin giao hàng rồi click **Confirm Order & Pay**.
   * **Chứng kiến Sức mạnh Hybrid**:
     * Trình duyệt thực hiện REST gọi đến Gateway (`8080`) chuyển tiếp đến Order Service (`8083`).
     * Đơn hàng lập tức lưu DB với trạng thái `PENDING` và phát sự kiện `ORDER_CREATED` vào Kafka.
     * REST trả về thành công nhanh chóng. Frontend chuyển sang giao diện **Asynchronous Event-Driven Pipeline**.
     * Tại đây, bạn sẽ thấy **giao diện Pipeline Real-time** vẽ luồng đi của Event kèm **Console logs trực tiếp từ WebSocket**.
     * Sau 2-3 giây giả lập xử lý thanh toán bất đồng bộ ở `payment-service`:
       * Nếu thanh toán thành công (tỷ lệ 80%): `payment-service` phát `PAYMENT_SUCCESS`, `notification-service` consume rồi đẩy qua WebSocket về Frontend. Bạn sẽ thấy màn hình đổi màu xanh ngọc lục bảo rực rỡ kèm thông báo **"Thanh toán thành công"** và nút xem Lịch sử đơn hàng.
       * Nếu thanh toán thất bại (tỷ lệ 20%): `payment-service` phát `PAYMENT_FAILED`. Màn hình đổi sang màu đỏ kèm thông báo lỗi và nút thử lại (Retry).
6. **Lịch Sử Đơn Hàng (Order History)**: Click **View Order History** hoặc **My Orders** trên thanh điều hướng để xem lịch sử tất cả các đơn hàng đã mua cùng trạng thái tương ứng được cập nhật bất đồng bộ.

---

## 7. Chi tiết các Endpoint của API (API Endpoints)

### A. User Service (8081)
* `POST /api/users/register` - Đăng ký tài khoản mới.
* `POST /api/users/login` - Đăng nhập tài khoản.

### B. Food Service (8082)
* `GET /api/foods` - Lấy toàn bộ danh sách món ăn.
* `GET /api/foods/{id}` - Xem chi tiết một món ăn.

### C. Order Service (8083)
* `POST /api/orders` - Tạo đơn hàng mới (Chỉ nhận JSON: `{ userId, foodId, quantity }`).
* `GET /api/orders` - Lấy danh sách toàn bộ đơn hàng (hoặc lọc theo query `?userId={userId}`).
* `GET /api/orders/{id}` - Xem chi tiết một đơn hàng.

---

## 8. Chi tiết các Topic của Kafka (Kafka Topics)

1. **`ORDER_CREATED`**: Được phát ra bởi `order-service` khi đơn hàng được tạo và lưu thành công ở trạng thái `PENDING`. Tiêu thụ bởi `payment-service`.
2. **`PAYMENT_SUCCESS`**: Được phát ra bởi `payment-service` khi thanh toán giả lập thành công. Tiêu thụ bởi `order-service` (để cập nhật đơn hàng thành `PAYMENT_SUCCESS`) và `notification-service` (để gửi thông báo real-time qua WebSocket).
3. **`PAYMENT_FAILED`**: Được phát ra bởi `payment-service` khi thanh toán giả lập thất bại. Tiêu thụ bởi `order-service` (để cập nhật đơn hàng thành `PAYMENT_FAILED`) và `notification-service` (để gửi thông báo real-time qua WebSocket).
