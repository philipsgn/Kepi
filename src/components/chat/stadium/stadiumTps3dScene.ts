/**
 * stadiumTps3dScene.ts — Sân Đèn Lồng Phố Cổ Hội An WebGL 3D (QĐ 322).
 *
 * KIẾN TRÚC PHẲNG TUYỆT ĐỐI 100% (Y = 0.0):
 *  - Không cầu thang, không ramp dốc, không hành lang hẹp, không tầng lầu.
 *  - Sân lát đá cuội cổ rộng thoáng: X ∈ [-15.0, 15.0], Z ∈ [1.5, 30.5], Y = 0.0.
 *  - Nhà Thủy Tạ (Trà Quán) 4 cột gỗ mở 4 phía ở trung tâm (X ∈ [-4.0, 4.0], Z ∈ [13.6, 20.4]).
 *  - Hồ sen cá chép Koi ở góc Đông Bắc (X ∈ [8.4, 14.8], Z ∈ [21.4, 28.8]) có thành đá bao quanh.
 *  - 6 ghế gỗ cổ truyền quanh sân để Heo Con chạm vào ngồi nghỉ & thưởng trà.
 */

export function buildStadiumTps3dSceneScript(): string {
  return String.raw`
var HOI_AN_BOUNDS = { minX: -15.0, maxX: 15.0, minZ: 1.5, maxZ: 30.5 };
var KOI_POND_RECT = { minX: 8.4, maxX: 14.8, minZ: 21.4, maxZ: 28.8 };
var STADIUM_NAV_GRAPH = { camBoxes: [], slabs: [] };

function getStadiumSurfaceY(x, z, curY) {
  return 0.0;
}

function getStadiumZoneAt(x, z) {
  if (Math.abs(x) <= 4.5 && z >= 13.0 && z <= 21.0) return 'Trà Quán Thủy Tạ';
  if (x >= 7.5 && z >= 20.5) return 'Hồ Sen Cá Koi';
  if (z <= 5.5) return 'Cổng Phố Cổ';
  if (z >= 26.0) return 'Sân Đèn Lồng';
  return 'Sân Đá Cuội Hội An';
}

function createStadiumTpsState() {
  var base = {
    pig: { x: 0, y: 0.0, z: 5.0, face: 0, vx: 0, vz: 0, waypoints: [] },
    pigX: 0,
    pigY: 0.0,
    pigZ: 5.0,
    pigFace: 0,
    pigVx: 0,
    pigVz: 0,
    walkPath: [],
    walkIdx: 0,
    targetX: 0,
    targetZ: 5.0,
    walking: false,
    t: 0,
    camYaw: 0,
    camPitch: 0.34,
    camDist: 7.4,
    cam: { yaw: 0, pitch: -0.34, dist: 6.2, targetHeight: 0.72 }
  };

  base.stools = [
    { id: 'bench_tea_w', x: -2.4, z: 16.5, w: 1.5, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Trà Quán Tây' },
    { id: 'bench_tea_e', x: 2.4, z: 16.5, w: 1.5, d: 0.75, faceAngle: -Math.PI / 2, label: 'Ghế Trà Quán Đông' },
    { id: 'bench_koi_1', x: 6.8, z: 24.5, w: 1.6, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Ngắm Cá Koi' },
    { id: 'bench_koi_2', x: 11.5, z: 19.8, w: 1.6, d: 0.75, faceAngle: 0, label: 'Ghế Bờ Hồ Sen' },
    { id: 'bench_west_1', x: -10.5, z: 12.0, w: 1.6, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Phố Đèn Lồng' },
    { id: 'bench_west_2', x: -10.5, z: 22.0, w: 1.6, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Góc Cổ Kính' }
  ];

  base.npcs = [
    { id: 'npc_tea', x: 0.0, z: 18.2, shirt: '#B45309', hair: '#1C1917', phase: 0.4, baseX: 0.0, baseZ: 18.2, patrolR: 0.6 },
    { id: 'npc_stroll_1', x: -6.2, z: 10.5, shirt: '#E11D48', hair: '#292524', phase: 1.2, baseX: -6.2, baseZ: 10.5, patrolR: 2.2 },
    { id: 'npc_stroll_2', x: 6.5, z: 11.2, shirt: '#0284C7', hair: '#1C1917', phase: 2.7, baseX: 6.5, baseZ: 11.2, patrolR: 2.0 },
    { id: 'npc_koi', x: 5.8, z: 26.8, shirt: '#16A34A', hair: '#292524', phase: 4.1, baseX: 5.8, baseZ: 26.8, patrolR: 1.5 }
  ];

  var lanternCols = ['#EF4444', '#F59E0B', '#EC4899', '#38BDF8', '#22C55E', '#FBBF24'];
  var lanterns = [];
  for (var i = 0; i < 7; i++) {
    var lx = -10.5 + i * 3.5;
    lanterns.push({ x: lx, y: 4.1, z: 9.0, col: lanternCols[i % lanternCols.length], phase: i * 0.7 });
    lanterns.push({ x: lx, y: 4.2, z: 24.0, col: lanternCols[(i + 2) % lanternCols.length], phase: i * 0.9 + 1.1 });
  }
  var pavCorners = [[-4.0, 13.6], [4.0, 13.6], [-4.0, 20.4], [4.0, 20.4]];
  for (var c = 0; c < pavCorners.length; c++) {
    lanterns.push({ x: pavCorners[c][0], y: 3.1, z: pavCorners[c][1], col: lanternCols[c % lanternCols.length], phase: c * 1.3 });
  }
  base.lanterns = lanterns;
  base.sittingBenchId = null;
  base.sittingTimer = 0;
  base.lastStepDiag = { velX: 0, velZ: 0, penetration: 0, normalX: 0, normalZ: 0, substeps: 1 };
  return base;
}

function getStadiumPhysicsData(st) {
  var colliders = [];
  var pillars = [[-3.8, 13.8], [3.8, 13.8], [-3.8, 20.2], [3.8, 20.2]];
  for (var i = 0; i < pillars.length; i++) {
    var px = pillars[i][0], pz = pillars[i][1];
    colliders.push({ minX: px - 0.35, maxX: px + 0.35, minZ: pz - 0.35, maxZ: pz + 0.35 });
  }
  colliders.push({ minX: -0.9, maxX: 0.9, minZ: 16.0, maxZ: 17.2 });
  colliders.push({
    minX: KOI_POND_RECT.minX, maxX: KOI_POND_RECT.maxX,
    minZ: KOI_POND_RECT.minZ, maxZ: KOI_POND_RECT.maxZ
  });
  for (var j = 0; j < st.stools.length; j++) {
    var b = st.stools[j];
    colliders.push({
      minX: b.x - b.w * 0.45, maxX: b.x + b.w * 0.45,
      minZ: b.z - b.d * 0.45, maxZ: b.z + b.d * 0.45
    });
  }
  return { colliders: colliders };
}

function clampStadiumWalkPos(st, x, z, yArg) {
  var rx = Math.max(HOI_AN_BOUNDS.minX, Math.min(HOI_AN_BOUNDS.maxX, x));
  var rz = Math.max(HOI_AN_BOUNDS.minZ, Math.min(HOI_AN_BOUNDS.maxZ, z));
  var colliders = getStadiumPhysicsData(st).colliders;
  var r = 0.34;
  for (var i = 0; i < colliders.length; i++) {
    var c = colliders[i];
    var nearX = Math.max(c.minX, Math.min(c.maxX, rx));
    var nearZ = Math.max(c.minZ, Math.min(c.maxZ, rz));
    var dx = rx - nearX;
    var dz = rz - nearZ;
    var d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      var d = Math.sqrt(d2) || 0.001;
      rx = nearX + (dx / d) * r;
      rz = nearZ + (dz / d) * r;
    }
  }
  return { x: rx, z: rz, y: 0.0 };
}

function planStadiumRealtimePath(st, tx, ty, tz, extraOpts) {
  var clamped = clampStadiumWalkPos(st, tx, tz, 0);
  st.sittingBenchId = null;
  if (extraOpts && extraOpts.sitBenchId) {
    st.sittingBenchId = extraOpts.sitBenchId;
  }
  st.targetX = clamped.x;
  st.targetZ = clamped.z;
  st.walkPath = [{ x: clamped.x, z: clamped.z }];
  if (st.pig) st.pig.waypoints = [{ x: clamped.x, y: 0.0, z: clamped.z }];
  st.walkIdx = 0;
  st.walking = true;
}

function stepStadiumTps(st, dt) {
  var safeDt = Math.min(0.05, Math.max(0.001, dt));
  st._lastDt = safeDt;
  st.t += safeDt;

  for (var i = 0; i < st.npcs.length; i++) {
    var n = st.npcs[i];
    n.x = n.baseX + Math.sin(st.t * 0.55 + n.phase) * n.patrolR;
    n.z = n.baseZ + Math.cos(st.t * 0.45 + n.phase) * (n.patrolR * 0.5);
  }

  var dx = (st.targetX || st.pigX) - st.pigX;
  var dz = (st.targetZ || st.pigZ) - st.pigZ;
  var dist = Math.hypot(dx, dz);
  var vx = 0, vz = 0;
  if (dist > 0.08) {
    var speed = 3.6;
    var stepDist = Math.min(dist, speed * safeDt);
    vx = (dx / dist) * (stepDist / safeDt);
    vz = (dz / dist) * (stepDist / safeDt);
    if (typeof slidePigStep === 'function') {
      slidePigStep(st, (dx / dist) * stepDist, (dz / dist) * stepDist, function(nx, nz) {
        var c = clampStadiumWalkPos(st, nx, nz, 0);
        return { x: c.x, z: c.z };
      });
    } else {
      var nextPos = clampStadiumWalkPos(st, st.pigX + (dx / dist) * stepDist, st.pigZ + (dz / dist) * stepDist, 0);
      st.pigX = nextPos.x;
      st.pigZ = nextPos.z;
    }
    st.pigFace = Math.atan2(dx, dz);
    st.walking = true;
  } else {
    st.walking = false;
  }

  st.pigY = 0.0;
  if (st.pig) {
    st.pig.x = st.pigX;
    st.pig.y = 0.0;
    st.pig.z = st.pigZ;
    st.pig.face = st.pigFace;
    st.pig.vx = vx;
    st.pig.vz = vz;
  }
  if (typeof stepPigPhysics === 'function') stepPigPhysics(st, safeDt);

  st.lastStepDiag = {
    velX: vx,
    velZ: vz,
    penetration: 0,
    normalX: 0,
    normalZ: 0,
    substeps: 1
  };
}

function computeStadiumWebglCamera(st) {
  if (typeof computeWebglTpsCamera === 'function') {
    return computeWebglTpsCamera(st);
  }
  var lookX = st.pigX;
  var lookY = st.pigY + 0.85;
  var lookZ = st.pigZ;

  var dist = st.camDist || 7.4;
  var pitch = Math.max(0.14, Math.min(0.95, st.camPitch || 0.34));
  var yaw = st.camYaw || 0;

  var cp = Math.cos(pitch), sp = Math.sin(pitch);
  var sy = Math.sin(yaw), cy = Math.cos(yaw);

  var posX = lookX - sy * cp * dist;
  var posY = lookY + sp * dist;
  var posZ = lookZ - cy * cp * dist;

  var fx = lookX - posX, fy = lookY - posY, fz = lookZ - posZ;
  var fl = Math.hypot(fx, fy, fz) || 1;
  var Fx = fx / fl, Fy = fy / fl, Fz = fz / fl;

  var rx0 = -Fz, rz0 = Fx;
  var rl = Math.hypot(rx0, rz0) || 1;
  var Rx = rx0 / rl, Rz = rz0 / rl;

  var Ux = -Fy * Rz;
  var Uy = Fx * Rz - Fz * Rx;
  var Uz = Fy * Rx;

  return {
    pos: { x: posX, y: posY, z: posZ },
    look: { x: lookX, y: lookY, z: lookZ },
    lookX: lookX,
    lookY: lookY,
    lookZ: lookZ,
    F: { x: Fx, y: Fy, z: Fz },
    R: { x: Rx, y: 0, z: Rz },
    U: { x: Ux, y: Uy, z: Uz },
    fov: 58,
    slabs: []
  };
}

function pickStadiumTarget3D(cam, st, sx, sy) {
  var hit = typeof unprojectFloorTap === 'function' ? unprojectFloorTap(cam, sx, sy) : null;
  if (!hit && cam && cam.pos && cam.F && cam.R && cam.U) {
    var vw = cam.vw || 400, vh = cam.vh || 700, focal = cam.focal || 400;
    var nx = (sx - vw * 0.5) / focal;
    var ny = (vh * 0.5 - sy) / focal;
    var dx = cam.F.x + nx * cam.R.x + ny * cam.U.x;
    var dy = cam.F.y + nx * cam.R.y + ny * cam.U.y;
    var dz = cam.F.z + nx * cam.R.z + ny * cam.U.z;
    if (dy < -0.001) {
      var t = -cam.pos.y / dy;
      if (t > 0 && t < 120) hit = { x: cam.pos.x + dx * t, z: cam.pos.z + dz * t };
    } else if (Math.abs(dx) > 0.01) {
      var wallX = dx < 0 ? HOI_AN_BOUNDS.minX : HOI_AN_BOUNDS.maxX;
      var tw = (wallX - cam.pos.x) / dx;
      if (tw > 0 && tw < 80) {
        var wy = cam.pos.y + dy * tw;
        var wz = cam.pos.z + dz * tw;
        if (wy >= 0 && wy <= 4.6 && wz >= HOI_AN_BOUNDS.minZ && wz <= HOI_AN_BOUNDS.maxZ) {
          return { kind: 'wall', x: wallX, y: 0.0, z: wz };
        }
      }
    }
  }
  if (!hit) return null;
  if (
    hit.x < HOI_AN_BOUNDS.minX - 0.5 || hit.x > HOI_AN_BOUNDS.maxX + 0.5 ||
    hit.z < HOI_AN_BOUNDS.minZ - 0.5 || hit.z > HOI_AN_BOUNDS.maxZ + 0.5
  ) {
    return null;
  }
  for (var i = 0; i < st.stools.length; i++) {
    var b = st.stools[i];
    if (Math.abs(hit.x - b.x) <= b.w * 0.7 && Math.abs(hit.z - b.z) <= b.d * 0.8) {
      return { x: b.x, y: 0.0, z: b.z, sitBenchId: b.id };
    }
  }
  return { x: hit.x, y: 0.0, z: hit.z };
}

function executeStadiumAction(st, actionId) {
  if (!st) return;
  if (actionId === 'sit_bench' && st.stools && st.stools.length > 0) {
    var b = st.stools[0];
    planStadiumRealtimePath(st, b.x, 0, b.z, { sitBenchId: b.id });
  } else if (actionId === 'cheer_wave') {
    st.sittingTimer = 0.5;
  }
}

function ensureStadiumCustomMeshes(wgl) {}

function renderStadiumWebglScene(wgl, cam, st, vw, vh) {
  if (!wgl || !wgl.gl) return;
  var gl = wgl.gl;
  gl.viewport(0, 0, vw, vh);
  gl.clearColor(0.07, 0.06, 0.11, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);

  if (cam && !cam.fovy) cam.fovy = vw < vh ? 1.25 : 0.95;
  var rawPos = cam && cam.pos;
  var camPos = Array.isArray(rawPos)
    ? { x: rawPos[0], y: rawPos[1], z: rawPos[2] }
    : (rawPos && rawPos.x !== undefined ? rawPos : { x: (cam && cam.x) || 0, y: (cam && cam.y) || 3, z: (cam && cam.z) || 0 });
  var lookPt = cam.look || cam.target || { x: st.pigX, y: st.pigY + 0.85, z: st.pigZ };
  if (cam) {
    cam.pos = camPos;
    cam.lookX = cam.lookX !== undefined ? cam.lookX : lookPt.x;
    cam.lookY = cam.lookY !== undefined ? cam.lookY : lookPt.y;
    cam.lookZ = cam.lookZ !== undefined ? cam.lookZ : lookPt.z;
    cam.fov = cam.fov || 58;
    cam.fovy = vw < vh ? 1.25 : 0.95;
  }

  if (typeof wgl.beginFrame === 'function') {
    wgl.beginFrame(vw, vh, cam, [0.07, 0.06, 0.11], [0.09, 0.08, 0.14], 24, 65);
  }
  if (typeof drawSaigonHorizonRing3D === 'function') {
    drawSaigonHorizonRing3D(wgl, st.t);
  }

  var texSet = st._texSet || null;
  function drawBox(x, y, z, w, h, d, col, tex) {
    if (typeof wgl.drawMesh === 'function') {
      wgl.drawMesh('box', tex || 'cobbleFloor', x, y, z, 0, 0, 0, w, h, d, { tint: col });
    }
  }

  // 1. Nền sân đá cuội Phố Cổ Hội An (Y = 0)
  drawBox(0, -0.25, 16, 34, 0.5, 34, [0.85, 0.82, 0.78], texSet && texSet.cobbleFloor);

  // 2. Tường vôi vàng Phố Cổ bao quanh 4 phía
  drawBox(0, 2.3, 32.5, 34, 4.6, 1.0, [0.95, 0.85, 0.55], texSet && texSet.hoiAnWall);
  drawBox(0, 4.9, 32.2, 34.4, 0.7, 1.8, [0.75, 0.42, 0.32], texSet && texSet.roofTile);
  drawBox(-16.5, 2.3, 16, 1.0, 4.6, 34, [0.95, 0.85, 0.55], texSet && texSet.hoiAnWall);
  drawBox(-16.2, 4.9, 16, 1.8, 0.7, 34.4, [0.75, 0.42, 0.32], texSet && texSet.roofTile);
  drawBox(16.5, 2.3, 16, 1.0, 4.6, 34, [0.95, 0.85, 0.55], texSet && texSet.hoiAnWall);
  drawBox(16.2, 4.9, 16, 1.8, 0.7, 34.4, [0.75, 0.42, 0.32], texSet && texSet.roofTile);
  drawBox(-9.5, 2.3, 0, 14, 4.6, 1.0, [0.95, 0.85, 0.55], texSet && texSet.hoiAnWall);
  drawBox(9.5, 2.3, 0, 14, 4.6, 1.0, [0.95, 0.85, 0.55], texSet && texSet.hoiAnWall);
  drawBox(0, 4.1, 0, 6.2, 1.2, 1.1, [0.55, 0.32, 0.18], texSet && texSet.gateSign);

  // 3. Nhà Thủy Tạ (Trà Quán) ở trung tâm
  var pillars = [[-3.8, 13.8], [3.8, 13.8], [-3.8, 20.2], [3.8, 20.2]];
  for (var p = 0; p < pillars.length; p++) {
    drawBox(pillars[p][0], 1.75, pillars[p][1], 0.36, 3.5, 0.36, [0.58, 0.34, 0.18], texSet && texSet.darkWood);
  }
  drawBox(0, 3.7, 17.0, 9.2, 0.45, 8.2, [0.78, 0.42, 0.30], texSet && texSet.roofTile);
  drawBox(0, 4.25, 17.0, 6.4, 0.5, 5.4, [0.72, 0.36, 0.26], texSet && texSet.roofTile);
  drawBox(0, 3.1, 13.5, 3.6, 0.7, 0.15, [0.95, 0.85, 0.55], texSet && texSet.teaSign);
  drawBox(0, 0.38, 16.6, 1.5, 0.76, 0.9, [0.62, 0.38, 0.20], texSet && texSet.darkWood);

  // 4. Hồ Sen Cá Koi
  drawBox(11.6, 0.04, 25.1, 6.4, 0.08, 7.4, [0.22, 0.62, 0.74], texSet && texSet.koiWater);
  drawBox(11.6, 0.18, 21.3, 6.8, 0.36, 0.3, [0.55, 0.52, 0.48], texSet && texSet.cobbleFloor);
  drawBox(11.6, 0.18, 28.9, 6.8, 0.36, 0.3, [0.55, 0.52, 0.48], texSet && texSet.cobbleFloor);
  drawBox(8.3, 0.18, 25.1, 0.3, 0.36, 7.4, [0.55, 0.52, 0.48], texSet && texSet.cobbleFloor);

  // 5. Ghế gỗ quanh sân
  for (var j = 0; j < st.stools.length; j++) {
    var b = st.stools[j];
    drawBox(b.x, 0.24, b.z, b.w, 0.48, b.d, [0.60, 0.36, 0.18], texSet && texSet.darkWood);
  }

  // 6. Đèn lồng Hội An
  for (var l = 0; l < st.lanterns.length; l++) {
    var ln = st.lanterns[l];
    var sway = Math.sin(st.t * 1.8 + ln.phase) * 0.08;
    drawBox(ln.x + sway, ln.y, ln.z, 0.42, 0.56, 0.42, [0.98, 0.72, 0.35], texSet && texSet.lanternSilk);
  }

  // 7. NPCs
  for (var k = 0; k < st.npcs.length; k++) {
    var n = st.npcs[k];
    drawBox(n.x, 0.55, n.z, 0.44, 1.1, 0.36, [0.85, 0.45, 0.35], null);
    drawBox(n.x, 1.25, n.z, 0.34, 0.34, 0.34, [0.96, 0.80, 0.68], null);
  }

  // 8. Chú Heo Con
  drawBox(st.pigX, st.pigY + 0.38, st.pigZ, 0.68, 0.62, 0.72, [0.98, 0.68, 0.74], null);

  if (typeof wgl.endFrame === 'function') {
    wgl.endFrame();
  }
}

function renderStadiumTpsScene(ctx, cam, st, vw, vh) {
  if (!ctx) return;
  ctx.fillStyle = '#12101C';
  ctx.fillRect(0, 0, vw, vh);
  ctx.fillStyle = '#4B443E';
  ctx.fillRect(0, vh * 0.45, vw, vh * 0.55);
  ctx.fillStyle = '#E8B838';
  ctx.fillRect(vw * 0.1, vh * 0.2, vw * 0.8, vh * 0.25);
  ctx.fillStyle = '#7D3222';
  ctx.fillRect(vw * 0.08, vh * 0.14, vw * 0.84, vh * 0.07);
  ctx.fillStyle = '#1C5B6E';
  ctx.fillRect(vw * 0.65, vh * 0.58, vw * 0.25, vh * 0.18);
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(vw * 0.5 - 10, vh * 0.68 - 10, 20, 20);
}
`;
}
