import React, { useState } from 'react';
import { X, Plus, Trash2, ClipboardPlus } from 'lucide-react';
import { PORT_MAPPINGS, type NotebookEntry } from '../data/thingbotSpec';
import type { LiveTelemetry } from './ThingBotViewport3D';

interface NotebookDrawerProps {
  open: boolean;
  onClose: () => void;
  entries: NotebookEntry[];
  onAddEntry: (entry: NotebookEntry) => void;
  onDeleteEntry: (id: string) => void;
  telemetry: LiveTelemetry;
}

export const NotebookDrawer: React.FC<NotebookDrawerProps> = ({
  open,
  onClose,
  entries,
  onAddEntry,
  onDeleteEntry,
  telemetry,
}) => {
  const [tab, setTab] = useState<'log' | 'ports'>('log');
  const [version, setVersion] = useState('HG-1 In 3D PLA v1.0');
  const [capability, setCapability] = useState('Coupon + Gầm giàn G01 / Khay-máng lót PET');
  const [trials, setTrials] = useState(10);
  const [passes, setPasses] = useState(8);
  const [avgTimeSec, setAvgTimeSec] = useState(7.5);
  const [mainIssue, setMainIssue] = useState('');
  const [nextFix, setNextFix] = useState('');
  const [tester, setTester] = useState('Đội kỹ thuật THCS');

  if (!open) return null;

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capability.trim()) return;
    onAddEntry({
      id: `nb-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      version: version.trim() || 'HG-1',
      capability: capability.trim(),
      trials: Number(trials) || 1,
      passes: Number(passes) || 0,
      avgTimeSec: Number(avgTimeSec) || 0,
      mainIssue: mainIssue.trim() || 'Chưa ghi nhận lỗi',
      nextFix: nextFix.trim() || 'Tiếp tục kiểm tra lặp lại',
      tester: tester.trim() || 'Thành viên đội',
    });
    setMainIssue('');
    setNextFix('');
  };

  const handleLogFromSim = () => {
    const s = telemetry.score;
    const elapsed = Math.max(1, Math.round(180 - telemetry.timeRemainingSec));
    onAddEntry({
      id: `sim-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      version: 'Mô phỏng 3D HG-1',
      capability: `Chạy trận 3D (${s.orangeInFire} cam, R1/2/3: ${s.blueR1}/${s.blueR2}/${s.blueR3}, Leo: ${s.climbZone})`,
      trials: 1,
      passes: s.finalScore > 0 ? 1 : 0,
      avgTimeSec: elapsed,
      mainIssue:
        s.wrongBalls > 0 || s.p12Penalties > 0 || s.s02YellowCards > 0
          ? `Bóng sai: ${s.wrongBalls} · Phạt P12: ${s.p12Penalties} · Thẻ vàng: ${s.s02YellowCards}`
          : 'Không dính lỗi phạt trong lượt chạy',
      nextFix: `Điểm trận: ${s.finalScore} (hệ số ×${s.multiplierK.toFixed(2)}) — Luyện rút ngắn thời gian về ô thang`,
      tester: 'Lái mô phỏng 3D',
    });
  };

  return (
    <aside className="fixed top-14 right-0 bottom-0 w-full max-w-[480px] z-30 bg-[#0F141C]/[0.97] border-l border-white/10 flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-100">
            Sổ Kỹ Thuật & Sơ Đồ Cổng
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
            <span>Engineering Notebook Bảng Robotics</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-amber-400">{entries.length} bản ghi</span>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Đóng sổ kỹ thuật"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center justify-between px-5 py-2.5 border-b border-white/10 gap-2">
        <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-white/10">
          <button
            onClick={() => setTab('log')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
              tab === 'log'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Nhật Ký Thử Nghiệm
          </button>
          <button
            onClick={() => setTab('ports')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
              tab === 'ports'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Cổng M1–M4 / S1–S5 & PS2
          </button>
        </div>

        {tab === 'log' && (
          <button
            onClick={handleLogFromSim}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white rounded-md transition-colors whitespace-nowrap"
          >
            <ClipboardPlus className="w-3.5 h-3.5" />
            <span>Ghi từ 3D</span>
          </button>
        )}
      </div>

      {tab === 'log' ? (
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <form
            onSubmit={handleManualAdd}
            className="p-3.5 rounded-lg bg-slate-900/80 border border-white/10 space-y-2.5"
          >
            <div className="text-xs font-semibold text-slate-200">
              Thêm buổi thử nghiệm mới (Mục 9.2)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="Phiên bản robot/code"
                className="px-2.5 py-1.5 text-xs bg-slate-950 border border-white/10 rounded text-slate-100 focus:outline-none focus:border-amber-500"
              />
              <input
                value={tester}
                onChange={(e) => setTester(e.target.value)}
                placeholder="Người thử"
                className="px-2.5 py-1.5 text-xs bg-slate-950 border border-white/10 rounded text-slate-100 focus:outline-none focus:border-amber-500"
              />
            </div>
            <input
              value={capability}
              onChange={(e) => setCapability(e.target.value)}
              placeholder="Khả năng thử (vd: Leo thang Nước 30s)"
              className="w-full px-2.5 py-1.5 text-xs bg-slate-950 border border-white/10 rounded text-slate-100 focus:outline-none focus:border-amber-500"
            />
            <div className="grid grid-cols-3 gap-2">
              <label className="text-[11px] text-slate-400">
                Số lần thử
                <input
                  type="number"
                  min={1}
                  value={trials}
                  onChange={(e) => setTrials(Number(e.target.value))}
                  className="mt-1 w-full px-2 py-1 text-xs font-mono-tabular bg-slate-950 border border-white/10 rounded text-slate-100"
                />
              </label>
              <label className="text-[11px] text-slate-400">
                Số lần đạt
                <input
                  type="number"
                  min={0}
                  value={passes}
                  onChange={(e) => setPasses(Number(e.target.value))}
                  className="mt-1 w-full px-2 py-1 text-xs font-mono-tabular bg-slate-950 border border-white/10 rounded text-slate-100"
                />
              </label>
              <label className="text-[11px] text-slate-400">
                Thời gian TB (s)
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  value={avgTimeSec}
                  onChange={(e) => setAvgTimeSec(Number(e.target.value))}
                  className="mt-1 w-full px-2 py-1 text-xs font-mono-tabular bg-slate-950 border border-white/10 rounded text-slate-100"
                />
              </label>
            </div>
            <input
              value={mainIssue}
              onChange={(e) => setMainIssue(e.target.value)}
              placeholder="Lỗi chính quan sát được"
              className="w-full px-2.5 py-1.5 text-xs bg-slate-950 border border-white/10 rounded text-slate-100 focus:outline-none focus:border-amber-500"
            />
            <div className="flex gap-2">
              <input
                value={nextFix}
                onChange={(e) => setNextFix(e.target.value)}
                placeholder="Việc sửa tiếp theo"
                className="flex-1 px-2.5 py-1.5 text-xs bg-slate-950 border border-white/10 rounded text-slate-100 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Lưu</span>
              </button>
            </div>
          </form>

          <div className="space-y-2.5">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="p-3.5 rounded-lg bg-slate-900/70 border border-white/10 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-100">
                      {entry.capability}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      <span className="font-mono-tabular">{entry.date}</span>{' '}
                      <span aria-hidden="true">·</span> {entry.version}{' '}
                      <span aria-hidden="true">·</span> {entry.tester}
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label="Xóa bản ghi"
                    className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono-tabular text-amber-400">
                  <span>
                    Đạt {entry.passes}/{entry.trials}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>TB {entry.avgTimeSec}s</span>
                </div>

                <p className="text-xs text-slate-300">
                  <span className="text-slate-400">Lỗi chính:</span> {entry.mainIssue}
                </p>
                <p className="text-xs text-emerald-300">
                  <span className="text-slate-400">Sửa tiếp:</span> {entry.nextFix}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          <p className="text-xs text-slate-400 leading-relaxed">
            Phân bổ đúng tối đa 4 động cơ DC (M1–M4) và 5 servo (S1–S5) theo Luật V4. Một phím một việc, giữ khóa an toàn không tời nâng M4 khi con lăn M3 đang hút.
          </p>
          <div className="border border-white/10 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-300">
                <tr>
                  <th className="px-3 py-2 font-semibold">Cổng</th>
                  <th className="px-3 py-2 font-semibold">Cơ cấu</th>
                  <th className="px-3 py-2 font-semibold">Phím PS2</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {PORT_MAPPINGS.map((row) => (
                  <tr key={row.port} className="bg-slate-950/60">
                    <td className="px-3 py-2.5 font-mono-tabular font-semibold text-amber-400 whitespace-nowrap">
                      {row.port}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="text-slate-100 font-medium">{row.functionName}</div>
                      <div className="text-[11px] text-slate-400">{row.notes}</div>
                    </td>
                    <td className="px-3 py-2.5 font-mono-tabular text-sky-300 whitespace-nowrap">
                      {row.ps2Control}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-900/70 border border-white/10 text-xs text-slate-300 space-y-1">
            <div className="font-semibold text-slate-100">
              Thông số nạp code & kiểm tra điện khởi đầu (phải đo kit thật)
            </div>
            <div>Chân PS2 mặc định (đối chiếu mạch): DAT=7 · CMD=2 · SEL=10 · CLK=6</div>
            <div>Nguồn 2S 18650 (8,4V đầy): kiểm UBEC 6V cho 3×MG996R + 2×MG90S · giới hạn PWM TT nếu chạy 2S</div>
            <div>S1 (THU/R3/R2/Cháy/R1): 2380/1407/1250/1073/1051 µs (đai 1,25:1 nếu góc &lt;135°) · S3: 1400/2000 µs</div>
          </div>
        </div>
      )}
    </aside>
  );
};
