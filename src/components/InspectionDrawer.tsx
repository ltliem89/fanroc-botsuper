import React, { useState } from 'react';
import { CheckSquare, Square, X, RotateCcw, HelpCircle } from 'lucide-react';
import {
  INSPECTION_CHECKLIST_24,
  BTC_QUESTIONS_14,
  type ChecklistItem,
} from '../data/thingbotSpec';

interface InspectionDrawerProps {
  open: boolean;
  onClose: () => void;
  checkedIds: number[];
  onToggleCheck: (id: number) => void;
  onResetChecks: () => void;
  onFocusSubsystem: (subsystemId: string) => void;
}

const SUBSYSTEM_LINK_BY_ID: Record<number, string> = {
  1: 'chassis',
  2: 'chassis',
  3: 'climber',
  4: 'hopper',
  5: 'flagArm',
  6: 'climber',
  7: 'power',
  9: 'power',
  10: 'power',
  11: 'power',
  14: 'power',
  15: 'chassis',
  16: 'intake',
  17: 'hopper',
  18: 'flagArm',
  20: 'climber',
  21: 'climber',
};

export const InspectionDrawer: React.FC<InspectionDrawerProps> = ({
  open,
  onClose,
  checkedIds,
  onToggleCheck,
  onResetChecks,
  onFocusSubsystem,
}) => {
  const [tab, setTab] = useState<'checklist' | 'btc'>('checklist');
  const [category, setCategory] = useState<'Tất cả' | ChecklistItem['category']>('Tất cả');

  if (!open) return null;

  const filtered =
    category === 'Tất cả'
      ? INSPECTION_CHECKLIST_24
      : INSPECTION_CHECKLIST_24.filter((item) => item.category === category);

  const passCount = checkedIds.length;

  return (
    <aside className="fixed top-14 right-0 bottom-0 w-full max-w-[460px] z-30 bg-[#0F141C]/[0.97] border-l border-white/10 flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-100">
            Kiểm Tra 24 Mục & Hỏi BTC
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
            <span className="font-mono-tabular text-amber-400 font-semibold">
              {passCount}/24 đạt
            </span>
            <span aria-hidden="true">·</span>
            <span>Luật V4 & Sân thật V3</span>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Đóng bảng kiểm tra"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-white/10 gap-2">
        <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-white/10">
          <button
            onClick={() => setTab('checklist')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
              tab === 'checklist'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            24 Mục Tự Kiểm
          </button>
          <button
            onClick={() => setTab('btc')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
              tab === 'btc'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            14 Câu Hỏi BTC
          </button>
        </div>

        {tab === 'checklist' && (
          <button
            onClick={onResetChecks}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-100 rounded-md hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Xóa tích</span>
          </button>
        )}
      </div>

      {tab === 'checklist' ? (
        <>
          <div className="flex items-center gap-1 px-5 py-2 border-b border-white/5 overflow-x-auto">
            {(['Tất cả', 'Kích thước', 'Điện & Luật', 'Cơ cấu', 'An toàn & Hồ sơ'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 text-xs rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    category === cat
                      ? 'bg-slate-800 text-amber-400 font-medium'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
            {filtered.map((item) => {
              const checked = checkedIds.includes(item.id);
              const subLink = SUBSYSTEM_LINK_BY_ID[item.id];
              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-lg border transition-colors ${
                    checked
                      ? 'bg-emerald-950/30 border-emerald-500/30'
                      : 'bg-slate-900/70 border-white/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => onToggleCheck(item.id)}
                      className="mt-0.5 text-slate-300 hover:text-amber-400 shrink-0"
                      aria-label={`Đánh dấu mục ${item.id}`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            checked ? 'text-emerald-200 line-through' : 'text-slate-100'
                          }`}
                        >
                          <span className="font-mono-tabular text-slate-400 mr-1.5">
                            {String(item.id).padStart(2, '0')}.
                          </span>
                          {item.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {item.criterion}
                      </p>
                      <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400">
                        <span>
                          {item.category} <span aria-hidden="true">·</span> {item.basis}
                        </span>
                        {subLink && (
                          <button
                            onClick={() => onFocusSubsystem(subLink)}
                            className="text-amber-400 hover:text-amber-300 font-medium whitespace-nowrap"
                          >
                            Xem cụm 3D →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2.5">
          <div className="p-3 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-300 flex items-start gap-2.5">
            <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Chưa cắt cố định cao độ rãnh núi, tay cờ và mốc Nước/Đất trước khi xác nhận các câu hỏi dưới đây với Ban Tổ Chức hoặc đo sân thật.
            </span>
          </div>
          {BTC_QUESTIONS_14.map((q) => (
            <div
              key={q.id}
              className="p-3.5 rounded-lg bg-slate-900/70 border border-white/10"
            >
              <div className="text-sm font-medium text-slate-100 leading-snug">
                <span className="font-mono-tabular text-amber-400 mr-1.5">
                  Q{String(q.id).padStart(2, '0')}.
                </span>
                {q.question}
              </div>
              <div className="text-xs text-slate-400 mt-1.5">
                Ảnh hưởng thiết kế: {q.impact}
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
};
