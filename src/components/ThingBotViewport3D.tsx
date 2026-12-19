import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createProceduralTextures } from '../three/textures';
import {
  createThingBotHG1,
  S4_FLAG_ANGLES_DEG,
  S5_HOOK_ANGLES_DEG,
  type RobotRigState,
  type TransitBallVisual,
} from '../three/robotHG1';
import {
  createFanrocArena,
  type BallColor,
  type ClimbZone,
  type MatchScoreSnapshot,
} from '../three/arenaFanroc';
import type { GatePulseConfig } from '../sim/fanrocSim';
import { S1_CHUTE_ANGLES_DEG } from '../three/robotHG1';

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

const DEFAULT_SCORE: MatchScoreSnapshot = {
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
};

// Pre-allocated scratch vectors for zero-GC per-frame updates
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _hookLocal = new THREE.Vector3();
const _hookWorld = new THREE.Vector3();
const _barVec = new THREE.Vector3();
const _ptVec = new THREE.Vector3();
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
    renderer.setPixelRatio(isSoftwareGl ? 0.65 : Math.min(window.devicePixelRatio, 2));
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
    keyLight.shadow.mapSize.set(2048, 2048);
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
      renderer.compile(scene, camera);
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
    const sim = {
      x: -0.53,
      y: 0,
      z: 1.04,
      yaw: Math.PI, // Facing North (-Z)
      linVel: 0,
      angVel: 0,
      leftWheelAngle: 0,
      rightWheelAngle: 0,
      s1TiltStep: 0,
      s2ClampOpen: 0,
      s3GateOpen: 0,
      gatePulseTimer: 0,
      settleWaitTimer: 0,
      shakeTimer: 0,
      hopperJammed: false,
      s4FlagStep: 0,
      s5HookStep: 0,
      hookLatchedOnBar: false,
      hookBarIdx: -1,
      hookBarT: 0,
      hookWorldPos: new THREE.Vector3(),
      m3Spin: 0,
      m4WinchSpool: 0,
      hasFlagLoaded: true,
      carriedBalls: [] as BallColor[],
      transitBalls: [] as TransitBallVisual[],
      matchPhase: 'idle' as 'idle' | 'standby10s' | 'running' | 'ended',
      standbySec: 0,
      timeRemainingSec: 180,
      climbZone: 'none' as ClimbZone,
      prevClimbZone: 'none' as ClimbZone,
      p12Warnings: 0,
      p12Penalties: 0,
      s02YellowCards: 0,
      p12Cooldown: 0,
      s02Cooldown: 0,
      standbyPenaltyCooldown: 0,
      lastAlert: null as string | null,
      alertTimer: 0,
      score: { ...DEFAULT_SCORE },
    };

    _prevRobotPos.set(sim.x, sim.y, sim.z);

    const setAlert = (msg: string) => {
      sim.lastAlert = msg;
      sim.alertTimer = 2.8;
    };

    const resetRobotToStart = () => {
      sim.x = -0.53;
      sim.y = 0;
      sim.z = 1.04;
      sim.yaw = Math.PI;
      sim.linVel = 0;
      sim.angVel = 0;
      sim.s1TiltStep = 0;
      sim.s2ClampOpen = 0;
      sim.s3GateOpen = 0;
      sim.gatePulseTimer = 0;
      sim.settleWaitTimer = 0;
      sim.shakeTimer = 0;
      sim.hopperJammed = false;
      sim.s4FlagStep = 0;
      sim.s5HookStep = 0;
      sim.hookLatchedOnBar = false;
      sim.hookBarIdx = -1;
      sim.hookBarT = 0;
      sim.m3Spin = 0;
      sim.m4WinchSpool = 0;
      sim.hasFlagLoaded = true;
      sim.carriedBalls = [];
      sim.transitBalls = [];
      sim.climbZone = 'none';
      sim.prevClimbZone = 'none';
      sim.p12Warnings = 0;
      sim.p12Penalties = 0;
      sim.s02YellowCards = 0;
      sim.p12Cooldown = 0;
      sim.s02Cooldown = 0;
      sim.standbyPenaltyCooldown = 0;
      sim.score = { ...DEFAULT_SCORE };
      _prevRobotPos.set(sim.x, sim.y, sim.z);
    };

    matchControlRef.current = {
      startMatch: () => {
        resetRobotToStart();
        arena.resetMatchBalls('dispenser');
        sim.matchPhase = 'standby10s';
        sim.standbySec = 10;
        sim.timeRemainingSec = 180;
        setAlert('10s khởi động xả bóng: Robot đứng yên!');
      },
      resetArena: () => {
        resetRobotToStart();
        arena.resetMatchBalls('ready');
        sim.matchPhase = 'idle';
        sim.standbySec = 0;
        sim.timeRemainingSec = 180;
        setAlert('Đã đặt lại sân đấu FANROC V3.');
      },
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

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 4);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 16);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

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
      const totalDt = Math.min(Math.max(rawDt, 0.001), 0.36);
      const substeps = totalDt > 0.04 ? Math.min(10, Math.ceil(totalDt / 0.036)) : 1;
      const dt = totalDt / substeps;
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

      if (sim.alertTimer > 0) {
        sim.alertTimer -= totalDt;
        if (sim.alertTimer <= 0) sim.lastAlert = null;
      }

      let isDrivingNow = false;
      let reachMm = 265;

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
      } else {
        for (const m of robot.rig.interactableMeshes) {
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat && 'emissive' in mat) mat.emissive.setHex(0x000000);
        }

        let lastWinchDir: -1 | 0 | 1 = 0;

        for (let sub = 0; sub < substeps; sub++) {
          if (sim.matchPhase === 'standby10s') {
            sim.standbySec -= dt;
            if (sim.standbySec <= 0) {
              sim.standbySec = 0;
              sim.matchPhase = 'running';
              setAlert('BẮT ĐẦU 3 PHÚT THI ĐẤU!');
            }
          } else if (sim.matchPhase === 'running') {
            sim.timeRemainingSec -= dt;
            if (sim.timeRemainingSec <= 0) {
              sim.timeRemainingSec = 0;
              sim.matchPhase = 'ended';
              setAlert('HẾT GIỜ! Kiểm tra điểm trận và trạng thái thang.');
            }
          }

          const sinY = Math.sin(sim.yaw);
          const cosY = Math.cos(sim.yaw);

          if (sub === 0) {
            while (actionQueueRef.current.length > 0) {
          const act = actionQueueRef.current.shift()!;
          if (act === 's1_up') {
            if (sim.s4FlagStep >= 3) {
              setAlert('Khóa liên động: Thu tay cờ (4) trước khi hạ máng S1!');
            } else {
              sim.s1TiltStep = Math.min(4, sim.s1TiltStep + 1);
            }
          } else if (act === 's1_down') {
            if (sim.s1TiltStep === 1 && sim.s3GateOpen > 0.3) {
              sim.s3GateOpen = 0;
            }
            if (sim.settleWaitTimer > 0 && sim.s1TiltStep >= 1) {
              setAlert('Lưu ý: Chờ lắng 0,8–1,0s rồi lùi thẳng 60–80 mm trước khi nâng máng!');
            }
            sim.s1TiltStep = Math.max(0, sim.s1TiltStep - 1);
          } else if (act.startsWith('s1_step_')) {
            const step = Number(act.slice(8));
            if (Number.isFinite(step) && step >= 0 && step <= 4) {
              if (step === 0) sim.s3GateOpen = 0;
              sim.s1TiltStep = step;
            }
          } else if (act === 'gate_pulse') {
            if (sim.s1TiltStep === 0) {
              setAlert('Chọn nấc máng S1 (phím 2: R3 / R2 / Cháy / R1) trước khi bấm K xả bóng!');
            } else if (sim.hopperJammed) {
              setAlert('Bóng bắc cầu ở cổ phễu 96 mm! Bấm B để lắc bóng nhả kẹt.');
            } else {
              const gp = gatePulseRef.current;
              sim.gatePulseTimer = gp
                ? [0.25, gp.r3Sec, gp.r2Sec, gp.fireSec, gp.r1Sec][sim.s1TiltStep] ?? 0.25
                : 0.25;
            }
          } else if (act === 'shake_balls') {
            sim.shakeTimer = 0.24;
            if (sim.hopperJammed) {
              sim.hopperJammed = false;
              setAlert('Đã lắc bóng (B): Phá bắc cầu cổ phễu 96 mm thành công!');
            } else {
              setAlert('Lắc khay bóng (B): Dồn bóng về phễu 96 mm.');
            }
          } else if (act === 's4_extend') {
            if (sim.s1TiltStep > 0) {
              setAlert('Khóa liên động: Thu máng S1 (phím 1) trước khi vươn tay cờ!');
            } else {
              sim.s4FlagStep = Math.min(4, sim.s4FlagStep + 1);
            }
          } else if (act === 's4_retract') {
            sim.s4FlagStep = Math.max(0, sim.s4FlagStep - 1);
          } else if (act === 's2_plant') {
            if (sim.hasFlagLoaded && sim.s4FlagStep >= 3) {
              // Exact right-side flag tip world coordinate (lx=-0.130, pivot Y65 Z375, L=0.282, vertical clamp)
              const flagDeg = S4_FLAG_ANGLES_DEG[sim.s4FlagStep] ?? 10.2;
              const flagRad = THREE.MathUtils.degToRad(flagDeg);
              const tipLocalZ = 0.0675 + 0.282 * Math.cos(flagRad);
              const tipLocalY = 0.375 + 0.282 * Math.sin(flagRad) - 0.072;
              const tipLocalX = -0.13;
              const tipX = sim.x + tipLocalX * cosY + tipLocalZ * sinY;
              const tipZ = sim.z - tipLocalX * sinY + tipLocalZ * cosY;
              const tipY = sim.y + tipLocalY;
              if (arena.tryPlantFlagOnNearestMountain(tipX, tipY, tipZ)) {
                sim.hasFlagLoaded = false;
                sim.s2ClampOpen = 1;
                setAlert('Cắm cờ chân côn Ø34 vào lỗ Ø45 thành công (+20/+40đ)!');
              } else {
                setAlert('Chưa trúng tâm lỗ Ø45 — căn vạch ngắm bên phải & tiến tới CẮM (10,2°)!');
              }
            } else if (!sim.hasFlagLoaded) {
              sim.hasFlagLoaded = true;
              sim.s2ClampOpen = 0;
              setAlert('Đã nạp lại cờ dự phòng vào kẹp S2.');
            } else {
              setAlert('Hạ tay cờ về TRƯỚC CẮM / CẮM (phím 3) trước khi mở kẹp N!');
            }
          } else if (act === 's5_up') {
            sim.s5HookStep = Math.min(3, sim.s5HookStep + 1);
          } else if (act === 's5_down') {
            if (sim.s5HookStep === 2 && sim.hookLatchedOnBar) {
              // Retracting S5 fork from ĐẶT -> RÚT leaves detachable saddle hook perched on ladder bar!
              sim.s5HookStep = 1;
              setAlert('S5 đã RÚT chạng ba: Móc yên ngựa nằm trên xà, giữ T để tời nâng 70–84 mm!');
            } else if (sim.y < 0.015 && sim.m4WinchSpool < 0.05) {
              sim.s5HookStep = Math.max(0, sim.s5HookStep - 1);
              if (sim.s5HookStep === 0) sim.hookLatchedOnBar = false;
            } else {
              sim.s5HookStep = Math.max(1, sim.s5HookStep - 1);
            }
          } else if (act === 'safe_retract') {
            sim.s3GateOpen = 0;
            sim.gatePulseTimer = 0;
            sim.s1TiltStep = 0;
            if (sim.hasFlagLoaded) sim.s4FlagStep = 0;
            sim.m3Spin = 0;
            setAlert('Thu an toàn: Đã đóng cửa S3, thu máng S1, thu tay cờ & dừng M3.');
          }
            }
          }

        // Continuous Held-Key Driving Input (WASD + Arrows)
        const vIn = virtualInputRef.current;
        let throttle = vIn.throttle;
        let turn = vIn.turn;
        if (keys['KeyW'] || keys['ArrowUp']) throttle += 1;
        if (keys['KeyS'] || keys['ArrowDown']) throttle -= 1;
        if (keys['KeyA'] || keys['ArrowLeft']) turn += 1;
        if (keys['KeyD'] || keys['ArrowRight']) turn -= 1;
        throttle = THREE.MathUtils.clamp(throttle, -1, 1);
        turn = THREE.MathUtils.clamp(turn, -1, 1);

        isDrivingNow = Math.abs(throttle) > 0.05 || Math.abs(turn) > 0.05;

        // Real HG-1 operating speed: normal 0.52 m/s (0.45..0.55), slow Shift 0.30 m/s (0.25..0.40)
        const slowMode = vIn.slowMode || Boolean(keys['ShiftLeft'] || keys['ShiftRight']);
        const maxLinSpeed = slowMode ? 0.3 : 0.52;
        const maxYawSpeed = slowMode ? 0.78 : 1.85;

        const targetLinVel = throttle * maxLinSpeed;
        const targetAngVel = turn * maxYawSpeed;
        const linLambda = Math.abs(throttle) > 0.05 ? 12 : 16;
        const angLambda = Math.abs(turn) > 0.05 ? 14 : 18;

        sim.linVel = THREE.MathUtils.damp(sim.linVel, targetLinVel, linLambda, dt);
        sim.angVel = THREE.MathUtils.damp(sim.angVel, targetAngVel, angLambda, dt);
        if (Math.abs(sim.linVel) < 0.002) sim.linVel = 0;
        if (Math.abs(sim.angVel) < 0.002) sim.angVel = 0;

        sim.standbyPenaltyCooldown = Math.max(0, sim.standbyPenaltyCooldown - dt);
        if (
          sim.matchPhase === 'standby10s' &&
          (Math.abs(throttle) > 0.1 || Math.abs(turn) > 0.1) &&
          sim.standbyPenaltyCooldown <= 0
        ) {
          sim.s02YellowCards++;
          sim.standbyPenaltyCooldown = 3.0;
          setAlert('LỖI 10s KHỞI ĐỘNG: Robot di chuyển khi chưa hết 10s (−10 điểm)!');
        }

        // Intake M3: Space (intake) / U (reverse)
        let m3Spin = vIn.intakeDir;
        if (keys['Space']) m3Spin = 1;
        if (keys['KeyU']) m3Spin = -1;
        sim.m3Spin = m3Spin;

        // S3 Mouth Gate: K short tap = 0.25s pulse (1-2 balls), holding K longer = continuous open
        sim.gatePulseTimer = Math.max(0, sim.gatePulseTimer - dt);
        sim.settleWaitTimer = Math.max(0, sim.settleWaitTimer - dt);
        sim.shakeTimer = Math.max(0, sim.shakeTimer - dt);

        const gateOpenReq = vIn.gateOpen || Boolean(keys['KeyK']) || sim.gatePulseTimer > 0;
        if (gateOpenReq && sim.s1TiltStep === 0) {
          sim.s3GateOpen = 0;
          sim.gatePulseTimer = 0;
        } else {
          sim.s3GateOpen = gateOpenReq ? 1 : 0;
        }

        // Check S5 Saddle Hook proximity to Ø20 Ladder Bars (y=0.650 m) when ĐẶT (56°) or GIƠ (72°)
        const hookDeg = S5_HOOK_ANGLES_DEG[sim.s5HookStep] ?? 28;
        const hookRad = THREE.MathUtils.degToRad(hookDeg);
        _hookLocal.set(
          0,
          0.465 + Math.sin(hookRad) * 0.235,
          -0.1025 + Math.cos(hookRad) * 0.235
        );
        _hookWorld.set(
          sim.x + _hookLocal.z * sinY,
          sim.y + _hookLocal.y,
          sim.z + _hookLocal.z * cosY
        );

        let nearestBarIdx = -1;
        let nearestBarT = 0;
        let nearestDist = Infinity;
        let nearestClosestX = 0;
        let nearestClosestZ = 0;

        arena.ladderBars.forEach((bar, idx) => {
          _barVec.subVectors(bar.start, bar.end);
          const lenSq = _barVec.lengthSq();
          _ptVec.subVectors(_hookWorld, bar.end);
          const t = THREE.MathUtils.clamp(_ptVec.dot(_barVec) / lenSq, 0, 1);
          const cx = bar.end.x + _barVec.x * t;
          const cz = bar.end.z + _barVec.z * t;
          const d = Math.hypot(_hookWorld.x - cx, _hookWorld.z - cz);
          if (d < nearestDist) {
            nearestDist = d;
            nearestBarIdx = idx;
            nearestBarT = t;
            nearestClosestX = cx;
            nearestClosestZ = cz;
          }
        });

        // Automatically latch saddle hook onto bar when placed at ĐẶT (56°) or GIƠ (72°)
        if (
          !sim.hookLatchedOnBar &&
          sim.s5HookStep >= 2 &&
          nearestBarIdx >= 0 &&
          nearestDist < 0.14 &&
          Math.abs(_hookWorld.y - 0.65) < 0.085
        ) {
          sim.hookLatchedOnBar = true;
          sim.hookBarIdx = nearestBarIdx;
          sim.hookBarT = nearestBarT;
          sim.hookWorldPos.set(nearestClosestX, 0.65, nearestClosestZ);
          setAlert('Móc yên ngựa đã đặt lên xà Ø20! Nhấn 6 (RÚT) rồi lái dọc xà hoặc giữ T kéo tời.');
        }

        // Update latched saddle hook T along the bar when robot rolls along the floor
        if (sim.hookLatchedOnBar && sim.hookBarIdx >= 0) {
          const bar = arena.ladderBars[sim.hookBarIdx];
          if (sim.y < 0.025) {
            _barVec.subVectors(bar.start, bar.end);
            const lenSq = _barVec.lengthSq();
            const comX = sim.x - sinY * 0.0185;
            const comZ = sim.z - cosY * 0.0185;
            _ptVec.set(comX - bar.end.x, 0, comZ - bar.end.z);
            sim.hookBarT = THREE.MathUtils.clamp(_ptVec.dot(_barVec) / lenSq, 0, 1);
          }
          sim.hookWorldPos.copy(bar.end).lerp(bar.start, sim.hookBarT);
          sim.hookWorldPos.y = 0.65;
          // If player drives far away from bar while still grounded and un-winched, release hook
          const comDist = Math.hypot(
            sim.x - sinY * 0.0185 - sim.hookWorldPos.x,
            sim.z - cosY * 0.0185 - sim.hookWorldPos.z
          );
          if (sim.y < 0.015 && sim.m4WinchSpool < 0.05 && comDist > 0.28) {
            sim.hookLatchedOnBar = false;
          }
        }

        // M4 Winch Control: T hoists (Shift+T or virtual winchDir=-1 lowers ratchet)
        let winchDir: -1 | 0 | 1 = vIn.winchDir;
        if (keys['KeyT']) {
          winchDir = slowMode ? -1 : 1;
        }
        lastWinchDir = winchDir;

        if (winchDir > 0) {
          if (!sim.hookLatchedOnBar) {
            if (!sim.lastAlert) {
              setAlert('Hãy đặt móc yên ngựa lên xà Ø20 (5: GIƠ → 6: ĐẶT) trước khi kéo tời T!');
            }
          } else if (sim.s5HookStep > 1) {
            if (!sim.lastAlert) {
              setAlert('Khóa liên động: Nhấn 6 đưa S5 về LEO 12° trước khi giữ T tời nâng!');
            }
          } else if (sim.m3Spin !== 0 || sim.s1TiltStep !== 0) {
            if (!sim.lastAlert) {
              setAlert('Khóa liên động: Dừng M3 và thu máng S1 trước khi kéo tời!');
            }
          } else {
            // 2:1 moving pulley + 6:1 GT2 belt: ~76 mm lift in ~8.2 s (rate ~0.122/s)
            sim.m4WinchSpool = THREE.MathUtils.clamp(sim.m4WinchSpool + dt * 0.125, 0, 1);
          }
        } else if (winchDir < 0) {
          sim.m4WinchSpool = THREE.MathUtils.clamp(sim.m4WinchSpool - dt * 0.22, 0, 1);
        }

        // Ratchet holds height when T is released! Lift target ~76 mm (within 70-84 mm design range)
        const targetY = sim.hookLatchedOnBar ? sim.m4WinchSpool * 0.076 : 0;
        sim.y = THREE.MathUtils.damp(sim.y, targetY, 8, dt);

        if (!sim.hookLatchedOnBar) {
          sim.climbZone = 'none';
        } else if (sim.y < 0.028) {
          sim.climbZone = 'touch';
        } else if (sim.hookBarT >= 0.33) {
          sim.climbZone = 'water';
        } else {
          sim.climbZone = 'earth';
        }

        if (sim.climbZone !== sim.prevClimbZone && sim.climbZone !== 'none') {
          arena.spawnEffect(sim.x, 0.02, sim.z, sim.climbZone === 'water' ? 0x06b6d4 : 0xfacc15);
        }
        sim.prevClimbZone = sim.climbZone;

        // Wheels drive while grounded (allows rolling along ladder bar Earth->Water before hoisting!)
        const wheelGrounded = sim.y < 0.025;
        const activeLin = wheelGrounded ? sim.linVel : 0;
        const activeAng = wheelGrounded ? sim.angVel : 0;

        sim.yaw += activeAng * dt;
        const nSin = Math.sin(sim.yaw);
        const nCos = Math.cos(sim.yaw);

        const wallLimit = 1.055;
        const tryX = THREE.MathUtils.clamp(sim.x + nSin * activeLin * dt, -wallLimit, wallLimit);
        const tryZ = THREE.MathUtils.clamp(sim.z + nCos * activeLin * dt, -wallLimit, wallLimit);

        let resX = tryX;
        let resZ = tryZ;

        if (Math.abs(resX) < 0.38 && resZ < -0.84) {
          if (Math.abs(sim.x) >= 0.38) {
            resX = Math.sign(sim.x) * 0.38;
          } else {
            resZ = -0.84;
          }
        }

        sim.p12Cooldown = Math.max(0, sim.p12Cooldown - dt);
        for (const m of arena.mountains) {
          const halfX = 0.2075 + 0.132;
          const halfZ = 0.2065 + 0.132;
          const dx = resX - m.cx;
          const dz = resZ - m.cz;
          if (Math.abs(dx) < halfX && Math.abs(dz) < halfZ) {
            const penX = halfX - Math.abs(dx);
            const penZ = halfZ - Math.abs(dz);
            if (penX < penZ) {
              resX = m.cx + Math.sign(dx || 1) * halfX;
            } else {
              resZ = m.cz + Math.sign(dz || 1) * halfZ;
            }
            if (Math.abs(activeLin) > 0.44 && sim.p12Cooldown <= 0) {
              sim.p12Cooldown = 2.5;
              if (sim.p12Warnings === 0) {
                sim.p12Warnings = 1;
                setAlert('CẢNH CÁO P12: Đâm mạnh chân núi — dùng Shift chạy chậm 0,30 m/s!');
              } else {
                sim.p12Penalties++;
                setAlert('PHẠT P12 (−5 điểm): Leo/húc chân núi lần 2+!');
              }
            }
          }
        }

        sim.x = resX;
        sim.z = resZ;

        // Compute longitudinal robot reach in mm (max 500 mm law!)
        const flagDegCur = S4_FLAG_ANGLES_DEG[sim.s4FlagStep] ?? 82;
        const flagReachMm =
          sim.s4FlagStep >= 1
            ? Math.round(132.5 + 67.5 + 282 * Math.cos(THREE.MathUtils.degToRad(flagDegCur)) + 17)
            : 265;
        const chuteReachMm =
          sim.s1TiltStep === 1
            ? 421
            : sim.s1TiltStep === 2
              ? 406
              : sim.s1TiltStep === 3
                ? 375
                : sim.s1TiltStep === 4
                  ? 371
                  : 265;
        reachMm = Math.max(265, flagReachMm, chuteReachMm);

        if (reachMm > 500 && !sim.lastAlert) {
          setAlert(`CẢNH BÁO LUẬT: Vươn ${reachMm} mm > giới hạn 500 mm!`);
        }

        // Fence over-reach penalty (S02)
        sim.s02Cooldown = Math.max(0, sim.s02Cooldown - dt);
        const reachAheadM = Math.max(0.1325, (reachMm - 132.5) / 1000);
        const noseTipX = sim.x + nSin * reachAheadM;
        const noseTipZ = sim.z + nCos * reachAheadM;
        if (
          (Math.abs(noseTipX) > 1.2 || Math.abs(noseTipZ) > 1.2) &&
          sim.s02Cooldown <= 0
        ) {
          sim.s02Cooldown = 3.0;
          sim.s02YellowCards++;
          setAlert('THẺ VÀNG S02 (−10 điểm): Cơ cấu vươn ra ngoài rào sân!');
        }

        sim.leftWheelAngle += ((activeLin - activeAng * 0.122) * dt) / 0.0325;
        sim.rightWheelAngle += ((activeLin + activeAng * 0.122) * dt) / 0.0325;

        // ACTIVE app ball transit 19/12 (visual path in robotHG1, numbers from
        // VA-CHAM-DINH-BANG.md): intake, 62 deg bed 205 mm at 0.200 m/s (1.025 s),
        // paddle pushes ball up EVA comb (0.143 s), chute+curtain+drop. Lip margin
        // +2.7 mm in the numeric model; this animation is NOT prototype evidence.
        // fanrocSim.ts holds the fuller local physics; this viewport is what runs.
        for (let i = sim.transitBalls.length - 1; i >= 0; i--) {
          const tb = sim.transitBalls[i];
          const rate =
            tb.progress < 0.22 ? 0.88 : tb.progress < 0.75 ? 0.517 : tb.progress < 0.86 ? 0.769 : 0.4;
          if (tb.progress >= 0.86 || sim.m3Spin > 0.15) {
            tb.progress += dt * rate; // after paddle release gravity finishes, motor or not
            if (tb.progress >= 1) {
              sim.transitBalls.splice(i, 1);
              if (sim.carriedBalls.length < 10) sim.carriedBalls.push(tb.color);
            }
          } else if (sim.m3Spin < -0.15) {
            tb.progress -= dt * rate; // U reverse, also un-jams the comb
            if (tb.progress <= 0) {
              sim.transitBalls.splice(i, 1);
              arena.dropBallAtIntake(tb.color, sim.x, sim.y, sim.z, sim.yaw);
            }
          } // motor off: ball held in paddle pocket / comb
        }

        const shakeOffsetX = sim.shakeTimer > 0 ? Math.sin(now * 0.08) * 0.005 : 0;
        robot.root.position.set(sim.x + shakeOffsetX, sim.y, sim.z);
        robot.root.rotation.set(0, sim.yaw, 0);
        contactShadow.position.set(sim.x, 0.002, sim.z);
        contactShadowMat.opacity = Math.max(0.18, 0.52 - sim.y * 2.5);

          sim.score = arena.updateBallsAndScore(
            dt,
            sim.x,
            sim.y,
            sim.z,
            sim.yaw,
            sim.m3Spin,
            sim.s1TiltStep,
            sim.s3GateOpen,
            sim.carriedBalls,
            sim.climbZone,
            sim.p12Warnings,
            sim.p12Penalties,
            sim.s02YellowCards,
            sim.hopperJammed,
            () => {
              sim.settleWaitTimer = 0.85;
              // Funnel bridging risk (2,4D throat) if packed with >= 9 balls
              if (sim.carriedBalls.length >= 9 && !sim.hopperJammed && Math.random() < 0.28) {
                sim.hopperJammed = true;
                setAlert('Bóng bắc cầu ở cổ phễu 96 mm! Bấm phím B để lắc bóng nhả kẹt.');
              }
            },
            sim.transitBalls.length,
            (capturedColor) => {
              if (sim.carriedBalls.length + sim.transitBalls.length < 10) {
                sim.transitBalls.push({ progress: 0.02, color: capturedColor });
              }
            }
          );
        } // end physics substeps

        robot.updateKinematics(
          {
            explodeFactor: 0,
            assemblyStep: 10,
            electronicsDrawerOut: false,
            batterySlideMm: 180, // locked z-47.5
            s1TiltStep: sim.s1TiltStep,
            s2ClampOpen: sim.s2ClampOpen,
            s3GateOpen: sim.s3GateOpen,
            s4FlagStep: sim.s4FlagStep,
            s5HookStep: sim.s5HookStep,
            hookLatchedOnBar: sim.hookLatchedOnBar,
            hookWorldPos: sim.hookWorldPos,
            m3IntakeSpin: sim.m3Spin,
            m4WinchSpool: sim.m4WinchSpool,
            winchLowering: lastWinchDir < 0,
            hasFlagLoaded: sim.hasFlagLoaded,
            carriedBallColors: sim.carriedBalls,
            transitBalls: sim.transitBalls,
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
      if (telemetryTimer >= 0.08) {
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
          carriedBalls: [...sim.carriedBalls],
          hopperJammed: sim.hopperJammed,
          s1TiltStep: sim.s1TiltStep,
          s4FlagStep: sim.s4FlagStep,
          hasFlagLoaded: sim.hasFlagLoaded,
          s5HookStep: sim.s5HookStep,
          hookLatchedOnBar: sim.hookLatchedOnBar,
          m4WinchSpool: sim.m4WinchSpool,
          robotReachMm: reachMm,
          nearestMountainGapMm: nearestGapMm,
          score: sim.score,
          lastAlert: sim.lastAlert,
          intakeCount: sim.transitBalls.length,
          beltSlipping: false, // no slip model in this viewport (fanrocSim has one)
          s1AngleDeg: S1_CHUTE_ANGLES_DEG[sim.s1TiltStep] ?? -82,
          gamepadName: null, // gamepad polling not in this viewport build
        });
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      firstFrameSignaled = true;
      setSceneReady(true);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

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
