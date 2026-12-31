# Khu di tích Nguyễn Sinh Sắc

Khám phá khu mộ, đền thờ, hồ sen và các gian trưng bày ở Cao Lãnh, Đồng Tháp trong mô hình 3D tương tác.

## [Chơi trên web](https://0025410562-afk.github.io/demo1/)

Chọn **Bản đồ** để đến một địa điểm hoặc **Khám phá** để xem từng góc, đổi độ chi tiết và vào các gian trưng bày. Trên điện thoại, dùng cần bên trái để di chuyển, vuốt phần còn lại của cảnh để nhìn quanh.

## Chơi trên máy

1. Chọn **Code → Download ZIP** và giải nén toàn bộ.
2. Mở [index.html](index.html) bằng Chrome hoặc Edge có hỗ trợ WebGL 2. Giữ nguyên cấu trúc thư mục để tải đủ mô hình và ảnh.
3. Dùng **WASD** để đi, giữ **Shift** để chạy và kéo chuột để nhìn quanh. Nhấn **M** để chọn điểm đến.

| Phím | Chức năng |
| --- | --- |
| V / Q | Đổi góc nhìn / chất lượng hình ảnh |
| N / G | Chọn phòng / chuyển gian trưng bày |
| P / J | Xem hồ sao / đền thờ |
| K / U | Đổi góc quanh sân và hiên / xem tượng và hiện vật |
| E | Mở ảnh 360° khi có ảnh tại vị trí hiện tại |
| H | Ẩn hoặc hiện giao diện |
| Esc | Rời góc cận, thu gọn menu hoặc đóng bản đồ |

Khu vực có sương và thông báo “Đang chỉnh model” tạm khóa. Một số chi tiết được ước dựng theo ảnh tư liệu.

## Cấu trúc

- [Choi3D/BatDau.html](Choi3D/BatDau.html) mở trực tiếp bản chơi. Các tệp HTML khác trong thư mục là lối tắt đến từng địa điểm và dùng chung bộ dữ liệu.
- [ThamQuan.html](ThamQuan.html) mở tour ảnh. Các thư mục Anh360 và XemNhanh cung cấp ảnh cho tour.
- [ToanKhu](ToanKhu) chứa các góc xem và ảnh đối chiếu với thực địa.
- [ThreeJS](ThreeJS) chứa mã nguồn và hướng dẫn đóng gói. Chơi bản có sẵn không cần cài Node.js.

Máy chủ tĩnh chỉ cần phục vụ thư mục gốc. Từ sân khu mộ, lần đầu mở game cần khoảng 100 MB trước khi máy chủ nén. Vật liệu đền thờ và hiện vật trong nhà lưu niệm tải riêng khi đến gần. Lần đầu đi thẳng đến các điểm này có thể cần chờ thêm.
