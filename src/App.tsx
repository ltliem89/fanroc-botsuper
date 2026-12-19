import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Play,
  RotateCcw,
  Box,
  Flag,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  X,
  Maximize2,
  Minimize2,
  HelpCircle,
  Camera,
  Gamepad2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ThingBotViewport3D,
  type CameraPreset,
  type LiveTelemetry,
  type VirtualGamepadInput,
  type WorkspaceMode,
} from './components/ThingBotViewport3D';
import { InspectionDrawer } from './components/InspectionDrawer';
import { NotebookDrawer } from './components/NotebookDrawer';
import { AdvisorDrawer } from './components/AdvisorDrawer';
import {
  ASSEMBLY_STEPS_10,
  DEFAULT_NOTEBOOK_ENTRIES,
  ROBOT_SUBSYSTEMS,
  type NotebookEntry,
} from './data/thingbotSpec';
import type { RobotRigState } from './three/robotHG1';

import * as THREE from 'three';

import type { GatePulseConfig } from './sim/fanrocSim';

const STORAGE_CHECKS_KEY = 'thingbot_hg1_checks_v3';
const STORAGE_NOTEBOOK_KEY = 'thingbot_hg1_notebook_v3';

const INITIAL_TELEMETRY: LiveTelemetry = {
  mode: 'cad',
  matchPhase: 'idle',
  timeRemainingSec: 180,
  standbySec: 0,
  robotXmm: -530,
  robotZmm: 1040,
  robotYmm: 0,
  speedMps: 0,
  isDriving: false,
  fps: 60,
  carriedBalls: [],
  intakeCount: 0,
  hopperJammed: false,
  beltSlipping: false,
  s1TiltStep: 0,
  s1AngleDeg: -82,
  s4FlagStep: 0,
  hasFlagLoaded: true,
  s5HookStep: 0,
  hookLatchedOnBar: false,
  m4WinchSpool: 0,
  robotReachMm: 265,
  nearestMountainGapMm: null,
  gamepadName: null,
  score: {
    orangeInFire: 0,
    blueR1: 0,
    blueR2: 0,
    blueR3: 0,
    flagsStandard: 0,
    flagsFull3Tiers: 0,
    wrongBalls: 0,
    missionPoints: 0,
    climbZone: 'none',
    climbBonusK: 0,
    multiplierK: 1,
    p12Warnings: 0,
    p12Penalties: 0,
    s02YellowCards: 0,
    finalScore: 0,
  },
  lastAlert: null,
};

const TILT_STEP_LABELS = [
  'Thu gọn (−88°)',
  'R3 (9,3° · khe 71)',
  'R2 (25° · khe 105)',
  'Cháy (42,7°)',
  'R1 (44,9° · khe 98)',
];

const S1_SHORT_LABELS = ['Thu', 'R3', 'R2', 'Cháy', 'R1'];
const S4_STEP_LABELS = ['Chạy', 'Leo', 'Tiếp cận', 'Trước', 'Cắm'];
const S5_STEP_LABELS = ['Thu 28°', 'Leo 12°', 'Đặt 56°', 'Giơ 72°'];

const CLIMB_LABELS: Record<string, string> = {
  none: 'Chưa móc',
  touch: 'Chạm (+0,05)',
  earth: 'Đất (+0,10)',
  water: 'Nước (+0,20)',
};

const ARENA_CAMERA_ORDER: CameraPreset[] = ['chase', 'overview', 'precision'];
const ARENA_CAMERA_NAMES: Record<string, string> = {
  chase: 'Theo xe',
  overview: 'Toàn sân',
  precision: 'Cận cảnh mũi',
};

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function App() {
  const [mode, setMode] = useState<WorkspaceMode>('cad');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [cameraTriggerId, setCameraTriggerId] = useState(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [mouseNearBottom, setMouseNearBottom] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showPulseTuning, setShowPulseTuning] = useState(false);

  const [gatePulseConfig, setGatePulseConfig] = useState<GatePulseConfig>({
    r3Sec: 0.45,
    r2Sec: 0.30,
    fireSec: 0.26,
    r1Sec: 0.25,
  });

  const [activeDrawer, setActiveDrawer] = useState<'none' | 'inspection' | 'notebook' | 'advisor'>('none');
  const [selectedSubsystem, setSelectedSubsystem] = useState<string | null>('intake');

  const [cadRig, setCadRig] = useState<RobotRigState>({
    explodeFactor: 0,
    assemblyStep: 10,
    electronicsDrawerOut: false,
    batterySlideMm: 180, // LOCKED Y180 = centre z-47.5 (19/12; robotHG1 ignores changes)
    s1TiltStep: 0,
    s2ClampOpen: 0,
    s3GateOpen: 0,
    s4FlagStep: 0,
    s5HookStep: 0,
    hookLatchedOnBar: false,
    hookWorldPos: new THREE.Vector3(),
    m3IntakeSpin: 0,
    m4WinchSpool: 0,
    hasFlagLoaded: true,
    carriedBallColors: ['orange', 'orange', 'orange', 'orange', 'blue', 'blue', 'blue', 'blue'],
    transitBalls: [],
    leftWheelAngle: 0,
    rightWheelAngle: 0,
    showRuleCage: true,
    xrayHopper: false,
    selectedSubsystem: null,
  });

  const [checkedIds, setCheckedIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CHECKS_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [1, 2, 3, 7, 8, 9, 12, 13];
    } catch {
      return [1, 2, 3, 7, 8, 9, 12, 13];
    }
  });

  const [notebookEntries, setNotebookEntries] = useState<NotebookEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NOTEBOOK_KEY);
      return raw ? (JSON.parse(raw) as NotebookEntry[]) : DEFAULT_NOTEBOOK_ENTRIES;
    } catch {
      return DEFAULT_NOTEBOOK_ENTRIES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHECKS_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTEBOOK_KEY, JSON.stringify(notebookEntries));
    } catch {
      // Ignore storage quota errors
    }
  }, [notebookEntries]);

  const [telemetry, setTelemetry] = useState<LiveTelemetry>(INITIAL_TELEMETRY);
  const [slowModeUi, setSlowModeUi] = useState(false);
  const [intakeLatchUi, setIntakeLatchUi] = useState(false);

  const virtualInputRef = useRef<VirtualGamepadInput>({
    throttle: 0,
    turn: 0,
    slowMode: false,
    intakeDir: 0,
    winchDir: 0,
    gateOpen: false,
  });
  const actionQueueRef = useRef<string[]>([]);
  const matchControlRef = useRef<{
    startMatch: () => void;
    resetArena: () => void;
  } | null>(null);

  // A pointer that is cancelled (touch scroll, window blur) never fires the
  // buttons' onPointerUp, which used to leave the robot driving by itself.
  useEffect(() => {
    const release = () => {
      virtualInputRef.current.throttle = 0;
      virtualInputRef.current.turn = 0;
      virtualInputRef.current.winchDir = 0;
      virtualInputRef.current.gateOpen = false;
    };
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('blur', release);
    };
  }, []);

  const triggerCamera = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    setCameraTriggerId((n) => n + 1);
  }, []);

  const switchWorkspaceMode = useCallback(
    (nextMode: WorkspaceMode) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setMode(nextMode);
      setActiveDrawer('none');
      if (nextMode === 'arena') {
        // Default collapsed thin dock in Arena so 3D field fills screen
        setDockCollapsed(true);
        triggerCamera('chase');
      } else {
        setDockCollapsed(false);
        setIsFullscreen(false);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        triggerCamera('overview');
      }
    },
    [triggerCamera]
  );

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Mouse hover detection near bottom edge to auto-reveal dock
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const near = e.clientY > window.innerHeight - 74;
      setMouseNearBottom((prev) => (prev === near ? prev : near));
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  // Global keyboard shortcuts: H (dock), C (cycle cam), R (reset cam), F (fullscreen)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.repeat) return;

      if (e.code === 'KeyH') {
        setDockCollapsed((v) => !v);
      } else if (e.code === 'KeyF') {
        toggleFullscreen();
      } else if (e.code === 'KeyR') {
        setCameraTriggerId((n) => n + 1);
      } else if (e.code === 'KeyC') {
        if (mode === 'arena') {
          setCameraPreset((cur) => {
            const idx = ARENA_CAMERA_ORDER.indexOf(cur);
            const next = ARENA_CAMERA_ORDER[(idx + 1) % ARENA_CAMERA_ORDER.length];
            return next;
          });
          setCameraTriggerId((n) => n + 1);
        } else {
          const cadOrder: CameraPreset[] = [
            'overview',
            'intake',
            'hopper',
            'flagArm',
            'climber',
            'electronics',
            'battery',
          ];
          setCameraPreset((cur) => {
            const idx = cadOrder.indexOf(cur);
            return cadOrder[(idx + 1) % cadOrder.length];
          });
          setCameraTriggerId((n) => n + 1);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, toggleFullscreen]);

  const handleToggleCheck = (id: number) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFocusSubsystem = (subId: string) => {
    setMode('cad');
    setActiveDrawer('none');
    setSelectedSubsystem(subId);
    const presetMap: Record<string, CameraPreset> = {
      chassis: 'overview',
      power: 'electronics',
      intake: 'intake',
      hopper: 'hopper',
      flagArm: 'flagArm',
      climber: 'climber',
    };
    triggerCamera(presetMap[subId] ?? 'overview');
  };

  const activeAssemblyInfo =
    ASSEMBLY_STEPS_10.find((s) => s.step === cadRig.assemblyStep) ??
    ASSEMBLY_STEPS_10[ASSEMBLY_STEPS_10.length - 1];

  const selectAssemblyStep = (nextStep: number) => {
    const clamped = Math.max(1, Math.min(10, nextStep));
    const info = ASSEMBLY_STEPS_10.find((s) => s.step === clamped);
    setCadRig((r) => ({ ...r, assemblyStep: clamped }));
    if (info) {
      setSelectedSubsystem(info.subsystemId);
      triggerCamera(clamped === 10 && cadRig.assemblyStep === 10 ? 'overview' : info.focusPreset);
    }
  };

  const orangeCount = telemetry.carriedBalls.filter((c) => c === 'orange').length;
  const blueCount = telemetry.carriedBalls.filter((c) => c === 'blue').length;
  const hasMixedColors = orangeCount > 0 && blueCount > 0;
  const activeSpec = selectedSubsystem ? ROBOT_SUBSYSTEMS[selectedSubsystem] : null;

  // In Arena mode: hide thin dock handle automatically while driving unless hovered near bottom
  const hideCollapsedHandle =
    mode === 'arena' && dockCollapsed && telemetry.isDriving && !mouseNearBottom;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0B0F14] text-slate-100">
      {/* 1. Full-Bleed 100vw x 100vh 3D Viewport */}
      <ThingBotViewport3D
        mode={mode}
        cameraPreset={cameraPreset}
        cameraTriggerId={cameraTriggerId}
        cadRig={cadRig}
        gatePulseConfig={gatePulseConfig}
        selectedSubsystem={selectedSubsystem}
        onSelectSubsystem={setSelectedSubsystem}
        virtualInputRef={virtualInputRef}
        actionQueueRef={actionQueueRef}
        matchControlRef={matchControlRef}
        onTelemetryUpdate={setTelemetry}
      />

      {/* 2. Slim 3-Zone Top Bar (Hidden cleanly in Fullscreen mode) */}
      {!isFullscreen && (
        <header className="fixed top-0 left-0 right-0 h-12 z-20 px-5 flex items-center justify-between gap-8 bg-[#0F141C]/[0.88] border-b border-white/10">
          <button
            onClick={() => switchWorkspaceMode('cad')}
            className="font-display text-xl font-bold tracking-tight text-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ThingBot HG-1
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => switchWorkspaceMode('cad')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                mode === 'cad' && activeDrawer === 'none'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Xưởng CAD
            </button>
            <button
              onClick={() => switchWorkspaceMode('arena')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                mode === 'arena' && activeDrawer === 'none'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Đấu Trường 3D
            </button>
            <button
              onClick={() =>
                setActiveDrawer((d) => (d === 'inspection' ? 'none' : 'inspection'))
              }
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeDrawer === 'inspection'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Kiểm Tra 24 Mục
            </button>
            <button
              onClick={() =>
                setActiveDrawer((d) => (d === 'notebook' ? 'none' : 'notebook'))
              }
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeDrawer === 'notebook'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Sổ Kỹ Thuật
            </button>
            <button
              onClick={() =>
                setActiveDrawer((d) => (d === 'advisor' ? 'none' : 'advisor'))
              }
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeDrawer === 'advisor'
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Cố Vấn AI
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            {mode === 'cad' ? (
              <button
                onClick={() => switchWorkspaceMode('arena')}
                className="px-3.5 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Chạy Thử Sân 3D</span>
              </button>
            ) : (
              <button
                onClick={() => matchControlRef.current?.startMatch()}
                className="px-3.5 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Bắt Đầu Trận 3:00</span>
              </button>
            )}
          </div>
        </header>
      )}

      {/* Mobile Secondary Nav */}
      {!isFullscreen && (
        <div className="md:hidden fixed top-12 left-0 right-0 z-20 px-3 py-1 bg-[#0F141C]/[0.92] border-b border-white/10 flex items-center gap-2 overflow-x-auto text-xs">
          <button
            onClick={() => switchWorkspaceMode('cad')}
            className={`px-2 py-1 rounded whitespace-nowrap shrink-0 ${
              mode === 'cad' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300'
            }`}
          >
            Xưởng CAD
          </button>
          <button
            onClick={() => switchWorkspaceMode('arena')}
            className={`px-2 py-1 rounded whitespace-nowrap shrink-0 ${
              mode === 'arena' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300'
            }`}
          >
            Đấu Trường
          </button>
          <button
            onClick={() => setActiveDrawer('inspection')}
            className="px-2 py-1 rounded text-slate-300 whitespace-nowrap shrink-0"
          >
            24 Mục
          </button>
          <button
            onClick={() => setActiveDrawer('notebook')}
            className="px-2 py-1 rounded text-slate-300 whitespace-nowrap shrink-0"
          >
            Sổ Kỹ Thuật
          </button>
          <button
            onClick={() => setActiveDrawer('advisor')}
            className="px-2 py-1 rounded text-slate-300 whitespace-nowrap shrink-0"
          >
            Cố Vấn AI
          </button>
        </div>
      )}

      {/* 3. CAD Subsystem Inspector Card (only in CAD mode) */}
      {mode === 'cad' && !isFullscreen && activeSpec && (
        <div className="fixed top-16 left-4 z-10 w-80 max-w-[90vw] p-3.5 rounded-xl bg-[#0F141C]/[0.9] border border-white/10">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] text-amber-400 font-medium">
                {activeSpec.ports} <span aria-hidden="true">·</span> {activeSpec.basis}
              </div>
              <h3 className="font-display text-lg font-bold text-slate-100 mt-0.5">
                {activeSpec.name}
              </h3>
            </div>
            <button
              onClick={() => setSelectedSubsystem(null)}
              aria-label="Đóng thông số cụm"
              className="p-1 text-slate-400 hover:text-white rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="font-mono-tabular text-xs text-sky-300 mt-1">
            {activeSpec.dimensionsMm}
          </div>
          <p className="text-xs text-slate-300 mt-2 leading-relaxed">
            {activeSpec.summary}
          </p>
          <ul className="mt-2 space-y-1 text-[11px] text-slate-300 list-disc pl-4">
            {activeSpec.criticalChecks.map((chk) => (
              <li key={chk}>{chk}</li>
            ))}
          </ul>
          <div className="mt-2 pt-2 border-t border-white/10 text-[11px] text-amber-200/90">
            Phòng lỗi: {activeSpec.failurePrevention}
          </div>
        </div>
      )}

      {/* 4. Arena Compact Top-Left HUD & Top-Right Camera / Fullscreen / Guide Strip */}
      {mode === 'arena' && (
        <>
          <div
            className={`fixed left-3 z-10 flex flex-col gap-1.5 max-w-[65vw] transition-all duration-150 ${
              isFullscreen ? 'top-3' : 'top-14'
            }`}
          >
            <div className="px-3 py-1.5 rounded-lg bg-[#0B0F14]/75 border border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Giờ</span>
                <span className="font-mono-tabular text-sm font-bold text-white">
                  {telemetry.matchPhase === 'standby10s'
                    ? `Chờ ${Math.ceil(telemetry.standbySec)}s`
                    : telemetry.matchPhase === 'ended'
                      ? 'Hết giờ'
                      : formatClock(telemetry.timeRemainingSec)}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-slate-400">Điểm</span>
                <span className="font-mono-tabular text-sm font-bold text-amber-400">
                  {telemetry.score.finalScore}
                </span>
                <span className="font-mono-tabular text-[11px] text-sky-300">
                  ×{telemetry.score.multiplierK.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-slate-400">Khay</span>
                <span
                  className={`font-mono-tabular font-semibold ${
                    hasMixedColors || telemetry.hopperJammed
                      ? 'text-red-400'
                      : 'text-slate-100'
                  }`}
                >
                  {telemetry.carriedBalls.length}/10
                </span>
                <span className="hidden sm:inline text-[11px] text-slate-400 font-mono-tabular">
                  ({orangeCount}C·{blueCount}X · 1 màu/lượt)
                </span>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-slate-400">Thang</span>
                <span className="font-medium text-emerald-300">
                  {CLIMB_LABELS[telemetry.score.climbZone]}
                </span>
                {telemetry.robotYmm > 2 && (
                  <span className="font-mono-tabular text-[11px] text-sky-300">
                    (+{telemetry.robotYmm} mm)
                  </span>
                )}
              </div>

              {telemetry.nearestMountainGapMm !== null && (
                <div className="flex items-center gap-1">
                  <span className="text-slate-400">Khe mũi</span>
                  <span className="font-mono-tabular font-semibold text-amber-300">
                    {telemetry.nearestMountainGapMm} mm
                  </span>
                </div>
              )}

              {telemetry.gamepadName && (
                <div className="flex items-center gap-1 text-[11px] text-emerald-300">
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>PS2/Tay cầm</span>
                </div>
              )}

              <span className="hidden md:inline font-mono-tabular text-[11px] text-slate-400">
                {telemetry.fps} FPS
              </span>
            </div>

            {telemetry.carriedBalls.length >= 10 && (
              <div className="px-3 py-1 rounded bg-sky-950/90 border border-sky-400/50 text-[11px] text-sky-100 w-fit">
                Khay đủ 10/10 bóng — đã khóa M3 tự động! Di chuyển tới núi hoặc Khu Chữa Cháy để xả.
              </div>
            )}

            {telemetry.carriedBalls.length >= 8 && telemetry.carriedBalls.length < 10 && (
              <div className="px-3 py-1 rounded bg-amber-950/85 border border-amber-500/40 text-[11px] text-amber-200 w-fit">
                Khay sắp đầy ({telemetry.carriedBalls.length}/10): Chuẩn bị xả để giữ 1 màu mỗi lượt.
              </div>
            )}

            {telemetry.beltSlipping && (
              <div className="px-3 py-1 rounded bg-red-950/85 border border-red-500/40 text-[11px] text-red-200 w-fit">
                Đai tròn trượt: Bóng chen ở cửa băng — bấm U (hoặc R2) đảo chiều nhả kẹt!
              </div>
            )}

            {hasMixedColors && (
              <div className="px-3 py-1 rounded bg-red-950/85 border border-red-500/40 text-[11px] text-red-200 w-fit">
                Khay lẫn màu: Một màu mỗi lượt — bóng sai chỗ −3đ!
              </div>
            )}

            {telemetry.robotReachMm > 500 && (
              <div className="px-3 py-1 rounded bg-red-950/85 border border-red-500/40 text-[11px] text-red-200 w-fit">
                Vượt giới hạn 500 mm: Đang vươn {telemetry.robotReachMm} mm!
              </div>
            )}

            {telemetry.lastAlert && (
              <div className="px-3 py-1 rounded bg-amber-950/85 border border-amber-500/40 text-[11px] text-amber-200 w-fit">
                {telemetry.lastAlert}
              </div>
            )}
          </div>

          {/* Top-right compact Arena action strip: Camera (C), Reset Cam (R), Guide, Fullscreen (F) */}
          <div
            className={`fixed right-3 z-10 flex items-center gap-1.5 transition-all duration-150 ${
              isFullscreen ? 'top-3' : 'top-14'
            }`}
          >
            <button
              onClick={() => {
                const idx = ARENA_CAMERA_ORDER.indexOf(cameraPreset);
                const next =
                  ARENA_CAMERA_ORDER[(idx + 1) % ARENA_CAMERA_ORDER.length];
                triggerCamera(next);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#0B0F14]/75 hover:bg-slate-800 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 whitespace-nowrap transition-colors"
              title="Đổi góc nhìn (C)"
            >
              <Camera className="w-3.5 h-3.5 text-amber-400" />
              <span>{ARENA_CAMERA_NAMES[cameraPreset] ?? 'Theo xe'} (C)</span>
            </button>

            <button
              onClick={() => setShowGuide((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs flex items-center gap-1 whitespace-nowrap transition-colors ${
                showGuide
                  ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                  : 'bg-[#0B0F14]/75 hover:bg-slate-800 border-white/10 text-slate-200'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Hướng dẫn</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="px-2.5 py-1.5 rounded-lg bg-[#0B0F14]/75 hover:bg-slate-800 border border-white/10 text-xs text-slate-200 flex items-center gap-1 whitespace-nowrap transition-colors"
              title="Toàn màn hình (F)"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Thu nhỏ (F)</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Toàn màn hình (F)</span>
                </>
              )}
            </button>
          </div>
        </>
      )}

      {/* Short Grade 6-9 Vietnamese Cheat-Sheet Guide Overlay */}
      {showGuide && (
        <div className="fixed top-26 right-3 z-30 w-80 max-w-[92vw] p-4 rounded-xl bg-[#0F141C]/[0.96] border border-white/15 shadow-2xl text-xs space-y-2.5">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-display text-base font-bold text-amber-400">
              Hướng dẫn lái & phím nhanh
            </span>
            <button
              onClick={() => setShowGuide(false)}
              className="p-1 text-slate-400 hover:text-white rounded"
              aria-label="Đóng hướng dẫn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5 text-slate-200 leading-relaxed">
            <div>
              <span className="font-mono-tabular text-amber-300 font-semibold">
                W / A / S / D
              </span>{' '}
              hoặc{' '}
              <span className="font-mono-tabular text-amber-300 font-semibold">
                Mũi tên
              </span>
              : Giữ để lái mượt, bấm cùng lúc W+A hoặc W+D để vừa đi vừa rẽ.
            </div>
            <div>
              <span className="font-mono-tabular text-sky-300 font-semibold">Shift</span>:
              Giữ để chạy chậm chính xác khi căn bóng, núi, thanh xà.
            </div>
            <div>
              <span className="font-mono-tabular text-amber-300 font-semibold">
                Chuột trái / Cuộn / Phải
              </span>
              : Kéo quay 360°, cuộn phóng to/thu nhỏ, chuột phải dời góc nhìn.
            </div>
            <div>
              <span className="font-mono-tabular text-emerald-300 font-semibold">
                C / R / F / H
              </span>
              : Đổi 3 góc nhìn (C), về góc mặc định (R), toàn màn hình (F), ẩn/hiện bảng điều khiển (H).
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-1.5 text-[11px] text-slate-300">
            <div>
              <span className="font-mono-tabular text-sky-300">Space / R1</span>: Hút (Ø60 + băng 62°)
            </div>
            <div>
              <span className="font-mono-tabular text-sky-300">U / R2</span>: Đảo M3 nhả kẹt
            </div>
            <div>
              <span className="font-mono-tabular text-amber-300">1–2 / D-pad ↑↓</span>: Máng 180 (R3/R2/Cháy/R1)
            </div>
            <div>
              <span className="font-mono-tabular text-amber-300">K / ○</span>: Xung cửa S3 (chỉnh được từng nấc)
            </div>
            <div>
              <span className="font-mono-tabular text-amber-300">B / L3</span>: Lắc bóng phá bắc cầu phễu
            </div>
            <div>
              <span className="font-mono-tabular text-red-300">3–4 / L1–L2</span>: Tay cờ · <span className="font-mono-tabular text-red-300">N / □</span>: Kẹp S2
            </div>
            <div>
              <span className="font-mono-tabular text-emerald-300">5–6 / D-pad ←→</span>: Móc S5 (Thu/Leo/Đặt/Giơ)
            </div>
            <div>
              <span className="font-mono-tabular text-emerald-300">T / △</span>: Tời nâng 70–84 mm (<span className="font-mono-tabular">Shift+T / ✕</span> hạ)
            </div>
            <div className="col-span-2">
              <span className="font-mono-tabular text-slate-200">Q / Start</span>: Thu an toàn (đóng S3, thu máng S1, thu tay cờ & dừng M3) · <span className="font-mono-tabular text-sky-300">Shift / R3</span>: Lái chậm.
            </div>
            <div className="col-span-2 text-slate-400 leading-relaxed">
              Mẹo đặt núi: Dừng khe mũi <span className="text-slate-200">71 mm (R3) · 105 mm (R2) · 98 mm (R1)</span>, bấm K vào túi 48 mm, chờ lắng 0,8–1,0s rồi <span className="text-slate-200">lùi thẳng 60–80 mm trước khi nâng máng</span>. Leo thang: Đặt móc (5/6) → hạ S5 về Leo 12° (6) → lái dọc xà sang Nước → dừng rồi giữ T.
            </div>
          </div>
        </div>
      )}

      {/* 5. Collapsible Thin Bottom Control Dock (Auto-hides while driving in Arena) */}
      <div
        className={`fixed bottom-2 left-1/2 -translate-x-1/2 z-20 w-[min(920px,95vw)] transition-all duration-200 ease-out ${
          dockCollapsed ? 'translate-y-[calc(100%-30px)]' : 'translate-y-0'
        } ${
          hideCollapsedHandle
            ? 'opacity-0 pointer-events-none'
            : 'opacity-100'
        }`}
      >
        <div className="flex justify-center">
          <button
            onClick={() => setDockCollapsed((v) => !v)}
            className="px-3.5 py-1 text-[11px] font-medium text-slate-200 hover:text-white bg-[#0B0F14]/80 border border-b-0 border-white/15 rounded-t-lg flex items-center gap-1.5 transition-colors"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-amber-400" />
                <span>Mở nút điều khiển (H)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-amber-400" />
                <span>Thu gọn (H)</span>
              </>
            )}
          </button>
        </div>

        <div className="p-3 rounded-xl bg-[#0F141C]/[0.9] border border-white/12 shadow-2xl">
          {mode === 'cad' ? (
            <div className="space-y-2">
              {/* Row 1: 10-Step 3D-Print Assembly Mode */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-medium text-amber-300 whitespace-nowrap mr-0.5">
                    Tháo lắp 10 bước:
                  </span>
                  <button
                    onClick={() => selectAssemblyStep(cadRig.assemblyStep - 1)}
                    disabled={cadRig.assemblyStep <= 1}
                    aria-label="Bước trước"
                    className="p-1 rounded bg-slate-900 border border-white/10 text-slate-300 hover:text-white disabled:opacity-35"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  {ASSEMBLY_STEPS_10.map((st) => (
                    <button
                      key={st.step}
                      onClick={() => selectAssemblyStep(st.step)}
                      title={`${st.step}. ${st.title}`}
                      className={`w-6 h-6 rounded text-[11px] font-mono-tabular transition-colors ${
                        cadRig.assemblyStep === st.step
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : st.step < cadRig.assemblyStep
                            ? 'bg-slate-800 text-sky-300 border border-sky-500/30 hover:bg-slate-700'
                            : 'bg-slate-900 text-slate-500 border border-white/10 hover:text-slate-300'
                      }`}
                    >
                      {st.step}
                    </button>
                  ))}
                  <button
                    onClick={() => selectAssemblyStep(cadRig.assemblyStep + 1)}
                    disabled={cadRig.assemblyStep >= 10}
                    aria-label="Bước tiếp"
                    className="p-1 rounded bg-slate-900 border border-white/10 text-slate-300 hover:text-white disabled:opacity-35"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-[11px] text-slate-300 truncate max-w-[440px]">
                  <span className="font-mono-tabular font-semibold text-sky-300">
                    B{activeAssemblyInfo.step} ({activeAssemblyInfo.code})
                  </span>
                  <span className="mx-1.5 text-slate-500">·</span>
                  <span className="text-slate-100">{activeAssemblyInfo.title}</span>
                </div>
              </div>

              {/* Row 2: Explode, Rule Cage, X-Ray, E02 Drawer, E03 Battery Slider & Camera Presets */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-300 whitespace-nowrap">
                    Tách cụm
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(cadRig.explodeFactor * 100)}
                    onChange={(e) =>
                      setCadRig((r) => ({
                        ...r,
                        explodeFactor: Number(e.target.value) / 100,
                      }))
                    }
                    className="cad-slider w-20"
                  />
                  <span className="font-mono-tabular text-xs text-amber-400 w-8">
                    {Math.round(cadRig.explodeFactor * 100)}%
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() =>
                      setCadRig((r) => ({ ...r, showRuleCage: !r.showRuleCage }))
                    }
                    className={`px-2 py-1 text-xs rounded-md border transition-colors whitespace-nowrap flex items-center gap-1 ${
                      cadRig.showRuleCage
                        ? 'bg-sky-950/80 border-sky-500/50 text-sky-200'
                        : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>Dưỡng 300×300×850 (PLA ~2,70 kg)</span>
                  </button>

                  <button
                    onClick={() =>
                      setCadRig((r) => ({ ...r, xrayHopper: !r.xrayHopper }))
                    }
                    className={`px-2 py-1 text-xs rounded-md border transition-colors whitespace-nowrap ${
                      cadRig.xrayHopper
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                        : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    Khay PET trong
                  </button>

                  <button
                    onClick={() => {
                      const nextOut = !cadRig.electronicsDrawerOut;
                      setCadRig((r) => ({
                        ...r,
                        assemblyStep: Math.max(9, r.assemblyStep),
                        electronicsDrawerOut: nextOut,
                      }));
                      if (nextOut) {
                        setSelectedSubsystem('power');
                        triggerCamera('electronics');
                      }
                    }}
                    className={`px-2 py-1 text-xs rounded-md border transition-colors whitespace-nowrap ${
                      cadRig.electronicsDrawerOut
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-semibold'
                        : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    Rút hộp E02
                  </button>

                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-900 border border-white/10">
                    <span className="text-[11px] text-slate-300 whitespace-nowrap">
                      Pin E03 khóa Y180 (z-47,5):
                    </span>
                    <input
                      type="range"
                      min={180}
                      max={180}
                      disabled
                      step={2}
                      value={cadRig.batterySlideMm}
                      onChange={(e) => {
                        setCadRig((r) => ({
                          ...r,
                          assemblyStep: 10,
                          batterySlideMm: Number(e.target.value),
                        }));
                        setSelectedSubsystem('power');
                      }}
                      className="cad-slider w-16"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-white/10 overflow-x-auto">
                  {(
                    [
                      ['overview', 'Tổng thể', null],
                      ['intake', 'Băng 62° & Ø60', 'intake'],
                      ['hopper', 'Khay PET & Máng', 'hopper'],
                      ['flagArm', 'Tay cờ S4', 'flagArm'],
                      ['climber', 'Cột & Tời 2:1', 'climber'],
                      ['electronics', 'Hộp E01/E02 & Pin', 'power'],
                    ] as const
                  ).map(([preset, label, sub]) => (
                    <button
                      key={preset}
                      onClick={() => {
                        triggerCamera(preset);
                        if (sub) setSelectedSubsystem(sub);
                      }}
                      className={`px-2 py-1 text-xs rounded whitespace-nowrap transition-colors ${
                        cameraPreset === preset
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-400 whitespace-nowrap">Máng S1:</span>
                  {S1_SHORT_LABELS.map((label, step) => (
                    <button
                      key={label}
                      onClick={() =>
                        setCadRig((r) => ({
                          ...r,
                          s1TiltStep: step,
                          s3GateOpen: step === 0 ? 0 : r.s3GateOpen,
                        }))
                      }
                      className={`px-2 py-1 rounded font-mono-tabular transition-colors whitespace-nowrap ${
                        cadRig.s1TiltStep === step
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() =>
                      setCadRig((r) => ({
                        ...r,
                        s3GateOpen: r.s3GateOpen > 0.5 ? 0 : 1,
                      }))
                    }
                    className={`px-2.5 py-1 rounded border whitespace-nowrap transition-colors ${
                      cadRig.s3GateOpen > 0.5
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                        : 'bg-slate-900 text-slate-300 border-white/10'
                    }`}
                  >
                    Cửa miệng S3
                  </button>
                  <button
                    onClick={() =>
                      setCadRig((r) => ({
                        ...r,
                        s4FlagStep: r.s4FlagStep >= 4 ? 0 : r.s4FlagStep + 1,
                      }))
                    }
                    className={`px-2.5 py-1 rounded border whitespace-nowrap transition-colors ${
                      cadRig.s4FlagStep > 0
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                        : 'bg-slate-900 text-slate-300 border-white/10'
                    }`}
                  >
                    Tay cờ S4 ({S4_STEP_LABELS[cadRig.s4FlagStep] ?? 'Chạy'})
                  </button>
                  <button
                    onClick={() =>
                      setCadRig((r) => ({
                        ...r,
                        s2ClampOpen: r.s2ClampOpen > 0.5 ? 0 : 1,
                      }))
                    }
                    className={`px-2.5 py-1 rounded border whitespace-nowrap transition-colors ${
                      cadRig.s2ClampOpen > 0.5
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                        : 'bg-slate-900 text-slate-300 border-white/10'
                    }`}
                  >
                    Mở kẹp S2
                  </button>
                  <button
                    onClick={() =>
                      setCadRig((r) => ({
                        ...r,
                        s5HookStep: r.s5HookStep >= 3 ? 0 : r.s5HookStep + 1,
                      }))
                    }
                    className={`px-2.5 py-1 rounded border whitespace-nowrap transition-colors ${
                      cadRig.s5HookStep > 0
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                        : 'bg-slate-900 text-slate-300 border-white/10'
                    }`}
                  >
                    Móc S5 ({S5_STEP_LABELS[cadRig.s5HookStep] ?? 'Thu'})
                  </button>
                  <button
                    onClick={() =>
                      setCadRig((r) => ({
                        ...r,
                        m3IntakeSpin: r.m3IntakeSpin > 0 ? 0 : 1,
                      }))
                    }
                    className={`px-2.5 py-1 rounded border whitespace-nowrap transition-colors ${
                      cadRig.m3IntakeSpin > 0
                        ? 'bg-sky-500 text-slate-950 border-sky-400 font-semibold'
                        : 'bg-slate-900 text-slate-300 border-white/10'
                    }`}
                  >
                    Quay Ø60/Băng 62°
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-white/10">
                  {(
                    [
                      ['chase', 'Theo xe'],
                      ['overview', 'Toàn sân'],
                      ['precision', 'Cận cảnh mũi'],
                    ] as const
                  ).map(([preset, label]) => (
                    <button
                      key={preset}
                      onClick={() => triggerCamera(preset)}
                      className={`px-2.5 py-1 rounded whitespace-nowrap transition-colors ${
                        cameraPreset === preset
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                  <button
                    onClick={() => setCameraTriggerId((n) => n + 1)}
                    className="px-2 py-1 rounded text-slate-400 hover:text-white whitespace-nowrap"
                    title="Về góc mặc định (R)"
                  >
                    Mặc định (R)
                  </button>
                </div>

                <div className="flex items-center gap-2 font-mono-tabular text-[11px] text-slate-300">
                  <span className="text-amber-300">
                    S1: {TILT_STEP_LABELS[telemetry.s1TiltStep] ?? 'Thu gọn'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    S4: {S4_STEP_LABELS[telemetry.s4FlagStep] ?? 'Chạy'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    S5: {S5_STEP_LABELS[telemetry.s5HookStep] ?? 'Thu'}
                    {telemetry.hookLatchedOnBar ? ' (trên xà)' : ''}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Tời: {telemetry.robotYmm}/76 mm</span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setShowPulseTuning((v) => !v)}
                    className={`px-2.5 py-1 rounded whitespace-nowrap flex items-center gap-1 transition-colors ${
                      showPulseTuning
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    }`}
                    title="Chỉnh thời gian xung cửa S3 từng nấc (R3/R2/R1)"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Xung S3</span>
                  </button>
                  <button
                    onClick={() => actionQueueRef.current.push('shake_balls')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 whitespace-nowrap transition-colors"
                  >
                    Lắc (B/L3)
                  </button>
                  <button
                    onClick={() => actionQueueRef.current.push('safe_retract')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 whitespace-nowrap transition-colors"
                  >
                    Thu an toàn (Q)
                  </button>
                  <button
                    onClick={() => matchControlRef.current?.resetArena()}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 whitespace-nowrap flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Đặt lại</span>
                  </button>
                </div>
              </div>

              {showPulseTuning && (
                <div className="px-2.5 py-2 rounded-lg bg-slate-900/95 border border-amber-500/30 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px]">
                  {(
                    [
                      ['r3Sec', 'Xung R3 (9,3°)', 0.45],
                      ['r2Sec', 'Xung R2 (25°)', 0.30],
                      ['fireSec', 'Xung Cháy (42,7°)', 0.26],
                      ['r1Sec', 'Xung R1 (44,9°)', 0.25],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-slate-300">
                        <span>{label}</span>
                        <span className="font-mono-tabular text-amber-300 font-semibold">
                          {gatePulseConfig[key].toFixed(2)}s
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.15}
                        max={0.75}
                        step={0.01}
                        value={gatePulseConfig[key]}
                        onChange={(e) =>
                          setGatePulseConfig((prev) => ({
                            ...prev,
                            [key]: Number(e.target.value),
                          }))
                        }
                        className="cad-slider w-full"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1">
                  <button
                    onPointerDown={() => (virtualInputRef.current.turn = 1)}
                    onPointerUp={() => (virtualInputRef.current.turn = 0)}
                    onPointerLeave={() => (virtualInputRef.current.turn = 0)}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-800 border border-white/10 active:bg-amber-500 active:text-slate-950"
                    title="Quay trái (A / ←)"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onPointerDown={() => (virtualInputRef.current.throttle = 1)}
                    onPointerUp={() => (virtualInputRef.current.throttle = 0)}
                    onPointerLeave={() => (virtualInputRef.current.throttle = 0)}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-800 border border-white/10 active:bg-amber-500 active:text-slate-950"
                    title="Tiến (W / ↑)"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onPointerDown={() => (virtualInputRef.current.throttle = -1)}
                    onPointerUp={() => (virtualInputRef.current.throttle = 0)}
                    onPointerLeave={() => (virtualInputRef.current.throttle = 0)}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-800 border border-white/10 active:bg-amber-500 active:text-slate-950"
                    title="Lùi (S / ↓)"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onPointerDown={() => (virtualInputRef.current.turn = -1)}
                    onPointerUp={() => (virtualInputRef.current.turn = 0)}
                    onPointerLeave={() => (virtualInputRef.current.turn = 0)}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-800 border border-white/10 active:bg-amber-500 active:text-slate-950"
                    title="Quay phải (D / →)"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      const next = !slowModeUi;
                      setSlowModeUi(next);
                      virtualInputRef.current.slowMode = next;
                    }}
                    className={`px-2 py-1.5 rounded border whitespace-nowrap ml-1 ${
                      slowModeUi
                        ? 'bg-sky-500 text-slate-950 border-sky-400 font-semibold'
                        : 'bg-slate-900 text-slate-300 border-white/10'
                    }`}
                  >
                    Chậm (Shift)
                  </button>
                </div>

                <div className="flex items-center gap-1 flex-wrap">
                  <button
                    onClick={() => {
                      const next = !intakeLatchUi;
                      setIntakeLatchUi(next);
                      virtualInputRef.current.intakeDir = next ? 1 : 0;
                    }}
                    className={`px-2.5 py-1.5 rounded font-medium whitespace-nowrap active:scale-95 border transition-colors ${
                      intakeLatchUi
                        ? 'bg-sky-500 text-slate-950 border-sky-300 font-semibold'
                        : 'bg-sky-600 hover:bg-sky-500 text-white border-sky-500'
                    }`}
                  >
                    {intakeLatchUi ? 'Đang hút M3' : 'Hút (Space/R1)'}
                  </button>
                  <button
                    onPointerDown={() => {
                      setIntakeLatchUi(false);
                      virtualInputRef.current.intakeDir = -1;
                    }}
                    onPointerUp={() => (virtualInputRef.current.intakeDir = 0)}
                    onPointerLeave={() => {
                      if (virtualInputRef.current.intakeDir === -1) {
                        virtualInputRef.current.intakeDir = 0;
                      }
                    }}
                    className="px-2 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 whitespace-nowrap"
                  >
                    Đảo (U/R2)
                  </button>
                  {S1_SHORT_LABELS.map((label, step) => (
                    <button
                      key={label}
                      onClick={() => actionQueueRef.current.push(`s1_step_${step}`)}
                      className={`px-2 py-1.5 rounded border whitespace-nowrap ${
                        telemetry.s1TiltStep === step
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                          : 'bg-slate-900 hover:bg-slate-800 border-white/10 text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                  <button
                    onClick={() => actionQueueRef.current.push('gate_pulse')}
                    onPointerDown={() => (virtualInputRef.current.gateOpen = true)}
                    onPointerUp={() => (virtualInputRef.current.gateOpen = false)}
                    onPointerLeave={() => (virtualInputRef.current.gateOpen = false)}
                    className="px-2.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold whitespace-nowrap active:scale-95"
                  >
                    Xả (K/○)
                  </button>
                </div>

                <div className="flex items-center gap-1 flex-wrap">
                  <button
                    onClick={() => actionQueueRef.current.push('s4_extend')}
                    className={`px-2 py-1.5 rounded border whitespace-nowrap ${
                      telemetry.s4FlagStep > 0
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                        : 'bg-slate-900 text-slate-200 border-white/10'
                    }`}
                    title="Vươn tay cờ 1 nấc (3/L1) / Thu (4/L2)"
                  >
                    Cờ (3/4)
                  </button>
                  <button
                    onClick={() => actionQueueRef.current.push('s2_plant')}
                    className="px-2 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 whitespace-nowrap flex items-center gap-1"
                  >
                    <Flag className="w-3 h-3 text-red-400" />
                    <span>Cắm (N/□)</span>
                  </button>
                  <button
                    onClick={() =>
                      actionQueueRef.current.push(
                        telemetry.s5HookStep >= 3 ? 's5_down' : 's5_up'
                      )
                    }
                    className={`px-2 py-1.5 rounded border whitespace-nowrap ${
                      telemetry.s5HookStep > 0
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-semibold'
                        : 'bg-slate-900 text-slate-200 border-white/10'
                    }`}
                    title="Nâng/đặt móc (5) · Hạ/rút móc (6)"
                  >
                    Móc (5/6)
                  </button>
                  <button
                    onPointerDown={() => (virtualInputRef.current.winchDir = 1)}
                    onPointerUp={() => (virtualInputRef.current.winchDir = 0)}
                    onPointerLeave={() => (virtualInputRef.current.winchDir = 0)}
                    className="px-2 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium whitespace-nowrap"
                  >
                    Tời (T/△)
                  </button>
                  <button
                    onPointerDown={() => (virtualInputRef.current.winchDir = -1)}
                    onPointerUp={() => (virtualInputRef.current.winchDir = 0)}
                    onPointerLeave={() => (virtualInputRef.current.winchDir = 0)}
                    className="px-2 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 whitespace-nowrap"
                  >
                    Hạ (✕)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 6. Engineering Drawers */}
      <InspectionDrawer
        open={activeDrawer === 'inspection'}
        onClose={() => setActiveDrawer('none')}
        checkedIds={checkedIds}
        onToggleCheck={handleToggleCheck}
        onResetChecks={() => setCheckedIds([])}
        onFocusSubsystem={handleFocusSubsystem}
      />

      <NotebookDrawer
        open={activeDrawer === 'notebook'}
        onClose={() => setActiveDrawer('none')}
        entries={notebookEntries}
        onAddEntry={(entry) => setNotebookEntries((prev) => [entry, ...prev])}
        onDeleteEntry={(id) =>
          setNotebookEntries((prev) => prev.filter((item) => item.id !== id))
        }
        telemetry={telemetry}
      />

      <AdvisorDrawer
        open={activeDrawer === 'advisor'}
        onClose={() => setActiveDrawer('none')}
        telemetry={telemetry}
        selectedSubsystem={selectedSubsystem}
      />
    </div>
  );
}
