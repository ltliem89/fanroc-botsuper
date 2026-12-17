# Cơ cấu lấy bóng và đưa bóng lên núi — ThingBot HG-1, bản chế tạo thật

> Lập 17/12/2026. Trả lời đúng câu hỏi: "Làm sao lấy bóng và đưa bóng lên, trong khi các bậc thang cao hơn?"
> Nhãn số: **Luật / Sân V3 / Đề xuất / Tính toán / Giả định / Chưa có số chính thức**. Chưa chế tạo, chưa đo thử; không số quảng cáo nào được dùng làm bằng chứng.

![Mặt cắt Rãnh 3](mat-cat-ranh-3.svg)
![Mặt bằng](mat-bang-cum-bong.svg)

## 0. Kết luận chốt

**Bậc thang không cao hơn robot. Đỉnh cắm cờ mới cao, mặt rãnh bóng thấp.**

| Mặt | Cao độ từ sàn | Nguồn |
|---|---:|---|
| Rãnh 1 (mặt tầng 1) | 15 mm | Sân V3: tầng 1 dày 15 |
| Rãnh 2 | 15+45 = **60 mm** | Tính toán từ tầng V3, giả định chồng khít |
| Rãnh 3 | 60+55 = **115 mm** | Tính toán như trên |
| Đỉnh núi, lỗ cờ | 115+80 = **195 mm** | Ước tính, phải đo núi lắp xong |
| Đáy khay bóng HG-1 | **152–170 mm** | Đề xuất |
| Miệng máng nấc Rãnh 3 | **140 mm** | Đề xuất: trên mặt R3 đúng 25 mm |
| Robot tối đa | 850 mm | Luật |

Mô phỏng vẽ bậc cao hơn tỉ lệ thật nên nhìn như không với tới. Ngoài thật, **không cần tháp nâng, không leo núi**: chỉ cần khay đã ở sẵn trên 115 mm, rồi đưa một máng ngắn qua chân núi và thả bóng sát mặt rãnh.

### Phương án chính đã chốt

> **Con lăn hớt ở mũi + băng gạt nghiêng 46° chạy cùng một động cơ M3 + khay cao cố định + máng xả quay theo nấc bằng S1 + cửa định lượng S3.**

Thay đổi so với bản tiêu chí trước, có chủ ý: S1 **không nghiêng cả khay đầy bóng nữa**, S1 chỉ quay máng nhẹ. Khay cố định cao nên servo gần như không chịu tải bóng, bóng không dồn, xe không đổi trọng tâm khi xả. Đây là sửa đổi làm cơ cấu chế tạo được thật.

Đường đi của một quả bóng: sàn → con lăn Ø56 gạt vào → cánh gạt trên băng đưa lên sau, cao 170 → rơi vào cuối khay → lăn theo đáy khay nghiêng nhẹ về phễu trước → cửa S3 giữ lại → mở cửa, bóng lăn theo máng S1 ra ngoài mũi → rơi 15–25 mm xuống đúng rãnh.

Cụm bóng dùng đúng **M3 + S1 + S3**. Toàn xe vẫn 4 DC (M1 M2 bánh, M3 bóng, M4 tời) + 5 servo (S1 máng, S2 kẹp cờ, S3 cửa, S4 tay cờ, S5 móc).

## 1. So sánh 5 phương án

Chấm 1–5, 5 là tốt nhất cho trường học chế tạo thật.

| Phương án | Tốc độ lấy | Tới R3 | Ít kẹt | Động cơ | Dễ làm | Vật liệu VN | Ít rủi ro thi | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **(a+) Con lăn + băng gạt ngắn cùng M3 + khay cao + máng quay** | 5 | 5 | 4 | 5 (1 DC+2 servo nhẹ) | 4 | 5 | 4 | **32** |
| (a) Con lăn + dốc trơn 35° + khay nghiêng cả khay | 4 | 4 | 3 | 4 | 5 | 5 | 3 | 28 |
| (b) Băng tải nghiêng dài 35° kiểu Mẫu A + tay gắp | 3 | 4 | 3 | 2 | 3 | 4 | 3 | 22 |
| (c) Gàu hớt nâng 4 thanh bằng servo | 2 | 5 | 4 | 4 | 3 | 5 | 4 | 27 |
| (d) Vít tải Ø50/ống Ø56 kiểu Mẫu B | 2 | 5 | 1 | 3 | 1 | 2 | 1 | 15 |
| (e) Khay nâng song song thanh trượt | 3 | 5 | 3 | 2 | 2 | 3 | 2 | 20 |

Lý do từng loại:
- **(a) dốc trơn:** bóng bàn rất nhẹ, con lăn phải ép bóng trượt lên dốc 35° dài; bóng móp, bụi, hai quả chen nhau là đứng. Nghiêng cả khay làm servo chịu tải và bóng dồn một góc.
- **(b):** băng 35° muốn nâng 145 mm cần chiều ngang 145/tan35° ≈ 207 mm (Tính toán), gần hết chiều dài xe 265, chưa kể khay. Tay gắp từng quả chậm khi sân có 300 bóng (Sân V3).
- **(c) gàu hớt — phương án dự phòng:** chắc chắn nhất về hình học, mỗi lần 3–5 bóng, nhưng chu kỳ hớt–nâng–đổ chậm và người lái bấm nhiều nhịp.
- **(d) vít tải:** bóng Ø40 trong ống Ø56 (web đội, Mẫu B), khe chỉ 8 mm mỗi phía; bóng móp nhẹ là kẹt cứng giữa trận, in vít dài khó và khó sửa.
- **(e) thanh trượt:** cần ray thẳng, dây kéo, chống kẹt chéo; ăn động cơ của tời hoặc servo mạnh, trong khi rãnh cao nhất chỉ 115 mm — nâng cả khay là thừa.

**Dự phòng chính thức:** nếu băng gạt thử không đạt mục 8, giữ nguyên khay cao + máng S1 + cửa S3, chỉ thay băng bằng **gàu hớt 4 thanh do M3 quay tay quay** (không thêm động cơ). Không đổi cả robot.

## 2. Hình học chứng minh — đứng ngoài vẫn tới cả 3 rãnh

### 2.1. Núi thu vào bao nhiêu

Sân V3: tầng rộng 415 / 304 / 246 / 149 mm. Giả định các tầng đồng tâm (phải đo thật):

| Tầng | Mép tầng cách mép chân núi | Bề rộng mặt lộ ra | Tâm đích cách chân núi |
|---|---:|---:|---:|
| R1 | 0 | 55,5 mm | 28 mm |
| R2 | 55,5 | **29,0 mm** | 70 mm |
| R3 | 84,5 | 48,5 mm | 109 mm |
| Đỉnh | 133 | — | tâm lỗ ≈208 mm |

> **Cảnh báo thật, không giấu:** mặt lộ ra của R2 chỉ 29 mm, nhỏ hơn bóng Ø40. Bóng không thể nằm phẳng hoàn toàn trên một mặt phẳng 29 mm; nó phải nằm trong **rãnh/lõm** của tầng hoặc tựa vào thành tầng trên. Nguồn đang giữ chưa có mặt cắt rãnh. Vì vậy thiết kế thả bóng **sát mặt, tốc độ thấp, từng quả** và việc đo hình dạng rãnh là việc số 1 ở mục 9. Nếu rãnh là mặt phẳng không gờ, phải hỏi BTC cách tính bóng R2 trước khi tập chiến thuật.

### 2.2. Máng quay một trục, 4 nấc

Đề xuất: trục máng S1 cách mũi xe 20 mm về sau, cao **z=162**, máng dài **170 mm**. Người lái đổi khoảng cách dừng xe theo từng rãnh — đây là mẹo làm một máng cố định tới được ba đích khác nhau mà không cần thò thụt.

| Nấc | Góc máng xuống | Miệng máng z | Vươn ngoài mũi | Tổng dài xe+vươn | Khe mũi–chân núi để miệng đúng tâm đích | Bóng rơi |
|---|---:|---:|---:|---:|---:|---:|
| R3 | 7° | 140 | 149 | **414 ≤500** | **40 mm** | 25 mm xuống mặt 115 |
| R2 | 29° | 80 | 129 | 394 | **59 mm** | 20 mm xuống mặt 60 |
| R1 | 47° | 38 | 96 | 361 | **68 mm** | 23 mm xuống mặt 15 |
| Chữa Cháy | 39° | 55 | 112 | 377 | lái vào giữa ô 600×600 | 55 mm, xả từ từ |

Tính toán: miệng z = 162 − 170·sin(góc); vươn = 170·cos(góc) − 20. Kiểm va chạm: ở nấc R2 miệng nằm cách chân núi 70 mm, **trước** mép tầng 3 ở 84,5 mm, nên máng không đâm tầng cao hơn. Ở R3 miệng z140 cao hơn mặt R3 115 nhưng thấp hơn đỉnh 195 và dừng ở 109 mm, trước mép đỉnh 133 mm. Bánh luôn cách chân núi 40–68 mm: **không leo núi, không P12**.

Dung sai phải chịu được: sân lắp ±25 mm (Sân V3, R07) và cao độ núi chưa đo. Vì vậy nấc S1 là **số trong chương trình, chỉnh được ±15°**, trục máng có 3 lỗ cao độ 150/162/175, và khe dừng xe tập theo vạch ngắm chứ không theo một con số cứng. Nếu núi thật cao hơn ước tính 30 mm, R3 thành 145: nâng trục máng lên lỗ 175 và giảm góc nấc R3, vẫn tới được mà không cắt lại khung.

### 2.3. Cao độ toàn cụm, tính từ sàn

```text
220  mép trên thành khay sau
205  mép trên thành khay trước
195  đỉnh núi (ước tính)          170  trục băng trên / đáy khay sau
162  trục máng S1                 152  đáy khay trước
140  miệng máng nấc R3            115  mặt Rãnh 3
 80  miệng máng nấc R2             60  mặt Rãnh 2
 38  miệng máng nấc R1             32  trục con lăn Ø56
 15  mặt Rãnh 1                     0  sàn
```

## 3. Kích thước chế tạo từng chi tiết (mm, đề xuất trừ khi ghi khác)

| Chi tiết | Kích thước | Dung sai / lỗ chỉnh |
|---|---|---|
| Con lăn hớt | Rộng 240, Ø56 gồm cánh gạt mềm; lõi ống Ø32, 6 cánh silicone/cao su cao 12, trục thép Ø5 hoặc trục lục giác của kit, 2 vòng bi 625/635 ở hai má | Trục có rãnh chỉnh cao độ z 26–40; khe bóng qua 43–48 |
| Mép hớt | Tấm mica/PET 0,5–1 dày, rộng 230, mép trước cách sàn 2–4, bo tròn | Thay được bằng 4 vít, coi là đồ mòn |
| Băng gạt | Rộng 200, trục dưới z25, trục trên z170, ngang 140, góc 46°, dài tâm–tâm ≈202; cánh gạt ngang cao 18, cách nhau 50–60, nghiêng nhẹ về phía nâng | Tăng đai bằng rãnh trục trên ±10; cánh bắt vít/dây rút, thay từng cánh |
| Truyền M3 | M3 kéo trục băng trên; dây curoa tròn hoặc đai răng ngắn nối trục băng dưới với con lăn, tỉ số 1:1 tới 1:1,3 | Có con lăn căng đai hoặc rãnh trượt động cơ |
| Thành đường bóng | 2 má mica 3 mm hai bên băng, khe trong 205, cao hơn mặt băng 55 | Lỗ bắt dài, không để bóng Ø40 chui khe bên |
| Khay | Trong lòng 240 rộng × 205 dài, thành cao 50–55, đáy sau z170 trước z152 (dốc ≈5° về trước), mica trong 2–3 mm | Góc trong bo, không góc chết; tháo bằng 4 vít |
| Dung tích | Một lớp lý thuyết 6×5, vận hành **8–12 bóng** | Quá 12 bóng che phễu và xả không đều |
| Phễu | Thu 240 → cửa 100 trong 45 mm dài, hai vách nghiêng 40–50° | Vách chỉnh được; cửa 100 = 2 bóng + dư 20, không làm cửa 45 một bóng vì dễ bắc cầu |
| Cửa S3 | Tấm 104 × 55 quay trục trên, mở hé 18–22 mm cho từng ít, mở hết ≥48 mm | Cữ cơ khí 2 đầu; lò xo nhẹ kéo đóng khi mất nguồn |
| Máng S1 | Dài 170, trong lòng rộng 100, thành cao 28, đáy mica 2 mm lót nỉ mỏng, 2 gờ giảm tốc thấp 3 mm ở 1/3 cuối | 3 lỗ trục z150/162/175; khi thu, máng dựng gần đứng trong khung 265 |
| Khâu S1 | Tay servo 25–30, thanh nối có đầu bi hoặc dây kéo hai chiều tới tay máng 35; không nối cứng trục servo chịu uốn | Chỉnh nấc bằng chương trình, cữ cứng chống quá hành trình |
| Cữ dừng núi | 2 đệm mềm ở mũi, vạch ngắm giữa xe; **không** dùng cữ chạm núi làm cách dừng chính vì khe cần 40–68 | Tập dừng theo vạch sàn/điểm ngắm |

Tư thế xuất phát: máng thu dựng, cửa đóng, mọi chi tiết trong 275×265, cao cụm bóng ≤230. Tay cờ và tay móc vẫn là phần cao của xe như bản tiêu chí chính.

## 4. Lực và mô-men

- Bóng bàn: **Giả định** 2,7 g/quả theo bóng bàn thường — phải cân 10 quả bóng thi thật. 12 quả ≈32 g (Tính toán). Bóng gần như không phải tải; **ma sát, kẹt và quán tính cơ cấu mới là tải**.
- Máng: giả định nặng 120 g, trọng tâm cách trục 85 mm, cộng bóng trên máng ≈11 g ở 140 mm → mô-men tĩnh ≈0,12×8,5 + 0,011×14 ≈ **1,2 kg·cm** (Tính toán). Chọn servo S1 có mô-men làm việc đo thử được ít nhất 3 lần số này tại điện áp thi; không tin số quảng cáo. Đây là lý do khay cố định thắng khay nghiêng: servo không nâng khay.
- Con lăn Ø56: ở 150/200/300 vòng/phút, tốc độ mặt ≈0,44/0,59/0,88 m/s (Tính toán). Bắt đầu thử quanh 0,4–0,6 m/s; nhanh hơn thường đá bóng bàn nảy ra thay vì hút. Số vòng thật của động cơ TT trong kit **phải đo** bằng đếm vòng/quay video chậm, cả không tải và khi hút bóng.
- Băng gạt: tải bóng không đáng kể, tải chính là căng đai và ma sát trục. Tiêu chí thật: M3 chạy băng + con lăn 3 phút liên tục, không nóng bất thường, mạch không khởi động lại, tốc độ không tụt rõ khi pin cuối trận.
- Cửa S3: chỉ thắng ma sát bóng tựa cửa và lò xo đóng; servo nhỏ đủ, nhưng phải thử khi khay đầy và xe nghiêng theo thảm.

## 5. Vật liệu, cách làm ở trường, danh sách mua

Ưu tiên cắt phẳng và mua sẵn ở Việt Nam; in 3D chỉ cho chi tiết nhỏ.

| Món | Số lượng | Cách làm / ghi chú |
|---|---:|---|
| Mica trong 2–3 mm | 1 tấm 600×600 | Khay, máng, má băng, phễu; cắt cưa lọng/laser nếu trường có, bo cạnh |
| Nhôm định hình hoặc thanh nhôm L 15×15 | 2 m | Khung đỡ khay, trục, cột; khoan lỗ chỉnh |
| Ống PVC/nhựa Ø32 + tấm silicone/cao su 2 mm | 0,5 m + 1 tấm nhỏ | Lõi con lăn và cánh gạt |
| Đai băng: vải bạt/đai PU/đai cao su rộng 180–200, hoặc 3 đai tròn + thanh gạt ngang | 1 bộ + 1 dự phòng | Bản trường học chắc hơn: **2 đai tròn hai bên + thanh gạt mica ngang** — dễ sửa hơn băng liền |
| Trục Ø5, vòng bi 625, puly đai tròn | 4 trục, 8 vòng bi, 8 puly | In 3D puly được; vòng bi mua sẵn |
| Động cơ TT M3, servo S1 lực vừa, servo S3 nhỏ | 1+1+1, dự phòng mỗi loại 1 | Theo kit ThingBot trước, chỉ mua khi kit thiếu |
| Nỉ mỏng, đệm mút, lò xo nhẹ, dây rút, vít M3/M4, đai ốc khóa | 1 bộ | Giảm nảy bóng, cữ, khóa rung |
| Bóng bàn Ø40 cam/xanh tập | ≥60 | Cân và đo đường kính thật; bóng tập khác bóng thi thì ghi rõ |
| Gỗ/mica làm dưỡng núi | 1 bộ | 4 tầng đúng V3 để thử, xem mục 8 |

Dụng cụ: khoan, cưa lọng, dũa, thước cặp, cân bếp, mỏ hàn, súng keo chỉ cho cố định tạm. In 3D nếu có: puly, gối trục, đầu khâu, cánh gạt mẫu. Không có in 3D vẫn làm được toàn bộ bằng mica + nhôm + ống.

## 6. Bản vẽ

- `mat-cat-ranh-3.svg` — mặt cắt đúng tỉ lệ ở nấc R3: khe mũi–núi 40, miệng máng z140 trên mặt R3 115, tổng vươn 414.
- `mat-bang-cum-bong.svg` — mặt bằng: con lăn 240, băng 200, khay 240×205, phễu/cửa/máng 100.

Hai hình đã mở kiểm trực tiếp; số trên hình khớp mục 2–3. Tay móc/tay cờ cố ý không vẽ trong mặt cắt cụm bóng.

## 7. Lắp ráp và điều khiển

Thứ tự lắp, kiểm sau mỗi bước mới làm bước sau:
1. Dựng hai má băng và trục trên bàn phẳng, quay tay thấy băng không cọ. 2. Gắn con lăn + đai nối M3, chỉnh khe 43–48. 3. Thử hút bóng trên bàn trước khi gắn lên xe. 4. Gắn khung khay cao, kiểm bóng từ băng rơi vào khay không nảy ra (thêm tấm chắn sau nếu cần). 5. Phễu + cửa S3. 6. Máng S1 + cữ, đo miệng máng 4 nấc bằng thước. 7. Gắn lên xe, đi dây ngoài đường bóng. 8. Cân xe, kiểm trọng tâm khi khay đầy.

Điều khiển PS2, giữ bảng phím bản chính:
- Giữ **R1**: M3 hút; **R2**: đảo chiều 0,3–0,5 giây nhả kẹt. Nhả phím là dừng.
- **D-pad ↑/↓**: chuyển nấc máng Chạy → R1 → R2 → R3 → Chữa Cháy, servo đi chậm có giới hạn tốc độ, không giật.
- **○ giữ ngắn**: cửa mở hé; **○ giữ lâu**: mở hết. Nhả là đóng.
- Một phím **thu gọn**: đóng cửa trước, rồi thu máng. Không thu máng khi cửa đang mở.
- Ghi 4 góc nấc là hằng số đầu chương trình để sửa tại sân trong 1 phút.

Cách lái một lượt xanh: hút một màu → đóng cửa, máng R3, dừng khe khoảng 40, mở hé cho 2–4 bóng → lùi nhẹ tới khe 59, nấc R2, thả từng quả → khe 68, nấc R1 → thu máng. Thứ tự R3 trước vì khó nhất và bóng rơi hụt còn cơ hội nằm tầng dưới.

## 8. Thử nghiệm chế tạo thật

Làm **dưỡng núi tạm** 4 tầng đúng số V3 (415×15, 304×45, 246×55, 149×80, lỗ Ø45), ghi rõ đây là dưỡng theo ước tính, không phải núi thi.

| Bài thử | Cách đếm | Đạt (đề xuất) |
|---|---|---|
| Hút bóng rời | 10 bóng rải, lái một lượt | ≥8 vào khay, 0 kẹt dưới gầm |
| Hút đống bóng | Đống 15 bóng, 3 lần | ≥8 bóng/lượt, không đứng băng |
| R3 | 10 lần xả, mỗi lần 3 bóng | ≥7 lần có ≥1 bóng ở lại R3 |
| R2 | 10 lần, từng quả | Ghi số ở lại / lăn xuống / nảy ra; chưa đặt chuẩn cứng tới khi biết hình rãnh thật |
| R1 | 10 lần | ≥8 lần có bóng ở lại |
| Chữa Cháy | Xả 10 bóng vào ô 600×600, 5 lần | ≥8/10 ở trong ô mỗi lần |
| Bền | 3 phút chạy + hút + xả liên tục, pin thi | Không kẹt cứng, không sập nguồn, đai không tuột |
| Sai màu | Vùng lẫn màu, người lái thật | 0 lần xả khay có bóng sai lên đích |

Sửa lỗi thường gặp:
- Bóng không lên băng: hạ tốc độ M3 trước, rồi tăng cánh gạt, giảm khe, hạ trục con lăn. Đừng tăng tốc đầu tiên.
- Bóng nảy ngược ở mũi: con lăn quá nhanh hoặc cánh quá cứng; mềm cánh, thêm tấm chắn trên con lăn.
- Bóng bắc cầu ở phễu: cửa đang quá hẹp hoặc vách phễu quá dốc; giữ cửa 100, bo góc, rung nhẹ bằng nhịp M3 ngắn nếu luật/điều khiển cho phép.
- Bóng lăn xuống tầng dưới: miệng máng quá cao hoặc bóng ra quá nhanh; hạ nấc, lót nỉ, mở cửa hé hơn, thả từng quả.
- Servo S1 rung/yếu: cân máng, giảm khối lượng máng, kiểm khâu không kẹt; không thay servo lớn trước khi bỏ ma sát.
- Đai tuột: tăng căng vừa phải, gờ puly, căn hai trục song song.

## 9. Rủi ro và việc phải đo thật trước khi chốt cắt cuối

1. **Mặt cắt rãnh núi thật**: rãnh lõm hay mặt phẳng, có gờ không, R2 rộng thật bao nhiêu. Đây là rủi ro số 1.
2. Cao độ 4 mặt núi lắp xong và độ đồng tâm các tầng.
3. Bóng thi thật: đường kính, khối lượng, độ nảy trên thảm EVA.
4. Động cơ TT và servo trong kit: tốc độ, mô-men đo thử, điện áp khi pin cuối trận.
5. Cách trọng tài tính bóng nằm vắt hai tầng và bóng tựa thành tầng.
6. Nghĩa chính xác mở rộng 500 mm; thiết kế này an toàn cả theo cách hiểu chặt (tối đa 414 ở cụm bóng).
7. Thảm EVA thật: bóng lăn, bánh bám, mép thảm.

Chưa đo được các việc trên thì làm bản đầu tiên bằng lỗ chỉnh và mica rẻ, **không cắt bản cuối, không hàn cố định nấc máng**.
