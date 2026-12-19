import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createProceduralTextures } from '../three/textures';
import {
  createThingBotHG1,
  type RobotRigState,
} from '../three/robotHG1';
import {
  createFanrocArena,
  type BallColor,
  type ClimbZone,
  type MatchScoreSnapshot,
} from '../three/arenaFanroc';
import {
  createInitialSimState,
  resetMatchBalls,
  resetRobotToStart,
  setSimAlert,
  stepFanrocSimulation,
  FIXED_PHYSICS_DT,
  type GatePulseConfig,
  type SimStepControls,
} from '../sim/fanrocSim';

export type WorkspaceMode = 'cad' | 'arena';
export type CameraPreset =
  | 'overview'
  | 'intake'
  | 'hopper'
  | 'flagArm'
  | 'climber'
  | 'electronics'
  | 'battery'
  | 'chase'
  | 'precision';

export interface VirtualGamepadInput {
  throttle: number;
  turn: number;
  slowMode: boolean;
  intakeDir: -1 | 0 | 1;
  winchDir: -1 | 0 | 1;
  gateOpen: boolean;
}

export interface LiveTelemetry {
  mode: WorkspaceMode;
  matchPhase: 'idle' | 'standby10s' | 'running' | 'ended';
  timeRemainingSec: number;
  standbySec: number;
  robotXmm: number;
  robotZmm: number;
  robotYmm: number;
  speedMps: number;
  isDriving: boolean;
  fps: number;
  carriedBalls: BallColor[];
  hopperJammed: boolean;
  s1TiltStep: number;
  s4FlagStep: number;
  hasFlagLoaded: boolean;
  s5HookStep: number;
  hookLatchedOnBar: boolean;
  m4WinchSpool: number;
  robotReachMm: number;
  nearestMountainGapMm: number | null;
  score: MatchScoreSnapshot;
  lastAlert: string | null;
  intakeCount: number;
  beltSlipping: boolean;
  s1AngleDeg: number;
  gamepadName: string | null;
}

interface ThingBotViewport3DProps {
  mode: WorkspaceMode;
  cameraPreset: CameraPreset;
  cameraTriggerId: number;
  cadRig: RobotRigState;
  selectedSubsystem: string | null;
  onSelectSubsystem: (id: string | null) => void;
  virtualInputRef: React.MutableRefObject<VirtualGamepadInput>;
  actionQueueRef: React.MutableRefObject<string[]>;
  matchControlRef: React.MutableRefObject<{
    startMatch: () => void;
    resetArena: () => void;
  } | null>;
  onTelemetryUpdate: (telemetry: LiveTelemetry) => void;
  gatePulseConfig?: GatePulseConfig;
}

// Pre-allocated scratch vectors for zero-GC per-frame updates
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _prevRobotPos = new THREE.Vector3();
const _curRobotPos = new THREE.Vector3();
const _deltaRobotPos = new THREE.Vector3();
const _camRelOffset = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

export const ThingBotViewport3D: React.FC<ThingBotViewport3DProps> = ({
  mode,
  cameraPreset,
  cameraTriggerId,
  cadRig,
  selectedSubsystem,
  onSelectSubsystem,
  virtualInputRef,
  actionQueueRef,
  matchControlRef,
  onTelemetryUpdate,
  gatePulseConfig,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglLost, setWebglLost] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const cadRigRef = useRef(cadRig);
  cadRigRef.current = cadRig;
  const selectedSubRef = useRef(selectedSubsystem);
  selectedSubRef.current = selectedSubsystem;
  const onSelectSubRef = useRef(onSelectSubsystem);
  onSelectSubRef.current = onSelectSubsystem;
  const onTelemetryRef = useRef(onTelemetryUpdate);
  onTelemetryRef.current = onTelemetryUpdate;
  const gatePulseRef = useRef(gatePulseConfig);
  gatePulseRef.current = gatePulseConfig;

  const pausedRef = useRef(false);
  const cameraPresetRef = useRef(cameraPreset);
  const cameraTransitionActiveRef = useRef(false);
  const userOrbitedRef = useRef(false);

  useEffect(() => {
    cameraPresetRef.current = cameraPreset;
    cameraTransitionActiveRef.current = true;
    userOrbitedRef.current = false;
  }, [cameraPreset, cameraTriggerId, mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL detection
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(isSoftwareGl ? 0.65 : Math.min(window.devicePixelRatio, 1.5)); // 2x DPR + soft shadows was a main jank source on school GPUs
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );

    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.outline = 'none';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const onContextRestored = () => {
      setWebglLost(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // 2. Scene, Fog & Environment
    const cadBgColor = new THREE.Color(0x0b0f14);
    const arenaBgColor = new THREE.Color(0x161e29);
    const scene = new THREE.Scene();
    scene.background = cadBgColor.clone();
    scene.fog = new THREE.FogExp2(0x0b0f14, 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3. Camera & Full-Freedom OrbitControls
    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || window.innerWidth) /
        (container.clientHeight || window.innerHeight),
      0.04,
      35
    );
    camera.position.set(0.62, 0.54, 0.72);

    const controls = new OrbitControls(camera, canvas);
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.zoomSpeed = 1.1;
    controls.rotateSpeed = 0.85;
    controls.panSpeed = 0.8;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 0.25;
    controls.maxDistance = 7.2;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.target.set(0, 0.25, 0);

    controls.addEventListener('start', () => {
      cameraTransitionActiveRef.current = false;
      userOrbitedRef.current = true;
    });

    // 4. Three-Point Competition Hall Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x334155, 1.08);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
    keyLight.position.set(2.4, 4.6, 2.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1536, 1536);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 11;
    keyLight.shadow.camera.left = -2.0;
    keyLight.shadow.camera.right = 2.0;
    keyLight.shadow.camera.top = 2.0;
    keyLight.shadow.camera.bottom = -2.0;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.015;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.08);
    rimLight.position.set(-2.5, 2.6, -2.5);
    scene.add(rimLight);

    // 5. Procedural Textures, Pedestal, Contact Shadow, Robot & Arena
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());

    const cadStudioGroup = new THREE.Group();
    const cadFloorGeo = new THREE.PlaneGeometry(14, 14);
    cadFloorGeo.rotateX(-Math.PI / 2);
    const cadFloorMat = new THREE.MeshStandardMaterial({
      map: textures.workshopFloorColor,
      roughness: 0.88,
      metalness: 0.1,
    });
    const cadFloor = new THREE.Mesh(cadFloorGeo, cadFloorMat);
    cadFloor.position.y = -0.002;
    cadFloor.receiveShadow = true;

    const pedestalGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.016, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x161d28,
      roughness: 0.55,
      metalness: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.008;
    pedestal.receiveShadow = true;
    cadStudioGroup.add(cadFloor, pedestal);
    scene.add(cadStudioGroup);

    const contactShadowGeo = new THREE.PlaneGeometry(0.46, 0.46);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowAlpha,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.position.y = 0.002;
    scene.add(contactShadow);

    const robot = createThingBotHG1(textures, isSoftwareGl);
    scene.add(robot.root);

    const arena = createFanrocArena(textures, isSoftwareGl);
    scene.add(arena.root);

    const initIsArena = modeRef.current === 'arena';
    arena.root.visible = initIsArena;
    cadStudioGroup.visible = !initIsArena;
    robot.updateKinematics(cadRigRef.current, 0.016);

    if (!isSoftwareGl) {
      // Compile CAD *and* arena shaders up front: compiling only the visible
      // group made the first entry into the arena hitch while shaders built.
      arena.root.visible = true;
      cadStudioGroup.visible = true;
      renderer.compile(scene, camera);
      arena.root.visible = initIsArena;
      cadStudioGroup.visible = !initIsArena;
    }

    // 6. Subsystem Raycasting & Focus Retention
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      canvas.focus({ preventScroll: true });
    };
    const onPointerUp = (e: PointerEvent) => {
      if (modeRef.current !== 'cad') return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const rect = canvas.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(robot.rig.interactableMeshes, false);
      if (hits.length > 0) {
        const subId = hits[0].object.userData.subsystemId as string;
        onSelectSubRef.current(subId);
      } else {
        onSelectSubRef.current(null);
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    // 7. Continuous Keyboard Input (Non-overlapping Section 7 Keymap)
    const keys: Record<string, boolean> = {};
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (
        modeRef.current === 'arena' &&
        (e.code === 'ArrowUp' ||
          e.code === 'ArrowDown' ||
          e.code === 'ArrowLeft' ||
          e.code === 'ArrowRight' ||
          e.code === 'Space')
      ) {
        e.preventDefault();
        if (document.activeElement instanceof HTMLButtonElement) {
          document.activeElement.blur();
        }
      }
      keys[e.code] = true;

      if (modeRef.current === 'arena' && !e.repeat) {
        if (e.code === 'Digit1') actionQueueRef.current.push('s1_down'); // toward Thu gọn
        if (e.code === 'Digit2') actionQueueRef.current.push('s1_up');   // step R3 -> R2 -> Fire -> R1
        if (e.code === 'KeyK') actionQueueRef.current.push('gate_pulse');
        if (e.code === 'KeyB') actionQueueRef.current.push('shake_balls');
        if (e.code === 'Digit3') actionQueueRef.current.push('s4_extend');
        if (e.code === 'Digit4') actionQueueRef.current.push('s4_retract');
        if (e.code === 'KeyN') actionQueueRef.current.push('s2_plant');
        if (e.code === 'Digit5') actionQueueRef.current.push('s5_up');
        if (e.code === 'Digit6') actionQueueRef.current.push('s5_down');
        if (e.code === 'KeyQ') actionQueueRef.current.push('safe_retract');
        if (e.code === 'KeyP') pausedRef.current = !pausedRef.current;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    const onWindowBlur = () => {
      for (const k of Object.keys(keys)) {
        keys[k] = false;
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true, passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    // 8. Arena Physics & Match State
    // 19/12 ROOT-CAUSE FIX. This viewport used to keep its own duplicate robot
    // state and call arena.resetMatchBalls / arena.updateBallsAndScore /
    // arena.tryPlantFlagOnNearestMountain / arena.dropBallAtIntake -- none of
    // which exist on FanrocArena (arenaFanroc.ts only renders; the physics
    // lives in sim/fanrocSim.ts). tsc reported exactly those 6 errors, but the
    // app was only ever built with vite (no type check), so at runtime the
    // first arena frame threw "arena.updateBallsAndScore is not a function"
    // *before* requestAnimationFrame was re-armed at the end of tick(): the
    // whole render loop died permanently, and "Bat Dau Tran" threw inside
    // startMatch before the match phase was ever set. That is why the robot
    // "khong co chay". Now there is ONE simulation: fanrocSim, rendered by
    // arena.syncFromSimState (300 instanced balls, flags, effects).
    const sim = createInitialSimState();
    arena.syncFromSimState(sim, 0);
    _prevRobotPos.set(sim.x, sim.y, sim.z);

    const beginMatch = (scatter: 'dispenser' | 'ready') => {
      resetRobotToStart(sim);
      if (gatePulseRef.current) sim.gatePulseConfig = gatePulseRef.current;
      resetMatchBalls(sim, scatter, arena.hooks);
      arena.syncFromSimState(sim, 0);
      _prevRobotPos.set(sim.x, sim.y, sim.z);
      pausedRef.current = false;
      physicsAccum = 0;
      // Take keyboard focus off the clicked button so W/A/S/D/Space drive the
      // robot instead of re-triggering the button.
      canvas.focus({ preventScroll: true });
    };

    matchControlRef.current = {
      startMatch: () => {
        beginMatch('dispenser');
        sim.matchPhase = 'standby10s';
        sim.standbySec = 10;
        sim.timeRemainingSec = 180;
        setSimAlert(sim, '10s khởi động xả bóng: Robot đứng yên, hết 10s lái W/A/S/D!');
      },
      resetArena: () => {
        beginMatch('ready');
        sim.matchPhase = 'idle';
        sim.standbySec = 0;
        sim.timeRemainingSec = 180;
        setSimAlert(sim, 'Đã đặt lại sân đấu FANROC V3. Lái tự do bằng W/A/S/D.');
      },
    };

    let physicsAccum = 0;
    let gamepadName: string | null = null;
    const prevPadButtons: boolean[] = [];

    // Standard-mapping gamepad (PS2-style pads via USB adapter report this
    // mapping in Chrome; exact button numbers still need a check on the real
    // pad). Left stick drives, held buttons feed the same controls as keys,
    // edge-triggered buttons push the same actions as the number keys.
    const pollGamepad = (c: SimStepControls) => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((g) => g && g.connected) ?? null;
      gamepadName = pad ? pad.id.slice(0, 48) : null;
      if (!pad) return;
      const dead = (v: number) => (Math.abs(v) < 0.14 ? 0 : v);
      c.throttle += -dead(pad.axes[1] ?? 0);
      c.turn += -dead(pad.axes[0] ?? 0);
      const b = (i: number) => Boolean(pad.buttons[i]?.pressed);
      if (b(7) || b(5)) c.intakeDir = 1; // R2/R1 intake
      if (b(6)) c.intakeDir = -1; // L2 reverse / un-jam
      if (b(4)) c.slowMode = true; // L1 slow
      if (b(0)) c.gateHold = true; // cross: hold gate
      if (b(12)) c.winchDir = 1; // dpad up hoist
      if (b(13)) c.winchDir = -1; // dpad down lower
      const edges: Array<[number, string]> = [
        [2, 's1_up'], [1, 's1_down'], [3, 'gate_pulse'], [10, 'shake_balls'],
        [14, 's4_extend'], [15, 's4_retract'], [11, 's2_plant'], [9, 'safe_retract'],
      ];
      for (const [i, act] of edges) {
        if (b(i) && !prevPadButtons[i]) actionQueueRef.current.push(act);
      }
      for (let i = 0; i < pad.buttons.length; i++) prevPadButtons[i] = b(i);
    };

    // 9. ResizeObserver
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', onResize);

    // 10. Main 60 FPS Animation Loop
    let frameId = 0;
    let disposed = false;
    let firstFrameSignaled = false;
    let lastTime = performance.now();
    let telemetryTimer = 0;
    let fpsAccum = 0;
    let fpsFrames = 0;
    let measuredFps = 60;
    let prevYaw = sim.yaw;
    let lastEmissiveSel: string | null | undefined = undefined;

    const updateCamera = (dt: number, isArena: boolean) => {
      const preset = cameraPresetRef.current;

      if (isArena && (preset === 'chase' || preset === 'precision')) {
        _curRobotPos.set(sim.x, sim.y, sim.z);
        _deltaRobotPos.subVectors(_curRobotPos, _prevRobotPos);
        camera.position.add(_deltaRobotPos);
        controls.target.add(_deltaRobotPos);
        _prevRobotPos.copy(_curRobotPos);

        const yawDelta = sim.yaw - prevYaw;
        if (!userOrbitedRef.current && !cameraTransitionActiveRef.current && preset === 'chase' && Math.abs(yawDelta) > 1e-5) {
          _camRelOffset.subVectors(camera.position, controls.target);
          _camRelOffset.applyAxisAngle(_upAxis, yawDelta * 0.9);
          camera.position.copy(controls.target).add(_camRelOffset);
        }
      } else {
        _prevRobotPos.set(sim.x, sim.y, sim.z);
      }
      prevYaw = sim.yaw;

      if (!cameraTransitionActiveRef.current) return;

      if (!isArena) {
        if (preset === 'intake') {
          _camTargetPos.set(0.38, 0.26, 0.42);
          _camTargetLook.set(0, 0.09, 0.04);
        } else if (preset === 'hopper') {
          _camTargetPos.set(0.42, 0.34, 0.44);
          _camTargetLook.set(0, 0.17, 0.08);
        } else if (preset === 'flagArm') {
          _camTargetPos.set(-0.48, 0.46, 0.38);
          _camTargetLook.set(-0.12, 0.36, 0.12);
        } else if (preset === 'climber') {
          _camTargetPos.set(0.48, 0.56, -0.46);
          _camTargetLook.set(0, 0.42, -0.06);
        } else if (preset === 'electronics') {
          _camTargetPos.set(-0.34, 0.25, -0.45);
          _camTargetLook.set(0, 0.085, -0.1);
        } else if (preset === 'battery') {
          _camTargetPos.set(0.3, 0.16, -0.42);
          _camTargetLook.set(0, 0.032, -0.075);
        } else {
          _camTargetPos.set(-0.62, 0.54, 0.72);
          _camTargetLook.set(0, 0.26, 0);
        }
      } else {
        const sinY = Math.sin(sim.yaw);
        const cosY = Math.cos(sim.yaw);
        if (preset === 'chase') {
          _camTargetPos.set(sim.x - sinY * 1.18, sim.y + 0.82, sim.z - cosY * 1.18);
          _camTargetLook.set(sim.x + sinY * 0.42, sim.y + 0.14, sim.z + cosY * 0.42);
        } else if (preset === 'precision') {
          _camTargetPos.set(
            sim.x - sinY * 0.74 - cosY * 0.28,
            sim.y + 0.5,
            sim.z - cosY * 0.74 + sinY * 0.28
          );
          _camTargetLook.set(sim.x + sinY * 0.28, sim.y + 0.1, sim.z + cosY * 0.28);
        } else {
          _camTargetPos.set(0, 3.65, 3.15);
          _camTargetLook.set(0, 0.0, 0.08);
        }
      }

      const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-8 * dt);
      camera.position.lerp(_camTargetPos, alpha);
      controls.target.lerp(_camTargetLook, alpha);

      if (
        camera.position.distanceTo(_camTargetPos) < 0.015 &&
        controls.target.distanceTo(_camTargetLook) < 0.015
      ) {
        cameraTransitionActiveRef.current = false;
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      // Clamp hard: the old 0.36 s allowance let one hitch queue 10 physics
      // substeps and spiral. Physics runs on a fixed 120 Hz accumulator below.
      const totalDt = Math.min(Math.max(rawDt, 0.001), 0.1);
      const dt = totalDt;
      lastTime = now;

      fpsAccum += rawDt;
      fpsFrames++;
      if (fpsAccum >= 0.5) {
        measuredFps = Math.round(fpsFrames / fpsAccum);
        fpsAccum = 0;
        fpsFrames = 0;
      }

      const isArena = modeRef.current === 'arena';
      arena.root.visible = isArena;
      cadStudioGroup.visible = !isArena;

      const targetBg = isArena ? arenaBgColor : cadBgColor;
      (scene.background as THREE.Color).copy(targetBg);
      (scene.fog as THREE.FogExp2).color.copy(targetBg);
      (scene.fog as THREE.FogExp2).density = isArena ? 0.038 : 0.065;

      let isDrivingNow = false;

      if (!isArena) {
        robot.root.position.set(0, 0, 0);
        robot.root.rotation.set(0, 0, 0);
        contactShadow.position.set(0, 0.002, 0);
        contactShadowMat.opacity = 0.52;
        const curCad = cadRigRef.current;
        if (curCad.m3IntakeSpin > 0 && curCad.transitBalls.length === 0) {
          const tCycle = (now * 0.00075) % 1;
          robot.updateKinematics(
            {
              ...curCad,
              transitBalls: [
                { progress: tCycle, color: 'blue' },
                { progress: (tCycle + 0.5) % 1, color: 'orange' },
              ],
            },
            dt
          );
        } else {
          robot.updateKinematics(curCad, dt);
        }

        const sel = selectedSubRef.current;
        if (sel !== lastEmissiveSel) {
          lastEmissiveSel = sel;
          for (const m of robot.rig.interactableMeshes) {
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat && 'emissive' in mat) {
            if (sel && m.userData.subsystemId === sel) {
              mat.emissive.setHex(0x3a2605);
            } else {
              mat.emissive.setHex(0x000000);
            }
          }
          }
        }
      } else {
        if (lastEmissiveSel !== null) {
          lastEmissiveSel = null;
          for (const m of robot.rig.interactableMeshes) {
            const mat = m.material as THREE.MeshStandardMaterial;
            if (mat && 'emissive' in mat) mat.emissive.setHex(0x000000);
          }
        }

        // One simulation, fixed 120 Hz, whatever the display rate is.
        const vIn = virtualInputRef.current;
        const controls: SimStepControls = {
          throttle: vIn.throttle,
          turn: vIn.turn,
          slowMode: vIn.slowMode || Boolean(keys['ShiftLeft'] || keys['ShiftRight']),
          intakeDir: vIn.intakeDir,
          winchDir: vIn.winchDir,
          gateHold: vIn.gateOpen || Boolean(keys['KeyK']),
        };
        if (keys['KeyW'] || keys['ArrowUp']) controls.throttle += 1;
        if (keys['KeyS'] || keys['ArrowDown']) controls.throttle -= 1;
        if (keys['KeyA'] || keys['ArrowLeft']) controls.turn += 1;
        if (keys['KeyD'] || keys['ArrowRight']) controls.turn -= 1;
        if (keys['Space']) controls.intakeDir = 1;
        if (keys['KeyU']) controls.intakeDir = -1;
        if (keys['KeyT']) controls.winchDir = controls.slowMode ? -1 : 1;
        pollGamepad(controls);
        controls.throttle = THREE.MathUtils.clamp(controls.throttle, -1, 1);
        controls.turn = THREE.MathUtils.clamp(controls.turn, -1, 1);
        isDrivingNow = Math.abs(controls.throttle) > 0.05 || Math.abs(controls.turn) > 0.05;

        if (gatePulseRef.current) sim.gatePulseConfig = gatePulseRef.current;
        while (actionQueueRef.current.length > 0) {
          sim.actionQueue.push(actionQueueRef.current.shift()!);
        }

        if (pausedRef.current) {
          physicsAccum = 0;
          sim.lastAlert = 'TẠM DỪNG (P) — bấm P để chạy tiếp.';
          sim.alertTimer = 0.3;
        } else {
          physicsAccum += totalDt;
          let steps = 0;
          while (physicsAccum >= FIXED_PHYSICS_DT && steps < 10) {
            stepFanrocSimulation(sim, FIXED_PHYSICS_DT, controls, arena.hooks);
            physicsAccum -= FIXED_PHYSICS_DT;
            steps++;
          }
          if (steps === 10) physicsAccum = 0; // drop backlog, never spiral
        }

        const shakeOffsetX = sim.shakeTimer > 0 ? Math.sin(now * 0.08) * 0.005 : 0;
        robot.root.position.set(sim.x + shakeOffsetX, sim.y, sim.z);
        robot.root.rotation.set(0, sim.yaw, 0);
        contactShadow.position.set(sim.x, 0.002, sim.z);
        contactShadowMat.opacity = Math.max(0.18, 0.52 - sim.y * 2.5);
        arena.syncFromSimState(sim, totalDt);

        robot.updateKinematics(
          {
            explodeFactor: 0,
            assemblyStep: 10,
            electronicsDrawerOut: false,
            batterySlideMm: 180, // locked z-47.5
            s1TiltStep: sim.s1TiltStep,
            s1AngleDegOverride: sim.curChuteAngleDeg, // visual servo == physics servo
            s2ClampOpen: sim.s2ClampOpen,
            s3GateOpen: sim.s3GateOpen,
            s4FlagStep: sim.s4FlagStep,
            s5HookStep: sim.s5HookStep,
            hookLatchedOnBar: sim.hookLatchedOnBar,
            hookWorldPos: sim.hookWorldPos,
            m3IntakeSpin: sim.m3Spin,
            m4WinchSpool: sim.m4WinchSpool,
            winchLowering: sim.winchLowering,
            hasFlagLoaded: sim.hasFlagLoaded,
            // The 300 instanced arena balls ARE the carried balls; drawing the
            // robot's CAD hopper slots too would double every ball.
            carriedBallColors: [],
            transitBalls: [],
            leftWheelAngle: sim.leftWheelAngle,
            rightWheelAngle: sim.rightWheelAngle,
            showRuleCage: false,
            xrayHopper: false,
            selectedSubsystem: null,
          },
          totalDt
        );
      }

      updateCamera(totalDt, isArena);
      controls.update();
      renderer.render(scene, camera);

      if (!firstFrameSignaled) {
        firstFrameSignaled = true;
        setSceneReady(true);
      }

      telemetryTimer += totalDt;
      if (telemetryTimer >= 0.12) { // ~8 Hz: each update re-renders the whole React HUD
        telemetryTimer = 0;

        let nearestGapMm: number | null = null;
        if (isArena) {
          const noseX = sim.x + Math.sin(sim.yaw) * 0.1325;
          const noseZ = sim.z + Math.cos(sim.yaw) * 0.1325;
          for (const m of arena.mountains) {
            const dx = Math.max(0, Math.abs(noseX - m.cx) - 0.2075);
            const dz = Math.max(0, Math.abs(noseZ - m.cz) - 0.2065);
            const gapMm = Math.round(Math.hypot(dx, dz) * 1000);
            if (gapMm <= 200 && (nearestGapMm === null || gapMm < nearestGapMm)) {
              nearestGapMm = gapMm;
            }
          }
        }

        onTelemetryRef.current({
          mode: modeRef.current,
          matchPhase: sim.matchPhase,
          timeRemainingSec: sim.timeRemainingSec,
          standbySec: sim.standbySec,
          robotXmm: Math.round(sim.x * 1000),
          robotZmm: Math.round(sim.z * 1000),
          robotYmm: Math.round(sim.y * 1000),
          speedMps: Number(Math.abs(sim.linVel).toFixed(2)),
          isDriving: isDrivingNow,
          fps: measuredFps,
          carriedBalls: sim.balls.filter((bb) => bb.phase !== 'free').map((bb) => bb.color),
          hopperJammed: sim.hopperJammed,
          s1TiltStep: sim.s1TiltStep,
          s4FlagStep: sim.s4FlagStep,
          hasFlagLoaded: sim.hasFlagLoaded,
          s5HookStep: sim.s5HookStep,
          hookLatchedOnBar: sim.hookLatchedOnBar,
          m4WinchSpool: sim.m4WinchSpool,
          robotReachMm: sim.reachMm,
          nearestMountainGapMm: nearestGapMm,
          score: sim.score,
          lastAlert: sim.lastAlert,
          intakeCount: sim.balls.filter((bb) => bb.phase === 'intake' || bb.phase === 'conveyor').length,
          beltSlipping: sim.beltSlipping,
          s1AngleDeg: Math.round(sim.curChuteAngleDeg * 10) / 10,
          gamepadName,
        });
      }

    };

    // Re-arm BEFORE running the frame, and never let one bad frame kill the
    // loop for good (that is exactly how the arena used to freeze forever).
    // Software GL also uses rAF now: the old fence-poll + setTimeout(16)
    // path paced frames unevenly and felt like stutter.
    const loop = () => {
      if (disposed) return;
      frameId = requestAnimationFrame(loop);
      try {
        tick();
      } catch (err) {
        console.error('[ThingBotViewport3D] frame error (loop kept alive):', err);
      }
    };
    frameId = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown, { capture: true });
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      controls.dispose();
      cadFloorGeo.dispose();
      cadFloorMat.dispose();
      pedestalGeo.dispose();
      pedestalMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      robot.dispose();
      arena.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [actionQueueRef, matchControlRef, virtualInputRef]);

  return (
    <div className="relative w-full h-full bg-[#0B0F14]">
      <div ref={mountRef} className="w-full h-full" />
      {!sceneReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0F14] text-slate-200 z-40">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-3" />
          <div className="text-sm font-medium text-slate-200">
            Đang nạp Đấu Trường FANROC 3D...
          </div>
        </div>
      )}
      {webglLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B0F14]/95 text-slate-200 z-40">
          <div className="max-w-md p-6 border border-slate-700 bg-slate-900 rounded-xl text-center">
            <h2 className="font-display text-2xl font-bold text-amber-400 mb-2">
              Mất ngữ cảnh WebGL 3D
            </h2>
            <p className="text-sm text-slate-300">
              Trình duyệt tạm giải phóng bộ nhớ GPU. Đang chờ khôi phục khung hình 3D hoặc tải lại trang.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
