export type SpecBasis = 'Luật' | 'Sân thật V3' | 'Đề xuất' | 'Chưa chốt BTC' | 'An toàn';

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
    name: 'Khung gầm & Hệ lái 2 bánh',
    ports: 'M1 (Trái), M2 (Phải)',
    dimensionsMm: '275 × 265 mm · Khoảng sáng gầm 12 mm',
    basis: 'Đề xuất',
    summary:
      'Khung nhôm định hình nhẹ chữ nhật gọn trong ô xuất phát 300×300 mm, 2 bánh chủ động Ø72 mm bám thảm EVA và bánh phụ bị động giữ thăng bằng.',
    criticalChecks: [
      'Nằm trọn trong dưỡng 300 × 300 mm kể cả đầu vít và dây',
      'Váy chắn quanh gầm cách sàn 7 mm chặn bóng Ø40 mm chui gầm',
      'Hai cữ mềm phía trước ngăn bánh trèo lên tầng chân núi 15 mm (chống lỗi P12)',
    ],
    failurePrevention:
      'Trọng tâm đặt thấp và hơi lùi sau trục bánh khi khay rỗng để tránh lật khi phanh gấp hoặc dựng tay móc 700 mm.',
  },
  power: {
    id: 'power',
    name: 'Cụm Điện, Pin 18650 & Mạch ThingBot',
    ports: '1 Mạch ThingBot · 2 Pin 18650 · 1 Công tắc',
    dimensionsMm: 'Đặt đáy khung · Trọng lượng tổng ≤ 2,2 kg',
    basis: 'Luật',
    summary:
      'Pin đặt trong khay cố định dưới đáy xe giúp hạ trọng tâm. Công tắc nguồn chính bố trí dễ với từ bên ngoài ô xuất phát.',
    criticalChecks: [
      'Đúng 1 mạch ThingBot và đúng 2 pin 18650 trong khay chắc chắn',
      'Tắt công tắc phải ngắt toàn bộ động cơ DC và servo',
      'Bó dây và dán nhãn M1–M4, S1–S5 ở cả hai đầu dây',
    ],
    failurePrevention:
      'Thử tải sụt áp khi chạy đồng thời 2 bánh, con lăn và tời leo lúc pin yếu; bật nguồn không tự chạy trong 10 giây đầu.',
  },
  intake: {
    id: 'intake',
    name: 'Con lăn hớt Ø56 & Băng gạt 46° (chung M3)',
    ports: 'M3 (1 DC kéo chung băng gạt + con lăn · R1 hút / R2 đảo)',
    dimensionsMm: 'Con lăn rộng 240 Ø56 · Băng rộng 200 góc 46° (z25→z170)',
    basis: 'Đề xuất',
    summary:
      'Con lăn Ø56 (6 cánh silicone) hớt bóng qua mép mica 0,5–1 mm lên băng gạt nghiêng 46° (2 đai tròn + thanh gạt cao 18 mm) đưa thẳng lên cao 170 mm vào sau khay cố định.',
    criticalChecks: [
      'Khe bóng qua dưới con lăn chỉnh 43–48 mm; tốc độ mặt 0,4–0,6 m/s để không đá bóng nảy ra',
      'M3 kéo trục băng trên, truyền đai 1:1–1:1,3 xuống con lăn; chạy bền 3 phút không nóng/sập nguồn',
      'Thử hút 10 bóng rời đạt ≥ 8 bóng vào khay, 0 kẹt dưới gầm; đống 15 bóng đạt ≥ 8 bóng/lượt',
    ],
    failurePrevention:
      'Nếu bóng không lên băng: hạ tốc độ M3 trước, rồi tăng cánh gạt và chỉnh khe 43–48 mm. Nếu băng gạt không đạt mục 8, giữ nguyên khay/máng và đổi sang gàu hớt 4 thanh dùng chính M3.',
  },
  hopper: {
    id: 'hopper',
    name: 'Khay cao cố định, Phễu 100 & Máng quay S1 / Cửa S3',
    ports: 'S1 (Quay máng nhẹ 4 nấc), S3 (Cửa định lượng 100 mm)',
    dimensionsMm: 'Khay 240×205 (z152–170, 8–12 bóng) · Máng dài 170 (trục z162)',
    basis: 'Đề xuất',
    summary:
      'Khay mica cố định trên cao (dốc đáy 5° về trước) nên S1 chỉ quay máng nhẹ (~1,2 kg·cm), không nâng cả khay đầy bóng. Phễu thu 240→100 mm, cửa S3 hé từng quả qua máng lót nỉ có 2 gờ giảm tốc 3 mm.',
    criticalChecks: [
      'Nấc S1: Thu · Chữa Cháy (39°, z55) · R1 (47°, z38, khe 68) · R2 (29°, z80, khe 59) · R3 (7°, z140, khe 40)',
      'Tổng chiều dài khi vươn R3 = 414 mm (≤ 500 mm); bánh cách chân núi 40–68 mm, không leo núi (P12)',
      'Cửa S3 mở hé 18–22 mm thả từng quả (đặc biệt R2 rộng lộ 29 mm), mở hết ≥ 48 mm khi xả Chữa Cháy',
    ],
    failurePrevention:
      'Cửa phễu rộng 100 mm (2 bóng + dư 20 mm) chống bắc cầu; luôn đóng cửa S3 trước khi thu máng S1. Đo thực tế mặt cắt rãnh núi R2 (29 mm) trước khi cắt bản cuối.',
  },
  flagArm: {
    id: 'flagArm',
    name: 'Tay cắm cờ bên & Chân cờ nút côn',
    ports: 'S4 (Tay cờ L1/L2), S2 (Kẹp cờ □)',
    dimensionsMm: 'Vươn ngoài mũi 225 mm · Tổng dài ≤ 490 mm',
    basis: 'Đề xuất',
    summary:
      'Tay đặt một bên khung để không chắn đường bóng và máng xả. Chân cờ dạng nút côn Ø38 mm cao 40 mm tự định tâm vào lỗ Ø45 sâu 45 mm trên đỉnh núi (~195 mm).',
    criticalChecks: [
      'Tổng chiều dài khi vươn hết cỡ ≤ 490 mm (an toàn dưới mức luật 500 mm)',
      'Kẹp S2 giữ chắc khi di chuyển, mở dứt khoát không kéo đổ cờ khi rút tay',
      'Có cữ cơ khí hai đầu và vạch ngắm trên mũi xe',
    ],
    failurePrevention:
      'Làm tối thiểu 3 lá cờ giống hệt nhau; không kéo dài khung quá 265 mm để tổng vươn luôn nằm gọn trong 500 mm.',
  },
  climber: {
    id: 'climber',
    name: 'Tay móc con lăn & Tời leo Thang Cứu Hỏa',
    ports: 'M4 (Tời DC △/✕), S5 (Định vị móc ←/→)',
    dimensionsMm: 'Cao 700 mm (thanh xà 650 mm Ø20) · Tang tời r = 12,5 mm',
    basis: 'Đề xuất',
    summary:
      'Servo S5 chỉ định vị đầu móc có con lăn và lẫy thụ động qua ống Ø20 mm; động cơ DC M4 kéo dây tời từ đáy khung để nâng thân robot.',
    criticalChecks: [
      'Chiều cao tư thế xuất phát ≈ 700 mm (< giới hạn luật 850 mm)',
      'Đầu móc lăn được dọc thanh xà từ đoạn Đất (~430 mm) sang Nước (~870 mm)',
      'Giữ được thân robot 30 giây khi nhả phím điều khiển',
    ],
    failurePrevention:
      'Có nấc dự phòng Chạm/Đất (+0.05/+0.10) nếu tời nâng chậm; về ô thang sớm khi còn 30–45 giây.',
  },
};

export const PORT_MAPPINGS: PortMapping[] = [
  { port: 'M1', type: 'DC Motor', functionName: 'Bánh trái', ps2Control: 'Cần trái LY', notes: 'Cân tốc độ với M2' },
  { port: 'M2', type: 'DC Motor', functionName: 'Bánh phải', ps2Control: 'Cần phải RY', notes: 'Ngược hướng để quay tại chỗ' },
  { port: 'M3', type: 'DC Motor', functionName: 'Con lăn Ø56 + Băng gạt 46°', ps2Control: 'Giữ R1 hút / R2 đảo 0,3–0,5s', notes: 'Chạy 0,4–0,6 m/s để không đá bóng' },
  { port: 'M4', type: 'DC Motor', functionName: 'Tời leo thang', ps2Control: 'Giữ △ nâng / ✕ nhả', notes: 'Khóa giữ tĩnh khi nhả phím' },
  { port: 'S1', type: 'Servo', functionName: 'Quay máng xả 170 mm', ps2Control: 'D-pad ↑ / ↓', notes: 'Thu / Chữa Cháy / R1 / R2 / R3' },
  { port: 'S2', type: 'Servo', functionName: 'Kẹp & nhả cờ', ps2Control: 'Phím □', notes: 'Chỉ mở khi chân cờ đã vào lỗ Ø45' },
  { port: 'S3', type: 'Servo', functionName: 'Cửa định lượng 100 mm', ps2Control: '○ nhấn ngắn hé / giữ lâu mở hết', notes: 'Lò xo kéo đóng khi mất nguồn' },
  { port: 'S4', type: 'Servo', functionName: 'Vươn & thu tay cờ', ps2Control: 'L1 vươn / L2 thu', notes: 'Thu gọn trước khi rời núi' },
  { port: 'S5', type: 'Servo', functionName: 'Định vị đầu móc leo', ps2Control: 'D-pad ← / →', notes: 'Không chịu tải kéo nâng thân' },
];

export const INSPECTION_CHECKLIST_24: ChecklistItem[] = [
  { id: 1, category: 'Kích thước', title: 'Chiều rộng xuất phát', criterion: '≤ 300 mm, đo cả bánh và đầu vít (HG-1: 275 mm)', basis: 'Luật' },
  { id: 2, category: 'Kích thước', title: 'Chiều dài xuất phát', criterion: '≤ 300 mm, máng S1 dựng đứng trong khung 265 mm', basis: 'Luật' },
  { id: 3, category: 'Kích thước', title: 'Chiều cao tối đa', criterion: '≤ 850 mm không tính cờ (HG-1: ~700 mm; cụm bóng ≤ 230 mm)', basis: 'Luật' },
  { id: 4, category: 'Kích thước', title: 'Mở rộng máng xả S1', criterion: 'Chỉ mở về trước, nấc R3 vươn +149 mm → tổng 414 mm (≤ 500 mm)', basis: 'Luật' },
  { id: 5, category: 'Kích thước', title: 'Mở rộng tay cờ', criterion: 'Tổng dài vươn hết ≤ 490 mm (chờ BTC chốt cách đo)', basis: 'Luật' },
  { id: 6, category: 'Kích thước', title: 'Mở rộng tay móc', criterion: 'Không vươn ngang hay thò sau ngoài hướng đã khai', basis: 'Luật' },
  { id: 7, category: 'Điện & Luật', title: 'Mạch ThingBot', criterion: 'Đúng 1 mạch điều khiển trung tâm ThingBot', basis: 'Luật' },
  { id: 8, category: 'Điện & Luật', title: 'Tay cầm PS2', criterion: 'Đúng 1 bộ điều khiển thi đấu PS2, đủ nút phản hồi', basis: 'Luật' },
  { id: 9, category: 'Điện & Luật', title: 'Pin 18650', criterion: 'Đúng 2 viên pin 18650 đặt trong khay pin chuẩn', basis: 'Luật' },
  { id: 10, category: 'Điện & Luật', title: 'Khay pin cố định', criterion: 'Pin không lăn, không tuột khi nghiêng hoặc treo robot', basis: 'Luật' },
  { id: 11, category: 'Điện & Luật', title: 'Công tắc nguồn', criterion: 'Tới được bằng một tay, tắt là ngắt toàn bộ động cơ/servo', basis: 'Luật' },
  { id: 12, category: 'Điện & Luật', title: 'Số động cơ DC', criterion: 'Không quá 4 động cơ DC (M1–M4), không gắn dư động cơ chết', basis: 'Luật' },
  { id: 13, category: 'Điện & Luật', title: 'Số lượng Servo', criterion: 'Không quá 5 servo (S1–S5)', basis: 'Luật' },
  { id: 14, category: 'Điện & Luật', title: 'Bó dây & nhãn dây', criterion: 'Không chạm bánh/băng gạt/cạnh sắc, có nhãn M1–M4, S1–S5', basis: 'Đề xuất' },
  { id: 15, category: 'Cơ cấu', title: 'Bánh & vạch ngắm mũi', criterion: 'Bánh bám EVA, cữ mềm mũi dừng đúng khe 40/59/68 mm không leo núi', basis: 'Đề xuất' },
  { id: 16, category: 'Cơ cấu', title: 'Con lăn Ø56 & băng gạt 46°', criterion: 'Khe 43–48 mm, hút ≥ 8/10 bóng rời, chạy bền 3 phút không nóng M3', basis: 'Đề xuất' },
  { id: 17, category: 'Cơ cấu', title: 'Khay cố định, phễu 100 & máng S1/S3', criterion: 'Khay z152–170 không xê dịch, S1 êm không rung, cửa S3 lò xo tự đóng', basis: 'Đề xuất' },
  { id: 18, category: 'Cơ cấu', title: 'Tay cờ & kẹp S4/S2', criterion: 'Vươn/thu mượt trong cữ cơ khí, không tự rơi cờ', basis: 'Đề xuất' },
  { id: 19, category: 'Cơ cấu', title: 'Lá cờ & chân nút côn', criterion: 'Vừa dưỡng lỗ Ø45 sâu 45 mm, đứng vững khi rút tay', basis: 'Sân thật V3' },
  { id: 20, category: 'Cơ cấu', title: 'Đầu móc leo S5', criterion: 'Qua ống Ø20 cao 650 mm, con lăn trượt êm, có lẫy giữ', basis: 'Sân thật V3' },
  { id: 21, category: 'Cơ cấu', title: 'Dây tời & tang cuốn M4', criterion: 'Dây không sờn, buộc cơ khí chắc, giữ thân 30 giây không tụt', basis: 'Đề xuất' },
  { id: 22, category: 'An toàn & Hồ sơ', title: 'Bo cạnh & đầu vít', criterion: 'Không cạnh cắt sắc, đầu vít được che chắn an toàn', basis: 'An toàn' as SpecBasis },
  { id: 23, category: 'An toàn & Hồ sơ', title: 'Chương trình thi đấu', criterion: 'Đúng phiên bản mới nhất, bật nguồn 10s đầu đứng yên, đóng S3 trước khi thu S1', basis: 'Luật' },
  { id: 24, category: 'An toàn & Hồ sơ', title: 'Hồ sơ & dự phòng', criterion: 'Engineering Notebook, pin sạc dự phòng, 3 lá cờ giống nhau, 1 bộ đai băng dự phòng', basis: 'Luật' },
];

export const BTC_QUESTIONS_14: BtcQuestion[] = [
  { id: 1, question: 'Xin phiếu 24 mục kiểm tra robot gốc của Luật V4.', impact: 'Thay thế bảng tự kiểm đề xuất trước giải đấu.' },
  { id: 2, question: '“Mở rộng một chiều tối đa 500 mm” là tổng kích thước hay phần vươn thêm?', impact: 'Chốt tay cờ 225 mm và máng S1 R3 (tổng 414 mm).' },
  { id: 3, question: 'Mặt cắt rãnh núi thật (đặc biệt R2 chỉ lộ 29 mm cho bóng Ø40): có rãnh lõm/gờ hay mặt phẳng? Cao độ R1/R2/R3 sau lắp?', impact: 'Rủi ro số 1: quyết định góc S1 (±15°), lỗ trục 150/162/175 và chiến thuật thả R2.' },
  { id: 4, question: 'Cách trọng tài tính bóng nằm vắt giữa hai tầng hoặc tựa thành tầng trên?', impact: 'Chốt tốc độ thả từng quả ở máng S1 và có cần dồn điểm sang R1/R3 không.' },
  { id: 5, question: 'Lá cờ tự chế có giới hạn kích thước, khối lượng, vật liệu không?', impact: 'Hoàn thiện 3 lá cờ thi chính thức.' },
  { id: 6, question: 'Điều kiện tính Chạm / Đất / Nước: theo vị trí móc hay thân xe? Bánh có phải rời sàn hoàn toàn?', impact: 'Chốt chiến thuật lái dọc thanh xà từ Đất sang Nước.' },
  { id: 7, question: 'Thanh xà chốt dài 1.300 hay 1.400 mm? Cao 650 mm đo tới tâm hay mặt trên ống?', impact: 'Chốt chiều cao dựng tay móc leo.' },
  { id: 8, question: 'Cuối trận còn Vùng Bảo Vệ không hay chỉ leo Thang Cứu Hỏa theo V4?', impact: 'Quyết định chiến thuật 20 giây cuối.' },
  { id: 9, question: 'Động cơ DC có bắt buộc là TT kit? Cảm biến phụ được phép tới đâu?', impact: 'Quyết định gắn công tắc hành trình hoặc cảm biến màu.' },
  { id: 10, question: 'Pin 18650 có giới hạn dung lượng, hãng, và được thay giữa trận không?', impact: 'Chuẩn bị bộ pin dự phòng hợp lệ.' },
  { id: 11, question: 'Giới hạn khối lượng robot và vật liệu khung tối đa là bao nhiêu?', impact: 'Tối ưu vật liệu nhôm/mica dưới mốc 2,2 kg.' },
  { id: 12, question: 'Bóng sai chỗ (−3) và thẻ vàng (−10) trừ trước hay sau hệ số thang?', impact: 'Chốt thứ tự ưu tiên xử lý lỗi trên sân.' },
  { id: 13, question: 'Human Player ngoài mở Hộp Phân Phối 10s đầu còn được làm gì ở Khu Tiếp Tế?', impact: 'Phân vai thành viên hỗ trợ ngoài sân.' },
  { id: 14, question: 'Đội có được đo bóng thi thật (đường kính/khối lượng), thảm EVA và dưỡng núi trước giờ thi?', impact: 'Chỉnh dung sai ±25 mm theo luật R07 trước khi cắt bản cuối.' },
];

export const DEFAULT_NOTEBOOK_ENTRIES: NotebookEntry[] = [
  {
    id: 'nb-1',
    date: '2026-12-17',
    version: 'HG-1 v0.2 (Khay cao cố định)',
    capability: 'Hút bóng rời & đống 15 bóng bằng con lăn Ø56 + băng gạt 46°',
    trials: 10,
    passes: 8,
    avgTimeSec: 5.6,
    mainIssue: 'Tốc độ con lăn > 0,7 m/s làm bóng nảy ngược ở mũi',
    nextFix: 'Giảm PWM M3 về vùng 0,4–0,6 m/s, chỉnh khe 45 mm và bo mép mica 0,8 mm',
    tester: 'Đội kỹ thuật THCS',
  },
  {
    id: 'nb-2',
    date: '2026-12-17',
    version: 'HG-1 v0.2 (Máng S1 170mm)',
    capability: 'Xả 3 bóng vào Rãnh 3 (z115) từ khe mũi 40 mm bằng nấc 7° (miệng z140)',
    trials: 10,
    passes: 7,
    avgTimeSec: 4.1,
    mainIssue: 'Thả nhanh cả cụm làm 2 quả nảy xuống R1; R2 lộ 29 mm cần kiểm dưỡng thật',
    nextFix: 'Lót nỉ + 2 gờ giảm tốc 3 mm ở 1/3 cuối máng, mở hé S3 từng quả một',
    tester: 'Đội kỹ thuật THCS',
  },
];
