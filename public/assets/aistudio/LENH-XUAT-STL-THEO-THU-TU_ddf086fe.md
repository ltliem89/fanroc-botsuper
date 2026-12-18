# ThingBot HG-1 — Lệnh xuất các bộ phận thành .stl theo thứ tự in và lắp

> 18/12/2026. Dùng **sau khi** kiểm tra 118 mục trong `LENH-KIEM-TRA-THONG-SO-TRUOC-KHI-IN.md`. Bản hiện hành: in 3D PLA, bàn 300–400 mm, thành 1,5/2/3 mm, gầm nguyên khối G01, má sườn G02/G03, hộp mạch E01/E02, pin E03. Mã P13–P36 giữ từ bản phân khối; P01/P02/P03/P04/P06 đã gộp vào G01–G03, P07/P08 thay bằng E01–E03, khay P19 nay nguyên khối, lốp P12 và đệm P33/P34 **không in PLA** (cao su/EVA). Chưa CAD chi tiết, chưa in thử.

## Cách dùng

Sao chép từ `===== BẮT ĐẦU LỆNH =====` tới `===== HẾT LỆNH =====` dán vào Google AI Studio **ThingBot HG-1 Thực Chiến**, hoặc đưa nguyên khối lệnh cho người dựng CAD. Thứ tự dưới đây là thứ tự **in và lắp thật**: coupon → nguyên mẫu bóng → khung → chạy → cơ cấu → cờ → leo → điện → dự phòng. Không in gầm đầu tiên.

---

===== BẮT ĐẦU LỆNH =====

# LỆNH: XUẤT TỪNG BỘ PHẬN THINGBOT HG-1 THÀNH FILE .STL THEO ĐÚNG THỨ TỰ

Kiểm tra 118 mục đã xong. Bây giờ xuất file in theo bảng dưới đây, đúng số thứ tự, đúng tên file, mỗi bộ phận một file `.stl`.

## Luật xuất bắt buộc

1. **Chỉ xuất chi tiết đã `ĐẠT`** trong bảng kiểm tra 118 mục. Chi tiết `CHƯA ĐẠT` hoặc `THIẾU SỐ` đưa vào danh sách **GIỮ LẠI — CHƯA XUẤT** kèm mã dòng kiểm tra và lý do. Không xuất lén, không tự bịa hình cho đủ bộ, không mượn hình trang trí thay chi tiết thiếu.
2. **Giới hạn phải nói thẳng:** mô phỏng AI Studio có thể chỉ có hình 3D hiển thị, không có mô hình khối đặc CAD đúng kích thước, thành, hốc, lỗ vít và dung sai. Nếu không có khối đặc thật cho một chi tiết thì ghi **`KHÔNG XUẤT ĐƯỢC STL CAD`** cho chi tiết đó và giao bảng thông số đầy đủ của nó (bao ngoài, tọa độ, thành, hốc, lỗ, dung sai, hướng in) cho bước dựng CAD. **Tuyệt đối không xuất STL hình trang trí, khối hộp gần giống, hay hình render sai kích thước để gửi in.** Thà thiếu file còn hơn in sai cả mẻ.
3. Không đổi số chuẩn, không gộp nhiều chi tiết khác thông số in vào một file. Ngoại lệ duy nhất: **bộ chi tiết nhỏ cùng thông số in** ghi rõ chữ `bo` trong tên (chêm, vách ngăn, kẹp dây) được nằm chung một file, mọi thân chạm Z=0.
4. Trái/phải **không đối xứng thật thì file riêng** (má băng, má sườn, cassette TT, má đỡ S1, má tời). Không dặn người in tự lật gương trong slicer, vì rãnh căng, hốc servo, chữ đánh dấu và khe dây sẽ sai phía. Chi tiết dùng chung hai bên ghi `x2` và nói rõ dùng chung.
5. Khắc chìm mã chi tiết và L/R (nếu có) ở mặt không chạm bóng, không chạm mặt ghép, sâu 0,4 mm, chữ cao ≥5 mm.

## Chuẩn kỹ thuật mọi file .stl

- **Đơn vị mm, tỉ lệ 1:1**, STL nhị phân, lưới đủ mịn cho lỗ Ø3,4 và răng GT2 (sai số lưới ≤0,05 mm), không giảm lưới làm méo lỗ/hốc.
- **Hướng in sẵn trên bàn, mặt đáy Z=0**, đúng hướng ghi trong bảng; lớp in không vuông góc lực kéo chính; tay/giá chịu lực không gãy theo lớp.
- **Kín khối (watertight)**: không mặt đảo, không mặt hở, không khối tự xuyên, không thành 0, không thân lơ lửng. Báo kết quả kiểm kín khối từng file.
- **Không vẽ support sẵn trong file**, nhất là trong hốc động cơ/servo/vòng bi/ngàm trượt. Vát 45° để gần như không support; chỗ buộc support cây nhỏ (đầu kẹp, gốc S5) ghi rõ trong danh sách in, support do slicer tạo.
- **Dung sai bù đúng một lần:** khe hở khớp/hốc (+0,30–0,35/bên hốc động cơ, +0,30–0,40 ngàm trượt, +0,20 mặt ghép, lỗ chốt 5,3, hốc bi 16,2–16,3, M3 lọt 3,4) **đã nằm trong mô hình CAD**. Co ngót PLA bù **một lần trong slicer** theo thanh chuẩn 200 mm đã đo. Ghi rõ trong danh sách in file nào đã bù gì — **không bù hai lần**, không nới hốc thêm trong slicer.
- Thành PLA: **1,5 mm = 4 wall · 2,0 = 5 wall · 3,0 = 7 wall**, đầu phun 0,4. Layer 0,20 (giàn lớn 0,24 nếu máy ổn), trần/sàn 5 lớp, infill gyroid theo bảng. Brim 8–10 mm khối lớn, tai chuột Ø20 ở góc nhọn; chi tiết nhỏ brim 3–5 hoặc không brim theo mặt bám.
- Mọi file vừa **bàn 300 mm kể brim** hoặc ghi rõ cần 350/400. G01 gầm 291×281 kể brim 8 là mẻ sát bàn 300 nhất.
- Màu PLA: không bắt buộc. Nếu đội muốn phân biệt, đề xuất khung một màu, cơ cấu bóng màu thứ hai, chi tiết hy sinh/dự phòng màu nổi — ghi màu vào danh sách in, không đổi hình theo màu.

## Tên file

`SốThứTự_Mã_tên-không-dấu_xSốLượng.stl` — ví dụ `24_G01_gam-nguyen-khoi_x1.stl`. Số lượng trong tên là số in cho **một xe**, chưa kể dự phòng đợt 8. Không dấu tiếng Việt, không khoảng trắng, không đổi số thứ tự khi một chi tiết bị giữ lại (để trống số đó và ghi trong danh sách giữ lại).

## Bảng xuất theo thứ tự

Bao ngoài dưới đây là bao thiết kế hiện hành để đối chiếu; **bao thật của file STL phải đo lại sau xuất và ghi vào danh sách in**. Chỗ ghi `CAD điền` là chưa có bao chốt — không bịa, lấy từ mô hình đạt chuẩn.

### Đợt 0 — Test coupon (in đầu tiên, lắp linh kiện thật)

| File | Bao X×Y×Z | Thành / infill | Hướng in | Ghi chú |
|---|---|---|---|---|
| `01_C00_thanh-chuan-pla-200_x1.stl` | 200×8×3 | đặc | Nằm | Đo co ngót X/Y, bù tỉ lệ slicer trước gầm/má |
| `02_C01_hoc-mg996r_x1.stl` | hốc 41,4×20,7, sâu ≥28,5, rãnh vít 3,4×5,2 tâm 48,8×10,0 | 2,0 / 20% | Nằm | Lắp chiếc 996R đen thật |
| `03_C02_hoc-servo-9g_x1.stl` | hốc 23,7×13,5 + gờ 0,4, rãnh 2,4×4,0 tâm 27,5 | 2,0 / 20% | Nằm | Thử cả S2 và S3, giữ sừng kèm chiếc |
| `04_C03_noi-tt-vang_x1.stl` | lòng dày 19,5, cao chừa 23,5, ôm hộp ≥30 | 3,0 / 30% | Mặt tỳ xuống | Chỉ chốt khi biết loại TT thật |
| `05_C04_thang-lo-truc-D_x1.stl` | lỗ double-D quanh Ø5,6 / phẳng 3,8, bước 0,1 | 2,0 / 30% | Nằm | Chọn lỗ khít nhất với trục thật |
| `06_C05_bo-ngam-truot-snap_x1.stl` | khe 0,2/0,3/0,4; snap lưỡi ≥15 dày 1,5 | 1,5–2,0 / 15% | Nằm | Chốt khe hộp mạch/pin và nắp |
| `07_C06_bo-ren-nhiet-bi-pet-chot_x1.stl` | boss ren M3 Ø≥9, hốc bi 16,2–16,3, rãnh PET, lỗ chốt 5,3, thang lỗ M2/M3 | 2,0–3,0 / 30% | Nằm | Lắp ren nhiệt, bi 625, PET thật |

### Đợt 1 — Nguyên mẫu bóng (đếm kẹt trước khi in cả xe)

| File | Bao | Thành / infill | Hướng in | Ghi chú |
|---|---|---|---|---|
| `08_P15_loi-con-lan_x1.stl` | dài 240, Ø34 | 2,0 / 12% | Đứng nếu Z máy ≥250; không đủ Z thì 2 nửa ngàm, ghi rõ và đổi x2 | Lớp mềm silicone/mút ngoài Ø60 không in; trục thép Ø5 |
| `09_P15H_hub-con-lan_x2.stl` | CAD điền | 3,0 / 35% | Nằm | Dùng chung hai đầu, vít hãm vào mặt vát trục |
| `10_P13L_ma-bang-trai_x1.stl` | 212×62×18 | 2,0, đầu trục 3,0 / 18% | Nằm | File riêng; rãnh căng trục trên ±11, hốc bi 625 |
| `11_P13R_ma-bang-phai_x1.stl` | 212×62×18 | như trái | Nằm | Không lật gương từ file trái |
| `12_P14_kep-canh-gt2_x16.stl` | 16×14×10 | 2,0 / 40% | Nằm, in cả khay | 8 cánh; cánh PET/silicone không in |
| `13_P18_suon-mui-ngon-xa_x1.stl` | 200×70×45 | 2,0 / 15% | Nằm, support ít | Mui hai đoạn, cách quỹ đạo bóng ≥8; PET lót |
| `14_P19_khung-khay-nguyen-khoi_x1.stl` | 234×206×68, brim → 250×222 | 2,0, vành 3,0 / 15% | Vành đáy xuống | Lòng 230, dốc 7,2°, góc R≥25; PET liền tấm, không lỗ đường bóng |
| `15_P20_mui-chia-dong_x1.stl` | 70×45×45 | 2,0 / 20% | Đứng | Tháo được; kênh <36 hoặc ≥46 |
| `16_P21_khung-mang-180_x1.stl` | 180×104×60 | 2,0, tai trục 3,0 / 15% | Đáy xuống | Lòng 96, thành 32, túi 48; PET lót, nắp PET trần 46–50 |
| `17_P22_cong-cua-s3_x1.stl` | trong bao 104×30×65 | 2,0 / 20% | Nằm | Gồm giá servo 9g S3 và giá váy 13 |
| `18_P22D_tam-cua-s3_x1.stl` | tấm 92×50, trục 52 trên đáy máng | 2,0 / 20% | Nằm | Lật xuôi 90°, khe mở 50–55; lược silicone 8 không in |
| `19_P16_gia-m3-truc-phu_x1.stl` | 90×80×45 | 3,0 / 30% | Mặt tỳ xuống | Trục phụ Y72 Z128, rãnh căng ±6 |
| `20_P17A_puly-dai-tron-truc-phu_x1.stl` | bộ B, CAD điền Ø chốt | 3,0 / 50% | Nằm | Đai tròn PU Ø3 chéo tới con lăn |
| `21_P17B_puly-dai-tron-con-lan_x1.stl` | quanh Ø20, CAD điền | 3,0 / 50% | Nằm | Vít hãm mặt vát trục |
| `22_P17C_puly-dai-tron-bang_x1.stl` | quanh Ø22, CAD điền | 3,0 / 50% | Nằm | Bộ A dự phòng ở đợt 8 nếu cần đổi tỉ số |
| `23_P17D_puly-gt2-32t-bang_x2.stl` | GT2 32T, CAD điền | 3,0 / 50% | Nằm | Nếu mua puly GT2 kim loại thì chuyển sang danh sách không in, ghi rõ |

### Đợt 2 — Khung chính

| File | Bao | Thành / infill | Hướng in | Ghi chú |
|---|---|---|---|---|
| `24_G01_gam-nguyen-khoi_x1.stl` | 275×265×~42, brim 8 → 291×281 | 2,0 giàn, vành/boss 3,0 / 12–18%, boss 30–40% | Nằm, brim 8–10 + tai chuột | Gồm thanh gầm trước/giữa Y175, boss caster, ray hộp mạch và ray pin. Ống nhôm Ø10 xỏ sau khi in, không in. Chưa có thanh chuẩn 200 đã đo thì giữ lại |
| `25_G02_ma-suon-trai_x1.stl` | 265×178×22, brim → 281×194 | 2,0, vành/boss 3,0 / 15–18% | Nằm mặt ngoài xuống | File riêng; phần dưới không lỗ thoát bóng hông |
| `26_G03_ma-suon-phai_x1.stl` | 265×178×22 | như trái | Nằm | Không lật gương |
| `27_P05_thanh-sau-thao-nhanh_x1.stl` | 269×34×60 | 2,0, tay xách 3,0 / 20% | Đứng/nằm theo CAD đạt, support ít | Cửa rút hộp mạch/pin, mở không dụng cụ |

Đệm mũi, góc và ốp hông hy sinh bằng **EVA/cao su cắt dán**, không xuất STL PLA. Thanh gầm/thanh xà giữa đã nằm trong G01; ống nhôm Ø10 mua ngoài.

### Đợt 3 — Chạy

| File | Bao | Thành / infill | Hướng in | Ghi chú |
|---|---|---|---|---|
| `28_P09L_cassette-tt-trai_x1.stl` | 95×70×45 | 3,0 / 35% | Mặt tỳ xuống | Hốc hở gió, đai kẹp M3; TT thật chưa đo là giữ lại |
| `29_P09R_cassette-tt-phai_x1.stl` | 95×70×45 | 3,0 / 35% | Mặt tỳ xuống | File riêng |
| `30_P11_loi-banh_x2.stl` | rộng 20; **bánh hoàn chỉnh Ø65**, Ø lõi theo dày lốp cao su CAD chốt | 3,0 / 30% | Nằm | Dùng chung hai bên; moay-ơ double-D theo coupon 05, vít hãm mặt phẳng. Lốp cao su không in; bánh mua sẵn rộng 26–27 không dùng |
| `31_P10_gia-caster_x4.stl` | 45×45×30 | 3,0 / 35% | Nằm | Caster bi Ø28 mua ngoài; khe hốc <12 hoặc kín phía trước |
| `32_P36A_bo-chem-caster_x1.stl` | chêm 1/2/3 mm | 2,0 / 30% | Nằm | Chỉnh bánh chủ động thấp hơn caster ~2 |

### Đợt 4 — Cơ cấu bóng hoàn chỉnh

| File | Bao | Thành / infill | Hướng in | Ghi chú |
|---|---|---|---|---|
| `33_P23L_ma-do-s1-trai_x1.stl` | 70×75×18 | 3,0 / 35% | Nằm | 3 lỗ Z160/178/196; góc quét MG996R chưa đo thì giữ lại bản cuối |
| `34_P23R_ma-do-s1-phai_x1.stl` | 70×75×18 | 3,0 / 35% | Nằm | File riêng; phía servo có đệm nhôm nếu CAD chốt |
| `35_S1A_puly-gt2-s1-servo_x1.stl` | đai tăng tốc 1,25:1, CAD điền | 3,0 / 50% | Nằm | Mặc định vì máng cần 132,9°; chỉ bỏ nếu đo servo quét ≥145° và chốt 1:1 |
| `36_S1B_puly-gt2-s1-truc-mang_x1.stl` | CAD điền | 3,0 / 50% | Nằm | Trục máng thép Ø5, ổ 625 |
| `37_P36B_bo-chem-khay-duong_x1.stl` | đệm khay, chốt, dưỡng khoan ≤80 | 2,0 / 30% | Nằm | Dưỡng không lắp lên xe phải ghi rõ trong danh sách |

### Đợt 5 — Cờ

| File | Bao | Thành / infill | Hướng in | Ghi chú |
|---|---|---|---|---|
| `38_P24_goc-tay-co-gia-s4_x1.stl` | 80×110×40 | 3,0 / 35% | Mặt tỳ xuống | Cữ cứng ≤498, cắm cờ 494,5/500; tay nhôm 282 không in |
| `39_S4P_bo-puly-gt2-s4-20t-36t_x1.stl` | GT2 20T:36T = 1,8:1 | 3,0 / 50% | Nằm | Nếu mua puly kim loại thì chuyển không in; đai kín 200 mua ngoài |
| `40_P25_dau-kep-co-gia-s2_x1.stl` | 70×55×60 | 2,0, hàm 3,0 / 30% | Đứng, support cây nhỏ | Treo tự do, cữ đu ±12°, servo MG90S |
| `41_P25H_ham-kep-co_x1.stl` | CAD điền | 3,0 / 35% | Nằm | Lò xo đóng ~9,4 N mua ngoài; mất nguồn vẫn kẹp |
| `42_P26_chan-con-co_x1.stl` | côn Ø22→Ø34 dài 42, bao Ø34×70 | 3,0 / 25% | Đứng | Không gờ Ø52; cán nhôm/carbon và lá cờ 150×100 không in |

### Đợt 6 — Leo thang

| File | Bao | Thành / infill | Hướng in | Ghi chú |
|---|---|---|---|---|
| `43_P32_chan-cot-kep-cot_x2.stl` | 60×60×70 | 3,0 / 35% | Đứng | Cột nhôm dưới 15×15 / trên 12×12, chồng ≥120 — không xuất STL cột |
| `44_P30_goc-tay-s5-gia-servo_x1.stl` | 90×100×55 | 3,0 / 30% | Mặt tỳ xuống, support cây nhỏ | Tay hai má X±23; LEO 12°, NHẢ CÓC 2° khóa R3 |
| `45_P31_pheu-dan-moc_x1.stl` | trong bao 90×50×45 | 2,0 / 30% | Nằm | Phễu miệng 50 bắt lệch X±12; má móc nhôm chịu lực không in |
| `46_P31R_con-lan-ranh-moc_x2.stl` | Ø30, rãnh R11 sâu 5, cách nhau 70 | 3,0 / 40% | Nằm | Số hiện hành Ø30, không dùng Ø24 cũ; trục thép xuyên |
| `47_P31L_lay-moc_x1.stl` | CAD điền | 2,0 / 30% | Nằm | Lò xo lẫy mua ngoài |
| `48_P27L_ma-toi-trai-gia-m4_x1.stl` | trong bao 110×90×80 | 3,0 / 35% | Nằm | Có nẹp nhôm; trục tang thép hai bi |
| `49_P27R_ma-toi-phai_x1.stl` | CAD điền | 3,0 / 35% | Nằm | File riêng |
| `50_P27T_tang-toi_x1.stl` | Ø20 rộng 34, rãnh xoắn, gờ Ø36 | 3,0 / 50% | Đứng | Rộng 26 cũ là chưa đạt |
| `51_P28_puly-gt2-96t-toi_x1.stl` | quanh Ø68×14 | 3,0 / 50% | Nằm | GT2 6:1 với 16T; 16T mua hay in phải ghi rõ, nếu in thêm file `51B` không đổi số file khác |
| `52_P28C_coc-toi_x1.stl` | Ø44 / 18 răng | 3,0 / 50% | Nằm | Có lò xo giữ khi mất nguồn |
| `53_P29_xe-puly-can-doi-huong_x1.stl` | 80×60×50 | 3,0 / 35% | Nằm | Ray cần X±40; dây qua khe đuôi 11, không xuyên khay/hộp mạch |
| `54_S5P_bo-puly-gt2-s5-1p8_x1.stl` | đai 1,8:1, CAD điền | 3,0 / 50% | Nằm | Nếu mua kim loại thì chuyển không in |

Ròng rọc động Ø32, puly đổi hướng chịu tải, dây PE/Dyneema, cần/ray/giằng nhôm: mua ngoài trừ khi mô hình đạt chuẩn ghi rõ chi tiết in có trục thép và đã thử tải.

### Đợt 7 — Điện, hộp mạch khuất và pin

| File | Bao | Thành / infill | Hướng in | Ghi chú |
|---|---|---|---|---|
| `55_E01_vo-hop-mach-khuat_x1.stl` | vùng Y198–262, X−92…+92, Z48–108; bao hộp CAD điền | 2,0 / 15% | Đáy xuống | Mạch ThingBot thật chưa đo thì giữ lại bản cuối |
| `56_E02_khay-truot-mach_x1.stl` | dự kiến trong 180×95×55, CAD điền | 2,0 / 15% | Đáy xuống | Lưới rãnh bước 10, rút sau, vòng chùng dây ≥60 |
| `57_E02V_bo-vach-ngan-mach_x1.stl` | vách cắm rời, CAD điền | 1,5–2,0 / 15% | Nằm | Ngăn ThingBot/UBEC/đầu thu PS2/ngăn trống |
| `58_E02N_nap-hop-mach_x1.stl` | CAD điền | 1,5 / 12% | Nằm | Snap chỉ giữ nắp + vít/chốt dự phòng, khe gió |
| `59_E03_hop-pin-truot_x1.stl` | 90×60×32; hốc khay 79×42×22 | 2,0, khóa 3,0 / 20% | Đáy xuống | Thấp Z16–40, tâm X0, trượt Y190–238 rồi khóa vít/chốt |
| `60_E03N_nap-khoa-pin_x1.stl` | CAD điền | 2,0 / 20% | Nằm | Không snap/Velcro một mình; không vít chạm vỏ cell |
| `61_P35_bo-kep-day-mang-day-nap-che_x1.stl` | ≤120 mỗi món | 1,5 / 12% | Nằm | Dây hành lang hông \|X\|>106, không trong đường bóng/cánh về/dây tời |

### Đợt 8 — Dự phòng và hy sinh (không tạo file trùng)

Không nhân bản STL. Trong danh sách in, ghi **in thêm từ file đã xuất**: cửa S3 `18` +1, kẹp cánh `12` +8, mũi chia `15` +1, cassette TT `28/29` mỗi bên +1 nếu đủ thời gian, puly đai tròn bộ A nếu đổi tỉ số, chêm `32/37` +1 bộ, hàm kẹp `41` +1, lẫy móc `47` +1. Đệm EVA/cao su, tấm hớt PET, váy máng, lưỡi PET và đai tròn PU cắt/mua dự phòng riêng.

## Cấu trúc gói giao

```text
HG1-STL-18-12-2026/
  00-test-coupon/          file 01-07
  01-nguyen-mau-bong/       file 08-23
  02-khung-chinh/           file 24-27
  03-chay/                  file 28-32
  04-co-cau-bong/           file 33-37
  05-co/                    file 38-42
  06-leo-thang/             file 43-54
  07-dien-hop-mach-pin/     file 55-61
  08-du-phong/              DANH-SACH-IN-THEM.md, không STL trùng
  DANH-SACH-IN.md
  DANH-SACH-IN.csv
  GIU-LAI-CHUA-XUAT.md
  KHONG-IN-MUA-NGOAI.md
```

`DANH-SACH-IN.md` và `.csv` cùng nội dung, mỗi file một dòng: `số thứ tự | tên file | mã | số lượng 1 xe | in thêm dự phòng | bao STL đo lại X/Y/Z | thành/wall | infill | layer | brim | support | màu PLA | nhựa g từ slicer | thời gian từ slicer | dung sai đã bù trong CAD | co ngót bù slicer | kín khối đạt/chưa | mã kiểm tra 118 mục liên quan`.

## Đồ không in, mua hoặc cắt ngoài

Nhôm cột 15×15/12×12, tay cờ, ray cần, giằng, ống Ø10 thanh gầm, nẹp tời/cột; trục thép Ø5 và Ø3/Ø4, vòng bi 625, collar; đai GT2 băng 216 răng, đai S1/S4/S5/tời, đai tròn PU Ø3; PET 0,8–1,0 đường bóng + PET cánh/tấm hớt/nắp máng; silicone/mút con lăn và lược cửa; cao su lốp bánh, EVA đệm mũi/góc; dây tời PE/Dyneema ~1,45 m một sợi, mua 5 m; ròng rọc động Ø32 và puly chịu tải; lò xo cân bằng S4, lò xo kẹp/cóc/lẫy; vít M2/M3/M4, đai ốc khóa, long đen Ø7–9, ren nhiệt M3, chốt; caster bi Ø28 ×4; 4 TT vàng, 3 MG996R đen, MG90S + servo 9g S3, sừng servo kèm/kim loại; mạch ThingBot, đầu thu PS2, tay cầm PS2, UBEC 6V nếu mạch không hạ áp, công tắc, dây và đầu nối; 2 cell 18650 + khay pin; cán cờ và lá cờ 150×100. Mỗi món ghi số lượng, kích thước mua và chỗ lắp.

## Kiểm tra sau khi xuất, trước khi giao

1. **Mở lại từng STL** trong slicer hoặc trình kiểm lưới: đúng mm, Z=0, hướng in, kín khối, không thân lơ lửng.
2. **Đếm file** từng đợt và toàn gói; đối chiếu số thứ tự 01–61, số nào thiếu phải có dòng trong `GIU-LAI-CHUA-XUAT.md`.
3. **Đo bao X/Y/Z từng file** so với bảng; lệch quá dung sai kiểm tra là chưa đạt, không sửa bằng kéo tỉ lệ tùy tiện.
4. Kiểm trái/phải bằng chữ khắc và hình: má băng, má sườn, cassette, má S1, má tời không trùng nhau.
5. Cắt lát thử: **lỗ vít, hốc servo/TT/bi, ngàm trượt, rãnh PET, răng GT2 không bị bịt**; support không nằm trong hốc; thành 1,5/2/3 không bị slicer nuốt.
6. Lắp ảo toàn bộ STL đúng tọa độ xe: không xuyên nhau, đường bóng không bậc lên, dây tời không xuyên khay, hộp mạch/pin rút được, cắm cờ 494,5/500.
7. Ghi nhựa và thời gian **từ slicer** từng đợt; chưa cắt lát thì ghi `chưa có số slicer`, không bịa.

## Báo cáo cuối bạn phải giao

- Đã xuất **bao nhiêu file STL từng đợt và tổng cộng**, kèm danh sách tên file thật.
- Chi tiết **giữ lại/chưa xuất** và vì sao: chưa đạt, thiếu số, hay không có khối đặc CAD.
- Tổng nhựa và thời gian ước **từ slicer** theo đợt, kể dự phòng; đối chiếu ước thiết kế PLA ~1,02–1,08 kg, ~80–95 giờ máy thường kể hỏng hoặc ~35–50 giờ máy nhanh — số slicer máy thật mới là số cuối.
- Danh sách đồ không in mua ngoài.
- Cổng còn thiếu trước khi in cả xe: đo núi/rãnh 2, xà 650 tâm hay mặt trên, luật 500, chiếc 996R/9g/TT/mạch thật, bóng/thảm, thanh chuẩn PLA, coupon lắp linh kiện thật, nguyên mẫu bóng 10 lượt kẹt cứng 0, tời tải giả và quay tại chỗ trên EVA.
- Kết luận duy nhất một trong ba: `ĐƯỢC IN THỬ COUPON/NGUYÊN MẪU` · `ĐƯỢC GỬI IN CẢ XE BẢN CUỐI` · `CHƯA ĐƯỢC GỬI IN`. Còn cổng chưa qua thì không được nói câu thứ hai.

Bây giờ hãy xuất theo đúng thứ tự trên. Chi tiết nào không có khối đặc CAD đạt chuẩn thì nói thẳng `KHÔNG XUẤT ĐƯỢC STL CAD`, giao bảng thông số cho bước dựng CAD, tuyệt đối không xuất hình trang trí.

===== HẾT LỆNH =====

---

## Tóm tắt cho Lê

- **61 file STL dự kiến:** đợt 0 coupon 7 · đợt 1 nguyên mẫu bóng 16 · đợt 2 khung 4 · đợt 3 chạy 5 · đợt 4 cơ cấu bóng 5 · đợt 5 cờ 5 · đợt 6 leo 12 · đợt 7 điện 7. Đợt 8 chỉ in thêm từ file đã có, không nhân bản.
- Số file thật có thể ít hơn nếu puly GT2 mua kim loại, hoặc chi tiết bị giữ lại vì chưa đạt/thiếu số/không có CAD khối đặc.
- **Không in:** nhôm, trục thép, vòng bi, đai, PET, cao su/EVA, dây tời, ròng rọc chịu tải, lò xo, vít/ren nhiệt, caster, động cơ, servo, mạch, pin, cán và lá cờ.
- In coupon và nguyên mẫu bóng trước. Gầm G01 là mẻ dài và sát bàn 300 nhất, chỉ in sau thanh chuẩn PLA 200 mm.
