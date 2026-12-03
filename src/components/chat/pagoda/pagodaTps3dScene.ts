/**
 * Ngôi Chùa Cổ Khép Kín Sâu Rộng, Quần Thể Phật To–Nhỏ, Thần Tiên Thánh & Nghi Lễ Tụng Kinh (Quyết định 267)
 * - Khép kín 100% mái ngói & kèo gỗ cổ ấm trầm trên 3 gian liên hoàn không cắt cảnh:
 *   1. 'garden' (Tiền Đường Mái Che Khép Kín, X ∈ [-7.2, 6.2], Z ∈ [0, 14.8], Y = 0, H = 6.2m):
 *      Cổng Tam Quan kín, Tượng Phật Di Lặc cười hoan hỉ (Custom VBO), Bát Hương Tiền Đường,
 *      Nhị Vị Hộ Pháp đứng gác 2 bên Tam Cấp, Hồ Sen Nội Viện & Chùa Một Cột, Kinh Các Bồ Đề.
 *   2. 'main_hall' (Đại Hùng Bảo Điện Hùng Vĩ, Z ∈ [14.8, 44.5], mở rộng X ∈ [-10.5, 10.5] từ Z >= 17.6, Y = 0.48, H = 9.6m):
 *      12 cột lim đỏ thếp vàng, 6 Custom Sculpted VBO Meshes (Đại Phật Tổ Như Lai 6.5m, Đài Sen Ngàn Cánh,
 *      Quan Thế Âm & Địa Tạng Vương 2 bên, Vách Vạn Phật 80 tượng nhỏ mạ vàng, Đại Lư Hương đồng tam túc chạm rồng + 19 nén nhang),
 *      12 Sư Thầy quỳ gõ mõ tụng kinh đồng nhịp, Thầy Đường Tăng & 3 đồ đệ Tây Du Ký, 8 Chư Vị La Hán / Tiên Thánh.
 *   3. 'east_corridor' & 'bell_tea' (Hành Lang Mái Che Đông & Nhà Chuông – Thiền Trà TÂM AN khép kín, Y = 0.36).
 * - Bảo toàn 100% Canvas2D fallback (renderPagodaTpsScene > 80 primitives, 0 NaN) & đường đi Test 182/186/189/193.
 */
export function buildPagodaTps3dSceneScript(): string {
  return String.raw`
/* ==================== 1. ĐỒ THỊ KHÔNG GIAN CỔ TỰ KHÉP KÍN 3 GIAN SÂU RỘNG (QĐ 267) ==================== */
var PAGODA_NAV_GRAPH = {
  zones: [
    { id: 'garden',        minX:  -7.2, maxX:  6.2, minZ:  0.0, maxZ: 14.8, floorY: 0.00 },
    { id: 'main_hall',     minX: -10.5, maxX: 10.5, minZ: 14.8, maxZ: 44.5, floorY: 0.48 },
    { id: 'east_corridor', minX:   5.8, maxX:  8.6, minZ: 14.8, maxZ: 17.6, floorY: 0.48 },
    { id: 'bell_tea',      minX:   6.2, maxX: 16.8, minZ:  5.6, maxZ: 14.8, floorY: 0.36 }
  ],
  ramps: [
    { id: 'tam_cap',       axis: 'z', minX: -2.0, maxX: 2.0, minZ: 14.0, maxZ: 15.4, zStart: 14.0, zEnd: 15.4, yStart: 0.00, yEnd: 0.48 },
    { id: 'bamboo_steps',  axis: 'x', minX:  5.6, maxX: 7.0, minZ: 10.4, maxZ: 13.0, xStart:  5.6, xEnd:  7.0, yStart: 0.00, yEnd: 0.36 },
    { id: 'corridor_step', axis: 'z', minX:  6.2, maxX: 8.4, minZ: 14.6, maxZ: 15.2, zStart: 14.6, zEnd: 15.2, yStart: 0.36, yEnd: 0.48 }
  ],
  edges: [
    {
      from: 'garden', to: 'main_hall',
      waypointsForward:  [{ x: 0.0, y: 0.00, z: 13.5 }, { x: 0.0, y: 0.48, z: 16.2 }],
      waypointsBackward: [{ x: 0.0, y: 0.48, z: 16.2 }, { x: 0.0, y: 0.00, z: 13.5 }]
    },
    {
      from: 'garden', to: 'bell_tea',
      waypointsForward:  [{ x: 5.2, y: 0.00, z: 11.7 }, { x: 7.4, y: 0.36, z: 11.7 }],
      waypointsBackward: [{ x: 7.4, y: 0.36, z: 11.7 }, { x: 5.2, y: 0.00, z: 11.7 }]
    },
    {
      from: 'main_hall', to: 'east_corridor',
      waypointsForward:  [{ x: 5.1, y: 0.48, z: 16.2 }, { x: 7.3, y: 0.48, z: 16.2 }],
      waypointsBackward: [{ x: 7.3, y: 0.48, z: 16.2 }, { x: 5.1, y: 0.48, z: 16.2 }]
    },
    {
      from: 'east_corridor', to: 'bell_tea',
      waypointsForward:  [{ x: 7.4, y: 0.48, z: 15.7 }, { x: 7.4, y: 0.36, z: 14.0 }],
      waypointsBackward: [{ x: 7.4, y: 0.36, z: 14.0 }, { x: 7.4, y: 0.48, z: 15.7 }]
    }
  ]
};

var PAGODA_NAV_CONFIG = {
  wallMargin: 0.38,
  outerBounds: { minX: -10.5, maxX: 16.8, minZ: -1.2, maxZ: 44.5, minY: 0.45, maxY: 9.1 },
  zones: PAGODA_NAV_GRAPH.zones,
  dividerWalls: [
    // Tường ngăn Tiền Đường <-> Chánh Điện (cửa Tam Cấp X ∈ [-2.0, 2.0])
    { axis: 'z', pos: 14.8, minSpan: -7.2, maxSpan: 6.2, minY: 0, maxY: 6.2, openings: [{ a1: -2.0, a2: 2.0, y1: 0, y2: 3.35 }] },
    // Tường ngăn Tiền Đường <-> Nhà Chuông (Cổng Vòm Tre Z ∈ [10.4, 13.0])
    { axis: 'x', pos: 6.2,  minSpan: 0.0,  maxSpan: 14.8, minY: 0, maxY: 6.2, openings: [{ a1: 10.4, a2: 13.0, y1: 0, y2: 2.65 }] },
    // Tường ngăn Tiền Sảnh Chánh Điện <-> Hành Lang Đông (Z ∈ [14.8, 17.6], cửa Đông Z ∈ [15.2, 17.2])
    { axis: 'x', pos: 5.8,  minSpan: 14.8, maxSpan: 17.6, minY: 0.48, maxY: 5.6, openings: [{ a1: 15.2, a2: 17.2, y1: 0.48, y2: 3.05 }] },
    // Tường ngăn Nhà Chuông <-> Hành Lang Đông (cửa Bắc Nhà Chuông X ∈ [6.4, 8.4])
    { axis: 'z', pos: 14.8, minSpan: 6.2,  maxSpan: 16.8, minY: 0.36, maxY: 4.5, openings: [{ a1: 6.4, a2: 8.4, y1: 0.36, y2: 2.85 }] },
    // Tường giật cấp mở rộng Đại Hùng Bảo Điện tại Z = 17.6 (cánh Tây X ∈ [-10.5, -5.8] & cánh Đông X ∈ [5.8, 10.5])
    { axis: 'z', pos: 17.6, minSpan: -10.5, maxSpan: -5.8, minY: 0.48, maxY: 9.6, openings: [] },
    { axis: 'z', pos: 17.6, minSpan:  5.8,  maxSpan: 10.5, minY: 0.48, maxY: 9.6, openings: [] },
    // Tường bao kín 100% toàn bộ 3 gian cổ tự
    { axis: 'z', pos: 0.0,   minSpan: -7.2,  maxSpan: 6.2,  minY: 0, maxY: 6.2, openings: [{ a1: -1.75, a2: 1.75, y1: 0, y2: 3.0 }] },
    { axis: 'x', pos: -7.2,  minSpan: 0.0,   maxSpan: 14.8, minY: 0, maxY: 6.2, openings: [] },
    { axis: 'x', pos: -5.8,  minSpan: 14.8,  maxSpan: 17.6, minY: 0, maxY: 6.2, openings: [] },
    { axis: 'x', pos: -10.5, minSpan: 17.6,  maxSpan: 44.5, minY: 0, maxY: 9.6, openings: [] },
    { axis: 'x', pos:  10.5, minSpan: 17.6,  maxSpan: 44.5, minY: 0, maxY: 9.6, openings: [] },
    { axis: 'z', pos:  44.5, minSpan: -10.5, maxSpan: 10.5, minY: 0, maxY: 9.6, openings: [] },
    { axis: 'z', pos:  5.6,  minSpan: 6.2,   maxSpan: 16.8, minY: 0, maxY: 4.5, openings: [] },
    { axis: 'x', pos:  8.6,  minSpan: 14.8,  maxSpan: 17.6, minY: 0, maxY: 4.2, openings: [] },
    { axis: 'x', pos: 16.8,  minSpan: 5.6,   maxSpan: 14.8, minY: 0, maxY: 4.5, openings: [] }
  ],
  camBoxes: [
    // Phật Đài Đại Phật Tổ Như Lai & Đại Hồng Chung & Đế Phật Di Lặc
    { x1: -7.8, y1: 0.48, z1: 38.2, x2: 7.8,  y2: 8.6, z2: 44.2 },
    { x1:  8.0, y1: 0.36, z1: 10.2, x2: 10.4, y2: 3.8, z2: 12.6 },
    { x1: -1.4, y1: 0.0,  z1: 8.6,  x2: 1.4,  y2: 3.2, z2: 10.6 }
  ]
};

// Khí quyển Cổ Tự Khép Kín Ấm Trầm, Ánh Nến Vàng Hổ Phách & Khói Trầm Huyền Ảo (QĐ 267)
var PAGODA_ATMOSPHERE = {
  clearColor: [0.14, 0.08, 0.05, 1.0],
  hemiLow:    [0.24, 0.14, 0.08],
  hemiHigh:   [0.64, 0.46, 0.26],
  sunDir:     [0.22, 0.84, -0.48],
  sunCol:     [0.98, 0.78, 0.44],
  wrapBias:   0.52,
  lights: [
    { pos: [ 0.0, 5.6, 39.2], col: [1.55, 1.12, 0.44] }, // Hào quang Đại Phật Tổ Như Lai 6.5m
    { pos: [ 0.0, 3.8, 34.4], col: [1.22, 0.76, 0.30] }, // Ánh nến & Đại Lư Hương tam túc
    { pos: [ 0.0, 5.2, 24.5], col: [1.02, 0.64, 0.28] }, // Đèn lồng lụa đỏ giữa Đại Hùng Bảo Điện
    { pos: [ 0.0, 3.6,  8.2], col: [1.10, 0.78, 0.36] }  // Ánh đèn ấm Tiền Đường Phật Di Lặc & Thiền Trà
  ],
  outdoorRect: [0.0, 0.0, 0.0, 0.0],
  fogCol:     [0.18, 0.10, 0.06],
  fogParams:  [20.0, 48.0, 0.38]
};

var PAGODA_OBSTACLES = [
  // Gian 1: Tiền Đường Mái Che (Hồ Sen Nội Viện cánh trái, Điện Phật Di Lặc giữa, Bát Hương Tiền Đường, Kinh Các cánh phải, 2 Hộ Pháp)
  { x1: -6.45, z1:  3.60, x2: -2.65, z2:  9.80 }, // Hồ Sen Nội Viện & Chùa Một Cột
  { x1:  3.45, z1:  3.80, x2:  5.35, z2:  6.40 }, // Tủ Kinh Các & Bồ Đề Nội Viện
  { x1: -1.35, z1:  8.55, x2:  1.35, z2: 10.65 }, // Bệ Tượng Phật Di Lặc Hoan Hỉ
  { x1: -0.62, z1:  7.05, x2:  0.62, z2:  8.10 }, // Bát Hương Tiền Đường
  { x1: -3.55, z1: 12.75, x2: -2.15, z2: 14.15 }, // Hộ Pháp Trái (Ông Thiện)
  { x1:  2.15, z1: 12.75, x2:  3.55, z2: 14.15 }, // Hộ Pháp Phải (Ông Ác)
  // Gian 2: Đại Hùng Bảo Điện (12 Cột Lim Đỏ tách khe thông thoáng khỏi Khu Sư Thầy ±5.48m — 0% bẫy kẹt!)
  { x1: -6.96, z1: 17.64, x2: -6.24, z2: 18.36 }, { x1:  6.24, z1: 17.64, x2:  6.96, z2: 18.36 },
  { x1: -6.96, z1: 22.14, x2: -6.24, z2: 22.86 }, { x1:  6.24, z1: 22.14, x2:  6.96, z2: 22.86 },
  { x1: -6.96, z1: 26.64, x2: -6.24, z2: 27.36 }, { x1:  6.24, z1: 26.64, x2:  6.96, z2: 27.36 },
  { x1: -6.96, z1: 31.14, x2: -6.24, z2: 31.86 }, { x1:  6.24, z1: 31.14, x2:  6.96, z2: 31.86 },
  { x1: -6.96, z1: 35.64, x2: -6.24, z2: 36.36 }, { x1:  6.24, z1: 35.64, x2:  6.96, z2: 36.36 },
  // 12 Cụm Sư Thầy Tụng Kinh tách riêng từng bục (Bồ Đoàn + Án Kinh, mở thông 2 lối ngang rộng 2.04m giữa các hàng — QĐ 309!)
  { x1: -5.56, z1: 22.74, x2: -4.64, z2: 24.10 }, { x1: -3.86, z1: 22.74, x2: -2.94, z2: 24.10 },
  { x1: -5.56, z1: 26.14, x2: -4.64, z2: 27.50 }, { x1: -3.86, z1: 26.14, x2: -2.94, z2: 27.50 },
  { x1: -5.56, z1: 29.54, x2: -4.64, z2: 30.90 }, { x1: -3.86, z1: 29.54, x2: -2.94, z2: 30.90 },
  { x1:  2.94, z1: 22.74, x2:  3.86, z2: 24.10 }, { x1:  4.64, z1: 22.74, x2:  5.56, z2: 24.10 },
  { x1:  2.94, z1: 26.14, x2:  3.86, z2: 27.50 }, { x1:  4.64, z1: 26.14, x2:  5.56, z2: 27.50 },
  { x1:  2.94, z1: 29.54, x2:  3.86, z2: 30.90 }, { x1:  4.64, z1: 29.54, x2:  5.56, z2: 30.90 },
  // 8 Bệ Gỗ Chư Vị La Hán hai cánh Đại Điện (X = ±8.95)
  { x1: -9.63, z1: 19.72, x2: -8.27, z2: 21.08 }, { x1:  8.27, z1: 19.72, x2:  9.63, z2: 21.08 },
  { x1: -9.63, z1: 24.72, x2: -8.27, z2: 26.08 }, { x1:  8.27, z1: 24.72, x2:  9.63, z2: 26.08 },
  { x1: -9.63, z1: 29.72, x2: -8.27, z2: 31.08 }, { x1:  8.27, z1: 29.72, x2:  9.63, z2: 31.08 },
  { x1: -9.63, z1: 34.72, x2: -8.27, z2: 36.08 }, { x1:  8.27, z1: 34.72, x2:  9.63, z2: 36.08 },
  { x1: -1.15, z1: 33.90, x2:  1.15, z2: 35.75 }, // Đại Lư Hương Đồng Tam Túc Chạm Rồng
  { x1: -7.90, z1: 38.00, x2:  7.90, z2: 44.20 }, // Đại Phật Đài (Phật Tổ Như Lai + Quan Âm + Địa Tạng)
  // Gian 3: Nhà Chuông & Thiền Trà
  { x1:  7.95, z1: 10.25, x2: 10.45, z2: 12.55 }, // Đại Hồng Chung
  { x1: 13.05, z1:  8.75, x2: 14.55, z2: 10.45 }  // Bàn Trà TÂM AN
];
PAGODA_NAV_GRAPH.dividerWalls = PAGODA_NAV_CONFIG.dividerWalls;
PAGODA_NAV_GRAPH.navBoxes = PAGODA_OBSTACLES;

function getPagodaSurfaceY(x, z, curY) {
  if (x >= -2.0 && x <= 2.0 && z >= 14.0 && z <= 15.4) {
    return Math.max(0, Math.min(0.48, ((z - 14.0) / 1.4) * 0.48));
  }
  if (x >= 5.6 && x <= 7.0 && z >= 10.4 && z <= 13.0) {
    return Math.max(0, Math.min(0.36, ((x - 5.6) / 1.4) * 0.36));
  }
  if (x >= 6.2 && x <= 8.4 && z >= 14.6 && z <= 15.2) {
    return 0.36 + Math.max(0, Math.min(1, (z - 14.6) / 0.6)) * 0.12;
  }
  if (x >= 6.2 && z <= 14.8) return 0.36;
  if (z >= 14.8) return 0.48;
  return 0.0;
}

function getPagodaZoneAt(x, z) {
  if (x >= 6.2 && z <= 14.8) return 'bell_tea';
  if (z >= 14.8 && z <= 17.6 && x >= 5.8) return 'east_corridor';
  if (z >= 14.8) return 'main_hall';
  return 'garden';
}

function createPagodaNpcs() {
  var list = [];
  // 1. 12 Sư Thầy Tụng Kinh Quỳ 2 Hàng Đối Xứng Trong Đại Hùng Bảo Điện (X = ±3.4, ±5.1; Z = 23.2, 26.6, 30.0)
  var chantRows = [23.2, 26.6, 30.0];
  var chantCols = [-5.1, -3.4, 3.4, 5.1];
  for (var ri = 0; ri < chantRows.length; ri++) {
    for (var ci = 0; ci < chantCols.length; ci++) {
      var isLead = (ri === 2 && Math.abs(chantCols[ci]) < 4.0);
      list.push({
        id: 'chant_monk_' + ri + '_' + ci,
        role: 'monk_chant',
        shirt: '#B45309',
        hair: '#C29B70',
        carryProp: isLead ? 'mallet' : 'none',
        x: chantCols[ci], y: 0.48, z: chantRows[ri],
        yaw: 0, state: 'SIT', seated: true, moving: false,
        timer: 99, stepIdx: 0, phase: (ri * 4 + ci) * 0.35, pts: null
      });
    }
  }

  // 2. Thầy Đường Tăng (Đường Tam Tạng) & 3 Đồ Đệ Tây Du Ký Hành Lễ Trước Đại Phật Đài
  list.push({
    id: 'duong_tang', role: 'duong_tang', shirt: '#B91C1C', hair: '#C29B70', carryProp: 'khakkhara',
    x: -1.85, y: 0.48, z: 32.8, yaw: 0.22, state: 'STAND', seated: false, moving: false, timer: 99, stepIdx: 0, phase: 0.1, pts: null
  });
  list.push({
    id: 'ton_ngo_khong', role: 'ton_ngo_khong', shirt: '#D97706', hair: '#92400E', carryProp: 'ruyi_staff',
    x: -3.25, y: 0.48, z: 33.4, yaw: 0.35, state: 'STAND', seated: false, moving: false, timer: 99, stepIdx: 0, phase: 0.5, pts: null
  });
  list.push({
    id: 'tru_bat_gioi', role: 'tru_bat_gioi', shirt: '#1F2937', hair: '#1C1917', carryProp: 'rake',
    x: 1.95, y: 0.48, z: 32.8, yaw: -0.22, state: 'STAND', seated: false, moving: false, timer: 99, stepIdx: 0, phase: 0.9, pts: null
  });
  list.push({
    id: 'sa_tang', role: 'sa_tang', shirt: '#581C87', hair: '#292524', carryProp: 'crescent_staff',
    x: 3.35, y: 0.48, z: 33.4, yaw: -0.35, state: 'STAND', seated: false, moving: false, timer: 99, stepIdx: 0, phase: 1.3, pts: null
  });

  // 3. 8 Chư Vị La Hán / Tiên Thánh Ngự Trang Nghiêm Dọc 2 Bên Tường Đại Hùng Bảo Điện
  var sageZs = [20.4, 25.4, 30.4, 35.4];
  var sageCols = ['#E2E8F0', '#FDE68A', '#CCFBF1', '#FED7AA'];
  for (var si = 0; si < sageZs.length; si++) {
    list.push({
      id: 'arhat_left_' + si, role: 'arhat_sage', shirt: sageCols[si], hair: '#F8FAFC', carryProp: si % 2 === 0 ? 'whisk' : 'none',
      x: -8.95, y: 0.72, z: sageZs[si], yaw: Math.PI * 0.5, state: 'STAND', seated: false, moving: false, timer: 99, stepIdx: 0, phase: si * 0.6, pts: null
    });
    list.push({
      id: 'arhat_right_' + si, role: 'arhat_sage', shirt: sageCols[(si + 2) % 4], hair: '#F8FAFC', carryProp: si % 2 === 1 ? 'whisk' : 'none',
      x: 8.95, y: 0.72, z: sageZs[si], yaw: -Math.PI * 0.5, state: 'STAND', seated: false, moving: false, timer: 99, stepIdx: 0, phase: si * 0.6 + 0.4, pts: null
    });
  }

  // 4. 4 Nhà Sư & Phật Tử Hành Hương Liên Hoàn Giữa Tiền Đường ↔ Đại Điện ↔ Nhà Chuông Thiền Trà
  list.push({
    id: 'garden_monk', role: 'monk', shirt: '#D97706', hair: '#C29B70', carryProp: 'none',
    x: 2.15, y: 0.0, z: 4.8, yaw: 0, state: 'WALK', timer: 0, stepIdx: 0, phase: 0.4,
    pts: [
      { x: 2.15, y: 0.0, z: 3.4 },
      { x: 2.15, y: 0.0, z: 11.4 },
      { x: 2.15, y: 0.0, z: 11.4, wait: 2.2, yaw: -Math.PI * 0.5 },
      { x: 2.15, y: 0.0, z: 3.4 }
    ]
  });
  list.push({
    id: 'corridor_monk', role: 'monk', shirt: '#B45309', hair: '#C29B70', carryProp: 'none',
    x: 7.4, y: 0.48, z: 16.2, yaw: -Math.PI * 0.5, state: 'WALK', timer: 0, stepIdx: 1, phase: 1.2,
    pts: [
      { x: 3.4, y: 0.48, z: 16.2 },
      { x: 7.4, y: 0.48, z: 16.2 },
      { x: 7.4, y: 0.36, z: 12.2 },
      { x: 9.2, y: 0.36, z: 9.4, wait: 3.0, yaw: 0 },
      { x: 7.4, y: 0.36, z: 12.2 },
      { x: 7.4, y: 0.48, z: 16.2 }
    ]
  });
  list.push({
    id: 'hall_worshipper', role: 'worshipper', shirt: '#64748B', hair: '#1C1917', carryProp: 'none',
    x: -1.65, y: 0.48, z: 20.6, yaw: 0, state: 'WALK', timer: 0, stepIdx: 0, phase: 2.1,
    pts: [
      { x: -1.65, y: 0.48, z: 19.2 },
      { x: -1.65, y: 0.48, z: 31.2, wait: 3.6, yaw: 0.2 },
      { x:  1.65, y: 0.48, z: 31.2, wait: 3.2, yaw: -0.2 },
      { x:  1.65, y: 0.48, z: 19.2 }
    ]
  });
  list.push({
    id: 'tea_master', role: 'monk', shirt: '#B45309', hair: '#C29B70', carryProp: 'none',
    x: 15.05, y: 0.36, z: 9.6, yaw: -Math.PI * 0.5, state: 'SIT', seated: true, moving: false, timer: 99, stepIdx: 0, phase: 0.8, pts: null
  });
  return list;
}

function createPagodaTpsState() {
  var npcs = createPagodaNpcs();
  var smokeParticles = [];
  // 24 làn khói trầm tại Đại Lư Hương Chánh Điện (Z=34.8) & 10 làn tại Bát Hương Tiền Đường (Z=7.55)
  for (var i = 0; i < 24; i++) {
    smokeParticles.push({
      x: ((i % 5) - 2) * 0.14,
      y: 2.05 + (i / 24) * 2.6,
      z: 34.80 + ((i % 3) - 1) * 0.10,
      baseY: 2.05, maxY: 4.85,
      phase: i * 0.42
    });
  }
  for (var j = 0; j < 10; j++) {
    smokeParticles.push({
      x: ((j % 3) - 1) * 0.10,
      y: 1.35 + (j / 10) * 1.5,
      z: 7.55 + ((j % 2) - 0.5) * 0.08,
      baseY: 1.35, maxY: 3.05,
      phase: j * 0.65 + 2.0
    });
  }

  return {
    zone: 'garden',
    pig: {
      x: 0.25, y: 0.0, z: 3.4, yaw: 0.0,
      targetX: 0.25, targetZ: 3.4,
      waypoints: [],
      walking: false,
      seated: false,
      chanting: false,
      seatChairId: -1,
      pendingSeatId: -1,
      pendingAction: null,
      eating: false
    },
    npcs: npcs,
    smokeParticles: smokeParticles,
    incenseGlow: 0,
    bellRingTimer: 0,
    bellSwingPhase: 0,
    chantBeat: 0,
    soundEvent: null,
    exitFade: 0,
    exiting: false,
    ripples: [],
    t: 0
  };
}

function clampPagodaWalkPos(st, x, z, curY) {
  var nx = x, nz = z;
  var pad = 0.24;
  var curZone = getPagodaZoneAt(st.pig ? st.pig.x : x, st.pig ? st.pig.z : z);

  // Biên ngoài cổ tự khép kín 3 gian
  if (nz < 0.65) nz = 0.65;
  if (nz > 44.1) nz = 44.1;
  if (nx > 16.8 - pad) nz < 14.8 ? (nx = 16.8 - pad) : null;
  if (nx > 16.8 - pad) nx = 16.8 - pad;
  if (nz < 14.8) {
    if (nx < -7.2 + pad) nx = -7.2 + pad;
  } else if (nz < 17.6) {
    if (nx < -5.8 + pad) nx = -5.8 + pad;
    if (nx >  8.6 - pad) nx =  8.6 - pad;
  } else {
    if (nx < -10.5 + pad) nx = -10.5 + pad;
    if (nx >  10.5 - pad) nx =  10.5 - pad;
  }

  if (nz < 5.6 + pad && nx > 6.2 - pad) {
    if (curZone === 'bell_tea') nz = 5.6 + pad;
    else nx = 6.2 - pad;
  }
  if (nz > 14.8 - pad && nz < 17.6 && nx > 8.6 - pad) {
    if (curZone === 'bell_tea') nz = 14.8 - pad;
    else nx = 8.6 - pad;
  }
  if (curZone === 'east_corridor' && nz > 17.6 - pad) {
    nz = 17.6 - pad;
  }

  // Tường ngăn Tiền Đường <-> Chánh Điện (Z = 14.8), mở tại cửa Tam Cấp X ∈ [-2.0, 2.0]
  if (nx < 5.8 && Math.abs(nz - 14.8) < pad && Math.abs(nx) > 2.0 - pad) {
    nz = (st.pig && st.pig.z >= 14.8) ? (14.8 + pad) : (14.8 - pad);
  }
  // Tường ngăn Tiền Đường <-> Nhà Chuông (X = 6.2), mở tại Cổng Vòm Tre Z ∈ [10.4, 13.0]
  if (nz < 14.8 && Math.abs(nx - 6.2) < pad && (nz < 10.4 + pad || nz > 13.0 - pad)) {
    nx = (st.pig && st.pig.x >= 6.2) ? (6.2 + pad) : (6.2 - pad);
  }
  // Tường ngăn Tiền Sảnh Chánh Điện <-> Hành Lang Đông (X = 5.8, Z ∈ [14.8, 17.6]), mở rộng hơn ngưỡng raycast 0.20m để 0% sượt mép!
  if (nz >= 14.8 && nz <= 17.6 && Math.abs(nx - 5.8) < pad && (nz < 15.2 + 0.16 || nz > 17.2 - 0.16)) {
    nx = (st.pig && st.pig.x >= 5.8) ? (5.8 + pad) : (5.8 - pad);
  }
  // Tường ngăn Nhà Chuông <-> Hành Lang Đông (Z = 14.8), mở rộng X ∈ [6.4, 8.4]
  if (nx >= 6.2 && Math.abs(nz - 14.8) < pad && (nx < 6.42 || nx > 8.38)) {
    nz = (st.pig && st.pig.z >= 14.8) ? (14.8 + pad) : (14.8 - pad);
  }

  // Chặn va chạm AABB vật thể trong chùa
  for (var i = 0; i < PAGODA_OBSTACLES.length; i++) {
    var b = PAGODA_OBSTACLES[i];
    if (nx > b.x1 - pad && nx < b.x2 + pad && nz > b.z1 - pad && nz < b.z2 + pad) {
      var dl = Math.abs(nx - (b.x1 - pad)), dr = Math.abs(nx - (b.x2 + pad));
      var dt = Math.abs(nz - (b.z1 - pad)), db = Math.abs(nz - (b.z2 + pad));
      var m = Math.min(dl, dr, dt, db);
      if (m === dl) nx = b.x1 - pad;
      else if (m === dr) nx = b.x2 + pad;
      else if (m === dt) nz = b.z1 - pad;
      else nz = b.z2 + pad;
    }
  }
  return { x: nx, z: nz };
}

function segHitsPagodaBox(ax, az, bx, bz, b, pad) {
  var x1 = b.x1 - pad, x2 = b.x2 + pad, z1 = b.z1 - pad, z2 = b.z2 + pad;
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

function insertPagodaObstacleDetours(startX, startZ, wps) {
  if (typeof findGridFloorPath === 'function') {
    var gridOut = [];
    var cur = { x: startX, y: getPagodaSurfaceY(startX, startZ, 0), z: startZ };
    var hallObs = PAGODA_OBSTACLES.concat([
      { x1: -10.5, z1: 14.8, x2: -5.8, z2: 17.6 },
      { x1:   5.8, z1: 14.8, x2: 10.5, z2: 17.6 }
    ]);
    for (var wi = 0; wi < wps.length; wi++) {
      var wp = wps[wi];
      var fy = typeof wp.y === 'number' ? wp.y : getPagodaSurfaceY(wp.x, wp.z, 0);
      var curInCorridor = (cur.z >= 14.75 && cur.z <= 17.65 && cur.x >= 5.8);
      var wpInMainHall = (wp.z >= 14.75) && ((wp.z > 17.65) || (wp.x < 5.8));
      var curInMainHallOnly = (cur.z >= 14.75) && ((cur.z > 17.65) || (cur.x < 5.8));
      var wpInCorridor = (wp.z >= 14.75 && wp.z <= 17.65 && wp.x >= 5.8);
      if (curInCorridor && wpInMainHall) {
        var portalH = { x: 5.2, y: 0.48, z: 16.2 };
        gridOut.push(portalH);
        cur = portalH;
      } else if (curInMainHallOnly && wpInCorridor) {
        var segToDoor = findGridFloorPath({ minX: -10.20, maxX: 10.20, minZ: 15.05, maxZ: 44.00 }, hallObs, cur, { x: 5.2, y: 0.48, z: 16.2 }, 0.48, 0.24, 0.40);
        for (var dsi = 0; dsi < segToDoor.length; dsi++) gridOut.push({ x: segToDoor[dsi].x, y: 0.48, z: segToDoor[dsi].z });
        cur = { x: 5.2, y: 0.48, z: 16.2 };
      }
      var bounds = null, useObs = PAGODA_OBSTACLES;
      if (cur.z <= 14.85 && wp.z <= 14.85) {
        if (cur.x <= 6.25 && wp.x <= 6.25) {
          bounds = { minX: -6.95, maxX: 5.95, minZ: 0.70, maxZ: 14.55 };
        } else if (cur.x >= 6.15 && wp.x >= 6.15) {
          bounds = { minX: 6.45, maxX: 16.50, minZ: 5.85, maxZ: 14.55 };
        }
      } else if (cur.z >= 14.75 && wp.z >= 14.75) {
        var curInMainHall = (cur.z >= 17.6) || (cur.x < 5.8);
        var wpInMainHall2 = (wp.z >= 17.6) || (wp.x < 5.8);
        if (curInMainHall && wpInMainHall2) {
          bounds = { minX: -10.20, maxX: 10.20, minZ: 15.05, maxZ: 44.00 };
          useObs = hallObs;
        }
      }
      if (bounds) {
        var seg = findGridFloorPath(bounds, useObs, cur, wp, fy, 0.24, 0.40);
        for (var si = 0; si < seg.length; si++) {
          var spt = seg[si];
          gridOut.push({ x: spt.x, y: getPagodaSurfaceY(spt.x, spt.z, fy), z: spt.z });
        }
      } else {
        gridOut.push(wp);
      }
      cur = wp;
    }
    return gridOut;
  }
  var out = [];
  var cx = startX, cz = startZ;
  var margin = 0.56;
  for (var wi = 0; wi < wps.length; wi++) {
    var wp = wps[wi];
    for (var iter = 0; iter < 4; iter++) {
      var hitBox = null;
      for (var bi = 0; bi < PAGODA_OBSTACLES.length; bi++) {
        if (segHitsPagodaBox(cx, cz, wp.x, wp.z, PAGODA_OBSTACLES[bi], 0.34)) {
          hitBox = PAGODA_OBSTACLES[bi];
          break;
        }
      }
      if (!hitBox) break;
      var corners = [
        { x: hitBox.x1 - margin, z: hitBox.z1 - margin },
        { x: hitBox.x2 + margin, z: hitBox.z1 - margin },
        { x: hitBox.x1 - margin, z: hitBox.z2 + margin },
        { x: hitBox.x2 + margin, z: hitBox.z2 + margin }
      ];
      var bestC = null, bestLen = 99999;
      for (var ci = 0; ci < corners.length; ci++) {
        var c = corners[ci];
        if (Math.abs(c.x - 6.2) < 0.3 && c.z < 14.8 && (c.z < 10.4 || c.z > 13.0)) continue;
        if (c.x < -10.1 || c.x > 16.45 || c.z < 0.7 || c.z > 43.8) continue;
        if (Math.hypot(c.x - cx, c.z - cz) < 0.22) continue;
        var seenPg = Math.hypot(c.x - startX, c.z - startZ) < 0.45;
        for (var oig = 0; oig < out.length && !seenPg; oig++) {
          if (Math.hypot(c.x - out[oig].x, c.z - out[oig].z) < 0.45) seenPg = true;
        }
        if (seenPg) continue;
        var blocked = false;
        for (var j = 0; j < PAGODA_OBSTACLES.length; j++) {
          if (segHitsPagodaBox(cx, cz, c.x, c.z, PAGODA_OBSTACLES[j], 0.18)) { blocked = true; break; }
        }
        if (blocked) continue;
        var stillHits = segHitsPagodaBox(c.x, c.z, wp.x, wp.z, hitBox, 0.34) ? 40 : 0;
        var len = stillHits + Math.hypot(c.x - cx, c.z - cz) + Math.hypot(wp.x - c.x, wp.z - c.z);
        if (len < bestLen) { bestLen = len; bestC = c; }
      }
      if (!bestC) break;
      out.push({ x: bestC.x, y: getPagodaSurfaceY(bestC.x, bestC.z, wp.y || 0), z: bestC.z });
      cx = bestC.x; cz = bestC.z;
    }
    out.push(wp);
    cx = wp.x; cz = wp.z;
  }
  return out;
}

function planPagodaRealtimePath(st, tx, targetFloorY, tz, pendingAction) {
  var p = st.pig;
  // Seated Auto-Stand: chạm sàn/vật thể khi đang ngồi trà hoặc quỳ tụng kinh lập tức đứng dậy!
  p.seated = false;
  p.chanting = false;
  p.eating = false;
  if (!pendingAction) {
    if (typeof projectTargetOutOfColliders === 'function') {
      var pgProjObs = PAGODA_OBSTACLES.concat(typeof buildDividerWallColliders === 'function' ? buildDividerWallColliders(PAGODA_NAV_CONFIG.dividerWalls, 0.04) : []);
      var pgProj = projectTargetOutOfColliders(tx, tz, targetFloorY || 0, pgProjObs, 0.03);
      tx = pgProj.x; tz = pgProj.z;
    }
    var clPg = clampPagodaWalkPos(st, tx, tz, targetFloorY || 0);
    tx = clPg.x; tz = clPg.z;
  }

  if (typeof planNavGraphRealtimePath === 'function') {
    planNavGraphRealtimePath(PAGODA_NAV_GRAPH, st, tx, targetFloorY, tz, {
      seatChairId: -1,
      pendingAction: pendingAction || null
    });
    p.waypoints = insertPagodaObstacleDetours(p.x, p.z, p.waypoints || []);
    if (p.waypoints.length > 0) {
      p.targetX = p.waypoints[0].x;
      p.targetZ = p.waypoints[0].z;
    }
    return;
  }
  p.pendingAction = pendingAction || null;
  p.waypoints = insertPagodaObstacleDetours(p.x, p.z, [{ x: tx, y: targetFloorY || 0, z: tz }]);
  p.targetX = p.waypoints[0].x;
  p.targetZ = p.waypoints[0].z;
  p.walking = true;
}

function runPagodaContextAction(st, actionId) {
  if (!st || !actionId) return;
  var p = st.pig;
  if (actionId === 'offer_incense') {
    st.incenseGlow = 5.5;
    st.soundEvent = 'chime';
    p.yaw = 0;
    p.walking = false;
  } else if (actionId === 'join_chant') {
    p.x = 0.0; p.y = 0.48; p.z = 27.8;
    p.yaw = 0;
    p.seated = true; p.chanting = true; p.walking = false; p.eating = false;
    st.soundEvent = 'chime';
  } else if (actionId === 'ring_bell') {
    st.bellRingTimer = 4.6;
    st.bellSwingPhase = 0;
    st.soundEvent = 'bell';
    p.yaw = Math.atan2(9.2 - p.x, 11.4 - p.z);
    p.walking = false;
  } else if (actionId === 'sit_tea') {
    p.x = 12.55; p.y = 0.36; p.z = 9.6;
    p.yaw = Math.PI * 0.5;
    p.seated = true; p.chanting = false; p.walking = false; p.eating = false;
  } else if (actionId === 'sip_tea') {
    p.eating = true;
  } else if (actionId === 'exit_pagoda') {
    st.exiting = true;
  }
}

function stepPagodaNpcs(st, dt) {
  if (!st.npcs) return;
  for (var i = 0; i < st.npcs.length; i++) {
    var n = st.npcs[i];
    if (!n.pts || n.state === 'SIT' || n.state === 'STAND') {
      n.moving = false;
      continue;
    }
    if (n.timer > 0) {
      n.timer -= dt;
      n.moving = false;
      continue;
    }
    n.moving = true;
    var tgt = n.pts[(n.stepIdx + 1) % n.pts.length];
    var dx = tgt.x - n.x, dz = tgt.z - n.z;
    var d = Math.hypot(dx, dz);
    if (d < 0.10) {
      n.x = tgt.x; n.z = tgt.z;
      n.y = typeof tgt.y === 'number' ? tgt.y : getPagodaSurfaceY(n.x, n.z, n.y);
      n.stepIdx = (n.stepIdx + 1) % n.pts.length;
      if (tgt.wait) {
        n.timer = tgt.wait;
        n.yaw = typeof tgt.yaw === 'number' ? tgt.yaw : n.yaw;
        n.moving = false;
      }
    } else {
      var spd = Math.min(d, 1.15 * dt);
      n.x += (dx / d) * spd;
      n.z += (dz / d) * spd;
      n.y = getPagodaSurfaceY(n.x, n.z, n.y);
      n.yaw = Math.atan2(dx, dz);
    }
  }
}

function stepPagodaTps(st, dt) {
  st.t += dt;
  st._lastDt = dt;
  st.chantBeat = Math.floor(st.t / 0.78);
  var p = st.pig;

  stepPagodaNpcs(st, dt);

  for (var si = 0; si < st.smokeParticles.length; si++) {
    var sp = st.smokeParticles[si];
    sp.y += dt * 0.44;
    if (sp.y > (sp.maxY || 4.6)) sp.y = sp.baseY || 2.05;
  }

  if (!p.seated && p.walking) {
    var curWp = (p.waypoints && p.waypoints.length > 0) ? p.waypoints[0] : { x: p.targetX, z: p.targetZ };
    var dx = curWp.x - p.x, dz = curWp.z - p.z;
    var dist = Math.hypot(dx, dz);
    if (dist < 0.10) {
      p.x = curWp.x; p.z = curWp.z;
      if (p.waypoints && p.waypoints.length > 0) p.waypoints.shift();
      if (p.waypoints && p.waypoints.length > 0) {
        p.targetX = p.waypoints[0].x;
        p.targetZ = p.waypoints[0].z;
      } else {
        p.walking = false;
        p.vx = 0; p.vz = 0;
        if (p._dbg) { p._dbg.vx = 0; p._dbg.vz = 0; p._dbg.maxPenetration = 0; p._dbg.lastNormal = null; }
        if (p.pendingAction) {
          runPagodaContextAction(st, p.pendingAction);
          p.pendingAction = null;
        }
      }
    } else {
      var onRamp = (p.y > 0.02 && p.y < 0.46);
      var speedPg = onRamp ? 2.6 : 3.8;
      if (typeof slidePigStep === 'function') {
        var pgObs = PAGODA_OBSTACLES.concat(typeof buildDividerWallColliders === 'function' ? buildDividerWallColliders(PAGODA_NAV_CONFIG.dividerWalls, 0.04) : []);
        var stpPg = slidePigStep(p, curWp.x, curWp.z, speedPg, dt, function(cx, cz) {
          return clampPagodaWalkPos(st, cx, cz, p.y);
        }, pgObs);
        p.x = stpPg.x; p.z = stpPg.z;
        if (stpPg.stuck) {
          if (p.waypoints && p.waypoints.length > 0) p.waypoints.shift();
          if (!p.waypoints || p.waypoints.length === 0) {
            p.walking = false; p.pendingAction = null;
            p.vx = 0; p.vz = 0;
            if (p._dbg) { p._dbg.vx = 0; p._dbg.vz = 0; }
          }
          p._stuckTimer = 0;
        }
      } else {
        var spd = Math.min(dist, speedPg * dt);
        var next = clampPagodaWalkPos(st, p.x + (dx / dist) * spd, p.z + (dz / dist) * spd, p.y);
        var moved = Math.hypot(next.x - p.x, next.z - p.z);
        p.x = next.x; p.z = next.z;
        var tyaw = Math.atan2(dx, dz);
        p.yaw = (typeof tpsLerpAngle === 'function') ? tpsLerpAngle(p.yaw || 0, tyaw, Math.min(1, dt * 12)) : tyaw;
        if (moved < 0.002 && p.waypoints && p.waypoints.length <= 1) p.walking = false;
      }
    }
  }

  p.y = getPagodaSurfaceY(p.x, p.z, p.y);
  st.zone = getPagodaZoneAt(p.x, p.z);

  if (st.incenseGlow > 0) st.incenseGlow = Math.max(0, st.incenseGlow - dt);
  if (st.bellRingTimer > 0) {
    st.bellRingTimer = Math.max(0, st.bellRingTimer - dt);
    st.bellSwingPhase += dt * 7.5;
  }
  if (st.exiting) st.exitFade = Math.min(1, st.exitFade + dt * 4.2);

  for (var ri = st.ripples.length - 1; ri >= 0; ri--) {
    st.ripples[ri].t += dt;
    if (st.ripples[ri].t > 0.75) st.ripples.splice(ri, 1);
  }
}

/* ==================== 2. RAYCAST 3D ĐA GIAN + BẬC ĐÁ + ĐẠO CỤ THIÊNG LIÊNG ==================== */
function pagodaRaySphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, rad) {
  var ocx = cx - ox, ocy = cy - oy, ocz = cz - oz;
  var proj = ocx * dx + ocy * dy + ocz * dz;
  if (proj < 0.2 || proj > 42) return -1;
  var d2 = (ocx * ocx + ocy * ocy + ocz * ocz) - proj * proj;
  return d2 <= rad * rad ? proj : -1;
}

function pickPagodaTarget3D(cam, st, sx, sy) {
  var nx = (sx - cam.vw * 0.5) / (cam.focal || 400);
  var ny = (cam.vh * 0.5 - sy) / (cam.focal || 400);
  var dx = cam.F.x + cam.R.x * nx + cam.U.x * ny;
  var dy = cam.F.y + cam.R.y * nx + cam.U.y * ny;
  var dz = cam.F.z + cam.R.z * nx + cam.U.z * ny;
  var dl = Math.hypot(dx, dy, dz) || 1;
  dx /= dl; dy /= dl; dz /= dl;
  var ox = cam.pos.x, oy = cam.pos.y, oz = cam.pos.z;

  // 1. Raycast 3 cụm Bậc Đá (rayRampQuad)
  var bestRamp = null;
  if (typeof rayRampQuad === 'function') {
    for (var ri = 0; ri < PAGODA_NAV_GRAPH.ramps.length; ri++) {
      var rh = rayRampQuad(ox, oy, oz, dx, dy, dz, PAGODA_NAV_GRAPH.ramps[ri]);
      if (rh && (!bestRamp || rh.t < bestRamp.t)) bestRamp = rh;
    }
  }

  // 2. Sàn đa cao độ — chọn giao điểm GẦN CAMERA NHẤT (smallest t) để đi tới/lui mọi gian không bắn xuyên tường!
  var floorHit = null, floorT = 999;
  if (dy < -0.02) {
    var tMain = (0.48 - oy) / dy;
    if (tMain > 0.2 && tMain < 46) {
      var xm = ox + dx * tMain, zm = oz + dz * tMain;
      var inVest = (xm >= -5.8 && xm <= 5.8 && zm >= 14.8 && zm <= 17.6);
      var inWide = (xm >= -10.5 && xm <= 10.5 && zm >= 17.6 && zm <= 44.5);
      var inCorr = (xm >= 5.8 && xm <= 8.6 && zm >= 15.2 && zm <= 17.6);
      if ((inVest || inWide || inCorr) && tMain < floorT) {
        floorT = tMain;
        floorHit = { kind: 'floor', x: xm, y: 0.48, z: zm, pendingAction: null };
      }
    }
    var tBell = (0.36 - oy) / dy;
    if (tBell > 0.2 && tBell < 32 && tBell < floorT) {
      var xb = ox + dx * tBell, zb = oz + dz * tBell;
      if (xb >= 6.2 && xb <= 16.8 && zb >= 5.6 && zb <= 14.8) {
        floorT = tBell;
        floorHit = { kind: 'floor', x: xb, y: 0.36, z: zb, pendingAction: null };
      }
    }
    var tGar = (0.0 - oy) / dy;
    if (tGar > 0.2 && tGar < 32 && tGar < floorT) {
      var xg = ox + dx * tGar, zg = oz + dz * tGar;
      if (xg >= -7.2 && xg <= 6.2 && zg >= 0.0 && zg <= 14.8) {
        floorT = tGar;
        floorHit = { kind: 'floor', x: xg, y: 0.0, z: zg, pendingAction: null };
      }
    }
  }

  // 3. Chạm Bất Kỳ Bức Tường Ngoài & Nội Thất Chùa (bao gồm Z=17.6, Z=14.8, X=6.2/5.8/8.6 — không đứng im hay bắn xuyên tường!)
  var pagodaWalls = [
    { axis: 'x', pos: -7.2, minSpan: 0.0, maxSpan: 14.8, minY: 0.0, maxY: 6.2, floorY: 0.0, inwardSign: 1, minClamp: 0.5, maxClamp: 14.2 },
    { axis: 'x', pos:  6.2, minSpan: 0.0, maxSpan: 10.4, minY: 0.0, maxY: 6.2, floorY: 0.0, inwardSign: -1, minClamp: 0.5, maxClamp: 10.3 },
    { axis: 'x', pos:  6.2, minSpan: 13.0, maxSpan: 14.8, minY: 0.0, maxY: 6.2, floorY: 0.0, inwardSign: -1, minClamp: 13.0, maxClamp: 14.4 },
    { axis: 'z', pos:  0.0, minSpan: -7.2, maxSpan: 6.2, minY: 0.0, maxY: 6.2, floorY: 0.0, inwardSign: 1, minClamp: -6.6, maxClamp: 5.6 },
    { axis: 'z', pos: 14.8, minSpan: -7.2, maxSpan: -2.0, minY: 0.0, maxY: 6.2, floorY: 0.0, inwardSign: -1, minClamp: -6.6, maxClamp: -2.0 },
    { axis: 'z', pos: 14.8, minSpan:  2.0, maxSpan:  5.8, minY: 0.0, maxY: 6.2, floorY: 0.0, inwardSign: -1, minClamp:  2.0, maxClamp:  5.5 },
    { axis: 'z', pos: 14.8, minSpan:  8.4, maxSpan: 16.8, minY: 0.36, maxY: 4.8, floorY: 0.36, inwardSign: -1, minClamp: 8.4, maxClamp: 16.2 },
    { axis: 'x', pos: 16.8, minSpan: 5.6, maxSpan: 14.8, minY: 0.36, maxY: 4.8, floorY: 0.36, inwardSign: -1, minClamp: 6.0, maxClamp: 14.2 },
    { axis: 'z', pos:  5.6, minSpan: 6.2, maxSpan: 16.8, minY: 0.36, maxY: 4.8, floorY: 0.36, inwardSign: 1, minClamp: 6.6, maxClamp: 16.2 },
    { axis: 'x', pos:  8.6, minSpan: 14.8, maxSpan: 17.6, minY: 0.48, maxY: 4.5, floorY: 0.48, inwardSign: -1, minClamp: 15.1, maxClamp: 17.2 },
    { axis: 'x', pos:  5.8, minSpan: 14.8, maxSpan: 15.2, minY: 0.48, maxY: 5.6, floorY: 0.48, inwardSign: 1, minClamp: 14.9, maxClamp: 15.2 },
    { axis: 'x', pos:  5.8, minSpan: 17.2, maxSpan: 17.6, minY: 0.48, maxY: 5.6, floorY: 0.48, inwardSign: 1, minClamp: 17.2, maxClamp: 17.5 },
    { axis: 'z', pos: 17.6, minSpan:  5.8, maxSpan: 10.5, minY: 0.48, maxY: 9.6, floorY: 0.48, inwardSign: -1, minClamp: 6.1, maxClamp: 8.3 },
    { axis: 'z', pos: 17.6, minSpan: -10.5, maxSpan: -5.8, minY: 0.48, maxY: 9.6, floorY: 0.48, inwardSign: -1, minClamp: -10.0, maxClamp: -6.1 },
    { axis: 'x', pos: -10.5, minSpan: 17.6, maxSpan: 44.5, minY: 0.48, maxY: 9.6, floorY: 0.48, inwardSign: 1, minClamp: 18.0, maxClamp: 43.8 },
    { axis: 'x', pos: 10.5, minSpan: 17.6, maxSpan: 44.5, minY: 0.48, maxY: 9.6, floorY: 0.48, inwardSign: -1, minClamp: 18.0, maxClamp: 43.8 },
    { axis: 'z', pos: 44.5, minSpan: -10.5, maxSpan: 10.5, minY: 0.48, maxY: 9.6, floorY: 0.48, inwardSign: -1, minClamp: -9.8, maxClamp: 9.8 },
    { axis: 'x', pos: -5.8, minSpan: 14.8, maxSpan: 17.6, minY: 0.48, maxY: 9.6, floorY: 0.48, inwardSign: 1, minClamp: 15.0, maxClamp: 17.4 }
  ];
  var wallHit = (typeof pickWallWalkTarget3D === 'function')
    ? pickWallWalkTarget3D(ox, oy, oz, dx, dy, dz, pagodaWalls, 0.0, 0.55, 46)
    : null;

  var best = floorHit, bestT = floorT;
  if (bestRamp && bestRamp.t < bestT) {
    bestT = bestRamp.t;
    best = { kind: 'ramp', x: bestRamp.x, y: bestRamp.y, z: bestRamp.z, pendingAction: null };
  }
  if (wallHit && wallHit.t < bestT) {
    best = { kind: 'wall', x: wallHit.x, y: wallHit.y, z: wallHit.z, pendingAction: null };
  }
  return best;
}

/* ==================== 3. 6 CUSTOM SCULPTED WEBGL VBO MESHES CỔ TỰ (QĐ 267) ==================== */
function ensurePagodaCustomMeshes(wgl) {
  if (!wgl || typeof wgl.registerMesh !== 'function' || wgl.hasMesh('giantBuddhaBody')) return;

  function addBox(p, n, u, ix, cx, cy, cz, sx, sy, sz) {
    var hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    var faces = [
      [[cx-hx,cy-hy,cz+hz],[cx+hx,cy-hy,cz+hz],[cx+hx,cy+hy,cz+hz],[cx-hx,cy+hy,cz+hz], 0,0,1],
      [[cx+hx,cy-hy,cz-hz],[cx-hx,cy-hy,cz-hz],[cx-hx,cy+hy,cz-hz],[cx+hx,cy+hy,cz-hz], 0,0,-1],
      [[cx-hx,cy+hy,cz+hz],[cx+hx,cy+hy,cz+hz],[cx+hx,cy+hy,cz-hz],[cx-hx,cy+hy,cz-hz], 0,1,0],
      [[cx-hx,cy-hy,cz-hz],[cx+hx,cy-hy,cz-hz],[cx+hx,cy-hy,cz+hz],[cx-hx,cy-hy,cz+hz], 0,-1,0],
      [[cx+hx,cy-hy,cz+hz],[cx+hx,cy-hy,cz-hz],[cx+hx,cy+hy,cz-hz],[cx+hx,cy+hy,cz+hz], 1,0,0],
      [[cx-hx,cy-hy,cz-hz],[cx-hx,cy-hy,cz+hz],[cx-hx,cy+hy,cz+hz],[cx-hx,cy+hy,cz-hz], -1,0,0]
    ];
    for (var fi = 0; fi < faces.length; fi++) {
      var f = faces[fi], base = p.length / 3;
      for (var k = 0; k < 4; k++) { p.push(f[k][0], f[k][1], f[k][2]); n.push(f[4], f[5], f[6]); }
      u.push(0,1, 1,1, 1,0, 0,0);
      ix.push(base, base+1, base+2, base, base+2, base+3);
    }
  }

  // Hàm xoay tròn điêu khắc (Lathe) tạo tượng tròn mượt, pháp tuyến chuẩn ngoài, 0 NaN
  function addLathe(p, n, u, ix, prof, segs, ox, oy, oz, sx, sz) {
    var base = p.length / 3;
    var rows = prof.length;
    var stride = segs + 1;
    var rx = sx || 1, rz = sz || 1;
    for (var r = 0; r < rows; r++) {
      var rad = prof[r][0], py = prof[r][1];
      var rPrev = prof[Math.max(0, r - 1)], rNext = prof[Math.min(rows - 1, r + 1)];
      var dr = rNext[0] - rPrev[0], dy = rNext[1] - rPrev[1];
      for (var s = 0; s <= segs; s++) {
        var ang = (s / segs) * Math.PI * 2;
        var ca = Math.cos(ang), sa = Math.sin(ang);
        p.push(ox + ca * rad * rx, oy + py, oz + sa * rad * rz);
        var nx = ca * dy / rx, ny = -dr, nz = sa * dy / rz;
        var nl = Math.hypot(nx, ny, nz) || 1;
        n.push(nx / nl, ny / nl, nz / nl);
        u.push(s / segs, r / Math.max(1, rows - 1));
      }
    }
    for (var r2 = 0; r2 < rows - 1; r2++) {
      for (var s2 = 0; s2 < segs; s2++) {
        var a = base + r2 * stride + s2, b = a + 1, c = a + stride, d = c + 1;
        ix.push(a, c, b, b, c, d);
      }
    }
  }

  // 1) giantBuddhaBody — Tượng Đại Phật Tổ Như Lai ngồi kiết già tọa thiền cao uy nghi (1 draw call!)
  (function() {
    var p = [], n = [], u = [], ix = [];
    // Đùi xếp bằng kiết già rộng vững chãi (elip dẹt mặt trước)
    addLathe(p, n, u, ix, [
      [0.05, 0.00], [0.88, 0.06], [0.96, 0.24], [0.84, 0.44], [0.56, 0.54], [0.10, 0.56]
    ], 14, 0, 0, 0, 1.38, 0.88);
    // Thân áo cà sa uy nghi, eo thon, vai rộng bo tròn, cổ 3 ngấn, đầu hiền từ & nhục kế ốc xoắn
    addLathe(p, n, u, ix, [
      [0.54, 0.44], [0.58, 0.72], [0.54, 1.06], [0.68, 1.42], [0.74, 1.72],
      [0.56, 1.92], [0.24, 2.02], [0.22, 2.18], [0.36, 2.34], [0.42, 2.58],
      [0.39, 2.82], [0.26, 2.98], [0.22, 3.06], [0.21, 3.22], [0.12, 3.34], [0.02, 3.38]
    ], 14, 0, 0, 0, 1.08, 0.86);
    // Hai cánh tay cong mềm xuống kết ấn Thiền Định + đôi tai dài chấm vai
    addLathe(p, n, u, ix, [[0.14, 0.0],[0.18, 0.45],[0.16, 0.92],[0.08, 1.06]], 8, -0.68, 0.62, -0.10, 1.0, 1.0);
    addLathe(p, n, u, ix, [[0.14, 0.0],[0.18, 0.45],[0.16, 0.92],[0.08, 1.06]], 8,  0.68, 0.62, -0.10, 1.0, 1.0);
    // Đôi bàn tay kết ấn Thiền Định đặt trước bụng (hướng về -Z nhìn ra Chánh Điện)
    addBox(p, n, u, ix, 0.0, 0.58, -0.44, 0.84, 0.22, 0.34);
    // Đôi tai Phật dài chấm vai
    addBox(p, n, u, ix, -0.45, 2.48, 0.0, 0.11, 0.46, 0.14);
    addBox(p, n, u, ix,  0.45, 2.48, 0.0, 0.11, 0.46, 0.14);
    wgl.registerMesh('giantBuddhaBody', p, n, u, ix);
  })();

  // 2) lotusThroneMesh — Đài Sen Ngàn Cánh 2 tầng 16 cánh cong xòe 360° (1 draw call!)
  (function() {
    var p = [], n = [], u = [], ix = [];
    // Bệ gương sen lõi
    addLathe(p, n, u, ix, [
      [0.65, 0.0], [0.92, 0.12], [0.76, 0.28], [0.64, 0.42], [0.98, 0.62], [0.94, 0.72], [0.05, 0.74]
    ], 16, 0, 0, 0, 1.12, 0.92);
    // 16 cánh sen tầng trên ngửa ôm & 12 cánh sen tầng dưới úp xòe
    function addPetal(ang, radBase, yBase, tiltUp, len, w) {
      var ca = Math.cos(ang), sa = Math.sin(ang);
      var tx = -sa * w, tz = ca * w;
      var rx = ca, rz = sa;
      var base = p.length / 3;
      var x0 = rx * radBase, z0 = rz * radBase;
      var x1 = rx * (radBase + len * 0.65), z1 = rz * (radBase + len * 0.65), y1 = yBase + tiltUp * 0.55;
      var x2 = rx * (radBase + len), z2 = rz * (radBase + len), y2 = yBase + tiltUp;
      var pts = [
        [x0 - tx * 0.6, yBase, z0 - tz * 0.6], [x0 + tx * 0.6, yBase, z0 + tz * 0.6],
        [x1 - tx,       y1,    z1 - tz],       [x1 + tx,       y1,    z1 + tz],
        [x2,            y2,    z2]
      ];
      for (var k = 0; k < pts.length; k++) {
        p.push(pts[k][0], pts[k][1], pts[k][2]);
        n.push(rx * 0.7, tiltUp > 0 ? 0.7 : -0.7, rz * 0.7);
        u.push(k % 2, k / 4);
      }
      ix.push(base, base+1, base+3, base, base+3, base+2, base+2, base+3, base+4);
      ix.push(base, base+3, base+1, base, base+2, base+3, base+2, base+4, base+3);
    }
    for (var up = 0; up < 16; up++) {
      addPetal((up / 16) * Math.PI * 2, 0.84, 0.36, 0.42, 0.34, 0.16);
    }
    for (var dn = 0; dn < 12; dn++) {
      addPetal(((dn + 0.5) / 12) * Math.PI * 2, 0.80, 0.28, -0.24, 0.32, 0.18);
    }
    wgl.registerMesh('lotusThroneMesh', p, n, u, ix);
  })();

  // 3) maitreyaBuddhaMesh — Tượng Phật Di Lặc bụng tròn cười hoan hỉ ngồi Tiền Đường (1 draw call!)
  (function() {
    var p = [], n = [], u = [], ix = [];
    // Đùi ngồi thư thái + Bụng tròn lớn phúc hậu + Vai rộng + Đầu tròn vui tươi
    addLathe(p, n, u, ix, [
      [0.10, 0.00], [0.78, 0.10], [0.84, 0.32], [0.76, 0.62], [0.70, 0.94],
      [0.54, 1.18], [0.24, 1.28], [0.34, 1.46], [0.36, 1.66], [0.26, 1.84], [0.04, 1.92]
    ], 14, 0, 0, 0, 1.16, 1.05);
    // Bụng tròn nhô về phía trước (-Z) + Đôi tay nâng thỏi vàng & túi vải bố
    addLathe(p, n, u, ix, [[0.04, 0.0],[0.34, 0.18],[0.38, 0.42],[0.26, 0.64],[0.04, 0.72]], 10, 0, 0.28, -0.34, 1.1, 0.88);
    addLathe(p, n, u, ix, [[0.04, 0.0],[0.30, 0.22],[0.32, 0.50],[0.18, 0.74],[0.04, 0.82]], 8, 0.72, 0.04, 0.05, 1.0, 1.0); // Túi vải bố phúc lộc
    addBox(p, n, u, ix, -0.58, 0.92, -0.28, 0.44, 0.18, 0.24); // Thỏi vàng Kim Nguyên Bảo
    addBox(p, n, u, ix, -0.38, 1.54, 0.0, 0.10, 0.34, 0.12);
    addBox(p, n, u, ix,  0.38, 1.54, 0.0, 0.10, 0.34, 0.12);
    wgl.registerMesh('maitreyaBuddhaMesh', p, n, u, ix);
  })();

  // 4) bodhisattvaStandingMesh — Tượng Quan Thế Âm / Địa Tạng Vương / Nhị Vị Hộ Pháp đứng trên đài sen (1 draw call!)
  (function() {
    var p = [], n = [], u = [], ix = [];
    // Đài sen đế đứng + Tà áo dài đổ nếp + Thân trên + Cổ + Đầu + Mũ Bảo Quan cao
    addLathe(p, n, u, ix, [
      [0.05, 0.00], [0.56, 0.08], [0.48, 0.24], [0.54, 0.34],
      [0.46, 0.44], [0.42, 0.96], [0.36, 1.44], [0.42, 1.84], [0.44, 2.08],
      [0.20, 2.22], [0.26, 2.42], [0.27, 2.60], [0.22, 2.74], [0.25, 2.94], [0.14, 3.16], [0.02, 3.24]
    ], 12, 0, 0, 0, 1.0, 0.86);
    // Dải lụa tiên bay 2 bên hông + Cánh tay cầm pháp khí / bình cam lộ
    addBox(p, n, u, ix, -0.46, 1.28, 0.0, 0.12, 1.48, 0.20);
    addBox(p, n, u, ix,  0.46, 1.28, 0.0, 0.12, 1.48, 0.20);
    addBox(p, n, u, ix, -0.26, 1.66, -0.28, 0.18, 0.18, 0.36);
    addBox(p, n, u, ix,  0.26, 1.72, -0.28, 0.18, 0.18, 0.36);
    wgl.registerMesh('bodhisattvaStandingMesh', p, n, u, ix);
  })();

  // 5) miniBuddhaAltarBank — Vách Vạn Phật (20 tượng Phật nhỏ mạ vàng xếp 5 cột × 4 tầng chỉ trong 1 draw call!)
  (function() {
    var p = [], n = [], u = [], ix = [];
    var cols = 5, rows = 4;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var bx = -1.6 + c * 0.8;
        var by = 0.25 + r * 0.82;
        // Bệ sen nhỏ + Đùi ngồi + Thân + Đầu Phật nhỏ nổi khối 3D trên tường
        addBox(p, n, u, ix, bx, by + 0.06, -0.06, 0.56, 0.10, 0.24);
        addBox(p, n, u, ix, bx, by + 0.20, -0.10, 0.44, 0.16, 0.20);
        addBox(p, n, u, ix, bx, by + 0.40, -0.10, 0.28, 0.24, 0.16);
        addBox(p, n, u, ix, bx, by + 0.58, -0.10, 0.18, 0.18, 0.16);
      }
    }
    wgl.registerMesh('miniBuddhaAltarBank', p, n, u, ix);
  })();

  // 6) dragonIncenseBurnerMesh — Đại Lư Hương Đồng Cổ Tam Túc Chạm Rồng Nổi (1 draw call!)
  (function() {
    var p = [], n = [], u = [], ix = [];
    // Bụng lư phình tròn cổ điển + cổ thắt + miệng loe dày
    addLathe(p, n, u, ix, [
      [0.10, 0.24], [0.58, 0.34], [0.76, 0.62], [0.72, 0.90],
      [0.54, 1.08], [0.68, 1.24], [0.64, 1.30], [0.52, 1.24], [0.50, 1.12]
    ], 16, 0, 0, 0, 1.0, 1.0);
    // 3 Chân quỳ tam túc vững chãi
    for (var lg = 0; lg < 3; lg++) {
      var la = (lg * Math.PI * 2) / 3 + Math.PI * 0.16;
      addBox(p, n, u, ix, Math.cos(la) * 0.52, 0.22, Math.sin(la) * 0.52, 0.22, 0.44, 0.22);
    }
    // 2 Tai Rồng uốn cong nổi 2 bên lư hương
    addBox(p, n, u, ix, -0.82, 0.94, 0.0, 0.16, 0.54, 0.16);
    addBox(p, n, u, ix, -0.72, 1.22, 0.0, 0.28, 0.14, 0.16);
    addBox(p, n, u, ix,  0.82, 0.94, 0.0, 0.16, 0.54, 0.16);
    addBox(p, n, u, ix,  0.72, 1.22, 0.0, 0.28, 0.14, 0.16);
    wgl.registerMesh('dragonIncenseBurnerMesh', p, n, u, ix);
  })();
}

/* ==================== 4. HELPER VẼ BÁT HƯƠNG + NHANG CHÁY ĐỎ + HẠC ĐỒNG + MÕ GỖ ==================== */
function drawDetailedIncenseBurnerWebgl(wgl, x, y, z, scale, stickCount, glowAmt, t) {
  var dm = wgl.drawMesh;
  // Bệ đá chạm nâng lư hương
  dm('box', 'stonePath', x, y + 0.14 * scale, z, 0, 0, 0, 1.45 * scale, 0.28 * scale, 1.45 * scale, { tint: [0.82, 0.78, 0.72, 1] });
  // Lư hương đồng tam túc chạm rồng (Custom VBO)
  dm('dragonIncenseBurnerMesh', 'bronzeDragonTex', x, y + 0.24 * scale, z, 0, 0, 0, scale, scale, scale, { tint: [1.0, 0.92, 0.78, 1], specPow: 88, rim: 0.25 });
  // Lớp tro hương trắng xám bên trong miệng lư
  dm('cyl', 'white', x, y + 1.44 * scale, z, 0, 0, 0, 0.98 * scale, 0.06 * scale, 0.98 * scale, { tint: [0.84, 0.80, 0.74, 1] });
  // Hàng loạt nén nhang đỏ cao thấp có đầu tàn cháy rực cam-đỏ!
  var nSticks = stickCount || 15;
  var flicker = 1.25 + Math.sin(t * 7.0) * 0.25 + (glowAmt > 0 ? 0.75 : 0);
  for (var si = 0; si < nSticks; si++) {
    var ring = si === 0 ? 0 : (si <= 6 ? 0.16 : 0.30);
    var ang = si * 2.399; // Góc vàng Fibonacci rải đều tự nhiên
    var sx = x + Math.cos(ang) * ring * scale;
    var sz = z + Math.sin(ang) * ring * scale;
    var h = (0.34 + (si % 3) * 0.06) * scale;
    var tilt = (si === 0) ? 0 : (0.05 + (si % 2) * 0.04);
    dm('cyl', 'white', sx, y + 1.45 * scale + h * 0.5, sz, Math.sin(ang) * tilt, 0, -Math.cos(ang) * tilt, 0.022 * scale, h, 0.022 * scale, { tint: [0.76, 0.18, 0.12, 1] });
    dm('sphere', 'white', sx, y + 1.45 * scale + h + 0.02 * scale, sz, 0, 0, 0, 0.044 * scale, 0.044 * scale, 0.044 * scale, { tint: [1.0, 0.45, 0.12, 1], emissive: flicker });
  }
}

function drawBronzeCraneOnTortoiseWebgl(wgl, x, y, z) {
  var dm = wgl.drawMesh;
  // Rùa đồng (Quy) + Đôi chân hạc + Thân hạc + Cổ cong ngậm cành sen vàng
  dm('sphere', 'bronzeDragonTex', x, y + 0.16, z, 0, 0, 0, 0.52, 0.26, 0.64, { tint: [0.88, 0.72, 0.34, 1], specPow: 84 });
  dm('cyl', 'white', x - 0.06, y + 0.65, z, 0, 0, 0, 0.04, 0.85, 0.04, { tint: [0.84, 0.66, 0.22, 1] });
  dm('cyl', 'white', x + 0.06, y + 0.65, z, 0, 0, 0, 0.04, 0.85, 0.04, { tint: [0.84, 0.66, 0.22, 1] });
  dm('sphere', 'goldBuddhaTex', x, y + 1.18, z, 0.2, 0, 0, 0.34, 0.38, 0.54, { tint: [1.0, 0.88, 0.42, 1], specPow: 96 });
  dm('cyl', 'goldBuddhaTex', x, y + 1.56, z - 0.18, -0.25, 0, 0, 0.07, 0.52, 0.07, { tint: [1.0, 0.88, 0.42, 1] });
  dm('sphere', 'white', x, y + 1.92, z - 0.28, 0, 0, 0, 0.18, 0.14, 0.18, { tint: [0.98, 0.52, 0.76, 1], emissive: 0.4 });
}

/* ==================== 5. RENDER WEBGL 3D QUẦN THỂ CỔ TỰ KHÉP KÍN 3 GIAN (QĐ 267) ==================== */
function renderPagodaWebglScene(wgl, cam, st, W, H) {
  var maxYMap = { garden: 5.75, main_hall: 9.0, bell_tea: 4.16, east_corridor: 3.76 };
  PAGODA_NAV_CONFIG.outerBounds.maxY = maxYMap[st.zone] || 5.75;
  if (typeof computeWebglTpsCamera === 'function') {
    computeWebglTpsCamera(cam, st.pig, PAGODA_NAV_CONFIG, st._lastDt || 0.016);
  }
  ensurePagodaCustomMeshes(wgl);
  wgl.beginFrame(W, H, cam, PAGODA_ATMOSPHERE);
  var dm = wgl.drawMesh;
  var t = st.t;

  // Vòng chân trời nằm hẳn ngoài khuôn viên khép kín (bảo toàn Test 193, không lộ bầu trời sáng vào nội thất)
  if (typeof drawSaigonHorizonRing3D === 'function') {
    drawSaigonHorizonRing3D(wgl, st, { forceNight: true, cx: 2.0, cz: 18.0, y: 12.0, rx: 38, rz: 44, widthX: 88, widthZ: 96, height: 22 });
  }

  // =========================================================================
  // GIAN 1: TIỀN ĐƯỜNG MÁI CHE KHÉP KÍN 100% (garden: X ∈ [-7.2, 6.2], Z ∈ [0, 14.8], Y = 0, H = 6.2m)
  // =========================================================================
  dm('box', 'redBrickFloor', -0.5, -0.06, 7.4, 0, 0, 0, 13.4, 0.12, 14.8, { tint: [0.88, 0.82, 0.78, 1], us: 6, vs: 6 });
  dm('box', 'stonePath',      0.0,  0.008, 7.0, 0, 0, 0,  2.6, 0.02, 14.0, { tint: [0.92, 0.88, 0.82, 1], us: 1.4, vs: 6 });
  dm('box', 'stonePath',      3.55, 0.008, 11.7,0, 0, 0,  4.8, 0.02,  1.9, { tint: [0.92, 0.88, 0.82, 1], us: 2.2, vs: 1 });

  // Tường bao kín 4 mặt & Trần Kèo Gỗ Lim Đóng Kín 100% Tiền Đường (H = 6.2m)
  dm('box', 'ochreWall', -7.2, 3.1, 7.4,  0, 0, 0, 0.22, 6.2, 14.8, { tint: [0.82, 0.72, 0.58, 1], us: 5, vs: 2.2 });
  dm('box', 'ochreWall',  6.2, 3.1, 5.2,  0, 0, 0, 0.22, 6.2, 10.4, { tint: [0.82, 0.72, 0.58, 1], us: 4, vs: 2.2 });
  dm('box', 'ochreWall',  6.2, 3.1, 13.9, 0, 0, 0, 0.22, 6.2,  1.8, { tint: [0.82, 0.72, 0.58, 1], us: 1, vs: 2.2 });
  dm('box', 'ochreWall',  6.2, 4.4, 11.7, 0, 0, 0, 0.24, 3.6,  2.6, { tint: [0.82, 0.72, 0.58, 1] });
  // Trần gỗ lim chạm chữ Vạn kín 100% + 4 xà ngang gỗ son & đèn lồng ấm Tiền Đường
  dm('box', 'templeTimberCeiling', -0.5, 6.18, 7.4, 0, 0, 0, 13.8, 0.20, 15.0, { tint: [1, 1, 1, 1], us: 5, vs: 5 });
  for (var tz1 = 2.6; tz1 <= 12.6; tz1 += 3.3) {
    dm('box', 'darkTimber', -0.5, 5.88, tz1, 0, 0, 0, 13.2, 0.28, 0.28, { tint: [1.05, 0.34, 0.22, 1] });
    dm('cyl', 'white', -3.6, 5.15, tz1, 0, 0, 0, 0.03, 1.15, 0.03, { tint: [0.22, 0.14, 0.08, 1] });
    dm('cyl', 'white',  3.6, 5.15, tz1, 0, 0, 0, 0.03, 1.15, 0.03, { tint: [0.22, 0.14, 0.08, 1] });
    dm('sphere', 'white', -3.6, 4.48, tz1, 0, 0, 0, 0.36, 0.44, 0.36, { tint: [0.98, 0.34, 0.16, 1], emissive: 1.3 });
    dm('sphere', 'white',  3.6, 4.48, tz1, 0, 0, 0, 0.36, 0.44, 0.36, { tint: [0.98, 0.34, 0.16, 1], emissive: 1.3 });
  }
  // Tranh mây hạc tiên trên 2 vách Tiền Đường
  dm('quad', 'celestialMuralTex', -7.05, 3.2, 7.4, 0,  Math.PI * 0.5, 0, 5.8, 2.8, 1, { tint: [1,1,1,1] });
  dm('quad', 'celestialMuralTex',  6.05, 3.2, 5.6, 0, -Math.PI * 0.5, 0, 5.2, 2.6, 1, { tint: [1,1,1,1] });

  // Cổng Tam Quan Kín (Z = 0)
  dm('box', 'ochreWall', -4.48, 3.1, 0.0, 0, 0, 0, 5.45, 6.2, 0.28, { tint: [0.82, 0.72, 0.58, 1], us: 2, vs: 2.2 });
  dm('box', 'ochreWall',  3.98, 3.1, 0.0, 0, 0, 0, 4.45, 6.2, 0.28, { tint: [0.82, 0.72, 0.58, 1], us: 2, vs: 2.2 });
  dm('box', 'darkTimber', 0.0,  4.6, 0.0, 0, 0, 0, 3.7,  3.2, 0.30, { tint: [0.95, 0.32, 0.22, 1] });
  dm('box', 'darkTimber', -1.82, 1.55, 0.0, 0, 0, 0, 0.30, 3.1, 0.38, { tint: [0.95, 0.35, 0.25, 1] });
  dm('box', 'darkTimber',  1.82, 1.55, 0.0, 0, 0, 0, 0.30, 3.1, 0.38, { tint: [0.95, 0.35, 0.25, 1] });
  dm('quad', 'tamQuanSign', 0.0, 3.45, 0.18, 0, 0, 0, 3.4, 0.76, 1, { tint: [1,1,1,1], emissive: 0.35 });

  // Bàn Thờ PHẬT DI LẶC HOAN HỈ + Bát Hương Tiền Đường (trung tâm Tiền Đường Z = 9.6)
  dm('box', 'darkTimber',  0.0, 0.45, 9.6, 0, 0, 0, 2.55, 0.90, 1.85, { tint: [1,1,1,1] });
  dm('box', 'goldLacquer', 0.0, 0.96, 9.6, 0, 0, 0, 2.20, 0.16, 1.55, { tint: [1,1,1,1] });
  dm('lotusThroneMesh', 'lotusPetalTex', 0.0, 1.04, 9.6, 0, 0, 0, 0.85, 0.60, 0.85, { tint: [1, 0.92, 0.95, 1] });
  dm('maitreyaBuddhaMesh', 'goldBuddhaTex', 0.0, 1.44, 9.6, 0, 0, 0, 0.98, 0.98, 0.98, { tint: [1.0, 0.92, 0.56, 1], specPow: 110, rim: 0.28 });
  dm('torus', 'white', 0.0, 2.55, 10.12, Math.PI * 0.5, 0, 0, 1.55, 1.55, 0.22, { tint: [1.0, 0.88, 0.32, 1], emissive: 1.15 });
  dm('quad', 'diLacPlaque', 0.0, 4.35, 9.6, 0, Math.PI, 0, 3.8, 0.76, 1, { tint: [1,1,1,1], emissive: 0.42 });
  // Bát Hương Tiền Đường (Z = 7.55) với 11 nén nhang cháy đỏ
  drawDetailedIncenseBurnerWebgl(wgl, 0.0, 0.0, 7.55, 0.68, 11, st.incenseGlow, t);

  // Hồ Sen Nội Viện & Chùa Một Cột (cánh trái Tiền Đường: X ∈ [-6.45, -2.65], Z ∈ [3.6, 9.8])
  dm('box', 'stonePath', -4.55, 0.14, 3.70, 0, 0, 0, 3.8, 0.28, 0.22, { tint: [1,1,1,1] });
  dm('box', 'stonePath', -4.55, 0.14, 9.70, 0, 0, 0, 3.8, 0.28, 0.22, { tint: [1,1,1,1] });
  dm('box', 'stonePath', -6.35, 0.14, 6.70, 0, 0, 0, 0.22, 0.28, 6.2, { tint: [1,1,1,1] });
  dm('box', 'stonePath', -2.75, 0.14, 6.70, 0, 0, 0, 0.22, 0.28, 6.2, { tint: [1,1,1,1] });
  dm('box', 'lotusPondWater', -4.55, 0.10, 6.70, 0, 0, 0, 3.50, 0.04, 5.80, { tint: [1,1,1,1], us: 2, vs: 3, specPow: 72 });
  dm('cyl', 'stonePath',  -4.55, 0.68, 6.70, 0, 0, 0, 0.42, 1.24, 0.42, { tint: [1,1,1,1] });
  dm('box', 'goldLacquer',-4.55, 1.34, 6.70, 0, 0, 0, 1.62, 0.16, 1.62, { tint: [1,1,1,1] });
  dm('box', 'darkTimber', -4.55, 1.80, 6.70, 0, 0, 0, 1.20, 0.80, 1.20, { tint: [1.05, 0.36, 0.25, 1] });
  dm('box', 'yinYangRoof',-4.55, 2.30, 6.70, 0, 0, 0, 1.92, 0.22, 1.92, { tint: [1,1,1,1], us: 2, vs: 2 });
  dm('cone','yinYangRoof',-4.55, 2.66, 6.70, 0, 0, 0, 1.12, 0.44, 1.12, { tint: [1,1,1,1] });

  // Tủ Kinh Các & Chậu Bồ Đề Vàng (cánh phải Tiền Đường: X = 4.4, Z = 5.1)
  dm('box', 'darkTimber',  4.4, 1.15, 5.1, 0, 0, 0, 1.65, 2.3, 1.95, { tint: [0.95, 0.34, 0.22, 1] });
  dm('box', 'goldLacquer', 4.4, 2.38, 5.1, 0, 0, 0, 1.95, 0.22, 2.25, { tint: [1,1,1,1] });

  // NHỊ VỊ HỘ PHÁP (Ông Thiện - Trái & Ông Ác - Phải) đứng uy nghiêm gác 2 bên Tam Cấp (Z = 13.4)
  dm('box', 'goldLacquer', -2.85, 0.42, 13.45, 0, 0, 0, 1.25, 0.84, 1.25, { tint: [1,1,1,1] });
  dm('box', 'goldLacquer',  2.85, 0.42, 13.45, 0, 0, 0, 1.25, 0.84, 1.25, { tint: [1,1,1,1] });
  dm('bodhisattvaStandingMesh', 'goldBuddhaTex', -2.85, 0.84, 13.45, 0,  0.22, 0, 0.92, 0.96, 0.92, { tint: [1.0, 0.88, 0.44, 1], specPow: 96 });
  dm('bodhisattvaStandingMesh', 'goldBuddhaTex',  2.85, 0.84, 13.45, 0, -0.22, 0, 0.92, 0.96, 0.92, { tint: [0.96, 0.46, 0.28, 1], specPow: 96 });

  // =========================================================================
  // CONNECTOR 1: 3 BẬC ĐÁ TAM CẤP & CỬA ĐẠI HÙNG BẢO ĐIỆN (Z ∈ [14.0, 15.4])
  // =========================================================================
  for (var s1 = 0; s1 < 3; s1++) {
    var stH = (s1 + 1) * 0.16;
    var stZ = 14.0 + (s1 + 0.5) * (1.4 / 3);
    dm('box', 'stonePath', 0.0, stH * 0.5, stZ, 0, 0, 0, 4.0, stH, 0.47, { tint: [1,1,1,1], us: 2, vs: 1 });
  }
  dm('box', 'ochreWall', -4.6, 3.1, 14.8, 0, 0, 0, 5.2, 6.2, 0.26, { tint: [0.80, 0.68, 0.54, 1], us: 2, vs: 2.2 });
  dm('box', 'ochreWall',  4.1, 3.1, 14.8, 0, 0, 0, 4.2, 6.2, 0.26, { tint: [0.80, 0.68, 0.54, 1], us: 2, vs: 2.2 });
  dm('box', 'darkTimber', 0.0, 4.8, 14.8, 0, 0, 0, 4.2, 2.8, 0.30, { tint: [1,1,1,1] });
  dm('quad', 'chanhDienSign', 0.0, 3.72, 14.62, 0, Math.PI, 0, 3.8, 0.82, 1, { tint: [1,1,1,1], emissive: 0.45 });
  dm('box', 'goldLacquer', -2.02, 1.82, 15.18, 0,  0.25, 0, 0.10, 2.68, 0.84, { tint: [1,1,1,1] });
  dm('box', 'goldLacquer',  2.02, 1.82, 15.18, 0, -0.25, 0, 0.10, 2.68, 0.84, { tint: [1,1,1,1] });

  // =========================================================================
  // GIAN 2: ĐẠI HÙNG BẢO ĐIỆN HÙNG VĨ SÂU 30M, CAO 9.6M (main_hall: Z ∈ [14.8, 44.5], Y = 0.48)
  // =========================================================================
  // Sàn gỗ gụ bóng ấm & Thảm đỏ thêu vàng chạy thẳng 22m tới Đại Lư Hương
  dm('box', 'mahoganyFloor', 0.0, 0.42, 16.2, 0, 0, 0, 11.6, 0.12,  2.8, { tint: [1,1,1,1], us: 5, vs: 2 });
  dm('box', 'mahoganyFloor', 0.0, 0.42, 31.05,0, 0, 0, 21.0, 0.12, 26.9, { tint: [1,1,1,1], us: 9, vs: 11 });
  dm('box', 'goldLacquer',   0.0, 0.49, 25.0, 0, 0, 0,  2.9, 0.02, 18.8, { tint: [1,1,1,1], us: 1, vs: 7 });

  // Tường bao & Trần Chồng Diêm Kín 100% Cao 9.6m
  dm('box', 'darkTimber', -5.8,  3.4, 16.2, 0, 0, 0, 0.22, 6.0,  2.8, { tint: [1,1,1,1] });
  dm('box', 'darkTimber',  5.8,  4.4, 16.2, 0, 0, 0, 0.22, 3.0,  2.0, { tint: [1,1,1,1] });
  dm('box', 'darkTimber', -8.15, 5.0, 17.6, 0, 0, 0, 4.7,  9.2,  0.22,{ tint: [1,1,1,1], us: 2, vs: 3 });
  dm('box', 'darkTimber',  8.15, 5.0, 17.6, 0, 0, 0, 4.7,  9.2,  0.22,{ tint: [1,1,1,1], us: 2, vs: 3 });
  dm('box', 'darkTimber', -10.5, 5.0, 31.05,0, 0, 0, 0.24, 9.2, 26.9, { tint: [0.95, 0.85, 0.80, 1], us: 9, vs: 3 });
  dm('box', 'darkTimber',  10.5, 5.0, 31.05,0, 0, 0, 0.24, 9.2, 26.9, { tint: [0.95, 0.85, 0.80, 1], us: 9, vs: 3 });
  dm('box', 'darkTimber',   0.0, 5.0, 44.5, 0, 0, 0, 21.0, 9.2,  0.24,{ tint: [0.90, 0.78, 0.72, 1], us: 8, vs: 3 });
  // Trần chồng diêm kín 100% (mái giữa cao 9.6m, mái 2 cánh cao 7.6m)
  dm('box', 'templeTimberCeiling', 0.0,  6.15, 16.2, 0, 0, 0, 11.8, 0.20,  2.9, { tint: [1,1,1,1], us: 4, vs: 1 });
  dm('box', 'templeTimberCeiling', 0.0,  9.58, 31.05,0, 0, 0, 21.4, 0.22, 27.2, { tint: [1,1,1,1], us: 8, vs: 10 });
  dm('box', 'darkTimber',         -8.6,  7.75, 31.05,0, 0, 0.26, 4.2, 0.18, 27.0, { tint: [0.90, 0.40, 0.26, 1] });
  dm('box', 'darkTimber',          8.6,  7.75, 31.05,0, 0,-0.26, 4.2, 0.18, 27.0, { tint: [0.90, 0.40, 0.26, 1] });

  // 12 Cột Lim Đỏ Khổng Lồ Thếp Vàng (X = ±6.6, Z = 18.0..40.5) + Xà Ngang & 12 Đèn Lồng Lụa Đỏ Rực Ấm
  var colZs = [18.0, 22.5, 27.0, 31.5, 36.0, 40.5];
  for (var ci = 0; ci < colZs.length; ci++) {
    var cz = colZs[ci];
    dm('box', 'darkTimber', 0.0, 9.15, cz, 0, 0, 0, 20.6, 0.34, 0.34, { tint: [1.05, 0.32, 0.20, 1] });
    dm('box', 'goldLacquer',0.0, 8.75, cz, 0, 0, 0, 13.2, 0.22, 0.22, { tint: [1,1,1,1] });
    for (var sgn = -1; sgn <= 1; sgn += 2) {
      var cx = sgn * 6.6;
      dm('box', 'stonePath', cx, 0.64, cz, 0, 0, 0, 0.84, 0.32, 0.84, { tint: [1,1,1,1] });
      dm('cyl', 'darkTimber', cx, 4.95, cz, 0, 0, 0, 0.64, 8.35, 0.64, { tint: [1.18, 0.24, 0.18, 1] });
      dm('cyl', 'white', cx, 8.65, cz, 0, 0, 0, 0.78, 0.26, 0.78, { tint: [0.98, 0.78, 0.20, 1], specPow: 80 });
      // Đèn lồng lụa đỏ treo thả từ xà ngang
      var lx = sgn * 4.2;
      dm('cyl', 'white', lx, 7.25, cz, 0, 0, 0, 0.04, 3.0, 0.04, { tint: [0.18, 0.10, 0.06, 1] });
      dm('sphere', 'white', lx, 5.55, cz, 0, 0, 0, 0.46, 0.56, 0.46, { tint: [0.98, 0.28, 0.14, 1], emissive: 1.35 });
      dm('cyl', 'white', lx, 5.16, cz, 0, 0, 0, 0.12, 0.26, 0.12, { tint: [0.98, 0.80, 0.22, 1], emissive: 0.7 });
    }
  }

  // Bích Họa Mây Hạc Tiên & Hoa Sen Pháp Luân Dọc Tường Đại Điện + 8 Bệ Gỗ Chư Vị La Hán (X = ±9.0)
  var muralZs = [22.0, 29.0, 35.5];
  for (var mi = 0; mi < muralZs.length; mi++) {
    dm('quad', 'celestialMuralTex', -10.32, 5.6, muralZs[mi], 0,  Math.PI * 0.5, 0, 5.4, 2.7, 1, { tint: [1,1,1,1], emissive: 0.24 });
    dm('quad', 'celestialMuralTex',  10.32, 5.6, muralZs[mi], 0, -Math.PI * 0.5, 0, 5.4, 2.7, 1, { tint: [1,1,1,1], emissive: 0.24 });
  }
  var sagePedZs = [20.4, 25.4, 30.4, 35.4];
  for (var spi2 = 0; spi2 < sagePedZs.length; spi2++) {
    dm('box', 'goldLacquer', -8.95, 0.60, sagePedZs[spi2], 0, 0, 0, 1.35, 0.24, 1.35, { tint: [1,1,1,1] });
    dm('box', 'goldLacquer',  8.95, 0.60, sagePedZs[spi2], 0, 0, 0, 1.35, 0.24, 1.35, { tint: [1,1,1,1] });
  }

  // KHU 12 SƯ THẦY QUỲ TỤNG KINH: Bồ Đoàn + Án Kinh Gỗ + Mõ Gỗ Đập Nhịp + Chữ Kinh Vàng Bay Nhẹ
  var cRows = [23.2, 26.6, 30.0];
  var cCols = [-5.1, -3.4, 3.4, 5.1];
  var fishPulse = Math.abs(Math.sin((t / 0.78) * Math.PI)) * 0.04;
  for (var cr = 0; cr < cRows.length; cr++) {
    for (var cc = 0; cc < cCols.length; cc++) {
      dm('box', 'goldLacquer', cCols[cc], 0.54, cRows[cr], 0, 0, 0, 0.92, 0.12, 0.92, { tint: [1,1,1,1] });
      // Án kinh gỗ nhỏ + Cuộn kinh vàng trước mặt mỗi Sư Thầy
      dm('box', 'darkTimber', cCols[cc], 0.78, cRows[cr] + 0.72, 0, 0, 0, 0.76, 0.46, 0.36, { tint: [0.85, 0.42, 0.22, 1] });
      dm('box', 'white',      cCols[cc], 1.03, cRows[cr] + 0.72, -0.22, 0, 0, 0.54, 0.04, 0.28, { tint: [0.98, 0.92, 0.74, 1] });
      if (Math.abs(cCols[cc]) < 4.0) {
        // Mõ gỗ tròn sơn son gõ theo nhịp tụng kinh
        dm('sphere', 'white', cCols[cc] + (cCols[cc] < 0 ? 0.48 : -0.48), 1.08 + fishPulse, cRows[cr] + 0.72, 0, 0, 0, 0.24, 0.20, 0.24, { tint: [0.74, 0.20, 0.12, 1], specPow: 64 });
      }
    }
  }
  // Bồ Đoàn Trung Tâm dành cho Chú Heo quỳ tụng kinh cùng 12 Sư Thầy (0.0, 0.48, 27.8)
  dm('box', 'goldLacquer', 0.0, 0.54, 27.8, 0, 0, 0, 1.08, 0.12, 1.08, { tint: [1.0, 0.92, 0.62, 1], emissive: st.pig.chanting ? 0.55 : 0.15 });

  // ĐẠI LƯ HƯƠNG ĐỒNG TAM TÚC CHẠM RỒNG + 19 NÉN NHANG CHÁY ĐỎ + 2 BÁT HƯƠNG PHỤ + ĐÔI HẠC ĐỒNG + ĐÔI CHÂN NẾN (Z = 34.8)
  drawDetailedIncenseBurnerWebgl(wgl, 0.0, 0.48, 34.80, 1.05, 19, st.incenseGlow, t);
  drawDetailedIncenseBurnerWebgl(wgl, -2.55, 0.48, 35.15, 0.56, 9, st.incenseGlow, t);
  drawDetailedIncenseBurnerWebgl(wgl,  2.55, 0.48, 35.15, 0.56, 9, st.incenseGlow, t);
  // Đôi Chân Nến Vàng Rực Cháy Bập Bùng (X = ±3.85, Z = 35.4)
  var candleFlicker = 1.45 + Math.sin(t * 11.0) * 0.25;
  for (var cSgn = -1; cSgn <= 1; cSgn += 2) {
    dm('cyl', 'goldBuddhaTex', cSgn * 3.85, 1.38, 35.4, 0, 0, 0, 0.24, 1.80, 0.24, { tint: [1, 0.88, 0.42, 1], specPow: 96 });
    dm('cyl', 'white',         cSgn * 3.85, 2.48, 35.4, 0, 0, 0, 0.14, 0.46, 0.14, { tint: [0.92, 0.16, 0.14, 1] });
    dm('cone', 'white',        cSgn * 3.85, 2.86, 35.4, 0, 0, 0, 0.14, 0.30, 0.14, { tint: [1.0, 0.82, 0.26, 1], emissive: candleFlicker });
  }
  // Đôi Hạc Đồng Cưỡi Rùa (X = ±5.05, Z = 36.2)
  drawBronzeCraneOnTortoiseWebgl(wgl, -5.05, 0.48, 36.2);
  drawBronzeCraneOnTortoiseWebgl(wgl,  5.05, 0.48, 36.2);

  // =========================================================================
  // ĐẠI PHẬT ĐÀI 3 TẦNG: ĐẠI PHẬT TỔ NHƯ LAI 6.5M + QUAN ÂM & ĐỊA TẠNG + VÁCH VẠN PHẬT (80 TƯỢNG NHỎ!)
  // =========================================================================
  dm('box', 'darkTimber',  0.0, 0.96, 40.9, 0, 0, 0, 15.2, 0.96, 5.4, { tint: [1,1,1,1], us: 6, vs: 2 });
  dm('box', 'goldLacquer', 0.0, 1.78, 41.1, 0, 0, 0, 12.6, 0.68, 4.4, { tint: [1,1,1,1], us: 5, vs: 1 });
  dm('box', 'goldLacquer', 0.0, 2.38, 41.0, 0, 0, 0,  6.4, 0.56, 3.2, { tint: [1.0, 0.92, 0.68, 1], us: 3, vs: 1 });
  // Mâm Ngũ Quả & Đôi Bình Hoa Sen Lớn Trên Bàn Thờ Tam Bảo
  dm('cyl', 'white', 0.0, 2.22, 38.9, 0, 0, 0, 0.92, 0.16, 0.92, { tint: [0.96, 0.78, 0.22, 1], specPow: 88 });
  dm('sphere','white', -0.22, 2.40, 38.9, 0, 0, 0, 0.22, 0.22, 0.22, { tint: [0.96, 0.56, 0.12, 1] });
  dm('sphere','white',  0.22, 2.40, 38.9, 0, 0, 0, 0.22, 0.22, 0.22, { tint: [0.22, 0.78, 0.28, 1] });
  dm('sphere','white',  0.00, 2.48, 38.8, 0, 0, 0, 0.24, 0.24, 0.24, { tint: [0.94, 0.22, 0.22, 1] });
  for (var vSgn = -1; vSgn <= 1; vSgn += 2) {
    dm('cyl', 'white',    vSgn * 2.45, 2.52, 39.0, 0, 0, 0, 0.36, 0.76, 0.36, { tint: [0.92, 0.72, 0.22, 1], specPow: 96 });
    dm('sphere', 'white', vSgn * 2.45, 3.04, 39.0, 0, 0, 0, 0.34, 0.28, 0.34, { tint: [0.98, 0.44, 0.72, 1] });
  }

  // 1) ĐẠI PHẬT TỔ NHƯ LAI (PHẬT THÍCH CA) NGỒI KIẾT GIÀ TỌA THIỀN CAO ~6.5M (Custom VBO!)
  dm('lotusThroneMesh', 'lotusPetalTex', 0.0, 2.64, 41.0, 0, 0, 0, 1.95, 1.32, 1.85, { tint: [1.0, 0.92, 0.96, 1], specPow: 72 });
  dm('giantBuddhaBody', 'goldBuddhaTex', 0.0, 3.42, 41.0, 0, 0, 0, 1.48, 1.42, 1.42, { tint: [1.0, 0.94, 0.62, 1], specPow: 120, rim: 0.34 });
  // Hào Quang Đại Phật 24 Tia Vàng Rực Xoay Chậm
  var haloP = 1.0 + Math.sin(t * 2.6) * 0.04 + (st.incenseGlow > 0 ? 0.14 : 0) + (st.pig.chanting ? 0.08 : 0);
  dm('torus', 'white', 0.0, 6.25, 42.15, Math.PI * 0.5, 0, 0, 3.65 * haloP, 3.65 * haloP, 0.34, { tint: [1.0, 0.90, 0.32, 1], emissive: st.incenseGlow > 0 ? 1.65 : 1.25 });
  dm('torus', 'white', 0.0, 6.25, 42.20, Math.PI * 0.5, 0, 0, 2.45 * haloP, 2.45 * haloP, 0.24, { tint: [1.0, 0.95, 0.55, 1], emissive: 1.4 });
  for (var ray = 0; ray < 16; ray++) {
    var rAng = t * 0.28 + (ray * Math.PI * 2) / 16;
    dm('box', 'white', Math.cos(rAng) * 2.15 * haloP, 6.25 + Math.sin(rAng) * 2.15 * haloP, 42.26, 0, 0, rAng, 1.45 * haloP, 0.10, 0.05, { tint: [1.0, 0.92, 0.38, 1], emissive: 1.35 });
  }

  // 2) NHỊ VỊ BỒ TÁT ĐỨNG HAI BÊN ĐẠI PHẬT: QUAN THẾ ÂM (Trái - Áo Trắng Ngọc) & ĐỊA TẠNG VƯƠNG (Phải - Áo Vàng Đỏ)
  dm('lotusThroneMesh', 'lotusPetalTex', -4.75, 2.12, 40.6, 0, 0, 0, 0.96, 0.65, 0.96, { tint: [1, 0.94, 0.96, 1] });
  dm('bodhisattvaStandingMesh', 'white', -4.75, 2.52, 40.6, 0, 0.12, 0, 1.08, 1.15, 1.08, { tint: [0.96, 0.98, 1.0, 1], specPow: 96, rim: 0.32 });
  dm('torus', 'white', -4.75, 5.42, 41.35, Math.PI * 0.5, 0, 0, 1.45, 1.45, 0.20, { tint: [0.94, 0.98, 1.0, 1], emissive: 1.15 });

  dm('lotusThroneMesh', 'lotusPetalTex',  4.75, 2.12, 40.6, 0, 0, 0, 0.96, 0.65, 0.96, { tint: [1, 0.92, 0.86, 1] });
  dm('bodhisattvaStandingMesh', 'goldBuddhaTex', 4.75, 2.52, 40.6, 0, -0.12, 0, 1.08, 1.15, 1.08, { tint: [1.0, 0.84, 0.42, 1], specPow: 108, rim: 0.30 });
  dm('torus', 'white',  4.75, 5.42, 41.35, Math.PI * 0.5, 0, 0, 1.45, 1.45, 0.20, { tint: [1.0, 0.86, 0.30, 1], emissive: 1.15 });

  // 3) VÁCH VẠN PHẬT — 80 TƯỢNG PHẬT NHỎ MẠ VÀNG XẾP TẦNG TRONG HỐC ĐÈN ẤM (4 MẢNG × 20 TƯỢNG = 80 TƯỢNG, CHỈ 4 DRAWS!)
  dm('quad', 'vanPhatNicheTex', -7.25, 4.35, 44.32, 0, Math.PI, 0, 4.4, 3.6, 1, { tint: [1,1,1,1], emissive: 0.55 });
  dm('quad', 'vanPhatNicheTex',  7.25, 4.35, 44.32, 0, Math.PI, 0, 4.4, 3.6, 1, { tint: [1,1,1,1], emissive: 0.55 });
  dm('miniBuddhaAltarBank', 'goldBuddhaTex', -7.25, 2.65, 44.22, 0, 0, 0, 1.05, 1.05, 1.05, { tint: [1.0, 0.90, 0.44, 1], specPow: 96, emissive: 0.18 });
  dm('miniBuddhaAltarBank', 'goldBuddhaTex',  7.25, 2.65, 44.22, 0, 0, 0, 1.05, 1.05, 1.05, { tint: [1.0, 0.90, 0.44, 1], specPow: 96, emissive: 0.18 });

  dm('quad', 'vanPhatNicheTex', -10.30, 4.35, 40.6, 0,  Math.PI * 0.5, 0, 4.4, 3.6, 1, { tint: [1,1,1,1], emissive: 0.55 });
  dm('quad', 'vanPhatNicheTex',  10.30, 4.35, 40.6, 0, -Math.PI * 0.5, 0, 4.4, 3.6, 1, { tint: [1,1,1,1], emissive: 0.55 });
  dm('miniBuddhaAltarBank', 'goldBuddhaTex', -10.18, 2.65, 40.6, 0, -Math.PI * 0.5, 0, 1.05, 1.05, 1.05, { tint: [1.0, 0.90, 0.44, 1], specPow: 96, emissive: 0.18 });
  dm('miniBuddhaAltarBank', 'goldBuddhaTex',  10.18, 2.65, 40.6, 0,  Math.PI * 0.5, 0, 1.05, 1.05, 1.05, { tint: [1.0, 0.90, 0.44, 1], specPow: 96, emissive: 0.18 });

  // Hoành Phi "ĐẠI HÙNG BẢO ĐIỆN" & Đôi Câu Đối Sơn Son Thếp Vàng Cực Lớn
  dm('quad', 'daiHungSign',  0.0,  8.55, 44.28, 0, Math.PI, 0, 6.8, 1.35, 1, { tint: [1,1,1,1], emissive: 0.48 });
  dm('quad', 'coupletLeft', -3.4,  6.20, 44.28, 0, Math.PI, 0, 1.05, 3.6, 1, { tint: [1,1,1,1], emissive: 0.35 });
  dm('quad', 'coupletRight', 3.4,  6.20, 44.28, 0, Math.PI, 0, 1.05, 3.6, 1, { tint: [1,1,1,1], emissive: 0.35 });

  // =========================================================================
  // CONNECTOR 2 + GIAN 3: CỔNG VÒM TRE, HÀNH LANG ĐÔNG & NHÀ CHUÔNG – THIỀN TRÀ KHÉP KÍN
  // =========================================================================
  dm('box', 'stonePath', 5.95, 0.09, 11.7, 0, 0, 0, 0.70, 0.18, 2.55, { tint: [1,1,1,1] });
  dm('box', 'stonePath', 6.65, 0.18, 11.7, 0, 0, 0, 0.70, 0.36, 2.55, { tint: [1,1,1,1] });
  dm('cyl', 'white', 6.2, 1.25, 10.48, 0, 0, 0, 0.18, 2.45, 0.18, { tint: [0.38, 0.58, 0.16, 1] });
  dm('cyl', 'white', 6.2, 1.25, 12.92, 0, 0, 0, 0.18, 2.45, 0.18, { tint: [0.38, 0.58, 0.16, 1] });
  dm('arch', 'white', 6.2, 2.38, 11.7, 0, Math.PI * 0.5, 0, 2.6, 0.65, 0.28, { tint: [0.46, 0.68, 0.18, 1] });
  dm('quad', 'thienTraSign', 6.04, 2.68, 11.7, 0, -Math.PI * 0.5, 0, 2.35, 0.52, 1, { tint: [1,1,1,1], emissive: 0.35 });

  // Hành Lang Mái Che Đông (X ∈ [5.8, 8.6], Z ∈ [14.8, 17.6])
  dm('box', 'stonePath', 7.2, 0.42, 16.4, 0, 0, 0, 2.8, 0.12, 2.4, { tint: [1,1,1,1] });
  dm('box', 'stonePath', 7.3, 0.21, 14.9, 0, 0, 0, 2.2, 0.42, 0.6, { tint: [1,1,1,1] });
  dm('box', 'ochreWall', 8.6, 2.15, 16.2, 0, 0, 0, 0.16, 3.7, 2.8, { tint: [0.82, 0.72, 0.58, 1] });
  dm('quad', 'bambooWindow', 8.50, 2.15, 16.2, 0, -Math.PI * 0.5, 0, 1.8, 1.55, 1, { tint: [1,1,1,1] });
  dm('box', 'templeTimberCeiling', 7.2, 3.88, 16.2, 0, 0, 0, 3.0, 0.18, 3.0, { tint: [1,1,1,1], us: 2, vs: 2 });
  dm('sphere', 'white', 7.2, 3.35, 16.2, 0, 0, 0, 0.24, 0.28, 0.24, { tint: [0.99, 0.86, 0.48, 1], emissive: 1.25 });

  // Nhà Chuông & Thiền Trà Cánh Đông (X ∈ [6.2, 16.8], Z ∈ [5.6, 14.8], Y = 0.36)
  dm('box', 'teaWoodFloor', 11.5, 0.30, 10.2, 0, 0, 0, 10.6, 0.12, 9.2, { tint: [1,1,1,1], us: 5, vs: 4 });
  dm('box', 'ochreWall', 16.8, 2.28, 10.2, 0, 0, 0, 0.18, 3.92, 9.2, { tint: [0.82, 0.72, 0.58, 1], us: 4, vs: 2 });
  dm('box', 'ochreWall', 11.5, 2.28,  5.6, 0, 0, 0, 10.6, 3.92, 0.18, { tint: [0.82, 0.72, 0.58, 1], us: 4, vs: 2 });
  dm('box', 'ochreWall', 12.6, 2.28, 14.8, 0, 0, 0, 8.4, 3.92, 0.18, { tint: [0.82, 0.72, 0.58, 1], us: 3.5, vs: 2 });
  dm('box', 'ochreWall',  7.4, 3.48, 14.8, 0, 0, 0, 2.2, 1.52, 0.18, { tint: [0.82, 0.72, 0.58, 1] });
  dm('box', 'templeTimberCeiling', 11.5, 4.24, 10.2, 0, 0, 0, 10.8, 0.18, 9.4, { tint: [1,1,1,1], us: 4, vs: 4 });

  dm('quad', 'bambooWindow', 10.6, 2.28, 5.72, 0, 0, 0, 2.4, 1.75, 1, { tint: [1,1,1,1] });
  dm('quad', 'tinhTamScroll', 14.4, 2.38, 5.72, 0, 0, 0, 1.45, 1.75, 1, { tint: [1,1,1,1] });
  dm('quad', 'bambooWindow', 16.68, 2.28, 7.1, 0, -Math.PI * 0.5, 0, 1.85, 1.65, 1, { tint: [1,1,1,1] });
  dm('quad', 'bambooWindow', 16.68, 2.28, 12.5, 0, -Math.PI * 0.5, 0, 1.85, 1.65, 1, { tint: [1,1,1,1] });
  dm('quad', 'tamAnScroll', 16.68, 2.42, 9.6, 0, -Math.PI * 0.5, 0, 2.35, 2.05, 1, { tint: [1,1,1,1] });
  dm('quad', 'bellSign', 10.2, 3.35, 14.68, 0, Math.PI, 0, 3.2, 0.72, 1, { tint: [1,1,1,1] });

  var tLamps = [[8.6, 8.2], [11.8, 8.2], [13.8, 11.8], [9.6, 13.0]];
  for (var tli = 0; tli < tLamps.length; tli++) {
    dm('cyl', 'white', tLamps[tli][0], 3.85, tLamps[tli][1], 0, 0, 0, 0.03, 0.68, 0.03, { tint: [0.22,0.14,0.08,1] });
    dm('sphere', 'white', tLamps[tli][0], 3.42, tLamps[tli][1], 0, 0, 0, 0.30, 0.34, 0.30, { tint: [0.99, 0.88, 0.54, 1], emissive: 1.25 });
  }

  // Đại Hồng Chung (9.2, 0.36, 11.4)
  dm('box', 'stonePath', 9.2, 0.48, 11.4, 0, 0, 0, 2.40, 0.24, 2.20, { tint: [1,1,1,1] });
  var bellCols = [[-1.02, -0.92], [1.02, -0.92], [-1.02, 0.92], [1.02, 0.92]];
  for (var bci = 0; bci < bellCols.length; bci++) {
    dm('box', 'darkTimber', 9.2 + bellCols[bci][0], 1.88, 11.4 + bellCols[bci][1], 0, 0, 0, 0.20, 2.65, 0.20, { tint: [1.05, 0.28, 0.20, 1] });
  }
  dm('box', 'goldLacquer', 9.2, 3.22, 11.4, 0, 0, 0, 2.48, 0.24, 0.34, { tint: [1,1,1,1] });
  var bSwing = st.bellRingTimer > 0 ? Math.sin(st.bellSwingPhase) * 0.14 * Math.min(1, st.bellRingTimer / 1.5) : Math.sin(t * 0.8) * 0.012;
  dm('cyl', 'bronzeDragonTex', 9.2 + bSwing * 0.5, 2.86, 11.4, 0, 0, bSwing, 0.22, 0.44, 0.22, { tint: [0.90, 0.72, 0.28, 1] });
  dm('cone', 'bronzeDragonTex', 9.2 + bSwing, 2.28, 11.4, 0, 0, bSwing, 0.98, 0.72, 0.98, { tint: [0.78, 0.64, 0.38, 1], specPow: 80 });
  dm('cup', 'bronzeDragonTex', 9.2 + bSwing * 1.15, 1.54, 11.4, 0, 0, bSwing, 1.18, 0.84, 1.18, { tint: [0.72, 0.58, 0.34, 1], specPow: 80 });
  var strikeOff = st.bellRingTimer > 0 ? -Math.abs(Math.sin(st.bellSwingPhase)) * 0.34 : 0;
  dm('cyl', 'darkTimber', 10.42 + strikeOff, 1.62, 11.4, 0, 0, Math.PI * 0.5, 0.16, 0.92, 0.16, { tint: [0.78, 0.48, 0.22, 1] });
  if (st.bellRingTimer > 0) {
    wgl.setBlend('add');
    for (var rw = 0; rw < 3; rw++) {
      var rp = ((4.6 - st.bellRingTimer) * 0.95 + rw * 0.33) % 1;
      dm('torus', 'white', 9.2, 1.72, 11.4, Math.PI * 0.5, 0, 0, 0.8 + rp * 2.4, 0.8 + rp * 2.4, 0.22, { tint: [0.99, 0.88, 0.32, (1 - rp) * 0.65], emissive: 1.3 });
    }
    wgl.setBlend(null);
  }

  // Bàn Trà Bát Tràng & Chiếu Thiền TÂM AN (13.8, 0.36, 9.6)
  dm('box', 'sedgeMat', 13.8, 0.37, 9.6, 0, 0, 0, 3.8, 0.02, 3.4, { tint: [1,1,1,1] });
  dm('box', 'darkTimber', 13.8, 0.74, 9.6, 0, 0, 0, 1.36, 0.09, 1.56, { tint: [0.72, 0.46, 0.28, 1] });
  var tLegs = [[-0.54, -0.62], [0.54, -0.62], [-0.54, 0.62], [0.54, 0.62]];
  for (var tli2 = 0; tli2 < tLegs.length; tli2++) {
    dm('box', 'darkTimber', 13.8 + tLegs[tli2][0], 0.54, 9.6 + tLegs[tli2][1], 0, 0, 0, 0.12, 0.36, 0.12, { tint: [0.46, 0.28, 0.16, 1] });
  }
  dm('box', 'white', 12.55, 0.43, 9.6, 0, 0, 0, 0.72, 0.12, 0.72, { tint: [0.30, 0.49, 0.08, 1] });
  dm('box', 'white', 15.05, 0.43, 9.6, 0, 0, 0, 0.72, 0.12, 0.72, { tint: [0.30, 0.49, 0.08, 1] });
  dm('sphere', 'white', 13.80, 0.87, 9.55, 0, 0, 0, 0.18, 0.14, 0.18, { tint: [0.85, 0.92, 0.96, 1], specPow: 84 });
  dm('cyl', 'white', 13.80, 0.93, 9.55, 0, 0, 0, 0.07, 0.03, 0.07, { tint: [0.16, 0.36, 0.65, 1] });
  dm('cup', 'white', 13.52, 0.82, 9.75, 0, 0, 0, 0.06, 0.05, 0.06, { tint: [0.96, 0.98, 0.99, 1] });
  dm('cup', 'white', 14.08, 0.82, 9.45, 0, 0, 0, 0.06, 0.05, 0.06, { tint: [0.96, 0.98, 0.99, 1] });
  dm('cyl', 'white', 13.80, 0.90, 9.15, 0, 0, 0, 0.10, 0.22, 0.10, { tint: [0.10, 0.46, 0.24, 1] });

  // H. 28 NPC THIÊNG LIÊNG (12 Sư Thầy Tụng Kinh + Đường Tăng + Ngộ Không + Bát Giới + Sa Tăng + 8 La Hán + 4 Sư/Phật Tử) + CHÚ HEO 24×20
  if (typeof drawHumanBillboardWebgl === 'function' && st.npcs) {
    for (var ni = 0; ni < st.npcs.length; ni++) {
      drawHumanBillboardWebgl(wgl, cam, st.npcs[ni], t);
    }
  }
  if (typeof drawPigBillboardWebgl === 'function') {
    drawPigBillboardWebgl(wgl, cam, st.pig, t, false);
  }
  if (typeof drawPhysicsDebugOverlay === 'function') {
    var pgDbgObs = PAGODA_OBSTACLES.concat(typeof buildDividerWallColliders === 'function' ? buildDividerWallColliders(PAGODA_NAV_CONFIG.dividerWalls, 0.04) : []);
    drawPhysicsDebugOverlay(wgl, st.pig, pgDbgObs);
  }

  // I. CHỮ KINH PHẬT ÁNH KIM BAY NHẸ + KHÓI TRẦM XOẮN + VÒNG SÓNG CHẠM SÀN
  wgl.setBlend('alpha');
  var chantFloat = (t * 0.42) % 1.0;
  var chantAlpha = Math.sin(chantFloat * Math.PI) * (st.pig.chanting ? 0.72 : 0.44);
  dm('quad', 'chantScriptTex', -4.2, 2.35 + chantFloat * 1.45, 26.6, 0, Math.PI, 0, 2.8, 1.15, 1, { tint: [1.0, 0.92, 0.56, chantAlpha], emissive: 1.3 });
  dm('quad', 'chantScriptTex',  4.2, 2.65 + ((chantFloat + 0.5) % 1.0) * 1.45, 26.6, 0, Math.PI, 0, 2.8, 1.15, 1, { tint: [1.0, 0.92, 0.56, Math.sin(((chantFloat + 0.5) % 1.0) * Math.PI) * 0.48], emissive: 1.3 });
  wgl.setBlend(null);

  wgl.setBlend('add');
  for (var ri = 0; ri < st.ripples.length; ri++) {
    var rp = st.ripples[ri];
    var rAlpha = Math.max(0, 1 - rp.t / 0.75) * 0.65;
    dm('torus', 'white', rp.x, (rp.y || 0) + 0.03, rp.z, Math.PI * 0.5, 0, 0, 0.32 + rp.t * 0.85, 0.32 + rp.t * 0.85, 0.2, { tint: [0.98, 0.80, 0.32, rAlpha], emissive: 1.2 });
  }
  for (var spi = 0; spi < st.smokeParticles.length; spi++) {
    var sp = st.smokeParticles[spi];
    var span = Math.max(0.5, (sp.maxY || 4.6) - (sp.baseY || 2.0));
    var prog = (sp.y - (sp.baseY || 2.0)) / span;
    var sAlpha = Math.max(0.03, (1 - prog) * (st.incenseGlow > 0 ? 0.48 : 0.26));
    dm('sphere', 'white', sp.x + Math.sin(t * 2.0 + sp.phase) * 0.14, sp.y, sp.z + Math.cos(t * 1.6 + sp.phase) * 0.08, 0, 0, 0, 0.10 + prog * 0.18, 0.13 + prog * 0.18, 0.10 + prog * 0.18, { tint: [0.98, 0.92, 0.78, sAlpha], emissive: 1.0 });
  }
  wgl.setBlend(null);
}

/* ==================== 6. FALLBACK CANVAS2D CHO HEADLESS TEST 182 & THIẾT BỊ KHÔNG WEBGL ==================== */
function renderPagodaTpsScene(ctx, cam, st, W, H) {
  var t = st.t;
  ctx.fillStyle = '#3A1E12';
  ctx.fillRect(0, 0, W, H);

  drawPoly3D(ctx, cam, [[-7.2, 0, 0], [6.2, 0, 0], [6.2, 0, 14.8], [-7.2, 0, 14.8]], '#A64B2A', '#7C2D12', 1);
  for (var tz = 0; tz < 14.8; tz += 2.2) {
    drawPoly3D(ctx, cam, [[-7.2, 0.004, tz], [6.2, 0.004, tz], [6.2, 0.004, tz + 1.0], [-7.2, 0.004, tz + 1.0]], '#B55835', '#8A3B1E', 0.4);
  }
  drawPoly3D(ctx, cam, [[-1.3, 0.01, 0], [1.3, 0.01, 0], [1.3, 0.01, 14.0], [-1.3, 0.01, 14.0]], '#D6CFC2', '#8C857B', 1);

  drawPoly3D(ctx, cam, [[-7.2, 0, 0], [-7.2, 0, 14.8], [-7.2, 4.2, 14.8], [-7.2, 4.2, 0]], '#8C5B2C', '#5C341D', 1);
  drawPoly3D(ctx, cam, [[6.2, 0, 10.4], [6.2, 0, 0], [6.2, 4.2, 0], [6.2, 4.2, 10.4]], '#7C4E24', '#5C341D', 1);
  drawPoly3D(ctx, cam, [[-7.2, 0, 14.8], [-2.0, 0, 14.8], [-2.0, 4.2, 14.8], [-7.2, 4.2, 14.8]], '#855529', '#5C341D', 1);
  drawPoly3D(ctx, cam, [[2.0, 0, 14.8], [6.2, 0, 14.8], [6.2, 4.2, 14.8], [2.0, 4.2, 14.8]], '#855529', '#5C341D', 1);

  drawPoly3D(ctx, cam, [[-10.5, 0.48, 17.6], [10.5, 0.48, 17.6], [10.5, 0.48, 44.5], [-10.5, 0.48, 44.5]], '#5C261B', '#38150E', 1);
  drawPoly3D(ctx, cam, [[-1.45, 0.49, 15.2], [1.45, 0.49, 15.2], [1.45, 0.49, 34.0], [-1.45, 0.49, 34.0]], '#991B1B', '#F59E0B', 1.2);
  drawPoly3D(ctx, cam, [[5.8, 0.48, 15.2], [8.6, 0.48, 15.2], [8.6, 0.48, 17.6], [5.8, 0.48, 17.6]], '#A8A29E', '#57534E', 1);
  drawPoly3D(ctx, cam, [[6.2, 0.36, 5.6], [16.8, 0.36, 5.6], [16.8, 0.36, 14.8], [6.2, 0.36, 14.8]], '#7C5230', '#4A2C1A', 1);

  if (typeof drawPagodaWalls3D === 'function') {
    drawPagodaWalls3D(ctx, cam);
  }

  var items = [];
  function pushItem(wx, wz, fn) {
    items.push({ d: Math.hypot(wx - cam.pos.x, wz - cam.pos.z), fn: fn });
  }
  pushItem(0, 9.6, function() {
    drawBox3D(ctx, cam, 0, 0, 9.6, 2.4, 0.9, 1.8, { top: '#991B1B', front: '#7F1D1D', side: '#5C1111', stroke: '#F59E0B' });
    drawBox3D(ctx, cam, 0, 0.9, 9.6, 1.2, 1.4, 1.0, { top: '#FEF08A', front: '#FACC15', side: '#CA8A04', stroke: '#92400E' });
  });
  pushItem(-4.55, 6.7, function() {
    drawPoly3D(ctx, cam, [[-6.3, 0.1, 3.8], [-2.8, 0.1, 3.8], [-2.8, 0.1, 9.6], [-6.3, 0.1, 9.6]], '#0D9488', '#115E59', 1);
    drawBox3D(ctx, cam, -4.55, 0.1, 6.7, 0.44, 1.2, 0.44, { top: '#D6D3D1', front: '#A8A29E', side: '#78716C', stroke: '#44403C' });
    drawBox3D(ctx, cam, -4.55, 1.3, 6.7, 1.5, 1.1, 1.5, { top: '#B91C1C', front: '#991B1B', side: '#7F1D1D', stroke: '#450A0A' });
  });
  var pZs = [18.0, 22.5, 27.0, 31.5, 36.0, 40.5];
  for (var pi = 0; pi < pZs.length; pi++) {
    (function(pz) {
      pushItem(-6.6, pz, function() { drawBox3D(ctx, cam, -6.6, 0.48, pz, 0.64, 6.5, 0.64, { top: '#991B1B', front: '#B91C1C', side: '#7F1D1D', stroke: '#450A0A' }); });
      pushItem( 6.6, pz, function() { drawBox3D(ctx, cam,  6.6, 0.48, pz, 0.64, 6.5, 0.64, { top: '#991B1B', front: '#B91C1C', side: '#7F1D1D', stroke: '#450A0A' }); });
    })(pZs[pi]);
  }
  pushItem(0, 34.8, function() {
    drawBox3D(ctx, cam, 0, 0.48, 34.8, 1.4, 0.28, 1.4, { top: '#78716C', front: '#57534E', side: '#44403C', stroke: '#292524' });
    drawBox3D(ctx, cam, 0, 0.76, 34.8, 1.1, 0.95, 1.1, { top: '#92400E', front: '#78350F', side: '#5C2D0C', stroke: '#F59E0B' });
  });
  pushItem(0, 41.0, function() {
    drawBox3D(ctx, cam, 0, 0.48, 41.0, 12.0, 1.5, 4.4, { top: '#7C2D12', front: '#5C1D14', side: '#4A1810', stroke: '#2B180E' });
    drawBox3D(ctx, cam, 0, 2.0, 41.0, 3.2, 4.5, 2.2, { top: '#FEF08A', front: '#FACC15', side: '#CA8A04', stroke: '#92400E' });
  });
  pushItem(9.2, 11.4, function() {
    drawBox3D(ctx, cam, 9.2, 0.36, 11.4, 2.40, 0.24, 2.20, { top: '#A8A29E', front: '#78716C', side: '#57534E', stroke: '#292524' });
    drawBox3D(ctx, cam, 9.2, 1.10, 11.4, 1.18, 1.18, 1.18, { top: '#6B5630', front: '#4E3F22', side: '#3B2F19', stroke: '#D97706' });
  });
  pushItem(13.8, 9.6, function() {
    drawBox3D(ctx, cam, 13.8, 0.68, 9.6, 1.32, 0.10, 1.56, { top: '#7C4F2B', front: '#5C341D', side: '#4A2C1A', stroke: '#2B180E' });
    drawBatTrangTeapotSprite3D(ctx, cam, 13.8, 0.85, 9.55);
  });

  for (var ni = 0; ni < st.npcs.length; ni++) {
    (function(npc) {
      pushItem(npc.x, npc.z, function() { drawHumanTps3D(ctx, cam, npc, t); });
    })(st.npcs[ni]);
  }
  pushItem(st.pig.x, st.pig.z, function() { drawPigTps3D(ctx, cam, st.pig, t); });

  items.sort(function(a, b) { return b.d - a.d; });
  for (var ii = 0; ii < items.length; ii++) items[ii].fn();

  if (st.exitFade > 0.01) {
    ctx.save();
    ctx.fillStyle = 'rgba(246, 238, 220, ' + st.exitFade.toFixed(2) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}
`;
}
