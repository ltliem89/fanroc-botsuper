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

Thông số chốt bản cắt laser mica/nhôm đã kiểm định 2 vòng của ThingBot HG-1 (lưu ý rõ chưa chế tạo thật — chỗ nào là số ước phải nói rõ "phải đo thật"):
- Kích thước xuất phát: khung rộng 275 × dài 265 mm (kể chân cờ bên phải rộng ~285 mm) × cao ~675 mm (đầu tay cờ; đỉnh cột ≤ 600 mm, máng thu Y16 Z340, móc thu ≤ ~292 mm cần đo thật). Luật: <= 300 x 300 mm, cao <= 850 mm.
- Mở rộng khi thi: chỉ vươn về phía trước, cắm cờ = 494,5/500 mm (KHÔNG dùng gờ Ø52 vì sẽ vượt 503,5 > 500), máng R3 = 421 mm (461 nếu gắn râu căn), R2 = 406, R1 = 371 mm.
- Khối lượng ước tính: ~3,09 kg cả 2 pin 18650, cờ và 10 bóng (trọng tâm ước Y151 Z165; bỏ mốc 2,2 kg vì giữ khung 2 má mica 3 mm + khay mica trong 2 mm).
- Khung & lái (M1 trái, M2 phải): 2 má sườn mica 3 mm khoét 3 cửa sổ + ống nhôm + ke L (không ngàm chịu lực); bánh Ø65 rộng ≤20 mm trục Y175, 4 caster bi Ø25–30, gầm Z12, đệm cữ mũi Y0 (X±126); tốc độ hút 0,25–0,40 m/s, chạy 0,45–0,55 m/s.
- Cụm hút & băng (chung M3): con lăn mềm Ø60 rộng 240 trục Y38 Z66 (khe dưới con lăn 36 mm, KHÔNG gân nhô ngoài Ø60 vì hở cánh băng chỉ 4,1 mm) + tấm hớt PET B13 3 rãnh + băng cánh lược 52,0° (puly Ø20 trục Y102 Z40 → Y216 Z186, 8 cánh cao 25 mm bước ~54, tấm chắn B19 khe 46–50) + mui cong PET/PP B10 hất bóng về trước. Tỉ số con lăn:băng ~1,15:1 (phải đo M3 thật).
- Khay cao cố định, phễu & máng 180 mm (S1/S3): khay trong lòng 230 đáy dốc 7,2° (trước Z163 → sau Z189), cửa sổ mở hẳn ra sau, chứa thực tế 8–10 bóng MỘT MÀU mỗi lượt. Phễu bất đối xứng 30°/45° → cổ 96 mm + mũi chia dòng B18 + phím lắc bóng (B / L3). Máng mica trơn dài 180 mm (KHÔNG nỉ, KHÔNG gờ), trục Z160 (lỗ 160/178/196), cửa S3 đặt GẦN MIỆNG (tấm cửa cách miệng 20 mm, tâm bóng 40 mm, không mở hé <42 mm, định lượng bằng xung K) + váy chắn thả 13 mm tạo túi 48 mm. 5 nấc S1: Thu gọn (−88°) / Rãnh 3 (9,3°, Z131, khe 71, v=0,26 m/s) / Rãnh 2 (25,0°, Z84, khe 105, v=0,44 m/s, lộ 29 mm chỉ có cửa sổ ổn định ~9 mm) / Chữa Cháy (42,7°, Z38, v=0,56 m/s) / Rãnh 1 (44,9°, Z33, khe 98, v=0,57 m/s).
- Tay cờ bên phải (S4 1,8:1 GT2, S2 kẹp lò xo đóng): trục Y65 Z375, tay dài 282 mm, đầu kẹp treo tự do giảm chấn (±12°) giữ cờ luôn thẳng đứng, chân côn Ø22→Ø34 dài 42 mm chạm đáy lỗ Ø45. Nấc: CHẠY 82° / LEO 60° / TIẾP CẬN 45° / TRƯỚC CẮM 26° / CẮM 10,2°.
- Leo thang (S5 đặt móc, M4 tời): 2 cột nhôm 12×12 lồng 2 đoạn tại Y248 (đỉnh ≤ 600 mm), giằng chéo xuống Y112 Z70, cần ngắn đưa puly trên trọng tâm Y151. Tay S5 (THU 28° / RÚT 35° / ĐẶT 56° / GIƠ 72°) đặt móc yên ngựa rời (2 con lăn rãnh Ø24 + lẫy lò xo) lên xà Ø20 Z650 rồi RÚT; dây tời đi qua khe đuôi 11 mm (không qua khay/mui) + ròng rọc động 2:1 + đai GT2 6:1 + cóc hãm Ø44 nâng 70–84 mm trong ~8–9 giây. Lái dọc xà sang Nước khi bánh còn trên sàn & dây căng nhẹ, dừng rồi mới nâng.
- Quy tắc phân loại nguồn thông tin: phân biệt rõ [Luật], [Sân V3], [Ước tính], [Tính toán], và [Phải đo thật] — tuyệt đối không bịa số hay cam kết phần cứng đã chạy thử. `;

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
