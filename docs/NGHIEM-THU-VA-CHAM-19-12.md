# Nghiệm thu va chạm đỉnh băng ThingBot HG-1 — 19/12/2026

Repo ltliem89/fanroc-botsuper lúc kiểm: vẫn c540c46647ccecf066a07dab41dd030b7030a6de (không có việc mới).
Gốc số: VA-CHAM-DINH-BANG.md + kiem-va-cham.py. Kiểm lại: `python3 kiem-dinh-10-vong-hg1-va-cham.py`.
**Chưa in, chưa đo bóng/kit/sân, ma sát/nảy là giả định. Biên môi máng +2,7 mm mỏng. Cổng nguyên mẫu 1 cụm trước khi in lớn.**

## Đã sửa trong mã
- `robotHG1.ts`: băng 62°, trục dưới y40 z+20, trên y243,1 z-88,0, tâm 230, vòng 548,0, 0,200 m/s, 2,92 cánh/s; 8 cánh thanh gốc x±95 n+3..+12 + 5 mái chèo 16 mm x 0/±31/±62 tới n+36; B19/tấm lưng n+45..+47 s35..196 hở 44, môi R4 y234,2 z-32,3; **bỏ mui B10**; tấm chắn lược EVA 2 mm s=215,2+0,65n n+4..+56 (y234,2 z-78,7 → y288,4 z-48,7), 6 ngón lọt khe mái chèo, thanh ngang, tấm rãnh chỉnh ±8; máng hứng 14° tới z+12 y223,1 lòng x±98 thành 40 + rèm silicone y225..260; đáy khay z0..+108, thành sau ~y255 thuôn, ô 9+1 mới (z16/51/89, quả 10 z34 +35); răng B13 x -50..-42/-19,5..-11,5/+11,5..+19,5/+42..+50, đầu cách trục dưới 16; thanh dưới băng z-20; pin khóa cứng z-47,5; M3 đồng trục y243,1 z-88,0 thân tới z-18; trục phụ x+108 s100 n-22 (y118 z-46,4); má/giá/strut theo 62°.
- **M4 dời (số tự tính, chưa có trong file chốt):** cũ x-83..-61 y41..59 z-83..-13, góc trước-trên n-20,2 trong dải cánh về. Mới tâm **x-59 y33 z-77** (x-70..-48, y24..42, z-112..-42), thấp dưới hộp mạch (đáy y70). Góc xấu nhất n-53,8 → khe 17,8 mm với đầu cánh về n-36, dưới thanh gốc liền n-12..-3; cassette x-72 khe 2, khay pin x-41 khe 7, thanh sau khe 6,5. Đai tời mặt phẳng x-50,5, đầu ra y33 z-48, tâm-tâm 38,6 mm (puly r28+5,5) — **đai ngắn, góc ôm/căng phải kiểm kit thật**, khía ray pin trái z-58..-46. Dây tời z-128: đuôi vòng trục trên z-124,0, khe ~2,2 mm, giữ đúng s230.
- `fanrocSim.ts`: bỏ nội suy z-80→0 cũ. Bóng lên băng 0,200 tới s205 (z-57,7 y230,9), cánh đẩy dọc mặt EVA tới z-34,7 y259,9, bay thật v(z+0,193, y-0,096)+trọng lực, đáp máng (mô phỏng lại z-29,9 y254,2; gốc z-29,6 y254,0), lăn 14°, rèm hãm (cap 0,14 m/s **giả định**), rơi khay, va bóng đã chứa; tắt máy bóng giữ trong chắn, U đảo nhả kẹt; biên khay z0/tấm lưng.
- **Bắt được khi kiểm khớp:** ứng dụng thật chạy `ThingBotViewport3D.tsx` (không có trong repo-edit, không dùng fanrocSim cho vật lý, bóng đi dt*2,2 và App đòi prop/telemetry viewport chưa có). Đã đưa viewport vào repo-edit: nhịp theo đoạn thật (băng 205 mm ở 0,200 m/s =1,025 s, trèo chắn 0,143 s, máng/rơi), đường nhìn thấy lấy từ robotHG1 đã sửa, pin 180, gatePulseConfig dùng thật, telemetry khớp App. `arenaFanroc.ts` vẫn là bóng sân/xả máng 180 (cửa xả trong arena còn mốc 0,16 cũ — ngoài cụm này, cần đồng bộ riêng). beltSlipping/gamepadName trong viewport = false/null, không bịa.
- Spec/App: 62°, 0,200, n+36, B19 44, khay 9+1 hứa thi 8, biên +2,7, cổng nguyên mẫu; slider pin khóa 180 disabled.

## 10 vòng (chạy thật script)
| Vòng | Kết quả |
|---|---|
| V1 đường tâm | ⚠️ giấy đạt: chạm z-57,7 y230,9, rời z-34,7 y259,9, đáp máng biên **+2,7 mm**; nén mút 3,95 chưa đo |
| V2 mép/9+1 | ⚠️ mép +2,6; 9+1 cặp 40,8; khay có bóng đáp trên z38,6 y228,3; hứa thi 8, dốc 7,2°/rèm chưa chứng minh |
| V3 xả | ⚠️ 420,6/406,1/375,3/370,5 trên 500, nảy chưa biết, núi ước |
| V4 cờ | ✅ giấy 486,7/500, đu ~493; chưa đo lỗ cờ |
| V5 leo/M4 | ⚠️ M4 khe cánh 17,8; đai tời ngắn 38,6, dây z-128 khe 2,2; lực/khối lượng giả định |
| V6 gầm | ⚠️ không quay tròn giữa 2 núi (ước), gờ >6 cạ |
| V7 tháo lắp | ⚠️ M4 dưới hộp mạch, M3 đồng trục khó tháo; chưa thử tay thật |
| V8 mã | ✅ kiểm mã 7/7, sim đáp máng khớp gốc 0,3 mm; chưa chạy ứng dụng |
| V9 6 mặt | ⚠️ khe thanh 9,3/pin 8,7/hộp 23,6; mái chèo-cassette x2,0, ngón ≥2,5 — mỏng |
| V10 trận | ❌ chưa đạt thật: có cơ chế trên giấy, chưa nguyên mẫu, không hứa điểm |

## Kiểm tĩnh
`node --check` qua robotHG1/fanrocSim/thingbotSpec; `bun build` (external) qua App/viewport/robot/sim trên cây gốc+bản sửa. **Chưa tsc đầy đủ** (không có node_modules), chưa render/chạy app.

## Cổng tiếp theo
Nguyên mẫu 1 cụm đỉnh băng+chắn rãnh ±8+máng+đoạn khay; thử x0/±31/±78, 0,16–0,28 m/s, khay trống/4/8, 10 liên tiếp. Đo M3/M4/kit/bóng/dây tời khe 2,2. Không in lớn, không STL theo lệnh Lê.
