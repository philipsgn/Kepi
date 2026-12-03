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

function navSegIntersectsBox(ax, az, bx, bz, nb, pad) {
  var minX = nb.x1 - pad, maxX = nb.x2 + pad;
  var minZ = nb.z1 - pad, maxZ = nb.z2 + pad;
  var t0 = 0, t1 = 1, dx = bx - ax, dz = bz - az;
  var p = [-dx, dx, -dz, dz];
  var q = [ax - minX, maxX - ax, az - minZ, maxZ - az];
  for (var i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-6) {
      if (q[i] < 0) return false;
    } else {
      var r = q[i] / p[i];
      if (p[i] < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
      else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
  }
  return t0 < t1;
}

function isDirectFloorPathClear(graph, ax, ay, az, bx, by, bz) {
  if (Math.abs((ay || 0) - (by || 0)) > 0.22) return false;
  if (segBlockedByDividerWalls(graph, ax, az, bx, bz, ay || 0)) return false;
  var samples = [0.15, 0.30, 0.45, 0.55, 0.70, 0.85];
  var boxes = graph && graph.navBoxes;
  if (boxes && boxes.length) {
    for (var bsi = 0; bsi < boxes.length; bsi++) {
      var bnb = boxes[bsi];
      if (typeof bnb.minY === 'number' && ((ay || 0) < bnb.minY - 0.2 || (ay || 0) > (bnb.maxY || 99))) continue;
      if (navSegIntersectsBox(ax, az, bx, bz, bnb, 0.22)) return false;
    }
  }
  for (var i = 0; i < samples.length; i++) {
    var u = samples[i];
    var sx = ax + (bx - ax) * u, sz = az + (bz - az) * u;
    if (!isPointCoveredByNavZones(graph, sx, sz, ay || 0)) return false;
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
  if (p.pendingSeatId < 0 && graph && graph.navBoxes && graph.navBoxes.length) {
    var floorBoxes = [];
    for (var nbi = 0; nbi < graph.navBoxes.length; nbi++) {
      var nb = graph.navBoxes[nbi];
      if (typeof nb.minY === 'number' && (targetFloorY < nb.minY - 0.2 || targetFloorY > (nb.maxY || 99))) continue;
      floorBoxes.push(nb);
    }
    if (floorBoxes.length) {
      var snappedPt = pushPointOutOfBoxes(tx, tz, floorBoxes, 0.36);
      tx = snappedPt.x;
      tz = snappedPt.z;
      if (destZone) {
        tx = Math.max(destZone.minX + 0.34, Math.min(destZone.maxX - 0.34, tx));
        tz = Math.max(destZone.minZ + 0.34, Math.min(destZone.maxZ - 0.34, tz));
      }
    }
  }

  var srcZone = findNavZoneAt(graph, p.x, p.z, p.y || 0, destZone ? destZone.id : null);
  var wps = [];
  var directClear = (graph.allowOpenShortcut !== false) &&
    isDirectFloorPathClear(graph, p.x, p.y || 0, p.z, tx, targetFloorY, tz);

  if (!directClear && srcZone && destZone && srcZone.id !== destZone.id && graph.edges) {
    // Weighted Dijkstra (chuẩn Recast/Detour) tìm chuỗi cổng/cầu thang có tổng quãng đường thực (m) ngắn nhất
    var zoneById = {};
    for (var zmi = 0; zmi < graph.zones.length; zmi++) zoneById[graph.zones[zmi].id] = graph.zones[zmi];
    var distCost = {};
    var prevNode = {};
    var prevEdgeWps = {};
    var anchorPt = {};
    var settled = {};
    distCost[srcZone.id] = 0;
    anchorPt[srcZone.id] = { x: p.x, y: p.y || 0, z: p.z };
    var pq = [srcZone.id];
    while (pq.length > 0) {
      var bestIdx = 0;
      for (var qi = 1; qi < pq.length; qi++) {
        if ((distCost[pq[qi]] || 999999) < (distCost[pq[bestIdx]] || 999999)) bestIdx = qi;
      }
      var curId = pq.splice(bestIdx, 1)[0];
      if (settled[curId]) continue;
      settled[curId] = true;
      if (curId === destZone.id) break;
      var curAnc = anchorPt[curId] || { x: p.x, y: p.y || 0, z: p.z };
      var baseD = distCost[curId] || 0;
      for (var ei = 0; ei < graph.edges.length; ei++) {
        var ed = graph.edges[ei];
        var nextId = ed.from === curId ? ed.to : (ed.to === curId ? ed.from : null);
        if (!nextId || settled[nextId]) continue;
        var isRev = !(ed.from === curId && ed.to === nextId);
        var nextZn = zoneById[nextId];
        var toX = (nextId === destZone.id || !nextZn) ? tx : Math.max(nextZn.minX + 0.34, Math.min(nextZn.maxX - 0.34, tx));
        var toZ = (nextId === destZone.id || !nextZn) ? tz : Math.max(nextZn.minZ + 0.34, Math.min(nextZn.maxZ - 0.34, tz));
        var chosenCand = pickEdgePortalWaypoints(ed, isRev, curAnc.x, curAnc.z, toX, toZ);
        var segCost = 0, lx = curAnc.x, ly = curAnc.y || 0, lz = curAnc.z;
        for (var ci = 0; ci < chosenCand.length; ci++) {
          var cwPt = chosenCand[ci];
          segCost += Math.hypot(cwPt.x - lx, (cwPt.y || 0) - ly, cwPt.z - lz);
          lx = cwPt.x; ly = cwPt.y || 0; lz = cwPt.z;
        }
        if (nextId === destZone.id) {
          segCost += Math.hypot(tx - lx, (targetFloorY || 0) - ly, tz - lz);
        }
        var alt = baseD + segCost;
        if (typeof distCost[nextId] !== 'number' || alt < distCost[nextId]) {
          distCost[nextId] = alt;
          prevNode[nextId] = curId;
          prevEdgeWps[nextId] = chosenCand;
          anchorPt[nextId] = { x: lx, y: ly, z: lz };
          pq.push(nextId);
        }
      }
    }
    if (prevNode[destZone.id]) {
      var revChain = [];
      var traceId = destZone.id;
      while (traceId && traceId !== srcZone.id) {
        revChain.push(traceId);
        traceId = prevNode[traceId];
      }
      revChain.reverse();
      for (var rci = 0; rci < revChain.length; rci++) {
        var edgeChosen = prevEdgeWps[revChain[rci]] || [];
        for (var ecw = 0; ecw < edgeChosen.length; ecw++) {
          wps.push(edgeChosen[ecw]);
        }
      }
    }
  }

  wps.push({ x: tx, y: targetFloorY, z: tz });

  // String-Pulling / Funnel Pruning trên mọi chặng cùng cao độ (kể cả khi đi nhiều tầng, tự cắt đường thẳng qua portal)
  if (graph.allowOpenShortcut !== false && wps.length >= 2) {
    var pruned = [];
    var anchor = { x: p.x, y: p.y || 0, z: p.z };
    var idx = 0;
    while (idx < wps.length) {
      var farIdx = idx;
      for (var j = wps.length - 1; j > idx; j--) {
        if (Math.abs((anchor.y || 0) - (wps[j].y || 0)) < 0.25 &&
            isDirectFloorPathClear(graph, anchor.x, anchor.y || 0, anchor.z, wps[j].x, wps[j].y || 0, wps[j].z)) {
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

  // Lọc bỏ mọi waypoint trùng lặp (< 0.12m) trên cùng cao độ để tránh khựng/giật lùi (QĐ 302)
  if (wps.length >= 2) {
    var deduped = [];
    for (var di = 0; di < wps.length; di++) {
      var curW = wps[di];
      var refPt = deduped.length > 0 ? deduped[deduped.length - 1] : { x: p.x, y: p.y || 0, z: p.z };
      if (di < wps.length - 1 &&
          Math.hypot(curW.x - refPt.x, curW.z - refPt.z) < 0.12 &&
          Math.abs((curW.y || 0) - (refPt.y || 0)) < 0.25) {
        continue;
      }
      deduped.push(curW);
    }
    if (deduped.length > 0) wps = deduped;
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

function slidePigStep(p, wx, wz, speed, dt, clampFn, boxesOpt, spatialHashOpt) {
  if (typeof stepCharacterControllerXZ === 'function') {
    return stepCharacterControllerXZ(p, wx, wz, speed, dt, clampFn, boxesOpt, spatialHashOpt);
  }
  var dx = wx - p.x, dz = wz - p.z;
  var dist = Math.hypot(dx, dz);
  if (dist < 0.001) return { x: p.x, z: p.z, dist: dist, moved: 0 };
  var step = Math.min(dist, speed * dt);
  var best = clampFn(p.x + (dx / dist) * step, p.z + (dz / dist) * step);
  return { x: best.x, z: best.z, dist: dist, moved: Math.hypot(best.x - p.x, best.z - p.z), stuck: false };
}

/* ==================== 5. RAYCAST CHẠM TƯỜNG ĐI THẲNG TỚI CHÂN TƯỜNG (WALL-TAP QĐ 268) ==================== */
function pickWallWalkTarget3D(ox, oy, oz, dx, dy, dz, wallSpecs, defaultFloorY, padArg, maxRayDist) {
  if (!wallSpecs || !wallSpecs.length) return null;
  var pad = (typeof padArg === 'number') ? padArg : 0.48;
  var bestT = (typeof maxRayDist === 'number') ? maxRayDist : 48.0;
  var bestHit = null;

  for (var i = 0; i < wallSpecs.length; i++) {
    var w = wallSpecs[i];
    var t = -1, hx = 0, hy = 0, hz = 0, spanCoord = 0, rawSpan = 0;
    if (w.axis === 'x') {
      if (Math.abs(dx) < 0.0005) continue;
      t = (w.pos - ox) / dx;
      if (t <= 0.25 || t >= bestT) continue;
      hy = oy + dy * t;
      hz = oz + dz * t;
      if (hy < w.minY || hy > w.maxY || hz < w.minSpan || hz > w.maxSpan) continue;
      rawSpan = hz;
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
      rawSpan = hx;
      var inZ = (typeof w.inwardSign === 'number') ? w.inwardSign : (oz < w.pos ? -1 : 1);
      hz = w.pos + inZ * pad;
      hx = Math.max(w.minSpan + pad, Math.min(w.maxSpan - pad, hx));
      spanCoord = hx;
    }
    if (w.openings && w.openings.length) {
      var inOpening = false;
      for (var oi = 0; oi < w.openings.length; oi++) {
        var op = w.openings[oi];
        if (rawSpan >= op.a1 && rawSpan <= op.a2 && hy >= op.y1 && hy <= op.y2) {
          inOpening = true;
          break;
        }
      }
      if (inOpening) continue;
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

/* ==================== 6. TÌM ĐƯỜNG A* LƯỚI 0.40M + STRING-PULLING (QĐ 280) ==================== */
function findGridFloorPath(bounds, obstacles, startPt, endPt, floorY, padArg, stepArg) {
  var fy = typeof floorY === 'number' ? floorY : 0;
  var pad = typeof padArg === 'number' ? padArg : 0.22;
  var step = typeof stepArg === 'number' ? stepArg : 0.40;
  var normObs = [];
  if (obstacles && obstacles.length) {
    for (var oi = 0; oi < obstacles.length; oi++) {
      var o = obstacles[oi];
      normObs.push({
        x1: typeof o.x1 === 'number' ? o.x1 : o.minX,
        z1: typeof o.z1 === 'number' ? o.z1 : o.minZ,
        x2: typeof o.x2 === 'number' ? o.x2 : o.maxX,
        z2: typeof o.z2 === 'number' ? o.z2 : o.maxZ
      });
    }
  }
  function isPointWalkable(px, pz) {
    if (px < bounds.minX || px > bounds.maxX || pz < bounds.minZ || pz > bounds.maxZ) return false;
    for (var bi = 0; bi < normObs.length; bi++) {
      var b = normObs[bi];
      if (px >= b.x1 - pad && px <= b.x2 + pad && pz >= b.z1 - pad && pz <= b.z2 + pad) return false;
    }
    return true;
  }

  function isClearLine(ax, az, bx, bz) {
    for (var bi = 0; bi < normObs.length; bi++) {
      if (navSegIntersectsBox(ax, az, bx, bz, normObs[bi], pad)) return false;
    }
    return true;
  }

  var cols = Math.max(2, Math.floor((bounds.maxX - bounds.minX) / step) + 1);
  var rows = Math.max(2, Math.floor((bounds.maxZ - bounds.minZ) / step) + 1);
  function cellWalkable(c, r) {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return false;
    var wx = bounds.minX + c * step, wz = bounds.minZ + r * step;
    for (var bi = 0; bi < normObs.length; bi++) {
      var b = normObs[bi];
      if (wx >= b.x1 - pad && wx <= b.x2 + pad && wz >= b.z1 - pad && wz <= b.z2 + pad) return false;
    }
    return true;
  }
  function nearestCell(px, pz) {
    var bc = Math.max(0, Math.min(cols - 1, Math.round((px - bounds.minX) / step)));
    var br = Math.max(0, Math.min(rows - 1, Math.round((pz - bounds.minZ) / step)));
    if (cellWalkable(bc, br)) return { c: bc, r: br };
    for (var rad = 1; rad <= 5; rad++) {
      var best = null, bestD = 999999;
      for (var dr = -rad; dr <= rad; dr++) {
        for (var dc = -rad; dc <= rad; dc++) {
          var nc = bc + dc, nr = br + dr;
          if (!cellWalkable(nc, nr)) continue;
          var d = Math.hypot((bounds.minX + nc * step) - px, (bounds.minZ + nr * step) - pz);
          if (d < bestD) { bestD = d; best = { c: nc, r: nr }; }
        }
      }
      if (best) return best;
    }
    return { c: bc, r: br };
  }
  function resolveWalkableGoal(pt) {
    var gx = Math.max(bounds.minX, Math.min(bounds.maxX, pt.x));
    var gz = Math.max(bounds.minZ, Math.min(bounds.maxZ, pt.z));
    if (isPointWalkable(gx, gz)) return { x: gx, z: gz, y: fy };
    var pushed = pushPointOutOfBoxes(gx, gz, normObs, pad + 0.02);
    pushed.x = Math.max(bounds.minX, Math.min(bounds.maxX, pushed.x));
    pushed.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, pushed.z));
    if (isPointWalkable(pushed.x, pushed.z)) return { x: pushed.x, z: pushed.z, y: fy };
    // Fine radial search around tapped point before coarse grid cell fallback
    for (var rr = 0.16; rr <= 0.65; rr += 0.16) {
      for (var ai = 0; ai < 8; ai++) {
        var ang = ai * (Math.PI * 0.25);
        var cx = Math.max(bounds.minX, Math.min(bounds.maxX, gx + Math.cos(ang) * rr));
        var cz = Math.max(bounds.minZ, Math.min(bounds.maxZ, gz + Math.sin(ang) * rr));
        if (isPointWalkable(cx, cz)) return { x: cx, z: cz, y: fy };
      }
    }
    var nc = nearestCell(gx, gz);
    return {
      x: Math.round((bounds.minX + nc.c * step) * 100) / 100,
      z: Math.round((bounds.minZ + nc.r * step) * 100) / 100,
      y: fy
    };
  }
  var safeGoal = resolveWalkableGoal(endPt);
  if (isClearLine(startPt.x, startPt.z, safeGoal.x, safeGoal.z)) {
    return [safeGoal];
  }

  var sc = nearestCell(startPt.x, startPt.z);
  var ec = nearestCell(safeGoal.x, safeGoal.z);
  var startK = sc.r * cols + sc.c, goalK = ec.r * cols + ec.c;
  var gScore = {}, fScore = {}, cameFrom = {}, closed = {};
  gScore[startK] = 0;
  fScore[startK] = Math.hypot(ec.c - sc.c, ec.r - sc.r);
  var open = [startK];
  var dirs = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];
  var found = false, exp = 0;

  while (open.length > 0 && exp < 2500) {
    exp++;
    var bestIdx = 0;
    for (var i = 1; i < open.length; i++) {
      if ((fScore[open[i]] || 999999) < (fScore[open[bestIdx]] || 999999)) bestIdx = i;
    }
    var curK = open.splice(bestIdx, 1)[0];
    if (curK === goalK) { found = true; break; }
    closed[curK] = true;
    var cr = Math.floor(curK / cols), cc = curK % cols;
    for (var di = 0; di < dirs.length; di++) {
      var nc2 = cc + dirs[di][0], nr2 = cr + dirs[di][1];
      var nk = nr2 * cols + nc2;
      if (closed[nk] || !cellWalkable(nc2, nr2)) continue;
      if (dirs[di][0] !== 0 && dirs[di][1] !== 0) {
        if (!cellWalkable(cc + dirs[di][0], cr) || !cellWalkable(cc, cr + dirs[di][1])) continue;
      }
      var tg = gScore[curK] + dirs[di][2];
      if (typeof gScore[nk] !== 'number' || tg < gScore[nk]) {
        cameFrom[nk] = curK;
        gScore[nk] = tg;
        fScore[nk] = tg + Math.hypot(ec.c - nc2, ec.r - nr2);
        if (open.indexOf(nk) < 0) open.push(nk);
      }
    }
  }

  if (!found) return [safeGoal];

  var raw = [];
  var tk = goalK;
  while (typeof tk === 'number' && tk !== startK) {
    var tr = Math.floor(tk / cols), tc = tk % cols;
    raw.push({ x: Math.round((bounds.minX + tc * step) * 100) / 100, z: Math.round((bounds.minZ + tr * step) * 100) / 100, y: fy });
    tk = cameFrom[tk];
  }
  raw.reverse();
  if (raw.length > 0) raw[raw.length - 1] = safeGoal;
  else raw.push(safeGoal);

  // String-pulling: rút gọn đường đi thành các đoạn thẳng mượt né sát góc vật cản
  var smooth = [];
  var anchor = { x: startPt.x, z: startPt.z };
  var idx = 0;
  while (idx < raw.length) {
    var far = idx;
    for (var j = raw.length - 1; j > idx; j--) {
      if (isClearLine(anchor.x, anchor.z, raw[j].x, raw[j].z)) { far = j; break; }
    }
    smooth.push(raw[far]);
    anchor = raw[far];
    idx = far + 1;
  }
  return smooth;
}

/* ==================== 7. AAA CHARACTER CONTROLLER: CIRCLE-AABB SLIDE, DEPENETRATION, FIXED 60HZ & SPATIAL HASH (QĐ 306) ==================== */
var PIG_PHYSICS_CFG = {
  radius: 0.26,       // Bán kính Circle XZ (đường kính 0.52m — lọt mọi cửa >= 0.60m)
  skinWidth: 0.015,   // Khe tách bề mặt chống dính & ghost seam (1.5cm)
  fixedDt: 1 / 60,    // Bước vật lý cố định 60Hz
  maxFrameTime: 0.10, // Kẹp delta frame tối đa 100ms
  accel: 24.0,        // Gia tốc mượt (m/s^2)
  decel: 28.0,        // Giảm tốc êm khi dừng (m/s^2)
  turnSpeed: 14.0,    // Tốc độ xoay góc ngắn nhất (rad/s)
  cellSize: 2.0,      // Ô lưới Spatial Hash Broadphase
  solverIters: 3      // Vòng lặp giải quyết góc L 90° & khớp nối liền kề
};

function normalizePhysicsBoxes(boxes) {
  var out = [];
  if (!boxes || !boxes.length) return out;
  for (var i = 0; i < boxes.length; i++) {
    var b = boxes[i];
    if (!b) continue;
    var minY = typeof b.minY === 'number' ? b.minY : -99;
    var maxY = typeof b.maxY === 'number' ? b.maxY : 99;
    var seatId = typeof b.seatId === 'number' ? b.seatId : -1;
    var ry = typeof b.ry === 'number' ? b.ry : 0;
    if (Math.abs(ry) > 0.01 && typeof b.cx === 'number' && typeof b.cz === 'number') {
      var hx = typeof b.hx === 'number' ? b.hx : ((b.sx || 1) * 0.5);
      var hz = typeof b.hz === 'number' ? b.hz : ((b.sz || 1) * 0.5);
      var cR = Math.cos(ry), sR = Math.sin(ry);
      var extX = hx * Math.abs(cR) + hz * Math.abs(sR);
      var extZ = hx * Math.abs(sR) + hz * Math.abs(cR);
      out.push({
        isObb: true, cx: b.cx, cz: b.cz, hx: hx, hz: hz, ry: ry, cosR: cR, sinR: sR,
        x1: b.cx - extX, z1: b.cz - extZ, x2: b.cx + extX, z2: b.cz + extZ,
        minY: minY, maxY: maxY, seatId: seatId, skipOnStair: !!b.skipOnStair
      });
    } else {
      out.push({
        isObb: false,
        x1: typeof b.x1 === 'number' ? b.x1 : b.minX,
        z1: typeof b.z1 === 'number' ? b.z1 : b.minZ,
        x2: typeof b.x2 === 'number' ? b.x2 : b.maxX,
        z2: typeof b.z2 === 'number' ? b.z2 : b.maxZ,
        minY: minY, maxY: maxY, seatId: seatId, skipOnStair: !!b.skipOnStair
      });
    }
  }
  return out;
}

function buildDividerWallColliders(dividerWalls, halfThick) {
  var out = [];
  if (!dividerWalls || !dividerWalls.length) return out;
  var ht = (typeof halfThick === 'number') ? halfThick : 0.08;
  for (var i = 0; i < dividerWalls.length; i++) {
    var w = dividerWalls[i];
    if (!w) continue;
    var ops = (w.openings && w.openings.length) ? w.openings.slice().sort(function(a, b) { return a.a1 - b.a1; }) : [];
    var cur = w.minSpan;
    var minY = typeof w.minY === 'number' ? w.minY : -1;
    var maxY = typeof w.maxY === 'number' ? w.maxY : 12;
    for (var oi = 0; oi < ops.length; oi++) {
      var o = ops[oi];
      if (o.a1 > cur + 0.04) {
        if (w.axis === 'x') out.push({ x1: w.pos - ht, z1: cur, x2: w.pos + ht, z2: o.a1, minY: minY, maxY: maxY });
        else out.push({ x1: cur, z1: w.pos - ht, x2: o.a1, z2: w.pos + ht, minY: minY, maxY: maxY });
      }
      if (o.a2 > cur) cur = o.a2;
    }
    if (w.maxSpan > cur + 0.04) {
      if (w.axis === 'x') out.push({ x1: w.pos - ht, z1: cur, x2: w.pos + ht, z2: w.maxSpan, minY: minY, maxY: maxY });
      else out.push({ x1: cur, z1: w.pos - ht, x2: w.maxSpan, z2: w.pos + ht, minY: minY, maxY: maxY });
    }
  }
  return out;
}

function buildSpatialHash2D(boxes, cellSize) {
  var cs = cellSize || PIG_PHYSICS_CFG.cellSize;
  var norm = normalizePhysicsBoxes(boxes);
  var cells = {};
  for (var i = 0; i < norm.length; i++) {
    var b = norm[i];
    var c0 = Math.floor(b.x1 / cs), c1 = Math.floor(b.x2 / cs);
    var r0 = Math.floor(b.z1 / cs), r1 = Math.floor(b.z2 / cs);
    for (var r = r0; r <= r1; r++) {
      for (var c = c0; c <= c1; c++) {
        var key = c + ',' + r;
        if (!cells[key]) cells[key] = [];
        cells[key].push(i);
      }
    }
  }
  return { cellSize: cs, boxes: norm, cells: cells };
}

function querySpatialHash2D(hash, minX, minZ, maxX, maxZ) {
  if (!hash || !hash.boxes) return [];
  var cs = hash.cellSize;
  var c0 = Math.floor(minX / cs), c1 = Math.floor(maxX / cs);
  var r0 = Math.floor(minZ / cs), r1 = Math.floor(maxZ / cs);
  var seen = {};
  var res = [];
  for (var r = r0; r <= r1; r++) {
    for (var c = c0; c <= c1; c++) {
      var bucket = hash.cells[c + ',' + r];
      if (!bucket) continue;
      for (var bi = 0; bi < bucket.length; bi++) {
        var idx = bucket[bi];
        if (!seen[idx]) {
          seen[idx] = true;
          res.push(hash.boxes[idx]);
        }
      }
    }
  }
  return res;
}

function computeCircleBoxPush(px, pz, b, totalR) {
  var nx = 0, nz = 0, pen = 0;
  if (b.isObb) {
    var dxW = px - b.cx, dzW = pz - b.cz;
    var lx = dxW * b.cosR - dzW * b.sinR;
    var lz = dxW * b.sinR + dzW * b.cosR;
    var lqx = Math.max(-b.hx, Math.min(b.hx, lx));
    var lqz = Math.max(-b.hz, Math.min(b.hz, lz));
    var ldx = lx - lqx, ldz = lz - lqz;
    var ld = Math.hypot(ldx, ldz);
    var lnx = 0, lnz = 0;
    if (ld < 1e-5) {
      var odl = lx + b.hx, odr = b.hx - lx, odf = lz + b.hz, odb = b.hz - lz;
      var omn = Math.min(odl, odr, odf, odb);
      if (omn === odl) { lnx = -1; lnz = 0; pen = odl + totalR; }
      else if (omn === odr) { lnx = 1; lnz = 0; pen = odr + totalR; }
      else if (omn === odf) { lnx = 0; lnz = -1; pen = odf + totalR; }
      else { lnx = 0; lnz = 1; pen = odb + totalR; }
    } else if (ld < totalR) {
      lnx = ldx / ld; lnz = ldz / ld;
      pen = totalR - ld;
    } else {
      return null;
    }
    nx = lnx * b.cosR + lnz * b.sinR;
    nz = -lnx * b.sinR + lnz * b.cosR;
    return { nx: nx, nz: nz, pen: pen };
  }
  var qx = Math.max(b.x1, Math.min(b.x2, px));
  var qz = Math.max(b.z1, Math.min(b.z2, pz));
  var dx = px - qx, dz = pz - qz;
  var d = Math.hypot(dx, dz);
  if (d < 1e-5) {
    var dl = px - b.x1, dr = b.x2 - px, df = pz - b.z1, db = b.z2 - pz;
    var mn = Math.min(dl, dr, df, db);
    if (mn === dl) { nx = -1; nz = 0; pen = dl + totalR; }
    else if (mn === dr) { nx = 1; nz = 0; pen = dr + totalR; }
    else if (mn === df) { nx = 0; nz = -1; pen = df + totalR; }
    else { nx = 0; nz = 1; pen = db + totalR; }
  } else if (d < totalR) {
    nx = dx / d; nz = dz / d;
    pen = totalR - d;
  } else {
    return null;
  }
  return { nx: nx, nz: nz, pen: pen };
}

function projectTargetOutOfColliders(tx, tz, floorY, boxes, margin, skipSeatId) {
  if (!boxes || !boxes.length) return { x: tx, z: tz };
  var norm = normalizePhysicsBoxes(boxes);
  var cfg = PIG_PHYSICS_CFG;
  var totalR = cfg.radius + cfg.skinWidth + (typeof margin === 'number' ? margin : 0.03);
  var fy = typeof floorY === 'number' ? floorY : 0;
  var pt = { x: tx, z: tz };
  var skipId = typeof skipSeatId === 'number' ? skipSeatId : -1;
  for (var it = 0; it < 3; it++) {
    var changed = false;
    for (var i = 0; i < norm.length; i++) {
      var b = norm[i];
      if (skipId >= 0 && b.seatId === skipId) continue;
      if (fy < b.minY - 0.18 || fy > b.maxY + 0.05) continue;
      var push = computeCircleBoxPush(pt.x, pt.z, b, totalR);
      if (push) {
        pt.x += push.nx * push.pen;
        pt.z += push.nz * push.pen;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return pt;
}

function isSegmentBlockedByBoxes(ax, az, bx, bz, floorY, boxes, pad, skipSeatId) {
  if (!boxes || !boxes.length) return false;
  var norm = normalizePhysicsBoxes(boxes);
  var fy = typeof floorY === 'number' ? floorY : 0;
  var rCheck = typeof pad === 'number' ? pad : (PIG_PHYSICS_CFG.radius + PIG_PHYSICS_CFG.skinWidth);
  var skipId = typeof skipSeatId === 'number' ? skipSeatId : -1;
  var len = Math.hypot(bx - ax, bz - az);
  var steps = Math.max(1, Math.ceil(len / 0.22));
  for (var s = 0; s <= steps; s++) {
    var t = s / steps;
    var sx = ax + (bx - ax) * t, sz = az + (bz - az) * t;
    for (var i = 0; i < norm.length; i++) {
      var b = norm[i];
      if (skipId >= 0 && b.seatId === skipId) continue;
      if (fy < b.minY - 0.18 || fy > b.maxY + 0.05) continue;
      if (computeCircleBoxPush(sx, sz, b, rCheck)) return true;
    }
  }
  return false;
}

function resolveCircleAabbSubstep(pos, vel, radius, skin, boxes, floorY, dbg, skipSeatId) {
  if (!boxes || !boxes.length) return false;
  var hitAny = false;
  var fy = typeof floorY === 'number' ? floorY : 0;
  var totalR = radius + skin;
  var iters = PIG_PHYSICS_CFG.solverIters;
  for (var it = 0; it < iters; it++) {
    var iterHit = false;
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (typeof skipSeatId === 'number' && skipSeatId >= 0 && b.seatId === skipSeatId) continue;
      if (fy < b.minY - 0.18 || fy > b.maxY + 0.05) continue;
      var push = computeCircleBoxPush(pos.x, pos.z, b, totalR);
      if (!push) continue;
      var nx = push.nx, nz = push.nz, pen = push.pen;
      // Depenetration: pos += n * (penetration + skinWidth tích hợp vào totalR)
      pos.x += nx * pen;
      pos.z += nz * pen;
      // Vector Slide: v' = v - n * dot(v, n) khi vận tốc đang đâm vào bề mặt
      var vn = vel.vx * nx + vel.vz * nz;
      if (vn < 0) {
        vel.vx -= nx * vn;
        vel.vz -= nz * vn;
      }
      if (dbg) {
        dbg.lastNormal = { x: Math.round(nx * 1000) / 1000, z: Math.round(nz * 1000) / 1000 };
        if (pen > dbg.maxPenetration) dbg.maxPenetration = Math.round(pen * 1000) / 1000;
      }
      iterHit = true;
      hitAny = true;
    }
    if (!iterHit) break;
  }
  return hitAny;
}

function stepCharacterControllerXZ(p, wx, wz, maxSpeed, dt, clampFn, boxesOpt, spatialHashOpt) {
  var cfg = PIG_PHYSICS_CFG;
  var dx = wx - p.x, dz = wz - p.z;
  var dist = Math.hypot(dx, dz);
  if (!p._dbg) p._dbg = { vx: 0, vz: 0, substeps: 1, maxPenetration: 0, lastNormal: null };
  p._dbg.maxPenetration = 0;
  p._dbg.lastNormal = null;

  if (dist < 0.001) {
    p.vx = 0; p.vz = 0;
    p._dbg.vx = 0; p._dbg.vz = 0; p._dbg.substeps = 1;
    return { x: p.x, z: p.z, dist: dist, moved: 0, stuck: false };
  }

  var ux = dx / dist, uz = dz / dist;
  var targetSpd = Math.min(maxSpeed, dist / Math.max(0.008, dt));
  var curVx = typeof p.vx === 'number' ? p.vx : ux * targetSpd;
  var curVz = typeof p.vz === 'number' ? p.vz : uz * targetSpd;
  // Phân tách vận tốc theo hướng tiến (gia tốc/giảm tốc mượt) & phương ngang (độ bám lề chống văng cua 90°)
  var vPara = curVx * ux + curVz * uz;
  var perpX = curVx - ux * vPara;
  var perpZ = curVz - uz * vPara;
  var latGrip = Math.exp(-42.0 * dt);
  perpX *= latGrip;
  perpZ *= latGrip;
  var stepAcc = (vPara < 0 ? cfg.decel * 1.8 : (dist < 0.25 ? cfg.decel : cfg.accel)) * dt;
  if (Math.abs(targetSpd - vPara) > stepAcc) {
    vPara += (targetSpd > vPara ? 1 : -1) * stepAcc;
  } else {
    vPara = targetSpd;
  }
  curVx = ux * vPara + perpX;
  curVz = uz * vPara + perpZ;

  // Không cho vượt quá đích trong 1 tick
  var spdNow = Math.hypot(curVx, curVz);
  if (spdNow * dt > dist && spdNow > 1e-6) {
    var scaleCap = dist / (spdNow * dt);
    curVx *= scaleCap; curVz *= scaleCap;
    spdNow = dist / dt;
  }

  var moveLen = spdNow * dt;
  var maxSubStep = 0.5 * cfg.radius; // <= 0.13m/substep -> 0% tunneling cả ở 15 FPS!
  var substeps = Math.max(1, Math.ceil(moveLen / maxSubStep));
  var subDt = dt / substeps;
  var pos = { x: p.x, z: p.z };
  var vel = { vx: curVx, vz: curVz };
  var startX = p.x, startZ = p.z;
  var candBoxes = spatialHashOpt
    ? querySpatialHash2D(spatialHashOpt, pos.x - cfg.radius - moveLen - 0.5, pos.z - cfg.radius - moveLen - 0.5, pos.x + cfg.radius + moveLen + 0.5, pos.z + cfg.radius + moveLen + 0.5)
    : (boxesOpt ? normalizePhysicsBoxes(boxesOpt) : null);

  var skipSId = (typeof p.pendingSeatId === 'number' && p.pendingSeatId >= 0) ? p.pendingSeatId : -1;
  for (var si = 0; si < substeps; si++) {
    pos.x += vel.vx * subDt;
    pos.z += vel.vz * subDt;
    if (candBoxes && candBoxes.length) {
      resolveCircleAabbSubstep(pos, vel, cfg.radius, cfg.skinWidth, candBoxes, p.y || 0, p._dbg, skipSId);
    }
    if (typeof clampFn === 'function') {
      var preX = pos.x, preZ = pos.z;
      var cl = clampFn(pos.x, pos.z);
      var px = cl.x - preX, pz = cl.z - preZ;
      var plen = Math.hypot(px, pz);
      if (plen > 0.0005) {
        var cnx = px / plen, cnz = pz / plen;
        var vnC = vel.vx * cnx + vel.vz * cnz;
        if (vnC < 0) {
          // Trượt dọc bề mặt tường clampFn theo công thức v' = v - n * dot(v, n)
          vel.vx -= cnx * vnC;
          vel.vz -= cnz * vnC;
          var sl = clampFn(cl.x + vel.vx * subDt * 0.5, cl.z + vel.vz * subDt * 0.5);
          pos.x = sl.x; pos.z = sl.z;
        } else {
          pos.x = cl.x; pos.z = cl.z;
        }
        p._dbg.lastNormal = { x: Math.round(cnx * 1000) / 1000, z: Math.round(cnz * 1000) / 1000 };
        if (plen > p._dbg.maxPenetration) p._dbg.maxPenetration = Math.round(plen * 1000) / 1000;
      } else {
        pos.x = cl.x; pos.z = cl.z;
      }
    }
  }

  p.vx = vel.vx; p.vz = vel.vz;
  p._dbg.vx = Math.round(vel.vx * 100) / 100;
  p._dbg.vz = Math.round(vel.vz * 100) / 100;
  p._dbg.substeps = substeps;

  var bestMoved = Math.hypot(pos.x - startX, pos.z - startZ);
  // Chuẩn LoL/PUBG: chỉ xoay đầu khi dịch chuyển thực > 8mm để không xoay vòng tại chỗ lúc chạm tường/dừng
  if (bestMoved > 0.008) {
    var stepYaw = Math.atan2(pos.x - startX, pos.z - startZ);
    var turnAlpha = 1 - Math.exp(-cfg.turnSpeed * dt);
    p.yaw = (typeof tpsLerpAngle === 'function') ? tpsLerpAngle(p.yaw || 0, stepYaw, turnAlpha) : stepYaw;
  }

  var expectedStep = Math.min(dist, maxSpeed * dt);
  if (bestMoved < 0.02 * expectedStep) {
    p._stuckTimer = (p._stuckTimer || 0) + dt;
  } else {
    p._stuckTimer = 0;
  }
  return { x: pos.x, z: pos.z, dist: dist, moved: bestMoved, stuck: (p._stuckTimer || 0) > 0.24, substeps: substeps };
}

function runFixedTimestepScene(st, rawDt, stepFn, renderFn) {
  var cfg = PIG_PHYSICS_CFG;
  var frameDt = Math.min(cfg.maxFrameTime, Math.max(0.0001, rawDt || cfg.fixedDt));
  st._fixedAcc = (typeof st._fixedAcc === 'number' && isFinite(st._fixedAcc)) ? st._fixedAcc + frameDt : frameDt;
  st._fpsSmooth = st._fpsSmooth ? (st._fpsSmooth * 0.9 + (1 / frameDt) * 0.1) : (1 / frameDt);

  var p = st.pig;
  var safetySteps = 0;
  while (st._fixedAcc >= cfg.fixedDt && safetySteps < 8) {
    if (p) {
      p._prevX = p.x; p._prevY = p.y || 0; p._prevZ = p.z; p._prevYaw = p.yaw || 0;
    }
    stepFn(st, cfg.fixedDt);
    st._fixedAcc -= cfg.fixedDt;
    safetySteps++;
  }
  if (safetySteps === 0 && p && typeof p._prevX !== 'number') {
    p._prevX = p.x; p._prevY = p.y || 0; p._prevZ = p.z; p._prevYaw = p.yaw || 0;
  }

  var alpha = Math.max(0, Math.min(1, st._fixedAcc / cfg.fixedDt));
  if (typeof renderFn === 'function') {
    if (p && typeof p._prevX === 'number') {
      var trueX = p.x, trueY = p.y || 0, trueZ = p.z, trueYaw = p.yaw || 0;
      p.x = p._prevX + (trueX - p._prevX) * alpha;
      p.y = p._prevY + (trueY - p._prevY) * alpha;
      p.z = p._prevZ + (trueZ - p._prevZ) * alpha;
      p.yaw = (typeof tpsLerpAngle === 'function') ? tpsLerpAngle(p._prevYaw, trueYaw, alpha) : trueYaw;
      renderFn(alpha);
      p.x = trueX; p.y = trueY; p.z = trueZ; p.yaw = trueYaw;
    } else {
      renderFn(alpha);
    }
  }
  if (typeof window !== 'undefined' && window.__tpsDebugPhysics && typeof postRN === 'function' && (!st._lastDbgPost || (st.t - st._lastDbgPost) > 0.12)) {
    st._lastDbgPost = st.t;
    var dbg = (p && p._dbg) ? p._dbg : { vx: 0, vz: 0, substeps: 1, maxPenetration: 0, lastNormal: null };
    postRN({
      type: 'PHYSICS_DEBUG',
      fps: Math.round(st._fpsSmooth || 60),
      substeps: dbg.substeps || 1,
      vx: dbg.vx || 0,
      vz: dbg.vz || 0,
      penetration: dbg.maxPenetration || 0,
      normal: dbg.lastNormal || null
    });
  }
}
`;
}
