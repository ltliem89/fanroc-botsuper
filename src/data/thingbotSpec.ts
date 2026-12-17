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

export const ROBOT_SUBSYSTEMS: Record<string, RobotSubsystemSpec> = {
  chassis: {
    id: 'chassis',
    name: 'Khung mica 3 mm & Hệ lái Ø65',
    ports: 'M1 (Trái), M2 (Phải)',
    dimensionsMm: '275 × 265 mm (kể cờ ~285 mm) · Gầm Z12 · Ước ~3,09 kg',
    basis: 'Ước tính',
    summary:
      'Hộp mở mũi gồm 2 má sườn mica 3 mm khoét 3 cửa sổ, kéo bằng ống nhôm + ke L (không ngàm chịu lực). Bánh Ø65 rộng ≤20 mm trục Y175, 4 caster bi Ø25–30, trọng tâm ước Y151 Z165 (~3,09 kg cả pin/cờ/10 bóng, phải đo thật khi có kit).',
    criticalChecks: [
      'Nằm trọn trong ô xuất phát: rộng 275 (kể cờ ~285) × dài 265 × cao ~675 mm (< 300×300×850)',
      'Đệm cữ mũi Y0 (X±126, Z6–24) dừng trước chân núi 15 mm, không chắn miệng hút 234 mm',
      'Thử quay tại chỗ đủ tải 3,1 kg trên thảm EVA (phải đo thật bánh & TT kit)',
    ],
    failurePrevention:
      'Siết vít M3 hai ngón tay qua vòng đệm Ø7–9 chống nứt mica; kiểm tra chiều rộng bánh kit (nếu >22 mm phải chỉnh thiết kế trước khi cắt bản cuối).',
  },
  power: {
    id: 'power',
    name: 'Điện, Pin 18650 & Mạch ThingBot',
    ports: '1 Mạch ThingBot · 2 Pin 18650 · 1 Công tắc',
    dimensionsMm: 'Đáy sau K02/K12 · Khối lượng tổng ~3,09 kg (ước tính)',
    basis: 'Luật',
    summary:
      'Pin nằm thấp giữa đáy sau K02, mạch ThingBot trên tấm K12 tháo nhanh bằng 4 vít. Công tắc chính nhãn BẬT/TẮT với được một tay từ ngoài ô xuất phát, mọi dây ngoài đường bóng và khe tời.',
    criticalChecks: [
      'Đúng 1 mạch ThingBot và 2 pin 18650 cố định chắc, không tự gắn mạch phụ khi chưa hỏi BTC',
      'Khóa liên động: mất tay cầm dừng 4 DC, giữ servo & cóc; bật nguồn không tự quét servo',
      'Đo sụt áp thật khi chạy đồng thời M4 tời nâng (đỉnh ~4,5–5,5 A) lúc pin yếu',
    ],
    failurePrevention:
      'Bó dây và dán nhãn M1–M4, S1–S5 ở hai đầu; mang tối thiểu 2 bộ pin đã thử tải và đánh số.',
  },
  intake: {
    id: 'intake',
    name: 'Con lăn Ø60 & Băng cánh lược 52° (M3)',
    ports: 'M3 (Space hút / U đảo chiều)',
    dimensionsMm: 'Con lăn Ø60 rộng 240 (Y38 Z66, khe 36) · Băng 52,0° (8 cánh cao 25)',
    basis: 'Phải đo thật',
    summary:
      'Con lăn mềm Ø60 kéo bóng chui DƯỚI nó (khe 36 mm) qua tấm hớt PET B13 có 3 rãnh cánh vào băng cánh lược 52° (puly Ø20, trục Y102 Z40 → Y216 Z186, 8 cánh cao 25 bước ~54, tấm chắn trên khe 46–50). Mui cong PET/PP B10 hất bóng về trước xuống khay.',
    criticalChecks: [
      'Không gắn gân cứng nhô quá Ø60 vì khoảng hở tâm-cánh chỉ 4,1 mm ở Z66 (1,5 mm ở Z58)',
      'Tốc độ mặt con lăn 0,7–0,9 m/s, xe lái hút 0,25–0,40 m/s; tỉ số con lăn : băng ~1,15:1 (phải đo M3 thật)',
      'Thử nguyên mẫu B13 + cửa sổ khay + mui cong B10 trước khi cắt mica bản cuối',
    ],
    failurePrevention:
      'Nếu bóng nảy ngược ở mũi: giảm tốc M3 và làm lớp mút mềm hơn, không tăng tốc. Nếu băng gạt không đạt cổng thử, giữ khay/máng và chuyển sang gàu hớt 4 thanh dùng chính M3.',
  },
  hopper: {
    id: 'hopper',
    name: 'Khay cao cố định, Phễu 96 & Máng 180 mm (S1/S3)',
    ports: 'S1 (1/2 nấc máng), S3 (K xung cửa), Lắc bóng (B)',
    dimensionsMm: 'Khay Z163→Z189 (7,2°, 8–10 bóng) · Máng 180 (Z160) · Túi 48 / Váy 13',
    basis: 'Phải đo thật',
    summary:
      'Khay mica trong 2 mm cố định có cửa sổ mở ra sau (mui cong B10 làm thành sau), chứa thực tế 8–10 bóng một màu mỗi lượt. Phễu bất đối xứng 30°/45° → cổ 96 mm + mũi chia dòng B18. Máng mica trơn 180 mm (không nỉ, không gờ) có cửa S3 đặt GẦN MIỆNG (cách 20 mm, tâm bóng 40 mm) và váy chắn thả 13 mm tạo túi đặt bóng 48 mm.',
    criticalChecks: [
      '5 nấc S1: Thu gọn (−88°) → Rãnh 3 (9,3°, miệng Z131, khe 71) → Rãnh 2 (25,0°, Z84, khe 105) → Chữa Cháy (42,7°, Z38) → Rãnh 1 (44,9°, Z33, khe 98)',
      'Hạ máng chậm, bấm K tạo xung 1–2 bóng (v ra 0,26–0,57 m/s), chờ lắng 0,8–1,0s rồi lùi thẳng 60–80 mm trước khi nâng máng',
      'Kiểm tra bắc cầu cổ 96 mm và dùng phím B (L3) lắc nhẹ; R2 mặt lộ 29 mm (~9 mm cửa sổ ổn định) phải đo núi thật',
    ],
    failurePrevention:
      'Đặt tối đa 2 lần R2 mỗi núi (tựa thành tầng 3); một màu mỗi lượt để tránh phạt −3 điểm/quả sai chỗ.',
  },
  flagArm: {
    id: 'flagArm',
    name: 'Tay cờ bên phải (S4) & Đầu treo tự do (S2)',
    ports: 'S4 (3/4 vươn/thu), S2 (N mở kẹp cờ)',
    dimensionsMm: 'Trục Y65 Z375 · Tay 282 mm · Vươn cắm 494,5 / 500 mm',
    basis: 'Luật',
    summary:
      'Tay 2 thanh nhôm bên phải dẫn động đai GT2 1,8:1 (20T:36T) + lò xo cân bằng. Đầu kẹp treo tự do giảm chấn giữ cờ luôn thẳng đứng, chân côn Ø22→Ø34 dài 42 mm chạm đáy lỗ Ø45 sâu 45 mm — KHÔNG làm gờ Ø52 vì sẽ thành 503,5 > 500 mm.',
    criticalChecks: [
      '5 nấc S4: CHẠY 82° (~675 cao) → LEO 60° → TIẾP CẬN 45° → TRƯỚC CẮM 26° → CẮM 10,2° (494,5/500 mm)',
      'Cữ cứng cơ khí không cho điểm treo vượt quá giới hạn 500 mm và giữ đung đưa đầu kẹp trong ±12°',
      'Chỉnh xe theo vạch ngắm dọc mặt phẳng tay cờ bên phải; chân cờ côn bắt được lệch ±11,5 mm (< 1,5°)',
    ],
    failurePrevention:
      'Chờ 0,5s sau khi chạm đáy lỗ mới mở kẹp S2, nhấc chậm 40 mm đầu rồi về CHẠY và lùi thẳng; đo tâm lỗ thật 4 phía núi trước khi cắt bản cuối.',
  },
  climber: {
    id: 'climber',
    name: 'Cột lồng ≤600, Móc yên ngựa rời (S5) & Tời 2:1 (M4)',
    ports: 'S5 (5/6 đặt móc), M4 (Giữ T tời nâng)',
    dimensionsMm: '2 cột Y248 (đỉnh ≤600) · Cần Y151 · Nâng 70–84 mm (~8–9s)',
    basis: 'Ước tính',
    summary:
      'Hai cột nhôm 12×12 lồng 2 đoạn tại Y248 (đỉnh = cần+40, tối đa 600, KHÔNG cột cố định 700–850) có giằng chéo xuống Y112 Z70 và cần ngắn đặt puly trên trọng tâm Y151. Tay S5 đặt móc yên ngựa (2 con lăn rãnh Ø24 + lẫy lò xo) lên xà Ø20 rồi RÚT chạng ba; dây tời qua khe đuôi 11 mm + puly đổi hướng + ròng rọc động 2:1 + đai GT2 6:1 + cóc hãm Ø44.',
    criticalChecks: [
      'S5 có 4 nấc: THU 28° (nằm trong ~292 mm) → RÚT 35° → ĐẶT 56° → GIƠ 72°; tời chỉ nâng khi S5 đã RÚT và máng/M3 dừng',
      'Dây tời không chạm khay/mui (qua khe đuôi Y256); bánh cóc lò xo giữ treo khi ngắt điện',
      'Lái dọc xà từ Đất sang Nước khi bánh còn chạm sàn & dây căng nhẹ, dừng hẳn rồi nâng ~75 mm (phải đo kit thật)',
    ],
    failurePrevention:
      'Còn dưới 15 giây hoặc TT yếu thì đặt móc lên xà lấy điểm Chạm (+0,05); không đứng dưới xe đang treo.',
  },
};

export const PORT_MAPPINGS: PortMapping[] = [
  { port: 'M1', type: 'DC Motor', functionName: 'Bánh trái Ø65', ps2Control: 'Cần LY (W/S/A/D + Shift chậm)', notes: 'Bánh rộng ≤20 mm, chạy hút 0,25–0,40 m/s' },
  { port: 'M2', type: 'DC Motor', functionName: 'Bánh phải Ø65', ps2Control: 'Cần RY (W/S/A/D + R3 chậm)', notes: 'Kiểm quay tại chỗ đủ tải 3,1 kg trên EVA' },
  { port: 'M3', type: 'DC Motor', functionName: 'Con lăn Ø60 + Băng 52° (8 cánh 25 mm)', ps2Control: 'R1 / Space hút · R2 / U đảo', notes: 'Tỉ số con lăn:băng ~1,15:1; đo TT thật' },
  { port: 'M4', type: 'DC Motor', functionName: 'Tời 2:1 + Đai GT2 6:1 + Cóc Ø44', ps2Control: 'Giữ △ / T nâng · ✕ hạ (có cóc)', notes: 'Chỉ tời khi S5 đã RÚT, S1 thu, M3 dừng' },
  { port: 'S1', type: 'Servo', functionName: 'Máng mica trơn 180 mm (Z160)', ps2Control: 'D-pad ↑↓ / Phím 1–2', notes: 'Thu −88° / R3 9,3° / R2 25° / Cháy 42,7° / R1 44,9°' },
  { port: 'S2', type: 'Servo', functionName: 'Kẹp cờ lò xo đóng (treo tự do)', ps2Control: 'Phím □ / N', notes: 'Lò xo luôn giữ đóng, S2 chỉ mở tại CẮM' },
  { port: 'S3', type: 'Servo', functionName: 'Cửa gần miệng máng (cách 20 mm)', ps2Control: 'Phím ○ / K (xung ngắn/giữ dài)', notes: 'Không mở hé <42 mm; mở hết khe 48–55 mm' },
  { port: 'S4', type: 'Servo', functionName: 'Tay cờ bên phải 282 mm (đai 1,8:1)', ps2Control: 'L1/L2 / Phím 3–4', notes: 'CHẠY 82° / LEO 60° / TIẾP 45° / TRƯỚC 26° / CẮM 10,2°' },
  { port: 'S5', type: 'Servo', functionName: 'Tay đặt móc yên ngựa rời', ps2Control: 'D-pad ←→ / Phím 5–6', notes: 'THU 28° / RÚT 35° / ĐẶT 56° / GIƠ 72°; có L3/B lắc bóng' },
];

export const INSPECTION_CHECKLIST_24: ChecklistItem[] = [
  { id: 1, category: 'Kích thước', title: 'Chiều rộng xuất phát', criterion: '≤ 300 mm (HG-1: khung 275 mm, kể chân cờ bên phải ~285 mm)', basis: 'Luật' },
  { id: 2, category: 'Kích thước', title: 'Chiều dài xuất phát', criterion: '≤ 300 mm (HG-1: khung 265 mm; máng THU −88° miệng Y16; móc THU ≤298 mm phải đo thật)', basis: 'Luật' },
  { id: 3, category: 'Kích thước', title: 'Chiều cao xuất phát', criterion: '≤ 850 mm không tính cờ (HG-1: ~675 mm đầu tay cờ; đỉnh cột ≤ 600 mm)', basis: 'Luật' },
  { id: 4, category: 'Kích thước', title: 'Mở rộng máng S1', criterion: 'Chỉ vươn trước: R3 = 421 mm (461 nếu gắn râu căn), R2 = 406 mm, R1 = 371 mm (≤ 500 mm)', basis: 'Luật' },
  { id: 5, category: 'Kích thước', title: 'Mở rộng cắm cờ S4', criterion: 'Tổng chiều dài tư thế CẮM 10,2° = 494,5 / 500 mm (dư 5,5 mm, KHÔNG gờ Ø52)', basis: 'Luật' },
  { id: 6, category: 'Kích thước', title: 'Mở rộng tay móc S5', criterion: 'Chỉ vươn lên trong khung; có cữ cứng không vượt quá biên 500 mm', basis: 'Luật' },
  { id: 7, category: 'Điện & Luật', title: 'Mạch ThingBot', criterion: 'Đúng 1 mạch điều khiển trung tâm ThingBot, không gắn BEC/mạch phụ ngoài luật', basis: 'Luật' },
  { id: 8, category: 'Điện & Luật', title: 'Tay cầm PS2', criterion: 'Đúng 1 tay cầm PS2 thi đấu, mất kết nối tự dừng 4 DC và giữ servo/cóc', basis: 'Luật' },
  { id: 9, category: 'Điện & Luật', title: 'Pin 18650', criterion: 'Đúng 2 viên pin 18650, thử sụt áp khi tời M4 dưới tải ~3,1 kg', basis: 'Luật' },
  { id: 10, category: 'Điện & Luật', title: 'Khay pin cố định', criterion: 'Pin nằm thấp ở đáy sau K02 có dây rút giữ chắc khi treo nghiêng', basis: 'Luật' },
  { id: 11, category: 'Điện & Luật', title: 'Công tắc nguồn', criterion: 'Nhãn BẬT/TẮT rõ, với một tay từ ngoài ô xuất phát, tắt ngắt toàn bộ DC/servo', basis: 'Luật' },
  { id: 12, category: 'Điện & Luật', title: 'Số động cơ DC', criterion: 'Tối đa 4 động cơ DC (M1–M4), đúng loại kit BTC cho phép (phải đo thật)', basis: 'Luật' },
  { id: 13, category: 'Điện & Luật', title: 'Số lượng Servo', criterion: 'Tối đa 5 servo (S1–S5), đo góc quét thật (S1 ~133°, S4 ~130°)', basis: 'Luật' },
  { id: 14, category: 'Điện & Luật', title: 'Bó dây & nhãn dây', criterion: 'Dây ghi nhãn 2 đầu, ngoài đường bóng/băng/khe dây tời 11 mm ở đuôi', basis: 'An toàn' },
  { id: 15, category: 'Cơ cấu', title: 'Bánh Ø65 & đệm cữ Y0', criterion: 'Bánh rộng ≤20 mm, gầm Z12, 4 caster bi Ø25–30, quay tại chỗ 3,1 kg được trên EVA', basis: 'Phải đo thật' },
  { id: 16, category: 'Cơ cấu', title: 'Con lăn Ø60 & băng 52°', criterion: 'Khe dưới con lăn 36 mm (không gân nhô ngoài Ø60), tấm hớt B13 3 rãnh, 8 cánh 25 mm', basis: 'Phải đo thật' },
  { id: 17, category: 'Cơ cấu', title: 'Khay 7,2°, phễu 96 & máng 180', criterion: 'Khay Z163→Z189 chứa 8–10 bóng 1 màu; cửa S3 cách miệng 20 mm + váy 13 mm tạo túi 48 mm', basis: 'Đề xuất' },
  { id: 18, category: 'Cơ cấu', title: 'Tay cờ 282 mm & treo tự do', criterion: 'Đai GT2 1,8:1, khớp treo ±12° giữ cờ thẳng đứng, vạch ngắm mặt phẳng X+130', basis: 'Đề xuất' },
  { id: 19, category: 'Cơ cấu', title: 'Chân cờ côn Ø22→Ø34', criterion: 'Chân dài 42 chạm đáy lỗ Ø45 sâu 45 mm (không gờ Ø52), đứng vững sau khi rút S2', basis: 'Sân thật V3' },
  { id: 20, category: 'Cơ cấu', title: 'Móc yên ngựa rời & con lăn Ø24', criterion: 'S5 đặt móc lên xà Ø20 (Z650) rồi RÚT; 2 con lăn rãnh lăn dọc xà khi dây căng nhẹ', basis: 'Sân thật V3' },
  { id: 21, category: 'Cơ cấu', title: 'Tời 2:1 + đai 6:1 + cóc Ø44', criterion: 'Dây đi sau qua khe 11 mm lên puly cần Y151, nâng 70–84 mm (~8–9s), giữ treo 30s', basis: 'Ước tính' },
  { id: 22, category: 'An toàn & Hồ sơ', title: 'Bo cạnh, vòng đệm & vít', criterion: 'Bo góc mica ≥r6, long đen Ø7–9 mọi chỗ, siết 2 ngón tay không nứt, không đứng dưới xe treo', basis: 'An toàn' },
  { id: 23, category: 'An toàn & Hồ sơ', title: 'Chương trình & khóa liên động', criterion: 'Bật nguồn không quét, 10s xả bóng đứng yên, đóng S3 trước thu S1, S5 RÚT mới cho tời M4', basis: 'Luật' },
  { id: 24, category: 'An toàn & Hồ sơ', title: 'Hồ sơ, 3 lá cờ & đồ dự phòng', criterion: 'Engineering Notebook ghi số đo thật, 2 bộ pin đã thử, 3 lá cờ, 1 bộ cánh/đai/TT dự phòng', basis: 'Luật' },
];

export const BTC_QUESTIONS_14: BtcQuestion[] = [
  { id: 1, question: 'Xin phiếu 24 mục kiểm tra robot gốc của Luật V4.', impact: 'Thay thế bảng tự kiểm đề xuất trước giải đấu.' },
  { id: 2, question: '“Mở rộng một chiều tối đa 500 mm” đo từ biên xuất phát hay tổng chiều dài xe (cờ hiện ở 494,5/500 mm)? Cờ có tính vào ô xuất phát không?', impact: 'Quyết định sống còn cho xe dài 265 mm và tay cờ 282 mm.' },
  { id: 3, question: 'Mặt cắt rãnh núi thật (R2 lộ ~29 mm < Ø40): phẳng không gờ hay có gờ/lõm? Cao độ R1/R2/R3 và tâm lỗ cờ 4 phía sau lắp?', impact: 'Số đo chặn bản cắt cuối cho lỗ trục máng S1 (Z160/178/196) và bảng nấc.' },
  { id: 4, question: 'Cách trọng tài tính bóng nằm vắt giữa hai tầng hoặc tựa thành tầng trên?', impact: 'Chốt chiến thuật R2 (tối đa 2 lần/núi) và thứ tự đặt bóng trước hay sau cắm cờ.' },
  { id: 5, question: 'Lá cờ tự chế có giới hạn kích thước, khối lượng, vật liệu và số lượng cờ trên sân không?', impact: 'Hoàn thiện 3 lá cờ chân côn Ø34 dài 42 mm.' },
  { id: 6, question: 'Điều kiện tính Chạm / Đất / Nước: tính theo vị trí móc hay thân xe? Bánh có phải rời sàn hoàn toàn khi lên Nước?', impact: 'Chốt cách lái dọc xà khi bánh còn trên sàn rồi mới tời nâng 70–84 mm.' },
  { id: 7, question: 'Thanh xà chốt dài 1.300 hay 1.400 mm? Cao 650 mm đo tới tâm hay mặt trên ống? Vạch chia Đất/Nước ở đâu?', impact: 'Chốt lỗ lắp cần trên 2 cột nhôm (430/460/490/520/550) để đỉnh ≤ 600 mm.' },
  { id: 8, question: 'Cuối trận còn Vùng Bảo Vệ không hay chỉ leo Thang Cứu Hỏa theo V4?', impact: 'Quyết định chiến thuật 40 giây cuối trận.' },
  { id: 9, question: 'Động cơ TT có bắt buộc đúng kit (tỉ số 1:48 hay 1:120)? Cảm biến phụ/râu căn mềm có được phép không?', impact: 'Chốt tỉ số đai tời (14T:84T hoặc 16T:80T), bánh Ø65 và râu căn máng.' },
  { id: 10, question: 'Pin 18650 có giới hạn dung lượng, dòng xả hay được thay giữa trận không?', impact: 'Chuẩn bị 2+ bộ pin tránh sụt áp lúc tời 3,09 kg.' },
  { id: 11, question: 'Có giới hạn khối lượng tối đa không (bản khung mica 3 mm hoàn chỉnh ước ~3,09 kg)?', impact: 'Kiểm định cấu hình 3,09 kg so với đường nhẹ nếu luật siết cân nặng.' },
  { id: 12, question: 'Bóng sai chỗ (−3) và thẻ vàng (−10) trừ trước hay sau hệ số thang?', impact: 'Chốt kỷ luật 1 màu/lượt trong khay 8–10 bóng.' },
  { id: 13, question: 'Human Player ngoài mở Hộp Phân Phối 10s đầu còn được thao tác gì ở Khu Tiếp Tế?', impact: 'Phân vai hỗ trợ tiếp đạn/sửa nhanh nếu có.' },
  { id: 14, question: 'Đội có được đo bóng thi thật, độ lún thảm EVA và dưỡng núi trước giờ thi?', impact: 'Hiệu chuẩn khe con lăn 36 mm (dò ±2 mm), tốc độ M3 và bảng góc S1.' },
];

export const DEFAULT_NOTEBOOK_ENTRIES: NotebookEntry[] = [
  {
    id: 'nb-v3-1',
    date: '2026-12-17',
    version: 'HG-1 Laser Mica v1.0 (Tích hợp 2 vòng kiểm định)',
    capability: 'Thông số chốt lý thuyết — CHỜ ĐO THẬT kit, núi & nguyên mẫu B13/B10',
    trials: 1,
    passes: 0,
    avgTimeSec: 0,
    mainIssue: 'Chưa cắt thật: cần đo bánh kit (≤20 mm?), mô-men/vòng quay TT, mặt cắt R2 và tâm lỗ cờ',
    nextFix: 'Cắt miếng thử kerf 50×50 + dựng nguyên mẫu con lăn Ø60 / tấm hớt B13 / băng 52° / mui B10',
    tester: 'Đội kỹ thuật THCS',
  },
  {
    id: 'nb-v3-2',
    date: '2026-12-17',
    version: 'HG-1 Mô phỏng mục tiêu đặt bóng & tời',
    capability: 'Kiểm tra túi 48 mm (cửa cách miệng 20 mm, váy 13 mm) & tời 2:1 + đai 6:1 ở ~3,09 kg',
    trials: 10,
    passes: 8,
    avgTimeSec: 8.8,
    mainIssue: 'Rãnh 2 lộ 29 mm chỉ có cửa sổ ổn định ~9 mm; nâng máng trước khi lùi 60–80 mm làm rơi bóng',
    nextFix: 'Chờ lắng 0,9s sau xung cửa K → lùi thẳng trước rồi mới bấm nâng máng; kiểm tra quay tại chỗ trên EVA',
    tester: 'Đội kỹ thuật THCS',
  },
];
