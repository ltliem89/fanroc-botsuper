# Hình học cụm bóng mới 19/12/2026 — bản chốt đã đồng bộ vào mã

Mã 3D/thông số/sim đã cập nhật theo bảng tọa độ dưới đây (thay hình học tâm-tâm 230 / M3 đồng trục trong VA-CHAM-DINH-BANG.md và NGHIEM-THU-VA-CHAM-19-12.md — hai file đó giữ làm lịch sử). Nguyên văn bảng chốt của đội hình học:

# Hình học mới cụm bóng ThingBot HG-1 — bảng tọa độ chốt (Đội A, 19/12/2026)

**Kết luận: ĐẠT trên mô hình số — vòng quét cánh vừa khung 275×265, quay đủ vòng không va cụm nào trong ràng buộc đội B. Không xuất STL, không sửa repo.** Chưa in, chưa đo kit/bóng/TT; ma sát, nảy, nén mút là giả định có nhãn; biên môi máng vẫn mỏng +2,7 mm nên nguyên mẫu vẫn là cổng bắt buộc, không gọi là "chắc chạy".

Kiểm chạy lại được: `kiem-hinh-hoc-moi.py` (kết quả `kiem-hinh-hoc-moi.txt`). Ràng buộc: `RANG-BUOC-KHUNG.md` (đội B; repo 99f86eb/410af40, tọa độ mô hình trình diễn, chưa đo kit). Hướng Lê chốt giữ nguyên: bóng lên băng → chạm tấm chắn lược EVA rãnh ±8 → cánh đẩy dọc mặt chắn + trọng lực rớt máng/khay; không băng hẹp, không khe vòng bên.

## 1. Hệ tọa độ

- Robot (mm): **x ngang** 0 giữa, khung ±137,5; **y cao từ sàn**; **z mũi +132,5 / đuôi −132,5** (đúng `robotHG1.ts`; Y_doc = 132,5−z).
- Băng: `s` dọc giường từ trục dưới, `n` pháp tuyến giường về phía mũi. Góc 62°. Mặt trên PET giường n+1, tâm bóng trên băng n+21.
  `y = 40 + s·sin62° + n·cos62°`; `z = 20 − s·cos62° + n·sin62°`.
- Mọi khe dưới đây là **khe vuông góc/pháp tuyến thật** từ script (đa giác s-n + khoảng x), không phải khe đứng y của VA-CHAM cũ (đội B cảnh báo khe đứng lớn hơn thật ~2,13 lần).

## 2. Ý then chốt — vì sao v2 không vừa và bản này vừa

V2 hạ trục xuống n−13 nên đầu cánh (n+36) quét **r49,9**: đáy vòng y−16,0 (dưới sàn 16,0), đuôi vòng z−149,4 (vượt đuôi 16,9), cánh về n≈−62 đâm pin/gầm. Đó là lỗi kiến trúc, không chỉnh nhỏ được.

Bản mới: **đai ở ngoài lòng bóng (x±106) thì trục không cần hạ dưới giường**. Trục về **n0**, đai PU Ø4 pitch r11 (nhánh trên tâm đai n+11, ngoài giường x±97), gốc cánh **ha thấp** n+4,6..7,6 luồn dưới đầu ngón chắn (n+9,5), nối tới giày kẹp đai bằng tay đòn ngoài mép puly. Đầu cánh quét lại **r36,0** như hình học gốc đã vừa xe, nhưng nay có đai/puly/giày thật. Cộng rút tâm-tâm 230→**222** để đuôi vòng z−120,3, khe dây tời z−128 là 6,2 mm (cũ 2,2).

## 3. Bảng tọa độ chốt

### 3.1 Trục, puly, đai băng

| Hạng mục | Số chốt |
|---|---|
| Trục dưới | **y40,0 z+20,0** (s0 n0), thép Ø5, dài x±118; rãnh căng đai trong má s−6..+2, khóa nắp bi 2 vít M3 |
| Trục trên | **y236,0 z−84,2** (s222 n0), thép Ø5, x−124..+124 (đầu trái puly M3, đầu phải puly trục phụ) |
| Bi | 625 (Ø16×5) trong má x±(111,5..114,5), hốc Ø16,2–16,3 theo coupon, nắp giữ 2 vít M3 cách tâm 13 |
| Puly băng ×4 | tâm rãnh **x±106**, pitch **r11**, đáy rãnh r9 rộng x103..109, gờ **r14** x101..103 và 109..111, lỗ Ø5,2 + vít hãm M3 + mặt phẳng trục; PLA 3,0, hub ≥4 |
| Đai | tròn PU Ø4, 2 vòng **513,1 mm** (cắt ~523, nối hàn/dán, căng bằng rãnh trục dưới); không GT2 |
| Tốc độ | 0,20 m/s = trục **174 vòng/phút**, 3,12 cánh/s; kiểm bóng 0,164–0,280 đều qua trong mô hình |

### 3.2 Cánh băng ×8 (lý do số cánh: bước 64,1, ô trống 60,5 — 40 < ô < 80 nên đúng 1 bóng/ô; 7 cánh ô 69,7 vẫn 1 bóng nhưng nhịp chậm và bóng lăn tự do dài hơn trên dốc 62°, 9 cánh ô 53,4 chật khi bóng vào lệch)

Hệ cục bộ cánh: u dọc đai từ tâm giày (mặt đẩy u+1,8), v = n ở nhánh trên.

| Chi tiết | Kích thước/tọa độ |
|---|---|
| Gốc cánh liền | x±100,5, **n+4,6..7,6**, dày s 3,6 (u±1,8), PLA 3,0+ |
| 5 mái chèo | x −68..−54 / −39..−23 / −8..+8 / +23..+39 / +54..+68 (**rút x±70→±68**: nắp kẹp cassette tới x70, khe x 2,0), n+4,6..33 PLA dày 3,6, bo gốc R3 |
| Đầu mềm | silicone/TPU n+33..36, dày 3,6, cắm rãnh + 1 chốt Ø2/mái chèo (cánh mềm ở đầu chạm bóng/sàn, thay riêng được) |
| Tay đòn ×2 | x±(97,5..100,5), u±4, n+4,6..17,8, PLA 3,0 |
| Tai qua gờ puly | x±(100,5..108,5), u±4, **n+14,8..17,8** (gờ puly r14, khe 0,80 — khe chặt nhất hệ, giữ đúng khi in) |
| Giày kẹp đai ×2/cánh | x±(103,5..108,5), u±7, n+10,2..17,8; rãnh Ø4,4 hở dưới ôm đai, gân răng cưa trong rãnh, vít ép M3 từ trên tại u0 + 1 vít M3 ngang vào tai; đáy giày r10,2 > đáy rãnh puly r9 (khe 1,20) |
| Pha | 8 cánh cách đều 64,1 mm trên đai, đánh dấu đai trước khi kẹp, hai đai cùng pha ≤1 mm |

Cảnh báo thật: giày ép PU tròn có thể trượt/giãn — bài thử nguyên mẫu phải đếm trượt pha sau 10 bóng; nếu trượt, đường lui là chốt xuyên đai Ø2 tại giày, không đổi tọa độ.

### 3.3 Giường, dẫn bóng, má băng

| Chi tiết | Số |
|---|---|
| Giường PET 2 mm | x±97, **s19..204**, n−1..+1 (cắt 194×185); rút hai đầu vì gốc cánh quét quanh trục |
| Gờ đỡ giường | **không ty ngang qua lòng vòng đai** (lòng chỉ n±4,6 — script bắt va chạm ty M5 v2); gờ 2 bên x±(94..111,5), n−3,5..−1, tại s35/95/155/195 (rộng s 12), vít PET từ trên ở mép x±95 ngoài đường bóng tâm |
| Dẫn bóng ×2 | tấm PLA 3,0 x±(98..101), **n+20..35, s20..200** (trên tay đòn n17,8, khe 2,2; ngang tâm bóng n21); tai đỡ n35..38 vươn x101..111,5 tại s40/110/180, vít M3 vào má |
| Má băng ×2 | PLA **3,0**, x±(111,5..114,5); profile s-n: (−16,−14) (244,−14) (276,30) (276,64) (228,64) (205,48) (40,48) (8,26) (−14,20) (−16,8); **khuyết caster trước: chỉ y≥30 ở z−10..+24**; bao y24,0..313,7, z−106,9..+44,2 |
| Lỗ trên má | bi dưới s0 n0 (rãnh s−6..+2), bi trên s222 n0; rãnh chắn ±8 dọc s tại n39 (tâm s250,6) và n49 (s257,1), rộng 5,4; lỗ tai dẫn s40/110/180 n36,5; lỗ gờ giường s35/95/155/195 n−2,2; lỗ chân đỡ mục 3.7 |

Má cách bánh Ø65 12,2; con lăn 23,9; caster trước sau khuyết 4,0; S4 73,4; cột khe x 3,0 (mặt bên 1,1 nhưng không trùng x). Thành khay x115: khe x 0,5 với má 114,5 — **chốt: khay bắt vít thẳng vào má băng qua chêm 0,5**, không để hai tấm cọ tự do.

### 3.4 Miệng hút, con lăn Ø60, B13, má dẫn

| Chi tiết | Số |
|---|---|
| Con lăn | tâm **y68,2 z+94,5**, mút Ø60 x±117, lõi Ø34, trục thép Ø5 x±135, bi 625 x±130 + bệ (giữ repo); khe PET sàn 36,05, bóng 40 nén mút ~3,9 (**giả định, chưa đo**) |
| PET sàn hớt | 0,65 mm, x±116, z+63..+131, mặt trên y2,15, môi y1,5; **kẹp PET dời x±(118..124)** ra ngoài vùng cấm \|x\|≤118 (kẹp cũ x108..118 nằm trong vùng cấm) |
| Răng B13 ×4 | PET 0,65, x −50..−42 / −19,5..−11,5 / +11,5..+19,5 / +42..+50 (khe mái chèo x ≥3,0), profile (z64,y1,5)→(z31,7,y28,8), đầu cách trục dưới 16,2; **bỏ dải ngoài x95..116 cũ** (tay đòn cánh quét r17,8 sẽ đập); gốc răng kẹp thanh răng dưới PET z60..68, vít ngoài lòng |
| Má dẫn miệng ×2 | mặt trong x±116 tại z+70 → x±98 tại z+20, y6..48, PLA 3,0; tay đòn cánh tới z+37,8 x100,5, mặt dẫn tại đó x104,4, khe 3,9 |
| B12 chắn trên | PET 2, x±121, tâm y110 z+92 nghiêng 0,22 (giữ repo), tai vào bệ bi con lăn |

Vùng cấm miệng \|x\|≤118, z>+27,5, y2,5..42: **không khung tĩnh nào**; chỉ cánh chuyển động (tới z+56,0), răng B13 và PET sàn — đúng chức năng hút. Hớt bóng thật (cánh có nâng bóng khỏi răng không) vẫn là cổng nguyên mẫu cũ, hình học không chứng minh thay được.

### 3.5 Tấm chắn lược, B19, máng, khay

| Chi tiết | Số |
|---|---|
| Mặt EVA chắn | **`s = 215,2 + 0,65n`, n+9,5..56** (giữ nguyên số chốt 19/12), EVA 2 dán mặt, PLA lùi 2,0 vuông góc, sâu 15 sau mặt EVA, thành 3,0 |
| 6 ngón | x −96,5..−71,5 / −51,5..−41,5 / −20,5..−10,5 / +10,5..+20,5 / +41,5..+51,5 / +71,5..+96,5 (ngón ngoài nới theo mái chèo x68; khe x mái chèo–ngón ≥2,5) |
| Ty chắn | 2 ty ren M5 tại n39/49 (tâm s250,6/257,1 ở rãnh 0), qua lỗ ngón Ø5,4 + đệm định vị, trượt rãnh má **±8**, khóa đai ốc + đệm trượt; vạch chia 2 mm. **Dùng thật: bắt đầu 0, chỉ dịch + tới +4 trước** (rãnh âm không qua môi trong mô hình; +8 mặt cánh s221,6 sát trục 222, mô hình thẳng không còn đúng) |
| B19/tấm lưng | PET 2, x±97, n+45..47, s35..196, đầu trên bo R4 = môi máng **y234,2 z−32,3**; tai bên x±(97..111,5) n45..48 tại s60/150 vít vào má (trên dẫn bóng, ngoài vòng cánh) |
| Máng hứng | PET 2 dốc 14°, môi z−32,3 y234,2 → z+12 y223,1, lòng x±98, thành x±(98..101) cao 40; tay đỡ thành máng x±(101..111,5) tại y238..246, z−28..−20 vít vào má băng + thanh môi dưới PET |
| Rèm | thanh x±100 tại z+12, y260..264, tai vào thành máng; dải silicone 10 mm buông y260→225 |
| Khay | đáy PET 2 x±115, z0..+108, dốc 7,2° (y176,7 tại z0); thành x±(115..118) sau cao y255 thuôn; phễu x±115@z6 → cổ 96 x±48 z80..108, vách chia x±4 (giữ repo); **gân dưới đáy cắt z≥+6** (gân repo tới z−10 có n33,5 < đầu cánh n36 = va; bản mới khe 2,34), gân x±60 và ±109,5, y148..172 |
| Ô bóng | 9+1 giữ nguyên: sau z16 x±20,5/±61,5; giữa z51 x0/±41; cổ z89 x±26; quả 10 x0 z34 +35. Cặp gần nhất 40,6; tâm n nhỏ nhất 69,1 ≥ 67 sau B19. **Hứa thi 8** (quả 10 đỉnh y~251, mép z14 sát rèm z10..14) |

### 3.6 Truyền động M3 + đai chéo con lăn (chỉ M3, không động cơ thứ 5)

| Cụm | Số |
|---|---|
| M3 (TT, **chưa đo**) | trục ra tại **s165 n−30 = y171,6 z−84,0**, mặt phẳng đai x−118,5, nôi ngoài má trái x−124..−114,5, rãnh trượt căng đai ±6 dọc s; thân TT dọc s, tháo ra phía trái không tháo má. Cách đường tâm giằng cột 66 mm mặt y-z (giằng \|x\|128..132) — hết lỗi M3 đồng trục cũ sát giằng |
| Đai M3→trục trên | PU Ø4, puly M3 r10 → trục trên r12 (x−118,5), tâm-tâm 64,4, vòng ~198; M3 cần **208 vòng/phút** tại trục ra cho 0,20 m/s — TT thật khác thì đổi puly r8/r14, không đổi tọa độ |
| Trục phụ | **s100 n−22 = y118,0 z−46,4**, Ø5 x+110..+124, bi 625 trong giá bắt má phải, rãnh căng ±6 |
| Đai hở trục trên→phụ | PU Ø4 x+118,5, r12→r12 (1:1), tâm-tâm 124,0, vòng ~323 |
| Đai **chéo** phụ→con lăn | PU Ø4 x+118,5, r10→r14, tâm-tâm 149,4, vòng ~378; con lăn **124 vòng/phút, mặt 0,39 m/s** ngược chiều băng (hút vào). Mặt đai 118,5 tránh trụ khay x122..134 và má 114,5 |
| Dây điện | **dời bó dây x±108 cũ** (đâm đai/giày x108,5): trái x−119 y86, phải đi thấp y50 x+119 dưới đai chéo, kẹp vào má sườn |

Puly đai phụ: rãnh đáy = pitch−2, gờ pitch+3, rộng 8, lỗ Ø5,2 + vít hãm. Trục con lăn kéo dài puly x+118,5 trong bi x+130.

### 3.7 Giàn đỡ tọa độ cố định (lắp khung và đế thử cùng một số)

| Điểm tựa | Số |
|---|---|
| Tai trước ×2 | x±(114,5..134), y79..88, z−26..−14: má băng bắt xuống cầu trên bánh (y69..79) 2 vít M3/bên tại (±124, z−23/−17) |
| Chân sau ×2 | tấm x±(111,5..114,5), z−90..−82, y34..209 (sau bánh z−75, trên caster sau y26); chân đế x±(111,5..134), y30..34, z−90..−82, 2 vít M3 xuống ray sau (y12..30) tại (±128, z−88/−84) |
| Thanh ngang má | ty M5 n39/49 của chắn + thanh rèm + thanh môi là các thanh nối hai má trên cao; dưới không thanh nào qua vòng đai |
| Khay | thành khay vít vào má băng (chêm 0,5) tại (y190, z+4) và (y230, z−2) mỗi bên + trụ đỡ repo x±128 z+85 |
| Đế thử nguyên mẫu | tấm đế 300×300, mặt trên = y0; in 2 chân sau + 2 khối kê tai trước cao 79 đúng tọa độ trên, lỗ vít đúng (±124, z−23/−17) và (±128, z−88/−84); cữ nạp bóng x0/±31/±78 kẹp má dẫn. **Không giàn gỗ đo tay nữa** — cụm thử và cụm trên xe là một |

## 4. Kết quả kiểm bằng script

**Bao vòng quét cánh:** y4,0..272,1 · z−120,3..+56,0 · x±108,5. Trong khung x±137,5/z±132,5/sàn y0 (dư sàn 4,0, đuôi 12,2); cao cụm kể má 313,7 < 850; không mở rộng ngoài ô xuất phát (máng xả/cờ giữ số cũ ≤500, luật 500 đo thế nào vẫn chưa chốt theo đội B).

**Quay đủ vòng** (bước 2 mm/2°, rãnh chắn −8/0/+8, mọi cặp trùng khoảng x): **không va chạm**. Khe pháp tuyến nhỏ nhất từng cụm (mm): gờ puly 0,80 · gờ đỡ giường 1,10 · đáy rãnh puly 1,20 · nắp đầu cassette 1,48 · ngón chắn+EVA 1,69 · trục Ø5 2,10 · dẫn bóng 2,20 · gân khay 2,34 · pin 3,36 · giường 3,60 · thanh dưới băng 4,45 · môi máng 5,00 · **dây tời 6,24** · cassette 6,36 · răng B13 7,94 · máng 8,05 · B19 9,00 · đáy khay 9,58 · hộp mạch 11,07 · con lăn 13,62 · thanh giữa 14,33 · M4 17,80 · nhôm sau 19,38 · nắp kẹp cassette 19,62 (mặt bên; khe x mái chèo 2,0) · thanh ngang giữa 25,90 · tời 29,59 · S1 34,56 · máng xả thu 95,39 · S4 116,78. Bánh/cột/caster/má sườn/cột cờ: không trùng x với cánh, kiểm má riêng ở mục 3.3.

**Bóng (mô hình số, giả định ghi nhãn: e EVA/máng 0,1, khác 0,25, không ma sát lăn, cánh cứng, rèm không mô hình):** tâm x0 đáp máng **+2,7 mm** trước môi ở 0,20 m/s; mép ngón (r hiệu dụng 17) +2,6; mép x±78 +2,7; 0,164/0,240/0,280 m/s: +2,4/+3,5/+4,9; rãnh +4: +2,5; **rãnh −4/−8 không qua (−20,0/−19,1)**. Cánh rời bóng mặt s213,6, trục 222 — còn thẳng. Khay đầy: 9 ô đạt hình học, cánh n36 không đánh bóng chứa (B19 chắn, tâm n≥69,1); bắc cầu cổ, rèm hãm, nhịp 10 bóng liên tiếp **chưa chứng minh** — bài thử nguyên mẫu quyết định.

## 5. Số đổi so với v2 / repo (đội STL và đội sửa xe phải theo)

1. Trục n−13 → **n0**; tâm-tâm 230 → **222**; đai x±105,5 pitch r12 → **x±106 r11**, vòng 535,4 → 513,1; bước cánh 66,9 → 64,1.
2. Gốc cánh n3,8..6,5 → **4,6..7,6**; mái chèo x±70 → **±68**, đầu mềm n33..36; tay đòn/tai/giày theo mục 3.2 (v2 giày r11/n−2 không dùng lại).
3. Bỏ ty ngang giường; gờ đỡ 2 bên. Giường s19..210 → **s19..204**. Dẫn bóng n9..41 → **n20..35**.
4. Má x±(113..116,6) → **±(111,5..114,5)**, profile + khuyết caster mục 3.3.
5. B13 trở lại (4 răng, bỏ dải ngoài); kẹp PET ra x118..124; gân khay z≥+6; bó dây dời khỏi x108.
6. M3 bỏ đồng trục: s165 n−30 đai PU; trục phụ/đai chéo mặt x+118,5 (cũ +108).
7. Giữ nguyên: 62°, mặt chắn EVA, rãnh ±8, B19, môi, máng 14°, khay/ô bóng, con lăn, pin khóa, M4 thấp, cột/tời/tay cờ.

## 6. Chưa đạt / cổng còn lại (nói thẳng)

- **Biên môi +2,7 mm không khá hơn cũ** — bản này giải bài vừa khung + cơ cấu thật, không giải độ nhạy ma sát/nảy. Nếu nguyên mẫu hụt môi: thứ tự chỉnh rãnh 0→+4 → tốc độ 0,24 → môi R4/s196 → đầu mái chèo; không tăng tốc thành đạn.
- Khe 0,80 (tai–gờ puly) và 1,10–1,48 đòi dung sai in/lắp trục tốt; coupon + đo máy Lê trước khi in lớn, PLA ≥2,0, kết cấu 3,0, boss 4–6 đã giữ trong bảng.
- Chưa đo: TT M3 (kích thước/trục ra/208 vòng/phút có đạt không/lực), bóng giải, nén mút con lăn, trượt giày PU, mạch, núi/xà. Nôi M3 trong STL phải là nôi rãnh chỉnh + coupon TT, không hốc cứng theo số mô hình 22×18×70.
- Hớt B13, khay đầy/bắc cầu, 10 bóng liên tiếp, rung khi lái: chưa có bóng thật nào chạy.
