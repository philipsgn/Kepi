/**
 * Hệ Dẫn Đường Đồ Thị Không Gian Liên Hoàn 3D Dùng Chung (SpatialNavGraph — Quyết định 248–250)
 * Tài liệu gốc: docs/TPS_3D_OPEN_WORLD_SPEC.md (§7.4)
 * - Hợp nhất toàn bộ phòng, tầng, hành lang, cầu thang & đường dốc vào 1 thế giới 3D liên thông.
 * - rayRampQuad: bắn tia 3D trực tiếp lên mặt dốc/bậc thang để chạm bậc nào đi tới đúng bậc đó.
 * - planNavGraphRealtimePath: tìm đường ngắn nhất qua các cổng/cầu thang (step từng bậc liên tục, 0% nhảy cóc)
 *   kèm Seated Pig Auto-Stand (chạm sàn/vật thể khi đang ngồi lập tức đứng dậy đi tiếp, 0% soft-lock).
 */
export function buildPixelNavGraph3dScript(): string {
  return String.raw`
/* ==================== 1. RAYCAST MẶT DỐC / BẬC CẦU THANG (rayRampQuad) ==================== */
function rayRampQuad(ox, oy, oz, dx, dy, dz, ramp) {
  var axis = ramp.axis || 'z';
  var minX = ramp.minX, maxX = ramp.maxX, minZ = ramp.minZ, maxZ = ramp.maxZ;
  var y0 = ramp.yStart, y1 = ramp.yEnd;
  var denom, num, t, hx, hy, hz;

  if (axis === 'z') {
    var z0 = ramp.zStart, z1 = ramp.zEnd;
    var slopeZ = (y1 - y0) / ((z1 - z0) || 1);
    denom = dy - slopeZ * dz;
    if (Math.abs(denom) < 0.0005) return null;
    num = (y0 + slopeZ * (oz - z0)) - oy;
    t = num / denom;
    if (t < 0.25 || t > 32) return null;
    hx = ox + dx * t; hy = oy + dy * t; hz = oz + dz * t;
    var loZ = Math.min(z0, z1) - 0.05, hiZ = Math.max(z0, z1) + 0.05;
    if (hx < minX || hx > maxX || hz < loZ || hz > hiZ) return null;
    var pz = Math.max(0, Math.min(1, (hz - z0) / ((z1 - z0) || 1)));
    return { t: t, x: hx, y: y0 + pz * (y1 - y0), z: hz };
  } else {
    var x0 = ramp.xStart, x1 = ramp.xEnd;
    var slopeX = (y1 - y0) / ((x1 - x0) || 1);
    denom = dy - slopeX * dx;
    if (Math.abs(denom) < 0.0005) return null;
    num = (y0 + slopeX * (ox - x0)) - oy;
    t = num / denom;
    if (t < 0.25 || t > 32) return null;
    hx = ox + dx * t; hy = oy + dy * t; hz = oz + dz * t;
    var loX = Math.min(x0, x1) - 0.05, hiX = Math.max(x0, x1) + 0.05;
    if (hz < minZ || hz > maxZ || hx < loX || hx > hiX) return null;
    var px = Math.max(0, Math.min(1, (hx - x0) / ((x1 - x0) || 1)));
    return { t: t, x: hx, y: y0 + px * (y1 - y0), z: hz };
  }
}

/* ==================== 2. CAO ĐỘ SÀN LIÊN TỤC & TÌM VÙNG HIỆN TẠI ==================== */
function getNavGraphSurfaceY(graph, x, z, curY) {
  if (graph && graph.ramps) {
    for (var ri = 0; ri < graph.ramps.length; ri++) {
      var r = graph.ramps[ri];
      var inX = x >= r.minX && x <= r.maxX;
      var loZ = r.axis === 'z' ? Math.min(r.zStart, r.zEnd) : r.minZ;
      var hiZ = r.axis === 'z' ? Math.max(r.zStart, r.zEnd) : r.maxZ;
      var loX = r.axis === 'x' ? Math.min(r.xStart, r.xEnd) : r.minX;
      var hiX = r.axis === 'x' ? Math.max(r.xStart, r.xEnd) : r.maxX;
      if (x >= loX && x <= hiX && z >= loZ && z <= hiZ && inX) {
        if (typeof r.minCurY === 'number' && curY < r.minCurY) continue;
        if (typeof r.maxCurY === 'number' && curY > r.maxCurY) continue;
        var pr = r.axis === 'z'
          ? (z - r.zStart) / ((r.zEnd - r.zStart) || 1)
          : (x - r.xStart) / ((r.xEnd - r.xStart) || 1);
        pr = Math.max(0, Math.min(1, pr));
        return r.yStart + pr * (r.yEnd - r.yStart);
      }
    }
  }
  if (graph && graph.zones) {
    var bestY = curY || 0, bestScore = 9999;
    for (var zi = 0; zi < graph.zones.length; zi++) {
      var zn = graph.zones[zi];
      if (x >= zn.minX - 0.15 && x <= zn.maxX + 0.15 && z >= zn.minZ - 0.15 && z <= zn.maxZ + 0.15) {
        var dy = Math.abs((curY || 0) - zn.floorY);
        if (dy < bestScore) { bestScore = dy; bestY = zn.floorY; }
      }
    }
    return bestY;
  }
  return curY || 0;
}

function findNavZoneAt(graph, x, z, floorY, preferZoneId) {
  if (!graph || !graph.zones || !graph.zones.length) return null;
  var best = null, bestD = 99999, bestInDepth = -99999;
  for (var i = 0; i < graph.zones.length; i++) {
    var zn = graph.zones[i];
    if (typeof floorY === 'number' && Math.abs(zn.floorY - floorY) > 1.35) continue;
    var dx = x < zn.minX ? zn.minX - x : (x > zn.maxX ? x - zn.maxX : 0);
    var dz = z < zn.minZ ? zn.minZ - z : (z > zn.maxZ ? z - zn.maxZ : 0);
    var d = Math.hypot(dx, dz);
    if (d === 0) {
      var inDepth = Math.min(x - zn.minX, zn.maxX - x, z - zn.minZ, zn.maxZ - z);
      var isPref = preferZoneId && zn.id === preferZoneId;
      var curPref = preferZoneId && best && best.id === preferZoneId;
      if (bestD > 0 || (isPref && !curPref) || (isPref === curPref && inDepth > bestInDepth)) {
        bestD = 0; best = zn; bestInDepth = inDepth;
      }
    } else if (d < bestD) {
      bestD = d; best = zn;
    }
  }
  return best;
}

function isPointCoveredByNavZones(graph, x, z, floorY) {
  if (!graph || !graph.zones || !graph.zones.length) return true;
  for (var i = 0; i < graph.zones.length; i++) {
    var zn = graph.zones[i];
    if (typeof floorY === 'number' && Math.abs(zn.floorY - floorY) > 0.45) continue;
    if (x >= zn.minX - 0.12 && x <= zn.maxX + 0.12 && z >= zn.minZ - 0.12 && z <= zn.maxZ + 0.12) return true;
  }
  return false;
}

function segIntersectsNavHole(ax, az, bx, bz, hole, pad) {
  if (!hole) return false;
  var x1 = hole.minX - pad, x2 = hole.maxX + pad, z1 = hole.minZ - pad, z2 = hole.maxZ + pad;
  var t0 = 0, t1 = 1, dx = bx - ax, dz = bz - az;
  var p = [-dx, dx, -dz, dz];
  var q = [ax - x1, x2 - ax, az - z1, z2 - az];
  for (var i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-6) {
      if (q[i] < 0) return false;
    } else {
      var r = q[i] / p[i];
      if (p[i] < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
      else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
  }
  return t0 <= t1;
}

function segBlockedByDividerWalls(graph, ax, az, bx, bz, floorY) {
  var y = typeof floorY === 'number' ? floorY : 0;
  var yCheck = y + 0.50;
  if (graph && graph.slabs) {
    for (var si = 0; si < graph.slabs.length; si++) {
      var sb = graph.slabs[si];
      if (sb.hole && y >= sb.yLow - 0.25 && y <= sb.yHigh + 0.25) {
        if (segIntersectsNavHole(ax, az, bx, bz, sb.hole, 0.18)) return true;
      }
    }
  }
  var walls = graph && graph.dividerWalls;
  if (!walls || !walls.length) return false;
  for (var wi = 0; wi < walls.length; wi++) {
    var w = walls[wi];
    if (yCheck < (w.minY || 0) - 0.05 || y > (w.maxY || 99) - 0.15) continue;
    var dAxis = w.axis === 'x' ? (bx - ax) : (bz - az);
    if (Math.abs(dAxis) < 1e-5) continue;
    var t = w.axis === 'x' ? (w.pos - ax) / dAxis : (w.pos - az) / dAxis;
    if (t <= 0.002 || t >= 0.998) continue;
    var crossCoord = w.axis === 'x' ? (az + (bz - az) * t) : (ax + (bx - ax) * t);
    if (crossCoord < w.minSpan - 0.10 || crossCoord > w.maxSpan + 0.10) continue;
    var throughOpen = false;
    if (w.openings && w.openings.length) {
      for (var oi = 0; oi < w.openings.length; oi++) {
        var op = w.openings[oi];
        if (crossCoord >= op.a1 + 0.20 && crossCoord <= op.a2 - 0.20 &&
            y >= (op.y1 || 0) - 0.15 && yCheck <= (op.y2 || 99)) {
          throughOpen = true;
          break;
        }
      }
    }
    if (!throughOpen) return true;
  }
  return false;
}

function isDirectFloorPathClear(graph, ax, ay, az, bx, by, bz) {
  if (Math.abs((ay || 0) - (by || 0)) > 0.22) return false;
  if (segBlockedByDividerWalls(graph, ax, az, bx, bz, ay || 0)) return false;
  var samples = [0.15, 0.30, 0.45, 0.55, 0.70, 0.85];
  var boxes = graph && graph.navBoxes;
  for (var i = 0; i < samples.length; i++) {
    var u = samples[i];
    var sx = ax + (bx - ax) * u, sz = az + (bz - az) * u;
    if (!isPointCoveredByNavZones(graph, sx, sz, ay || 0)) return false;
    if (boxes && boxes.length) {
      for (var bi = 0; bi < boxes.length; bi++) {
        var nb = boxes[bi];
        if (typeof nb.minY === 'number' && ((ay || 0) < nb.minY - 0.2 || (ay || 0) > (nb.maxY || 99))) continue;
        if (sx >= nb.x1 && sx <= nb.x2 && sz >= nb.z1 && sz <= nb.z2) return false;
      }
    }
  }
  return true;
}

function pickEdgePortalWaypoints(edge, isReverse, fromX, fromZ, toX, toZ) {
  if (edge.portals && edge.portals.length > 0) {
    var bestSeq = null, bestScore = 999999;
    for (var pi = 0; pi < edge.portals.length; pi++) {
      var rawP = edge.portals[pi];
      var seq = isReverse ? rawP.slice().reverse() : rawP;
      if (!seq || !seq.length) continue;
      var sc = Math.hypot(seq[0].x - fromX, seq[0].z - fromZ) +
               Math.hypot(toX - seq[seq.length - 1].x, toZ - seq[seq.length - 1].z);
      for (var si = 0; si < seq.length - 1; si++) {
        sc += Math.hypot(seq[si + 1].x - seq[si].x, seq[si + 1].z - seq[si].z);
      }
      if (sc < bestScore) { bestScore = sc; bestSeq = seq; }
    }
    if (bestSeq) return bestSeq;
  }
  if (!isReverse) return edge.waypointsForward || [];
  return edge.waypointsBackward || (edge.waypointsForward ? edge.waypointsForward.slice().reverse() : []);
}

/* ==================== 3. ĐỒ THỊ BFS ĐI BỘ LIÊN HOÀN QUA CỔNG & CẦU THANG ==================== */
function planNavGraphRealtimePath(graph, st, tx, targetFloorY, tz, extraOpts) {
  var p = st.pig;
  // Quy tắc Seated Pig Auto-Stand (QĐ 250): chạm sàn/ghế/vật thể khi đang ngồi lập tức đứng dậy!
  p.seated = false;
  p.seatChairId = -1;
  if ('seatRef' in p) p.seatRef = null;
  p.eating = false;
  var eo = extraOpts || {};
  p.pendingSeatId = typeof eo.seatChairId === 'number' ? eo.seatChairId : -1;
  p.pendingAction = eo.pendingAction || null;

  var destZone = findNavZoneAt(graph, tx, tz, targetFloorY, null);
  if (destZone) {
    tx = Math.max(destZone.minX + 0.34, Math.min(destZone.maxX - 0.34, tx));
    tz = Math.max(destZone.minZ + 0.34, Math.min(destZone.maxZ - 0.34, tz));
    targetFloorY = destZone.floorY;
  }

  var srcZone = findNavZoneAt(graph, p.x, p.z, p.y || 0, destZone ? destZone.id : null);
  var wps = [];
  var directClear = (graph.allowOpenShortcut !== false) &&
    isDirectFloorPathClear(graph, p.x, p.y || 0, p.z, tx, targetFloorY, tz);

  if (!directClear && srcZone && destZone && srcZone.id !== destZone.id && graph.edges) {
    // BFS ngắn nhất tìm chuỗi cổng/cầu thang vật lý nối liền giữa srcZone và destZone
    var queue = [[srcZone.id]];
    var visited = {};
    visited[srcZone.id] = true;
    var foundChain = null;
    while (queue.length > 0) {
      var chain = queue.shift();
      var curId = chain[chain.length - 1];
      if (curId === destZone.id) { foundChain = chain; break; }
      for (var ei = 0; ei < graph.edges.length; ei++) {
        var ed = graph.edges[ei];
        var nextId = ed.from === curId ? ed.to : (ed.to === curId ? ed.from : null);
        if (nextId && !visited[nextId]) {
          visited[nextId] = true;
          queue.push(chain.concat([nextId]));
        }
      }
    }
    if (foundChain && foundChain.length > 1) {
      var curAnchorX = p.x, curAnchorZ = p.z;
      for (var k = 0; k < foundChain.length - 1; k++) {
        var aId = foundChain[k], bId = foundChain[k + 1];
        var segToX = (k === foundChain.length - 2) ? tx : curAnchorX;
        var segToZ = (k === foundChain.length - 2) ? tz : curAnchorZ;
        if (k < foundChain.length - 2) {
          var nextZn = findNavZoneAt(graph, tx, tz, targetFloorY, foundChain[k + 2]);
          if (nextZn) { segToX = (nextZn.minX + nextZn.maxX) * 0.5; segToZ = (nextZn.minZ + nextZn.maxZ) * 0.5; }
        }
        for (var e2 = 0; e2 < graph.edges.length; e2++) {
          var edge = graph.edges[e2];
          var matched = (edge.from === aId && edge.to === bId) || (edge.to === aId && edge.from === bId);
          if (!matched) continue;
          var isRev = !(edge.from === aId && edge.to === bId);
          var chosen = pickEdgePortalWaypoints(edge, isRev, curAnchorX, curAnchorZ, segToX, segToZ);
          for (var cw = 0; cw < chosen.length; cw++) {
            wps.push(chosen[cw]);
            curAnchorX = chosen[cw].x; curAnchorZ = chosen[cw].z;
          }
          break;
        }
      }
    }
  }

  wps.push({ x: tx, y: targetFloorY, z: tz });

  // Cắt tỉa waypoint thừa / quay ngược thụt lùi trên cùng mặt sàn thông thoáng (giữ nguyên mốc dẫn tới cầu thang khi đổi tầng)
  if (graph.allowOpenShortcut !== false && wps.length >= 2 && Math.abs((p.y || 0) - targetFloorY) < 0.25) {
    var pruned = [];
    var anchor = { x: p.x, y: p.y || 0, z: p.z };
    var idx = 0;
    while (idx < wps.length) {
      var farIdx = idx;
      for (var j = wps.length - 1; j > idx; j--) {
        if (isDirectFloorPathClear(graph, anchor.x, anchor.y, anchor.z, wps[j].x, wps[j].y, wps[j].z)) {
          farIdx = j;
          break;
        }
      }
      pruned.push(wps[farIdx]);
      anchor = wps[farIdx];
      idx = farIdx + 1;
    }
    wps = pruned;
  }

  p.waypoints = wps;
  p.targetX = wps[0].x;
  p.targetZ = wps[0].z;
  if ('tx' in p) p.tx = wps[0].x;
  if ('tz' in p) p.tz = wps[0].z;
  p.walking = true;
  p._stuckTimer = 0;
}

/* ==================== 4. CHUẨN HÓA DI CHUYỂN TRƯỢT CẠNH & CHỐNG KẸT NHƯ QUÁN PHỞ (QĐ 258) ==================== */
function pushPointOutOfBoxes(x, z, boxes, pad) {
  var px = x, pz = z, m = (typeof pad === 'number') ? pad : 0.06;
  if (!boxes || !boxes.length) return { x: px, z: pz };
  for (var i = 0; i < boxes.length; i++) {
    var b = boxes[i];
    if (px >= b.x1 && px <= b.x2 && pz >= b.z1 && pz <= b.z2) {
      var dl = px - b.x1, dr = b.x2 - px, df = pz - b.z1, db = b.z2 - pz;
      var mn = Math.min(dl, dr, df, db);
      if (mn === dl) px = b.x1 - m;
      else if (mn === dr) px = b.x2 + m;
      else if (mn === df) pz = b.z1 - m;
      else pz = b.z2 + m;
    }
  }
  return { x: px, z: pz };
}

function slidePigStep(p, wx, wz, speed, dt, clampFn) {
  var dx = wx - p.x, dz = wz - p.z;
  var dist = Math.hypot(dx, dz);
  if (dist < 0.001) return { x: p.x, z: p.z, dist: dist, moved: 0 };
  var step = Math.min(dist, speed * dt);
  var ux = dx / dist, uz = dz / dist;
  var best = clampFn(p.x + ux * step, p.z + uz * step);
  var bestMoved = Math.hypot(best.x - p.x, best.z - p.z);

  // Sliding collision khi va mép AABB: thử trượt dọc X hoặc Z để đi mượt như Quán Phở
  if (bestMoved < step * 0.35) {
    var tryX = clampFn(p.x + (ux >= 0 ? 1 : -1) * step, p.z);
    var tryZ = clampFn(p.x, p.z + (uz >= 0 ? 1 : -1) * step);
    var dX = Math.hypot(wx - tryX.x, wz - tryX.z);
    var dZ = Math.hypot(wx - tryZ.x, wz - tryZ.z);
    var mX = Math.hypot(tryX.x - p.x, tryX.z - p.z);
    var mZ = Math.hypot(tryZ.x - p.x, tryZ.z - p.z);
    if (mX > bestMoved * 1.15 && dX < dist) { best = tryX; bestMoved = mX; }
    if (mZ > bestMoved * 1.15 && dZ < dist && dZ <= dX) { best = tryZ; bestMoved = mZ; }
  }

  var stepYaw = (bestMoved > 0.004) ? Math.atan2(best.x - p.x, best.z - p.z) : Math.atan2(dx, dz);
  p.yaw = (typeof tpsLerpAngle === 'function')
    ? tpsLerpAngle(p.yaw || 0, stepYaw, Math.min(1, dt * 12))
    : stepYaw;

  if (bestMoved < 0.015 * step) {
    p._stuckTimer = (p._stuckTimer || 0) + dt;
  } else {
    p._stuckTimer = 0;
  }
  return { x: best.x, z: best.z, dist: dist, moved: bestMoved, stuck: (p._stuckTimer || 0) > 0.42 };
}

/* ==================== 5. RAYCAST CHẠM TƯỜNG ĐI THẲNG TỚI CHÂN TƯỜNG (WALL-TAP QĐ 268) ==================== */
function pickWallWalkTarget3D(ox, oy, oz, dx, dy, dz, wallSpecs, defaultFloorY, padArg, maxRayDist) {
  if (!wallSpecs || !wallSpecs.length) return null;
  var pad = (typeof padArg === 'number') ? padArg : 0.48;
  var bestT = (typeof maxRayDist === 'number') ? maxRayDist : 48.0;
  var bestHit = null;

  for (var i = 0; i < wallSpecs.length; i++) {
    var w = wallSpecs[i];
    var t = -1, hx = 0, hy = 0, hz = 0, spanCoord = 0;
    if (w.axis === 'x') {
      if (Math.abs(dx) < 0.0005) continue;
      t = (w.pos - ox) / dx;
      if (t <= 0.25 || t >= bestT) continue;
      hy = oy + dy * t;
      hz = oz + dz * t;
      if (hy < w.minY || hy > w.maxY || hz < w.minSpan || hz > w.maxSpan) continue;
      var inX = (typeof w.inwardSign === 'number') ? w.inwardSign : (ox < w.pos ? -1 : 1);
      hx = w.pos + inX * pad;
      hz = Math.max(w.minSpan + pad, Math.min(w.maxSpan - pad, hz));
      spanCoord = hz;
    } else {
      if (Math.abs(dz) < 0.0005) continue;
      t = (w.pos - oz) / dz;
      if (t <= 0.25 || t >= bestT) continue;
      hx = ox + dx * t;
      hy = oy + dy * t;
      if (hy < w.minY || hy > w.maxY || hx < w.minSpan || hx > w.maxSpan) continue;
      var inZ = (typeof w.inwardSign === 'number') ? w.inwardSign : (oz < w.pos ? -1 : 1);
      hz = w.pos + inZ * pad;
      hx = Math.max(w.minSpan + pad, Math.min(w.maxSpan - pad, hx));
      spanCoord = hx;
    }
    if (typeof w.minClamp === 'number' || typeof w.maxClamp === 'number') {
      var mn = (typeof w.minClamp === 'number') ? w.minClamp : -999;
      var mx = (typeof w.maxClamp === 'number') ? w.maxClamp : 999;
      if (w.axis === 'x') hz = Math.max(mn, Math.min(mx, hz));
      else hx = Math.max(mn, Math.min(mx, hx));
    }
    bestT = t;
    bestHit = {
      kind: 'wall',
      t: t,
      x: hx,
      y: (typeof w.floorY === 'number') ? w.floorY : (defaultFloorY || 0),
      z: hz,
      span: spanCoord
    };
  }
  return bestHit;
}
`;
}
