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
      clearColor: [0.13, 0.08, 0.05, 1.0],
      hemiLow: [0.42, 0.28, 0.18],
      hemiHigh: [0.98, 0.84, 0.62],
      sunDir: [0.25, 0.88, 0.35],
      sunCol: [1.0, 0.88, 0.65],
      wrapBias: 0.45,
      fogCol: [0.16, 0.10, 0.07],
      fogParams: [22, 48, 0.015]
    });
  }

  var texSet = st._texSet || null;
  function drawBox(x, y, z, w, h, d, col, tex) {
    if (typeof wgl.drawMesh === 'function') {
      wgl.drawMesh('box', tex || 'cobbleFloor', x, y, z, 0, 0, 0, w, h, d, { tint: col });
    }
  }

  // 1. Nền sàn đá cuội cổ & Thảm lễ hội đỏ-vàng ở trung tâm (Y = 0)
  drawBox(0, -0.25, 14.0, 30, 0.5, 28, [0.85, 0.82, 0.78], 'cobbleFloor');
  drawBox(0, 0.02, 14.0, 7.2, 0.04, 7.2, [0.95, 0.85, 0.80], 'festivalCarpet');

  // 2. Trần gỗ lim khép kín 100% (Y = 5.2m) + Xà ngang gỗ
  drawBox(0, 5.35, 14.0, 30, 0.3, 28, [0.55, 0.34, 0.18], 'woodCeiling');
  for (var bz = 4.0; bz <= 24.0; bz += 4.0) {
    drawBox(0, 5.05, bz, 29, 0.32, 0.36, [0.48, 0.28, 0.14], 'darkWood');
  }

  // 3. 4 Bức tường vàng Phố Cổ khép kín 100% (không mở ra ngoài trời / nhà cao tầng)
  drawBox(0, 2.6, 27.5, 30, 5.2, 1.0, [0.95, 0.85, 0.55], 'hoiAnWall');
  drawBox(0, 2.6, 0.5, 30, 5.2, 1.0, [0.95, 0.85, 0.55], 'hoiAnWall');
  drawBox(-14.5, 2.6, 14.0, 1.0, 5.2, 28, [0.95, 0.85, 0.55], 'hoiAnWall');
  drawBox(14.5, 2.6, 14.0, 1.0, 5.2, 28, [0.95, 0.85, 0.55], 'hoiAnWall');
  drawBox(0, 4.1, 26.8, 7.5, 1.1, 0.2, [0.65, 0.38, 0.20], 'gateSign');

  // 4. 4 Gian hàng lễ hội quanh phòng
  drawBox(-12.2, 0.55, 21.6, 2.4, 1.1, 4.0, [0.60, 0.36, 0.18], 'darkWood');
  drawBox(-12.2, 2.8, 21.6, 2.2, 0.7, 3.4, [0.95, 0.85, 0.55], 'teaSign');
  drawBox(12.2, 0.55, 21.6, 2.4, 1.1, 4.0, [0.60, 0.36, 0.18], 'darkWood');
  drawBox(12.2, 2.8, 21.6, 2.2, 0.7, 3.4, [0.95, 0.85, 0.55], 'calligraphySign');
  drawBox(-12.2, 0.55, 6.5, 2.4, 1.1, 3.6, [0.60, 0.36, 0.18], 'darkWood');
  drawBox(-12.2, 2.8, 6.5, 2.2, 0.7, 3.2, [0.95, 0.85, 0.55], 'toHeSign');
  drawBox(12.2, 0.55, 6.5, 2.4, 1.1, 3.6, [0.60, 0.36, 0.18], 'darkWood');

  // 5. Trống hội múa lân ở trung tâm
  drawBox(2.1, 0.45, 15.6, 0.9, 0.9, 0.9, [0.95, 0.82, 0.70], 'drumTex');

  // 6. Ghế gỗ ngồi nghỉ
  for (var j = 0; j < st.stools.length; j++) {
    var b = st.stools[j];
    drawBox(b.x, 0.24, b.z, b.w, 0.48, b.d, [0.60, 0.36, 0.18], 'darkWood');
  }

  // 7. Dàn đèn lồng Hội An treo kín dưới trần gỗ đung đưa nhẹ
  for (var l = 0; l < st.lanterns.length; l++) {
    var ln = st.lanterns[l];
    var sway = Math.sin(st.t * 1.9 + ln.phase) * 0.08;
    drawBox(ln.x + sway, ln.y, ln.z, 0.42, 0.58, 0.42, [0.98, 0.74, 0.36], 'lanternSilk');
  }

  // 8. 26 NPCs tung tăng (dùng drawPixelHumanWebgl chuẩn TPS 3D)
  for (var k = 0; k < st.npcs.length; k++) {
    var n = st.npcs[k];
    var bounceY = n.role === 'lion_dance' ? Math.abs(Math.sin(st.t * 5.0 + n.phase)) * 0.25 : (n.role === 'clap' ? Math.abs(Math.sin(st.t * 4.2 + n.phase)) * 0.06 : 0);
    if (typeof drawPixelHumanWebgl === 'function') {
      drawPixelHumanWebgl(wgl, {
        x: n.x,
        y: bounceY,
        z: n.z,
        face: n.face || 0,
        shirt: n.shirt,
        pants: n.pants,
        hair: n.hair,
        walking: n.role === 'stroll' || n.role === 'lion_dance',
        t: st.t + n.phase
      });
    } else {
      drawBox(n.x, 0.55 + bounceY, n.z, 0.44, 1.1, 0.36, [0.85, 0.45, 0.35], null);
    }
  }

  // 9. Chú Heo Con TPS 3D (drawTpsPigWebgl)
  if (typeof drawTpsPigWebgl === 'function' && st.pig) {
    drawTpsPigWebgl(wgl, st.pig, st.t);
  } else {
    drawBox(st.pigX, st.pigY + 0.38, st.pigZ, 0.68, 0.62, 0.72, [0.98, 0.68, 0.74], null);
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
