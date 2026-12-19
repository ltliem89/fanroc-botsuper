// Headless logic tests for the FANROC arena simulation (19/12/2026).
// Run: ./node_modules/.bin/tsx scripts/kiem-thu-sim.ts
// Ball/robot positions are injected where a human driver would be needed;
// that proves the mechanisms and state machine, NOT the real robot.
import {
  createInitialSimState, stepFanrocSimulation, resetMatchBalls, resetRobotToStart,
  FIXED_PHYSICS_DT, type FanrocSimState, type SimStepControls,
} from '../src/sim/fanrocSim';

const idle: SimStepControls = { throttle: 0, turn: 0, slowMode: false, intakeDir: 0, winchDir: 0, gateHold: false };
const run = (s: FanrocSimState, sec: number, c: Partial<SimStepControls> = {}) => {
  const ctl = { ...idle, ...c };
  for (let i = 0; i < Math.round(sec / FIXED_PHYSICS_DT); i++) stepFanrocSimulation(s, FIXED_PHYSICS_DT, ctl);
};
let pass = 0, fail = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  [' + detail + ']' : ''}`);
  ok ? pass++ : fail++;
};
const clearBalls = (s: FanrocSimState) => s.balls.forEach((b, i) => {
  b.phase = 'free'; b.x = 1.1; b.z = -1.1 + (i % 5) * 0.01; b.y = 0.02; b.vx = b.vy = b.vz = 0;
});

// 1. Match start: 10 s standby -> running, no free points
{
  const s = createInitialSimState();
  resetRobotToStart(s); resetMatchBalls(s, 'dispenser');
  s.matchPhase = 'standby10s'; s.standbySec = 10; s.timeRemainingSec = 180;
  run(s, 9);
  check('standby con dung sau 9s', s.matchPhase === 'standby10s', s.matchPhase);
  run(s, 2);
  check('het 10s -> running, dong ho chay', (s.matchPhase as string) === 'running' && s.timeRemainingSec < 180,
    `${s.matchPhase} ${s.timeRemainingSec.toFixed(1)}s`);
  check('diem dau tran = 0 (khong con +283 oan)', s.score.finalScore === 0, JSON.stringify(s.score));
  check('khong bong NaN', s.balls.every(b => isFinite(b.x + b.y + b.z)));
}

// 2. Driving W/A/D/S
{
  const s = createInitialSimState(); clearBalls(s);
  s.x = -0.9; s.z = 1.0; s.yaw = Math.PI; s.matchPhase = 'running';
  run(s, 2, { throttle: 1 });
  check('W 2s: xe chay ve phia truoc', s.z < 0.45, `z 1.00 -> ${s.z.toFixed(3)} v=${s.linVel.toFixed(2)}m/s`);
  const y0 = s.yaw; run(s, 1, { turn: 1 });
  check('A 1s: quay trai', s.yaw > y0 + 0.8, `yaw +${(s.yaw - y0).toFixed(2)}rad`);
  const y1 = s.yaw; run(s, 1, { turn: -1 });
  check('D 1s: quay phai', s.yaw < y1 - 0.8, `yaw ${(s.yaw - y1).toFixed(2)}rad`);
  const z0 = s.z; s.yaw = Math.PI; s.linVel = 0; run(s, 1, { throttle: -1 });
  check('S 1s: lui', s.z > z0 + 0.1, `z ${z0.toFixed(3)} -> ${s.z.toFixed(3)}`);
  run(s, 0.6);
  check('tha phim: xe dung', Math.abs(s.linVel) < 0.01, `v=${s.linVel.toFixed(3)}`);
  // standby penalty, but wheels are NOT locked forever
  s.matchPhase = 'standby10s'; s.standbySec = 10; const cards = s.s02YellowCards;
  run(s, 0.5, { throttle: 1 });
  check('lai trong 10s: phat the, khong khoa cung', s.s02YellowCards === cards + 1 && Math.abs(s.linVel) > 0.05);
}

// 3. Intake: 3 balls at the roller -> conveyor -> EVA comb -> hopper
{
  const s = createInitialSimState(); clearBalls(s);
  s.x = 0; s.z = 0.85; s.yaw = Math.PI; s.matchPhase = 'running';
  [-0.055, 0, 0.055].forEach((lx, k) => {
    const b = s.balls[150 + k]; b.x = lx; b.z = 0.85 - 0.098; b.y = 0.02;
  });
  run(s, 6, { intakeDir: 1 });
  const hop = s.balls.filter(b => b.phase === 'hopper').length;
  const carried = s.balls.filter(b => b.phase !== 'free').length;
  check('hut 3 bong len bang 62 do vao khay', hop >= 2, `hopper=${hop} carried=${carried} jam=${s.beltSlipping}`);
  run(s, 3, { intakeDir: -1 });
  check('U dao chieu khong lam NaN/ket cung', s.balls.every(b => isFinite(b.x + b.y + b.z)));
}

// 4. Discharge at every S1 step + pocket interlock
for (const step of [1, 2, 3, 4]) {
  const s = createInitialSimState(); clearBalls(s);
  s.x = 0; s.z = 0.85; s.yaw = Math.PI; s.matchPhase = 'running';
  for (let k = 0; k < 6; k++) {
    const b = s.balls[150 + k];
    b.phase = 'hopper'; b.lx = (k % 3 - 1) * 0.045; b.lz = 0.03 + Math.floor(k / 3) * 0.045;
    b.ly = 0.21; b.lvx = b.lvy = b.lvz = 0;
  }
  s.actionQueue.push('gate_pulse'); run(s, 0.2);
  if (step === 1) check('khoa: xa khi mang con thu -> cua dong', s.s3GateOpen === 0);
  s.actionQueue.push(`s1_step_${step}`);
  run(s, 2.0); // servo to angle, balls roll to gate
  const before = s.balls.filter(b => b.phase !== 'free').length;
  run(s, 4, { gateHold: true });
  const after = s.balls.filter(b => b.phase !== 'free').length;
  check(`xa nac S1=${step} (${s.curChuteAngleDeg.toFixed(1)} do)`, after < before,
    `carried ${before} -> ${after}, reach=${s.reachMm}mm`);
  check(`nac ${step} vuon <=500mm`, s.reachMm <= 500, `${s.reachMm}mm`);
}
{
  const s = createInitialSimState(); clearBalls(s); s.matchPhase = 'running';
  const b = s.balls[150]; b.phase = 'chute'; b.chuteS = 0.15; b.lx = 0;
  s.s1TiltStep = 1; s.actionQueue.push('safe_retract'); run(s, 0.05);
  check('khoa: Q khong thu mang khi con bong trong tui', s.s1TiltStep === 1, s.lastAlert ?? '');
}

// 5. Flag plant
{
  const s = createInitialSimState(); clearBalls(s);
  s.x = -0.432; s.z = 0.67; s.yaw = Math.PI; s.matchPhase = 'running'; s.s4FlagStep = 4;
  s.actionQueue.push('s2_plant'); run(s, 0.2);
  check('cam co vao lo nui C', s.mountains[2].hasFlag && !s.hasFlagLoaded,
    `flag=${s.mountains[2].hasFlag} reach=${s.reachMm}mm score=${s.score.finalScore}`);
  check('tay co vuon <=500mm', s.reachMm <= 500, `${s.reachMm}mm`);
}

// 6. Climb: hook on bar -> winch lift
{
  const s = createInitialSimState(); clearBalls(s);
  s.x = -0.75; s.z = -0.68; s.yaw = 0; s.matchPhase = 'running'; s.s5HookStep = 2;
  run(s, 0.3);
  check('moc yen ngua bat xà', s.hookLatchedOnBar, `bar=${s.hookBarIdx}`);
  s.actionQueue.push('s5_down'); run(s, 0.1);
  run(s, 10, { winchDir: 1 });
  check('toi nang xe', s.y > 0.06, `y=${(s.y * 1000).toFixed(0)}mm zone=${s.climbZone} K=${s.score.multiplierK}`);
  run(s, 2);
  check('coc giu cao khi tha T', s.y > 0.06, `y=${(s.y * 1000).toFixed(0)}mm`);
}

// 7. End of match locks motors; reset restores
{
  const s = createInitialSimState(); s.matchPhase = 'running'; s.timeRemainingSec = 0.5;
  s.x = -0.9; s.z = 1.0; s.yaw = Math.PI;
  run(s, 1, { throttle: 1 });
  const z = s.z; run(s, 1.5, { throttle: 1 });
  check('het gio: khoa dong co', (s.matchPhase as string) === 'ended' && Math.abs(s.z - z) < 0.03, `${s.matchPhase} dz=${Math.abs(s.z - z).toFixed(3)}`);
  resetRobotToStart(s); resetMatchBalls(s, 'ready'); s.matchPhase = 'idle';
  run(s, 1, { throttle: 1 });
  check('dat lai: lai duoc ngay', s.z < 1.04, `z=${s.z.toFixed(3)}`);
}

// 8. Performance of one physics step, 300 balls
{
  const s = createInitialSimState(); resetMatchBalls(s, 'dispenser'); s.matchPhase = 'running';
  const t = performance.now(); const N = 2400;
  for (let i = 0; i < N; i++) stepFanrocSimulation(s, FIXED_PHYSICS_DT, { ...idle, throttle: 1, intakeDir: 1 });
  const ms = (performance.now() - t) / N;
  console.log(`PERF  ${ms.toFixed(3)} ms/step 120Hz -> ${(ms * 2).toFixed(2)} ms/frame at 60fps (300 balls, this VM)`);
  check('vat ly < 4ms/frame', ms * 2 < 4);
}
console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
