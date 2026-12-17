import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createProceduralTextures } from '../three/textures';
import { createThingBotHG1, type RobotRigState } from '../three/robotHG1';
import {
  createFanrocArena,
  type BallColor,
  type ClimbZone,
  type MatchScoreSnapshot,
} from '../three/arenaFanroc';

export type WorkspaceMode = 'cad' | 'arena';
export type CameraPreset =
  | 'overview'
  | 'intake'
  | 'hopper'
  | 'flagArm'
  | 'climber'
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
  s1TiltStep: number;
  s4FlagExtended: boolean;
  hasFlagLoaded: boolean;
  s5HookEngaged: boolean;
  m4WinchSpool: number;
  nearestMountainGapMm: number | null;
  score: MatchScoreSnapshot;
  lastAlert: string | null;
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

    // 1. Software WebGL detection via GPU renderer string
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
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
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

    // 2. Scene, Fog & Studio Environment (RoomEnvironment)
    const cadBgColor = new THREE.Color(0x0b0f14);
    const arenaBgColor = new THREE.Color(0x161e29);
    const scene = new THREE.Scene();
    scene.background = cadBgColor.clone();
    scene.fog = new THREE.FogExp2(0x0b0f14, 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3. Camera & Full-Freedom OrbitControls (1-finger orbit, 2-finger zoom/pan, scroll zoom)
    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || window.innerWidth) /
        (container.clientHeight || window.innerHeight),
      0.04,
      35
    );
    camera.position.set(0.62, 0.56, 0.72);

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
    controls.target.set(0, 0.22, 0);

    controls.addEventListener('start', () => {
      cameraTransitionActiveRef.current = false;
      userOrbitedRef.current = true;
    });

    // 4. Three-Point Competition Hall Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x334155, 1.05);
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

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.05);
    rimLight.position.set(-2.5, 2.6, -2.5);
    scene.add(rimLight);

    // 5. Procedural Textures, Pedestal, Contact Shadow, Robot & Arena (built ONCE)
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

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 6. Subsystem Raycasting in CAD + Focus Retention on Click
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      // Ensure canvas gets keyboard focus smoothly without scrolling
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

    // 7. Continuous Keyboard Input (W/A/S/D + Arrows + Mechanisms)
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
      }
      keys[e.code] = true;

      if (modeRef.current === 'arena' && !e.repeat) {
        if (e.code === 'Digit1') actionQueueRef.current.push('s1_up');
        if (e.code === 'Digit2') actionQueueRef.current.push('s1_down');
        if (e.code === 'KeyI') actionQueueRef.current.push('s4_toggle');
        if (e.code === 'KeyL') actionQueueRef.current.push('s2_plant');
        if (e.code === 'KeyO') actionQueueRef.current.push('s5_toggle');
        if (e.code === 'KeyB') actionQueueRef.current.push('safe_retract');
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
      s4FlagExtend: 0,
      s5HookEngaged: 0,
      m3Spin: 0,
      m4WinchSpool: 0,
      hasFlagLoaded: true,
      carriedBalls: [] as BallColor[],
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
      sim.alertTimer = 2.6;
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
      sim.s4FlagExtend = 0;
      sim.s5HookEngaged = 0;
      sim.m3Spin = 0;
      sim.m4WinchSpool = 0;
      sim.hasFlagLoaded = true;
      sim.carriedBalls = [];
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

    // 9. ResizeObserver for accurate viewport fitting (including fullscreen)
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
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const updateCamera = (dt: number, isArena: boolean) => {
      const preset = cameraPresetRef.current;

      if (isArena && (preset === 'chase' || preset === 'precision')) {
        // 1. Always translate camera & OrbitControls target with robot movement so user orbit/zoom is NEVER overridden
        _curRobotPos.set(sim.x, sim.y, sim.z);
        _deltaRobotPos.subVectors(_curRobotPos, _prevRobotPos);
        camera.position.add(_deltaRobotPos);
        controls.target.add(_deltaRobotPos);
        _prevRobotPos.copy(_curRobotPos);

        // 2. If user hasn't manually orbited in Chase mode, gently turn camera along robot yaw delta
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

      // 3. Only run scripted interpolation during a preset switch or 'R' reset
      if (!cameraTransitionActiveRef.current) return;

      if (!isArena) {
        if (preset === 'intake') {
          _camTargetPos.set(0.38, 0.25, 0.4);
          _camTargetLook.set(0, 0.09, 0.04);
        } else if (preset === 'hopper') {
          _camTargetPos.set(-0.42, 0.34, 0.42);
          _camTargetLook.set(0, 0.17, 0.08);
        } else if (preset === 'flagArm') {
          _camTargetPos.set(0.48, 0.34, 0.36);
          _camTargetLook.set(0.12, 0.2, 0.08);
        } else if (preset === 'climber') {
          _camTargetPos.set(0.46, 0.54, -0.46);
          _camTargetLook.set(0, 0.42, -0.08);
        } else {
          _camTargetPos.set(0.62, 0.54, 0.72);
          _camTargetLook.set(0, 0.25, 0);
        }
      } else {
        const sinY = Math.sin(sim.yaw);
        const cosY = Math.cos(sim.yaw);
        if (preset === 'chase') {
          // Pulled back & elevated so arena ahead is wide open and robot sits small at lower frame
          _camTargetPos.set(sim.x - sinY * 1.18, sim.y + 0.82, sim.z - cosY * 1.18);
          _camTargetLook.set(sim.x + sinY * 0.42, sim.y + 0.14, sim.z + cosY * 0.42);
        } else if (preset === 'precision') {
          // Pulled back slightly from nose so roller, balls ahead, and mountain tier are all visible
          _camTargetPos.set(
            sim.x - sinY * 0.72 + cosY * 0.28,
            sim.y + 0.52,
            sim.z - cosY * 0.72 - sinY * 0.28
          );
          _camTargetLook.set(sim.x + sinY * 0.28, sim.y + 0.1, sim.z + cosY * 0.28);
        } else {
          // Toàn sân: sees entire 2.4x2.4m arena with comfortable margin
          _camTargetPos.set(0, 2.85, 2.38);
          _camTargetLook.set(0, 0.02, 0.06);
        }
      }

      const alpha = 1 - Math.exp(-8 * dt);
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
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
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

      // Update scene background/fog to match mode
      const targetBg = isArena ? arenaBgColor : cadBgColor;
      (scene.background as THREE.Color).copy(targetBg);
      (scene.fog as THREE.FogExp2).color.copy(targetBg);
      (scene.fog as THREE.FogExp2).density = isArena ? 0.038 : 0.065;

      if (sim.alertTimer > 0) {
        sim.alertTimer -= dt;
        if (sim.alertTimer <= 0) sim.lastAlert = null;
      }

      let isDrivingNow = false;

      if (!isArena) {
        robot.root.position.set(0, 0, 0);
        robot.root.rotation.set(0, 0, 0);
        contactShadow.position.set(0, 0.002, 0);
        contactShadowMat.opacity = 0.52;
        robot.updateKinematics(cadRigRef.current, dt);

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

        while (actionQueueRef.current.length > 0) {
          const act = actionQueueRef.current.shift()!;
          if (act === 's1_up') {
            sim.s1TiltStep = Math.min(4, sim.s1TiltStep + 1);
          } else if (act === 's1_down') {
            if (sim.s1TiltStep === 1 && sim.s3GateOpen > 0.3) {
              sim.s3GateOpen = 0;
            }
            sim.s1TiltStep = Math.max(0, sim.s1TiltStep - 1);
          } else if (act.startsWith('s1_step_')) {
            const step = Number(act.slice(8));
            if (Number.isFinite(step) && step >= 0 && step <= 4) {
              if (step === 0) sim.s3GateOpen = 0;
              sim.s1TiltStep = step;
            }
          } else if (act === 's4_toggle') {
            sim.s4FlagExtend = sim.s4FlagExtend > 0.5 ? 0 : 1;
          } else if (act === 's5_toggle') {
            sim.s5HookEngaged = sim.s5HookEngaged > 0.5 ? 0 : 1;
          } else if (act === 's2_plant') {
            if (sim.hasFlagLoaded && sim.s4FlagExtend > 0.5) {
              const sinY = Math.sin(sim.yaw);
              const cosY = Math.cos(sim.yaw);
              const tipX = sim.x + sinY * 0.34 + cosY * 0.125;
              const tipZ = sim.z + cosY * 0.34 - sinY * 0.125;
              const tipY = sim.y + 0.13;
              if (arena.tryPlantFlagOnNearestMountain(tipX, tipY, tipZ)) {
                sim.hasFlagLoaded = false;
                sim.s2ClampOpen = 1;
                setAlert('Cắm cờ thành công vào lỗ Ø45 mm!');
              } else {
                setAlert('Chưa tới tâm đỉnh núi — tiến mũi và vươn tay cờ S4!');
              }
            } else if (!sim.hasFlagLoaded) {
              sim.hasFlagLoaded = true;
              sim.s2ClampOpen = 0;
              setAlert('Đã nạp lại cờ dự phòng vào kẹp S2.');
            } else {
              sim.s2ClampOpen = sim.s2ClampOpen > 0.5 ? 0 : 1;
            }
          } else if (act === 'safe_retract') {
            // Section 7 rule: close S3 gate FIRST, then retract S1 chute
            sim.s3GateOpen = 0;
            sim.s1TiltStep = 0;
            if (sim.hasFlagLoaded) sim.s4FlagExtend = 0;
            sim.m3Spin = 0;
            setAlert('Thu gọn (B): Đã đóng cửa S3 trước rồi thu máng S1 & tay cờ.');
          }
        }

        // Continuous Held-Key Driving Input (WASD + Arrow keys)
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

        const slowMode = vIn.slowMode || Boolean(keys['ShiftLeft'] || keys['ShiftRight']);
        const maxLinSpeed = slowMode ? 0.3 : 0.78;
        const maxYawSpeed = slowMode ? 0.95 : 2.15;

        // Smooth exponential acceleration & deceleration
        const targetLinVel = throttle * maxLinSpeed;
        const targetAngVel = turn * maxYawSpeed;
        const linLambda = Math.abs(throttle) > 0.05 ? 11 : 15;
        const angLambda = Math.abs(turn) > 0.05 ? 13 : 17;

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

        let m3Spin = vIn.intakeDir;
        if (keys['Space'] || keys['KeyJ']) m3Spin = 1;
        if (keys['KeyU']) m3Spin = -1;
        sim.m3Spin = m3Spin;

        const gateOpenReq = vIn.gateOpen || Boolean(keys['KeyK']);
        if (gateOpenReq && sim.s1TiltStep === 0) {
          sim.s3GateOpen = 0;
          if (!sim.lastAlert) {
            setAlert('Chọn nấc máng S1 (1/2: Cháy, R1, R2, R3) trước khi mở cửa S3!');
          }
        } else {
          sim.s3GateOpen = gateOpenReq ? 1 : 0;
        }

        let winchDir = vIn.winchDir;
        if (keys['KeyN']) winchDir = 1;
        if (keys['KeyM']) winchDir = -1;

        const sinY = Math.sin(sim.yaw);
        const cosY = Math.cos(sim.yaw);
        _hookWorld.set(sim.x - sinY * 0.06, sim.y + 0.67, sim.z - cosY * 0.06);

        let hookedBarT = -1;
        let hookedDist = Infinity;
        for (const bar of arena.ladderBars) {
          _barVec.subVectors(bar.start, bar.end);
          const lenSq = _barVec.lengthSq();
          _ptVec.subVectors(_hookWorld, bar.end);
          const t = THREE.MathUtils.clamp(_ptVec.dot(_barVec) / lenSq, 0, 1);
          const closestX = bar.end.x + _barVec.x * t;
          const closestZ = bar.end.z + _barVec.z * t;
          const d = Math.hypot(_hookWorld.x - closestX, _hookWorld.z - closestZ);
          if (d < hookedDist) {
            hookedDist = d;
            hookedBarT = t;
          }
        }

        const isHookNearBar = sim.s5HookEngaged > 0.45 && hookedDist < 0.15;

        if (winchDir !== 0) {
          if (winchDir > 0 && sim.m3Spin !== 0) {
            setAlert('Khóa an toàn: Dừng con lăn M3 trước khi tời nâng M4!');
          } else {
            sim.m4WinchSpool = THREE.MathUtils.clamp(
              sim.m4WinchSpool + winchDir * dt * 0.65,
              0,
              1
            );
          }
        }
        const targetY = isHookNearBar ? sim.m4WinchSpool * 0.19 : 0;
        sim.y = THREE.MathUtils.damp(sim.y, targetY, 8, dt);

        if (!isHookNearBar) {
          sim.climbZone = 'none';
        } else if (sim.y < 0.035) {
          sim.climbZone = 'touch';
        } else if (hookedBarT >= 0.33) {
          sim.climbZone = 'water';
        } else {
          sim.climbZone = 'earth';
        }

        if (sim.climbZone !== sim.prevClimbZone && sim.climbZone !== 'none') {
          arena.spawnEffect(sim.x, 0.02, sim.z, sim.climbZone === 'water' ? 0x06b6d4 : 0xfacc15);
        }
        sim.prevClimbZone = sim.climbZone;

        const wheelGrounded = sim.y < 0.025;
        const activeLin = wheelGrounded ? sim.linVel : 0;
        const activeAng = wheelGrounded ? sim.angVel : 0;

        sim.yaw += activeAng * dt;
        const nSin = Math.sin(sim.yaw);
        const nCos = Math.cos(sim.yaw);

        const wallLimit = 1.055;
        const tryX = THREE.MathUtils.clamp(sim.x + nSin * activeLin * dt, -wallLimit, wallLimit);
        const tryZ = THREE.MathUtils.clamp(sim.z + nCos * activeLin * dt, -wallLimit, wallLimit);

        // Smooth wall-sliding collision resolution (resolve X and Z cleanly)
        let resX = tryX;
        let resZ = tryZ;

        // Dispenser sliding box
        if (Math.abs(resX) < 0.38 && resZ < -0.84) {
          if (Math.abs(sim.x) >= 0.38) {
            resX = Math.sign(sim.x) * 0.38;
          } else {
            resZ = -0.84;
          }
        }

        // Mountain sliding collision + P12 detection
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
            if (Math.abs(activeLin) > 0.56 && sim.p12Cooldown <= 0) {
              sim.p12Cooldown = 2.5;
              if (sim.p12Warnings === 0) {
                sim.p12Warnings = 1;
                setAlert('CẢNH CÁO P12: Va chạm mạnh chân núi — dùng Shift chạy chậm!');
              } else {
                sim.p12Penalties++;
                setAlert('PHẠT P12 (−5 điểm): Leo/húc chân núi lần 2+!');
              }
            }
          }
        }

        sim.x = resX;
        sim.z = resZ;

        sim.s02Cooldown = Math.max(0, sim.s02Cooldown - dt);
        const reachDist =
          sim.s4FlagExtend > 0.5 ? 0.35 : sim.s1TiltStep >= 1 ? 0.28 : 0.14;
        const noseTipX = sim.x + nSin * reachDist;
        const noseTipZ = sim.z + nCos * reachDist;
        if (
          (Math.abs(noseTipX) > 1.2 || Math.abs(noseTipZ) > 1.2) &&
          sim.s02Cooldown <= 0
        ) {
          sim.s02Cooldown = 3.0;
          sim.s02YellowCards++;
          setAlert('THẺ VÀNG S02 (−10 điểm): Cơ cấu vươn ra ngoài rào sân!');
        }

        sim.leftWheelAngle += ((activeLin - activeAng * 0.12) * dt) / 0.036;
        sim.rightWheelAngle += ((activeLin + activeAng * 0.12) * dt) / 0.036;

        robot.root.position.set(sim.x, sim.y, sim.z);
        robot.root.rotation.set(0, sim.yaw, 0);
        contactShadow.position.set(sim.x, 0.002, sim.z);
        contactShadowMat.opacity = Math.max(0.16, 0.52 - sim.y * 1.6);

        robot.updateKinematics(
          {
            explodeFactor: 0,
            s1TiltStep: sim.s1TiltStep,
            s2ClampOpen: sim.s2ClampOpen,
            s3GateOpen: sim.s3GateOpen,
            s4FlagArmExtend: sim.s4FlagExtend,
            s5HookArmAngle: sim.s5HookEngaged,
            m3IntakeSpin: sim.m3Spin,
            m4WinchSpool: sim.m4WinchSpool,
            hasFlagLoaded: sim.hasFlagLoaded,
            carriedBallColors: sim.carriedBalls,
            leftWheelAngle: sim.leftWheelAngle,
            rightWheelAngle: sim.rightWheelAngle,
            showRuleCage: false,
            xrayHopper: false,
            selectedSubsystem: null,
          },
          dt
        );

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
          sim.s02YellowCards
        );
      }

      updateCamera(dt, isArena);
      controls.update();
      renderer.render(scene, camera);

      if (!firstFrameSignaled) {
        firstFrameSignaled = true;
        setSceneReady(true);
      }

      telemetryTimer += dt;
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
            if (gapMm <= 180 && (nearestGapMm === null || gapMm < nearestGapMm)) {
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
          s1TiltStep: sim.s1TiltStep,
          s4FlagExtended: sim.s4FlagExtend > 0.5,
          hasFlagLoaded: sim.hasFlagLoaded,
          s5HookEngaged: sim.s5HookEngaged > 0.5,
          m4WinchSpool: sim.m4WinchSpool,
          nearestMountainGapMm: nearestGapMm,
          score: sim.score,
          lastAlert: sim.lastAlert,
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
