import * as THREE from 'three';

export interface ProceduralTextureSet {
  brushedMetalRoughness: THREE.CanvasTexture;
  tireTreadColor: THREE.CanvasTexture;
  pcbColor: THREE.CanvasTexture;
  arenaMatColor: THREE.CanvasTexture;
  workshopFloorColor: THREE.CanvasTexture;
  contactShadowAlpha: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Brushed aluminum roughness map (linear data map -> NoColorSpace)
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 256;
  metalCanvas.height = 256;
  const mCtx = metalCanvas.getContext('2d')!;
  mCtx.fillStyle = '#999999';
  mCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 120 + Math.floor(Math.sin(y * 0.7) * 20 + (Math.random() - 0.5) * 35);
    mCtx.fillStyle = `rgb(${v},${v},${v})`;
    mCtx.fillRect(0, y, 256, 1);
  }
  const brushedMetalRoughness = new THREE.CanvasTexture(metalCanvas);
  brushedMetalRoughness.wrapS = THREE.RepeatWrapping;
  brushedMetalRoughness.wrapT = THREE.RepeatWrapping;
  brushedMetalRoughness.anisotropy = maxAnisotropy;

  // 2. Rubber tire tread texture with visible rotation stripes (albedo -> SRGBColorSpace)
  const tireCanvas = document.createElement('canvas');
  tireCanvas.width = 256;
  tireCanvas.height = 128;
  const tCtx = tireCanvas.getContext('2d')!;
  tCtx.fillStyle = '#181c22';
  tCtx.fillRect(0, 0, 256, 128);
  tCtx.fillStyle = '#2d3542';
  for (let x = 0; x < 256; x += 16) {
    tCtx.fillRect(x, 6, 9, 52);
    tCtx.fillRect((x + 8) % 256, 70, 9, 52);
  }
  // Subtle amber marker stripe to make wheel spin immediately readable
  tCtx.fillStyle = '#f59e0b';
  tCtx.fillRect(0, 58, 256, 4);
  const tireTreadColor = new THREE.CanvasTexture(tireCanvas);
  tireTreadColor.colorSpace = THREE.SRGBColorSpace;
  tireTreadColor.wrapS = THREE.RepeatWrapping;
  tireTreadColor.wrapT = THREE.RepeatWrapping;
  tireTreadColor.anisotropy = maxAnisotropy;

  // 3. ThingBot PCB silkscreen texture (albedo -> SRGBColorSpace)
  const pcbCanvas = document.createElement('canvas');
  pcbCanvas.width = 512;
  pcbCanvas.height = 384;
  const pCtx = pcbCanvas.getContext('2d')!;
  pCtx.fillStyle = '#0d4a3a';
  pCtx.fillRect(0, 0, 512, 384);
  pCtx.strokeStyle = '#187a60';
  pCtx.lineWidth = 2;
  for (let i = 32; i < 512; i += 44) {
    pCtx.beginPath();
    pCtx.moveTo(i, 20);
    pCtx.lineTo(i, 364);
    pCtx.stroke();
  }
  pCtx.fillStyle = '#0f172a';
  pCtx.fillRect(160, 110, 190, 150);
  pCtx.strokeStyle = '#eab308';
  pCtx.lineWidth = 3;
  pCtx.strokeRect(14, 14, 484, 356);
  pCtx.fillStyle = '#f8fafc';
  pCtx.font = 'bold 26px monospace';
  pCtx.fillText('THINGBOT V4', 168, 192);
  pCtx.font = 'bold 18px monospace';
  pCtx.fillStyle = '#fde047';
  pCtx.fillText('M1   M2   M3   M4', 44, 52);
  pCtx.fillText('S1  S2  S3  S4  S5', 44, 344);
  pCtx.fillStyle = '#38bdf8';
  pCtx.fillText('PS2-RX', 384, 52);
  pCtx.fillText('2x18650', 376, 344);
  const pcbColor = new THREE.CanvasTexture(pcbCanvas);
  pcbColor.colorSpace = THREE.SRGBColorSpace;
  pcbColor.anisotropy = maxAnisotropy;

  // 4. FANROC 2400x2400 mm EVA Arena Mat texture (2048x2048 for razor-sharp floor text)
  const arenaCanvas = document.createElement('canvas');
  arenaCanvas.width = 2048;
  arenaCanvas.height = 2048;
  const aCtx = arenaCanvas.getContext('2d')!;
  const scale = 2048 / 2400; // px per mm

  // Bright, clean competition EVA mat base
  aCtx.fillStyle = '#2b3340';
  aCtx.fillRect(0, 0, 2048, 2048);

  // Subtle 600x600 EVA interlocking tile seams
  aCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  aCtx.lineWidth = 3;
  for (let mm = 600; mm < 2400; mm += 600) {
    const p = mm * scale;
    aCtx.beginPath();
    aCtx.moveTo(p, 0);
    aCtx.lineTo(p, 2048);
    aCtx.moveTo(0, p);
    aCtx.lineTo(2048, p);
    aCtx.stroke();
  }

  // Central Forest Zone: 1200 x 1200 mm centered
  const forestStart = 600 * scale;
  const forestSize = 1200 * scale;
  aCtx.fillStyle = '#1b4734';
  aCtx.fillRect(forestStart, forestStart, forestSize, forestSize);
  aCtx.strokeStyle = '#4ade80';
  aCtx.lineWidth = 8;
  aCtx.strokeRect(forestStart, forestStart, forestSize, forestSize);

  // Forest label + Mountain A/B/C/D corner labels
  aCtx.fillStyle = '#bbf7d0';
  aCtx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  aCtx.textAlign = 'center';
  aCtx.fillText('KHU RỪNG', 1024, forestStart + 44);

  const mLabels: Array<[string, number, number]> = [
    ['NÚI A', 880, 665],
    ['NÚI B', 1520, 665],
    ['NÚI C', 880, 1735],
    ['NÚI D', 1520, 1735],
  ];
  aCtx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  aCtx.fillStyle = '#dcfce7';
  for (const [label, mx, mz] of mLabels) {
    aCtx.fillText(label, mx * scale, mz * scale);
  }

  // 2x Fire Zones (Khu Chữa Cháy): 600 x 600 mm at North-West & North-East corners
  const fireSize = 600 * scale;
  const drawFireZone = (xPx: number, yPx: number) => {
    aCtx.fillStyle = '#5c2614';
    aCtx.fillRect(xPx, yPx, fireSize, fireSize);
    aCtx.strokeStyle = '#fb923c';
    aCtx.lineWidth = 10;
    aCtx.strokeRect(xPx + 5, yPx + 5, fireSize - 10, fireSize - 10);

    // Subtle hazard diagonal stripes along inner border
    aCtx.strokeStyle = 'rgba(251, 146, 60, 0.25)';
    aCtx.lineWidth = 4;
    aCtx.beginPath();
    aCtx.moveTo(xPx + 14, yPx + 14);
    aCtx.lineTo(xPx + fireSize - 14, yPx + fireSize - 14);
    aCtx.moveTo(xPx + fireSize - 14, yPx + 14);
    aCtx.lineTo(xPx + 14, yPx + fireSize - 14);
    aCtx.stroke();

    aCtx.fillStyle = '#ffedd5';
    aCtx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
    aCtx.textAlign = 'center';
    aCtx.fillText('KHU CHỮA CHÁY', xPx + fireSize / 2, yPx + fireSize / 2 - 8);
    aCtx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
    aCtx.fillStyle = '#fdba74';
    aCtx.fillText('BÓNG CAM +5', xPx + fireSize / 2, yPx + fireSize / 2 + 28);
  };
  drawFireZone(0, 0);
  drawFireZone(2048 - fireSize, 0);

  // 2x Fire Ladder Zones (Ô Thang): 375 x 375 mm yellow-bordered directly below Fire Zones
  const ladderSize = 375 * scale;
  const ladderY = 600 * scale;
  const drawLadderZone = (xPx: number) => {
    aCtx.fillStyle = '#473c14';
    aCtx.fillRect(xPx, ladderY, ladderSize, ladderSize);
    aCtx.strokeStyle = '#facc15';
    aCtx.lineWidth = 10;
    aCtx.strokeRect(xPx + 5, ladderY + 5, ladderSize - 10, ladderSize - 10);
    aCtx.fillStyle = '#fef08a';
    aCtx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    aCtx.textAlign = 'center';
    aCtx.fillText('Ô THANG', xPx + ladderSize / 2, ladderY + ladderSize / 2 + 10);
  };
  drawLadderZone(0);
  drawLadderZone(2048 - ladderSize);

  // 2x Supply Zones (Khu Tiếp tế): 375 x 375 mm at mid-south flanks
  const supplyY = (2400 - 375 - 300) * scale;
  const drawSupplyZone = (xPx: number) => {
    aCtx.fillStyle = '#1b3554';
    aCtx.fillRect(xPx, supplyY, ladderSize, ladderSize);
    aCtx.strokeStyle = '#38bdf8';
    aCtx.lineWidth = 8;
    aCtx.strokeRect(xPx + 4, supplyY + 4, ladderSize - 8, ladderSize - 8);
    aCtx.fillStyle = '#bae6fd';
    aCtx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    aCtx.textAlign = 'center';
    aCtx.fillText('TIẾP TẾ', xPx + ladderSize / 2, supplyY + ladderSize / 2 + 10);
  };
  drawSupplyZone(0);
  drawSupplyZone(2048 - ladderSize);

  // 2x Start Zones (Xuất phát): 700 x 300 mm at South edge
  const startW = 700 * scale;
  const startH = 300 * scale;
  const startY = 2048 - startH;

  // Red Alliance Start (West South)
  aCtx.fillStyle = '#5e1a24';
  aCtx.fillRect(180 * scale, startY, startW, startH);
  aCtx.strokeStyle = '#f87171';
  aCtx.lineWidth = 10;
  aCtx.strokeRect(180 * scale + 5, startY + 5, startW - 10, startH - 10);
  aCtx.fillStyle = '#fee2e2';
  aCtx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  aCtx.textAlign = 'center';
  aCtx.fillText('XUẤT PHÁT ĐỎ', (180 + 350) * scale, startY + startH / 2 + 12);

  // Blue Alliance Start (East South)
  aCtx.fillStyle = '#183863';
  aCtx.fillRect((2400 - 180 - 700) * scale, startY, startW, startH);
  aCtx.strokeStyle = '#60a5fa';
  aCtx.lineWidth = 10;
  aCtx.strokeRect((2400 - 180 - 700) * scale + 5, startY + 5, startW - 10, startH - 10);
  aCtx.fillStyle = '#dbeafe';
  aCtx.fillText('XUẤT PHÁT XANH', (2400 - 180 - 350) * scale, startY + startH / 2 + 12);

  // Dispenser Footprint & Label at North Center
  const dispW = 520 * scale;
  const dispH = 240 * scale;
  aCtx.fillStyle = '#334155';
  aCtx.fillRect(1024 - dispW / 2, 0, dispW, dispH);
  aCtx.strokeStyle = '#cbd5e1';
  aCtx.lineWidth = 8;
  aCtx.strokeRect(1024 - dispW / 2, 0, dispW, dispH);
  aCtx.fillStyle = '#f8fafc';
  aCtx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  aCtx.fillText('HỘP PHÂN PHỐI', 1024, dispH + 34);

  // Outer perimeter crisp white line
  aCtx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  aCtx.lineWidth = 8;
  aCtx.strokeRect(4, 4, 2040, 2040);

  const arenaMatColor = new THREE.CanvasTexture(arenaCanvas);
  arenaMatColor.colorSpace = THREE.SRGBColorSpace;
  arenaMatColor.anisotropy = maxAnisotropy;

  // 5. Workshop surrounding floor grid texture (brighter clean hall concrete)
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d')!;
  fCtx.fillStyle = '#18202b';
  fCtx.fillRect(0, 0, 512, 512);
  fCtx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  fCtx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 64) {
    fCtx.beginPath();
    fCtx.moveTo(i, 0);
    fCtx.lineTo(i, 512);
    fCtx.moveTo(0, i);
    fCtx.lineTo(512, i);
    fCtx.stroke();
  }
  fCtx.strokeStyle = 'rgba(245, 158, 11, 0.18)';
  fCtx.lineWidth = 2;
  fCtx.strokeRect(0, 0, 512, 512);
  const workshopFloorColor = new THREE.CanvasTexture(floorCanvas);
  workshopFloorColor.colorSpace = THREE.SRGBColorSpace;
  workshopFloorColor.wrapS = THREE.RepeatWrapping;
  workshopFloorColor.wrapT = THREE.RepeatWrapping;
  workshopFloorColor.repeat.set(16, 16);
  workshopFloorColor.anisotropy = maxAnisotropy;

  // 6. Soft radial contact shadow alpha texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(128, 128, 16, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 256, 256);
  const contactShadowAlpha = new THREE.CanvasTexture(shadowCanvas);

  return {
    brushedMetalRoughness,
    tireTreadColor,
    pcbColor,
    arenaMatColor,
    workshopFloorColor,
    contactShadowAlpha,
    dispose: () => {
      brushedMetalRoughness.dispose();
      tireTreadColor.dispose();
      pcbColor.dispose();
      arenaMatColor.dispose();
      workshopFloorColor.dispose();
      contactShadowAlpha.dispose();
    },
  };
}
