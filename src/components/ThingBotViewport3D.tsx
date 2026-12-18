import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createProceduralTextures } from '../three/textures';
import {
  createThingBotHG1,
  type RobotRigState,
} from '../three/robotHG1';
import { createFanrocArena } from '../three/arenaFanroc';
import {
  createInitialSimState,
  FIXED_PHYSICS_DT,
  getMountainAt,
  resetMatchBalls,
  resetRobotToStart,
  setSimAlert,
  stepFanrocSimulation,
  TOTAL_BALLS,
  type BallColor,
  type GatePulseConfig,
  type MatchScoreSnapshot,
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
  intakeCount: number;
  hopperJammed: boolean;
  beltSlipping: boolean;
  s1TiltStep: number;
  s1AngleDeg: number;
  s4FlagStep: number;
  hasFlagLoaded: boolean;
  s5HookStep: number;
  hookLatchedOnBar: boolean;
  m4WinchSpool: number;
  robotReachMm: number;
  nearestMountainGapMm: number | null;
  gamepadName: string | null;
  score: MatchScoreSnapshot;
  lastAlert: string | null;
}

interface ThingBotViewport3DProps {
  mode: WorkspaceMode;
  cameraPreset: CameraPreset;
  cameraTriggerId: number;
  cadRig: RobotRigState;
  gatePulseConfig: GatePulseConfig;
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

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _prevRobotPos = new THREE.Vector3();
const _curRobotPos = new THREE.Vector3();
const _deltaRobotPos = new THREE.Vector3();
const _camRelOffset = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

function applyDeadzone(v: number, dz = 0.14): number {
  if (Math.abs(v) <= dz) return 0;
  return (Math.sign(v) * (Math.abs(v) - dz)) / (1 - dz);
}

export const ThingBotViewport3D: React.FC<ThingBotViewport3DProps> = ({
  mode,
  cameraPreset,
  cameraTriggerId,
  cadRig,
  gatePulseConfig,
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
  const gatePulseRef = useRef(gatePulseConfig);
  gatePulseRef.current = gatePulseConfig;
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

    const cadBgColor = new THREE.Color(0x0b0f14);
    const arenaBgColor = new THREE.Color(0x161e29);
    const scene = new THREE.Scene();
    scene.background = cadBgColor.clone();
    scene.fog = new THREE.FogExp2(0x0b0f14, 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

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

    const sim = createInitialSimState();
    arena.syncFromSimState(sim, 0);

    const initIsArena = modeRef.current === 'arena';
    arena.root.visible = initIsArena;
    cadStudioGroup.visible = !initIsArena;
    robot.updateKinematics(cadRigRef.current, 0.016);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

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

    // Keyboard & Real PS2 / Standard Gamepad input
    const keys: Record<string, boolean> = {};
    const prevGpButtons: Record<number, boolean> = {};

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
        if (e.code === 'Digit1') actionQueueRef.current.push('s1_down');
        if (e.code === 'Digit2') actionQueueRef.current.push('s1_up');
        if (e.code === 'KeyK') actionQueueRef.current.push('gate_pulse');
        if (e.code === 'KeyB') actionQueueRef.current.push('shake_balls');
        if (e.code === 'Digit3') actionQueueRef.current.push('s4_extend');
        if (e.code === 'Digit4') actionQueueRef.current.push('s4_retract');
        if (e.code === 'KeyN') actionQueueRef.current.push('s2_plant');
        if (e.code === 'Digit5') actionQueueRef.current.push('s5_up');
        if (e.code === 'Digit6') actionQueueRef.current.push('s5_down');
        if (e.code === 'KeyQ') actionQueueRef.current.push('safe_retract');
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

    _prevRobotPos.set(sim.x, sim.y, sim.z);

    matchControlRef.current = {
      startMatch: () => {
        resetRobotToStart(sim);
        resetMatchBalls(sim, 'dispenser', arena.hooks);
        sim.matchPhase = 'standby10s';
        sim.standbySec = 10;
        sim.timeRemainingSec = 180;
        arena.syncFromSimState(sim, 0);
        _prevRobotPos.set(sim.x, sim.y, sim.z);
        setSimAlert(sim, '10s khởi động xả bóng: Robot đứng yên!');
      },
      resetArena: () => {
        resetRobotToStart(sim);
        resetMatchBalls(sim, 'ready', arena.hooks);
        sim.matchPhase = 'idle';
        sim.standbySec = 0;
        sim.timeRemainingSec = 180;
        arena.syncFromSimState(sim, 0);
        _prevRobotPos.set(sim.x, sim.y, sim.z);
        setSimAlert(sim, 'Đã đặt lại sân đấu FANROC V3.');
      },
    };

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

    let frameId = 0;
    let disposed = false;
    let firstFrameSignaled = false;
    let lastTime = performance.now();
    let physAccum = 0;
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
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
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
        if (
          !userOrbitedRef.current &&
          !cameraTransitionActiveRef.current &&
          preset === 'chase' &&
          Math.abs(yawDelta) > 1e-5
        ) {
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
          _camTargetLook.set(0, 0.032, -0.02);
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

    const pollHardwareGamepad = (): {
      connectedName: string | null;
      throttle: number;
      turn: number;
      slowMode: boolean;
      intakeDir: -1 | 0 | 1;
      winchDir: -1 | 0 | 1;
      gateHold: boolean;
    } => {
      if (typeof navigator === 'undefined' || !navigator.getGamepads) {
        return {
          connectedName: null,
          throttle: 0,
          turn: 0,
          slowMode: false,
          intakeDir: 0,
          winchDir: 0,
          gateHold: false,
        };
      }
      const pads = navigator.getGamepads();
      let gp: Gamepad | null = null;
      for (let i = 0; i < pads.length; i++) {
        if (pads[i] && pads[i]!.connected) {
          gp = pads[i];
          break;
        }
      }
      if (!gp) {
        return {
          connectedName: null,
          throttle: 0,
          turn: 0,
          slowMode: false,
          intakeDir: 0,
          winchDir: 0,
          gateHold: false,
        };
      }

      const isPressed = (idx: number, threshold = 0.35): boolean => {
        const b = gp!.buttons[idx];
        return Boolean(b && (b.pressed || b.value >= threshold));
      };
      const onEdge = (idx: number, action: string, threshold = 0.35) => {
        const cur = isPressed(idx, threshold);
        if (cur && !prevGpButtons[idx]) {
          actionQueueRef.current.push(action);
        }
        prevGpButtons[idx] = cur;
      };

      // PS2 / Standard Gamepad discrete button edges
      onEdge(12, 's1_up'); // D-pad Up -> S1 next tier
      onEdge(13, 's1_down'); // D-pad Down -> S1 stow/prev
      onEdge(15, 's5_up'); // D-pad Right -> S5 extend/place hook
      onEdge(14, 's5_down'); // D-pad Left -> S5 retract hook
      onEdge(4, 's4_extend'); // L1 -> S4 extend
      onEdge(6, 's4_retract'); // L2 -> S4 retract
      onEdge(2, 's2_plant'); // Square / X -> S2 plant/reload flag
      onEdge(1, 'gate_pulse'); // Circle / B -> S3 timed gate pulse
      onEdge(10, 'shake_balls'); // L3 -> Shake hopper (B)
      onEdge(8, 'shake_balls'); // Select -> Shake hopper (B)
      onEdge(9, 'safe_retract'); // Start -> Safe retract

      const ly = applyDeadzone(-(gp.axes[1] ?? 0));
      const lx = applyDeadzone(-(gp.axes[0] ?? 0));
      const slow = isPressed(11); // R3 stick click -> Slow mode
      const r1 = isPressed(5); // R1 -> Intake M3 forward
      const r2 = isPressed(7, 0.28); // R2 -> Reverse M3
      const intakeDir: -1 | 0 | 1 = r2 ? -1 : r1 ? 1 : 0;
      const triangle = isPressed(3); // Triangle / Y -> M4 Winch hoist
      const cross = isPressed(0); // Cross / A -> M4 Winch lower
      const winchDir: -1 | 0 | 1 = triangle ? 1 : cross ? -1 : 0;
      const gateHold = isPressed(1);

      return {
        connectedName: gp.id.slice(0, 32),
        throttle: ly,
        turn: lx,
        slowMode: slow,
        intakeDir,
        winchDir,
        gateHold,
      };
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      const totalDt = Math.min(Math.max(rawDt, 0.001), 0.36);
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

      const gpState = pollHardwareGamepad();
      let isDrivingNow = false;

      if (!isArena) {
        physAccum = 0;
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
            totalDt
          );
        } else {
          robot.updateKinematics(curCad, totalDt);
        }

        const sel = selectedSubRef.current;
        for (const m of robot.rig.interactableMeshes) {
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat && 'emissive' in mat) {
            mat.emissive.setHex(sel && m.userData.subsystemId === sel ? 0x3a2605 : 0x000000);
          }
        }
      } else {
        for (const m of robot.rig.interactableMeshes) {
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat && 'emissive' in mat) mat.emissive.setHex(0x000000);
        }

        sim.gatePulseConfig = { ...gatePulseRef.current };

        while (actionQueueRef.current.length > 0) {
          sim.actionQueue.push(actionQueueRef.current.shift()!);
        }

        const vIn = virtualInputRef.current;
        let throttle = vIn.throttle + gpState.throttle;
        let turn = vIn.turn + gpState.turn;
        if (keys['KeyW'] || keys['ArrowUp']) throttle += 1;
        if (keys['KeyS'] || keys['ArrowDown']) throttle -= 1;
        if (keys['KeyA'] || keys['ArrowLeft']) turn += 1;
        if (keys['KeyD'] || keys['ArrowRight']) turn -= 1;
        throttle = THREE.MathUtils.clamp(throttle, -1, 1);
        turn = THREE.MathUtils.clamp(turn, -1, 1);

        const slowMode =
          vIn.slowMode ||
          gpState.slowMode ||
          Boolean(keys['ShiftLeft'] || keys['ShiftRight']);

        let intakeDir: -1 | 0 | 1 = gpState.intakeDir !== 0 ? gpState.intakeDir : vIn.intakeDir;
        if (keys['Space']) intakeDir = 1;
        if (keys['KeyU']) intakeDir = -1;

        let winchDir: -1 | 0 | 1 = gpState.winchDir !== 0 ? gpState.winchDir : vIn.winchDir;
        if (keys['KeyT']) winchDir = slowMode ? -1 : 1;

        const gateHold = vIn.gateOpen || gpState.gateHold || Boolean(keys['KeyK']);

        isDrivingNow = Math.abs(throttle) > 0.05 || Math.abs(turn) > 0.05;

        const stepControls = {
          throttle,
          turn,
          slowMode,
          intakeDir,
          winchDir,
          gateHold,
        };

        // Fixed 120 Hz accumulator guarantees identical behavior across 30/60/120 FPS
        physAccum = Math.min(physAccum + totalDt, 0.36);
        while (physAccum >= FIXED_PHYSICS_DT) {
          stepFanrocSimulation(sim, FIXED_PHYSICS_DT, stepControls, arena.hooks);
          physAccum -= FIXED_PHYSICS_DT;
        }

        const shakeOffsetX =
          sim.shakeTimer > 0 ? Math.sin(sim.simTimeSec * 85) * 0.0045 : 0;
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
            batterySlideMm: cadRigRef.current.batterySlideMm,
            s1TiltStep: sim.s1TiltStep,
            s1AngleDegOverride: sim.curChuteAngleDeg,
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
      if (telemetryTimer >= 0.08) {
        telemetryTimer = 0;

        let nearestGapMm: number | null = null;
        if (isArena) {
          const noseX = sim.x + Math.sin(sim.yaw) * 0.1325;
          const noseZ = sim.z + Math.cos(sim.yaw) * 0.1325;
          for (const m of sim.mountains) {
            const dx = Math.max(0, Math.abs(noseX - m.cx) - 0.2075);
            const dz = Math.max(0, Math.abs(noseZ - m.cz) - 0.2065);
            const gapMm = Math.round(Math.hypot(dx, dz) * 1000);
            if (gapMm <= 240 && (nearestGapMm === null || gapMm < nearestGapMm)) {
              nearestGapMm = gapMm;
            }
          }
        }

        const carried: BallColor[] = [];
        let intakeCount = 0;
        for (let i = 0; i < TOTAL_BALLS; i++) {
          const b = sim.balls[i];
          if (b.phase !== 'free') {
            carried.push(b.color);
            if (b.phase === 'intake' || b.phase === 'conveyor') {
              intakeCount++;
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
          carriedBalls: carried,
          intakeCount,
          hopperJammed: sim.hopperJammed,
          beltSlipping: sim.beltSlipping,
          s1TiltStep: sim.s1TiltStep,
          s1AngleDeg: Number(sim.curChuteAngleDeg.toFixed(1)),
          s4FlagStep: sim.s4FlagStep,
          hasFlagLoaded: sim.hasFlagLoaded,
          s5HookStep: sim.s5HookStep,
          hookLatchedOnBar: sim.hookLatchedOnBar,
          m4WinchSpool: sim.m4WinchSpool,
          robotReachMm: sim.reachMm,
          nearestMountainGapMm: nearestGapMm,
          gamepadName: gpState.connectedName,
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

  // Keep getMountainAt imported so TypeScript marks helper used if needed
  void getMountainAt;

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
