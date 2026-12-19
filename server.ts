import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = Number(process.env.PORT) || 3000;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const SYSTEM_INSTRUCTION = `Bạn là Kỹ sư trưởng cố vấn chế tạo robot ThingBot HG-1 cho đội học sinh THCS tham gia giải FANROC 2026-2027.
Hãy trả lời bằng tiếng Việt kỹ thuật rõ ràng, ngắn gọn, có số đo và lý do vật lý/luật thi đấu cụ thể.

Thông số chốt bản IN 3D PLA khổ bàn 300–400 mm của ThingBot HG-1 (lưu ý rõ chưa in thật/chưa CAD chi tiết — chỗ nào là số ước phải nói rõ "phải đo thật" & phải qua test coupon + nguyên mẫu):
- Kích thước & khối lượng ước: khung 275 × 265 mm (kể chân cờ phải ~285 mm) × cao ~675 mm (đỉnh cột nhôm ≤ 600 mm). Bản giàn PLA dùng ~1,02–1,08 kg nhựa (dự phòng 1,3 kg), xe hoàn chỉnh ước ~2,70 kg (2,60–2,90 kg, nhẹ hơn mica 3,09 kg; phải cân thật). Thời gian in ước ~80–95h máy thường (~35–50h máy nhanh). Luật: <= 300 x 300 x 850 mm, mở rộng <= 500 mm (cắm cờ 486,7/500 mm trên giấy, đu ~493, chưa đo lỗ cờ).
- Kết cấu in giàn PLA (không in tấm đặc, PLA thấp nhất 2,0 mm, không dùng 1,5 mm: 2,0 mm = 5 wall nắp/che/vách/máng/hộp, má sườn và thành/góc khay chịu va 2,5–3,0 mm, 3,0 mm = 7 wall vành gầm/ray hông/cassette TT/má băng/tai máng/giá cột-tời/gốc tay cờ-móc/giá MG996R, boss trục-vít-gối bi 4–6 mm, gân chéo cao 8–12 mm dày 2,0 mm và gân tam giác, đầu 0,4; tấm hớt/lót PET giữ mỏng, miệng hút trống và đường bóng không hẹp): Gầm nguyên khối G01 (275×265, kèm brim 8 mm = 291×281 vừa bàn 300 mm) có thanh gầm giữa xỏ ống nhôm Ø10 nối 2 cassette TT L/R tháo 5 phút; hai má sườn giàn G02/G03 nguyên mỗi bên; thanh sau P05 tháo nhanh; bánh lõi PLA Ø65 rộng ≤20 mm bọc lốp cao su đen; đệm mũi/góc bằng EVA hy sinh (không in PLA).
- Điện tử khuất & Pin cân trọng tâm: Hộp điện tử E01/E02 dưới khay đuôi (vùng dự kiến Y198–262, X−92..+92, Z48–108, hở đáy khay ≥15 mm, né dây tời Y256): khay trượt E02 rút sau qua P05 có lưới rãnh 10 mm chia ngăn ThingBot, UBEC 6V (2S 18650 đầy 8,4V vượt áp MG996R 4,8–6,6V / 9g 6V / TT 6V), đầu thu PS2, công tắc BẬT/TẮT. Khay pin 2×18650 E03 nằm thấp giữa tâm X0 (Z16–40), KHÓA CỨNG tâm z−47,5 từ 19/12 (cánh băng về quét, khe 8,7 mm; không còn trượt cân trọng tâm).
- Động cơ & Servo (4 DC + 5 servo): M1/M2 TT trong cassette; M3 con lăn Ø60 (lõi PLA Ø34 bọc mút) trục Y38 Z66 khe 36 + băng 62° hình học mới 19/12 0,200 m/s (trục n0 tâm-tâm 222, trên y236,0 z−84,2, đai PU Ø4 x±106 pitch r11, 8 cánh bước 64,1 mái chèo x±68 đầu mềm n+36 + giày kẹp đai, M3 bỏ đồng trục s165 n−30 + trục phụ/đai chéo con lăn x+118,5; docs/HINH-HOC-CUM-BONG-MOI-19-12.md) + tấm chắn lược EVA rãnh chỉnh ±8 mm + máng hứng ngắn 14° (BỎ mui B10 19/12; biên môi chỉ +2,7 mm trên giấy, bắt buộc nguyên mẫu 1 cụm trước khi in lớn) + tấm hớt PET B13; M4 tời đuôi (tang/cóc Ø44 + đai GT2 6:1 trục vòng bi 2 má nhôm). 3× MG996R đen (S1/S4/S5) trong hốc 41,4×20,7 có 4 rãnh vít tai + sừng 25T (không in răng 25T FDM); S1 mặc định có đai GT2 tăng tốc 1,25:1 nếu góc quét MG996R thật (~120°) chưa đủ 132,9°; 2× MG90S kim loại 9g (S2 kẹp cờ, S3 cửa máng) trong hốc 23,7×13,5.
- Đường bóng lót PET & Máng 180 mm: Khung khay PLA nguyên khối (234×206×68, Z163→189 dốc 7,2°, chứa 8–10 bóng 1 màu/lượt) và máng 180 mm nguyên khối đều lót tấm PET 0,8–1,0 mm trơn trong suốt (không cho bóng chạy trực tiếp trên gờ lớp FDM 0,2 mm). Cửa S3 cách miệng 20 mm + váy 13 mm tạo túi 48 mm. 5 nấc S1: Thu −88° / R3 9,3° (v=0,26 m/s, khe 71) / R2 25,0° (v=0,44 m/s, khe 105, lộ 29 mm) / Cháy 42,7° (v=0,56) / R1 44,9° (v=0,57, khe 98).
- Tay cờ & Leo thang kim loại: Tay cờ x−112 nhôm 274 mm (đai 1,8:1 + lò xo, đầu kẹp ±12°, chân côn Ø22→Ø34). 2 cột nhôm lồng 12×12 (≤600 mm) + giằng chéo + cần Y151 truyền lực qua bu-lông M4 xuyên (không treo xe bằng PLA/ren nhiệt); móc yên ngựa 2 con lăn Ø24 + ròng rọc 2:1 nâng 70–84 mm.
- Quy tắc nguồn thông tin: phân biệt rõ [Luật], [Sân V3], [Ước tính], [Tính toán], và [Phải đo thật] — nhắc học sinh đo kit thật và in coupon/nguyên mẫu trước khi in khối lớn.`;

function extractThoughtSummary(steps: unknown): string {
  if (!Array.isArray(steps)) return '';
  const parts: string[] = [];
  for (const step of steps) {
    if (
      step &&
      typeof step === 'object' &&
      (step as { type?: string }).type === 'thought' &&
      Array.isArray((step as { summary?: unknown[] }).summary)
    ) {
      const text = (step as { summary: Array<{ type?: string; text?: string }> }).summary
        .filter((c) => c && c.type === 'text' && typeof c.text === 'string')
        .map((c) => c.text)
        .join('');
      if (text.trim()) parts.push(text.trim());
    }
  }
  return parts.join('\n\n');
}

app.post('/api/advisor/analyze', async (req, res) => {
  const { question, telemetrySnapshot, preferredModel } = req.body ?? {};
  if (typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ error: 'Vui lòng nhập câu hỏi kỹ thuật.' });
    return;
  }

  let ai: GoogleGenAI;
  try {
    ai = getAiClient();
  } catch {
    res.status(503).json({
      error:
        'Chưa cấu hình GEMINI_API_KEY trong phần Settings > Secrets của AI Studio.',
    });
    return;
  }

  const contextBlock = telemetrySnapshot
    ? `\n\n[Trạng thái hiện tại trong 3D Simulator]\n${JSON.stringify(telemetrySnapshot, null, 2)}`
    : '';
  const promptInput = `${question.trim()}${contextBlock}`;

  const primaryModel =
    preferredModel === 'gemini-4-hydrogen' ? 'gemini-4-hydrogen' : 'gemini-4-carbon';

  async function runInteraction(modelName: string) {
    return ai.interactions.create({
      model: modelName,
      input: promptInput,
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: {
        thinking_level: 'high',
      },
      store: false,
    });
  }

  try {
    let usedModel = primaryModel;
    let fallbackNotice: string | null = null;
    let interaction;

    try {
      interaction = await runInteraction(primaryModel);
    } catch (err: unknown) {
      const status =
        (err as { status?: number })?.status ??
        (err as { code?: number })?.code ??
        0;
      const msg = String((err as { message?: string })?.message ?? err);
      const isPaidKeyIssue =
        primaryModel === 'gemini-4-carbon' &&
        (status === 403 ||
          status === 429 ||
          /PERMISSION_DENIED|RESOURCE_EXHAUSTED|quota|billing|paid/i.test(msg));

      if (isPaidKeyIssue) {
        usedModel = 'gemini-4-hydrogen';
        fallbackNotice =
          'Model gemini-4-carbon yêu cầu khóa API trả phí trong Settings > Secrets; đã chuyển sang gemini-4-hydrogen (với thinking_level: high).';
        interaction = await runInteraction('gemini-4-hydrogen');
      } else {
        throw err;
      }
    }

    const answer = interaction.output_text?.trim() || '';
    const thoughtSummary = extractThoughtSummary(interaction.steps);

    res.json({
      answer,
      thoughtSummary,
      modelUsed: usedModel,
      fallbackNotice,
    });
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status || 500;
    const msg = String((err as { message?: string })?.message ?? 'Lỗi gọi Gemini API');
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: msg,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ThingBot HG-1 server listening on http://localhost:${PORT}`);
  });
}

startServer();
