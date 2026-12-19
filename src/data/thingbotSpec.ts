export type SpecBasis =
  | 'Luật'
  | 'Sân thật V3'
  | 'Đề xuất'
  | 'Ước tính'
  | 'Phải đo thật'
  | 'Chưa chốt BTC'
  | 'An toàn';

export interface RobotSubsystemSpec {
  id: string;
  name: string;
  ports: string;
  dimensionsMm: string;
  basis: SpecBasis;
  summary: string;
  criticalChecks: string[];
  failurePrevention: string;
}

export interface ChecklistItem {
  id: number;
  category: 'Kích thước' | 'Điện & Luật' | 'Cơ cấu' | 'An toàn & Hồ sơ';
  title: string;
  criterion: string;
  basis: SpecBasis;
}

export interface BtcQuestion {
  id: number;
  question: string;
  impact: string;
}

export interface PortMapping {
  port: string;
  type: 'DC Motor' | 'Servo';
  functionName: string;
  ps2Control: string;
  notes: string;
}

export interface NotebookEntry {
  id: string;
  date: string;
  version: string;
  capability: string;
  trials: number;
  passes: number;
  avgTimeSec: number;
  mainIssue: string;
  nextFix: string;
  tester: string;
}

export interface AssemblyStepInfo {
  step: number;
  code: string;
  title: string;
  material: string;
  wallMm: string;
  detail: string;
  focusPreset: 'overview' | 'intake' | 'hopper' | 'flagArm' | 'climber' | 'electronics' | 'battery';
  subsystemId: string;
}

export const ASSEMBLY_STEPS_10: AssemblyStepInfo[] = [
  {
    step: 1,
    code: 'G01',
    title: 'Gầm giàn PLA nguyên khối + Ống nhôm Ø10',
    material: 'PLA giàn + Ống nhôm Ø10 + Đệm EVA mũi',
    wallMm: 'Giàn 2,0 mm (5 wall) · Vành/ray hông/thanh dưới băng, giữa, sau 3,0 mm (7 wall) · Boss vít 4–6 mm · Gân chéo cao 8–12 mm dày 2,0 mm',
    detail:
      'In một khối 275×265×~42 mm vừa bàn 300–400 mm (kể brim 8 mm = 291×281). Xỏ ống nhôm Ø10 qua thanh gầm giữa Y175, dán đệm cữ EVA mũi Y0 (X±126).',
    focusPreset: 'overview',
    subsystemId: 'chassis',
  },
  {
    step: 2,
    code: 'TT + Bánh',
    title: '2 Cassette động cơ vàng TT & Bánh lõi PLA Ø65×20',
    material: 'Cassette PLA 3 mm + Lốp cao su đen + Caster Ø25–30',
    wallMm: 'Thành cassette 3,0 mm (7 wall) ôm thân hộp số TT 19,5×23,5 · Boss vít 4–6 mm · Gân tam giác nối gầm',
    detail:
      'Lắp từng cassette TT (M1/M2) vào hông gầm bằng vít khóa xuống thanh gầm giữa, bánh lõi PLA rộng 20 mm bọc lốp cao su đen, lắp 4 caster bi Ø24 chạm sàn: trước Y126,5 (ngoài vùng cấm bóng Y<105), sau Y221,5 (khỏi chân cột).',
    focusPreset: 'overview',
    subsystemId: 'chassis',
  },
  {
    step: 3,
    code: 'M4 Tời',
    title: 'Cụm tời đuôi (M4 + Đai 6:1 + Cóc Ø44)',
    material: 'Giá PLA 3 mm + Tang/cóc PLA + Đai GT2 16T:96T + Vít xuyên',
    wallMm: 'Giá/cóc tời 3,0 mm · Boss trục/vít đặc quanh lỗ 4–6 mm + gân tam giác + Vít M3/M4 xuyên qua má nhôm',
    detail:
      'Lắp tời thấp Y218,5 (trục cao 40, puly r28 khỏi thanh sau Y251–265); dây đi mặt phẳng đuôi Y260,5; trục vòng bi hai má nhôm (không cho trục nhựa TT chịu lực kéo dây tời). Thử cóc lò xo khóa chiều hạ.',
    focusPreset: 'climber',
    subsystemId: 'climber',
  },
  {
    step: 4,
    code: 'Băng 62°',
    title: 'Cụm băng 62° + Con lăn Ø60 + Tấm chắn lược EVA + Máng hứng',
    material: '2 má băng PLA 3 mm + Trục thép Ø5 + Lõi PLA Ø34 bọc mút Ø60',
    wallMm: 'Má đỡ con lăn/má băng 3,0 mm · Gối bi 625 đặc quanh lỗ 4–6 mm (lỗ 16,2–16,3 mm) · Gân tam giác + B13 PET 0,65 mm (vát Z1,5, PET giữ mỏng)',
    detail:
      'Đặt cụm băng 62° hình học mới 19/12 (trục n0: dưới y40 z+20, trên y236,0 z-84,2, tâm-tâm 222 mm), 2 đai PU Ø4 x±106 ngoài lòng bóng pitch r11, vòng 513,1, 0,200 m/s · 3,12 cánh/s, 8 cánh bước 64,1 gốc thấp n+4,6..7,6 + 5 mái chèo x±68 đầu mềm n+36 + tay đòn/giày kẹp đai, má x±(111,5..114,5), giường PET s19..204 trên gờ 2 bên (không ty ngang), B19 n+45 s35..196, chắn lược EVA s=215,2+0,65n rãnh ±8, máng 14° + rèm, M3 bỏ đồng trục (s165 n-30, đai PU) + trục phụ/đai chéo con lăn x+118,5, giàn đỡ tai trước/chân sau. Biên môi chỉ +2,7 mm — cổng nguyên mẫu 1 cụm trước khi in lớn.',
    focusPreset: 'intake',
    subsystemId: 'intake',
  },
  {
    step: 5,
    code: 'G02 / G03',
    title: 'Hai má sườn PLA giàn nguyên khối L/R',
    material: 'PLA khung giàn khoét lỗ (265×178×22 mm mỗi má)',
    wallMm: 'Má sườn 2,5–3,0 mm · Quanh trục/cột/vít 3,0 mm · Boss 4–6 mm · Gân chéo cao 8–12 mm dày 2,0 mm, bo gốc gân',
    detail:
      'Úp hai má sườn giàn (không cắt ghép đôi như bản 220 cũ) ôm trọn trục con lăn Y38 cao 68,2 (khe PET 36,05 mm), trục băng và các thanh giằng ngang.',
    focusPreset: 'overview',
    subsystemId: 'chassis',
  },
  {
    step: 6,
    code: 'Cột 15/12',
    title: '2 Cột nhôm 2 đoạn (15×15 dưới / 12×12 trên ≤600) & Giằng',
    material: 'Nhôm 15×15×1,2 + 12×12×1,2 chồng ≥120 mm + Chốt Ø5 & Kẹp R',
    wallMm: 'Chân/giá cột PLA 3,0 mm · Boss bu-lông 4–6 mm · Gân tam giác + 3 bu-lông M4 xuyên má sườn',
    detail:
      'Lực treo đi hoàn toàn qua nhôm, chốt xuyên Ø5 và bu-lông xuyên — không treo xe bằng nhựa PLA hay ren nhiệt. Gắn cần X±40 và puly trên trọng tâm.',
    focusPreset: 'climber',
    subsystemId: 'climber',
  },
  {
    step: 7,
    code: 'Khay PET',
    title: 'Khung khay PLA nguyên khối lót PET 0,8–1,0 mm',
    material: 'Khung giàn PLA 234×206×68 + Tấm lót PET trơn trong suốt',
    wallMm: 'Thành khay chịu va + 4 góc 2,5–3,0 mm (tăng ra ngoài, lòng khay không hẹp) · Khung còn lại 2,0 mm · Gân góc + rãnh lót PET + 4 vít tháo bụng',
    detail:
      'Hạ khay từ trên xuống Z163→Z189 (dốc 7,2°). Bóng chỉ lăn trên PET trơn liền tấm (gờ lớp FDM 0,2 mm sẽ làm kẹt bóng); tháo 4 vít mở trọn bụng.',
    focusPreset: 'hopper',
    subsystemId: 'hopper',
  },
  {
    step: 8,
    code: 'S1/S4/S5',
    title: 'Máng 180 lót PET (S1/S3), Tay cờ (S4/S2) & Móc (S5)',
    material: '3× MG996R đen (S1/S4/S5) + 2× MG90S 9g (S2/S3) + Nhôm',
    wallMm: 'Giá MG996R/tai máng/gốc tay cờ/gốc móc 3,0 mm · Hốc 41,4×20,7, boss/trụ vít 4–6 mm, gân tam giác, rãnh vít tai + Sừng 25T',
    detail:
      'Máng 180 lót PET + cửa S3 lật xuôi 90° (trục 48 mm trên đáy, cách miệng 48 mm = túi định lượng 48). Tay cờ nhôm phải 274 mm (486,7/500, kể cờ đu 5° 490,3) + lò xo cân bằng. Tay S5 hai má X±23 (LEO 12°/NHẢ CÓC 2°) + móc 2 con lăn Ø30.',
    focusPreset: 'flagArm',
    subsystemId: 'flagArm',
  },
  {
    step: 9,
    code: 'P05 + E01/E02',
    title: 'Thanh sau P05 & Hộp mạch trượt khuất E01/E02',
    material: 'PLA 2,0 mm (E01/E02, nắp che, vách ngăn, che dây) + Thanh sau tháo nhanh',
    wallMm: 'Vỏ E01 2,0 mm · Nắp snap/chốt 2,0 mm (PLA thấp nhất 2,0 mm) · Sâu 46 mm Y202,5–248,5 (chưa đo mạch thật)',
    detail:
      'Đặt gọn dưới khay đuôi (dây tời ở mặt phẳng Y260,5). Khay trượt E02 có rãnh giữa 16 mm nên rút sau qua dây tời, có lưới rãnh 10 mm chia ngăn ThingBot, UBEC 6V, PS2, công tắc.',
    focusPreset: 'electronics',
    subsystemId: 'power',
  },
  {
    step: 10,
    code: 'E03 Pin',
    title: 'Khay pin 2×18650 KHÓA CỨNG tại X0',
    material: 'PLA 2,0–3,0 mm tại X0 (khay khóa tâm Y180, tức z-47,5; bỏ khoảng trượt về mũi)',
    wallMm: 'Thành ray 2,5–3,0 mm · Chốt khóa cơ khí (không dùng mỗi Velcro)',
    detail:
      'Lắp dưới gầm chữ U tại X0, khóa cứng tâm Y180 (z-47,5, cửa trước z-27,5, đỉnh y44: khe 8,7 mm dưới đầu mái chèo về n-36), chốt cơ khí trước khi cắm XT60. Cân trọng tâm bằng vị trí puly/móc, không trượt pin nữa.',
    focusPreset: 'battery',
    subsystemId: 'power',
  },
];

export const ROBOT_SUBSYSTEMS: Record<string, RobotSubsystemSpec> = {
  chassis: {
    id: 'chassis',
    name: 'Khung giàn PLA (300–400 mm), Cassette TT & Bánh Ø65',
    ports: 'M1 (Trái), M2 (Phải)',
    dimensionsMm: '275 × 265 mm (cờ ~285 mm) · Thành 2/3 mm · Ước ~2,70 kg (PLA ~1,05 kg)',
    basis: 'Ước tính',
    summary:
      'Chuyển từ tấm mica đặc sang khung giàn PLA khoét lỗ: gầm nguyên khối G01 (275×265, thành giàn 2,0 mm = 5 wall, vành chịu lực 3,0 mm = 7 wall) xỏ ống nhôm Ø10 qua thanh gầm giữa giữ 2 cassette động cơ vàng TT tháo rời 5 phút. Hai má sườn G02/G03 nguyên khối mỗi bên. Bánh lõi PLA Ø65 rộng ≤20 mm bọc lốp cao su đen, đệm cữ mũi EVA hy sinh.',
    criticalChecks: [
      'Khung 275 + brim 8 mm×2 = 291 mm: vừa sát bàn in 300 mm (thoải mái trên bàn 350–400 mm)',
      'In trước thanh chuẩn 200 mm trong test coupon để bù co PLA (~0,2–0,3%) trước khi in gầm G01',
      'Thử quay tại chỗ đủ tải ~2,7 kg trên EVA và kiểm nhiệt cassette TT sau 10 phút chạy (phải đo thật)',
    ],
    failurePrevention:
      'Không in tấm đặc 2 mm (sẽ nặng ~3,4 kg); không in lốp hay đệm mũi bằng PLA cứng — dùng cao su/EVA cắt dán và ống nhôm Ø10 chịu tải ngang.',
  },
  power: {
    id: 'power',
    name: 'Hộp mạch khuất E01/E02 sâu 46 & Pin khóa cứng X0 (E03)',
    ports: '1 ThingBot · UBEC 6V · PS2 · 2×18650',
    dimensionsMm: 'Hộp mạch 184×46×37 (sâu 46 như hình học, CHƯA đo mạch ThingBot thật) · Pin khóa cứng X0 tâm Y180 (z-47,5)',
    basis: 'Luật',
    summary:
      'Hộp điện tử khuất E01/E02 nằm dưới khay đuôi (cách đáy khay ≥15 mm, dây tời Y260,5 đi qua rãnh giữa 16 mm của khay): khay trượt E02 rút ra sau qua thanh P05 có vách ngăn mô-đun cho ThingBot, UBEC 6V (bắt buộc nếu 2S 8,4V vượt áp 4,8–6,6V servo), đầu thu PS2, công tắc BẬT/TẮT. Khay pin E03 nằm cực thấp tại X0, khóa cứng tâm Y180 (z-47,5) để giữ khe 8,7 mm với cánh băng về; không còn trượt cân trọng tâm.',
    criticalChecks: [
      '2S 18650 đầy 8,4V vượt định mức MG996R (6,6V), 9g (6V) & TT (6V) — kiểm tra hạ áp mạch ThingBot hoặc lắp UBEC 6V đủ dòng (đỉnh ≥5A)',
      'Cân xe bằng thước kê sau khi lắp đủ cụm: pin khóa Y180, chỉnh puly trọng tâm/móc sao cho lệch ≤ 8 mm',
      'Chừa vòng dây ≥60 mm cho khay rút sau E02, khe gió hông hộp và không dán UBEC sát vách PLA',
    ],
    failurePrevention:
      'Chỉ chốt kích thước lòng E02 sau khi đo mạch ThingBot thật + bán kính cong đầu cắm; không kẹp cứng cell 18650 trần hay để vít chạm vỏ cell.',
  },
  intake: {
    id: 'intake',
    name: 'Con lăn Ø60 & Băng 62° + tấm chắn lược va chạm (M3)',
    ports: 'M3 (Space hút / U đảo chiều)',
    dimensionsMm: 'Mút Ø60 (trục y68,2, khe 36,05) · Băng 62,0° hình học mới: trục n0 dưới y40 z+20, trên y236,0 z-84,2, tâm 222 mm, đai PU Ø4 x±106 pitch r11 vòng 513,1, 0,200 m/s (trục 174 vòng/phút), 8 cánh bước 64,1 mái chèo x±68 đầu mềm n+36 quét r36, má x±(111,5..114,5), B19 n+45 s35..196, chắn lược EVA s=215,2+0,65n n+9,5..56, máng 14° môi y234,2 z-32,3 tới z+12, rèm silicone',
    basis: 'Phải đo thật',
    summary:
      'Lõi con lăn PLA Ø34 + mút Ø60 (khe 36,05 mm), má dẫn ±116 về ±98, B13 4 răng (bỏ dải ngoài), kẹp PET x±(118..124) ngoài vùng cấm. Đai băng ra ngoài lòng bóng x±106 nên trục về n0, cánh quét r36 vừa khung (y4,0..272,1, z-120,3..+56,0, khe dây tời 6,2). M3 bỏ đồng trục: trục ra s165 n-30 (y171,6 z-84,0), đai PU Ø4 r10→r12 x-118,5, cần 208 vòng/phút (TT chưa đo); trục phụ s100 n-22 + đai hở r12→r12 + đai chéo r10→r14 mặt x+118,5, con lăn 124 vòng/phút 0,39 m/s. Gân khay z≥+6, bó dây dời khỏi x108 (trái x-119 y86, phải x+119 y50). Đỉnh băng giữ nguyên: cánh đẩy bóng dọc chắn lược EVA (chạm z-57,7 y230,9, mặt cánh rời s213,6), qua môi máng rồi trọng lực xuống khay. Biên môi +2,7 mm, ma sát/nảy chưa đo, rãnh chắn ±8 (dùng 0→+4 trước). Chi tiết docs/HINH-HOC-CUM-BONG-MOI-19-12.md.',
    criticalChecks: [
      'Không in khung băng kín — má L/R tách, trục dưới rãnh căng s-6..+2, nôi M3/trục phụ rãnh ±6; khe chặt nhất tai cánh–gờ puly 0,80 mm, coupon + đo máy trước khi in lớn',
      'Giường PET x±97, dẫn bóng x±(98..101) n+20..35; đai PU Ø4 (không GT2), giày kẹp có thể trượt pha — thử đếm trượt sau 10 bóng, đường lui chốt xuyên đai Ø2',
      'CỔNG NGUYÊN MẪU 19/12: va chạm cánh-đẩy qua trên giấy nhưng biên môi +2,7 mm mỏng, ma sát EVA/PET và nảy bóng giải chưa đo, mái chèo rút x±68 (khe nắp cassette x 2,0), dây tời z-128 khe 6,2 mm, hớt B13 và trượt giày PU chưa có bóng thật. In/cắt 1 cụm đỉnh băng + chắn + máng + đoạn khay, thử x0/±31/±78, 0,16–0,28 m/s, khay trống/4/8 bóng, 10 bóng liên tiếp trước khi in lớn; mô phỏng theo mô hình số, không phải minh chứng',
      'In test nguyên mẫu băng–khay–máng thử hút 10 lượt bóng thật trước khi in các khối lớn',
    ],
    failurePrevention:
      'Mọi bề mặt bóng trượt/ép dùng PET 0,8–1,0 mm hoặc mút mềm; không để bóng ma sát trực tiếp lên gờ lớp FDM.',
  },
  hopper: {
    id: 'hopper',
    name: 'Khung khay nguyên khối & Máng 180 lót PET (MG996R + MG90S)',
    ports: 'S1 (MG996R · 1/2), S3 (MG90S 9g · K), Lắc bóng (B)',
    dimensionsMm: 'Khay đáy PET liền dài 131 (cổ 96, phễu hẹp dần ra trước, 9 bóng một lớp + quả 10 chồng — chưa chứng minh 10 phẳng) · Máng 180 · Cửa cách miệng 48 mm',
    basis: 'Phải đo thật',
    summary:
      'Khung khay PLA nguyên khối (thành chịu va + 4 góc 2,5–3,0 mm tăng ra ngoài, khung còn lại 2,0 mm, lòng khay/đường bóng không hẹp, tháo 4 vít mở trọn bụng) lót tấm PET 0,8–1,0 mm liền mạch từ khay sang cổ 96 mm và lòng máng 180 mm. S1 dùng MG996R đen có đai GT2 tăng tốc 1,25:1 (giải quyết góc quét ~120° < 132,9°). Cửa S3 cách miệng 48 mm (túi định lượng 48 thật), trục cao 48 mm, lật 90° không thò quá miệng.',
    criticalChecks: [
      'Kiểm tra góc quét thật của MG996R trước khi in má đỡ S1 (1,25:1 GT2 hoặc 1:1 nếu đo ≥145°)',
      'Đủ 5 nấc S1 (Thu −82° / R3 9,3° / R2 25° / Cháy 42,7° / R1 44,9°), túi 48 mm & váy 13 mm',
      'Hốc MG996R 41,4×20,7 có 4 rãnh vít tai (bao tâm lỗ 48,0–49,5 mm) + sừng 25T kim loại/nhựa kèm theo (không in răng 25T bằng FDM)',
    ],
    failurePrevention:
      'Chờ lắng 0,8–1,0s rồi lùi thẳng 60–80 mm trước khi nâng máng; một màu/lượt trong khay 9 bóng một lớp + quả 10 chồng (chưa chứng minh 10 phẳng).',
  },
  flagArm: {
    id: 'flagArm',
    name: 'Tay cờ nhôm phải (S4 MG996R) & Kẹp (S2 MG90S)',
    ports: 'S4 (MG996R · 3/4), S2 (MG90S 9g · N)',
    dimensionsMm: 'Trục Y65 cao 375 trong khung (trục x−130..−94) · Tay 274 mm · Cắm 486,7/500, đu 5° 490,3/500',
    basis: 'Luật',
    summary:
      'Gốc cột PLA 3 mm bắt xuyên má sườn phải + hốc MG996R (tai vít + lò xo cân bằng bắt buộc). Tay 2 thanh nhôm 274 mm (rút 8 mm lấy dư cho cờ đu; phải đo lại lỗ cờ thật) dẫn đai GT2 20T:36T (1,8:1, tâm 71,8 mm) giữ đầu kẹp treo tự do (±12°) dùng servo 9g MG90S bánh răng kim loại. Cờ chân côn Ø22→Ø34 dài 42 mm in PLA đều chuẩn.',
    criticalChecks: [
      'Dùng sừng 25T kèm theo bắt vít M3 vào puly PLA (FDM đầu 0,4 không in được răng 25T)',
      '5 nấc S4: CHẠY 82° (~675) → LEO 60° → TIẾP CẬN 45° → TRƯỚC CẮM 26° → CẮM 10,2° (486,7/500 mm, đu 5° 490,3)',
      'Dùng MG90S kim loại cho S2 kẹp cờ để chịu va chạm nhẹ lúc rút',
    ],
    failurePrevention:
      'Bỏ gờ Ø52 ở chân cờ (vượt 503,5 > 500 mm); giữ chân trụ cột S4 bắt xuống má sườn phải bằng vít xuyên + đai ốc.',
  },
  climber: {
    id: 'climber',
    name: 'Cột nhôm 15/12 ≤600, Tời đuôi (M4) & Móc (S5 MG996R)',
    ports: 'S5 (MG996R · 5/6), M4 (Giữ T tời nâng)',
    dimensionsMm: '2 cột 15×15/12×12 (≤600) · Tang rộng 34 (16T:96T) · Nâng 70–84 mm',
    basis: 'Ước tính',
    summary:
      'Hai cột nhôm 2 đoạn (dưới 15×15×1,2, trên 12×12×1,2 chồng ≥120 mm, chốt xuyên Ø5 + kẹp R) bắt vào chân cột PLA 3 mm và giằng chéo bằng bu-lông M4 xuyên. Tay S5 hai má X±23 dùng MG996R (LEO 12° / NHẢ CÓC 2° / ĐẶT 56° / GIƠ 72°) đặt móc yên ngựa (2 con lăn Ø30 cách 70 mm) rồi rút. Tời M4 Y218,5 có tang Ø20 rộng 34 mm (gờ Ø36), cóc Ø44 & đai 6:1 (16T:96T) bọc vòng bi 2 má nhôm.',
    criticalChecks: [
      'Dây tời đi sau hộp mạch E01/E02 ở mặt phẳng Y260,5 sau thanh ngang/nhôm lên puly cần cao 518, không cắt ngang tay S5 hay xuyên khay',
      'Thử kéo tĩnh 10 kg qua cụm cột/cần/dây trước khi treo xe thật',
      'Khóa liên động: chỉ nâng M4 khi S5 về LEO 12°, S1 thu và M3 dừng',
    ],
    failurePrevention:
      'PLA rão (creep) dưới tải siết lâu: mọi điểm treo móc/cột phải truyền lực qua vít xuyên + đai ốc khóa và long đen Ø7–9.',
  },
};

export const PORT_MAPPINGS: PortMapping[] = [
  { port: 'M1', type: 'DC Motor', functionName: 'TT trái trong cassette + Bánh PLA Ø65×20', ps2Control: 'Cần LY (W/S/A/D · 0,40 m/s)', notes: 'Cassette 3 mm khóa thanh gầm giữa Ø10; đo loại TT thật (3–6V)' },
  { port: 'M2', type: 'DC Motor', functionName: 'TT phải trong cassette + Bánh PLA Ø65×20', ps2Control: 'Cần LX / R3 chậm (0,24 m/s)', notes: 'Nếu chạy thẳng 2S 8,4V qua cầu H phải giới hạn PWM' },
  { port: 'M3', type: 'DC Motor', functionName: 'Con lăn Ø60 (đai PU chéo) + Băng 62° (0,200 m/s)', ps2Control: 'R1 / Space hút · R2 / U đảo', notes: 'M3 bỏ đồng trục: trục ra s165 n-30 đai PU r10→r12 + trục phụ/đai chéo x+118,5; 3,12 cánh/s, trục băng 174 vòng/phút, M3 cần 208 vòng/phút (TT thật chưa đo, khác thì đổi puly r8/r14); U đảo nhả kẹt chắn, không ép lực' },
  { port: 'M4', type: 'DC Motor', functionName: 'Tời đuôi 2:1 (tang 34 mm) + Đai 6:1 (16T:96T), M4 dời x-59 y33 z-77', ps2Control: 'Giữ △ / T nâng · ✕ / Shift+T hạ', notes: 'Trục vòng bi 2 má nhôm; nâng ~76 mm (70–84 mm) ở ~2,7 kg' },
  { port: 'S1', type: 'Servo', functionName: 'MG996R đen · Máng 180 lót PET (+ đai 1,25:1)', ps2Control: 'D-pad ↑↓ / Phím 1–2', notes: 'Hốc 41,4×20,7 + rãnh vít tai; nguồn UBEC 6V' },
  { port: 'S2', type: 'Servo', functionName: 'MG90S 9g kim loại · Kẹp cờ lò xo đóng', ps2Control: 'Phím □ / N', notes: 'Hốc chung 23,7×13,5 + gờ ép; giữ sừng 20T/21T kèm theo' },
  { port: 'S3', type: 'Servo', functionName: 'MG90S 9g kim loại · Cửa 92×50 lật 90° (20 mm)', ps2Control: 'Phím ○ / K (xung R3 0,45 / R2 0,30 / R1 0,25s)', notes: 'Trục 48 mm trên đáy, túi 48 mm; chỉnh được' },
  { port: 'S4', type: 'Servo', functionName: 'MG996R đen · Tay cờ phải (đai 1,8:1 + lò xo)', ps2Control: 'L1/L2 / Phím 3–4', notes: '82° / 60° / 45° / 26° / 10,2° (486,7/500, đu 490,3)' },
  { port: 'S5', type: 'Servo', functionName: 'MG996R đen · Tay hai má X±23 đặt móc yên ngựa', ps2Control: 'D-pad ←→ / Phím 5–6 · Start/Q thu', notes: 'LEO 12° / NHẢ CÓC 2° / ĐẶT 56° / GIƠ 72°; L3/Select/B lắc bóng' },
];

export const INSPECTION_CHECKLIST_24: ChecklistItem[] = [
  { id: 1, category: 'Kích thước', title: 'Chiều rộng xuất phát', criterion: '≤ 300 mm (HG-1 PLA: khung 275 mm, kể chân cờ phải ~285 mm)', basis: 'Luật' },
  { id: 2, category: 'Kích thước', title: 'Chiều dài xuất phát', criterion: '≤ 300 mm (khung 265 mm; máng THU −82° miệng trong ô 300; móc THU ~292 mm)', basis: 'Luật' },
  { id: 3, category: 'Kích thước', title: 'Chiều cao xuất phát', criterion: '≤ 850 mm không tính cờ (đầu tay cờ ~675 mm; đỉnh cột nhôm ≤ 600 mm)', basis: 'Luật' },
  { id: 4, category: 'Kích thước', title: 'Mở rộng máng S1', criterion: 'Vươn trước: R3 = 421 mm (461 có râu), R2 = 406 mm, R1 = 371 mm (≤ 500 mm)', basis: 'Luật' },
  { id: 5, category: 'Kích thước', title: 'Mở rộng cắm cờ S4', criterion: 'Tư thế CẮM 10,2° = 486,7/500 mm, kể đu 5° 490,3/500', basis: 'Luật' },
  { id: 6, category: 'Kích thước', title: 'Mở rộng tay móc S5', criterion: 'Vươn lên trong khung có cữ cứng không vượt biên 500 mm', basis: 'Luật' },
  { id: 7, category: 'Điện & Luật', title: 'Mạch ThingBot & UBEC 6V', criterion: '1 mạch ThingBot trong khay trượt E02 sâu 46 mm, chưa đo mạch thật; kiểm tra UBEC 6V cho servo (2S 8,4V quá áp MG996R/9g) & hỏi BTC', basis: 'Luật' },
  { id: 8, category: 'Điện & Luật', title: 'Đầu thu PS2 & mất sóng', criterion: 'Đầu thu PS2 trong ngăn riêng không bị nhôm che; mất tín hiệu tự dừng 4 DC, giữ servo & cóc', basis: 'Luật' },
  { id: 9, category: 'Điện & Luật', title: 'Pin 2×18650', criterion: 'Đúng 2 pin 18650 (cell ~65–70 mm đo thật), thử sụt áp khi MG996R & tời M4 kéo tải', basis: 'Luật' },
  { id: 10, category: 'Điện & Luật', title: 'Khay pin E03 cân trọng tâm', criterion: 'Pin nằm thấp tại X0, KHÓA CỨNG tâm Y180 (z-47,5), đai giữ/cửa chặn, khe cánh về 8,7 mm', basis: 'An toàn' },
  { id: 11, category: 'Điện & Luật', title: 'Công tắc & khe gió hộp E01', criterion: 'Công tắc nhãn BẬT/TẮT mặt sau tới được một tay qua P05; khe gió 2 hông tránh mềm PLA (55–65°C)', basis: 'An toàn' },
  { id: 12, category: 'Điện & Luật', title: '4 DC TT trong cassette 3 mm', criterion: 'M1–M4 đúng kit; kiểm nhiệt hốc TT sau 10 phút chạy và giới hạn PWM nếu cấp 2S', basis: 'Phải đo thật' },
  { id: 13, category: 'Điện & Luật', title: '3 MG996R + 2 MG90S trong hốc', criterion: 'Hốc MG996R 41,4×20,7 (4 rãnh tai) + 9g 23,7×13,5; đo góc quét thật S1 (~133° → đai 1,25:1 nếu cần)', basis: 'Phải đo thật' },
  { id: 14, category: 'Điện & Luật', title: 'Máng dây & nhãn dây', criterion: 'Dây dời khỏi x108 (trái x-119 y86, phải x+119 y50 dưới đai chéo), chừa vòng 60 mm cho khay trượt E02, tránh đường bóng; dây tời Y260,5 qua rãnh giữa khay mạch', basis: 'An toàn' },
  { id: 15, category: 'Cơ cấu', title: 'Giàn PLA 2/3 mm, bánh & EVA', criterion: 'G01/G02/G03 in giàn bo R4–10 + ống nhôm Ø10; bánh lõi PLA Ø65×20 lốp cao su; đệm mũi EVA', basis: 'Phải đo thật' },
  { id: 16, category: 'Cơ cấu', title: 'Con lăn Ø60 (đai chéo) & băng 196', criterion: 'Khe 36,05, băng 62° trục n0 tâm 222, đai PU x±106 r11, 8 cánh 64,1 mái chèo x±68 n+36, B19 n+45, chắn EVA + máng 14° + rèm, biên môi +2,7 mm, cổng nguyên mẫu', basis: 'Phải đo thật' },
  { id: 17, category: 'Cơ cấu', title: 'Khay & máng 180 (cửa S3 90°)', criterion: 'Khay đáy z0..+108, ô 9+1 (hứa thi 8), thành sau ~y255, máng 180 lót PET; cửa S3 cách miệng 48 mm lật 90°', basis: 'Đề xuất' },
  { id: 18, category: 'Cơ cấu', title: 'Tay cờ 274 mm & sừng 25T', criterion: 'Đai GT2 20T:36T (71,8 mm) + sừng 25T kèm theo + lò xo cân bằng bắt buộc; treo tự do ±12°', basis: 'Đề xuất' },
  { id: 19, category: 'Cơ cấu', title: 'Chân cờ côn & kẹp MG90S', criterion: 'Chân côn Ø22→Ø34 dài 42 mm (không gờ Ø52); kẹp dùng MG90S bánh răng kim loại', basis: 'Sân thật V3' },
  { id: 20, category: 'Cơ cấu', title: 'Móc yên ngựa rời & con lăn Ø30', criterion: 'Tay S5 hai má X±23 (LEO 12°/NHẢ CÓC 2°); móc có 2 con lăn Ø30 rãnh R11 cách 70 mm', basis: 'Sân thật V3' },
  { id: 21, category: 'Cơ cấu', title: 'Cột 15/12, tời 34 mm & vít xuyên', criterion: 'Cột 15×15 / 12×12 (chồng ≥120, chốt Ø5), tang 34 mm + đai 6:1 (16T:96T) nâng 70–84 mm', basis: 'Ước tính' },
  { id: 22, category: 'An toàn & Hồ sơ', title: 'Coupon mẫu thử & bù co PLA', criterion: 'Đã in test coupon 30 phút (thanh 200 mm, hốc 996R/9g/TT, ngàm trượt, bi 625) trước khi in khối lớn', basis: 'An toàn' },
  { id: 23, category: 'An toàn & Hồ sơ', title: 'Chương trình & khóa liên động', criterion: 'Bật nguồn không quét, 10s xả bóng đứng yên, đóng S3 trước thu S1, S5 LEO 12° mới cho tời M4', basis: 'Luật' },
  { id: 24, category: 'An toàn & Hồ sơ', title: 'Hồ sơ đề xuất (chưa có bản BTC)', criterion: 'Phiếu 24 mục do đội đề xuất (chưa có bản gốc BTC); ghi số đo thật, trọng tâm X/Y & đồ in dự phòng', basis: 'Chưa chốt BTC' },
];

export const BTC_QUESTIONS_14: BtcQuestion[] = [
  { id: 1, question: 'Xin phiếu 24 mục kiểm tra robot gốc của Luật V4.', impact: 'Thay thế bảng tự kiểm đề xuất trước giải đấu.' },
  { id: 2, question: '“Mở rộng một chiều tối đa 500 mm” đo từ biên xuất phát hay tổng chiều dài xe (cờ hiện ở 486,7/500 mm, đu 5° 490,3)? Cờ có tính vào ô xuất phát không?', impact: 'Quyết định sống còn cho xe dài 265 mm và tay cờ 274 mm.' },
  { id: 3, question: 'Mạch ThingBot có tích hợp sẵn hạ áp 5–6V cho servo không? Nếu dùng 2S 18650 (8,4V) có được gắn thêm UBEC 6V bảo vệ MG996R & MG90S không?', impact: 'Chặn cháy servo do quá áp 2S 8,4V > định mức 4,8–6,6V và chừa ngăn UBEC trong hộp E02.' },
  { id: 4, question: 'Mặt cắt rãnh núi thật (R2 lộ ~29 mm < Ø40): phẳng không gờ hay có gờ/lõm? Cao độ R1/R2/R3 và tâm lỗ cờ 4 phía sau lắp?', impact: 'Số đo chặn bản in cuối cho má đỡ S1 (Z160/178/196) và bảng nấc.' },
  { id: 5, question: 'Cách trọng tài tính bóng nằm vắt giữa hai tầng hoặc tựa thành tầng trên?', impact: 'Chốt chiến thuật R2 (tối đa 2 lần/núi) và thứ tự đặt bóng trước hay sau cắm cờ.' },
  { id: 6, question: 'Lá cờ tự chế có giới hạn kích thước, khối lượng, vật liệu và số lượng cờ trên sân không?', impact: 'Hoàn thiện 3 lá cờ in PLA chân côn Ø34 dài 42 mm.' },
  { id: 7, question: 'Điều kiện tính Chạm / Đất / Nước: tính theo vị trí móc hay thân xe? Bánh có phải rời sàn hoàn toàn khi lên Nước?', impact: 'Chốt cách lái dọc xà khi bánh còn trên sàn rồi mới tời nâng 70–84 mm.' },
  { id: 8, question: 'Thanh xà chốt dài 1.300 hay 1.400 mm? Cao 650 mm đo tới tâm hay mặt trên ống? Vạch chia Đất/Nước ở đâu?', impact: 'Chốt lỗ lắp cần trên 2 cột nhôm (430/460/490/520/550) để đỉnh ≤ 600 mm.' },
  { id: 9, question: 'Cuối trận còn Vùng Bảo Vệ không hay chỉ leo Thang Cứu Hỏa theo V4?', impact: 'Quyết định chiến thuật 40 giây cuối trận.' },
  { id: 10, question: 'Động cơ TT có bắt buộc đúng kit (loại thẳng 2 trục/1 trục/chữ L, tỉ số 1:48 hay 1:120)? Tự in bánh lõi PLA Ø65×20 có hợp lệ không?', impact: 'Chốt hình học cassette TT trong G01 và tỉ số đai tời (14T:84T hoặc 16T:80T).' },
  { id: 11, question: 'Pin 18650 (đầu phẳng/lồi/có mạch) có giới hạn dung lượng hay được thay pin qua cửa sau E03 giữa trận không?', impact: 'Chuẩn bị 2+ bộ pin đo kích thước thật (65–70 mm) tránh sụt áp lúc tời.' },
  { id: 12, question: 'Bóng sai chỗ (−3) và thẻ vàng (−10) trừ trước hay sau hệ số thang?', impact: 'Chốt kỷ luật 1 màu/lượt trong khay 9 bóng một lớp + quả 10 chồng (chưa chứng minh 10 phẳng).' },
  { id: 13, question: 'Human Player ngoài mở Hộp Phân Phối 10s đầu còn được thao tác gì ở Khu Tiếp Tế?', impact: 'Phân vai hỗ trợ tiếp đạn/sửa nhanh nếu có.' },
  { id: 14, question: 'Đội có được đo bóng thi thật, độ lún thảm EVA và dưỡng núi trước giờ thi?', impact: 'Hiệu chuẩn khe con lăn 36 mm (dò ±2 mm), tốc độ M3 và bảng góc S1.' },
];

export const DEFAULT_NOTEBOOK_ENTRIES: NotebookEntry[] = [
  {
    id: 'nb-3d-1',
    date: '2026-12-18',
    version: 'HG-1 In 3D PLA (Khổ 300–400 mm)',
    capability: 'Thông số thiết kế PLA giàn (~2,70 kg ước) — CHỜ ĐO KIT & IN TEST COUPON',
    trials: 1,
    passes: 0,
    avgTimeSec: 0,
    mainIssue: 'Chưa đo MG996R đen (tâm lỗ/góc quét), 9g, TT vàng, mạch ThingBot/UBEC; chưa in coupon bù co 200 mm',
    nextFix: 'Đo thước kẹp tất cả linh kiện → in test coupon 30 phút → in nguyên mẫu băng–khay–máng lót PET thử bóng thật',
    tester: 'Đội kỹ thuật THCS',
  },
  {
    id: 'nb-3d-2',
    date: '2026-12-18',
    version: 'HG-1 Mạch khuất E01/E02 & Pin trượt X0',
    capability: 'Rút hộp mạch sau P05 & cân trọng tâm pin E03 (Y190–238)',
    trials: 5,
    passes: 4,
    avgTimeSec: 8.5,
    mainIssue: 'Đầu cắm mạch ThingBot + góc cong dây cần kiểm tra kỹ trong E02 và kiểm tra UBEC 6V tránh quá áp 2S 8,4V',
    nextFix: 'Kê thước cân trọng tâm ngang X = 0 ± 8 mm, dọc Y165–190 rồi khóa chốt E03 và ghi nấc pin vào sổ',
    tester: 'Đội kỹ thuật THCS',
  },
];
