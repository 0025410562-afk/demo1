# Dấu chân Cao Lãnh · Kiến trúc

Mở ../Choi3D/XemNha.html và bấm B để đi qua 10 điểm. Đường dẫn BatDau.html#nha-1 đến BatDau.html#nha-10 cũng mở từng điểm độc lập. Mở ../ToanKhu/KienTruc.html để đối chiếu 9 khung hình.

- architecture9.js chứa các cụm gỗ, kim loại, kính, ngói và vải dựng bằng hình học. Trục x theo mặt tiền, y đi vào nhà, z thẳng đứng. Kích thước theo mét trong hệ trục Blender cũ. Nguồn sáng và vị trí chi tiết được ước lượng. Các cụm lặp lại dùng InstancedMesh, phân cấp khoảng cách theo từng công trình.
- glyph9.js chứa đường bao hai hàng chữ nổi trên bảng nhà lưu niệm. Ba chiều được tạo khi nạp bằng ExtrudeGeometry.
- KhongGian.js đã loại các mảng cũ trùng với khung cửa, mặt biển và một số chi tiết của hiên, thang, đèn, màn. Giữ cùng bản dữ liệu này khi đóng gói lại.
- Căn cứ đối chiếu gồm tư liệu người dùng, các ảnh gốc trong Anh360 và [tour 360VR](https://360vr.com.vn/projects/kdt-nguyen-sinh-sac/) tại 10, 11, 13, 14, 15, 30, 31, 32. Các phần ảnh xem thêm trên web được dùng để đối chiếu, không đóng gói thành vật liệu mới.
- Mô hình nhà phụ chỉ dùng kích thước mặt bằng và cao độ đã có. Hạng mục thiếu ảnh vẫn phải khảo sát thêm. Bản nhà và cây đang chạy trong Three.js, tệp Blender gốc giữ nguyên.

## Góc cận và vật liệu

Mở ../Choi3D/TieuTiet.html để vào game. Phím C chuyển qua 10 góc. Đường dẫn BatDau.html#chitiet-1 đến BatDau.html#chitiet-10 mở riêng từng góc. Các vị trí có thể di chuyển trực tiếp trong bản đồ. Ảnh đối chiếu trong ../ToanKhu/TieuTiet.html lấy từ kho Anh360 hiện có.

- details10.js dựng mô hình nhỏ theo đơn vị mét trong hệ trục của từng nhà. Các cụm chi tiết dùng chung hình học, vật liệu và điều kiện khoảng cách với architecture9.js. Các đường bao nổi lấy từ mặt ảnh số 14, bao gồm mép giáp hai mặt ảnh. Đây là phỏng dựng thị giác, chưa phải bản đọc hoặc phục dựng văn tự được thẩm định.
- Vật liệu gỗ phủ bóng, vải, gạch và môi trường phản chiếu nằm trong Choi3D/VatLieu10.js. Kênh R và G chứa pháp tuyến tiếp tuyến, B lưu độ nhám tuyến tính. Vật liệu dùng lại nhiều lần. HDR chỉ dùng chiếu sáng và phản xạ. Tải game hoàn toàn tại máy sau khi giải nén.
- Cần giữ các tệp dữ liệu KhongGian.js, VatLieu.js, VatLieu8.js, VatLieu10.js và Cay8.js cạnh TroChoi.js. Dữ liệu bản trước vẫn có trong bản đóng gói KienTruc.

Bốn nguồn bổ sung của Poly Haven theo [CC0](https://polyhaven.com/license) gồm [Wood Table 001](https://polyhaven.com/a/wood_table_001), [Rough Linen](https://polyhaven.com/a/rough_linen), [Terracotta Floor Tiles](https://polyhaven.com/a/terracotta_floor_tiles) và [Garden Nook](https://polyhaven.com/a/garden_nook). Dữ liệu đã được đổi tông, đóng gói lại hoặc giảm độ phân giải để dùng trong game.

## Cảnh quan · Three.js r180

Mở ../Choi3D/DoHoaCao.html hoặc ../Choi3D/BatDau.html. Không cần máy chủ. Mở ../ToanKhu/SoSanhThreeJS.html để xem ảnh trước và sau.

## Phát triển

Với Node.js và npm, chạy `npm install` rồi `npm run build` trong thư mục này. Bước đóng gói ghi lại TroChoi.js và BatDau.html bên cạnh. Giữ nguyên KhongGian.js, VatLieu.js, VatLieu8.js và Cay8.js trong Choi3D. Các tệp này chứa dữ liệu hình học, bản đồ điều hướng, ảnh vật liệu và biến dạng cây dùng ngoại tuyến.

- scene.js nạp dữ liệu, tạo cảnh, ánh sáng và các nhóm vật thể với khoảng hiển thị riêng.
- play.js xử lý camera, điều khiển và các điểm tham quan. avatar.js dựng nhân vật và bóng chuyển động.
- arbor8.js chứa cách dựng và chọn độ chi tiết cho ba mẫu cây. canopy.js giữ cây cắt tỉa và hàng rào. weather5.js dựng cỏ và trời.
- pond6.js dựng hồ sao. wetlands8.js dựng sen ở hồ nhà sàn và các bề mặt nước. precinct8.js dựng bồn và hàng cây theo ảnh 33, 08, 15.
- materials8.js xử lý bề mặt và môi trường chiếu sáng. lighting7.js tạo hiệu ứng phản chiếu và bóng tiếp xúc khi thiết bị hỗ trợ.
- Cây lá rộng có hệ tọa độ cục bộ chung tại gốc cho cả thân, cành và tán. Độ cao được chuẩn hóa theo cây gốc. Chuyển động dùng hai thành phần điều hòa lấy từ 8 mẫu thời gian trong file Blender, với pha thay đổi theo vị trí. Ở xa, game chọn trong 12 hình chiếu của cùng ba cây. Màu, độ cao và góc xoay biến thiên theo vị trí.
- Dữ liệu game kế thừa công trình và đường đi từ bản Blender. Các mô-đun JavaScript bổ sung cây, thực vật và vật liệu khi chạy. Biên dịch JavaScript không tự xuất lại tệp Blender.

## Nguồn

Các ảnh tham chiếu và dữ liệu gốc do người dùng cung cấp. Thân, cành, lá và chuyển động gốc lấy từ tree-animate.zip, tệp Sketchfab_2022_09_21_06_15_37.blend. Trong ZIP chưa có thông tin tác giả hoặc giấy phép phát hành. Kiểm tra quyền sử dụng trước khi phân phối cho bên thứ ba. Phần đồ họa không sử dụng tài nguyên GTA.

Quy trình đối chiếu tại điểm nối tham khảo img2threejs 2.6.0, nhánh main tại 1f038f8. Ba mô hình cây có sẵn được chuyển trực tiếp bằng Blender và Three.js. Không gửi dữ liệu lên dịch vụ dựng hình.

Vật liệu CC0 từ Poly Haven, https://polyhaven.com/en/license

- https://polyhaven.com/a/tree_bark_03
- https://polyhaven.com/a/leafy_grass
- https://polyhaven.com/a/grass_ground
- https://polyhaven.com/a/fine_grained_wood
- https://polyhaven.com/a/concrete_floor_01
- https://polyhaven.com/a/rock_01

## Nội thất nhà sàn và nhà Ông Cả

Mở ../Choi3D/PhongNgu.html để xem máy thu thanh. Chuyển bằng C hoặc mở BatDau.html#chitiet-10 để tới chiếc quạt. Ảnh chụp kèm theo nằm trong ../ToanKhu/TieuTiet.html và ../ToanKhu/SoSanhTieuTiet.html.

craft11.js dựng các chi tiết theo các điểm 14, 15, 30, 31, 32 của tư liệu 360°. Tỉ lệ, mặt khuất và màu vật liệu được ước lượng. Không dùng chữ giả làm nội dung hồ sơ. Bản dữ liệu KhongGian.js đi kèm đã loại bỏ các khối cũ bị thay thế, cần giữ đồng bộ với mã game.

lacquer11.js chọn một trong sáu mặt gỗ theo khoảng cách và hướng camera, cắt cảnh ở mặt phản chiếu và dùng lại kết quả khi máy đứng yên. Tắt lượt vẽ này ở mức Nhẹ. Ở mức Cân bằng, game có thể tự tắt khi tải cao. Không cần tải thêm tài nguyên khi chạy.

## Gian trưng bày và kiến trúc phụ

Dùng ../Choi3D/GianTrungBay.html để vào sa bàn ở điểm 17. Phím G chuyển qua 34 vị trí ngoài nhóm nhà sàn và nhà Ông Cả. Menu N vẫn mở đủ 38 điểm. Liên kết BatDau.html#gian-6 đến BatDau.html#gian-18 dùng chỉ số phòng của trò chơi, tương ứng số 17 đến 29 trong ảnh 360°. Album ../ToanKhu/GianTrungBay.html so sánh cùng góc nhìn mở từ menu N.

gallery12.js dựng các phần 3D trong gian thờ, nhà lưu niệm, Nhà Kiếng và nhà phía đông. KhongGian.js chứa lớp hình học nền đã tách nhóm theo vị trí. TuLieu12.js chứa bản lưu cục bộ của ảnh 26_0, chỉ dùng phần nét in trên hiện vật ở tủ trưng bày. Cần giữ tất cả tệp JS trong Choi3D cùng nhau để chạy ngoại tuyến.

Nguồn hình học và kích thước ước lượng theo ảnh trong Anh360, điểm 11 và 16–29 của [tour 360°](https://360vr.com.vn/projects/kdt-nguyen-sinh-sac/). Tranh, chân dung, ảnh trưng bày và một số phù điêu cũ vẫn có bề mặt ảnh. Nhà Kiếng và các nhà phía đông dùng bố trí mẫu đã có. Những nhà phụ thiếu ảnh chụp trong nhà chỉ được hoàn thiện phần kết cấu. Chưa có khảo sát kích thước hay đánh giá phần trăm tương đồng.

KiemTra12.csv so sánh tổng số lệnh vẽ tam giác và số tam giác gửi cho WebGL trong một khung hình tại từng góc, ở mức Cao, cửa sổ 780 × 460, Chrome dùng SwiftShader. Các số này bao gồm lượt vẽ bóng nếu có. Kết quả phụ thuộc góc nhìn và vị trí khung hình trước. Chúng không đo tốc độ khung hình trên GPU thực.

## Lớp học và đồng quê

Mở ../Choi3D/LopHoc.html hoặc dùng phím T. Tám liên kết trực tiếp đi từ #lop-1 đến #lop-8. Ảnh ở ../ToanKhu/LopHoc.html được chụp bằng Chrome từ bản chơi, có thể mở các góc khác của ảnh gốc. So sánh V12 trong GianTrungBay.html được lưu nguyên để tra lại.

Hai cụm tượng học trò từng bị lặp ở hai tủ đối diện. Bản này gộp thành một lớp học với 4 học trò, chuyển mục 18 sang cảnh đồng quê ở hướng 18/3. Sa bàn chuyển về phía hình ảnh gia đình như ở góc 19/2. Khung nhà, chiều sâu lối đi và vị trí tương đối được ước lượng để vừa mặt bằng sẵn có. Bố cục lớp học, chõng, giàn rổ rá, tường, sách, guốc, dây chắn, trâu và cây được dựng theo các ảnh 17/2, 18/0–3, 19/0–3 trong [tour 360°](https://360vr.com.vn/projects/kdt-nguyen-sinh-sac/). Số chén, nét mặt, tỷ lệ, màu sắc, tranh phong cảnh và những nét nhỏ trên sách là phỏng dựng. Địa hình và thủy hệ của sa bàn chỉ minh họa.

Đầu và bàn tay của 6 nhân vật dùng hai lưới cơ sở GEO-head_sculpting_realistic và Hand - Realistic, đã chỉnh hình và tư thế, thuộc Human Base Meshes v1.4.1 của cộng đồng Blender và Blender Studio. README của gói ghi CC0. Nguồn [Blender](https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Các tượng là mô hình triển lãm tĩnh. Không gắn ảnh khuôn mặt.

Tệp ../ToanKhu/LopHocVaDongQue.glb gồm ba mô hình tĩnh, ở tỉ lệ mét và có màu đỉnh. Vật liệu xử lý riêng trên GPU khi chạy trong game không được đưa vào GLB.

LopHoc13.js lưu ba cụm hình học nén và ba mức chi tiết cho mỗi cụm. classroom13.js dùng chung dữ liệu đỉnh, phân vùng các chỉ số tam giác để bỏ vùng ngoài góc nhìn. Màu và bóng đổ tĩnh được tính sẵn, thớ vật liệu bổ sung bằng shader. Giữ các tệp trong Choi3D cùng nhau khi chạy ngoại tuyến. KiemTra13.csv ghi lệnh vẽ và tam giác của một khung hình ở từng góc 1080 × 637 trên Chrome SwiftShader mức Cao. A và B là hai vòng thử của bản này, trước và sau chỉnh hình và chia vùng. Không phải phép đo FPS trên GPU hay phép so sánh với V12.

## Khu mộ và đền thờ

Mở ../Choi3D/DenTho.html để vào chính điện, dùng phím J hoặc #den-1 đến #den-16. Trang ../ToanKhu/DenTho.html có 16 cặp ảnh. Bản dựng được hiệu chỉnh theo ảnh người dùng và các mặt 06, 08, 11, 12 từ https://360vr.com.vn/projects/kdt-nguyen-sinh-sac/ đã lưu trong Anh360. Ảnh người dùng được giữ nguyên khi nạp làm vật liệu. Dùng cho việc đối chiếu nội bộ, cần xác minh quyền nếu phát hành ra ngoài.

shrine15.js tạo các cụm mô hình theo trục phải, sâu, cao. Tâm đền tại (-6.74, 43.53, 0.941), xoay -90.3 độ. Kích thước bệ chính, bậc gỗ và các khoảng hở lấy theo tỷ lệ hình chiếu. Chiều sâu chưa có số đo. KhongGian.js đã bỏ các tam giác thay thế và cập nhật vùng cản. Ảnh dùng cho vật liệu cục bộ được nhúng trong DenTho15.js. Các mảng chạm dùng lưới biến dạng và bản đồ gồ ghề, chưa chạm thủng đến từng khe. Lớp phản chiếu nền đền chạy ở mức Cao và có thể tắt khi tải nặng. precinct8.js tạo viền cỏ và hàng lá theo hai bờ hồ. File KiemTra15.csv ghi số lệnh vẽ và số tam giác gửi đi, kể cả bước phản chiếu và bóng trên Chrome SwiftShader 1030 px, không đo FPS.

Áp dụng phần hướng dẫn dựng hình theo từng khối, điểm tiếp xúc và công cụ make_comparison_sheet của img2threejs. Preflight dừng ở mã 1 do fcntl trên Windows. Không có chứng nhận tự động về độ giống. Sau đối chiếu đã sửa xà cắt trần, vật liệu đồng, vị trí cột và tách bốn hệ tọa độ dưới vòm. Hình dáng tượng, nét chạm nhỏ, mặt khuất, cây cối và lễ vật vẫn cần kiểm chứng tại chỗ. Thư mục ThreeJS cung cấp mã chạy trò chơi. Mở ../Choi3D/GianDet.html và nhấn F để xem gian 20 và 21, dữ liệu hình học trong DetVai14.js.

## Hàng rào cỏ và giàn hoa giấy
Mở ../Choi3D/HangRaoCo.html hoặc nhấn Y. Các vị trí #rao-1 đến #rao-10 có ảnh chụp từ game tại ../ToanKhu/HangRaoCo.html. KiemTra16.csv ghi tải hình học từng khung hình 1190 px trên Chrome SwiftShader ở mức Cao. KiemTra15.csv giữ số liệu lần dựng trước.
garden16.js thay hai đoạn ngắn trước cổng và các bụi lá quá cỡ dọc mép nước. Các đường tâm ước theo mặt đường hiện có, ảnh cổng đã cung cấp và các mặt 05_5, 06_0 đến 06_3, 08_2 trong Anh360. Trong mô hình, phía cổng có hai dải dài khoảng 51 m và 30 m, phía hồ có ba đoạn tổng cộng khoảng 225 m. Hai đầu cầu được thông theo mặt cầu trong lưới đi bộ. Hàng cây có thân khối liên tục, tán lá nhỏ cắt theo khoảng cách, cành phân nhánh, lá bắc và vật liệu tạo bằng mã. Vị trí, kích thước và mật độ thực vật là ước lượng theo ảnh. Nối lối lát gạch với bậc ven hồ dựa trên mặt 06_0, chiều cao chuyển tiếp được nội suy từ hai mép hiện có.
gatewood16.js lưu 6.706 tam giác của Cong_Lang_Cu trong bản trước khi thay cổng. Mô hình dùng hệ trục cục bộ, đơn vị 0,1 mm. Khôi phục mái, chấn song, cửa xếp, phần kim khí và xà cũ. Dùng lớp hoàn thiện gỗ nâu trên cột và cửa, chữ nổi dựng lại trên hai mặt biển. Theo lựa chọn của người dùng đã bỏ cả hai bảng tranh di động cùng chân đỡ và vùng cản. Ảnh hiện trường lịch sử có thể khác bản dựng. Ảnh mặt trước và bờ hồ trong trang đền đã được chụp lại.

## Tượng và khu mộ
Mở [26 góc đối chiếu](../ToanKhu/TuongVaKhuMo.html) hoặc [vào trò chơi](../Choi3D/TuongVaKhuMo.html). Nhấn U để chuyển vị trí.

- art17.js dựng tượng đồng, đôi hạc trên rùa, tượng đá, lư quai rồng, bộ đồ thờ và đài sen đá. Các bề mặt dùng chung đỉnh và pháp tuyến, với ba mức chi tiết theo khoảng cách và góc nhìn. shrine15.js đặt các nhóm trong hệ tọa độ của bản đồ.
- play.js có 26 góc ở sculptureViews. Đường dẫn BatDau.html#tuong-1 đến BatDau.html#tuong-20 mở từng góc.
- Luôn dùng KhongGian.js đi kèm. Các lưới bị thay thế đã được tách khỏi dữ liệu cũ. Bản đồ va chạm đã bao gồm đài sen, lư và hai lục bình.
- Đối chiếu ảnh 360VR tại các điểm 08, 11, 12, 33 và ảnh cận do người dùng cung cấp. Hình khối và vật liệu được ước lượng bằng mắt. Mặt khuất, nét khắc nhỏ và sắc độ đồng chưa có số đo thực địa.

- polish18.js xử lý đá và phản chiếu dưới vòm ở mức Cao. Lớp 10 chỉ chứa nhóm đồ thờ cần phản chiếu. art17.js gồm lư tam túc, đỉnh đồng, bệ chạm mây sen và hoa văn gỗ. Các chi tiết chạm là xấp xỉ theo ảnh cận, không phải bản quét.

Mở Choi3D/KyTra.html để xem bộ trà, Choi3D/AnTho.html để xem bộ chân nến. Nhấn U đổi góc, lăn chuột phóng to, kéo chuột để nhìn quanh và nhấn WASD để đi bộ.

## Đồ thờ trên án

Trong offerings19.js, mặt án dưới ở cao độ 1,6375 m, tầng giữa 1,8755 m theo hệ trục trong đền. Các kích thước là ước lượng từ tỷ lệ hình ảnh. Bộ trà, cặp đèn và bố trí tầng theo ảnh 360VR 11_2. Các phần lễ và bình hoa dựa theo ảnh cận của người dùng, khác thời điểm của tour. Hoa văn lam, bao bì, bề mặt đồng và nét chạm nhỏ được vẽ lại theo dạng quan sát được.

KiemTra19.csv ghi số lệnh vẽ tam giác, tổng số tam giác gửi tới WebGL ở 18 góc của lần chỉnh này. Số liệu bao gồm bóng và phản chiếu. Kiểm tra trên Chrome SwiftShader, không dùng làm số đo FPS của GPU.

Mở Choi3D/ChinhDien360.html để nhìn thẳng vào chính điện. Nhấn I để chuyển giữa lễ vật theo điểm 11 và ảnh cận, U để đổi góc, WASD để đi bộ, Q để đổi mức đồ họa. Mỗi góc mới sẽ chọn cách bày phù hợp với ảnh tham chiếu. Mở Choi3D/QuyTuBo.html để xem khay nhang hoặc Choi3D/GiaSen.html để xem chân giá. Đối chiếu ở ToanKhu/TuongVaKhuMo.html#25.

## Chính điện và vật liệu

Dựng theo sáu ảnh lưu của [điểm 11 trong tour 360VR](https://360vr.com.vn/projects/kdt-nguyen-sinh-sac/), các ảnh chi tiết do chủ dự án cung cấp và bố cục thờ tự trong [hồ sơ của Cục Di sản văn hóa](https://dsvh.gov.vn/mo-cu-pho-bang-nguyen-sinh-sac-22297). Mô hình trong arrangement20.js là bộ lễ theo ảnh 360°. Bộ lễ ở ảnh cận nằm trong shrine15.js và offerings19.js. Mỗi thời điểm chỉ hiện một bộ. Đổi bộ tại chỗ bằng I, kể cả khi đang đi bộ.

measured20.js chứa biên dạng 2D đo cho tấm chạm và chữ tủ, cùng bảng mẫu ánh sáng sáu hướng lấy từ Anh360/11_0.jpg đến 11_5.jpg. materials20.js dùng màu trung bình tuyến tính theo hướng và ước lượng độ chói của các vùng cửa sáng. Vân sơn và pháp tuyến hồi văn được tạo khi khởi động. fittings20.js dựng giá gỗ, khung, tủ và khay. Toàn bộ kích thước được suy ra từ ảnh. Các chỗ khuất, chữ trên bao gói và họa tiết nhỏ được giản lược. Hình tài liệu, một số phù điêu và hoa văn lộc bình vẫn dùng ảnh trên bề mặt mô hình.

KiemTra20.csv ghi số lệnh vẽ và tam giác ở các góc kiểm tra, bao gồm bóng và phản chiếu trên Chrome SwiftShader. Số liệu không đo FPS trên máy chơi game. Có thể chạy node validateFit20.mjs trong thư mục mã nguồn khi đã cài các phụ thuộc Three.js.

## Sân đền và Nhà Kiếng

Mở ../Choi3D/SanDen.html để đến sân. Dùng K để duyệt 52 góc hoặc #san-1 đến #san-52 trong BatDau.html. Tư liệu 05_5, 08_1 và 08_2 nằm trong ../Anh360. Hai khóm tre là mô hình dựng lại theo ảnh. Vị trí, màu sắc và kích thước cây là ước lượng.

courtyard21.js tạo các bồn, tre, vạn tuế, cây tỉa và các lớp lá theo khoảng cách. Phải dùng kèm KhongGian.js cùng bản vì dữ liệu đã bỏ ba bộ cờ, thay các chậu cây cũ, chỉnh mười bồn gạch, sửa lan can và đường đá. Các lớp tán cây được lấy từ ma trận gốc để giữ đúng cao độ.

## Vườn tre

Vị trí ước lượng từ 05_5 và 08_2. lighting7.js dùng độ sâu khung hình để tạo sương cục bộ tạm thời trên Nhà Kiếng. Có thể tắt riêng sương bằng cách đặt uniforms.showMist.value về 0 và tắt điều kiện visible trong contactPass. Nội thất không thay đổi.

## Thềm đền

Mái đền tám cạnh nằm trên thềm vuông theo góc 05_5. Xem 08_1 và 08_2 để đối chiếu trụ, dốc bên hông và chậu cây. Kích thước thềm, độ dốc, hoa văn và cánh cửa là ước lượng. KhongGian.js đã gỡ thềm, lan can và nan cửa cũ. terrace23.js dựng lại mô hình và va chạm theo cùng kích thước. Không trộn tệp dữ liệu từ bản cũ.

## Mái và cửa đền

roof24.js dựng hai mái tám cạnh, ngói và kèo theo ảnh 08_2 và 05_5. facade24.js dựng hai mảng tường có ô tròn xuyên, nan gỗ theo 11_1 và 11_3, bốn cánh mở ra ngoài cùng vùng va chạm. shrine15.js tạo khung biển theo ảnh cận của người dùng. Tỉ lệ, men ngói, góc mở và họa tiết nhỏ là ước lượng. Dùng cùng KhongGian.js đã loại các khối cũ. Các góc #san-17 đến #san-22 trong play.js dùng phím K.

## Vườn bên đền

Các góc #san-23 đến #san-40 theo ảnh 05_5, 08_1 và 08_2 từ thư mục Anh360. garden25.js và trace26.js dùng chung trục cầu, đường đá, bờ kênh và tọa độ va chạm với dữ liệu KhongGian.js mới. Chỉ phục dựng ngoại thất nhìn thấy ở bờ đối diện. Vị trí cây, chiều cao, độ cong, màu và kích thước các chi tiết nhỏ đều ước lượng. Vật liệu đá dùng bản đồ nhiễu vô hướng tạo tại chỗ. Hoa và đá xếp nhóm theo vị trí, có các mức chi tiết theo khoảng cách.

## Hai cầu nhỏ

Đường vòng và vị trí hai cây dừa được ước dựng từ 05_5. Các chi tiết nhìn thấy ở cầu gần sân tròn theo 08_1. Tay vịn và cấu tạo khuất của cầu dài hơn được suy từ hình dáng trong ảnh. Hai cầu dùng chung hàm đường cong cho mặt cầu và độ cao va chạm. wetlands8.js phản chiếu khi người chơi nhìn về phía mương ở chế độ Cao và Cân bằng. Cảnh nước dùng lại khung phản chiếu giữa các bước ngắn.

## Đối chiếu hiệu năng quanh đền

KiemTra26.csv đếm toàn bộ lệnh vẽ tam giác trong một khung hình cho mỗi góc trên Chrome WebGL 2, gồm các lượt bóng và phản chiếu. Hai lần chụp ở chế độ Cao có cùng tỉ lệ khung, rộng lần lượt 1050 và 1100 pixel. Số tam giác được ghi trước và sau thay đổi về mức chi tiết, bóng mặt đất và điểm nối cầu. Các ảnh đối chiếu trong trang tham quan còn bao gồm các giai đoạn dựng hình sớm hơn. Số tam giác không cho biết tốc độ khung hình trên máy chơi.

## Bờ kè và cầu vườn

Các góc #san-41 đến #san-48 đối chiếu 08_1, 08_2 và 05_5. garden27.js tạo kè đá nhiều cỡ, giằng chéo và trụ giữa cầu xa, đầu dầm và các khớp tay vịn cầu gần, bụi cỏ, lá súng, đèn, áo phủ cây. Vệt ẩm theo độ cao trên đá, hạt sơn kim loại, màu đất và nước dùng vật liệu tạo bằng mã. Vị trí tương đối dựa trên toàn cảnh. Kích thước, số lượng lá và đá, chi tiết cơ khí và cấu tạo phần khuất chưa có số đo hiện trường. Vẫn dùng trace26.js và dữ liệu địa hình cùng phiên bản.

## Vườn và bờ kè

KiemTra27.csv ghi số lệnh vẽ và tam giác trên Chrome WebGL 2, gồm bóng và phản chiếu. Các góc 41 đến 48 cùng vị trí ở hai lần chụp với chiều rộng 880 và 1020 pixel. Đây là khối lượng vẽ trong một khung hình. Tốc độ thực tế phụ thuộc vào phần cứng. Ảnh từ góc 1 đến 22 giữ lại từ đợt kiểm tra trước.

## Dãy nhà bên mương

Đối chiếu 08_1 và 05_5 tại các góc #san-49 đến #san-52. bank28.js dựng mái bốn phía, hai cửa, ô gió xuyên sáng, diềm và vách tôn. Vị trí cây, số ô gió, kích thước, hoa văn đầu đao và phần mái khuất đều ước lượng. garden25.js và garden27.js dựng lá gân nổi và luống trồng bằng mô hình 3D. Vật liệu và bóng tiếp xúc nằm trong materials8.js và lighting7.js. courtyard21.js tính độ chi tiết theo khoảng cách đến khung bao. scene.js chờ tải dữ liệu và đồng bộ vị trí cây với va chạm. arbor8.js nạp bản đồ lá trước khung hình đầu. play.js điều phối gió, nước và đặt lại điều khiển khi chuyển tab. Cách kiểm tra nhanh là mở Choi3D/MaiBenMuong.html rồi nhấn K ba lần để xem cận cảnh.

## Đối chiếu V28

KiemTra28.csv ghi số lệnh vẽ và tam giác trên Chrome WebGL 2, gồm bóng và phản chiếu. Đối chiếu 26 góc từ 23 đến 48 giữa V27 và V28, cùng chiều rộng 1020 pixel. Bốn góc mới từ 49 đến 52 có ảnh so sánh riêng. Đây là khối lượng vẽ trong một khung hình. Tốc độ thực tế phụ thuộc vào phần cứng. Ảnh từ góc 1 đến 22 giữ lại từ đợt kiểm tra trước. Ba dòng cuối ghi riêng lượt chuyển lần lượt qua các chế độ Nhẹ, Cân bằng và Cao tại góc 49 bằng phím Q.


## Bản 29 · Vùng sương và bảy góc kiểm tra

Dùng Choi3D/BatDau.html#san-53 và phím K để chuyển đến góc 59. Trang ToanKhu/DieuChinh30.html ghép bảy ảnh người dùng cung cấp với ảnh lấy từ bản chạy. Chênh lệch về góc nhìn và tỉ lệ khung hình có thể xảy ra.

mist29.js dùng trường thứ 12 của mỗi bản ghi LC.rooms và các vùng reviewedGround29 để chia khu vực ngoài trời. Cùng dữ liệu này điều khiển shader trong lighting7.js, biên di chuyển và tầm máy quay trong play.js. Các khoảng hở tại tường chung và lối cạnh Nhà Kiếng được căn theo lưới va chạm. Hai điểm ngoài trời 4 và 10 cùng các gian 19–37 (chỉ số từ 0) tạm khóa. Ảnh tham chiếu 360° vẫn truy cập được. Danh sách khu mở dựa trên dữ liệu hiện có, không phải chứng nhận độ chính xác hoặc số đo thực địa.

KhongGian.js đã cập nhật hình học mái phụ, đường viền cầu, bề mặt bờ, luồng nước và vùng loại trừ cỏ. Phần trụ đỡ mái bên hông và cao độ tiếp giáp được ước theo mô hình. Trong game, garden16.js điều chỉnh hàng cỏ, garden25.js nối đường lát, garden27.js đặt lại cụm đèn và đá bờ, wetlands8.js loại sen trong lòng cầu, architecture9.js dựng khung đỡ. Các album đời trước ghi lại hình ảnh tại thời điểm tạo.

## Bản 30 · Lối cầu xanh và bờ kênh

Mở ToanKhu/DieuChinh30.html để xem 7 góc từ lần kiểm tra gần nhất. Bản này dùng ảnh bay Anh360/05_5.jpg để đối chiếu lối lát hình chữ T, độ cong của bờ kênh và ô gạch trồng cỏ. Các kích thước, màu vật liệu và vị trí từng ô là ước lượng. Dữ liệu địa hình đã được tích hợp trong Choi3D/KhongGian.js. garden16.js tính mặt va chạm từ 28 đoạn dốc và đặt lại giới hạn lan can. wetlands8.js mở rộng vùng phản chiếu trên kênh ở mức Cao và khi máy đáp ứng ở mức Cân bằng.

## Bản 31 · Cầu đỏ và bờ kênh

Mở Choi3D/CauDo.html hoặc ToanKhu/CauDo31.html. Các góc mới từ 60 đến 67 nối tiếp 59 góc đã có. Cầu nằm trên trục từ đền đến quảng trường. Điểm 33, mặt 2 cho thấy các trụ, thành cầu, mặt lát và hình xoắn trên cánh tường. Điểm 05, mặt 5 cho thấy hai nhánh đường, góc sân và đoạn bờ kè. Điểm 08, mặt 1 cho thấy các hàng ô trồng cỏ ở mép nước. Kích thước, độ vồng, chi tiết hoa văn và màu vật liệu đều được ước lượng.

- crossing31.js tạo cầu và cập nhật lưới đi bộ bằng cùng mặt cắt. Hai thành cầu và bốn cánh chặn người đi. Choi3D/KhongGian.js đã bỏ cầu cũ, chỉnh nút giao và vùng loại trừ cỏ.
- garden25.js tạo các cụm lá nhỏ ở bồn cây. garden27.js điều chỉnh chỗ gặp nhau của các hàng kè ở khúc rẽ. lighting7.js và mist29.js lọc mẫu HDR lỗi trước khi tính sương.
- Dùng play.js với các tệp nguồn cùng thư mục và dữ liệu Choi3D của cùng bản. Các album cũ giữ nguyên ảnh chụp ở lần phát hành tương ứng.

## Bản 32 · Sân Nhà Ông Cả Nhì Ngưu

Mở Choi3D/HienNha.html hoặc ToanKhu/HienNha32.html. Tám góc 60–67 của cầu đỏ vẫn mở ở Choi3D/CauDo.html. Phím K chuyển tiếp sau khi đi bộ.

Đối chiếu các mặt 30_0 đến 30_3 và 14_2. veranda32.js dùng hệ tọa độ cục bộ của nhà để đặt mặt lát, hàng cây thấp, hai chậu, đèn, chum và ghế. architecture9.js dựng lại ô lan can. KhongGian.js đi kèm đã loại bộ bàn phụ bên phải và cỏ xuyên mặt lát. Dùng nguồn cùng bản với dữ liệu đã đóng gói. Chiều rộng sân, nhịp gạch, kích thước đồ gỗ và hình dạng phần khuất được ước theo ảnh.
