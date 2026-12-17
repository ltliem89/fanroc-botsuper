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

Thông số chuẩn của ThingBot HG-1 (bản chế tạo thật):
- Kích thước xuất phát mục tiêu: rộng 275 x dài 265 x cao ~700 mm (cụm bóng ≤ 230 mm, chưa tính cờ). Luật: <= 300 x 300 mm, cao <= 850 mm.
- Mở rộng khi thi: chỉ vươn về phía trước, tay cờ <= 490 mm, máng xả R3 = 414 mm (an toàn với luật <= 500 mm).
- Khối lượng mục tiêu: <= 2,2 kg cả 2 pin 18650 trong khay và cờ.
- Động cơ DC (tối đa 4): M1 bánh trái, M2 bánh phải, M3 kéo chung con lăn Ø56 (rộng 240, 6 cánh silicone, 0,4–0,6 m/s) + băng gạt 46° (rộng 200, z25→z170, dài 202 mm, thanh gạt 18 mm) đưa bóng vào khay cao; M4 tời leo thang (tang r=12,5 mm, giữ tĩnh ~2,75 kg·cm).
- Servo (tối đa 5): S1 chỉ quay máng xả nhẹ 170 mm quanh trục z162 cách mũi 20 mm (mô-men tĩnh ~1,2 kg·cm, không nâng cả khay đầy bóng): Thu gọn / Chữa Cháy (39°, z55, vươn 112) / R1 (47°, z38, vươn 96, khe 68) / R2 (29°, z80, vươn 129, khe 59) / R3 (7°, z140, vươn 149, khe 40, tổng 414 mm); S2 kẹp cờ; S3 cửa định lượng 100 mm (hé 18–22 mm / mở ≥ 48 mm); S4 tay cờ (vươn ngoài mũi ~225 mm); S5 định vị đầu móc Ø20 mm.
- Khay chứa cao cố định 240×205 mm (đáy sau z170 → trước z152, dốc 5°, chứa 8–12 bóng) → phễu thu 240→100 mm (tránh bắc cầu) → máng lót nỉ có 2 gờ giảm tốc 3 mm. Dự phòng chính thức nếu băng gạt không đạt: gàu hớt 4 thanh dùng chính M3.
- Sân V3: 2400 x 2400 mm thảm EVA, rào cao 300 mm; 300 bóng bàn Ø40 mm (100 cam + 200 xanh); 4 núi: R1 = 15 mm (lộ 55,5), R2 = 60 mm (lộ 29 mm — rủi ro số 1 vì < Ø40, phải đo mặt cắt rãnh thật), R3 = 115 mm (lộ 48,5), Đỉnh ~195 mm (lỗ cờ Ø45 sâu 45 mm); 2 thanh xà Ø20 cao 650 mm (Đất ~430 mm, Nước ~870 mm).
- Điểm số: Cam đúng ô +5, Xanh R1/R2/R3 +5/+10/+15, Cờ +20 (+40 nếu núi đủ 3 rãnh), Bóng sai chỗ -3 (trước nhân k), Hệ số k = 1 + tổng phần leo 4 robot (Chạm +0.05, Đất +0.10, Nước +0.20, tối đa x1.8), Thẻ vàng -10, P12 leo núi lần 1 cảnh cáo sau -5.
- Quy tắc phân loại nguồn thông tin: phân biệt rõ [Luật], [Sân V3], [Đề xuất HG-1], [Tính toán], [Giả định], và [Chưa có số chính thức] — không bịa số chưa đo. `;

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
