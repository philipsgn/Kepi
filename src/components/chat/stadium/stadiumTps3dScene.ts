/**
 * stadiumTps3dScene.ts — Phòng Lễ Hội Đèn Lồng & Múa Lân Phố Cổ Hội An WebGL 3D (QĐ 323).
 *
 * KHÔNG GIAN KHÉP KÍN 100% (INTERIOR-ONLY, Y = 0.0..5.2m):
 *  - Trần gỗ lim cổ kính (Y = 5.2m) + xà ngang treo dày đặc đèn lồng Hội An đa sắc.
 *  - 4 bức tường vàng Phố Cổ khép kín, TUYỆT ĐỐI KHÔNG mở ra nhà cao tầng / bầu trời ngoài trời.
 *  - Sàn đá cuội cổ phẳng tuyệt đối Y = 0.0 (X ∈ [-14.0, 14.0], Z ∈ [1.5, 26.5]), 0 cầu thang.
 *  - Trung tâm: Sân khấu thảm đỏ-vàng Múa Lân & Trống Hội rộn ràng.
 *  - 4 Gian hàng lễ hội: Quầy Trà Sen, Bàn Thư Pháp Ông Đồ, Quầy Tò He, Sạp Đèn Lồng.
 *  - Chú Heo Con TPS 3D (drawTpsPigWebgl) + 26 NPCs (drawPixelHumanWebgl) tung tăng nhiều hành động.
 */

export function buildStadiumTps3dSceneScript(): string {
  return String.raw`
var HOI_AN_BOUNDS = { minX: -13.8, maxX: 13.8, minZ: 1.6, maxZ: 26.4 };
var KOI_POND_RECT = { minX: 999, maxX: 999, minZ: 999, maxZ: 999 };
var STADIUM_NAV_GRAPH = { camBoxes: [], slabs: [] };

function getStadiumSurfaceY(x, z, curY) {
  return 0.0;
}

function getStadiumZoneAt(x, z) {
  if (Math.hypot(x, z - 14.0) <= 4.2) return 'Sân Khấu Múa Lân';
  if (x <= -8.5 && z >= 18.0) return 'Quầy Trà Sen';
  if (x >= 8.5 && z >= 18.0) return 'Ông Đồ Thư Pháp';
  if (x <= -8.5 && z <= 9.0) return 'Quầy Tò He';
  if (x >= 8.5 && z <= 9.0) return 'Sạp Đèn Lồng';
  return 'Phòng Lễ Hội Hội An';
}

function createStadiumTpsState() {
  var base = {
    pig: { x: 0, y: 0.0, z: 9.0, face: 0, vx: 0, vz: 0, waypoints: [], blink: false, seated: false },
    pigX: 0,
    pigY: 0.0,
    pigZ: 9.0,
    pigFace: 0,
    pigVx: 0,
    pigVz: 0,
    walkPath: [],
    walkIdx: 0,
    targetX: 0,
    targetZ: 9.0,
    walking: false,
    t: 0,
    camYaw: 0,
    camPitch: 0.32,
    camDist: 6.8,
    ripples: [],
    cam: { yaw: 0, pitch: -0.32, dist: 5.5, targetHeight: 0.72 }
  };

  base.stools = [
    { id: 'bench_tea_1', x: -9.8, z: 20.5, w: 1.5, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Trà Sen 1' },
    { id: 'bench_tea_2', x: -9.8, z: 22.8, w: 1.5, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Trà Sen 2' },
    { id: 'bench_watch_w', x: -4.8, z: 14.0, w: 1.6, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Xem Múa Lân Tây' },
    { id: 'bench_watch_e', x: 4.8, z: 14.0, w: 1.6, d: 0.75, faceAngle: -Math.PI / 2, label: 'Ghế Xem Múa Lân Đông' },
    { id: 'bench_watch_s1', x: -2.4, z: 9.2, w: 1.6, d: 0.75, faceAngle: 0, label: 'Ghế Cổ Vũ 1' },
    { id: 'bench_watch_s2', x: 2.4, z: 9.2, w: 1.6, d: 0.75, faceAngle: 0, label: 'Ghế Cổ Vũ 2' }
  ];

  // 26 NPCs tung tăng với nhiều hành động lễ hội (QĐ 323)
  var npcs = [
    // Đội Múa Lân & Trống Hội trung tâm
    { id: 'lion_head', x: -0.6, z: 14.2, baseX: -0.6, baseZ: 14.2, role: 'lion_dance', shirt: '#DC2626', pants: '#FACC15', hair: '#F59E0B', phase: 0.0, patrolR: 1.2 },
    { id: 'lion_tail', x: 0.5, z: 14.8, baseX: 0.5, baseZ: 14.8, role: 'lion_dance', shirt: '#EA580C', pants: '#FACC15', hair: '#1C1917', phase: 0.6, patrolR: 1.1 },
    { id: 'drummer_1', x: 2.1, z: 15.6, baseX: 2.1, baseZ: 15.6, role: 'drummer', shirt: '#B91C1C', pants: '#1E293B', hair: '#1C1917', phase: 0.2, patrolR: 0.15 },
    // Chủ 4 gian hàng
    { id: 'vendor_tea', x: -12.0, z: 21.6, baseX: -12.0, baseZ: 21.6, role: 'vendor', shirt: '#0F766E', pants: '#1E293B', hair: '#292524', phase: 0.5, patrolR: 0.3 },
    { id: 'vendor_callig', x: 11.8, z: 21.6, baseX: 11.8, baseZ: 21.6, role: 'vendor', shirt: '#78350F', pants: '#1C1917', hair: '#E5E7EB', phase: 1.1, patrolR: 0.2 },
    { id: 'vendor_tohe', x: -12.0, z: 6.4, baseX: -12.0, baseZ: 6.4, role: 'vendor', shirt: '#DB2777', pants: '#334155', hair: '#1C1917', phase: 1.9, patrolR: 0.3 },
    { id: 'vendor_lantern', x: 11.8, z: 6.4, baseX: 11.8, baseZ: 6.4, role: 'vendor', shirt: '#D97706', pants: '#1E293B', hair: '#292524', phase: 2.5, patrolR: 0.3 }
  ];

  // 8 Khán giả đứng vây quanh sân khấu múa lân vỗ tay cổ vũ
  var clapAngles = [0.3, 1.0, 1.7, 2.4, 3.1, 3.8, 4.5, 5.2];
  var shirtCols = ['#E11D48', '#2563EB', '#16A34A', '#F59E0B', '#9333EA', '#0891B2', '#EA580C', '#EC4899'];
  for (var ci = 0; ci < clapAngles.length; ci++) {
    var ang = clapAngles[ci];
    var cx = Math.cos(ang) * 3.8;
    var cz = 14.0 + Math.sin(ang) * 3.8;
    npcs.push({
      id: 'clap_' + ci,
      x: cx, z: cz, baseX: cx, baseZ: cz,
      role: 'clap',
      shirt: shirtCols[ci % shirtCols.length],
      pants: '#1E293B',
      hair: '#1C1917',
      phase: ci * 0.7,
      patrolR: 0.25,
      face: Math.atan2(-cx, 14.0 - cz)
    });
  }

  // 11 Du khách tung tăng đi dạo khắp phòng lễ hội
  var strollSpots = [
    [-6.5, 8.0], [6.5, 8.0], [-7.5, 16.5], [7.5, 16.5], [-3.0, 22.0], [3.0, 22.0],
    [-9.5, 12.0], [9.5, 12.0], [0.0, 24.0], [-5.5, 5.5], [5.5, 5.5]
  ];
  for (var si = 0; si < strollSpots.length; si++) {
    var sp = strollSpots[si];
    npcs.push({
      id: 'stroll_' + si,
      x: sp[0], z: sp[1], baseX: sp[0], baseZ: sp[1],
      role: 'stroll',
      shirt: shirtCols[(si + 3) % shirtCols.length],
      pants: si % 2 === 0 ? '#334155' : '#1E293B',
      hair: si % 3 === 0 ? '#451A03' : '#1C1917',
      phase: si * 1.15,
      patrolR: 2.2
    });
  }
  base.npcs = npcs;

  // Dàn đèn lồng Hội An treo dày đặc dưới trần gỗ (Y = 3.9m..4.5m)
  var lanternCols = ['#EF4444', '#F59E0B', '#EC4899', '#38BDF8', '#22C55E', '#FBBF24'];
  var lanterns = [];
  for (var lz = 4.0; lz <= 24.0; lz += 4.0) {
    for (var lx = -10.0; lx <= 10.0; lx += 4.0) {
      lanterns.push({
        x: lx,
        y: 4.15 + ((lx + lz) % 3) * 0.12,
        z: lz,
        col: lanternCols[Math.abs((lx + lz) | 0) % lanternCols.length],
        phase: (lx * 0.3 + lz * 0.5)
      });
    }
  }
  base.lanterns = lanterns;
  base.sittingBenchId = null;
  base.sittingTimer = 0;
  base.lastStepDiag = { velX: 0, velZ: 0, penetration: 0, normalX: 0, normalZ: 0, substeps: 1 };
  return base;
}

function getStadiumPhysicsData(st) {
  var colliders = [];
  // 4 gian hàng sát vách
  colliders.push({ minX: -13.6, maxX: -10.8, minZ: 19.5, maxZ: 23.8 }); // Quầy Trà Sen
  colliders.push({ minX: 10.6, maxX: 13.6, minZ: 19.5, maxZ: 23.8 });  // Ông Đồ Thư Pháp
  colliders.push({ minX: -13.6, maxX: -10.8, minZ: 4.5, maxZ: 8.5 });  // Quầy Tò He
  colliders.push({ minX: 10.6, maxX: 13.6, minZ: 4.5, maxZ: 8.5 });   // Sạp Đèn Lồng
  // Trống hội
  colliders.push({ minX: 1.6, maxX: 2.6, minZ: 15.1, maxZ: 16.1 });
  // Ghế gỗ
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
  if (st.pig) st.pig.seated = false;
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

  // Cập nhật 26 NPCs tung tăng theo từng vai trò
  for (var i = 0; i < st.npcs.length; i++) {
    var n = st.npcs[i];
    if (n.role === 'lion_dance') {
      n.x = n.baseX + Math.sin(st.t * 2.4 + n.phase) * n.patrolR;
      n.z = n.baseZ + Math.cos(st.t * 1.9 + n.phase) * (n.patrolR * 0.7);
      n.face = Math.atan2(Math.cos(st.t * 2.4 + n.phase), -Math.sin(st.t * 1.9 + n.phase));
    } else if (n.role === 'stroll') {
      var prevX = n.x, prevZ = n.z;
      n.x = n.baseX + Math.sin(st.t * 0.85 + n.phase) * n.patrolR;
      n.z = n.baseZ + Math.cos(st.t * 0.65 + n.phase) * (n.patrolR * 0.75);
      n.face = Math.atan2(n.x - prevX, n.z - prevZ);
    } else if (n.role === 'clap') {
      n.x = n.baseX + Math.sin(st.t * 3.2 + n.phase) * 0.08;
    }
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
    if (st.sittingBenchId && st.pig) st.pig.seated = true;
  }

  st.pigY = 0.0;
  if (st.pig) {
    st.pig.x = st.pigX;
    st.pig.y = 0.0;
    st.pig.z = st.pigZ;
    st.pig.face = st.pigFace;
    st.pig.yaw = st.pigFace;
    st.pig.vx = vx;
    st.pig.vz = vz;
    st.pig.walking = st.walking;
    st.pig.blink = (Math.floor(st.t * 0.9) % 7 === 0) && (st.t % 1 < 0.14);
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

var HOI_AN_CAM_NAV = {
  outerBounds: { minX: -14.0, maxX: 14.0, minZ: 1.0, maxZ: 27.0, minY: 0.45, maxY: 4.9 },
  wallMargin: 0.45,
  camBoxes: [],
  slabs: []
};

function computeStadiumWebglCamera(st, camOpt) {
  if (typeof computeWebglTpsCamera === 'function' && st && st.pig) {
    var targetCam = camOpt || st.cam || { yaw: st.camYaw || 0, pitch: -0.32, dist: st.camDist || 5.5, targetHeight: 0.72 };
    computeWebglTpsCamera(targetCam, st.pig, HOI_AN_CAM_NAV, st._lastDt || 0.016);
    if (!targetCam.F) {
      var fx = (targetCam.lookX || 0) - targetCam.pos.x;
      var fy = (targetCam.lookY || 0.72) - targetCam.pos.y;
      var fz = (targetCam.lookZ || 0) - targetCam.pos.z;
      var fl = Math.hypot(fx, fy, fz) || 1;
      var Fx = fx / fl, Fy = fy / fl, Fz = fz / fl;
      var rx0 = -Fz, rz0 = Fx, rl = Math.hypot(rx0, rz0) || 1;
      var Rx = rx0 / rl, Rz = rz0 / rl;
      targetCam.F = { x: Fx, y: Fy, z: Fz };
      targetCam.R = { x: Rx, y: 0, z: Rz };
      targetCam.U = { x: -Fy * Rz, y: Fx * Rz - Fz * Rx, z: Fy * Rx };
    }
    return targetCam;
  }
  var lookX = st.pigX;
  var lookY = st.pigY + 0.85;
  var lookZ = st.pigZ;
  var dist = st.camDist || 6.8;
  var pitch = Math.max(0.14, Math.min(0.95, st.camPitch || 0.32));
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
  var Ux = -Fy * Rz, Uy = Fx * Rz - Fz * Rx, Uz = Fy * Rx;
  return {
    pos: { x: posX, y: posY, z: posZ },
    look: { x: lookX, y: lookY, z: lookZ },
    lookX: lookX, lookY: lookY, lookZ: lookZ,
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
        if (wy >= 0 && wy <= 5.2 && wz >= HOI_AN_BOUNDS.minZ && wz <= HOI_AN_BOUNDS.maxZ) {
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
  gl.clearColor(0.11, 0.07, 0.05, 1.0); // Nền nội thất ấm áp
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);

  if (cam && !cam.fovy) cam.fovy = vw < vh ? 1.25 : 0.95;
  var rawPos = cam && cam.pos;
  var camPos = Array.isArray(rawPos)
    ? { x: rawPos[0], y: rawPos[1], z: rawPos[2] }
    : (rawPos && rawPos.x !== undefined ? rawPos : { x: (cam && cam.x) || 0, y: (cam && cam.y) || 3, z: (cam && cam.z) || 0 });
  var lookPt = (cam && (cam.look || cam.target)) || { x: st.pigX, y: st.pigY + 0.85, z: st.pigZ };
  if (cam) {
    camPos.x = Math.max(-13.4, Math.min(13.4, camPos.x));
    camPos.y = Math.max(0.8, Math.min(4.8, camPos.y));
    camPos.z = Math.max(1.4, Math.min(26.0, camPos.z));
    cam.pos = camPos;
    cam.lookX = cam.lookX !== undefined ? cam.lookX : lookPt.x;
    cam.lookY = cam.lookY !== undefined ? cam.lookY : lookPt.y;
    cam.lookZ = cam.lookZ !== undefined ? cam.lookZ : lookPt.z;
    cam.fov = cam.fov || 58;
    cam.fovy = vw < vh ? 1.25 : 0.95;
  }

  if (typeof wgl.beginFrame === 'function') {
    wgl.beginFrame(vw, vh, cam, {
      clearColor: [0.24, 0.14, 0.08, 1.0],
      hemiLow: [0.68, 0.52, 0.38],
      hemiHigh: [1.0, 0.92, 0.78],
      sunDir: [0.25, 0.88, 0.35],
      sunCol: [1.05, 0.95, 0.80],
      wrapBias: 0.55,
      fogCol: [0.28, 0.18, 0.10],
      fogParams: [26, 56, 0.008],
      lights: [
        { pos: [0, 4.2, 14.0], col: [1.3, 0.95, 0.55] },
        { pos: [-9.0, 3.8, 20.0], col: [1.1, 0.75, 0.42] },
        { pos: [9.0, 3.8, 20.0], col: [1.1, 0.75, 0.42] },
        { pos: [0, 3.8, 6.0], col: [1.05, 0.80, 0.50] }
      ]
    });
  }

  function dm(mesh, tex, x, y, z, rx, ry, rz, sx, sy, sz, tint, emissive) {
    if (typeof wgl.drawMesh === 'function') {
      wgl.drawMesh(mesh, tex || 'cobbleFloor', x, y, z, rx || 0, ry || 0, rz || 0, sx, sy, sz, {
        tint: tint || [1, 1, 1, 1],
        emissive: emissive || 0
      });
    }
  }
  function hexToRgb(hex) {
    if (!hex || hex[0] !== '#') return [1, 0.8, 0.4, 1];
    var v = parseInt(hex.slice(1), 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255, 1];
  }

  // 1. Nền sàn đá cuội cổ & Thảm lễ hội đỏ-vàng viền vàng ở trung tâm (Y = 0)
  dm('box', 'cobbleFloor', 0, -0.25, 14.0, 0, 0, 0, 30, 0.5, 28, [0.95, 0.90, 0.85, 1]);
  dm('box', 'festivalCarpet', 0, 0.02, 14.0, 0, 0, 0, 7.6, 0.04, 7.6, [1, 0.95, 0.9, 1]);

  // 2. Trần gỗ lim khép kín 100% (Y = 5.2m) + Xà ngang gỗ + Cột gỗ tròn ở 4 góc sân khấu
  dm('box', 'woodCeiling', 0, 5.35, 14.0, 0, 0, 0, 30, 0.3, 28, [0.92, 0.78, 0.62, 1]);
  for (var bz = 4.0; bz <= 24.0; bz += 4.0) {
    dm('box', 'darkWood', 0, 5.05, bz, 0, 0, 0, 29, 0.28, 0.32, [0.88, 0.72, 0.56, 1]);
  }
  var pillars = [[-5.6, 8.6], [5.6, 8.6], [-5.6, 19.4], [5.6, 19.4]];
  for (var pi = 0; pi < pillars.length; pi++) {
    dm('cyl', 'darkWood', pillars[pi][0], 2.6, pillars[pi][1], 0, 0, 0, 0.36, 5.2, 0.36, [0.9, 0.76, 0.6, 1]);
    dm('cyl', 'cobbleFloor', pillars[pi][0], 0.14, pillars[pi][1], 0, 0, 0, 0.58, 0.28, 0.58, [0.85, 0.82, 0.78, 1]);
  }

  // 3. 4 Bức tường vàng Phố Cổ khép kín + Câu đối đỏ & Biển hội
  dm('box', 'hoiAnWall', 0, 2.6, 27.5, 0, 0, 0, 30, 5.2, 1.0, [1, 0.96, 0.84, 1]);
  dm('box', 'hoiAnWall', 0, 2.6, 0.5, 0, 0, 0, 30, 5.2, 1.0, [1, 0.96, 0.84, 1]);
  dm('box', 'hoiAnWall', -14.5, 2.6, 14.0, 0, 0, 0, 1.0, 5.2, 28, [1, 0.96, 0.84, 1]);
  dm('box', 'hoiAnWall', 14.5, 2.6, 14.0, 0, 0, 0, 1.0, 5.2, 28, [1, 0.96, 0.84, 1]);
  dm('box', 'gateSign', 0, 4.05, 26.85, 0, 0, 0, 7.8, 1.15, 0.18, [1, 1, 1, 1]);
  // Câu đối đỏ vàng 2 bên bảng hội
  dm('box', 'festivalCarpet', -4.8, 2.7, 26.85, 0, 0, 0, 0.65, 2.8, 0.12, [1, 0.9, 0.85, 1]);
  dm('box', 'festivalCarpet', 4.8, 2.7, 26.85, 0, 0, 0, 0.65, 2.8, 0.12, [1, 0.9, 0.85, 1]);

  // 4. Cây Mai Vàng & Cây Đào Hồng 3D trong chậu gốm ở 4 góc phòng
  var trees = [
    { x: -12.6, z: 25.4, col: [1.0, 0.85, 0.18, 1] },
    { x: 12.6, z: 25.4, col: [1.0, 0.45, 0.65, 1] },
    { x: -12.6, z: 2.6, col: [1.0, 0.45, 0.65, 1] },
    { x: 12.6, z: 2.6, col: [1.0, 0.85, 0.18, 1] }
  ];
  for (var ti = 0; ti < trees.length; ti++) {
    var tr = trees[ti];
    dm('cyl', 'darkWood', tr.x, 0.35, tr.z, 0, 0, 0, 0.95, 0.7, 0.95, [0.85, 0.48, 0.28, 1]);
    dm('cyl', 'darkWood', tr.x, 1.5, tr.z, 0, 0, 0, 0.24, 2.2, 0.24, [0.65, 0.42, 0.24, 1]);
    dm('sphere', 'lanternSilk', tr.x, 2.85, tr.z, 0, 0, 0, 1.6, 1.35, 1.6, tr.col, 0.18);
    dm('sphere', 'lanternSilk', tr.x + 0.55, 2.5, tr.z - 0.3, 0, 0, 0, 1.0, 0.9, 1.0, tr.col, 0.18);
    dm('sphere', 'lanternSilk', tr.x - 0.5, 2.55, tr.z + 0.35, 0, 0, 0, 1.0, 0.9, 1.0, tr.col, 0.18);
  }

  // 5. 4 Gian hàng văn hóa Hội An có cột tròn, mái ngói dốc & đồ vật 3D chi tiết
  var stalls = [
    { x: -12.2, z: 21.6, sign: 'teaSign', rot: Math.PI / 2 },
    { x: 12.2, z: 21.6, sign: 'calligraphySign', rot: -Math.PI / 2 },
    { x: -12.2, z: 6.5, sign: 'toHeSign', rot: Math.PI / 2 },
    { x: 12.2, z: 6.5, sign: 'gateSign', rot: -Math.PI / 2 }
  ];
  for (var si = 0; si < stalls.length; si++) {
    var sl = stalls[si];
    dm('box', 'darkWood', sl.x, 0.52, sl.z, 0, 0, 0, 2.2, 1.04, 3.8, [0.95, 0.85, 0.72, 1]);
    dm('cyl', 'darkWood', sl.x - 0.9, 1.75, sl.z - 1.7, 0, 0, 0, 0.18, 3.5, 0.18, [0.9, 0.8, 0.7, 1]);
    dm('cyl', 'darkWood', sl.x - 0.9, 1.75, sl.z + 1.7, 0, 0, 0, 0.18, 3.5, 0.18, [0.9, 0.8, 0.7, 1]);
    dm('cyl', 'darkWood', sl.x + 0.9, 1.75, sl.z - 1.7, 0, 0, 0, 0.18, 3.5, 0.18, [0.9, 0.8, 0.7, 1]);
    dm('cyl', 'darkWood', sl.x + 0.9, 1.75, sl.z + 1.7, 0, 0, 0, 0.18, 3.5, 0.18, [0.9, 0.8, 0.7, 1]);
    dm('box', 'festivalCarpet', sl.x, 3.55, sl.z, 0, 0, 0, 2.8, 0.32, 4.3, [0.85, 0.38, 0.26, 1]);
    dm('box', sl.sign, sl.x + (sl.x < 0 ? 1.15 : -1.15), 2.85, sl.z, 0, sl.rot, 0, 3.0, 0.65, 0.12, [1, 1, 1, 1]);
  }
  // Ấm trà & chén gốm trên quầy Trà Sen; mâm tò he sắc màu trên quầy Tò He
  dm('cyl', 'cobbleFloor', -12.0, 1.18, 21.2, 0, 0, 0, 0.34, 0.28, 0.34, [0.85, 0.62, 0.35, 1]);
  dm('cyl', 'cobbleFloor', -11.7, 1.10, 21.8, 0, 0, 0, 0.14, 0.12, 0.14, [0.95, 0.92, 0.86, 1]);
  dm('sphere', 'lanternSilk', -11.8, 1.18, 6.2, 0, 0, 0, 0.22, 0.26, 0.22, [0.95, 0.25, 0.35, 1], 0.2);
  dm('sphere', 'lanternSilk', -11.8, 1.18, 6.7, 0, 0, 0, 0.22, 0.26, 0.22, [0.25, 0.85, 0.45, 1], 0.2);
  dm('sphere', 'lanternSilk', -11.8, 1.18, 7.2, 0, 0, 0, 0.22, 0.26, 0.22, [0.98, 0.82, 0.22, 1], 0.2);

  // 6. Đầu Lân Sư Rồng 3D uốn lượn nhảy múa + Trống Hội trụ tròn ở trung tâm
  var lHead = st.npcs[0], lTail = st.npcs[1];
  if (lHead && lTail) {
    var lJump = Math.abs(Math.sin(st.t * 5.2)) * 0.32;
    dm('sphere', 'festivalCarpet', lHead.x, 1.35 + lJump, lHead.z, 0, 0, 0, 0.82, 0.74, 0.88, [0.98, 0.24, 0.20, 1], 0.25);
    dm('cone', 'lanternSilk', lHead.x, 1.82 + lJump, lHead.z, 0, 0, 0, 0.22, 0.36, 0.22, [1.0, 0.85, 0.20, 1], 0.35);
    dm('sphere', 'lanternSilk', lHead.x - 0.22, 1.48 + lJump, lHead.z - 0.32, 0, 0, 0, 0.18, 0.18, 0.18, [1, 1, 1, 1], 0.4);
    dm('sphere', 'lanternSilk', lHead.x + 0.22, 1.48 + lJump, lHead.z - 0.32, 0, 0, 0, 0.18, 0.18, 0.18, [1, 1, 1, 1], 0.4);
    // Thân Lân 3 đốt nối giữa đầu & đuôi
    for (var seg = 1; seg <= 3; seg++) {
      var f = seg / 4;
      var sx = lHead.x + (lTail.x - lHead.x) * f;
      var sz = lHead.z + (lTail.z - lHead.z) * f;
      var sy = 1.08 + Math.sin(st.t * 6.0 + seg) * 0.14;
      dm('sphere', 'festivalCarpet', sx, sy, sz, 0, 0, 0, 0.68, 0.56, 0.68, seg % 2 === 0 ? [0.98, 0.78, 0.18, 1] : [0.92, 0.22, 0.18, 1], 0.2);
    }
  }
  // Trống hội trụ tròn nằm trên giá gỗ
  dm('cyl', 'drumTex', 2.1, 0.62, 15.6, Math.PI / 2, 0, 0, 0.78, 0.85, 0.78, [1, 0.92, 0.82, 1]);
  dm('box', 'darkWood', 2.1, 0.25, 15.6, 0, 0, 0, 0.72, 0.5, 0.5, [0.85, 0.68, 0.52, 1]);

  // 7. Ghế gỗ 4 chân có tựa lưng
  for (var j = 0; j < st.stools.length; j++) {
    var b = st.stools[j];
    dm('box', 'darkWood', b.x, 0.44, b.z, 0, b.faceAngle || 0, 0, b.w, 0.10, b.d, [0.92, 0.78, 0.62, 1]);
    dm('cyl', 'darkWood', b.x - b.w * 0.38, 0.22, b.z - b.d * 0.32, 0, 0, 0, 0.10, 0.44, 0.10, [0.85, 0.70, 0.55, 1]);
    dm('cyl', 'darkWood', b.x + b.w * 0.38, 0.22, b.z - b.d * 0.32, 0, 0, 0, 0.10, 0.44, 0.10, [0.85, 0.70, 0.55, 1]);
    dm('cyl', 'darkWood', b.x - b.w * 0.38, 0.22, b.z + b.d * 0.32, 0, 0, 0, 0.10, 0.44, 0.10, [0.85, 0.70, 0.55, 1]);
    dm('cyl', 'darkWood', b.x + b.w * 0.38, 0.22, b.z + b.d * 0.32, 0, 0, 0, 0.10, 0.44, 0.10, [0.85, 0.70, 0.55, 1]);
  }

  // 8. Dàn đèn lồng Hội An 3D phát sáng (sphere + nắp gỗ cyl + tua rua cone)
  for (var l = 0; l < st.lanterns.length; l++) {
    var ln = st.lanterns[l];
    var sway = Math.sin(st.t * 1.9 + ln.phase) * 0.08;
    var lCol = hexToRgb(ln.col);
    dm('cyl', 'darkWood', ln.x + sway * 0.4, ln.y + 0.55, ln.z, 0, 0, 0, 0.04, 0.65, 0.04, [0.4, 0.3, 0.2, 1]);
    dm('sphere', 'lanternSilk', ln.x + sway, ln.y, ln.z, 0, 0, 0, 0.56, 0.64, 0.56, lCol, 0.88);
    dm('cyl', 'darkWood', ln.x + sway, ln.y + 0.31, ln.z, 0, 0, 0, 0.22, 0.07, 0.22, [0.45, 0.25, 0.12, 1]);
    dm('cyl', 'darkWood', ln.x + sway, ln.y - 0.31, ln.z, 0, 0, 0, 0.22, 0.07, 0.22, [0.45, 0.25, 0.12, 1]);
    dm('cone', 'festivalCarpet', ln.x + sway * 1.2, ln.y - 0.48, ln.z, Math.PI, 0, 0, 0.14, 0.28, 0.14, [0.98, 0.25, 0.20, 1], 0.3);
  }

  // 9. 26 NPCs thật 1:1 dùng drawHumanBillboardWebgl
  for (var k = 0; k < st.npcs.length; k++) {
    var n = st.npcs[k];
    var bounceY = n.role === 'lion_dance' ? Math.abs(Math.sin(st.t * 5.0 + n.phase)) * 0.22 : (n.role === 'clap' ? Math.abs(Math.sin(st.t * 4.2 + n.phase)) * 0.06 : 0);
    if (typeof drawHumanBillboardWebgl === 'function') {
      drawHumanBillboardWebgl(wgl, cam, {
        x: n.x,
        y: bounceY,
        z: n.z,
        yaw: n.face || 0,
        shirtCol: n.shirt,
        pantsCol: n.pants,
        hairCol: n.hair,
        moving: n.role === 'stroll' || n.role === 'lion_dance',
        phase: n.phase || 0
      }, st.t);
    } else {
      dm('cyl', 'cobbleFloor', n.x, 0.55 + bounceY, n.z, 0, 0, 0, 0.4, 1.1, 0.4, hexToRgb(n.shirt));
    }
  }

  // 10. Chú Heo Con TPS 3D thật 1:1 dùng drawPigBillboardWebgl
  if (typeof drawPigBillboardWebgl === 'function' && st.pig) {
    drawPigBillboardWebgl(wgl, cam, st.pig, st.t, false);
  } else {
    dm('sphere', 'lanternSilk', st.pigX, st.pigY + 0.38, st.pigZ, 0, 0, 0, 0.68, 0.62, 0.72, [0.98, 0.68, 0.74, 1]);
  }

  if (typeof wgl.endFrame === 'function') {
    wgl.endFrame();
  }
}

function renderStadiumTpsScene(ctx, cam, st, vw, vh) {
  if (!ctx) return;
  ctx.fillStyle = '#1C120D';
  ctx.fillRect(0, 0, vw, vh);
  ctx.fillStyle = '#4B443E';
  ctx.fillRect(0, vh * 0.45, vw, vh * 0.55);
  ctx.fillStyle = '#E8B838';
  ctx.fillRect(vw * 0.1, vh * 0.2, vw * 0.8, vh * 0.25);
  ctx.fillStyle = '#4A2B16';
  ctx.fillRect(0, 0, vw, vh * 0.16);
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(vw * 0.3, vh * 0.55, vw * 0.4, vh * 0.2);
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(vw * 0.5 - 10, vh * 0.68 - 10, 20, 20);
}
`;
}
