/**
 * stadiumTps3dScene.ts — Chiếu Hội Ca Múa Nhảy Dân Ca Bắc Bộ WebGL 3D (QĐ 327).
 *
 * KHÔNG GIAN KHÉP KÍN 100% (INTERIOR-ONLY, Y = 0.0..5.2m):
 *  - Trần gỗ lim cổ kính (Y = 5.2m) + xà ngang treo đèn lồng ấm áp.
 *  - Sân khấu chiếu hoa trung tâm với nhiều nhạc cụ dân tộc 3D: Đàn Nguyệt, Đàn Nhị, Đàn Tranh, Trống Cái, Trống Đế, Thanh La, Sáo Trúc.
 *  - 4 Nghệ sĩ ưu tú ca múa nhảy + 4 Nhạc công + 16 Khán giả ngồi vòng tròn ăn uống thưởng thức + 4 Du khách đi dạo + Chú Heo Con TPS 3D.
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
  if (Math.hypot(x, z - 14.0) <= 4.0) return 'Sân Khấu Dân Ca';
  if (Math.hypot(x, z - 14.0) <= 7.2) return 'Vòng Tròn Thưởng Trà';
  if (x <= -8.5 && z >= 18.0) return 'Quầy Trà Sen';
  if (x >= 8.5 && z >= 18.0) return 'Gian Nhạc Cụ';
  return 'Đêm Hội Dân Ca';
}

function createStadiumTpsState() {
  var base = {
    pig: { x: 0, y: 0.0, z: 6.2, face: 0, yaw: 0, vx: 0, vz: 0, waypoints: [], blink: false, seated: false, walking: false },
    pigX: 0,
    pigY: 0.0,
    pigZ: 6.2,
    pigFace: 0,
    pigVx: 0,
    pigVz: 0,
    walkPath: [],
    walkIdx: 0,
    targetX: 0,
    targetZ: 6.2,
    walking: false,
    t: 0,
    camYaw: 0,
    camPitch: 0.32,
    camDist: 5.5,
    ripples: [],
    cam: { yaw: 0, pitch: -0.32, dist: 5.5, targetHeight: 0.72 }
  };

  base.stools = [
    { id: 'bench_tea_1', x: -9.8, z: 20.5, w: 1.5, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Trà Sen 1' },
    { id: 'bench_tea_2', x: -9.8, z: 22.8, w: 1.5, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Trà Sen 2' },
    { id: 'bench_watch_w', x: -7.4, z: 14.0, w: 1.5, d: 0.75, faceAngle: Math.PI / 2, label: 'Ghế Thưởng Nhạc Tây' },
    { id: 'bench_watch_e', x: 7.4, z: 14.0, w: 1.5, d: 0.75, faceAngle: -Math.PI / 2, label: 'Ghế Thưởng Nhạc Đông' },
    { id: 'bench_watch_s1', x: -2.6, z: 7.2, w: 1.5, d: 0.75, faceAngle: 0, label: 'Ghế Chiếu Hội 1' },
    { id: 'bench_watch_s2', x: 2.6, z: 7.2, w: 1.5, d: 0.75, faceAngle: 0, label: 'Ghế Chiếu Hội 2' }
  ];

  // 70 NPCs Lễ Hội Văn Hóa 54 Dân Tộc: Nghệ sĩ ca múa + Nhạc công + Khán giả vòng tròn + Nghệ nhân 6 gian hàng + 40 Khách người lớn & trẻ em đa dân tộc
  var ethnicRoles = ['vn_aodai', 'vn_tuthan', 'vn_baba', 'vn_hmong', 'vn_taynguyen', 'vn_cham'];
  var ethnicColors = ['#E11D48', '#F59E0B', '#16A34A', '#2563EB', '#EC4899', '#9333EA', '#0891B2', '#EA580C'];
  var npcs = [
    // 4 Nghệ sĩ ưu tú ca múa nhảy trên sân khấu chiếu hoa (Áo Tứ Thân & Áo Dài + Quạt xếp)
    { id: 'perf_1', x: -1.1, z: 13.6, baseX: -1.1, baseZ: 13.6, role: 'performer', outfit: 'vn_tuthan', carryProp: 'fan', shirt: '#DC2626', pants: '#1C1917', hair: '#1C1917', phase: 0.0, patrolR: 0.85 },
    { id: 'perf_2', x: 1.1, z: 13.6, baseX: 1.1, baseZ: 13.6, role: 'performer', outfit: 'vn_aodai', carryProp: 'fan', shirt: '#F59E0B', pants: '#F8FAFC', hair: '#1C1917', phase: 1.5, patrolR: 0.85 },
    { id: 'perf_3', x: -0.9, z: 15.0, baseX: -0.9, baseZ: 15.0, role: 'performer', outfit: 'vn_tuthan', carryProp: 'fan', shirt: '#EC4899', pants: '#1C1917', hair: '#1C1917', phase: 3.1, patrolR: 0.75 },
    { id: 'perf_4', x: 0.9, z: 15.0, baseX: 0.9, baseZ: 15.0, role: 'performer', outfit: 'vn_aodai', carryProp: 'fan', shirt: '#10B981', pants: '#F8FAFC', hair: '#1C1917', phase: 4.5, patrolR: 0.75 },
    // 4 Nhạc công chơi Đàn Nguyệt, Đàn Nhị, Đàn Tranh, Trống Cái (Áo dài gấm nghệ nhân)
    { id: 'mus_1', x: -2.8, z: 15.6, baseX: -2.8, baseZ: 15.6, role: 'musician', outfit: 'vn_artisan', shirt: '#7C2D12', pants: '#1C1917', hair: '#1C1917', phase: 0.2, patrolR: 0.1, face: Math.PI * 0.75 },
    { id: 'mus_2', x: 2.8, z: 15.6, baseX: 2.8, baseZ: 15.6, role: 'musician', outfit: 'vn_artisan', shirt: '#991B1B', pants: '#1C1917', hair: '#1C1917', phase: 1.0, patrolR: 0.1, face: -Math.PI * 0.75 },
    { id: 'mus_3', x: -2.8, z: 12.4, baseX: -2.8, baseZ: 12.4, role: 'musician', outfit: 'vn_artisan', shirt: '#0F766E', pants: '#1C1917', hair: '#1C1917', phase: 1.8, patrolR: 0.1, face: Math.PI * 0.25 },
    { id: 'mus_4', x: 2.8, z: 12.4, baseX: 2.8, baseZ: 12.4, role: 'musician', outfit: 'vn_artisan', shirt: '#B45309', pants: '#1C1917', hair: '#1C1917', phase: 2.4, patrolR: 0.1, face: -Math.PI * 0.25 }
  ];

  // 16 Khán giả mặc cổ phục nhiều dân tộc ngồi quây quần vòng tròn xung quanh sân khấu ăn uống thưởng thức
  var ringTables = [];
  for (var ai = 0; ai < 16; ai++) {
    var ang = (ai / 16) * Math.PI * 2;
    var rad = 5.5;
    var ax = Math.cos(ang) * rad;
    var az = 14.0 + Math.sin(ang) * rad;
    npcs.push({
      id: 'aud_' + ai,
      x: ax, z: az, baseX: ax, baseZ: az,
      role: 'audience_eat',
      outfit: ethnicRoles[ai % ethnicRoles.length],
      isChild: ai % 5 === 4,
      seated: true,
      eating: true,
      shirt: ethnicColors[ai % ethnicColors.length],
      pants: '#1E293B',
      hair: '#1C1917',
      phase: ai * 0.55,
      patrolR: 0,
      face: Math.atan2(-ax, 14.0 - az)
    });
    if (ai % 2 === 0) {
      ringTables.push({
        x: Math.cos(ang) * 4.55,
        z: 14.0 + Math.sin(ang) * 4.55
      });
    }
  }
  base.ringTables = ringTables;

  // 6 Nghệ nhân trực tại 6 gian hàng văn hóa
  var boothKeepers = [
    { id: 'bk_costume', x: -10.8, z: 21.6, face: Math.PI * 0.5, outfit: 'vn_aodai', shirt: '#E11D48', carryProp: 'fan' },
    { id: 'bk_tea', x: -10.8, z: 14.0, face: Math.PI * 0.5, outfit: 'vn_baba', shirt: '#16A34A', carryProp: 'tray' },
    { id: 'bk_tohe', x: -10.8, z: 6.5, face: Math.PI * 0.5, outfit: 'vn_tuthan', shirt: '#F59E0B', carryProp: 'tohe' },
    { id: 'bk_craft', x: 10.8, z: 21.6, face: -Math.PI * 0.5, outfit: 'vn_hmong', shirt: '#EC4899', carryProp: 'none' },
    { id: 'bk_art', x: 10.8, z: 14.0, face: -Math.PI * 0.5, outfit: 'vn_artisan', shirt: '#7F1D1D', carryProp: 'none' },
    { id: 'bk_inst', x: 10.8, z: 6.5, face: -Math.PI * 0.5, outfit: 'vn_taynguyen', shirt: '#DC2626', carryProp: 'none' }
  ];
  for (var bki = 0; bki < boothKeepers.length; bki++) {
    var bk = boothKeepers[bki];
    npcs.push({
      id: bk.id, x: bk.x, z: bk.z, baseX: bk.x, baseZ: bk.z,
      role: 'artisan', outfit: bk.outfit, carryProp: bk.carryProp,
      shirt: bk.shirt, pants: '#1E293B', hair: '#1C1917',
      phase: bki * 0.8, patrolR: 0, face: bk.face
    });
  }

  // 34 Khách tham quan (người lớn + trẻ em) tụ tập thành nhóm sôi nổi trước cả 6 gian hàng
  var boothClusters = [
    { cx: -9.2, cz: 21.6, face: -Math.PI * 0.5 },
    { cx: -9.2, cz: 14.0, face: -Math.PI * 0.5 },
    { cx: -9.2, cz: 6.5, face: -Math.PI * 0.5 },
    { cx: 9.2, cz: 21.6, face: Math.PI * 0.5 },
    { cx: 9.2, cz: 14.0, face: Math.PI * 0.5 },
    { cx: 9.2, cz: 6.5, face: Math.PI * 0.5 }
  ];
  var childProps = ['tohe', 'pinwheel', 'lantern'];
  var adultProps = ['none', 'fan', 'camera', 'coffee', 'none'];
  var cIdx = 0;
  for (var ci = 0; ci < boothClusters.length; ci++) {
    var cl = boothClusters[ci];
    var offsets = [[-0.5, -1.3], [0.4, -0.7], [-0.4, 0.2], [0.5, 0.9], [-0.3, 1.5], [0.9, -0.1]];
    var groupCount = (ci % 2 === 0) ? 6 : 5;
    for (var gi = 0; gi < groupCount; gi++) {
      var off = offsets[gi];
      var isKid = (gi === 1 || gi === 4);
      var outRole = ethnicRoles[(cIdx + ci) % ethnicRoles.length];
      npcs.push({
        id: 'crowd_' + ci + '_' + gi,
        x: cl.cx + off[0], z: cl.cz + off[1],
        baseX: cl.cx + off[0], baseZ: cl.cz + off[1],
        role: 'crowd',
        outfit: outRole,
        isChild: isKid,
        carryProp: isKid ? childProps[cIdx % childProps.length] : adultProps[cIdx % adultProps.length],
        shirt: ethnicColors[(cIdx * 3 + gi) % ethnicColors.length],
        pants: '#1E293B',
        hair: '#1C1917',
        phase: cIdx * 0.7,
        patrolR: 0.22,
        face: cl.face + ((gi % 3) - 1) * 0.35
      });
      cIdx++;
    }
  }

  // 7 Du khách & Trẻ em đi dạo vui chơi khắp sân lễ hội
  var strollSpots = [[-6.5, 9.5], [6.5, 9.5], [-6.5, 19.5], [6.5, 19.5], [-3.2, 4.2], [3.5, 4.5], [0.0, 22.8]];
  for (var si = 0; si < strollSpots.length; si++) {
    var sp = strollSpots[si];
    var strollKid = si % 3 === 1;
    npcs.push({
      id: 'stroll_' + si,
      x: sp[0], z: sp[1], baseX: sp[0], baseZ: sp[1],
      role: 'stroll',
      outfit: ethnicRoles[(si + 1) % ethnicRoles.length],
      isChild: strollKid,
      carryProp: strollKid ? childProps[si % childProps.length] : (si % 2 === 0 ? 'lantern' : 'none'),
      shirt: ethnicColors[(si + 2) % ethnicColors.length],
      pants: '#334155',
      hair: '#1C1917',
      phase: si * 1.4,
      patrolR: 1.7
    });
  }
  base.npcs = npcs;

  // Dàn đèn lồng treo ấm áp dưới trần gỗ (Y = 4.15m..4.35m)
  var lanternCols = ['#EF4444', '#F59E0B', '#EC4899', '#38BDF8', '#22C55E', '#FBBF24'];
  var lanterns = [];
  for (var lz = 4.0; lz <= 24.0; lz += 5.0) {
    for (var lx = -10.0; lx <= 10.0; lx += 5.0) {
      lanterns.push({
        x: lx,
        y: 4.2 + ((lx + lz) % 3) * 0.1,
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
  // 6 Gian hàng văn hóa (Trái & Phải: z=21.6, 14.0, 6.5)
  colliders.push({ minX: -13.6, maxX: -10.9, minZ: 19.5, maxZ: 23.7 });
  colliders.push({ minX: -13.6, maxX: -10.9, minZ: 11.9, maxZ: 16.1 });
  colliders.push({ minX: -13.6, maxX: -10.9, minZ: 4.4, maxZ: 8.6 });
  colliders.push({ minX: 10.9, maxX: 13.6, minZ: 19.5, maxZ: 23.7 });
  colliders.push({ minX: 10.9, maxX: 13.6, minZ: 11.9, maxZ: 16.1 });
  colliders.push({ minX: 10.9, maxX: 13.6, minZ: 4.4, maxZ: 8.6 });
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

  for (var i = 0; i < st.npcs.length; i++) {
    var n = st.npcs[i];
    if (n.role === 'performer') {
      var prevPx = n.x, prevPz = n.z;
      n.x = n.baseX + Math.sin(st.t * 2.2 + n.phase) * n.patrolR;
      n.z = n.baseZ + Math.cos(st.t * 1.7 + n.phase) * (n.patrolR * 0.7);
      n.face = Math.atan2(n.x - prevPx, n.z - prevPz);
    } else if (n.role === 'stroll') {
      var prevX = n.x, prevZ = n.z;
      n.x = n.baseX + Math.sin(st.t * 0.85 + n.phase) * n.patrolR;
      n.z = n.baseZ + Math.cos(st.t * 0.65 + n.phase) * (n.patrolR * 0.75);
      n.face = Math.atan2(n.x - prevX, n.z - prevZ);
    }
  }

  var tx = (typeof st.targetX === 'number') ? st.targetX : st.pigX;
  var tz = (typeof st.targetZ === 'number') ? st.targetZ : st.pigZ;
  var dx = tx - st.pigX;
  var dz = tz - st.pigZ;
  var dist = Math.hypot(dx, dz);
  var vx = 0, vz = 0;
  if (dist > 0.12) {
    var speed = 3.6;
    if (typeof slidePigStep === 'function' && st.pig) {
      var prevX = st.pig.x;
      var prevZ = st.pig.z;
      var physColliders = getStadiumPhysicsData(st).colliders;
      var stpStad = slidePigStep(st.pig, tx, tz, speed, safeDt, function(nx, nz) {
        var c = clampStadiumWalkPos(st, nx, nz, 0);
        return { x: c.x, z: c.z };
      }, physColliders);
      st.pig.x = stpStad.x;
      st.pig.z = stpStad.z;
      st.pigX = stpStad.x;
      st.pigZ = stpStad.z;
      vx = (st.pig.x - prevX) / safeDt;
      vz = (st.pig.z - prevZ) / safeDt;
      if (stpStad.stuck) {
        st.walking = false;
      } else {
        st.walking = true;
      }
      st.pigFace = (typeof st.pig.yaw === 'number') ? st.pig.yaw : Math.atan2(dx, dz);
    } else {
      var stepDist = Math.min(dist, speed * safeDt);
      vx = (dx / dist) * (stepDist / safeDt);
      vz = (dz / dist) * (stepDist / safeDt);
      var nextPos = clampStadiumWalkPos(st, st.pigX + (dx / dist) * stepDist, st.pigZ + (dz / dist) * stepDist, 0);
      st.pigX = nextPos.x;
      st.pigZ = nextPos.z;
      st.pigFace = Math.atan2(dx, dz);
      st.walking = true;
    }
  } else {
    st.pigX = tx;
    st.pigZ = tz;
    if (st.pig) { st.pig.x = tx; st.pig.z = tz; }
    st.walking = false;
    if (st.sittingBenchId && st.pig) st.pig.seated = true;
  }

  if (st.ripples && st.ripples.length) {
    for (var ri = st.ripples.length - 1; ri >= 0; ri--) {
      st.ripples[ri].t += safeDt;
      if (st.ripples[ri].t > 0.75) st.ripples.splice(ri, 1);
    }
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
    return targetCam;
  }
  var lookX = st.pigX;
  var lookY = st.pigY + 0.85;
  var lookZ = st.pigZ;
  var dist = st.camDist || 5.5;
  var pitch = Math.max(0.14, Math.min(0.95, st.camPitch || 0.32));
  var yaw = st.camYaw || 0;
  var cp = Math.cos(pitch), sp = Math.sin(pitch);
  var sy = Math.sin(yaw), cy = Math.cos(yaw);
  var posX = lookX - sy * cp * dist;
  var posY = lookY + sp * dist;
  var posZ = lookZ - cy * cp * dist;
  var fx2 = lookX - posX, fy2 = lookY - posY, fz2 = lookZ - posZ;
  var fl2 = Math.hypot(fx2, fy2, fz2) || 1;
  var Fx2 = fx2 / fl2, Fy2 = fy2 / fl2, Fz2 = fz2 / fl2;
  var rx2 = -Fz2, rz2 = Fx2, rl2 = Math.hypot(rx2, rz2) || 1;
  var Rx2 = rx2 / rl2, Rz2 = rz2 / rl2;
  var Ux2 = -Fy2 * Rz2, Uy2 = Fx2 * Rz2 - Fz2 * Rx2, Uz2 = Fy2 * Rx2;
  return {
    pos: { x: posX, y: posY, z: posZ },
    look: { x: lookX, y: lookY, z: lookZ },
    lookX: lookX, lookY: lookY, lookZ: lookZ,
    F: { x: Fx2, y: Fy2, z: Fz2 },
    R: { x: Rx2, y: 0, z: Rz2 },
    U: { x: Ux2, y: Uy2, z: Uz2 },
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
  gl.clearColor(0.24, 0.14, 0.08, 1.0);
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

  // 1. Nền sàn đá cuội & Chiếu Hoa Dân Ca tròn/vuông trung tâm
  dm('box', 'cobbleFloor', 0, -0.25, 14.0, 0, 0, 0, 30, 0.5, 28, [0.95, 0.90, 0.85, 1]);
  dm('cyl', 'festivalCarpet', 0, 0.02, 14.0, 0, 0, 0, 7.6, 0.04, 7.6, [1, 0.95, 0.9, 1]);

  // 2. Trần gỗ lim khép kín 100% + Xà ngang + Cột gỗ tròn
  dm('box', 'woodCeiling', 0, 5.35, 14.0, 0, 0, 0, 30, 0.3, 28, [0.92, 0.78, 0.62, 1]);
  for (var bz = 4.0; bz <= 24.0; bz += 4.0) {
    dm('box', 'darkWood', 0, 5.05, bz, 0, 0, 0, 29, 0.28, 0.32, [0.88, 0.72, 0.56, 1]);
  }
  var pillars = [[-6.8, 8.6], [6.8, 8.6], [-6.8, 19.4], [6.8, 19.4]];
  for (var pi = 0; pi < pillars.length; pi++) {
    dm('cyl', 'darkWood', pillars[pi][0], 2.6, pillars[pi][1], 0, 0, 0, 0.36, 5.2, 0.36, [0.9, 0.76, 0.6, 1]);
    dm('cyl', 'cobbleFloor', pillars[pi][0], 0.14, pillars[pi][1], 0, 0, 0, 0.58, 0.28, 0.58, [0.85, 0.82, 0.78, 1]);
  }

  // 3. 4 Bức tường vàng đình làng khép kín + Hoành phi câu đối
  dm('box', 'hoiAnWall', 0, 2.6, 27.5, 0, 0, 0, 30, 5.2, 1.0, [1, 0.96, 0.84, 1]);
  dm('box', 'hoiAnWall', 0, 2.6, 0.5, 0, 0, 0, 30, 5.2, 1.0, [1, 0.96, 0.84, 1]);
  dm('box', 'hoiAnWall', -14.5, 2.6, 14.0, 0, 0, 0, 1.0, 5.2, 28, [1, 0.96, 0.84, 1]);
  dm('box', 'hoiAnWall', 14.5, 2.6, 14.0, 0, 0, 0, 1.0, 5.2, 28, [1, 0.96, 0.84, 1]);
  dm('box', 'gateSign', 0, 4.05, 26.85, 0, 0, 0, 7.8, 1.15, 0.18, [1, 1, 1, 1]);
  dm('box', 'festivalCarpet', -4.8, 2.7, 26.85, 0, 0, 0, 0.65, 2.8, 0.12, [1, 0.9, 0.85, 1]);
  dm('box', 'festivalCarpet', 4.8, 2.7, 26.85, 0, 0, 0, 0.65, 2.8, 0.12, [1, 0.9, 0.85, 1]);

  // 4. Cây Đào Phai & Mai Vàng 3D ở 4 góc phòng
  var trees = [
    { x: -12.6, z: 25.4, col: [1.0, 0.55, 0.72, 1] },
    { x: 12.6, z: 25.4, col: [1.0, 0.85, 0.18, 1] },
    { x: -12.6, z: 2.6, col: [1.0, 0.85, 0.18, 1] },
    { x: 12.6, z: 2.6, col: [1.0, 0.55, 0.72, 1] }
  ];
  for (var ti = 0; ti < trees.length; ti++) {
    var tr = trees[ti];
    dm('cyl', 'darkWood', tr.x, 0.35, tr.z, 0, 0, 0, 0.95, 0.7, 0.95, [0.85, 0.48, 0.28, 1]);
    dm('cyl', 'darkWood', tr.x, 1.5, tr.z, 0, 0, 0, 0.24, 2.2, 0.24, [0.65, 0.42, 0.24, 1]);
    dm('sphere', 'lanternSilk', tr.x, 2.85, tr.z, 0, 0, 0, 1.6, 1.35, 1.6, tr.col, 0.18);
    dm('sphere', 'lanternSilk', tr.x + 0.55, 2.5, tr.z - 0.3, 0, 0, 0, 1.0, 0.9, 1.0, tr.col, 0.18);
    dm('sphere', 'lanternSilk', tr.x - 0.5, 2.55, tr.z + 0.35, 0, 0, 0, 1.0, 0.9, 1.0, tr.col, 0.18);
  }

  // 5. 6 Gian Hàng Văn Hóa Việt Nam 3D + Đạo cụ trưng bày đặc trưng từng gian
  var stalls = [
    { id: 'costume', x: -12.2, z: 21.6, sign: 'costumeSign', rot: Math.PI / 2 },
    { id: 'tea', x: -12.2, z: 14.0, sign: 'teaSign', rot: Math.PI / 2 },
    { id: 'tohe', x: -12.2, z: 6.5, sign: 'toHeSign', rot: Math.PI / 2 },
    { id: 'craft', x: 12.2, z: 21.6, sign: 'craftSign', rot: -Math.PI / 2 },
    { id: 'art', x: 12.2, z: 14.0, sign: 'artSign', rot: -Math.PI / 2 },
    { id: 'inst', x: 12.2, z: 6.5, sign: 'instrumentSign', rot: -Math.PI / 2 }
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

    // Đạo cụ trưng bày đặc trưng ngay trên quầy mỗi gian hàng
    if (sl.id === 'costume') {
      dm('box', 'brocadeTex', sl.x - 0.3, 1.85, sl.z - 0.9, 0, 0, 0, 0.12, 1.5, 1.1, [1, 1, 1, 1]);
      dm('box', 'festivalCarpet', sl.x - 0.3, 1.85, sl.z + 0.7, 0, 0, 0, 0.12, 1.5, 1.0, [0.95, 0.25, 0.35, 1]);
      dm('cyl', 'drumTex', sl.x + 0.4, 1.15, sl.z, 0, 0, 0, 0.62, 0.14, 0.62, [0.98, 0.88, 0.42, 1]);
    } else if (sl.id === 'tea') {
      dm('cyl', 'ceramicTex', sl.x + 0.3, 1.20, sl.z - 0.6, 0, 0, 0, 0.36, 0.32, 0.36, [1, 1, 1, 1]);
      dm('box', 'lanternSilk', sl.x + 0.3, 1.14, sl.z + 0.5, 0, 0, 0, 0.52, 0.18, 0.52, [0.22, 0.72, 0.32, 1]);
      dm('sphere', 'lanternSilk', sl.x + 0.3, 1.16, sl.z + 1.2, 0, 0, 0, 0.34, 0.18, 0.34, [0.98, 0.78, 0.22, 1]);
    } else if (sl.id === 'tohe') {
      dm('sphere', 'lanternSilk', sl.x + 0.35, 1.16, sl.z - 0.8, 0, 0, 0, 0.22, 0.26, 0.22, [0.96, 0.24, 0.24, 1], 0.25);
      dm('sphere', 'lanternSilk', sl.x + 0.35, 1.16, sl.z - 0.2, 0, 0, 0, 0.22, 0.26, 0.22, [0.98, 0.82, 0.18, 1], 0.25);
      dm('sphere', 'lanternSilk', sl.x + 0.35, 1.16, sl.z + 0.4, 0, 0, 0, 0.22, 0.26, 0.22, [0.18, 0.78, 0.42, 1], 0.25);
      dm('sphere', 'lanternSilk', sl.x + 0.35, 1.16, sl.z + 1.0, 0, 0, 0, 0.22, 0.26, 0.22, [0.24, 0.58, 0.96, 1], 0.25);
    } else if (sl.id === 'craft') {
      dm('box', 'brocadeTex', sl.x + 0.35, 1.78, sl.z - 0.85, 0, 0, 0, 0.14, 1.35, 1.35, [1, 1, 1, 1]);
      dm('cyl', 'ceramicTex', sl.x - 0.35, 1.32, sl.z + 0.35, 0, 0, 0, 0.34, 0.56, 0.34, [1, 1, 1, 1]);
      dm('cyl', 'ceramicTex', sl.x - 0.35, 1.24, sl.z + 1.05, 0, 0, 0, 0.28, 0.42, 0.28, [0.88, 0.96, 1, 1]);
    } else if (sl.id === 'art') {
      dm('box', 'festivalCarpet', sl.x + 0.45, 2.0, sl.z - 0.7, 0, 0, 0, 0.08, 1.15, 0.75, [0.92, 0.18, 0.18, 1]);
      dm('box', 'drumTex', sl.x + 0.45, 2.0, sl.z + 0.7, 0, 0, 0, 0.08, 1.15, 0.75, [0.98, 0.92, 0.76, 1]);
      dm('cyl', 'darkWood', sl.x - 0.35, 1.12, sl.z, 0, 0, 0, 0.32, 0.12, 0.32, [0.15, 0.15, 0.15, 1]);
    } else if (sl.id === 'inst') {
      dm('torus', 'lanternSilk', sl.x + 0.2, 1.75, sl.z - 0.7, 0, Math.PI / 2, 0, 0.42, 0.42, 0.10, [0.98, 0.82, 0.22, 1], 0.2);
      dm('cyl', 'drumTex', sl.x - 0.25, 1.30, sl.z + 0.7, 0, 0, 0, 0.48, 0.48, 0.48, [1, 0.92, 0.82, 1]);
    }
  }

  // 6. Nhiều loại Nhạc Cụ Dân Tộc Bắc Bộ 3D quanh sân khấu chiếu hoa
  // Trống Cái lớn (cyl) & Trống Đế
  dm('cyl', 'drumTex', 3.1, 0.62, 15.8, Math.PI / 2, 0.3, 0, 0.85, 0.9, 0.85, [1, 0.92, 0.82, 1]);
  dm('box', 'darkWood', 3.1, 0.25, 15.8, 0, 0.3, 0, 0.75, 0.5, 0.5, [0.85, 0.68, 0.52, 1]);
  dm('cyl', 'drumTex', 2.4, 0.42, 16.4, 0, 0, 0, 0.42, 0.48, 0.42, [1, 0.9, 0.8, 1]);
  // Đàn Tranh (hộp đàn dài nằm ngang trên giá) ở góc Tây Nam sân khấu
  dm('box', 'darkWood', -3.0, 0.56, 12.2, 0, 0.4, 0, 1.45, 0.12, 0.36, [0.88, 0.62, 0.32, 1]);
  dm('box', 'darkWood', -3.0, 0.28, 12.2, 0, 0.4, 0, 0.95, 0.52, 0.24, [0.65, 0.42, 0.24, 1]);
  // Đàn Nguyệt (mặt tròn + cần đàn dài) ở góc Tây Bắc sân khấu
  dm('cyl', 'drumTex', -3.1, 0.65, 15.6, Math.PI / 2, -0.4, 0, 0.48, 0.12, 0.48, [0.95, 0.82, 0.55, 1]);
  dm('cyl', 'darkWood', -3.1, 1.05, 15.6, 0, -0.4, 0.2, 0.08, 0.95, 0.08, [0.55, 0.32, 0.18, 1]);
  // Đàn Nhị & Sáo Trúc ở góc Đông Nam sân khấu
  dm('cyl', 'darkWood', 3.0, 0.62, 12.3, 0, 0, 0, 0.20, 0.28, 0.20, [0.75, 0.45, 0.22, 1]);
  dm('cyl', 'darkWood', 3.0, 1.02, 12.3, 0, 0, 0.12, 0.06, 0.92, 0.06, [0.45, 0.25, 0.12, 1]);
  dm('cyl', 'lanternSilk', 2.5, 0.52, 11.9, 0, 0.6, Math.PI / 2, 0.07, 0.72, 0.07, [0.92, 0.85, 0.55, 1]);
  // Thanh La (vành đồng torus treo trên giá gỗ)
  dm('torus', 'lanternSilk', 0.0, 1.45, 17.5, 0, 0, 0, 0.46, 0.46, 0.12, [0.98, 0.82, 0.22, 1], 0.25);
  dm('cyl', 'darkWood', -0.65, 0.9, 17.5, 0, 0, 0, 0.10, 1.8, 0.10, [0.55, 0.32, 0.18, 1]);
  dm('cyl', 'darkWood', 0.65, 0.9, 17.5, 0, 0, 0, 0.10, 1.8, 0.10, [0.55, 0.32, 0.18, 1]);
  dm('box', 'darkWood', 0.0, 1.82, 17.5, 0, 0, 0, 1.5, 0.12, 0.14, [0.55, 0.32, 0.18, 1]);

  // 7. Mâm cỗ, ấm trà sen & bánh trái cho 16 khán giả ngồi vòng tròn ăn uống thưởng thức
  if (st.ringTables) {
    for (var rti = 0; rti < st.ringTables.length; rti++) {
      var rt = st.ringTables[rti];
      dm('cyl', 'darkWood', rt.x, 0.24, rt.z, 0, 0, 0, 0.75, 0.48, 0.75, [0.85, 0.62, 0.38, 1]);
      dm('cyl', 'cobbleFloor', rt.x - 0.14, 0.54, rt.z, 0, 0, 0, 0.20, 0.18, 0.20, [0.95, 0.92, 0.86, 1]);
      dm('sphere', 'lanternSilk', rt.x + 0.15, 0.53, rt.z + 0.1, 0, 0, 0, 0.18, 0.12, 0.18, [0.98, 0.78, 0.24, 1], 0.15);
    }
  }

  // 8. Ghế gỗ 4 chân
  for (var j = 0; j < st.stools.length; j++) {
    var b = st.stools[j];
    dm('box', 'darkWood', b.x, 0.44, b.z, 0, b.faceAngle || 0, 0, b.w, 0.10, b.d, [0.92, 0.78, 0.62, 1]);
    dm('cyl', 'darkWood', b.x - b.w * 0.38, 0.22, b.z - b.d * 0.32, 0, 0, 0, 0.10, 0.44, 0.10, [0.85, 0.70, 0.55, 1]);
    dm('cyl', 'darkWood', b.x + b.w * 0.38, 0.22, b.z - b.d * 0.32, 0, 0, 0, 0.10, 0.44, 0.10, [0.85, 0.70, 0.55, 1]);
    dm('cyl', 'darkWood', b.x - b.w * 0.38, 0.22, b.z + b.d * 0.32, 0, 0, 0, 0.10, 0.44, 0.10, [0.85, 0.70, 0.55, 1]);
    dm('cyl', 'darkWood', b.x + b.w * 0.38, 0.22, b.z + b.d * 0.32, 0, 0, 0, 0.10, 0.44, 0.10, [0.85, 0.70, 0.55, 1]);
  }

  // 9. Dàn đèn lồng tròn phát sáng treo trần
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

  // 10. 70 NPCs thật 1:1 (Nghệ sĩ ca múa, Nhạc công, 16 Khán giả, 6 Nghệ nhân gian hàng, 40 Khách người lớn & trẻ em đa dân tộc)
  for (var k = 0; k < st.npcs.length; k++) {
    var n = st.npcs[k];
    var bounceY = n.role === 'performer' ? Math.abs(Math.sin(st.t * 4.8 + n.phase)) * 0.18 : (n.role === 'crowd' && n.isChild ? Math.abs(Math.sin(st.t * 3.2 + n.phase)) * 0.08 : 0);
    if (typeof drawHumanBillboardWebgl === 'function') {
      drawHumanBillboardWebgl(wgl, cam, {
        x: n.x,
        y: bounceY,
        z: n.z,
        yaw: n.face || 0,
        role: n.outfit || 'customer',
        isChild: !!n.isChild,
        carryProp: n.carryProp || 'none',
        seated: !!n.seated,
        eating: !!n.eating,
        shirt: n.shirt,
        hair: n.hair,
        moving: n.role === 'stroll' || n.role === 'performer',
        phase: n.phase || 0
      }, st.t);
    } else {
      dm('cyl', 'cobbleFloor', n.x, 0.55 + bounceY, n.z, 0, 0, 0, 0.4, 1.1, 0.4, hexToRgb(n.shirt));
    }
  }

  // 11. Chú Heo Con TPS 3D thật 1:1 dùng drawPigBillboardWebgl
  if (typeof drawPigBillboardWebgl === 'function' && st.pig) {
    drawPigBillboardWebgl(wgl, cam, st.pig, st.t, false);
  } else {
    dm('sphere', 'lanternSilk', st.pigX, st.pigY + 0.38, st.pigZ, 0, 0, 0, 0.68, 0.62, 0.72, [0.98, 0.68, 0.74, 1]);
  }

  // 12. Vòng sóng chạm sàn phản hồi ngay khi chạm đi bộ
  if (st.ripples && st.ripples.length) {
    wgl.setBlend('add');
    for (var ri = 0; ri < st.ripples.length; ri++) {
      var rp = st.ripples[ri];
      var rProg = Math.min(1, rp.t / 0.75);
      var rRad = 0.25 + rProg * 0.75;
      var rAlpha = Math.max(0, 0.75 * (1 - rProg));
      dm('torus', 'white', rp.x, (rp.y || 0) + 0.03, rp.z, Math.PI * 0.5, 0, 0, rRad, rRad, 0.14, { tint: [1.0, 0.85, 0.35, rAlpha], emissive: 1.0 });
    }
    wgl.setBlend(null);
  }

  if (typeof wgl.endFrame === 'function') {
    wgl.endFrame();
  }
}

function renderStadiumTpsScene(ctx, cam, st, vw, vh) {
  if (!ctx) return;
  ctx.fillStyle = '#24140C';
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
