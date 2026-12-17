import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface RobotRigState {
  explodeFactor: number; // 0..1
  /**
   * S1 1-axis rotating smooth mica chute (180 mm, pivot Y22 Z160):
   * 0: Thu gọn (−88°, upright inside 265 mm frame, mouth Y16 Z340, blocks throat)
   * 1: Rãnh 3 (9.3°, mouth Z131 mm, reach +156 mm, total 421 mm, nose gap 71 mm, v_out ~0.26 m/s)
   * 2: Rãnh 2 (25.0°, mouth Z84 mm, reach +141 mm, total 406 mm, nose gap 105 mm, v_out ~0.44 m/s)
   * 3: Chữa Cháy (42.7°, mouth Z38 mm, reach +110 mm, total 375 mm, v_out ~0.56 m/s)
   * 4: Rãnh 1 (44.9°, mouth Z33 mm, reach +106 mm, total 371 mm, nose gap 98 mm, v_out ~0.57 m/s)
   */
  s1TiltStep: number;
  s2ClampOpen: number; // 0 closed .. 1 open
  s3GateOpen: number; // 0 closed .. 1 open (mounted 20 mm from chute mouth)
  /**
   * S4 Flag arm 5 steps (282 mm dual-bar boom on RIGHT side X=-130, pivot Y65 Z375):
   * 0: CHẠY 82° (stowed inside frame, top ~675 mm, width with foot ~285 mm)
   * 1: LEO THANG 60° (clearance under 650 mm bar)
   * 2: TIẾP CẬN 45°
   * 3: TRƯỚC CẮM 26° (24 mm behind hole center)
   * 4: CẮM 10.2° (reach +212.5 mm -> total 494.5 / 500 mm)
   */
  s4FlagStep: number;
  /**
   * S5 Hook placement arm 4 steps (length 235 mm, pivot Y235 Z465):
   * 0: THU 28° (saddle hook sits in cradle inside ≤292 mm frame)
   * 1: RÚT 35° (drops fork down/away after placing saddle on bar)
   * 2: ĐẶT 56° (places grooved-roller saddle hook onto Ø20 bar at Z650)
   * 3: GIƠ 72° (lifts hook above 650 mm bar to approach)
   */
  s5HookStep: number;
  hookLatchedOnBar: boolean;
  hookWorldPos: THREE.Vector3; // valid when hookLatchedOnBar is true (world-space bar perch)
  m3IntakeSpin: number; // -1..1
  m4WinchSpool: number; // 0..1 (~75 mm lift, range 70..84 mm)
  hasFlagLoaded: boolean;
  carriedBallColors: Array<'orange' | 'blue'>;
  leftWheelAngle: number;
  rightWheelAngle: number;
  showRuleCage: boolean;
  xrayHopper: boolean;
  selectedSubsystem: string | null;
}

export const S1_CHUTE_ANGLES_DEG = [-88, 9.3, 25.0, 42.7, 44.9] as const;
export const S4_FLAG_ANGLES_DEG = [82, 60, 45, 26, 10.2] as const;
export const S5_HOOK_ANGLES_DEG = [28, 35, 56, 72] as const;

export interface ThingBotHG1Model {
  root: THREE.Group;
  rig: {
    chassisGroup: THREE.Group;
    powerGroup: THREE.Group;
    intakeGroup: THREE.Group;
    hopperGroup: THREE.Group;
    flagArmGroup: THREE.Group;
    climberGroup: THREE.Group;
    leftWheelMesh: THREE.Group;
    rightWheelMesh: THREE.Group;
    intakeRoller: THREE.Group;
    conveyorCleats: THREE.Mesh[];
    chutePivot: THREE.Group;
    dischargeGatePivot: THREE.Group;
    flagArmPivot: THREE.Group;
    flagClampPivot: THREE.Group;
    flagClampL: THREE.Mesh;
    flagClampR: THREE.Mesh;
    carriedFlagGroup: THREE.Group;
    hookArmPivot: THREE.Group;
    saddleHookGroup: THREE.Group;
    winchDrum: THREE.Mesh;
    winchCableRear: THREE.Mesh;
    winchCableTop: THREE.Mesh;
    winchCableDrop1: THREE.Mesh;
    winchCableDrop2: THREE.Mesh;
    ruleCageGroup: THREE.Group;
    hopperBallSlots: THREE.Mesh[];
    hopperShellMat: THREE.MeshPhysicalMaterial;
    interactableMeshes: THREE.Mesh[];
  };
  updateKinematics: (state: RobotRigState, dt: number) => void;
  dispose: () => void;
}

// Pre-allocated scratch vectors for zero-GC per-frame updates
const _pWinch = new THREE.Vector3();
const _pTailPulley = new THREE.Vector3();
const _pComPulley = new THREE.Vector3();
const _pDeadAnchor = new THREE.Vector3();
const _pSaddlePulley = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _yAxis = new THREE.Vector3(0, 1, 0);

function updateSegmentCylinder(
  mesh: THREE.Mesh,
  a: THREE.Vector3,
  b: THREE.Vector3
) {
  const dist = a.distanceTo(b);
  if (dist < 0.002) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  _vMid.copy(a).add(b).multiplyScalar(0.5);
  _vDir.subVectors(b, a).normalize();
  mesh.position.copy(_vMid);
  mesh.scale.set(1, dist, 1);
  mesh.quaternion.setFromUnitVectors(_yAxis, _vDir);
}

/**
 * Builds ThingBot HG-1 to exact 1:1 meter laser-cut mica & aluminum spec:
 * - Coordinates: Nose Y_doc=0 -> +Z_three = +0.1325 m; Rear Y_doc=265 -> -Z_three = -0.1325 m
 * - Right side (+X_doc) -> -X_three (consistent with yaw+ = left turn & chase camera)
 * - Dimensions: 275 x 265 mm frame (285 mm with right flag foot), ~675 mm start height
 */
export function createThingBotHG1(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): ThingBotHG1Model {
  const root = new THREE.Group();
  root.name = 'ThingBot_HG1';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // PBR Materials
  const aluFrameMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.86,
      roughness: 0.28,
      roughnessMap: textures.brushedMetalRoughness,
    })
  );
  const darkAnodizedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.68,
      roughness: 0.42,
    })
  );
  const amberAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.16,
      roughness: 0.46,
    })
  );
  const rubberTireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.tireTreadColor,
      metalness: 0.02,
      roughness: 0.88,
    })
  );
  const softFoamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e, // soft dark teal silicone/foam sleeve Ø60
      metalness: 0.02,
      roughness: 0.92,
    })
  );
  const siliconeLipMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      metalness: 0.05,
      roughness: 0.78,
    })
  );
  const pcbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.pcbColor,
      metalness: 0.25,
      roughness: 0.52,
    })
  );
  const batteryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      metalness: 0.18,
      roughness: 0.34,
    })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.88,
      roughness: 0.24,
    })
  );
  const redSwitchMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.12,
      roughness: 0.44,
    })
  );
  const micaSideMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      metalness: 0.06,
      roughness: 0.14,
      transmission: isSoftwareGl ? 0 : 0.65,
      transparent: true,
      opacity: isSoftwareGl ? 0.56 : 0.88,
      ior: 1.49,
      side: THREE.DoubleSide,
    })
  );
  const hopperShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.05,
      roughness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.86,
      ior: 1.49,
      thickness: 0.004,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const petSheetMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.04,
      roughness: 0.18,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const cableMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.08,
      roughness: 0.65,
    })
  );

  const interactableMeshes: THREE.Mesh[] = [];
  const registerGroupForPick = (
    group: THREE.Group,
    subsystemId: string,
    explodeOffset: THREE.Vector3
  ) => {
    group.userData.subsystemId = subsystemId;
    group.userData.basePos = group.position.clone();
    group.userData.explodeOffset = explodeOffset.clone();
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.castShadow = true;
        m.receiveShadow = true;
        m.userData.subsystemId = subsystemId;
        m.layers.enable(1);
        interactableMeshes.push(m);
      }
    });
  };

  // =====================================================================
  // 1. CHASSIS: K01 MICA 3mm SIDE PLATES (3 WINDOWS), K02..K16, WHEELS Ø65
  // =====================================================================
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  // K01 side plate 2D shape in XY (X = z_three from -0.1325 rear to +0.1325 nose, Y = y_three 0.012..0.190)
  const k01Shape = new THREE.Shape();
  k01Shape.moveTo(-0.1325, 0.012);
  k01Shape.lineTo(0.1325, 0.012);
  k01Shape.lineTo(0.1325, 0.138); // nose chamfer (28;178)-(0;126) -> Z12+126=138
  k01Shape.lineTo(0.1045, 0.19);
  k01Shape.lineTo(-0.1325, 0.19);
  k01Shape.closePath();

  // 3 Laser-cut side windows (Y_doc: 78..104, 130..188, 198..238; Z: 50..144)
  const addWindowHole = (yStartMm: number, wMm: number) => {
    const zMax = 0.1325 - yStartMm / 1000;
    const zMin = zMax - wMm / 1000;
    const hole = new THREE.Path();
    hole.moveTo(zMin, 0.05);
    hole.lineTo(zMax, 0.05);
    hole.lineTo(zMax, 0.144);
    hole.lineTo(zMin, 0.144);
    hole.closePath();
    k01Shape.holes.push(hole);
  };
  addWindowHole(78, 26);
  addWindowHole(130, 58);
  addWindowHole(198, 40);

  const k01Geo = trackGeo(
    new THREE.ExtrudeGeometry(k01Shape, {
      depth: 0.003,
      bevelEnabled: false,
    })
  );
  // Rotate so shape +X -> +Z_three, extrusion depth along X
  k01Geo.rotateY(-Math.PI / 2);
  const k01Left = new THREE.Mesh(k01Geo, micaSideMat);
  k01Left.position.set(0.1375, 0, 0); // outer width 275 mm (X=±0.1375 -> 0.1345 inner)
  const k01Right = new THREE.Mesh(k01Geo, micaSideMat);
  k01Right.position.set(-0.1345, 0, 0);
  chassisGroup.add(k01Left, k01Right);

  // K02 Rear Bottom Mica 2 mm plate (Y138..265 -> z=-0.0055..-0.1325)
  const k02Geo = trackGeo(new THREE.BoxGeometry(0.214, 0.003, 0.127));
  const k02Plate = new THREE.Mesh(k02Geo, darkAnodizedMat);
  k02Plate.position.set(0, 0.014, -0.069);
  chassisGroup.add(k02Plate);

  // Aluminum cross-tubes + K03 rear low plate + K16 carry bar + K04 mid brace + K05 front tray bar
  const k03Geo = trackGeo(new THREE.BoxGeometry(0.268, 0.064, 0.003));
  const k03Wall = new THREE.Mesh(k03Geo, micaSideMat);
  k03Wall.position.set(0, 0.045, -0.1295); // Y262

  const k16Geo = trackGeo(new THREE.BoxGeometry(0.268, 0.032, 0.003));
  const k16Bar = new THREE.Mesh(k16Geo, amberAccentMat);
  k16Bar.position.set(0, 0.173, -0.1295); // Y262 Z156..190 (leaves 11 mm cable gap behind Y251!)

  const k04Geo = trackGeo(new THREE.BoxGeometry(0.268, 0.018, 0.003));
  const k04Brace = new THREE.Mesh(k04Geo, aluFrameMat);
  k04Brace.position.set(0, 0.021, -0.0055); // Y138

  const k05SideGeo = trackGeo(new THREE.BoxGeometry(0.078, 0.034, 0.003));
  const k05L = new THREE.Mesh(k05SideGeo, micaSideMat);
  k05L.position.set(0.095, 0.157, 0.1045); // Y28
  const k05R = new THREE.Mesh(k05SideGeo, micaSideMat);
  k05R.position.set(-0.095, 0.157, 0.1045);

  const crossTubeGeo = trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.27, 12));
  crossTubeGeo.rotateZ(Math.PI / 2);
  [
    [0.036, 0.1165], // front lower Y16 Z36
    [0.026, -0.1235], // rear lower Y256 Z26
    [0.172, -0.1235], // rear upper Y256 Z172
  ].forEach(([ty, tz]) => {
    const tube = new THREE.Mesh(crossTubeGeo, aluFrameMat);
    tube.position.set(0, ty, tz);
    chassisGroup.add(tube);
  });
  chassisGroup.add(k03Wall, k16Bar, k04Brace, k05L, k05R);

  // C-F06 Front Mountain Nose Bumpers (Y=0 -> z=+0.1325, X=±0.126, Z=6..24) + Right Aiming Sight
  const bumperGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.018, 0.016));
  const bumperL = new THREE.Mesh(bumperGeo, amberAccentMat);
  bumperL.position.set(0.126, 0.015, 0.126);
  const bumperR = new THREE.Mesh(bumperGeo, amberAccentMat);
  bumperR.position.set(-0.126, 0.015, 0.126);
  // Contrasting red aiming sight aligned with right-side flag plane (-0.130) & center nose
  const sightGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.004, 0.028));
  const flagSight = new THREE.Mesh(sightGeo, redSwitchMat);
  flagSight.position.set(-0.13, 0.192, 0.112);
  const centerSight = new THREE.Mesh(sightGeo, redSwitchMat);
  centerSight.position.set(0, 0.165, 0.122);
  chassisGroup.add(bumperL, bumperR, flagSight, centerSight);

  // Drive Wheels M1 (+X left) & M2 (-X right) - Ø65 mm (radius 0.0325), width 19 mm (<=20 mm), Y175 -> z=-0.0425
  const buildWheel = (side: -1 | 1) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(side * 0.122, 0.0325, -0.0425);
    const tireGeo = trackGeo(new THREE.CylinderGeometry(0.0325, 0.0325, 0.019, 28));
    tireGeo.rotateZ(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, rubberTireMat);
    const hubGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.021, 16));
    hubGeo.rotateZ(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, amberAccentMat);
    const spokeGeo = trackGeo(new THREE.BoxGeometry(0.023, 0.006, 0.038));
    const spoke = new THREE.Mesh(spokeGeo, darkAnodizedMat);
    const spoke2 = new THREE.Mesh(spokeGeo, darkAnodizedMat);
    spoke2.rotation.x = Math.PI / 2;
    wGroup.add(tire, hub, spoke, spoke2);
    return wGroup;
  };
  const leftWheelMesh = buildWheel(1);
  const rightWheelMesh = buildWheel(-1);
  chassisGroup.add(leftWheelMesh, rightWheelMesh);

  // TT Motors M1 & M2
  const ttBodyGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.022, 0.064));
  const m1Motor = new THREE.Mesh(ttBodyGeo, amberAccentMat);
  m1Motor.position.set(0.088, 0.033, -0.0425);
  const m2Motor = new THREE.Mesh(ttBodyGeo, amberAccentMat);
  m2Motor.position.set(-0.088, 0.033, -0.0425);
  chassisGroup.add(m1Motor, m2Motor);

  // 4 Ball Casters (Front Y80 -> z=+0.0525; Rear Y240 -> z=-0.1075; X=±0.118)
  const casterHousingGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 14));
  const casterBallGeo = trackGeo(new THREE.SphereGeometry(0.0085, 14, 10));
  [
    [0.118, 0.0525],
    [-0.118, 0.0525],
    [0.118, -0.1075],
    [-0.118, -0.1075],
  ].forEach(([cx, cz]) => {
    const h = new THREE.Mesh(casterHousingGeo, aluFrameMat);
    h.position.set(cx, 0.013, cz);
    const b = new THREE.Mesh(casterBallGeo, brassMat);
    b.position.set(cx, 0.0095, cz);
    chassisGroup.add(h, b);
  });

  registerGroupForPick(chassisGroup, 'chassis', new THREE.Vector3(0, -0.06, 0));

  // =====================================================================
  // 2. POWER: 2x 18650 IN LOW REAR TRAY, K12 THINGBOT PCB, MAIN SWITCH
  // =====================================================================
  const powerGroup = new THREE.Group();
  root.add(powerGroup);

  const batTrayGeo = trackGeo(new THREE.BoxGeometry(0.084, 0.018, 0.068));
  const batTray = new THREE.Mesh(batTrayGeo, darkAnodizedMat);
  batTray.position.set(0, 0.025, -0.035);
  powerGroup.add(batTray);

  const cellGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.065, 16));
  cellGeo.rotateZ(Math.PI / 2);
  const cell1 = new THREE.Mesh(cellGeo, batteryMat);
  cell1.position.set(0, 0.029, -0.046);
  const cell2 = new THREE.Mesh(cellGeo, batteryMat);
  cell2.position.set(0, 0.029, -0.024);
  powerGroup.add(cell1, cell2);

  // K12 ThingBot PCB board cleanly visible through side windows
  const standoffGeo = trackGeo(new THREE.CylinderGeometry(0.003, 0.003, 0.028, 8));
  [
    [-0.045, -0.095],
    [0.045, -0.095],
    [-0.045, -0.025],
    [0.045, -0.025],
  ].forEach(([sx, sz]) => {
    const st = new THREE.Mesh(standoffGeo, brassMat);
    st.position.set(sx, 0.044, sz);
    powerGroup.add(st);
  });

  const pcbGeo = trackGeo(new THREE.BoxGeometry(0.108, 0.004, 0.078));
  const pcbBoard = new THREE.Mesh(pcbGeo, pcbMat);
  pcbBoard.position.set(0, 0.06, -0.06);
  powerGroup.add(pcbBoard);

  // One-hand accessible Main Switch BẬT/TẮT on rear-left rail
  const switchBaseGeo = trackGeo(new THREE.BoxGeometry(0.02, 0.022, 0.022));
  const switchBase = new THREE.Mesh(switchBaseGeo, darkAnodizedMat);
  switchBase.position.set(0.122, 0.172, -0.11);
  const switchRockerGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.012, 0.016));
  const switchRocker = new THREE.Mesh(switchRockerGeo, redSwitchMat);
  switchRocker.position.set(0.122, 0.184, -0.11);
  switchRocker.rotation.x = 0.25;
  powerGroup.add(switchBase, switchRocker);

  registerGroupForPick(powerGroup, 'power', new THREE.Vector3(0.14, 0.08, -0.08));

  // =====================================================================
  // 3. INTAKE: Ø60 SOFT ROLLER (Y38 Z66, GAP 36), B13 SCOOP & 52° CONVEYOR
  // =====================================================================
  const intakeGroup = new THREE.Group();
  root.add(intakeGroup);

  // B13 Curved PET Scoop Lip (Z2..3 front edge, flat past roller axis Y68, curves up to conveyor Y102 Z40)
  const b13Shape = new THREE.Shape();
  b13Shape.moveTo(0.124, 0.003); // nose scoop tip
  b13Shape.lineTo(0.064, 0.003); // flat past roller Y68
  b13Shape.lineTo(0.032, 0.032); // curve up to lower conveyor
  b13Shape.lineTo(0.032, 0.034);
  b13Shape.lineTo(0.064, 0.005);
  b13Shape.lineTo(0.124, 0.005);
  b13Shape.closePath();
  const b13Geo = trackGeo(
    new THREE.ExtrudeGeometry(b13Shape, { depth: 0.228, bevelEnabled: false })
  );
  b13Geo.rotateY(-Math.PI / 2);
  const scoopLip = new THREE.Mesh(b13Geo, petSheetMat);
  scoopLip.position.set(0.114, 0, 0);
  intakeGroup.add(scoopLip);

  // Ø60 mm Soft Intake Roller (radius 0.030 m: Ø34 core + 13 mm soft sleeve, NO protruding fins!)
  // Axis at Y_doc=38 -> z=+0.0945 m, Z_doc=66 -> y=0.066 m -> 36 mm bottom clearance!
  const intakeRoller = new THREE.Group();
  intakeRoller.position.set(0, 0.066, 0.0945);
  const coreGeo = trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.244, 18));
  coreGeo.rotateZ(Math.PI / 2);
  const coreMesh = new THREE.Mesh(coreGeo, darkAnodizedMat);
  const foamGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.238, 24));
  foamGeo.rotateZ(Math.PI / 2);
  const foamMesh = new THREE.Mesh(foamGeo, softFoamMat);
  // Flush silicone grip ribs strictly INSIDE Ø60 so rotation is unmistakably visible
  const flushStripeGeo = trackGeo(new THREE.BoxGeometry(0.239, 0.004, 0.005));
  for (let s = 0; s < 6; s++) {
    const stripe = new THREE.Mesh(flushStripeGeo, siliconeLipMat);
    const ang = (s * Math.PI) / 3;
    stripe.position.set(0, Math.sin(ang) * 0.0285, Math.cos(ang) * 0.0285);
    stripe.rotation.x = -ang;
    intakeRoller.add(stripe);
  }
  intakeRoller.add(coreMesh, foamMesh);
  intakeGroup.add(intakeRoller);

  // B12 Clear PET Upper Roller Guard (6-10 mm clearance above Ø60)
  const b12Geo = trackGeo(new THREE.BoxGeometry(0.242, 0.0025, 0.065));
  const b12Guard = new THREE.Mesh(b12Geo, petSheetMat);
  b12Guard.position.set(0, 0.106, 0.092);
  b12Guard.rotation.x = 0.22;
  intakeGroup.add(b12Guard);

  // 52.0° Comb-Cleat Conveyor: lower pulley Y102 Z40 (z=+0.0305, y=0.040), upper pulley Y216 Z186 (z=-0.0835, y=0.186)
  const lowPos = new THREE.Vector3(0, 0.04, 0.0305);
  const highPos = new THREE.Vector3(0, 0.186, -0.0835);
  const convVec = highPos.clone().sub(lowPos);
  const convLen = convVec.length(); // ~0.185 m
  const convAngle = Math.atan2(convVec.y, -convVec.z); // 52.0 deg
  const convMid = lowPos.clone().add(highPos).multiplyScalar(0.5);

  const pulleyGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.204, 16));
  pulleyGeo.rotateZ(Math.PI / 2);
  const lowerPulley = new THREE.Mesh(pulleyGeo, aluFrameMat);
  lowerPulley.position.copy(lowPos);
  const upperPulley = new THREE.Mesh(pulleyGeo, aluFrameMat);
  upperPulley.position.copy(highPos);
  intakeGroup.add(lowerPulley, upperPulley);

  // B01 Conveyor Side Cheeks (X=±0.104)
  const convCheekGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.064, convLen + 0.055));
  const convCheekL = new THREE.Mesh(convCheekGeo, micaSideMat);
  convCheekL.position.set(0.104, convMid.y + 0.016, convMid.z);
  convCheekL.rotation.x = convAngle;
  const convCheekR = new THREE.Mesh(convCheekGeo, micaSideMat);
  convCheekR.position.set(-0.104, convMid.y + 0.016, convMid.z);
  convCheekR.rotation.x = convAngle;
  intakeGroup.add(convCheekL, convCheekR);

  // B11 PP Slider Bed (168 mm) + Dual Belts at X=±0.088 + B19 Upper PET Guard (48 mm channel)
  const beltBedGeo = trackGeo(new THREE.BoxGeometry(0.168, 0.004, convLen));
  const beltBed = new THREE.Mesh(beltBedGeo, darkAnodizedMat);
  beltBed.position.copy(convMid);
  beltBed.rotation.x = convAngle;
  const roundBeltGeo = trackGeo(new THREE.BoxGeometry(0.006, 0.02, convLen));
  const roundBeltL = new THREE.Mesh(roundBeltGeo, amberAccentMat);
  roundBeltL.position.set(0.088, convMid.y, convMid.z);
  roundBeltL.rotation.x = convAngle;
  const roundBeltR = new THREE.Mesh(roundBeltGeo, amberAccentMat);
  roundBeltR.position.set(-0.088, convMid.y, convMid.z);
  roundBeltR.rotation.x = convAngle;

  const b19Geo = trackGeo(new THREE.BoxGeometry(0.2, 0.0025, convLen * 0.65));
  const b19Guard = new THREE.Mesh(b19Geo, petSheetMat);
  b19Guard.position.set(0, convMid.y + 0.036, convMid.z + 0.028);
  b19Guard.rotation.x = convAngle;
  intakeGroup.add(beltBed, roundBeltL, roundBeltR, b19Guard);

  // Link drive belt from lower conveyor pulley to Ø60 roller (ratio ~1.15:1)
  const linkBeltGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.012, 0.072));
  const linkBelt = new THREE.Mesh(linkBeltGeo, amberAccentMat);
  linkBelt.position.set(0.114, 0.053, 0.0625);
  linkBelt.rotation.x = -0.38;
  intakeGroup.add(linkBelt);

  // 8 Animated Comb Cleats B14 (25 mm tall, step ~54 mm)
  const conveyorCleats: THREE.Mesh[] = [];
  const cleatGeo = trackGeo(new THREE.BoxGeometry(0.194, 0.025, 0.0035));
  for (let c = 0; c < 8; c++) {
    const cleat = new THREE.Mesh(cleatGeo, siliconeLipMat);
    intakeGroup.add(cleat);
    conveyorCleats.push(cleat);
  }

  // B10 Curved PET/PP Hood around upper conveyor pulley (R=0.041 centered at Y216 Z186 -> acts as hopper rear wall!)
  const hoodGeo = trackGeo(
    new THREE.CylinderGeometry(0.041, 0.041, 0.21, 18, 1, true, -Math.PI * 0.15, Math.PI * 1.05)
  );
  hoodGeo.rotateZ(Math.PI / 2);
  const b10Hood = new THREE.Mesh(hoodGeo, petSheetMat);
  b10Hood.position.copy(highPos);
  intakeGroup.add(b10Hood);

  // Single M3 DC Motor
  const m3Motor = new THREE.Mesh(ttBodyGeo, amberAccentMat);
  m3Motor.position.set(0.112, 0.186, -0.0835);
  intakeGroup.add(m3Motor);

  registerGroupForPick(intakeGroup, 'intake', new THREE.Vector3(0, 0.04, 0.18));

  // =====================================================================
  // 4. HIGH FIXED HOPPER (Z163->189), FUNNEL 96, S1 180mm CHUTE & MOUTH S3
  // =====================================================================
  const hopperGroup = new THREE.Group();
  root.add(hopperGroup);

  // B02 Clear Mica Floor: Solid front half (Y24..154 -> z=+0.1085..-0.0215) + 2 rear side strips (Y154..230)
  // Slope 7.2°: front z=+0.1085 y=0.163 -> rear z=-0.0975 y=0.189
  const hopSolidGeo = trackGeo(new THREE.BoxGeometry(0.23, 0.003, 0.132));
  const hopSolid = new THREE.Mesh(hopSolidGeo, hopperShellMat);
  hopSolid.position.set(0, 0.171, 0.043);
  hopSolid.rotation.x = THREE.MathUtils.degToRad(7.2);

  // Rear 11 mm side strips leaving open conveyor window (208 mm wide)
  const hopStripGeo = trackGeo(new THREE.BoxGeometry(0.011, 0.003, 0.078));
  const hopStripL = new THREE.Mesh(hopStripGeo, hopperShellMat);
  hopStripL.position.set(0.1095, 0.184, -0.059);
  hopStripL.rotation.x = THREE.MathUtils.degToRad(7.2);
  const hopStripR = new THREE.Mesh(hopStripGeo, hopperShellMat);
  hopStripR.position.set(-0.1095, 0.184, -0.059);
  hopStripR.rotation.x = THREE.MathUtils.degToRad(7.2);

  // B16 Two longitudinal stiffening ribs under hopper floor
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.018, 0.128));
  const b16L = new THREE.Mesh(ribGeo, amberAccentMat);
  b16L.position.set(0.06, 0.161, 0.043);
  b16L.rotation.x = THREE.MathUtils.degToRad(7.2);
  const b16R = new THREE.Mesh(ribGeo, amberAccentMat);
  b16R.position.set(-0.06, 0.161, 0.043);
  b16R.rotation.x = THREE.MathUtils.degToRad(7.2);
  hopperGroup.add(hopSolid, hopStripL, hopStripR, b16L, b16R);

  // B03 Clear Hopper Side Walls (55 mm front -> 65 mm rear, X=±0.116)
  const hopSideGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.06, 0.208));
  const hopSideL = new THREE.Mesh(hopSideGeo, hopperShellMat);
  hopSideL.position.set(0.116, 0.206, 0.005);
  hopSideL.rotation.x = THREE.MathUtils.degToRad(7.2);
  const hopSideR = new THREE.Mesh(hopSideGeo, hopperShellMat);
  hopSideR.position.set(-0.116, 0.206, 0.005);
  hopSideR.rotation.x = THREE.MathUtils.degToRad(7.2);
  hopperGroup.add(hopSideL, hopSideR);

  // Asymmetric Funnel (B05L 30°, B05R 45° -> 96 mm throat at Y24) + B18 Removable Flow Divider
  const b05LGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.052, 0.135));
  const b05L = new THREE.Mesh(b05LGeo, amberAccentMat);
  b05L.position.set(0.0815, 0.194, 0.0505);
  b05L.rotation.y = THREE.MathUtils.degToRad(30);

  const b05RGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.052, 0.095));
  const b05R = new THREE.Mesh(b05RGeo, amberAccentMat);
  b05R.position.set(-0.0815, 0.192, 0.075);
  b05R.rotation.y = -THREE.MathUtils.degToRad(45);

  const b18Geo = trackGeo(new THREE.BoxGeometry(0.003, 0.032, 0.055));
  const b18Divider = new THREE.Mesh(b18Geo, siliconeLipMat);
  b18Divider.position.set(0, 0.186, 0.028);
  hopperGroup.add(b05L, b05R, b18Divider);

  // B09 3-height chute pivot bracket (Z160/178/196 at Y22 -> z=+0.1105)
  const b09Geo = trackGeo(new THREE.BoxGeometry(0.005, 0.072, 0.044));
  const b09L = new THREE.Mesh(b09Geo, aluFrameMat);
  b09L.position.set(0.054, 0.174, 0.104);
  const b09R = new THREE.Mesh(b09Geo, aluFrameMat);
  b09R.position.set(-0.054, 0.174, 0.104);
  const s1Servo = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.02, 0.036, 0.036)), darkAnodizedMat);
  s1Servo.position.set(0.072, 0.16, 0.094);
  hopperGroup.add(b09L, b09R, s1Servo);

  // S1 Smooth Bare Mica Rotating Chute (B07/B08: 180 mm working length, 96 mm inner width, 32 mm walls, NO felt/ribs!)
  // Pivot at Y_doc=22 -> z=+0.1105 m, Z_doc=160 -> y=0.160 m
  const chutePivot = new THREE.Group();
  chutePivot.position.set(0, 0.16, 0.1105);
  hopperGroup.add(chutePivot);

  const chuteFloorGeo = trackGeo(new THREE.BoxGeometry(0.096, 0.003, 0.184));
  const chuteFloor = new THREE.Mesh(chuteFloorGeo, hopperShellMat);
  chuteFloor.position.set(0, -0.0015, 0.088);

  const chuteWallGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.036, 0.184));
  const chuteWallL = new THREE.Mesh(chuteWallGeo, amberAccentMat);
  chuteWallL.position.set(0.0495, 0.015, 0.088);
  const chuteWallR = new THREE.Mesh(chuteWallGeo, amberAccentMat);
  chuteWallR.position.set(-0.0495, 0.015, 0.088);

  // Aiming gauge stripe near mouth on chute walls
  const gaugeGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.006, 0.024));
  const gaugeL = new THREE.Mesh(gaugeGeo, redSwitchMat);
  gaugeL.position.set(0.051, 0.028, 0.162);
  const gaugeR = new THREE.Mesh(gaugeGeo, redSwitchMat);
  gaugeR.position.set(-0.051, 0.028, 0.162);

  // B17 13 mm Rear Skirt underneath chute mouth (z=+0.178, hangs 13 mm below floor)
  const b17Geo = trackGeo(new THREE.BoxGeometry(0.098, 0.014, 0.003));
  const b17Skirt = new THREE.Mesh(b17Geo, siliconeLipMat);
  b17Skirt.position.set(0, -0.007, 0.178);

  // S3 Gate Mounted NEAR CHUTE MOUTH (B06: 20 mm from mouth -> z=+0.160, comb bottom)
  const dischargeGatePivot = new THREE.Group();
  dischargeGatePivot.position.set(0, 0.036, 0.16);
  const gateUpperGeo = trackGeo(new THREE.BoxGeometry(0.092, 0.026, 0.003));
  const gateUpper = new THREE.Mesh(gateUpperGeo, redSwitchMat);
  gateUpper.position.set(0, -0.013, 0);
  // Comb teeth at bottom edge of S3 gate
  const toothGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.01, 0.003));
  [-0.032, 0, 0.032].forEach((tx) => {
    const tooth = new THREE.Mesh(toothGeo, siliconeLipMat);
    tooth.position.set(tx, -0.031, 0);
    dischargeGatePivot.add(tooth);
  });
  dischargeGatePivot.add(gateUpper);

  const s3Servo = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.024, 0.024)), darkAnodizedMat);
  s3Servo.position.set(-0.06, 0.036, 0.155);

  chutePivot.add(
    chuteFloor,
    chuteWallL,
    chuteWallR,
    gaugeL,
    gaugeR,
    b17Skirt,
    dischargeGatePivot,
    s3Servo
  );

  // 10 Visual Ball Slots inside the fixed sloped hopper (realistic capacity 8-10 balls)
  const hopperBallSlots: THREE.Mesh[] = [];
  const slotBallGeo = trackGeo(new THREE.SphereGeometry(0.0195, 16, 12));
  const slotCoords: Array<[number, number]> = [
    [0.024, 0.088], [-0.024, 0.088], // 2 staged right near funnel throat
    [0.048, 0.044], [0, 0.044], [-0.048, 0.044], // front row
    [0.072, -0.002], [0.024, -0.002], [-0.024, -0.002], [-0.072, -0.002], // middle row
    [0, -0.048], // rear receiving pad ball
  ];
  for (let i = 0; i < 10; i++) {
    const bMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        roughness: 0.28,
        metalness: 0.05,
      })
    );
    const bMesh = new THREE.Mesh(slotBallGeo, bMat);
    const [sx, sz] = slotCoords[i];
    const floorY = 0.163 + (0.1085 - sz) * Math.tan(THREE.MathUtils.degToRad(7.2));
    bMesh.position.set(sx, floorY + 0.021, sz);
    bMesh.visible = false;
    hopperGroup.add(bMesh);
    hopperBallSlots.push(bMesh);
  }

  registerGroupForPick(hopperGroup, 'hopper', new THREE.Vector3(0, 0.18, 0.04));

  // =====================================================================
  // 5. RIGHT-SIDE FLAG ARM (S4 X=-130, Y65 Z375, L=282) + FREE-HANGING S2
  // =====================================================================
  const flagArmGroup = new THREE.Group();
  root.add(flagArmGroup);

  // C-F02 Right-side aluminum 12x12 column from side plate (Z48) up to S4 pivot Z375
  const cF02ColGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.345, 0.012));
  const cF02Col = new THREE.Mesh(cF02ColGeo, aluFrameMat);
  cF02Col.position.set(-0.128, 0.215, 0.0675); // X=-128 mm (right side), Y65 -> z=+0.0675
  const s4Servo = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.02, 0.04, 0.04)), darkAnodizedMat);
  s4Servo.position.set(-0.128, 0.26, 0.0675);
  const gt2PulleyFlag = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16)).rotateZ(Math.PI / 2),
    amberAccentMat
  );
  gt2PulleyFlag.position.set(-0.13, 0.375, 0.0675);
  flagArmGroup.add(cF02Col, s4Servo, gt2PulleyFlag);

  // S4 Pivot at Y65 Z375 on RIGHT side (X=-0.130)
  const flagArmPivot = new THREE.Group();
  flagArmPivot.position.set(-0.13, 0.375, 0.0675);
  flagArmGroup.add(flagArmPivot);

  // C-F01 Dual aluminum arm bars (282 mm along +Z when horizontal 0°)
  const boomBarGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.024, 0.296));
  const boomBarL = new THREE.Mesh(boomBarGeo, aluFrameMat);
  boomBarL.position.set(0.01, 0, 0.141);
  const boomBarR = new THREE.Mesh(boomBarGeo, aluFrameMat);
  boomBarR.position.set(-0.01, 0, 0.141);
  flagArmPivot.add(boomBarL, boomBarR);

  // C-F03 Free-Hanging Gravity-Vertical Clamp Head at tip (0, 0, 0.282)
  const flagClampPivot = new THREE.Group();
  flagClampPivot.position.set(0, 0, 0.282);
  flagArmPivot.add(flagClampPivot);

  const clampHeadGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.036, 0.026));
  const clampHead = new THREE.Mesh(clampHeadGeo, darkAnodizedMat);
  clampHead.position.set(0, -0.012, 0);
  flagClampPivot.add(clampHead);

  const clampJawGeo = trackGeo(new THREE.BoxGeometry(0.006, 0.018, 0.024));
  const flagClampL = new THREE.Mesh(clampJawGeo, amberAccentMat);
  flagClampL.position.set(0.01, -0.032, 0);
  const flagClampR = new THREE.Mesh(clampJawGeo, amberAccentMat);
  flagClampR.position.set(-0.01, -0.032, 0);
  flagClampPivot.add(flagClampL, flagClampR);

  // C-F05 Flag with conical foot Ø22->Ø34 (42 mm long, NO Ø52 flange!) + 230 mm shaft + 150x100 pennant backward
  const carriedFlagGroup = new THREE.Group();
  carriedFlagGroup.position.set(0, -0.036, 0);
  const conePts = [
    new THREE.Vector2(0, -0.042),
    new THREE.Vector2(0.011, -0.042), // Ø22 tip
    new THREE.Vector2(0.017, -0.024), // 18 mm cone -> Ø34 cylinder
    new THREE.Vector2(0.017, 0.0),    // Ø34 top (total foot 42 mm, NO wide Ø52 flange!)
    new THREE.Vector2(0.005, 0.004),
    new THREE.Vector2(0.005, 0.19),
    new THREE.Vector2(0, 0.19),
  ];
  const flagLathe = trackGeo(new THREE.LatheGeometry(conePts, 20));
  const flagConeMesh = new THREE.Mesh(flagLathe, brassMat);
  const pennantGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.085, 0.125));
  const pennantMesh = new THREE.Mesh(pennantGeo, redSwitchMat);
  pennantMesh.position.set(0, 0.14, -0.065); // flows backward toward rear
  carriedFlagGroup.add(flagConeMesh, pennantMesh);
  flagClampPivot.add(carriedFlagGroup);

  registerGroupForPick(flagArmGroup, 'flagArm', new THREE.Vector3(-0.18, 0.08, 0.08));

  // =====================================================================
  // 6. CLIMBER: 2 TELESCOPING COLUMNS (≤600), SADDLE HOOK (S5), 2:1 WINCH (M4)
  // =====================================================================
  const climberGroup = new THREE.Group();
  root.add(climberGroup);

  // Two rear aluminum 12x12 telescoping columns at Y248 (z=-0.1155), X=±0.125, top <=540 mm (<=600 max)
  const lowerColGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.34, 0.014));
  const upperColGeo = trackGeo(new THREE.BoxGeometry(0.011, 0.24, 0.011));
  [-0.125, 0.125].forEach((cx) => {
    const lowerC = new THREE.Mesh(lowerColGeo, aluFrameMat);
    lowerC.position.set(cx, 0.185, -0.1155);
    const upperC = new THREE.Mesh(upperColGeo, aluFrameMat);
    upperC.position.set(cx, 0.425, -0.1155); // reaches Z545 (well <=600 mm)
    climberGroup.add(lowerC, upperC);

    // Side diagonal brace down to Y112 Z70 (z=+0.0205, y=0.070)
    const braceStart = new THREE.Vector3(cx, 0.47, -0.1155);
    const braceEnd = new THREE.Vector3(cx, 0.07, 0.0205);
    const braceLen = braceStart.distanceTo(braceEnd);
    const braceMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.004, braceLen, 0.012)),
      aluFrameMat
    );
    braceMesh.position.copy(braceStart).add(braceEnd).multiplyScalar(0.5);
    braceMesh.quaternion.setFromUnitVectors(
      _yAxis,
      braceEnd.clone().sub(braceStart).normalize()
    );
    climberGroup.add(braceMesh);
  });

  // Crossbar + Dual Forward Rails (X=±0.035, Y248 -> Y132 at Z500) + Overhead CoM Pulley (Y151)
  const crossbarGeo = trackGeo(new THREE.BoxGeometry(0.264, 0.014, 0.014));
  const topCrossbar = new THREE.Mesh(crossbarGeo, aluFrameMat);
  topCrossbar.position.set(0, 0.5, -0.1155);
  const midCrossbar = new THREE.Mesh(crossbarGeo, aluFrameMat);
  midCrossbar.position.set(0, 0.3, -0.1155);

  const railBoomGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.015, 0.125));
  const railBoomL = new THREE.Mesh(railBoomGeo, aluFrameMat);
  railBoomL.position.set(0.035, 0.505, -0.056);
  const railBoomR = new THREE.Mesh(railBoomGeo, aluFrameMat);
  railBoomR.position.set(-0.035, 0.505, -0.056);

  // Overhead CoM pulley at Y_doc=151 -> z=-0.0185, y=0.505
  const comPulleyGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.016, 16));
  comPulleyGeo.rotateZ(Math.PI / 2);
  const comPulley = new THREE.Mesh(comPulleyGeo, brassMat);
  comPulley.position.set(0, 0.505, -0.0185);
  // Tail corner pulley behind hood gap at Y256 -> z=-0.1235, y=0.495
  const tailPulley = new THREE.Mesh(comPulleyGeo, brassMat);
  tailPulley.position.set(0, 0.495, -0.1235);
  climberGroup.add(topCrossbar, midCrossbar, railBoomL, railBoomR, comPulley, tailPulley);

  // Rear Low M4 Winch (Ø20 drum + 14T:84T GT2 6:1 pulley + Ø44 ratchet at Y256 Z52 -> z=-0.1235, y=0.052)
  const winchSideGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.044, 0.044));
  const winchSideL = new THREE.Mesh(winchSideGeo, aluFrameMat);
  winchSideL.position.set(0.024, 0.052, -0.1235);
  const winchSideR = new THREE.Mesh(winchSideGeo, aluFrameMat);
  winchSideR.position.set(-0.024, 0.052, -0.1235);
  const winchDrum = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.03, 18)).rotateZ(Math.PI / 2),
    brassMat
  );
  winchDrum.position.set(0, 0.052, -0.1235);
  const ratchetGear = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 18)).rotateZ(Math.PI / 2),
    redSwitchMat
  );
  ratchetGear.position.set(0.018, 0.052, -0.1235);
  const gt2Large = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 24)).rotateZ(Math.PI / 2),
    amberAccentMat
  );
  gt2Large.position.set(-0.029, 0.052, -0.1235);
  const m4Motor = new THREE.Mesh(ttBodyGeo, amberAccentMat);
  m4Motor.position.set(-0.048, 0.052, -0.095);
  climberGroup.add(winchSideL, winchSideR, winchDrum, ratchetGear, gt2Large, m4Motor);

  // S5 Hook Arm Pivot (Y235 Z465 -> z=-0.1025, y=0.465; length 235 mm)
  const hookArmPivot = new THREE.Group();
  hookArmPivot.position.set(0, 0.465, -0.1025);
  climberGroup.add(hookArmPivot);

  const s5ArmGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.016, 0.235));
  const s5ArmMesh = new THREE.Mesh(s5ArmGeo, aluFrameMat);
  s5ArmMesh.position.set(0, 0, 0.1175);
  const s5ForkGeo = trackGeo(new THREE.BoxGeometry(0.042, 0.012, 0.026));
  const s5Fork = new THREE.Mesh(s5ForkGeo, amberAccentMat);
  s5Fork.position.set(0, 0, 0.235);
  hookArmPivot.add(s5ArmMesh, s5Fork);

  // Detachable C-H01 Saddle Hook + 2 Grooved Rollers Ø24 + Spring Latch + 2:1 Moving Pulley Ø32
  const saddleHookGroup = new THREE.Group();
  const saddleSideGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.072, 0.095));
  const sSideL = new THREE.Mesh(saddleSideGeo, aluFrameMat);
  sSideL.position.set(0.019, 0, 0);
  const sSideR = new THREE.Mesh(saddleSideGeo, aluFrameMat);
  sSideR.position.set(-0.019, 0, 0);
  const hRollerGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.032, 16));
  hRollerGeo.rotateZ(Math.PI / 2);
  const hRoller1 = new THREE.Mesh(hRollerGeo, brassMat);
  hRoller1.position.set(0, 0.024, 0.028);
  const hRoller2 = new THREE.Mesh(hRollerGeo, brassMat);
  hRoller2.position.set(0, 0.024, -0.028);
  const latchMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.032, 0.008, 0.024)),
    redSwitchMat
  );
  latchMesh.position.set(0, -0.014, 0);
  // 2:1 Moving Pulley Ø32 underneath saddle
  const movingPulley = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16)).rotateZ(Math.PI / 2),
    amberAccentMat
  );
  movingPulley.position.set(0, -0.044, 0);
  saddleHookGroup.add(sSideL, sSideR, hRoller1, hRoller2, latchMesh, movingPulley);
  climberGroup.add(saddleHookGroup);

  // Multi-segment dynamic Dyneema cable (always passes behind hopper through 11 mm rear gap!)
  const cableGeo = trackGeo(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 8));
  const winchCableRear = new THREE.Mesh(cableGeo, cableMat);
  const winchCableTop = new THREE.Mesh(cableGeo, cableMat);
  const winchCableDrop1 = new THREE.Mesh(cableGeo, cableMat);
  const winchCableDrop2 = new THREE.Mesh(cableGeo, cableMat);
  climberGroup.add(winchCableRear, winchCableTop, winchCableDrop1, winchCableDrop2);

  registerGroupForPick(climberGroup, 'climber', new THREE.Vector3(0, 0.14, -0.18));

  // =====================================================================
  // 7. COMPETITION RULE BOUNDING CAGE (300 x 300 x 850 mm + 500 mm EXT)
  // =====================================================================
  const ruleCageGroup = new THREE.Group();
  root.add(ruleCageGroup);

  const cageMat = trackMat(
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
  );
  const startBoxGeo = trackGeo(new THREE.BoxGeometry(0.3, 0.85, 0.3));
  const startEdges = trackGeo(new THREE.EdgesGeometry(startBoxGeo));
  const startCage = new THREE.LineSegments(startEdges, cageMat);
  startCage.position.set(0, 0.425, 0);
  ruleCageGroup.add(startCage);

  const extMat = trackMat(
    new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65 })
  );
  const extBoxGeo = trackGeo(new THREE.BoxGeometry(0.3, 0.55, 0.5));
  const extEdges = trackGeo(new THREE.EdgesGeometry(extBoxGeo));
  const extCage = new THREE.LineSegments(extEdges, extMat);
  extCage.position.set(0, 0.275, 0.1175); // rear at -0.1325 .. +0.3675 (500 mm total length from robot rear!)
  ruleCageGroup.add(extCage);
  ruleCageGroup.visible = false;

  // =====================================================================
  // KINEMATICS UPDATE (SMOOTHLY DAMPED, ZERO-GC)
  // =====================================================================
  let curChuteAngle = THREE.MathUtils.degToRad(S1_CHUTE_ANGLES_DEG[0]);
  let curGate = 0;
  let curFlagAngle = THREE.MathUtils.degToRad(S4_FLAG_ANGLES_DEG[0]);
  let curClamp = 0;
  let curHookAngle = THREE.MathUtils.degToRad(S5_HOOK_ANGLES_DEG[0]);
  let curExplode = 0;
  let conveyorPhase = 0;

  const convDir = convVec.clone().normalize();
  const convNormal = new THREE.Vector3(0, -convDir.z, convDir.y).normalize();

  const updateKinematics = (state: RobotRigState, dt: number) => {
    const safeDt = Math.min(dt, 0.05);

    curExplode = THREE.MathUtils.damp(curExplode, state.explodeFactor, 8, safeDt);
    const groups = [chassisGroup, powerGroup, intakeGroup, hopperGroup, flagArmGroup, climberGroup];
    for (const grp of groups) {
      const base = grp.userData.basePos as THREE.Vector3;
      const off = grp.userData.explodeOffset as THREE.Vector3;
      grp.position.set(
        base.x + off.x * curExplode,
        base.y + off.y * curExplode,
        base.z + off.z * curExplode
      );
    }

    // Wheels (M1/M2) + Ø60 roller & 52° comb-cleat conveyor (single M3)
    leftWheelMesh.rotation.x = state.leftWheelAngle;
    rightWheelMesh.rotation.x = state.rightWheelAngle;
    intakeRoller.rotation.x += state.m3IntakeSpin * safeDt * 18;
    lowerPulley.rotation.x += state.m3IntakeSpin * safeDt * 15;
    upperPulley.rotation.x += state.m3IntakeSpin * safeDt * 15;
    conveyorPhase = (conveyorPhase + state.m3IntakeSpin * safeDt * 1.45 + 10) % 1;

    for (let c = 0; c < conveyorCleats.length; c++) {
      const u = (conveyorPhase + c / conveyorCleats.length) % 1;
      const cleat = conveyorCleats[c];
      if (u < 0.5) {
        const s = u * 2;
        cleat.position
          .copy(lowPos)
          .addScaledVector(convVec, s)
          .addScaledVector(convNormal, 0.014);
        cleat.rotation.x = convAngle;
      } else {
        const s = 1 - (u - 0.5) * 2;
        cleat.position
          .copy(lowPos)
          .addScaledVector(convVec, s)
          .addScaledVector(convNormal, -0.014);
        cleat.rotation.x = convAngle + Math.PI;
      }
    }

    // S1 180 mm smooth mica chute: lower slowly (lambda 5.5) vs lift (lambda 10)
    const chuteDeg = S1_CHUTE_ANGLES_DEG[state.s1TiltStep] ?? S1_CHUTE_ANGLES_DEG[0];
    const targetChute = THREE.MathUtils.degToRad(chuteDeg);
    const chuteLambda = targetChute > curChuteAngle ? 6.5 : 10.5;
    curChuteAngle = THREE.MathUtils.damp(curChuteAngle, targetChute, chuteLambda, safeDt);
    chutePivot.rotation.x = curChuteAngle;

    // S3 Mouth Gate (at 20 mm from chute mouth)
    curGate = THREE.MathUtils.damp(curGate, state.s3GateOpen, 15, safeDt);
    dischargeGatePivot.rotation.x = -curGate * 1.15;

    // S4 Right-side Flag Boom (82° -> 10.2°) + Free-hanging gravity-vertical clamp head
    const flagDeg = S4_FLAG_ANGLES_DEG[state.s4FlagStep] ?? S4_FLAG_ANGLES_DEG[0];
    const targetFlag = THREE.MathUtils.degToRad(flagDeg);
    curFlagAngle = THREE.MathUtils.damp(curFlagAngle, targetFlag, 8, safeDt);
    flagArmPivot.rotation.x = -curFlagAngle;
    // Free-hanging damped clamp keeps conical foot vertical at all angles!
    flagClampPivot.rotation.x = curFlagAngle;

    // S2 Clamp jaws
    curClamp = THREE.MathUtils.damp(curClamp, state.s2ClampOpen, 14, safeDt);
    flagClampL.position.x = 0.01 + curClamp * 0.011;
    flagClampR.position.x = -0.01 - curClamp * 0.011;
    carriedFlagGroup.visible = state.hasFlagLoaded;

    // S5 Hook Arm (THU 28°, RÚT 35°, ĐẶT 56°, GIƠ 72°)
    const hookDeg = S5_HOOK_ANGLES_DEG[state.s5HookStep] ?? S5_HOOK_ANGLES_DEG[0];
    const targetHook = THREE.MathUtils.degToRad(hookDeg);
    curHookAngle = THREE.MathUtils.damp(curHookAngle, targetHook, 9, safeDt);
    hookArmPivot.rotation.x = -curHookAngle;

    // Detachable Saddle Hook positioning:
    // If latched on ladder bar, convert world perch into climberGroup local space so it stays fixed on the bar!
    if (state.hookLatchedOnBar) {
      _pSaddlePulley.copy(state.hookWorldPos);
      climberGroup.worldToLocal(_pSaddlePulley);
      saddleHookGroup.position.copy(_pSaddlePulley);
      saddleHookGroup.rotation.set(0, 0, 0);
    } else {
      // Sits tucked on S5 cradle
      saddleHookGroup.position.set(
        0,
        0.465 + Math.sin(curHookAngle) * 0.235 + 0.015,
        -0.1025 + Math.cos(curHookAngle) * 0.235
      );
      saddleHookGroup.rotation.x = -curHookAngle * 0.25;
    }

    // M4 Winch Drum + Multi-segment Cable Routing (winch -> rear tail pulley -> CoM pulley -> 2:1 saddle pulley -> anchor)
    winchDrum.rotation.x = state.m4WinchSpool * Math.PI * 10;
    _pWinch.set(0, 0.052, -0.1235);
    _pTailPulley.set(0, 0.495, -0.1235);
    _pComPulley.set(0, 0.505, -0.0185);
    _pDeadAnchor.set(0, 0.505, 0.004);
    _pSaddlePulley.copy(saddleHookGroup.position).add(new THREE.Vector3(0, -0.044, 0));

    updateSegmentCylinder(winchCableRear, _pWinch, _pTailPulley);
    updateSegmentCylinder(winchCableTop, _pTailPulley, _pComPulley);
    updateSegmentCylinder(winchCableDrop1, _pComPulley, _pSaddlePulley);
    updateSegmentCylinder(winchCableDrop2, _pSaddlePulley, _pDeadAnchor);

    // 10 Hopper Ball Slots
    for (let i = 0; i < 10; i++) {
      const slot = hopperBallSlots[i];
      if (i < state.carriedBallColors.length) {
        slot.visible = true;
        const c = state.carriedBallColors[i];
        (slot.material as THREE.MeshStandardMaterial).color.setHex(
          c === 'orange' ? 0xf97316 : 0x06b6d4
        );
      } else {
        slot.visible = false;
      }
    }

    // Rule cage & Hopper X-ray
    ruleCageGroup.visible = state.showRuleCage;
    hopperShellMat.opacity = state.xrayHopper ? 0.22 : isSoftwareGl ? 0.34 : 0.86;
  };

  return {
    root,
    rig: {
      chassisGroup,
      powerGroup,
      intakeGroup,
      hopperGroup,
      flagArmGroup,
      climberGroup,
      leftWheelMesh,
      rightWheelMesh,
      intakeRoller,
      conveyorCleats,
      chutePivot,
      dischargeGatePivot,
      flagArmPivot,
      flagClampPivot,
      flagClampL,
      flagClampR,
      carriedFlagGroup,
      hookArmPivot,
      saddleHookGroup,
      winchDrum,
      winchCableRear,
      winchCableTop,
      winchCableDrop1,
      winchCableDrop2,
      ruleCageGroup,
      hopperBallSlots,
      hopperShellMat,
      interactableMeshes,
    },
    updateKinematics,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
