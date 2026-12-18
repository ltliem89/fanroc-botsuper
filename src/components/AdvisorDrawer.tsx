import React, { useState } from 'react';
import { X, Send, ChevronDown, ChevronUp, Cpu, AlertTriangle } from 'lucide-react';
import type { LiveTelemetry } from './ThingBotViewport3D';

interface AdvisorDrawerProps {
  open: boolean;
  onClose: () => void;
  telemetry: LiveTelemetry;
  selectedSubsystem: string | null;
}

interface AdvisorResponse {
  answer: string;
  thoughtSummary: string;
  modelUsed: string;
  fallbackNotice: string | null;
}

const PRESET_QUESTIONS = [
  'Tại sao bản in 3D PLA khổ 300–400 mm dùng gầm giàn G01 + cassette TT + lót PET cho khay/máng 180 thay vì in đặc?',
  'Cách kiểm tra quá áp 2S 18650 (8,4V) với MG996R/MG90S/TT, lắp UBEC 6V trong hộp trượt E02 và cân pin E03 tại X0?',
  'Vì sao máng S1 MG996R mặc định cần đai GT2 1,25:1 (~120° → 133°) và cách in test coupon hốc 41,4×20,7 trước khi in G01?',
  'Tính lực kéo tời 2:1 + đai 6:1 khi xe PLA ước ~2,70 kg, lực treo qua cột nhôm/vít xuyên và chiến thuật 3 lượt + cờ + Nước?',
];

export const AdvisorDrawer: React.FC<AdvisorDrawerProps> = ({
  open,
  onClose,
  telemetry,
  selectedSubsystem,
}) => {
  const [question, setQuestion] = useState('');
  const [includeTelemetry, setIncludeTelemetry] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdvisorResponse | null>(null);
  const [showThoughts, setShowThoughts] = useState(false);

  if (!open) return null;

  const submitQuery = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/advisor/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          telemetrySnapshot: includeTelemetry
            ? {
                mode: telemetry.mode,
                selectedSubsystem,
                matchPhase: telemetry.matchPhase,
                timeRemainingSec: Math.round(telemetry.timeRemainingSec),
                carriedBallsCount: telemetry.carriedBalls.length,
                s1TiltStep: telemetry.s1TiltStep,
                climbZone: telemetry.score.climbZone,
                finalScore: telemetry.score.finalScore,
                penalties: {
                  wrongBalls: telemetry.score.wrongBalls,
                  p12Penalties: telemetry.score.p12Penalties,
                  s02YellowCards: telemetry.score.s02YellowCards,
                },
              }
            : null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không thể kết nối cố vấn kỹ thuật.');
      }

      setResult({
        answer: data.answer,
        thoughtSummary: data.thoughtSummary || '',
        modelUsed: data.modelUsed,
        fallbackNotice: data.fallbackNotice || null,
      });
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Đã xảy ra lỗi khi phân tích kỹ thuật.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="fixed top-14 right-0 bottom-0 w-full max-w-[480px] z-30 bg-[#0F141C]/[0.97] border-l border-white/10 flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-100">
            Cố Vấn Kỹ Thuật ThingBot HG-1
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
            <span>Phân tích chuyên sâu (Thinking: High)</span>
            <span aria-hidden="true">·</span>
            <span>Dựa trên tiêu chí FANROC V4</span>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Đóng cố vấn kỹ thuật"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-400">
            Câu hỏi kỹ thuật gợi ý
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {PRESET_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => {
                  setQuestion(q);
                  submitQuery(q);
                }}
                disabled={loading}
                className="text-left px-3 py-2 text-xs text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-white/10 rounded-lg transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="p-4 rounded-lg bg-slate-900 border border-amber-500/30 text-xs text-amber-200 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>Đang suy luận kỹ thuật chuyên sâu...</span>
            </div>
            <p className="text-slate-400">
              Hệ thống đang đối chiếu giới hạn luật 300×300×850 mm, mô-men tời M4 và chiến thuật điểm FANROC.
            </p>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">Không thể hoàn thành phân tích</div>
              <p className="mt-1 text-red-300">{error}</p>
            </div>
          </div>
        )}

        {result && (
          <div className="space-y-3">
            {result.fallbackNotice && (
              <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-[11px] text-amber-200">
                {result.fallbackNotice}
              </div>
            )}

            {result.thoughtSummary && (
              <div className="rounded-lg bg-slate-900/80 border border-white/10 overflow-hidden">
                <button
                  onClick={() => setShowThoughts((v) => !v)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium text-sky-300 hover:bg-white/5 transition-colors"
                >
                  <span>Chuỗi suy luận kỹ thuật (High Thinking)</span>
                  {showThoughts ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
                {showThoughts && (
                  <div className="px-3.5 pb-3 pt-1 text-xs text-slate-300 whitespace-pre-wrap leading-relaxed border-t border-white/5">
                    {result.thoughtSummary}
                  </div>
                )}
              </div>
            )}

            <div className="p-4 rounded-lg bg-slate-900/90 border border-white/10 text-xs text-slate-100 whitespace-pre-wrap leading-relaxed">
              {result.answer}
            </div>

            <div className="text-[11px] text-slate-500">
              Mô hình phản hồi: {result.modelUsed}
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuery(question);
        }}
        className="p-4 border-t border-white/10 bg-[#0B0F14] space-y-2.5"
      >
        <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
          <input
            type="checkbox"
            checked={includeTelemetry}
            onChange={(e) => setIncludeTelemetry(e.target.checked)}
            className="rounded border-slate-600 bg-slate-900 text-amber-500 focus:ring-amber-500"
          />
          <span>Đính kèm trạng thái robot & điểm số 3D hiện tại</span>
        </label>

        <div className="flex gap-2">
          <textarea
            rows={2}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Nhập câu hỏi cơ khí, lập trình PS2, hoặc chiến thuật sân..."
            className="flex-1 px-3 py-2 text-xs bg-slate-900 border border-white/15 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500 resize-none"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 self-end whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Phân tích</span>
          </button>
        </div>
      </form>
    </aside>
  );
};
