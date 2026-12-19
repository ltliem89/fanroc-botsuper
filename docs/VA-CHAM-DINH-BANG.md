# Cụm va chạm đỉnh băng ThingBot HG-1 — thiết kế bằng số, 19/12/2026

Hướng Lê chốt: **"cứ cho lăn lên và rớt ra nhờ va chạm"**. Hủy băng hẹp lệch bên/khe vòng.

**Kết luận thẳng:** va chạm **nảy thuần** không đạt, kể cả với hệ số nảy lạc quan.
Phương án đơn giản nhất đạt **trên giấy** là vẫn đúng tinh thần đó nhưng để **cánh băng
tiếp tục đẩy bóng dọc mặt tấm chắn** (tấm chắn làm cam, không làm tường nảy): bóng lên
băng dốc hơn → chạm tấm chắn lược có mút → cánh mái chèo cao hơn đẩy bóng trèo qua môi
máng hứng ngắn → trọng lực đưa xuống khay. Không thêm động cơ, không cụm chuyển có
động lực, miệng hút giữ nguyên vị trí.

**Biên an toàn mỏng, không giấu:** trong mô phỏng mặt bên, tâm bóng đáp máng chỉ
**trước môi máng +2,4 đến +4,8 mm** (tùy tốc độ), được cứu bởi vận tốc về mũi
0,23–0,32 m/s lúc đó. Đây là thiết kế **phải có rãnh chỉnh tấm chắn và nguyên mẫu 1 cụm**
trước khi in khối lớn; không ai được gọi là "chắc chắn chạy" từ file này.

Kiểm tra chạy lại được: `kiem-va-cham.py` (mô phỏng 2D mặt bên + hình học khe/khay).
Chưa in, chưa đo bóng/kit thật. Hệ số nảy, ma sát trong script đều là giả định có nhãn.

## Hệ tọa độ

x ngang (0 giữa), y cao từ sàn, z mũi +132,5 / đuôi −132,5, mm.
Thêm: `s` dọc giường băng từ trục dưới, `n` pháp tuyến giường về phía mũi
(mặt trên giường PET n+1, tâm bóng trên băng n+21).

## Vì sao phải sửa 3 thứ cùng lúc

1. **Băng 52° cũ xả bóng quá thấp và quá sau:** tâm bóng rời giường y213 z−88,5,
   trong khi bóng đã chứa trong khay cao tới ~y216. Không tấm chắn nào ở đó đưa bóng
   vào khay được. Phải dốc hơn và dài hơn để trạm xả nằm trên khay.
2. **Nảy thuần gần như không có tác dụng:** ở 0,164 m/s, với e=0,85 (giả định bóng bàn
   trên mặt cứng, chưa đo bóng giải) bóng chỉ đi thêm ~2,1 mm theo phương n trước khi
   trọng lực kéo lại; trên EVA e=0,2 chỉ ~0,9 mm. Ở 0,200 m/s cũng chỉ 1,3–3,1 mm.
   Lực đưa bóng qua môi máng phải là cánh đẩy tiếp, không phải cú nảy.
3. **Cánh cũ đầu n+25 quá thấp:** cánh mất tiếp xúc khi tâm bóng mới tới ~n+40,
   bóng rơi lại vào lòng băng trong mọi lần thử số. Đầu cánh phải tới **n+36** và
   tấm chắn phải là **lược lọt khe cánh** (tấm phẳng trên đầu cánh sẽ ép bóng vào
   giường, vì mép tấm nằm trên tâm bóng).

## Số chốt để sửa mã

### Băng

| Hạng mục | Cũ | Mới |
|---|---|---|
| Góc | 52,0° | **62,0°** |
| Trục dưới | y40 z+20 | **giữ nguyên y40 z+20** (miệng hút không đổi vị trí) |
| Trục trên | y200 z−105 | **y243,1 z−88,0** (s230; dời lên 43,1, về mũi 17,0) |
| Tâm-tâm / vòng | 203,0 / ~494 | **230 / 548,0 mm** |
| Cánh | 8 cánh 22 mm, đầu n+25 | **8 cánh, bước 68,5 mm, đầu n+36** |
| Tốc độ | 0,164 m/s | **0,200 m/s chốt** (kiểm tra 0,164–0,280 đều qua trong mô hình) |
| B19 | hở giường 47, một đoạn | **mặt trong n+45, hở 44, liền s35..196** thành tấm lưng khay |

- Giường PET rộng 194 giữ nguyên, má băng x±99,5 phủ n−12..+46, dài theo s mới
  (bi hai trục trong má). Đai x±84 giữ nguyên.
- 0,200 m/s = 2,92 cánh/s, bóng qua băng 1,15 s, puly r14 cần ~136 vòng/phút.
  **M3 TT thật chưa đo**; nếu M3 chỉ đạt 0,164 m/s thì mô hình vẫn cho bóng qua,
  biên mỏng hơn (+2,4 mm). Con lăn hút dẫn từ M3 sẽ nhanh hơn 22% nếu giữ tỉ số đai —
  hoặc đổi puly để giữ tốc độ con lăn cũ, hoặc thử thật rồi chốt.
- Bóng có giữ được ở 62° không: tâm n+21, đầu mái chèo n+36 (cao hơn tâm 15),
  B19 hở 44 nên bóng dịch khỏi giường tối đa 4 mm (tâm tối đa n+25, vẫn thấp hơn
  đầu cánh 11 mm). Trên giấy giữ chắc hơn bản 52°/cánh 22; rung/va khi lái vẫn phải thử.

### Cánh băng (thay 5 đoạn cũ)

- Thanh gốc liền **x−95..+95, n+3..+12, dày theo s 3,5 mm** (bắt hai đai x±84).
- 5 mái chèo rộng 16, tâm **x 0 / ±31 / ±62** (x −70..−54, −39..−23, −8..+8,
  +23..+39, +54..+70), từ thanh gốc tới **n+36**, dày 3,5, bo đầu R2, mặt đẩy phẳng
  vuông góc giường. PLA ≥3 mm ở mái chèo.
- Mái chèo chỉ tới x±70 là có chủ ý: cassette TT bánh x72..104, khe x 2 mm với vòng
  quét r36 quanh trục dưới. **Khe 2 mm này phải giữ khi in/lắp trục.**
- B13: con lăn, PET phẳng z+63..+131, má dẫn **giữ nguyên**. Chỉ răng lược đổi x theo
  mái chèo mới — răng rộng 8 tại x −50..−42, −19,5..−11,5, +11,5..+19,5, +42..+50
  (khe mái chèo ≥3 mm) và **rút ngắn đầu răng còn cách trục dưới 16 mm** để thanh gốc
  cánh (r12) qua được. Bóng có được mái chèo hớt lên thật không vẫn là cổng nguyên mẫu
  cũ, không mất đi.

### Tấm chắn lược (cụm mới, thay mui B10 — bỏ mui)

- Mặt va chạm là mặt ngoài EVA 2 mm: **`s = 215,2 + 0,65·n`, n+4..+56**.
  Đầu thấp **y234,2 z−78,7**, đầu trên **y288,4 z−48,7**. Mặt tấm nghiêng 57,0° so với
  giường, đứng 61,0° so với phương ngang, phía trên ngả về mũi.
- Ngón lược (x, lọt khe mái chèo, khe x nhỏ nhất 2,5 mm):
  **−98..−73, −51,5..−41,5, −20,5..−10,5, +10,5..+20,5, +41,5..+51,5, +73..+98**.
  Mỗi ngón là tấm PLA theo profile mặt bên, sâu 14 mm sau mặt EVA, thành ≥3 mm;
  nối bằng thanh ngang trên cùng (ngoài đường bóng) bắt vào hai má băng x±99,5.
- **Rãnh chỉnh bắt buộc:** cả cụm trượt được ±8 mm dọc s và khóa bằng vít, để nguyên mẫu
  chỉnh điểm chạm. Số chốt trên là điểm giữa rãnh.
- Bóng ở mọi x đều chạm ngón: tâm x0/±31 chạm mép hai ngón (bán kính hiệu dụng 17,0 mm,
  đã mô phỏng riêng, vẫn qua), x±78 chạm thẳng ngón bên rộng 25.
- Không có thành bên riêng cho cụm chắn: má băng x±99,5 kéo dài tới trục trên làm thành.

### Máng hứng ngắn + khay

- Môi máng: **s196 n+45 = y234,2 z−32,3**, mũi tròn R4, là đầu trên của tấm lưng
  B19/khay (PET 2 mm, n+45..+47, s35..196). Bóng lên băng mặt ngoài n+41, khe môi 4 mm.
- Máng PET 2 mm phủ EVA mỏng hoặc để trơn tùy nguyên mẫu: **dốc 14° từ môi tới
  z+12 y223,1, dài 45,6 mm, lòng x±98**, thành bên cao 40 trên mặt máng, tai bắt má băng
  và cột đỡ khay. Cuối máng treo **rèm silicone** (dải 10 mm, từ ~y260 xuống y225) để
  hãm bóng bàn trước khi rơi vào khay — mô hình không có rèm nên bóng khay trống bay
  tới z+64,5; thật không có rèm sẽ nảy mạnh.
- Đáy khay PET: **z0..+108** (cũ −23..+108), dốc 7,2° và cổ 96/phễu/vách chia giữ nguyên,
  y176,7 tại z0. Bỏ môi sau z−24 cũ; tấm lưng n+45 thay nó.
- Thành hông khay nâng phía sau tới **~y255** (thuôn xuống phía cổ), x±115..±118 giữ nguyên.
- Ô bóng mới 9+1: hàng sau **z+16 x±20,5/±61,5**, giữa **z+51 x0/±41**,
  cổ **z+89 x±26**, quả 10 chồng **x0 z+34 nâng 35**. Cặp gần nhất 40,8 mm, trong phễu,
  tâm hàng sau n+69,1 (tấm lưng mặt trước n+47, cần ≥67). **Khay còn 9+1 trên giấy**,
  nhưng hàng sau sát tấm lưng hơn cũ; 8 bóng là mức nên hứa khi thi cho tới khi thử thật.
- Cánh quét **không đánh bóng đã chứa**: đầu cánh n+36, tấm lưng n+45..47 chắn giữa,
  bóng chứa tâm n≥69.

## Đường bóng bằng số (mô phỏng mặt bên, 0,200 m/s)

- Tâm bóng chạm tấm chắn tại **z−57,7 y230,9** (s205 n+21), vận tốc tới
  0,200 m/s dọc giường (lên 0,177, về đuôi 0,094 m/s).
- Cánh đẩy tiếp ~29 mm theo s; bóng trèo mặt EVA, rời cánh tại **z−34,7 y259,9**,
  vận tốc **về mũi 0,193 m/s, xuống 0,096 m/s**, mặt cánh s213,6 (trục trên s230,
  còn 16 mm trước khi cánh quay vòng).
- Đáp máng tại tâm **z−29,6 y254,0**: rơi 5,9 mm, tâm **trước môi +2,7 mm**,
  đang đi về mũi 0,242 m/s. Đây là điểm mỏng nhất của thiết kế.
- Cuối máng tâm ~y242; khay trống rơi ~50 mm xuống đáy (mô hình không rèm: chạm đáy
  z+64,5), khay đã có bóng thì đáp lên trên hàng sau/giữa tại tâm z+38,6 y228,3,
  không đâm ngang vào hàng sau. Bóng nảy/lăn tiếp về cổ phụ thuộc EVA, rèm, ma sát
  PET thật và lắc khay — **chưa chứng minh**.
- Tốc độ 0,164 / 0,240 / 0,280 m/s: biên môi +2,4 / +3,5 / +4,8 mm.
  EVA e=0,05–0,30 (giả định): biên không đổi +2,7 mm — đúng vì cơ chế là cánh đẩy,
  không phải nảy. Bóng mép (r hiệu dụng 17): +2,6 mm.
- 2 bóng liên tiếp: bước cánh 68,5 mm = 0,342 s/bóng; bóng trước rời cánh khi cánh sau
  còn cách điểm chạm ~40 mm, không có 2 bóng cùng trong cụm chắn. Bóng sau có thể đáp
  máng khi bóng trước chưa rời khay phía sau — rèm và dốc khay phải thử với nhịp thật.
- Kẹt tấm chắn: góc giữa mặt cánh (vuông góc giường) và mặt chắn là 33°, bóng bàn trơn
  trên EVA/PET theo mô hình không tự khóa, nhưng **ma sát thật chưa đo**. Nếu dừng máy
  giữa chừng bóng bị giữ trong cụm; lệnh đảo chiều U hiện có phải giữ để nhả kẹt.
  Không được tăng lực M3 để "ép qua" nếu nguyên mẫu kẹt — chỉnh rãnh tấm chắn trước.

## Vướng cụm khác — chỗ đạt và chỗ phải dời

Đạt trên giấy (script tính khe đầu cánh về n−36):

- Thanh dưới băng **dời z−6 → z−20** (đỉnh y18): khe 9,3 mm.
- Pin **khóa tâm z−47,5**, bỏ khoảng trượt về mũi (cửa trước z−27,5, đỉnh y44): khe 8,7 mm.
- Thanh giữa khe 30,5; hộp mạch z−116..−70 nắp y109 khe 23,6 mm (rộng hơn cũ nhiều).
- Trục dưới r36: đáy vòng y4, mũi vòng z+56 (PET phẳng từ z+63), con lăn cách tâm
  79,7 > 66. Trục trên r36: đỉnh y279,1, đuôi vòng z−124,0; **dây tời z−128 chỉ còn
  khe ~2,2 mm** — giữ đúng s230, không dài băng thêm nếu chưa dời dây.
- Cột x±125 z−115,5, thanh ngang giữa y293..307, tay cờ (trục y375 z+67,5, x−124..−100),
  móc S5 (trục y465 z−102,5): không giao cụm chắn (đỉnh y288,4 x±98) trên giấy.
- M3 đồng trục trái tại trục trên mới y243,1 z−88,0, thân TT kéo về mũi tới ~z−18,
  trước thành khay z0; giá M3/má băng phải vẽ lại theo 62° và kiểm trong CAD.
  Trục phụ/đai chéo con lăn x+108 cũng phải đặt lại theo má mới, ngoài lòng x±98.

**Phải dời, chưa có số chốt trong file này:**

- **M4 tời cũ** x−83..−61, y41..59, z−83..−13 nằm trong dải cánh về n−12..−36 ở
  x mái chèo −70..−54. Agent sửa mã phải dời M4 ra ngoài dải này (hướng khả dĩ: thấp
  sát đuôi dưới hộp mạch hoặc ngoài x−75 với trục ra có gối đỡ), rồi kiểm lại đai tời,
  cassette TT bánh và hộp mạch bằng số. **Không được giữ M4 cũ rồi gọi mô hình là xong.**
- Cassette TT bánh: mái chèo x±70 so với cassette x72..104 chỉ khe x 2 mm; mặt trước
  cassette z−6 nằm trong vòng r36 theo mặt bên. Giữ khe x hoặc cắt góc trước cassette.

## Việc agent sửa mã phải đồng bộ

1. `CONVEYOR_HIGH_POS` y0,2431 z−0,0880; tốc độ 0,200; 8 cánh thanh gốc + 5 mái chèo
   (đầu r36 quanh trục, không phải r25); pha cánh theo vòng 548,0 mm.
2. Bỏ mui B10; B19/tấm lưng n+45 s35..196; tấm chắn lược + EVA + thanh ngang + rãnh chỉnh;
   máng hứng 14° + thành + rèm; đáy khay z0..+108; ô bóng 9+1 mới; thành khay sau y255.
3. Răng B13 x mới + rút ngắn; thanh dưới băng z−20; pin khóa z−47,5; dời M4 (trên);
   má băng/giá M3/trục phụ theo 62°.
4. `fanrocSim.ts`: bỏ nội suy z−80→−42 cũ. Đường bóng mô phỏng nên theo số thật ở đây:
   lên băng tới s205, trèo tấm chắn tới tâm z−34,7 y259,9, đáp máng z−29,6, lăn máng
   14° tới z+12 rồi rơi vào khay; biên chứa bóng theo đáy z0 và tấm lưng.
   Vẫn ghi trong mã: mô phỏng theo mô hình số, chưa phải minh chứng nguyên mẫu.
5. Spec: 62°, hở B19 44, cánh n+36, khay 9+1 (hứa thi 8), trạm xả va chạm + máng hứng,
   biên môi +2,7 mm và cổng nguyên mẫu.

## Cổng nguyên mẫu trước khi in lớn

In/cắt **1 cụm** gồm đoạn băng trên, 2–3 cánh mái chèo, tấm chắn lược có rãnh chỉnh,
máng hứng và đoạn khay sau. Thử bóng giải thật ở x0, ±31, ±78; tốc độ 0,16–0,28 m/s;
khay trống / 4 bóng / 8 bóng; 10 bóng liên tiếp. Đạt khi bóng qua môi không cần chạm
tay và không nảy ra khỏi khay trong các lần thử đó. Nếu biên môi không đủ ngoài thật,
thứ tự chỉnh là: rãnh tấm chắn → tốc độ → môi máng R4/vị trí s196 → đầu mái chèo;
không quay lại nảy thuần và không tăng tốc độ tới mức bóng thành đạn.
