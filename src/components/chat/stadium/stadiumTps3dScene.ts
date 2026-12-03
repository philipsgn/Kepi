/**
 * Sân Vận Động Trống Đồng FIFA World Cup — Senior Design Art 3D (Quyết định 262)
 * - Loại bỏ hoàn toàn khuôn viên/đường phố ngoài trời (`0` exterior street).
 * - Khởi đầu ngay bên trong Sảnh Đầu Đường Hầm dài 44m gồm 2 đoạn liên hoàn:
 *   1. `fan_concourse` (Đường Hầm Cổ Động Viên, Z ∈ [0, 20.5], Y = 0): Xuất phát `(0, 0, 2.2)` sau Cổng Kính Turnstile QR (`Z = 0`),
 *      khung vòm thép Trống Đồng lặp nhịp, Quầy Nước Stadium Bar (Trái) & Quầy Lưu Niệm Fan Shop (Phải), tranh LED hào khí VN.
 *   2. Ngã Tư Phân Luồng (`Z ∈ [16.5, 20.5]`): Rẽ Trái/Phải lên **2 Cầu Thang Vomitory 12 Bậc (`Z: 19.8 → 25.6`, `Y: 0 → 3.4`)** có tay vịn inox;
 *      hoặc đi thẳng qua Cổng An Ninh vào **Đoạn 2 — Đường Hầm Cầu Thủ (`player_tunnel`, `Z ∈ [20.5, 44.0]`)**.
 *   3. Hai Nhánh Phòng Thay Đồ 3D VIP World Cup (`Z ∈ [24.0, 35.5]`, `Y = 0`):
 *      - `home_locker` (Trái `X ∈ [-14.5, -2.4]`): 10 khoang tủ gỗ-đỏ có áo đấu 3D treo móc, hộp đèn tên, ghế da, hốc giày, đèn vòng trần Trống Đồng, Cryo & giường y tế.
 *      - `away_locker` (Phải `X ∈ [2.4, 14.5]`): Đối xứng 100% FIFA xanh-bạc cho Đội Khách.
 *   4. `stands_south` (`X ∈ [-24, 24], Z ∈ [25.6, 39.2], Y = 3.4..4.8`): 4 tầng bậc bê tông viền vàng + 64 ghế gập FIFA Ergonomic đúc khít
 *      phối màu Cờ Đỏ Sao Vàng nhìn xuống **Sân Cỏ 11v11 (`X ∈ [-22, 22], Z ∈ [52, 82], Y = 0.8`)** & Mái Vòm Giàn Thép Trống Đồng!
 *   5. `pitchside` (`X ∈ [-20, 20], Z ∈ [44.0, 49.5], Y = 0.8`): 2 Cabin Kỹ Thuật kính cong + 6 ghế Recaro mỗi bên, rào LED An Ninh `Z = 49.8`.
 */
export function buildStadiumTps3dSceneScript(): string {
  return String.raw`
/* ==================== 1. ĐỒ THỊ KHÔNG GIAN SVĐ TRỐNG ĐỒNG 44M TUNNEL & GRANDSTAND (STADIUM_NAV_GRAPH) ==================== */
var STADIUM_NAV_GRAPH = {
  zones: [
    { id: 'fan_concourse',  minX: -3.4,  maxX: 3.4,  minZ: 0.0,  maxZ: 20.5, floorY: 0.0 },
    { id: 'vom_left_f',     minX: -6.4,  maxX: -3.4, minZ: 14.5, maxZ: 18.2, floorY: 0.0 },
    { id: 'vom_right_f',    minX: 3.4,   maxX: 6.4,  minZ: 14.5, maxZ: 18.2, floorY: 0.0 },
    { id: 'player_tunnel',  minX: -2.4,  maxX: 2.4,  minZ: 20.5, maxZ: 44.0, floorY: 0.0 },
    { id: 'home_locker',    minX: -14.5, maxX: -2.4, minZ: 24.0, maxZ: 35.5, floorY: 0.0 },
    { id: 'away_locker',    minX: 2.4,   maxX: 14.5, minZ: 24.0, maxZ: 35.5, floorY: 0.0 },
    { id: 'pitchside',      minX: -20.0, maxX: 20.0, minZ: 44.0, maxZ: 49.5, floorY: 0.8 },
    { id: 'stands_south',   minX: -25.2, maxX: 25.2, minZ: 25.6, maxZ: 39.0, floorY: 3.4 },
    { id: 'stands_west',    minX: -35.4, maxX: -25.2,minZ: 25.6, maxZ: 98.4, floorY: 3.4 },
    { id: 'stands_east',    minX: 25.2,  maxX: 35.4, minZ: 25.6, maxZ: 98.4, floorY: 3.4 },
    { id: 'stands_north',   minX: -25.2, maxX: 25.2, minZ: 88.2, maxZ: 98.4, floorY: 3.4 },
    { id: 'trophy_vip',     minX: 7.0,   maxX: 16.5, minZ: 13.5, maxZ: 25.6, floorY: 3.4 }
  ],
  ramps: [
    { id: 'tunnel_ramp', axis: 'z', minX: -2.4, maxX: 2.4,  zStart: 37.0, zEnd: 44.0, yStart: 0.0, yEnd: 0.8, maxCurY: 2.1 },
    { id: 'left_stair',  axis: 'z', minX: -6.2, maxX: -3.8, zStart: 18.0, zEnd: 23.8, yStart: 0.0, yEnd: 3.4 },
    { id: 'right_stair', axis: 'z', minX: 3.8,  maxX: 6.2,  zStart: 18.0, zEnd: 23.8, yStart: 0.0, yEnd: 3.4 }
  ],
  edges: [
    {
      from: 'fan_concourse', to: 'vom_left_f',
      waypointsForward: [{ x: -4.4, y: 0.0, z: 16.8 }],
      waypointsBackward: [{ x: -2.2, y: 0.0, z: 16.8 }]
    },
    {
      from: 'fan_concourse', to: 'vom_right_f',
      waypointsForward: [{ x: 4.4, y: 0.0, z: 16.8 }],
      waypointsBackward: [{ x: 2.2, y: 0.0, z: 16.8 }]
    },
    {
      from: 'vom_left_f', to: 'stands_south',
      waypointsForward: [
        { x: -5.0, y: 0.0, z: 17.8 },
        { x: -5.0, y: 3.4, z: 24.0 },
        { x: -5.0, y: 3.4, z: 25.8 },
        { x: -5.0, y: 3.4, z: 27.4 }
      ],
      waypointsBackward: [
        { x: -5.0, y: 3.4, z: 27.4 },
        { x: -5.0, y: 3.4, z: 25.8 },
        { x: -5.0, y: 3.4, z: 24.0 },
        { x: -5.0, y: 0.0, z: 17.8 }
      ]
    },
    {
      from: 'vom_right_f', to: 'stands_south',
      waypointsForward: [
        { x: 5.0, y: 0.0, z: 17.8 },
        { x: 5.0, y: 3.4, z: 24.0 },
        { x: 5.0, y: 3.4, z: 25.8 },
        { x: 5.0, y: 3.4, z: 27.4 }
      ],
      waypointsBackward: [
        { x: 5.0, y: 3.4, z: 27.4 },
        { x: 5.0, y: 3.4, z: 25.8 },
        { x: 5.0, y: 3.4, z: 24.0 },
        { x: 5.0, y: 0.0, z: 17.8 }
      ]
    },
    {
      from: 'stands_south', to: 'trophy_vip',
      waypointsForward: [{ x: 11.2, y: 3.4, z: 26.4 }, { x: 11.2, y: 3.4, z: 24.4 }],
      waypointsBackward: [{ x: 11.2, y: 3.4, z: 24.4 }, { x: 11.2, y: 3.4, z: 26.4 }]
    },
    {
      from: 'stands_south', to: 'stands_west',
      waypointsForward: [{ x: -32.6, y: 3.4, z: 27.6 }],
      waypointsBackward: [{ x: -32.6, y: 3.4, z: 27.6 }]
    },
    {
      from: 'stands_south', to: 'stands_east',
      waypointsForward: [{ x: 32.6, y: 3.4, z: 27.6 }],
      waypointsBackward: [{ x: 32.6, y: 3.4, z: 27.6 }]
    },
    {
      from: 'stands_west', to: 'stands_north',
      waypointsForward: [{ x: -32.6, y: 3.4, z: 95.8 }],
      waypointsBackward: [{ x: -32.6, y: 3.4, z: 95.8 }]
    },
    {
      from: 'stands_east', to: 'stands_north',
      waypointsForward: [{ x: 32.6, y: 3.4, z: 95.8 }],
      waypointsBackward: [{ x: 32.6, y: 3.4, z: 95.8 }]
    },
    {
      from: 'fan_concourse', to: 'player_tunnel',
      waypointsForward: [{ x: 0.0, y: 0.0, z: 21.0 }],
      waypointsBackward: [{ x: 0.0, y: 0.0, z: 19.8 }]
    },
    {
      from: 'player_tunnel', to: 'home_locker',
      portals: [
        [{ x: -1.6, y: 0.0, z: 28.0 }, { x: -3.2, y: 0.0, z: 28.0 }],
        [{ x: -1.6, y: 0.0, z: 30.0 }, { x: -3.2, y: 0.0, z: 30.0 }],
        [{ x: -1.6, y: 0.0, z: 32.0 }, { x: -3.2, y: 0.0, z: 32.0 }]
      ],
      waypointsForward: [{ x: -3.2, y: 0.0, z: 30.0 }],
      waypointsBackward: [{ x: -1.6, y: 0.0, z: 30.0 }]
    },
    {
      from: 'player_tunnel', to: 'away_locker',
      portals: [
        [{ x: 1.6, y: 0.0, z: 28.0 }, { x: 3.2, y: 0.0, z: 28.0 }],
        [{ x: 1.6, y: 0.0, z: 30.0 }, { x: 3.2, y: 0.0, z: 30.0 }],
        [{ x: 1.6, y: 0.0, z: 32.0 }, { x: 3.2, y: 0.0, z: 32.0 }]
      ],
      waypointsForward: [{ x: 3.2, y: 0.0, z: 30.0 }],
      waypointsBackward: [{ x: 1.6, y: 0.0, z: 30.0 }]
    },
    {
      from: 'player_tunnel', to: 'pitchside',
      waypointsForward: [{ x: 0.0, y: 0.8, z: 44.3 }],
      waypointsBackward: [{ x: 0.0, y: 0.8, z: 43.6 }]
    }
  ],
  outerBounds: { minX: -36.0, maxX: 36.0, minZ: -0.5, maxZ: 99.0, minY: 0.65, maxY: 18.0 },
  wallMargin: 0.36,
  navBoxes: [
    // 4 Khối Khán Đài Góc Tầng 1 chặn nối tắt xuyên khối góc
    { x1: -31.8, z1: 30.0, x2: -21.6, z2: 41.2, minY: 2.2, maxY: 6.0 },
    { x1:  21.6, z1: 30.0, x2:  31.8, z2: 41.2, minY: 2.2, maxY: 6.0 },
    { x1: -31.8, z1: 86.8, x2: -21.6, z2: 94.8, minY: 2.2, maxY: 6.0 },
    { x1:  21.6, z1: 86.8, x2:  31.8, z2: 94.8, minY: 2.2, maxY: 6.0 },
    // Khối dãy ghế & bậc bê tông 4 Khán Đài (chừa cầu thang lối đi vàng) chặn cắt chéo qua khán đài
    { x1: -21.2, z1: 29.8, x2: -17.0, z2: 37.8, minY: 3.3, maxY: 6.0 },
    { x1: -15.0, z1: 29.8, x2:  -6.0, z2: 37.8, minY: 3.3, maxY: 6.0 },
    { x1:  -4.0, z1: 29.8, x2:   4.0, z2: 37.8, minY: 3.3, maxY: 6.0 },
    { x1:   6.0, z1: 29.8, x2:  15.0, z2: 37.8, minY: 3.3, maxY: 6.0 },
    { x1:  17.0, z1: 29.8, x2:  21.2, z2: 37.8, minY: 3.3, maxY: 6.0 },
    { x1: -23.5, z1: 88.8, x2: -17.0, z2: 94.6, minY: 3.3, maxY: 6.0 },
    { x1: -15.0, z1: 88.8, x2:  -1.0, z2: 94.6, minY: 3.3, maxY: 6.0 },
    { x1:   1.0, z1: 88.8, x2:  15.0, z2: 94.6, minY: 3.3, maxY: 6.0 },
    { x1:  17.0, z1: 88.8, x2:  23.5, z2: 94.6, minY: 3.3, maxY: 6.0 },
    { x1: -31.8, z1: 41.4, x2: -25.8, z2: 50.9, minY: 3.3, maxY: 6.0 },
    { x1: -31.8, z1: 53.1, x2: -25.8, z2: 65.9, minY: 3.3, maxY: 6.0 },
    { x1: -31.8, z1: 68.1, x2: -25.8, z2: 80.9, minY: 3.3, maxY: 6.0 },
    { x1: -31.8, z1: 83.1, x2: -25.8, z2: 86.8, minY: 3.3, maxY: 6.0 },
    { x1:  25.8, z1: 41.4, x2:  31.8, z2: 50.9, minY: 3.3, maxY: 6.0 },
    { x1:  25.8, z1: 53.1, x2:  31.8, z2: 65.9, minY: 3.3, maxY: 6.0 },
    { x1:  25.8, z1: 68.1, x2:  31.8, z2: 80.9, minY: 3.3, maxY: 6.0 },
    { x1:  25.8, z1: 83.1, x2:  31.8, z2: 86.8, minY: 3.3, maxY: 6.0 },
    // Quầy Bar & Fan Shop hầm CĐV + 2 Cabin Piste
    { x1: -3.40, z1: 5.2, x2: -1.95, z2: 10.2, minY: -0.2, maxY: 2.0 },
    { x1:  1.95, z1: 5.2, x2:  3.40, z2: 10.2, minY: -0.2, maxY: 2.0 },
    { x1: -12.0, z1: 45.8, x2: -3.2, z2: 48.4, minY: 0.5, maxY: 2.0 },
    { x1:   3.2, z1: 45.8, x2: 12.0, z2: 48.4, minY: 0.5, maxY: 2.0 }
  ],
  dividerWalls: [
    // Cửa kính Turnstile hậu đường hầm Z = 0
    { axis: 'z', pos: 0.0, minSpan: -3.4, maxSpan: 3.4, minY: 0.0, maxY: 4.0, openings: [] },
    // Vách Đoạn 1 Đường Hầm CĐV (X = ±3.4, Z = 0..20.5): mở rộng cửa vòm 2 Cầu thang kính Vomitory Z ∈ [14.5, 19.8]
    { axis: 'x', pos: -3.4, minSpan: 0.0, maxSpan: 20.5, minY: 0.0, maxY: 3.8, openings: [{ a1: 14.5, a2: 19.8, y1: 0.0, y2: 3.5 }] },
    { axis: 'x', pos: 3.4,  minSpan: 0.0, maxSpan: 20.5, minY: 0.0, maxY: 3.8, openings: [{ a1: 14.5, a2: 19.8, y1: 0.0, y2: 3.5 }] },
    // Cổng An Ninh ngăn Đoạn 1 ↔ Đoạn 2 tại Z = 20.5 (mở lối giữa X ∈ [-2.2, 2.2])
    { axis: 'z', pos: 20.5, minSpan: -3.4, maxSpan: 3.4, minY: 0.0, maxY: 3.8, openings: [{ a1: -2.2, a2: 2.2, y1: 0.0, y2: 3.3 }] },
    // Vách Đoạn 2 Đường Hầm Cầu Thủ (X = ±2.4, maxY = 3.16 nằm gọn dưới sàn Khán Đài Nam): mở 2 cửa Phòng Thay Đồ Z ∈ [27.5, 32.5]
    { axis: 'x', pos: -2.4, minSpan: 20.5, maxSpan: 44.0, minY: 0.0, maxY: 3.16, openings: [{ a1: 27.5, a2: 32.5, y1: 0.0, y2: 3.05 }] },
    { axis: 'x', pos: 2.4,  minSpan: 20.5, maxSpan: 44.0, minY: 0.0, maxY: 3.16, openings: [{ a1: 27.5, a2: 32.5, y1: 0.0, y2: 3.05 }] },
    // Bao ngoài 2 Phòng Thay Đồ (Z = 24.0..35.5, X = ±14.5)
    { axis: 'x', pos: -14.5, minSpan: 24.0, maxSpan: 35.5, minY: 0.0, maxY: 3.16, openings: [] },
    { axis: 'z', pos: 24.0,  minSpan: -14.5, maxSpan: -2.4, minY: 0.0, maxY: 3.16, openings: [] },
    { axis: 'z', pos: 35.5,  minSpan: -14.5, maxSpan: -2.4, minY: 0.0, maxY: 3.16, openings: [] },
    { axis: 'x', pos: 14.5,  minSpan: 24.0, maxSpan: 35.5, minY: 0.0, maxY: 3.16, openings: [] },
    { axis: 'z', pos: 24.0,  minSpan: 2.4,  maxSpan: 14.5, minY: 0.0, maxY: 3.16, openings: [] },
    { axis: 'z', pos: 35.5,  minSpan: 2.4,  maxSpan: 14.5, minY: 0.0, maxY: 3.16, openings: [] },
    // Rào An Ninh sát đường biên Pitchside (Z = 49.5) + 2 biên piste (X = ±20.0)
    { axis: 'z', pos: 49.5,  minSpan: -20.0, maxSpan: 20.0, minY: 0.8, maxY: 3.0, openings: [] },
    { axis: 'x', pos: -20.0, minSpan: 44.0, maxSpan: 49.5, minY: 0.8, maxY: 3.0, openings: [] },
    { axis: 'x', pos: 20.0,  minSpan: 44.0, maxSpan: 49.5, minY: 0.8, maxY: 3.0, openings: [] },
    // Tường bao kín mặt sau Khán Đài Nam & Hành Lang Vòng 360° (Z = 25.5: chỉ mở 2 cửa Vomitory & 1 cửa vòm Sảnh VIP!)
    { axis: 'z', pos: 25.5, minSpan: -35.6, maxSpan: 35.6, minY: 3.4, maxY: 13.8, openings: [
      { a1: -6.2, a2: -3.8, y1: 3.4, y2: 6.4 },
      { a1:  3.8, a2:  6.2, y1: 3.4, y2: 6.4 },
      { a1:  8.4, a2: 14.0, y1: 3.4, y2: 6.4 }
    ] },
    { axis: 'x', pos: -35.2, minSpan: 25.5, maxSpan: 98.4, minY: 3.4, maxY: 13.8, openings: [] },
    { axis: 'x', pos:  35.2, minSpan: 25.5, maxSpan: 98.4, minY: 3.4, maxY: 13.8, openings: [] },
    { axis: 'z', pos:  98.4, minSpan: -35.4, maxSpan: 35.4, minY: 3.4, maxY: 13.8, openings: [] },
    // Tường ngoài & mái kín giếng cầu thang Vomitory (X = ±6.36, Z = 14.48..25.5) chống lọt camera ra ngoài giếng thang
    { axis: 'x', pos: -6.36, minSpan: 14.48, maxSpan: 25.5, minY: 0.0, maxY: 6.8, openings: [] },
    { axis: 'x', pos:  6.36, minSpan: 14.48, maxSpan: 25.5, minY: 0.0, maxY: 6.8, openings: [] },
    { axis: 'z', pos: 14.48, minSpan: -6.4,  maxSpan: -3.4, minY: 0.0, maxY: 6.8, openings: [] },
    { axis: 'z', pos: 14.48, minSpan:  3.4,  maxSpan:  6.4, minY: 0.0, maxY: 6.8, openings: [] },
    // Tường bao kín Sảnh Cúp Vàng VIP (Y = 3.4..6.8) — X = 7.0 đóng kín đồng bộ 3D, vào qua cửa vòm Z = 25.5!
    { axis: 'z', pos: 13.5, minSpan: 7.0,  maxSpan: 16.5, minY: 3.4, maxY: 6.8, openings: [] },
    { axis: 'x', pos: 16.5, minSpan: 13.5, maxSpan: 25.5, minY: 3.4, maxY: 6.8, openings: [] },
    { axis: 'x', pos: 7.0,  minSpan: 13.5, maxSpan: 25.5, minY: 3.4, maxY: 6.8, openings: [] }
  ],
  slabs: [
    // Trần Đoạn 1 Đường Hầm CĐV Y = 3.20 (yTop = 3.26 < 3.28 đáy sàn Khán Đài Nam — 0% trồi lên sàn!)
    { minX: -3.5, maxX: 3.5, minZ: 0.0, maxZ: 20.5, yLow: 3.14, yHigh: 3.28 },
    // Trần Đường Hầm Cầu Thủ (dừng gọn tại cổng vòm Z = 39.25 dưới Khán Đài Nam)
    { minX: -2.6, maxX: 2.6, minZ: 20.5, maxZ: 39.25, yLow: 3.14, yHigh: 3.28 },
    // Trần 2 Phòng Thay Đồ Y = 3.20 (nằm hẳn dưới sàn bê tông 3.40m)
    { minX: -14.5, maxX: 14.5, minZ: 24.0, maxZ: 35.5, yLow: 3.14, yHigh: 3.28 },
    // Sàn Khán Đài Nam + Bệ Góc Tây/Đông Y = 3.4
    { minX: -35.6, maxX: 35.6, minZ: 25.5, maxZ: 39.2, yLow: 3.28, yHigh: 3.44 },
    // Sàn Khán Đài Tây & Đông + Hành lang vòng 360° Y = 3.4
    { minX: -35.6, maxX: -25.2, minZ: 39.2, maxZ: 98.4, yLow: 3.28, yHigh: 3.44 },
    { minX:  25.2, maxX:  35.6, minZ: 39.2, maxZ: 98.4, yLow: 3.28, yHigh: 3.44 },
    // Sàn Khán Đài Bắc + Hành lang Bắc Y = 3.4
    { minX: -25.2, maxX:  25.2, minZ: 88.0, maxZ: 98.4, yLow: 3.28, yHigh: 3.44 },
    // Sảnh Cúp Vàng VIP sàn (Y = 3.4) & trần kín (Y = 6.72)
    { minX: 7.0,   maxX: 16.5, minZ: 13.5, maxZ: 25.5, yLow: 3.28, yHigh: 3.44 },
    { minX: 7.0,   maxX: 16.5, minZ: 13.5, maxZ: 25.5, yLow: 6.64, yHigh: 6.84 }
  ],
  camBoxes: [
    // 4 trụ Turnstile QR hai bên lối thảm đỏ
    { x1: -2.48, y1: 0.0, z1: 0.07, x2: -2.22, y2: 1.12, z2: 1.03 },
    { x1: -1.31, y1: 0.0, z1: 0.07, x2: -1.05, y2: 1.12, z2: 1.03 },
    { x1:  1.05, y1: 0.0, z1: 0.07, x2:  1.31, y2: 1.12, z2: 1.03 },
    { x1:  2.22, y1: 0.0, z1: 0.07, x2:  2.48, y2: 1.12, z2: 1.03 },
    // Quầy Bar & Quầy Fan Shop trong Đường Hầm CĐV
    { x1: -3.40, y1: 0.0, z1: 5.0,  x2: -2.15, y2: 1.55, z2: 10.0 },
    { x1:  2.15, y1: 0.0, z1: 5.0,  x2:  3.40, y2: 2.10, z2: 10.0 },
    // Bệ Cúp Vàng VIP
    { x1:  9.95, y1: 3.4, z1: 17.6, x2: 12.45, y2: 5.4, z2: 19.6 },
    // 2 Cabin Kỹ Thuật kính ngoài đường piste
    { x1: -11.8, y1: 0.8, z1: 45.9, x2: -3.4,  y2: 2.65, z2: 48.2 },
    { x1:  3.4,  y1: 0.8, z1: 45.9, x2: 11.8,  y2: 2.65, z2: 48.2 },
    // Khối bậc bê tông hàng ghế sau trên Khán Đài Nam
    { x1: -21.0, y1: 3.4, z1: 29.6, x2: -6.2,  y2: 4.96, z2: 33.8 },
    { x1:  -3.6, y1: 3.4, z1: 29.6, x2:  3.6,  y2: 4.96, z2: 33.8 },
    { x1:   6.2, y1: 3.4, z1: 29.6, x2: 21.0,  y2: 4.96, z2: 33.8 }
  ]
};

function getStadiumTierY(x, z) {
  // Khán Đài Nam (Z ∈ [28.2, 36.2], X ∈ [-21.5, 21.5]): cầu thang vàng ±5 & ±16 có bậc lên khớp bằng phẳng với từng hàng ghế!
  if (z >= 28.2 && z <= 36.2 && x >= -21.5 && x <= 21.5) {
    var onSouthAisle = (Math.abs(Math.abs(x) - 5.0) < 1.05 || Math.abs(Math.abs(x) - 16.0) < 1.02);
    if (z < 29.6) {
      if (onSouthAisle) return Math.round((3.4 + Math.max(0, Math.min(1, (z - 28.2) / 1.4)) * 1.56) * 100) / 100;
      return 3.4;
    }
    if (z <= 31.8) return 4.96;
    if (z <= 34.0) return 4.44;
    if (z <= 36.0) return 3.92;
    return 3.4;
  }
  // Khán Đài Tây (X ∈ [-33.0, -27.2], Z ∈ [40.0, 87.0])
  if (x <= -27.2 && x >= -33.0 && z >= 40.0 && z <= 87.0) {
    var onWestAisle = (Math.abs(z - 52.0) < 1.1 || Math.abs(z - 67.0) < 1.1 || Math.abs(z - 82.0) < 1.1);
    if (x < -31.8) {
      if (onWestAisle) return Math.round((3.4 + Math.max(0, Math.min(1, (-x - 33.0) / -1.2)) * 1.56) * 100) / 100;
      return 3.4;
    }
    if (x <= -30.4) return 4.96;
    if (x <= -28.8) return 4.44;
    return 3.92;
  }
  // Khán Đài Đông (X ∈ [27.2, 33.0], Z ∈ [40.0, 87.0])
  if (x >= 27.2 && x <= 33.0 && z >= 40.0 && z <= 87.0) {
    var onEastAisle = (Math.abs(z - 52.0) < 1.1 || Math.abs(z - 67.0) < 1.1 || Math.abs(z - 82.0) < 1.1);
    if (x > 31.8) {
      if (onEastAisle) return Math.round((3.4 + Math.max(0, Math.min(1, (33.0 - x) / 1.2)) * 1.56) * 100) / 100;
      return 3.4;
    }
    if (x >= 30.4) return 4.96;
    if (x >= 28.8) return 4.44;
    return 3.92;
  }
  // Khán Đài Bắc (Z ∈ [90.0, 95.9], X ∈ [-24.5, 24.5])
  if (z >= 90.0 && z <= 95.9 && x >= -24.5 && x <= 24.5) {
    var onNorthAisle = (Math.abs(x + 16.0) < 1.1 || Math.abs(x) < 1.1 || Math.abs(x - 16.0) < 1.1);
    if (z > 94.6) {
      if (onNorthAisle) return Math.round((3.4 + Math.max(0, Math.min(1, (95.9 - z) / 1.3)) * 1.56) * 100) / 100;
      return 3.4;
    }
    if (z >= 93.2) return 4.96;
    if (z >= 91.6) return 4.44;
    return 3.92;
  }
  return 3.4;
}

function getStadiumSurfaceY(x, z, curY) {
  var cy = curY || 0;
  var onVomLanding = (z >= 23.8 && z <= 25.8 && ((x >= -6.4 && x <= -3.6) || (x >= 3.6 && x <= 6.4)));
  if (onVomLanding && cy >= 1.8) return 3.4;
  if (x >= -6.3 && x <= -3.7 && z >= 18.0 && z <= 23.8 && (cy >= 0.0 || z <= 19.2)) {
    return Math.max(0, Math.min(1, (z - 18.0) / 5.8)) * 3.4;
  }
  if (x >= 3.7 && x <= 6.3 && z >= 18.0 && z <= 23.8 && (cy >= 0.0 || z <= 19.2)) {
    return Math.max(0, Math.min(1, (z - 18.0) / 5.8)) * 3.4;
  }
  if (x >= -2.4 && x <= 2.4 && z >= 37.0 && z <= 44.0 && cy <= 2.1) {
    return Math.max(0, Math.min(1, (z - 37.0) / 7.0)) * 0.8;
  }
  // Đang ở tầng khán đài / Sảnh Cúp VIP (cy >= 2.2) -> KHÔNG BAO GIỜ rớt về 0.0 ở kẽ X=6.4..7.0 hay góc
  if (cy >= 2.2) return getStadiumTierY(x, z);
  if (typeof getNavGraphSurfaceY === 'function') {
    return getNavGraphSurfaceY(STADIUM_NAV_GRAPH, x, z, curY);
  }
  if (z >= 44.0) return 0.8;
  return 0.0;
}

function getStadiumZoneAt(x, y, z) {
  if ((y || 0) >= 2.2) {
    if (z < 25.6 && x >= 7.0) return 'trophy_vip';
    if (z >= 88.2 && x >= -25.2 && x <= 25.2) return 'stands_north';
    if (x < -25.2) return 'stands_west';
    if (x > 25.2) return 'stands_east';
    return 'stands_south';
  }
  if (z >= 44.0) return 'pitchside';
  if (z >= 20.5) {
    if (x < -2.4 && z >= 24.0 && z <= 35.5) return 'home_locker';
    if (x > 2.4 && z >= 24.0 && z <= 35.5) return 'away_locker';
    return 'player_tunnel';
  }
  return 'fan_concourse';
}

function buildStadiumStandSeatsData() {
  var allSeats = [];
  var freeStools = [];
  var fanNpcs = [];
  var id = 0;
  var fanCols = ['#DC2626', '#FACC15', '#E11D48', '#FFFFFF'];

  function pushSeat(x, y, z, stand, rotY, isVip, occupied, tierIdx, colIdx) {
    var seatCol = isVip
      ? [0.96, 0.78, 0.14, 1]
      : (((colIdx + tierIdx) % 5 === 0) ? [0.96, 0.76, 0.16, 1] : [0.84, 0.14, 0.14, 1]);
    var seat = {
      id: occupied ? -1 : id++,
      x: x, y: y, z: z,
      lookX: 0.0, lookZ: 67.0,
      stand: stand, rotY: rotY,
      isVip: !!isVip, occupied: !!occupied,
      seatCol: seatCol
    };
    allSeats.push(seat);
    if (!occupied) {
      freeStools.push({ id: seat.id, x: x, y: y, z: z, lookX: 0.0, lookZ: 67.0, stand: stand, rotY: rotY });
    } else {
      fanNpcs.push({
        x: x, y: y, z: z,
        yaw: Math.atan2(0.0 - x, 67.0 - z),
        role: 'vn_fan',
        shirt: fanCols[(tierIdx + colIdx) % fanCols.length],
        hair: (tierIdx + colIdx) % 2 === 0 ? '#1C1917' : '#292524',
        moving: false, seated: true, seatFwd: 0.14,
        phase: tierIdx * 0.65 + colIdx * 0.35,
        carryProp: ((colIdx + tierIdx) % 4 === 0) ? 'vn_flag' : 'none'
      });
    }
  }

  // 0..5: 6 ghế VIP trung tâm Hàng 1 Khán Đài Nam (giữ nguyên ID 0..5 tương thích Test 195/199)
  var vipXs = [-1.8, -1.08, -0.36, 0.36, 1.08, 1.8];
  for (var vi = 0; vi < vipXs.length; vi++) {
    pushSeat(vipXs[vi], 3.40, 37.2, 'south', 0, true, false, 0, vi);
  }

  // Khán Đài Nam 4 Hàng (X ∈ [-19.8, 19.85], trừ 4 cầu thang lối đi vàng |X|≈5, |X|≈16 & 6 ghế VIP hàng 0)
  var southRows = [
    { z: 37.2, y: 3.40 },
    { z: 35.0, y: 3.92 },
    { z: 32.8, y: 4.44 },
    { z: 30.6, y: 4.96 }
  ];
  for (var sr = 0; sr < southRows.length; sr++) {
    var srd = southRows[sr];
    var sColIdx = 0;
    for (var sx = -19.8; sx <= 19.85; sx += 0.90) {
      sx = Math.round(sx * 100) / 100;
      if (Math.abs(Math.abs(sx) - 5.0) < 1.1 || Math.abs(Math.abs(sx) - 16.0) < 1.0) continue;
      if (sr === 0 && Math.abs(sx) < 2.2) continue;
      var sOcc = ((sColIdx + sr) % 2 === 1);
      pushSeat(sx, srd.y, srd.z, 'south', 0, false, sOcc, sr, sColIdx);
      sColIdx++;
    }
  }

  // Khán Đài Tây (-X) & Khán Đài Đông (+X) 4 Hàng (Z ∈ [42.0, 86.5], trừ 3 lối đi Vomitory 52/67/82)
  var sideRows = [
    { off: 26.4, y: 3.40 },
    { off: 28.0, y: 3.92 },
    { off: 29.6, y: 4.44 },
    { off: 31.2, y: 4.96 }
  ];
  for (var wr = 0; wr < sideRows.length; wr++) {
    var wInfo = sideRows[wr];
    var sideColIdx = 0;
    for (var sz = 42.0; sz <= 86.5; sz += 1.4) {
      sz = Math.round(sz * 100) / 100;
      if (Math.abs(sz - 52.0) < 1.2 || Math.abs(sz - 67.0) < 1.2 || Math.abs(sz - 82.0) < 1.2) continue;
      pushSeat(-wInfo.off, wInfo.y, sz, 'west', Math.PI * 0.5, false, (sideColIdx + wr) % 2 === 1, wr, sideColIdx);
      pushSeat( wInfo.off, wInfo.y, sz, 'east', -Math.PI * 0.5, false, (sideColIdx + wr + 1) % 2 === 1, wr, sideColIdx);
      sideColIdx++;
    }
  }

  // Khán Đài Bắc 4 Hàng (X ∈ [-23.0, 23.05], trừ 3 lối đi -16 / 0 / +16)
  var northRows = [
    { z: 89.2, y: 3.40 },
    { z: 90.8, y: 3.92 },
    { z: 92.4, y: 4.44 },
    { z: 94.0, y: 4.96 }
  ];
  for (var nr = 0; nr < northRows.length; nr++) {
    var nInfo = northRows[nr];
    var nColIdx = 0;
    for (var nx2 = -23.0; nx2 <= 23.05; nx2 += 1.2) {
      nx2 = Math.round(nx2 * 100) / 100;
      if (Math.abs(nx2 + 16.0) < 1.2 || Math.abs(nx2) < 1.2 || Math.abs(nx2 - 16.0) < 1.2) continue;
      pushSeat(nx2, nInfo.y, nInfo.z, 'north', Math.PI, false, (nColIdx + nr) % 2 === 1, nr, nColIdx);
      nColIdx++;
    }
  }

  return { allSeats: allSeats, freeStools: freeStools, fanNpcs: fanNpcs };
}

function createStadiumStools() {
  return buildStadiumStandSeatsData().freeStools;
}

function createStadiumNpcs(prebuiltFans) {
  var npcs = [];
  // 1. 11 Cầu Thủ ĐT Việt Nam (1 GK + 10 Cầu thủ Đỏ Sao Vàng trên sân cỏ X ∈ [-21, 21], Z ∈ [52.5, 81.5], Y = 0.8)
  npcs.push({ x: -20.6, y: 0.8, z: 67.0, vx: 0.0, vz: 1.5, minX: -20.9, maxX: -20.3, minZ: 64.0, maxZ: 70.0, yaw: Math.PI * 0.5, role: 'gk', shirt: '#16A34A', hair: '#1C1917', moving: true, seated: false, phase: 0.2, carryProp: 'none' });
  var vnForm = [
    [-15.0, 56.5], [-14.2, 63.5], [-14.2, 70.5], [-15.0, 77.5],
    [-6.5,  58.5], [-4.5,  67.0], [-6.5,  75.5],
    [4.0,   57.5], [6.8,   67.0], [4.0,   76.5]
  ];
  for (var vi = 0; vi < vnForm.length; vi++) {
    var vp = vnForm[vi];
    npcs.push({
      x: vp[0], y: 0.8, z: vp[1],
      vx: (vi % 2 === 0 ? 1.7 : -1.5), vz: (vi % 3 === 0 ? 1.3 : -1.2),
      minX: Math.max(-19.0, vp[0] - 5.2), maxX: Math.min(18.5, vp[0] + 5.8),
      minZ: Math.max(53.2, vp[1] - 4.0),  maxZ: Math.min(80.8, vp[1] + 4.0),
      yaw: Math.PI * 0.5,
      role: vi === 8 ? 'vn_captain' : 'vn_player',
      shirt: '#DC2626', hair: vi % 2 === 0 ? '#1C1917' : '#292524',
      moving: true, seated: false, phase: vi * 0.45, carryProp: 'none'
    });
  }

  // 2. 11 Cầu Thủ Đội Khách (1 GK + 10 Cầu thủ Xanh Dương)
  npcs.push({ x: 20.6, y: 0.8, z: 67.0, vx: 0.0, vz: -1.5, minX: 20.3, maxX: 20.9, minZ: 64.0, maxZ: 70.0, yaw: -Math.PI * 0.5, role: 'gk', shirt: '#EAB308', hair: '#451A03', moving: true, seated: false, phase: 0.7, carryProp: 'none' });
  var awForm = [
    [15.0, 56.5], [14.2, 63.5], [14.2, 70.5], [15.0, 77.5],
    [6.5,  58.5], [4.5,  67.0], [6.5,  75.5],
    [-4.0, 57.5], [-6.8, 67.0], [-4.0, 76.5]
  ];
  for (var ai = 0; ai < awForm.length; ai++) {
    var ap = awForm[ai];
    npcs.push({
      x: ap[0], y: 0.8, z: ap[1],
      vx: (ai % 2 === 0 ? -1.6 : 1.5), vz: (ai % 3 === 0 ? -1.3 : 1.2),
      minX: Math.max(-18.5, ap[0] - 5.8), maxX: Math.min(19.0, ap[0] + 5.2),
      minZ: Math.max(53.2, ap[1] - 4.0),  maxZ: Math.min(80.8, ap[1] + 4.0),
      yaw: -Math.PI * 0.5,
      role: 'away_player',
      shirt: '#2563EB', hair: ai % 2 === 0 ? '#451A03' : '#1E293B',
      moving: true, seated: false, phase: ai * 0.52, carryProp: 'none'
    });
  }

  // 3. Đủ 3 Trọng Tài (1 Trọng tài chính + 2 Trọng tài biên cầm cờ)
  npcs.push({ x: 0.0, y: 0.8, z: 67.0, vx: 1.1, vz: 0.8, minX: -11.0, maxX: 11.0, minZ: 56.0, maxZ: 78.0, yaw: 0.4, role: 'referee', shirt: '#0F172A', hair: '#111827', moving: true, seated: false, phase: 0.3, carryProp: 'none' });
  npcs.push({ x: -5.0, y: 0.8, z: 51.4, vx: 1.4, vz: 0.0, minX: -20.5, maxX: 0.5, minZ: 51.3, maxZ: 51.5, yaw: 0.0, role: 'linesman', shirt: '#0F172A', hair: '#1C1917', moving: true, seated: false, phase: 1.1, carryProp: 'flag' });
  npcs.push({ x: 5.0,  y: 0.8, z: 82.6, vx: -1.4, vz: 0.0, minX: -0.5, maxX: 20.5, minZ: 82.5, maxZ: 82.7, yaw: Math.PI, role: 'linesman', shirt: '#0F172A', hair: '#292524', moving: true, seated: false, phase: 1.9, carryProp: 'flag' });

  // 4. Hai Cabin Kỹ Thuật Đầy Đủ (2 HLV trưởng chỉ đạo + 8 Cầu thủ dự bị ngồi ghế Recaro ngoài đường pitch)
  npcs.push({ x: -4.2, y: 0.8, z: 47.8, yaw: 0.1,  role: 'vn_coach',   shirt: '#1E3A8A', hair: '#1C1917', moving: false, seated: false, phase: 0.4, carryProp: 'board' });
  npcs.push({ x:  4.2, y: 0.8, z: 47.8, yaw: -0.1, role: 'away_coach', shirt: '#0F172A', hair: '#451A03', moving: false, seated: false, phase: 0.9, carryProp: 'board' });
  for (var sh = 0; sh < 4; sh++) {
    npcs.push({ x: -10.8 + sh * 1.45, y: 0.8, z: 46.8, yaw: 0.0, role: 'sub_home', shirt: '#F97316', hair: '#1C1917', moving: false, seated: true, phase: sh * 0.6, carryProp: 'none' });
    npcs.push({ x:   6.4 + sh * 1.45, y: 0.8, z: 46.8, yaw: 0.0, role: 'sub_away', shirt: '#84CC16', hair: '#292524', moving: false, seated: true, phase: sh * 0.7, carryProp: 'none' });
  }

  // 5. Lực Lượng An Ninh Áo Phản Quang (Cổng Soát Vé, Cổng Hầm Cầu Thủ, 2 Phòng Thay Đồ & Dàn An Ninh Biên Sân)
  var stewards = [
    [-2.5, 0.0, 1.2, 0.0], [2.5, 0.0, 1.2, 0.0],
    [-2.5, 0.0, 20.2, Math.PI], [2.5, 0.0, 20.2, Math.PI],
    [-2.8, 0.0, 28.0, Math.PI * 0.5], [2.8, 0.0, 28.0, -Math.PI * 0.5],
    [-16.0, 0.8, 49.2, Math.PI], [-9.6, 0.8, 49.2, Math.PI], [-3.2, 0.8, 49.2, Math.PI],
    [3.2, 0.8, 49.2, Math.PI], [9.6, 0.8, 49.2, Math.PI], [16.0, 0.8, 49.2, Math.PI]
  ];
  for (var si = 0; si < stewards.length; si++) {
    var stw = stewards[si];
    npcs.push({
      x: stw[0], y: stw[1], z: stw[2], yaw: stw[3],
      role: 'steward', shirt: '#FACC15', hair: '#1E293B',
      moving: false, seated: false, phase: si * 0.35, carryProp: 'none'
    });
  }

  // 6. Nhân Viên Quầy Nước & Fan Shop + Hậu Trường 2 Phòng Thay Đồ + Báo Chí
  npcs.push({ x: -2.6, y: 0.0, z: 7.8,  yaw: Math.PI * 0.5,  role: 'barista', shirt: '#0EA5E9', hair: '#1C1917', moving: false, seated: false, phase: 0.2, carryProp: 'coffee' });
  npcs.push({ x:  2.6, y: 0.0, z: 7.8,  yaw: -Math.PI * 0.5, role: 'adidas_staff', shirt: '#DC2626', hair: '#292524', moving: false, seated: false, phase: 0.8, carryProp: 'none' });
  npcs.push({ x: -8.5, y: 0.0, z: 29.8, yaw: 0.4,  role: 'vn_player',   shirt: '#DC2626', hair: '#1C1917', moving: false, seated: false, phase: 0.3, carryProp: 'ball' });
  npcs.push({ x:  8.5, y: 0.0, z: 29.8, yaw: -0.4, role: 'away_player', shirt: '#2563EB', hair: '#451A03', moving: false, seated: false, phase: 1.1, carryProp: 'none' });
  npcs.push({ x: 11.2, y: 3.4, z: 21.8, yaw: 0.0,  role: 'press', shirt: '#475569', hair: '#1C1917', moving: false, seated: false, phase: 0.8, carryProp: 'camera' });
  npcs.push({ x: -14.5,y: 0.8, z: 48.8, yaw: 0.2,  role: 'press', shirt: '#0F766E', hair: '#292524', moving: false, seated: false, phase: 1.5, carryProp: 'camera' });

  // 7. Biển Cổ Động Viên Ngồi Đúng Tâm Ghế Trên 4 Mặt Khán Đài (~260+ CĐV 3D vẫy cờ, đồng bộ 1:1 ghế trống cho Heo!)
  var seatFans = prebuiltFans || buildStadiumStandSeatsData().fanNpcs;
  for (var fi = 0; fi < seatFans.length; fi++) {
    npcs.push(seatFans[fi]);
  }
  return npcs;
}

function createStadiumTpsState() {
  var seatData = buildStadiumStandSeatsData();
  var npcs = createStadiumNpcs(seatData.fanNpcs);
  var stools = seatData.freeStools;
  return {
    standSeats: seatData.allSeats,
    room: 'fan_concourse',
    zone: 'fan_concourse',
    pig: {
      x: 0.0, y: 0.0, z: 3.2, yaw: 0.0,
      targetX: 0.0, targetZ: 3.2,
      waypoints: [],
      walking: false, seated: false, eating: false,
      seatChairId: -1, pendingSeatId: -1, pendingAction: null,
      wearingVietnamKit: false, wearingKit: false,
      outfit: 'none', liftedTrophy: false,
      cheering: false, _stuckTimer: 0
    },
    stools: stools,
    npcs: npcs,
    ball: { x: 0.0, y: 0.94, z: 67.0, shooting: false, shootT: 0 },
    vnScore: 2,
    goalFlashUntil: 0,
    confettiUntil: 0,
    waveUntil: 0,
    rightDoorOpen: 0.45,
    exitFade: 0,
    exiting: false,
    ripples: [],
    toast: 'Chào mừng vào Đường Hầm 44m SVĐ Trống Đồng! Ghé Quầy Fan Shop, rẽ Vomitory lên Ghế Khán Đài hoặc đi tiếp qua Hầm Cầu Thủ (2 Phòng Thay Đồ) ⚽🏟️',
    toastUntil: 5.5,
    t: 0
  };
}

// Nguồn sự thật chung 1:1 giữa Physics (Circle-AABB Slide + Spatial Hash) & Debug Wireframe SVĐ (QĐ 307)
function getStadiumPhysicsData(st) {
  if (st && st._physData) return st._physData;
  var boxes = (typeof buildDividerWallColliders === 'function')
    ? buildDividerWallColliders(STADIUM_NAV_GRAPH.dividerWalls, 0.08)
    : [];
  var statics = [
    // 2 trụ Turnstile QR rìa cửa vào (mở thông lối giữa rộng thoáng X ∈ [-2.2, 2.2] — QĐ 313)
    { x1: -2.48, z1: 0.07, x2: -2.22, z2: 1.03, minY: -0.2, maxY: 1.15 },
    { x1:  2.22, z1: 0.07, x2:  2.48, z2: 1.03, minY: -0.2, maxY: 1.15 },
    // Quầy Bar & Fan Shop hầm CĐV (thu gọn nhẹ lề vào sát tường để đi lại thoáng)
    { x1: -3.40, z1: 5.20, x2: -2.35, z2: 10.20, minY: -0.2, maxY: 1.55 },
    { x1:  2.35, z1: 5.20, x2:  3.40, z2: 10.20, minY: -0.2, maxY: 1.55 },
    // Thành 2 dốc kính Vomitory nới rộng lọt lòng (X = ±6.18 / ±3.82, Z = 18.0..25.4)
    { x1: -6.32, z1: 18.0, x2: -6.18, z2: 25.45, minY: 0.0, maxY: 4.35 },
    { x1: -3.82, z1: 18.0, x2: -3.68, z2: 25.45, minY: 0.0, maxY: 4.35 },
    { x1:  3.68, z1: 18.0, x2:  3.82, z2: 25.45, minY: 0.0, maxY: 4.35 },
    { x1:  6.18, z1: 18.0, x2:  6.32, z2: 25.45, minY: 0.0, maxY: 4.35 },
    // Bể sục Cryo & Bàn sa bàn 2 Phòng Thay Đồ
    { x1: -9.32, z1: 29.18, x2: -7.48, z2: 30.42, minY: -0.2, maxY: 1.15 },
    { x1:  7.48, z1: 29.18, x2:  9.32, z2: 30.42, minY: -0.2, maxY: 1.15 },
    { x1: -12.57, z1: 24.48, x2: -11.08, z2: 25.67, minY: -0.2, maxY: 1.15 },
    { x1:  11.08, z1: 24.48, x2:  12.57, z2: 25.67, minY: -0.2, maxY: 1.15 },
    // 2 Cabin Kỹ Thuật kính cong ngoài đường Piste
    { x1: -11.80, z1: 46.00, x2: -3.40, z2: 48.20, minY: 0.5, maxY: 2.20 },
    { x1:   3.40, z1: 46.00, x2: 11.80, z2: 48.20, minY: 0.5, maxY: 2.20 },
    // Bệ Cúp Vàng & Bàn họp báo Sảnh VIP
    { x1: 9.83, z1: 17.53, x2: 12.57, z2: 19.67, minY: 3.3, maxY: 4.85 },
    // 4 Khán Đài Góc Tầng 1 & 4 Khán Đài Góc Tầng 2 — Circle-OBB xoay đúng 45° khớp 1:1 mesh bowlCorners (QĐ 309 — hết Hình 5!)
    { isObb: true, cx: -25.6, cz: 36.2, sx: 9.2, sz: 4.2, ry: -Math.PI * 0.75, minY: 3.3, maxY: 4.95 },
    { isObb: true, cx:  25.6, cz: 36.2, sx: 9.2, sz: 4.2, ry:  Math.PI * 0.75, minY: 3.3, maxY: 4.95 },
    { isObb: true, cx: -25.6, cz: 90.6, sx: 9.2, sz: 4.2, ry: -Math.PI * 0.25, minY: 3.3, maxY: 4.95 },
    { isObb: true, cx:  25.6, cz: 90.6, sx: 9.2, sz: 4.2, ry:  Math.PI * 0.25, minY: 3.3, maxY: 4.95 },
    { isObb: true, cx: -31.8, cz: 30.2, sx: 18.0, sz: 5.4, ry: -Math.PI * 0.75, minY: 4.95, maxY: 8.8 },
    { isObb: true, cx:  31.8, cz: 30.2, sx: 18.0, sz: 5.4, ry:  Math.PI * 0.75, minY: 4.95, maxY: 8.8 },
    { isObb: true, cx: -31.8, cz: 93.8, sx: 18.0, sz: 5.4, ry: -Math.PI * 0.25, minY: 4.95, maxY: 8.8 },
    { isObb: true, cx:  31.8, cz: 93.8, sx: 18.0, sz: 5.4, ry:  Math.PI * 0.25, minY: 4.95, maxY: 8.8 }
  ];
  // Khối Bê Tông Giật Cấp 4 Khán Đài (Nam / Tây / Đông / Bắc) nới rộng lọt lòng lối đi vàng ≥ 2.44m chống kẹt rìa (QĐ 314)
  var sTierDefs = [{ z: 35.0, topY: 3.92 }, { z: 32.8, topY: 4.44 }, { z: 30.6, topY: 4.96 }];
  var sTierSegs = [[-21.2, -17.22], [-14.78, -6.22], [-3.78, 3.78], [6.22, 14.78], [17.22, 21.2]];
  for (var stiP = 0; stiP < sTierDefs.length; stiP++) {
    var td = sTierDefs[stiP];
    for (var sgiP = 0; sgiP < sTierSegs.length; sgiP++) {
      statics.push({ x1: sTierSegs[sgiP][0], z1: td.z - 1.0, x2: sTierSegs[sgiP][1], z2: td.z + 1.0, minY: 3.30, maxY: td.topY - 0.14 });
    }
  }
  var wSideTiers = [{ off: 28.0, topY: 3.92 }, { off: 29.6, topY: 4.44 }, { off: 31.2, topY: 4.96 }];
  var wSideSegs = [[41.0, 50.65], [53.35, 65.65], [68.35, 80.65], [83.35, 87.5]];
  for (var wtiP = 0; wtiP < wSideTiers.length; wtiP++) {
    var wtd = wSideTiers[wtiP];
    for (var wsgiP = 0; wsgiP < wSideSegs.length; wsgiP++) {
      statics.push({ x1: -wtd.off - 0.75, z1: wSideSegs[wsgiP][0], x2: -wtd.off + 0.75, z2: wSideSegs[wsgiP][1], minY: 3.30, maxY: wtd.topY - 0.14 });
      statics.push({ x1:  wtd.off - 0.75, z1: wSideSegs[wsgiP][0], x2:  wtd.off + 0.75, z2: wSideSegs[wsgiP][1], minY: 3.30, maxY: wtd.topY - 0.14 });
    }
  }
  var nTierDefs = [{ z: 90.8, topY: 3.92 }, { z: 92.4, topY: 4.44 }, { z: 94.0, topY: 4.96 }];
  var nTierSegs = [[-24.2, -17.35], [-14.65, -1.35], [1.35, 14.65], [17.35, 24.2]];
  for (var ntiP = 0; ntiP < nTierDefs.length; ntiP++) {
    var ntd = nTierDefs[ntiP];
    for (var nsgP = 0; nsgP < nTierSegs.length; nsgP++) {
      statics.push({ x1: nTierSegs[nsgP][0], z1: ntd.z - 0.75, x2: nTierSegs[nsgP][1], z2: ntd.z + 0.75, minY: 3.30, maxY: ntd.topY - 0.14 });
    }
  }
  for (var si = 0; si < statics.length; si++) boxes.push(statics[si]);
  var seats = (st && st.standSeats) ? st.standSeats : [];
  for (var ci = 0; ci < seats.length; ci++) {
    var s = seats[ci];
    var isSide = s.stand === 'west' || s.stand === 'east';
    var hx = isSide ? 0.16 : 0.22;
    var hz = isSide ? 0.22 : 0.16;
    boxes.push({
      x1: s.x - hx, z1: s.z - hz, x2: s.x + hx, z2: s.z + hz,
      minY: s.y - 0.12, maxY: s.y + 0.88,
      seatId: s.occupied ? -1 : s.id
    });
  }
  var hash = (typeof buildSpatialHash2D === 'function') ? buildSpatialHash2D(boxes, 2.0) : null;
  var data = { boxes: boxes, hash: hash };
  if (st) st._physData = data;
  return data;
}

function clampStadiumWalkPos(st, x, z, yArg) {
  var y = typeof yArg === 'number' ? yArg : (st && st.pig ? (st.pig.y || 0) : 0);
  var nx = x, nz = z;

  // 0. Ưu tiên hành lang & cầu thang Vomitory (thông suốt lên tới mép sàn Z = 25.92 để 0% khe tường kẹt ở bước nhỏ 60Hz)
  var inVomShaft = ((nx >= -5.96 && nx <= -4.04) || (nx >= 4.04 && nx <= 5.96)) && nz >= 18.0 && nz < 25.92;
  if (inVomShaft) {
    var sxMidShaft = nx < 0 ? -5.0 : 5.0;
    nx = Math.max(sxMidShaft - 0.96, Math.min(sxMidShaft + 0.96, nx));
    nz = Math.max(18.0, Math.min(25.92, nz));
    return { x: nx, z: nz };
  }
  var inVomCorridor = ((nx >= -6.5 && nx <= -3.4) || (nx >= 3.4 && nx <= 6.5)) && nz >= 14.5 && nz < 25.45;
  if (inVomCorridor && !(y >= 2.2 && nz < 18.0)) {
    var sxMid = nx < 0 ? -5.0 : 5.0;
    if (nz >= 18.0) {
      nx = Math.max(sxMid - 0.96, Math.min(sxMid + 0.96, nx));
      nz = Math.max(18.0, Math.min(25.45, nz));
      return { x: nx, z: nz };
    }
    nx = nx < 0 ? Math.max(-6.05, Math.min(-3.45, nx)) : Math.max(3.45, Math.min(6.05, nx));
    nz = Math.max(14.7, Math.min(25.45, nz));
    return { x: nx, z: nz };
  }

  // 1. Tầng Khán Đài 4 Mặt Liên Thông 360° & Sảnh Cúp Vàng VIP Kín Trần (Y >= 2.2)
  if (y >= 2.2) {
    // 1A. Trong Sảnh Cúp Vàng VIP (X ∈ [7.0, 16.5], Z ∈ [13.5, 25.5]) — vào ra đúng qua cửa vòm Z = 25.5, X ∈ [8.4, 14.0]
    if (nz < 25.65 || (nz < 25.92 && nx >= 8.6 && nx <= 13.8)) {
      if (nx >= 6.8 && nx <= 16.6) {
        nx = Math.max(7.38, Math.min(16.05, nx));
        nz = Math.max(14.0, Math.min(25.92, nz));
        if (nz >= 24.85) nx = Math.max(8.6, Math.min(13.8, nx));
        // Tránh bệ Cúp & Bàn họp báo VIP
        if (nx > 9.55 && nx < 12.85 && nz > 17.25 && nz < 19.95) {
          if (Math.abs(nx - 11.2) > Math.abs(nz - 18.6)) nx = nx < 11.2 ? 9.55 : 12.85;
          else nz = nz < 18.6 ? 17.25 : 19.95;
        }
        return { x: nx, z: nz };
      }
      if (((nx >= -6.5 && nx <= -3.5) || (nx >= 3.5 && nx <= 6.5)) && nz < 25.45) {
        var sxMid2 = nx < 0 ? -5.0 : 5.0;
        nx = Math.max(sxMid2 - 0.94, Math.min(sxMid2 + 0.94, nx));
        nz = Math.max(18.2, Math.min(25.45, nz));
        return { x: nx, z: nz };
      }
      nz = 25.85;
    }

    // 1B. Vành đai Hành Lang & 4 Khán Đài 360° nằm lọt trong tường bao kín (X ∈ [-34.6, 34.6], Z ∈ [25.85, 97.6])
    nx = Math.max(-34.6, Math.min(34.6, nx));
    nz = Math.max(25.85, Math.min(97.6, nz));
    // Giữ ranh hở lòng chảo sân cỏ trung tâm
    if (nx > -25.4 && nx < 25.4 && nz > 38.6 && nz < 88.2) {
      var dSouth = nz - 38.6, dNorth = 88.2 - nz, dWest = nx - (-25.4), dEast = 25.4 - nx;
      var mVoid = Math.min(dSouth, dNorth, dWest, dEast);
      if (mVoid === dSouth) nz = 38.55;
      else if (mVoid === dNorth) nz = 88.25;
      else if (mVoid === dWest) nx = -25.45;
      else nx = 25.45;
    }
    // Chặn 4 góc khán đài Tier 1 theo đúng 4 khối hộp xoay 45° (khớp 1:1 bowlCorners — không dùng hộp chữ nhật trục X/Z cắt bậc đỏ!)
    if (y >= 2.2) {
      var cornerObbs = [
        { cx: -25.6, cz: 36.2, hx: 4.6, hz: 2.1, ry: -Math.PI * 0.75 },
        { cx:  25.6, cz: 36.2, hx: 4.6, hz: 2.1, ry:  Math.PI * 0.75 },
        { cx: -25.6, cz: 90.6, hx: 4.6, hz: 2.1, ry: -Math.PI * 0.25 },
        { cx:  25.6, cz: 90.6, hx: 4.6, hz: 2.1, ry:  Math.PI * 0.25 }
      ];
      for (var cbi = 0; cbi < cornerObbs.length; cbi++) {
        var co = cornerObbs[cbi];
        var cosR = Math.cos(co.ry), sinR = Math.sin(co.ry);
        var obbBox = { isObb: true, cx: co.cx, cz: co.cz, hx: co.hx, hz: co.hz, cosR: cosR, sinR: sinR };
        var cPush = (typeof computeCircleBoxPush === 'function') ? computeCircleBoxPush(nx, nz, obbBox, 0.36) : null;
        if (cPush && cPush.pen > 0) {
          nx += cPush.nx * cPush.pen;
          nz += cPush.nz * cPush.pen;
        }
      }
    }
    // Chặn 4 góc bo vát 45° ngoài ranh hành lang vòng (4 khối góc xoay 45° đã xử lý 1:1 bằng Circle-OBB trong getStadiumPhysicsData)
    var cornerMaxSum = 19.2;
    if (nx < -25.2 && nz < 39.2 && (-nx - 25.2) + (39.2 - nz) > cornerMaxSum) {
      var exW = ((-nx - 25.2) + (39.2 - nz) - cornerMaxSum) * 0.5;
      nx += exW; nz += exW;
    } else if (nx > 25.2 && nz < 39.2 && (nx - 25.2) + (39.2 - nz) > cornerMaxSum) {
      var exE = ((nx - 25.2) + (39.2 - nz) - cornerMaxSum) * 0.5;
      nx -= exE; nz += exE;
    } else if (nx < -25.2 && nz > 88.0 && (-nx - 25.2) + (nz - 88.0) > cornerMaxSum) {
      var exNW = ((-nx - 25.2) + (nz - 88.0) - cornerMaxSum) * 0.5;
      nx += exNW; nz -= exNW;
    } else if (nx > 25.2 && nz > 88.0 && (nx - 25.2) + (nz - 88.0) > cornerMaxSum) {
      var exNE = ((nx - 25.2) + (nz - 88.0) - cornerMaxSum) * 0.5;
      nx -= exNE; nz -= exNE;
    }
    // Chặn tuyệt đối đi xuyên hàng ghế & CĐV; chỉ khóa khe đầu gối khi đã thực sự đứng trên tầng ghế cao (y >= 3.82 — không tạo tường tàng hình ở hành lang 3.4m!)
    if (st && st.pig && !st.pig.seated) {
      var pendS = (st.pig.pendingSeatId >= 0 && st.stools) ? st.stools[st.pig.pendingSeatId] : null;
      var nearTargetSeat = pendS && !pendS.occupied && Math.hypot(nx - pendS.x, nz - pendS.z) < 0.50;
      if (!nearTargetSeat && y >= 3.82) {
        if (nz >= 29.8 && nz <= 37.9 && nx >= -21.2 && nx <= 21.2 &&
            Math.abs(Math.abs(nx) - 5.0) > 1.18 && Math.abs(Math.abs(nx) - 16.0) > 1.18) {
          var sLegZs = [37.76, 35.56, 33.36, 31.16];
          var bestSLeg = sLegZs[0], bestSD = Math.abs(nz - sLegZs[0]);
          for (var sri = 1; sri < sLegZs.length; sri++) {
            var sd = Math.abs(nz - sLegZs[sri]);
            if (sd < bestSD) { bestSD = sd; bestSLeg = sLegZs[sri]; }
          }
          nz = Math.max(bestSLeg - 0.14, Math.min(bestSLeg + 0.14, nz));
        } else if (nz >= 88.6 && nz <= 94.6 && nx >= -23.8 && nx <= 23.8 &&
            Math.abs(nx + 16.0) > 1.18 && Math.abs(nx) > 1.18 && Math.abs(nx - 16.0) > 1.18) {
          var nLegZs = [88.68, 90.28, 91.88, 93.48];
          var bestNLeg = nLegZs[0], bestND = Math.abs(nz - nLegZs[0]);
          for (var nri = 1; nri < nLegZs.length; nri++) {
            var nd = Math.abs(nz - nLegZs[nri]);
            if (nd < bestND) { bestND = nd; bestNLeg = nLegZs[nri]; }
          }
          nz = Math.max(bestNLeg - 0.14, Math.min(bestNLeg + 0.14, nz));
        } else if (nx <= -25.8 && nx >= -31.8 && nz >= 41.2 && nz <= 86.8 &&
            Math.abs(nz - 52.0) > 1.18 && Math.abs(nz - 67.0) > 1.18 && Math.abs(nz - 82.0) > 1.18) {
          var wLegXs = [-25.88, -27.48, -29.08, -30.68];
          var bestWLeg = wLegXs[0], bestWD = Math.abs(nx - wLegXs[0]);
          for (var wri = 1; wri < wLegXs.length; wri++) {
            var wd = Math.abs(nx - wLegXs[wri]);
            if (wd < bestWD) { bestWD = wd; bestWLeg = wLegXs[wri]; }
          }
          nx = Math.max(bestWLeg - 0.14, Math.min(bestWLeg + 0.14, nx));
        } else if (nx >= 25.8 && nx <= 31.8 && nz >= 41.2 && nz <= 86.8 &&
            Math.abs(nz - 52.0) > 1.18 && Math.abs(nz - 67.0) > 1.18 && Math.abs(nz - 82.0) > 1.18) {
          var eLegXs = [25.88, 27.48, 29.08, 30.68];
          var bestELeg = eLegXs[0], bestED = Math.abs(nx - eLegXs[0]);
          for (var eri = 1; eri < eLegXs.length; eri++) {
            var ed2 = Math.abs(nx - eLegXs[eri]);
            if (ed2 < bestED) { bestED = ed2; bestELeg = eLegXs[eri]; }
          }
          nx = Math.max(bestELeg - 0.14, Math.min(bestELeg + 0.14, nx));
        }
      }
      // Khóa va chạm từng thân ghế Bucket & CĐV đang ngồi trên 4 Khán Đài (cấm đi xuyên ghế hay ngồi đè CĐV!)
      var seatsCol = st.standSeats;
      if (seatsCol && seatsCol.length) {
        for (var sci = 0; sci < seatsCol.length; sci++) {
          var sBox = seatsCol[sci];
          if (Math.abs(nx - sBox.x) > 0.50 || Math.abs(nz - sBox.z) > 0.45) continue;
          if (!sBox.occupied && pendS && sBox.id === pendS.id && nearTargetSeat) continue;
          var hx = 0.40, hz = 0.34;
          if (Math.abs(nx - sBox.x) < hx && Math.abs(nz - sBox.z) < hz) {
            if (sBox.stand === 'south') nz = sBox.z + hz;
            else if (sBox.stand === 'north') nz = sBox.z - hz;
            else if (sBox.stand === 'west') nx = sBox.x + hx;
            else nx = sBox.x - hx;
          }
        }
      }
    }
    return { x: nx, z: nz };
  }

  // 2. Đường Piste Biên Sân & 2 Cabin Kỹ Thuật Kính Cong (Z >= 44.0) — Rào An Ninh Z = 49.5
  if (nz >= 44.0) {
    nx = Math.max(-19.4, Math.min(19.4, nx));
    nz = Math.max(44.05, Math.min(49.05, nz));
    var dugouts = [
      { x1: -11.8, z1: 46.0, x2: -3.4, z2: 48.2 },
      { x1:   3.4, z1: 46.0, x2: 11.8, z2: 48.2 }
    ];
    for (var di = 0; di < dugouts.length; di++) {
      var db = dugouts[di];
      if (nx > db.x1 - 0.34 && nx < db.x2 + 0.34 && nz > db.z1 - 0.34 && nz < db.z2 + 0.34) {
        var dl = Math.abs(nx - (db.x1 - 0.34)), dr = Math.abs(nx - (db.x2 + 0.34));
        var dt = Math.abs(nz - (db.z1 - 0.34)), dbot = Math.abs(nz - (db.z2 + 0.34));
        var dmMin = Math.min(dl, dr, dt, dbot);
        if (dmMin === dl) nx = db.x1 - 0.34;
        else if (dmMin === dr) nx = db.x2 + 0.34;
        else if (dmMin === dt) nz = db.z1 - 0.34;
        else nz = db.z2 + 0.34;
      }
    }
    return { x: nx, z: nz };
  }

  // 3. Đoạn 2 — Đường Hầm Cầu Thủ & 2 Nhánh Phòng Thay Đồ (Z ∈ [20.5, 44.0], thông suốt cửa Z ∈ [27.5, 32.5])
  if (nz >= 20.5) {
    if (nx < -2.05 && nz >= 24.0 && nz <= 35.5) {
      // Chặn dãy 6 tủ đồ Tây (X < -12.95), 4 tủ đồ Bắc (Z > 33.95), bể sục Cryo & bàn sa bàn giữa phòng!
      nx = Math.max(-12.95, Math.min(-2.05, nx));
      nz = Math.max(24.4, Math.min(33.95, nz));
      if (nx > -2.5 && (nz < 27.6 || nz > 32.4)) nx = -2.5;
      if (nx > -9.6 && nx < -7.2 && nz > 28.9 && nz < 30.7) {
        if (Math.abs(nx + 8.4) > Math.abs(nz - 29.8)) nx = nx < -8.4 ? -9.6 : -7.2;
        else nz = nz < 29.8 ? 28.9 : 30.7;
      }
      if (nx > -12.85 && nx < -10.8 && nz > 24.2 && nz < 25.95) {
        if (Math.abs(nx + 11.8) > Math.abs(nz - 25.0)) nx = nx < -11.8 ? -12.85 : -10.8;
        else nz = 25.95;
      }
      return { x: nx, z: nz };
    }
    if (nx > 2.05 && nz >= 24.0 && nz <= 35.5) {
      // Chặn dãy 6 tủ đồ Đông (X > 12.95), 4 tủ đồ Bắc (Z > 33.95), bể sục Cryo & bàn sa bàn!
      nx = Math.max(2.05, Math.min(12.95, nx));
      nz = Math.max(24.4, Math.min(33.95, nz));
      if (nx < 2.5 && (nz < 27.6 || nz > 32.4)) nx = 2.5;
      if (nx > 7.2 && nx < 9.6 && nz > 28.9 && nz < 30.7) {
        if (Math.abs(nx - 8.4) > Math.abs(nz - 29.8)) nx = nx < 8.4 ? 7.2 : 9.6;
        else nz = nz < 29.8 ? 28.9 : 30.7;
      }
      if (nx > 10.8 && nx < 12.85 && nz > 24.2 && nz < 25.95) {
        if (Math.abs(nx - 11.8) > Math.abs(nz - 25.0)) nx = nx < 11.8 ? 10.8 : 12.85;
        else nz = 25.95;
      }
      return { x: nx, z: nz };
    }
    nx = Math.max(-2.05, Math.min(2.05, nx));
    nz = Math.max(20.5, Math.min(44.0, nz));
    return { x: nx, z: nz };
  }

  // 4. Đoạn 1 — Đường Hầm Cổ Động Viên & Ngã Tư Vomitory (Z ∈ [0.0, 20.5], thông suốt 2 cửa Vomitory Z ∈ [14.7, 19.6])
  if (nz > 20.0 && Math.abs(nx) > 2.05 && Math.abs(nx) <= 3.4) {
    nx = nx < 0 ? -2.02 : 2.02;
  }
  if (nz >= 14.7 && nz <= 19.6) {
    nx = Math.max(-6.05, Math.min(6.05, nx));
    return { x: nx, z: nz };
  }
  if (nz >= 14.5 && (nx < -3.4 || nx > 3.4)) {
    nx = nx < 0 ? Math.max(-6.05, Math.min(-3.45, nx)) : Math.max(3.45, Math.min(6.05, nx));
    nz = Math.max(14.7, Math.min(23.8, nz));
    return { x: nx, z: nz };
  }
  nx = Math.max(-2.95, Math.min(2.95, nx));
  nz = Math.max(0.55, Math.min(20.5, nz));
  if (nz < 1.25) {
    var turnXs = [-2.35, -1.18, 1.18, 2.35];
    for (var ti = 0; ti < turnXs.length; ti++) {
      if (Math.abs(nx - turnXs[ti]) < 0.38) {
        nx = nx < turnXs[ti] ? turnXs[ti] - 0.38 : turnXs[ti] + 0.38;
      }
    }
  }
  if (nz >= 5.3 && nz <= 10.2) {
    if (nx < -1.85) nx = -1.85;
    if (nx > 1.85) nx = 1.85;
  }
  return { x: nx, z: nz };
}

/* ==================== 2. ĐIỀU HƯỚNG LIÊN HOÀN QUA CẦU THANG LỐI ĐI VÀNG 4 KHÁN ĐÀI 360° ==================== */
function getStandNearestAisle(standId, coord) {
  var list = standId === 'south' ? [-16, -5, 5, 16] : (standId === 'north' ? [-16, 0, 16] : [52, 67, 82]);
  var best = list[0], bestD = Math.abs(coord - list[0]);
  for (var i = 1; i < list.length; i++) {
    var d = Math.abs(coord - list[i]);
    if (d < bestD) { bestD = d; best = list[i]; }
  }
  return best;
}

function getStandTierBandAt(x, z) {
  if (z >= 29.4 && z <= 37.8 && x >= -21.5 && x <= 21.5) return 'south';
  if (z >= 28.0 && z < 29.4 && (Math.abs(Math.abs(x) - 5.0) <= 1.2 || Math.abs(Math.abs(x) - 16.0) <= 1.2)) return 'south';
  if (z >= 88.6 && z <= 94.8 && x >= -24.5 && x <= 24.5) return 'north';
  if (z > 94.8 && z <= 96.0 && (Math.abs(x + 16.0) <= 1.2 || Math.abs(x) <= 1.2 || Math.abs(x - 16.0) <= 1.2)) return 'north';
  if (x <= -25.8 && x >= -32.0 && z >= 40.0 && z <= 87.0) return 'west';
  if (x < -32.0 && x >= -33.2 && (Math.abs(z - 52.0) <= 1.25 || Math.abs(z - 67.0) <= 1.25 || Math.abs(z - 82.0) <= 1.25)) return 'west';
  if (x >= 25.8 && x <= 32.0 && z >= 40.0 && z <= 87.0) return 'east';
  if (x > 32.0 && x <= 33.2 && (Math.abs(z - 52.0) <= 1.25 || Math.abs(z - 67.0) <= 1.25 || Math.abs(z - 82.0) <= 1.25)) return 'east';
  return null;
}

function getStandRowLegLane(standId, val) {
  var arr = standId === 'south'
    ? [37.76, 35.56, 33.36, 31.16]
    : (standId === 'north'
      ? [88.68, 90.28, 91.88, 93.48]
      : (standId === 'west'
        ? [-25.88, -27.48, -29.08, -30.68]
        : [25.88, 27.48, 29.08, 30.68]));
  var best = arr[0], bestD = Math.abs(val - arr[0]);
  for (var i = 1; i < arr.length; i++) {
    var d = Math.abs(val - arr[i]);
    if (d < bestD) { bestD = d; best = arr[i]; }
  }
  return best;
}

function snapStandFloorTarget(tx, tz) {
  var band = getStandTierBandAt(tx, tz);
  if (!band) return { x: tx, z: tz };
  var bestV, bestD, i, d, arr;
  if (band === 'south' && Math.abs(Math.abs(tx) - 5.0) > 0.88 && Math.abs(Math.abs(tx) - 16.0) > 0.88) {
    arr = [37.76, 35.56, 33.36, 31.16];
    bestV = arr[0]; bestD = Math.abs(tz - arr[0]);
    for (i = 1; i < arr.length; i++) { d = Math.abs(tz - arr[i]); if (d < bestD) { bestD = d; bestV = arr[i]; } }
    return { x: tx, z: bestV };
  }
  if (band === 'north' && Math.abs(tx + 16.0) > 0.88 && Math.abs(tx) > 0.88 && Math.abs(tx - 16.0) > 0.88) {
    arr = [88.68, 90.28, 91.88, 93.48];
    bestV = arr[0]; bestD = Math.abs(tz - arr[0]);
    for (i = 1; i < arr.length; i++) { d = Math.abs(tz - arr[i]); if (d < bestD) { bestD = d; bestV = arr[i]; } }
    return { x: tx, z: bestV };
  }
  if (band === 'west' && Math.abs(tz - 52.0) > 0.90 && Math.abs(tz - 67.0) > 0.90 && Math.abs(tz - 82.0) > 0.90) {
    arr = [-25.88, -27.48, -29.08, -30.68];
    bestV = arr[0]; bestD = Math.abs(tx - arr[0]);
    for (i = 1; i < arr.length; i++) { d = Math.abs(tx - arr[i]); if (d < bestD) { bestD = d; bestV = arr[i]; } }
    return { x: bestV, z: tz };
  }
  if (band === 'east' && Math.abs(tz - 52.0) > 0.90 && Math.abs(tz - 67.0) > 0.90 && Math.abs(tz - 82.0) > 0.90) {
    arr = [25.88, 27.48, 29.08, 30.68];
    bestV = arr[0]; bestD = Math.abs(tx - arr[0]);
    for (i = 1; i < arr.length; i++) { d = Math.abs(tx - arr[i]); if (d < bestD) { bestD = d; bestV = arr[i]; } }
    return { x: bestV, z: tz };
  }
  return { x: tx, z: tz };
}

function appendStandAisleRoute(wps, fromX, fromZ, toX, toZ, targetY) {
  function pushWpClean(pt) {
    if (wps.length > 0) {
      var prev = wps[wps.length - 1];
      if (Math.hypot(pt.x - prev.x, pt.z - prev.z) < 0.12 && Math.abs((pt.y || 0) - (prev.y || 0)) < 0.20) {
        return;
      }
    }
    wps.push(pt);
  }
  var fromBand = getStandTierBandAt(fromX, fromZ);
  var toBand = getStandTierBandAt(toX, toZ);
  var fromY = getStadiumTierY(fromX, fromZ);
  var sameBandSameRow = fromBand && fromBand === toBand &&
    Math.abs((fromBand === 'south' || fromBand === 'north') ? fromZ - toZ : fromX - toX) <= 0.55;

  // Cùng hàng ghế trên cùng 1 khán đài -> đi thẳng dọc khe chân hàng ghế tới điểm đích (0% đi ngược xuống hành lang, 0% giật lùi!)
  if (sameBandSameRow) {
    if (fromBand === 'south' || fromBand === 'north') {
      var legZSame = getStandRowLegLane(fromBand, (fromZ + toZ) * 0.5);
      pushWpClean({ x: toX, y: targetY, z: legZSame });
    } else {
      var legXSame = getStandRowLegLane(fromBand, (fromX + toX) * 0.5);
      pushWpClean({ x: legXSame, y: targetY, z: toZ });
    }
    pushWpClean({ x: toX, y: targetY, z: toZ });
    return;
  }

  // Khác hàng ghế trên CÙNG 1 khán đài: nếu dùng chung 1 cầu thang HOẶC đang đứng trên cầu thang vàng / lệch <= 1 hàng, đi thẳng qua khe chân hàng đích (0% quay ngược xuống hành lang z=27.4!)
  if (fromBand && fromBand === toBand) {
    var exSameA = getStandNearestAisle(fromBand, (fromBand === 'south' || fromBand === 'north') ? fromX : fromZ);
    var inSameA = getStandNearestAisle(toBand, (toBand === 'south' || toBand === 'north') ? toX : toZ);
    var onAisleAlready = (fromBand === 'south' || fromBand === 'north')
      ? (Math.abs(fromX - exSameA) < 0.95)
      : (Math.abs(fromZ - exSameA) < 0.95);
    var closeRow = (fromBand === 'south' || fromBand === 'north')
      ? (Math.abs(fromZ - toZ) <= 2.35)
      : (Math.abs(fromX - toX) <= 1.85);
    if (exSameA === inSameA || onAisleAlready || closeRow) {
      if (fromBand === 'south' || fromBand === 'north') {
        var fLegZ = getStandRowLegLane(fromBand, fromZ);
        var tLegZ = getStandRowLegLane(toBand, toZ);
        var toOnSameAisle = Math.abs(toX - inSameA) <= 1.15;
        var fromOnRamp = (fromBand === 'south' && fromZ < 29.7) || (fromBand === 'north' && fromZ > 94.5);
        var toOnRamp = (toBand === 'south' && toZ < 29.7) || (toBand === 'north' && toZ > 94.5);
        if (onAisleAlready && (toOnSameAisle || toOnRamp)) {
          // Đang đứng trên/cửa dốc lối đi và chạm ngay trên/cạnh cùng lối đi -> đi thẳng trực tiếp (0% quay đầu!)
          pushWpClean({ x: toX, y: targetY, z: toZ });
          return;
        }
        if (!onAisleAlready && !fromOnRamp && Math.abs(fromZ - tLegZ) > 0.55) {
          pushWpClean({ x: fromX,   y: fromY,   z: fLegZ });
          pushWpClean({ x: exSameA, y: fromY,   z: fLegZ });
        } else if (onAisleAlready && Math.abs(fromX - inSameA) > 0.35 && !toOnSameAisle) {
          pushWpClean({ x: inSameA, y: targetY, z: fromZ });
        }
        if (!toOnRamp && (onAisleAlready || Math.abs(fromZ - tLegZ) > 0.55)) {
          pushWpClean({ x: inSameA, y: targetY, z: tLegZ });
        }
        if (!toOnRamp && Math.abs(toX - inSameA) > 0.4) {
          pushWpClean({ x: toX, y: targetY, z: tLegZ });
        }
      } else {
        var fLegX = getStandRowLegLane(fromBand, fromX);
        var tLegX = getStandRowLegLane(toBand, toX);
        var toOnSameSideAisle = Math.abs(toZ - inSameA) <= 1.18;
        var fromOnSideRamp = (fromBand === 'west' && fromX < -31.7) || (fromBand === 'east' && fromX > 31.7);
        var toOnSideRamp = (toBand === 'west' && toX < -31.7) || (toBand === 'east' && toX > 31.7);
        if (onAisleAlready && (toOnSameSideAisle || toOnSideRamp)) {
          pushWpClean({ x: toX, y: targetY, z: toZ });
          return;
        }
        if (!onAisleAlready && !fromOnSideRamp && Math.abs(fromX - tLegX) > 0.55) {
          pushWpClean({ x: fLegX, y: fromY,   z: fromZ });
          pushWpClean({ x: fLegX, y: fromY,   z: exSameA });
        } else if (onAisleAlready && Math.abs(fromZ - inSameA) > 0.35 && !toOnSameSideAisle) {
          pushWpClean({ x: fromX, y: targetY, z: inSameA });
        }
        if (!toOnSideRamp && (onAisleAlready || Math.abs(fromX - tLegX) > 0.55)) {
          pushWpClean({ x: tLegX, y: targetY, z: inSameA });
        }
        if (!toOnSideRamp && Math.abs(toZ - inSameA) > 0.4) {
          pushWpClean({ x: tLegX, y: targetY, z: toZ });
        }
      }
      pushWpClean({ x: toX, y: targetY, z: toZ });
      return;
    }
  }

  // Nếu đang ngồi/đứng trên dãy ghế -> tiến ra khe đầu gối trước hàng ghế -> ra cầu thang lối đi vàng -> xuống hành lang vòng
  if (fromBand) {
    var exAisle = getStandNearestAisle(fromBand, (fromBand === 'south' || fromBand === 'north') ? fromX : fromZ);
    if (fromBand === 'south') {
      var legZS = getStandRowLegLane('south', fromZ);
      if (fromZ >= 29.6 && Math.abs(fromX - exAisle) > 0.4) {
        pushWpClean({ x: fromX,   y: fromY, z: legZS });
        pushWpClean({ x: exAisle, y: fromY, z: legZS });
      }
      if (fromZ > 27.6) pushWpClean({ x: exAisle, y: 3.4, z: 27.4 });
    } else if (fromBand === 'north') {
      var legZN = getStandRowLegLane('north', fromZ);
      if (fromZ <= 94.6 && Math.abs(fromX - exAisle) > 0.4) {
        pushWpClean({ x: fromX,   y: fromY, z: legZN });
        pushWpClean({ x: exAisle, y: fromY, z: legZN });
      }
      if (fromZ < 96.2) pushWpClean({ x: exAisle, y: 3.4, z: 96.4 });
    } else if (fromBand === 'west') {
      var legXW = getStandRowLegLane('west', fromX);
      if (fromX >= -31.8 && Math.abs(fromZ - exAisle) > 0.4) {
        pushWpClean({ x: legXW, y: fromY, z: fromZ });
        pushWpClean({ x: legXW, y: fromY, z: exAisle });
      }
      if (fromX > -33.2) pushWpClean({ x: -33.4, y: 3.4, z: exAisle });
    } else if (fromBand === 'east') {
      var legXE = getStandRowLegLane('east', fromX);
      if (fromX <= 31.8 && Math.abs(fromZ - exAisle) > 0.4) {
        pushWpClean({ x: legXE, y: fromY, z: fromZ });
        pushWpClean({ x: legXE, y: fromY, z: exAisle });
      }
      if (fromX < 33.2) pushWpClean({ x: 33.4, y: 3.4, z: exAisle });
    }
  }
  // Lên cầu thang lối đi vàng gần nhất -> đi dọc khe trước đầu gối hàng đích -> lùi vào đúng điểm/ghế đích (KHÔNG chèn điểm sau lưng nếu Heo đã qua cửa dốc!)
  if (toBand) {
    var inAisle = getStandNearestAisle(toBand, (toBand === 'south' || toBand === 'north') ? toX : toZ);
    if (toBand === 'south') {
      var toLegZS = getStandRowLegLane('south', toZ);
      if (fromZ < 27.55 || Math.abs(fromX - inAisle) > 1.25) pushWpClean({ x: inAisle, y: 3.4, z: 27.4 });
      if (Math.abs(toX - inAisle) > 0.4) {
        pushWpClean({ x: inAisle, y: targetY, z: toLegZS });
        pushWpClean({ x: toX,     y: targetY, z: toLegZS });
      }
    } else if (toBand === 'north') {
      var toLegZN = getStandRowLegLane('north', toZ);
      if (fromZ > 96.25 || Math.abs(fromX - inAisle) > 1.25) pushWpClean({ x: inAisle, y: 3.4, z: 96.4 });
      if (Math.abs(toX - inAisle) > 0.4) {
        pushWpClean({ x: inAisle, y: targetY, z: toLegZN });
        pushWpClean({ x: toX,     y: targetY, z: toLegZN });
      }
    } else if (toBand === 'west') {
      var toLegXW = getStandRowLegLane('west', toX);
      if (fromX < -33.25 || Math.abs(fromZ - inAisle) > 1.25) pushWpClean({ x: -33.4, y: 3.4, z: inAisle });
      if (Math.abs(toZ - inAisle) > 0.4) {
        pushWpClean({ x: toLegXW, y: targetY, z: inAisle });
        pushWpClean({ x: toLegXW, y: targetY, z: toZ });
      }
    } else if (toBand === 'east') {
      var toLegXE = getStandRowLegLane('east', toX);
      if (fromX > 33.25 || Math.abs(fromZ - inAisle) > 1.25) pushWpClean({ x: 33.4, y: 3.4, z: inAisle });
      if (Math.abs(toZ - inAisle) > 0.4) {
        pushWpClean({ x: toLegXE, y: targetY, z: inAisle });
        pushWpClean({ x: toLegXE, y: targetY, z: toZ });
      }
    }
  }
  pushWpClean({ x: toX, y: targetY, z: toZ });
}

function routeAroundStadiumObstacles(fromPt, toPt, floorY) {
  if (typeof findGridFloorPath !== 'function') return [toPt];
  var fy = typeof floorY === 'number' ? floorY : (toPt.y || 0);
  // 1) Đường Piste (tránh 2 Cabin kỹ thuật kính)
  if (fy >= 0.6 && fy <= 1.2 && fromPt.z >= 44.0 && toPt.z >= 44.0) {
    return findGridFloorPath(
      { minX: -19.2, maxX: 19.2, minZ: 44.1, maxZ: 49.0 },
      [{ x1: -11.8, z1: 46.0, x2: -3.4, z2: 48.2 }, { x1: 3.4, z1: 46.0, x2: 11.8, z2: 48.2 }],
      fromPt, toPt, 0.8, 0.34, 0.40
    );
  }
  // 2) Sảnh Cúp Vàng VIP (tránh bệ Cúp & Bàn họp báo)
  if (fy >= 2.2 && fromPt.x >= 7.0 && fromPt.z < 25.6 && toPt.x >= 7.0 && toPt.z < 25.6) {
    return findGridFloorPath(
      { minX: 7.45, maxX: 15.95, minZ: 14.1, maxZ: 25.5 },
      [{ x1: 9.55, z1: 17.25, x2: 12.85, z2: 19.95 }],
      fromPt, toPt, 3.4, 0.16, 0.38
    );
  }
  // 3) Phòng Thay Đồ Đội Nhà & Đội Khách (tránh bàn sa bàn & bồn Cryo)
  if (fy < 0.5 && fromPt.z >= 24.0 && fromPt.z <= 35.5 && toPt.z >= 24.0 && toPt.z <= 35.5) {
    if (fromPt.x < -2.0 && toPt.x < -2.0) {
      return findGridFloorPath(
        { minX: -12.9, maxX: -2.1, minZ: 24.45, maxZ: 33.9 },
        [{ x1: -9.6, z1: 28.9, x2: -7.2, z2: 30.7 }, { x1: -12.85, z1: 24.2, x2: -10.8, z2: 25.95 }],
        fromPt, toPt, 0.0, 0.16, 0.38
      );
    }
    if (fromPt.x > 2.0 && toPt.x > 2.0) {
      return findGridFloorPath(
        { minX: 2.1, maxX: 12.9, minZ: 24.45, maxZ: 33.9 },
        [{ x1: 7.2, z1: 28.9, x2: 9.6, z2: 30.7 }, { x1: 10.8, z1: 24.2, x2: 12.85, z2: 25.95 }],
        fromPt, toPt, 0.0, 0.16, 0.38
      );
    }
  }
  return [toPt];
}

function planStadiumRealtimePath(st, tx, targetFloorY, tz, extraOpts) {
  var p = st.pig;
  var eo = extraOpts || {};
  var targetKind = eo.targetKind || 'floor';
  if (targetKind !== 'tunnel_ramp' && targetFloorY >= 0.7 && targetFloorY <= 0.9 && tz < 44.0) tz = 45.2;
  p.seated = false; p.seatChairId = -1; p.seatFwd = 0; p.seatLift = 0; p.eating = false; p.cheering = false;
  p.pendingSeatId = typeof eo.seatChairId === 'number' ? eo.seatChairId : -1;
  p.pendingAction = eo.pendingAction || null;
  if (targetFloorY >= 2.2 && p.pendingSeatId < 0) {
    var snpSt = snapStandFloorTarget(tx, tz);
    tx = snpSt.x; tz = snpSt.z;
  }
  if (typeof projectTargetOutOfColliders === 'function' && targetKind !== 'seat') {
    var physProj = getStadiumPhysicsData(st);
    var projSt = projectTargetOutOfColliders(tx, tz, targetFloorY || 0, physProj.boxes, 0.03, p.pendingSeatId);
    tx = projSt.x; tz = projSt.z;
  }

  // Xóa quán tính (vx, vz) cũ khi đổi hướng gắt hoặc tap cự ly ngắn -> triệt tiêu 100% văng cung xoay tròn (QĐ 314!)
  var tdx = tx - p.x, tdz = tz - p.z, tLen = Math.hypot(tdx, tdz);
  var vLen = Math.hypot(p.vx || 0, p.vz || 0);
  if (vLen > 0.05 && tLen > 0.05) {
    var dotHeading = ((p.vx * tdx) + (p.vz * tdz)) / (vLen * tLen);
    if (dotHeading < 0.76 || tLen < 2.2) {
      p.vx = 0; p.vz = 0;
    }
  }
  p._stuckTimer = 0;

  var curY = p.y || 0;
  var onAnyStair = (Math.abs(Math.abs(p.x) - 5.0) <= 1.35 && p.z >= 17.8 && p.z <= 24.2 && curY > 0.12 && curY < 3.28);

  if (targetKind === 'left_stair' || targetKind === 'right_stair' || targetKind === 'tunnel_ramp') {
    var wps = [];
    if (targetKind === 'left_stair' || targetKind === 'right_stair') {
      var sx = targetKind === 'left_stair' ? -5.0 : 5.0;
      if (onAnyStair && Math.abs(p.x - sx) < 1.5) {
        // Đang đứng trên chính cầu thang này -> đi thẳng tới lui trực tiếp dọc bậc (0% vòng lên chiếu nghỉ 25.8!)
        wps.push({ x: Math.max(sx - 0.52, Math.min(sx + 0.52, tx)), y: targetFloorY, z: tz });
      } else if (curY >= 2.2) {
        if (p.z < 25.6 && p.x >= 7.0) { wps.push({ x: 11.2, y: 3.4, z: 24.4 }); wps.push({ x: 11.2, y: 3.4, z: 26.4 }); }
        wps.push({ x: sx, y: 3.4, z: 25.8 });
        wps.push({ x: sx, y: 3.4, z: 24.0 });
        if (!onAnyStair) {
          wps.push({ x: sx, y: 0.0, z: 17.8 });
          wps.push({ x: sx * 0.44, y: 0.0, z: 16.8 });
        } else {
          wps.push({ x: tx, y: targetFloorY, z: tz });
        }
      } else {
        if (p.z >= 44.0) wps.push({ x: 0.0, y: 0.8, z: 43.6 });
        if (p.x < -2.4 && p.z >= 24.0 && p.z <= 35.5) wps.push({ x: -1.6, y: 0.0, z: 30.0 });
        if (p.x > 2.4 && p.z >= 24.0 && p.z <= 35.5) wps.push({ x: 1.6, y: 0.0, z: 30.0 });
        if (p.z > 20.5 && !onAnyStair) wps.push({ x: 0.0, y: 0.0, z: 19.8 });
        if (!onAnyStair) {
          wps.push({ x: sx * 0.88, y: 0.0, z: 16.8 });
          wps.push({ x: sx, y: 0.0, z: 17.8 });
          wps.push({ x: sx, y: 3.4, z: 25.8 });
        } else {
          wps.push({ x: tx, y: targetFloorY, z: tz });
        }
      }
    } else {
      if (curY >= 2.2) {
        var dxExit = p.x < 0 ? -5.0 : 5.0;
        wps.push({ x: dxExit, y: 3.4, z: 25.8 });
        wps.push({ x: dxExit, y: 3.4, z: 24.0 });
        wps.push({ x: dxExit, y: 0.0, z: 17.8 });
        wps.push({ x: dxExit * 0.44, y: 0.0, z: 16.8 });
        wps.push({ x: 0.0, y: 0.0, z: 21.0 });
      } else if (onAnyStair) {
        var sxDn = p.x < 0 ? -5.0 : 5.0;
        wps.push({ x: sxDn, y: 0.0, z: 17.8 });
        wps.push({ x: sxDn * 0.44, y: 0.0, z: 16.8 });
        wps.push({ x: 0.0, y: 0.0, z: 21.0 });
      } else if (p.z < 20.5) {
        wps.push({ x: 0.0, y: 0.0, z: 21.0 });
      }
      wps.push({ x: tx, y: targetFloorY, z: tz });
    }
    p.waypoints = wps;
    p.targetX = wps[0].x; p.targetZ = wps[0].z;
    p.walking = true;
    return;
  }

  if (typeof planNavGraphRealtimePath === 'function') {
    var curBand = curY >= 2.2 ? getStandTierBandAt(p.x, p.z) : null;
    var dstBand = targetFloorY >= 2.2 ? getStandTierBandAt(tx, tz) : null;
    if (curBand && dstBand && curBand === dstBand) {
      var directStandWps = [];
      var clSame = clampStadiumWalkPos(st, tx, tz, targetFloorY);
      appendStandAisleRoute(directStandWps, p.x, p.z, clSame.x, clSame.z, targetFloorY);
      p.waypoints = directStandWps;
      p.targetX = directStandWps[0].x;
      p.targetZ = directStandWps[0].z;
      p.walking = true;
      p._stuckTimer = 0;
      return;
    }

    var navDestY = targetFloorY >= 2.2 ? 3.4 : targetFloorY;
    var preWps = [];
    var savedPx = p.x, savedPy = p.y, savedPz = p.z;
    if (onAnyStair) {
      var stX = p.x < 0 ? -5.0 : 5.0;
      if (targetFloorY >= 2.2) {
        preWps.push({ x: stX, y: 3.4, z: 24.0 });
        preWps.push({ x: stX, y: 3.4, z: 25.8 });
        p.x = stX; p.y = 3.4; p.z = 25.8;
      } else {
        preWps.push({ x: stX, y: 0.0, z: 17.8 });
        preWps.push({ x: stX * 0.44, y: 0.0, z: 16.8 });
        p.x = stX * 0.44; p.y = 0.0; p.z = 16.8;
      }
    } else if (curBand) {
      var exitCoord = (curBand === 'south' || curBand === 'north') ? p.x : p.z;
      var exA = getStandNearestAisle(curBand, exitCoord);
      var exRowY = getStadiumTierY(p.x, p.z);
      if (curBand === 'south') {
        var lgS = getStandRowLegLane('south', p.z);
        if (Math.abs(p.x - exA) > 0.4) { preWps.push({ x: p.x, y: exRowY, z: lgS }); preWps.push({ x: exA, y: exRowY, z: lgS }); }
        preWps.push({ x: exA, y: 3.4, z: 27.4 });
        p.x = exA; p.y = 3.4; p.z = 27.4;
      } else if (curBand === 'north') {
        var lgN = getStandRowLegLane('north', p.z);
        if (Math.abs(p.x - exA) > 0.4) { preWps.push({ x: p.x, y: exRowY, z: lgN }); preWps.push({ x: exA, y: exRowY, z: lgN }); }
        preWps.push({ x: exA, y: 3.4, z: 96.4 });
        p.x = exA; p.y = 3.4; p.z = 96.4;
      } else if (curBand === 'west') {
        var lgW = getStandRowLegLane('west', p.x);
        if (Math.abs(p.z - exA) > 0.4) { preWps.push({ x: lgW, y: exRowY, z: p.z }); preWps.push({ x: lgW, y: exRowY, z: exA }); }
        preWps.push({ x: -33.4, y: 3.4, z: exA });
        p.x = -33.4; p.y = 3.4; p.z = exA;
      } else {
        var lgE = getStandRowLegLane('east', p.x);
        if (Math.abs(p.z - exA) > 0.4) { preWps.push({ x: lgE, y: exRowY, z: p.z }); preWps.push({ x: lgE, y: exRowY, z: exA }); }
        preWps.push({ x: 33.4, y: 3.4, z: exA });
        p.x = 33.4; p.y = 3.4; p.z = exA;
      }
    }
    planNavGraphRealtimePath(STADIUM_NAV_GRAPH, st, tx, navDestY, tz, eo);
    if (preWps.length > 0) {
      p.x = savedPx; p.y = savedPy; p.z = savedPz;
      p.waypoints = preWps.concat(p.waypoints || []);
    }
    // Chuẩn hóa chặng trên khán đài: chỉ gọi appendStandAisleRoute khi đích thực sự nằm trên dãy ghế khán đài (dstBand)
    if (targetFloorY >= 2.2 && dstBand && p.waypoints && p.waypoints.length >= 1) {
      var clampedEnd = clampStadiumWalkPos(st, tx, tz, targetFloorY);
      var rawWps = p.waypoints.slice(0, p.waypoints.length - 1);
      var entryPt = rawWps.length > 0 ? rawWps[rawWps.length - 1] : { x: p.x, z: p.z };
      appendStandAisleRoute(rawWps, entryPt.x, entryPt.z, clampedEnd.x, clampedEnd.z, targetFloorY);
      p.waypoints = rawWps;
    } else if (p.waypoints && p.waypoints.length) {
      var lastWp = p.waypoints[p.waypoints.length - 1];
      lastWp.y = targetFloorY;
      var cl2 = clampStadiumWalkPos(st, lastWp.x, lastWp.z, lastWp.y);
      lastWp.x = cl2.x; lastWp.z = cl2.z;
      var prevSt = p.waypoints.length >= 2 ? p.waypoints[p.waypoints.length - 2] : { x: p.x, y: p.y || 0, z: p.z };
      var segSt = routeAroundStadiumObstacles(prevSt, lastWp, lastWp.y);
      if (segSt && segSt.length > 1) {
        p.waypoints = p.waypoints.slice(0, p.waypoints.length - 1).concat(segSt);
      }
    }
    if (p.waypoints && p.waypoints.length > 0) {
      while (p.waypoints.length > 1 && Math.hypot(p.waypoints[0].x - p.x, p.waypoints[0].z - p.z) < 0.18) {
        p.waypoints.shift();
      }
      if (p.waypoints.length >= 2) {
        var w0 = p.waypoints[0], w1 = p.waypoints[1];
        var d0x = w0.x - p.x, d0z = w0.z - p.z, d1x = w1.x - w0.x, d1z = w1.z - w0.z;
        var l0 = Math.hypot(d0x, d0z), l1 = Math.hypot(d1x, d1z);
        if (l0 > 0.05 && l1 > 0.05 && ((d0x * d1x + d0z * d1z) / (l0 * l1)) < -0.25 && l0 < 1.8) {
          var physCheck = getStadiumPhysicsData(st);
          var blockedCut = (typeof isSegmentBlockedByBoxes === 'function')
            ? isSegmentBlockedByBoxes(p.x, p.z, w1.x, w1.z, w1.y || 0, physCheck.boxes, 0.27, p.pendingSeatId)
            : false;
          if (!blockedCut) p.waypoints.shift();
        }
      }
      p.targetX = p.waypoints[0].x;
      p.targetZ = p.waypoints[0].z;
    }
    return;
  }

  var cl = clampStadiumWalkPos(st, tx, tz, targetFloorY);
  p.waypoints = [{ x: cl.x, y: targetFloorY, z: cl.z }];
  p.targetX = cl.x; p.targetZ = cl.z; p.walking = true;
}

function executeStadiumAction(st, actionId) {
  if (!actionId) return;
  if (actionId === 'wear_kit') {
    st.pig.wearingVietnamKit = !st.pig.wearingVietnamKit;
    st.pig.wearingKit = st.pig.wearingVietnamKit;
    st.pig.outfit = st.pig.wearingVietnamKit ? 'vn_kit' : 'none';
    st.toast = st.pig.wearingVietnamKit ? 'Đã khoác Áo Đấu ĐT Việt Nam #10! Lên Ghế Khán Đài cổ vũ thôi! 🇻🇳👕' : 'Đã cất áo đấu ĐT Việt Nam!';
    st.toastUntil = st.t + 3.8;
  } else if (actionId === 'inspect_away_tactics') {
    st.toast = 'Phòng Thay Đồ Đội Khách (6 khoang tủ chuẩn FIFA): Đội hình 4-2-3-1 sẵn sàng! 📋';
    st.toastUntil = st.t + 3.8;
  } else if (actionId === 'cheer_wave' || actionId === 'shoot_goal') {
    st.pig.cheering = true;
    st.waveUntil = st.t + 5.0;
    st.confettiUntil = st.t + 4.8;
    if (actionId === 'shoot_goal') {
      st.ball.x = 12.0; st.ball.y = 0.96; st.ball.z = 67.0;
      st.ball.shooting = true; st.ball.shootT = 0;
      st.vnScore = (st.vnScore || 2) + 1;
      st.goalFlashUntil = st.t + 3.8;
    }
    st.toast = '🇻🇳 VIỆT NAM VÔ ĐỊCH! Hàng chục nghìn CĐV trên 4 mặt khán đài đang làm sóng người Mexican Wave! 🎉🔥';
    st.toastUntil = st.t + 4.2;
  } else if (actionId === 'lift_trophy') {
    st.pig.liftedTrophy = true;
    st.confettiUntil = st.t + 4.5;
    st.toast = 'Đã nâng Cúp Vàng Danh Giá & Trống Đồng Đông Sơn! 🏆✨';
    st.toastUntil = st.t + 4.0;
  } else if (actionId === 'exit_stadium') {
    if (!st.exiting) {
      st.exiting = true;
    }
  }
}

function stepStadiumTps(st, dt) {
  st.t += dt;
  st._lastDt = dt;
  var p = st.pig;

  function finishPendingSeat() {
    if (p.pendingSeatId >= 0 && st.stools && st.stools[p.pendingSeatId]) {
      var sl = st.stools[p.pendingSeatId];
      p.x = sl.x; p.z = sl.z; p.y = sl.y;
      p.yaw = Math.atan2(sl.lookX - sl.x, sl.lookZ - sl.z);
      p.seated = true; p.seatChairId = sl.id;
      p.seatFwd = 0.14; p.seatLift = 0.02;
      p.pendingSeatId = -1;
      st.toast = 'Đã ngồi đúng ghế Khán Đài! Chạm lối đi hoặc ghế khác để di chuyển tiếp 📣⚽';
      st.toastUntil = st.t + 4.2;
      return true;
    }
    return false;
  }

  // 1. Chuyển động chú Heo dọc Đường Hầm 44m, Phòng Thay Đồ, Cầu Thang Vomitory & 4 Khán Đài 360°
  if (!p.seated && p.walking) {
    var curWp = (p.waypoints && p.waypoints.length > 0) ? p.waypoints[0] : { x: p.targetX, z: p.targetZ };
    var dx = curWp.x - p.x, dz = curWp.z - p.z;
    var dist = Math.hypot(dx, dz);
    if (dist < 0.16) {
      p.x = curWp.x; p.z = curWp.z;
      if (p.waypoints && p.waypoints.length > 0) p.waypoints.shift();
      if (p.waypoints && p.waypoints.length > 0) {
        p.targetX = p.waypoints[0].x;
        p.targetZ = p.waypoints[0].z;
      } else {
        p.walking = false;
        p.vx = 0; p.vz = 0;
        if (p._dbg) { p._dbg.vx = 0; p._dbg.vz = 0; p._dbg.maxPenetration = 0; p._dbg.lastNormal = null; }
        finishPendingSeat();
        if (p.pendingAction) {
          executeStadiumAction(st, p.pendingAction);
          p.pendingAction = null;
        }
      }
    } else {
      var onStairOrRamp = (Math.abs(Math.abs(p.x) - 5.0) <= 1.35 && p.z >= 17.5 && p.z <= 25.8) ||
                          (Math.abs(p.x) <= 2.4 && p.z >= 37.0 && p.z <= 44.0);
      var speedSt = onStairOrRamp ? 3.4 : 4.2;
      if (typeof slidePigStep === 'function') {
        var physSt = getStadiumPhysicsData(st);
        var stpSt = slidePigStep(p, curWp.x, curWp.z, speedSt, dt, function(cx, cz) {
          return clampStadiumWalkPos(st, cx, cz, p.y);
        }, physSt.boxes, physSt.hash);
        p.x = stpSt.x; p.z = stpSt.z;
        if (stpSt.stuck) {
          if (p.waypoints && p.waypoints.length > 0) p.waypoints.shift();
          if (!p.waypoints || p.waypoints.length === 0) {
            p.walking = false;
            p.vx = 0; p.vz = 0;
            if (p._dbg) { p._dbg.vx = 0; p._dbg.vz = 0; }
            var slStuck = (p.pendingSeatId >= 0 && st.stools) ? st.stools[p.pendingSeatId] : null;
            if (slStuck && Math.hypot(p.x - slStuck.x, p.z - slStuck.z) < 0.95) {
              finishPendingSeat();
            }
            p.pendingAction = null;
          }
          p._stuckTimer = 0;
        }
      } else {
        var spd = Math.min(dist, speedSt * dt);
        var cl = clampStadiumWalkPos(st, p.x + (dx / dist) * spd, p.z + (dz / dist) * spd, p.y);
        p.x = cl.x; p.z = cl.z;
        var tyaw = Math.atan2(dx, dz);
        p.yaw = (typeof tpsLerpAngle === 'function') ? tpsLerpAngle(p.yaw || 0, tyaw, Math.min(1, dt * 12)) : tyaw;
      }
    }
  }

  if (!p.seated) {
    var targetSurfY = getStadiumSurfaceY(p.x, p.z, p.y);
    if ((p.y || 0) >= 2.2 && targetSurfY >= 2.2 && Math.abs(targetSurfY - p.y) > 0.02) {
      if (targetSurfY > p.y) {
        // Leo bậc lên cao -> nâng nhanh & không trễ quá 0.08m dưới mặt bậc để 0% chìm vào bê tông!
        p.y = Math.max(targetSurfY - 0.08, p.y + (targetSurfY - p.y) * Math.min(1, dt * 26.0));
      } else {
        p.y += (targetSurfY - p.y) * Math.min(1, dt * 9.5);
      }
    } else {
      p.y = targetSurfY;
    }
  }
  st.zone = getStadiumZoneAt(p.x, p.y, p.z);
  p.wearingKit = !!p.wearingVietnamKit;
  p.outfit = p.wearingVietnamKit ? 'vn_kit' : 'none';

  // 2. Trận Đấu 11v11 Sôi Động Dưới Sân + 3 Trọng Tài + Bóng Chuyền 60fps
  var activeCarrier = null;
  for (var ni = 0; ni < st.npcs.length; ni++) {
    var pl = st.npcs[ni];
    if (typeof pl.vx === 'number' && typeof pl.vz === 'number') {
      pl.x += pl.vx * dt;
      pl.z += pl.vz * dt;
      if (pl.x < pl.minX) { pl.x = pl.minX; pl.vx = Math.abs(pl.vx); }
      if (pl.x > pl.maxX) { pl.x = pl.maxX; pl.vx = -Math.abs(pl.vx); }
      if (pl.z < pl.minZ) { pl.z = pl.minZ; pl.vz = Math.abs(pl.vz); }
      if (pl.z > pl.maxZ) { pl.z = pl.maxZ; pl.vz = -Math.abs(pl.vz); }
      pl.yaw = (pl.role === 'gk')
        ? (pl.x < 0 ? Math.PI * 0.5 : -Math.PI * 0.5)
        : Math.atan2(pl.vx, pl.vz);
      if (!activeCarrier && (pl.role === 'vn_captain' || pl.role === 'vn_player')) activeCarrier = pl;
    }
  }
  var b = st.ball;
  if (b.shooting) {
    b.shootT += dt * 1.5;
    b.x += (20.8 - b.x) * Math.min(1, dt * 5.2);
    b.z += (67.0 - b.z) * Math.min(1, dt * 5.2);
    b.y = 0.94 + Math.sin(Math.min(1, b.shootT) * Math.PI) * 1.65;
    if (b.shootT >= 1.0) {
      b.shooting = false; b.shootT = 0;
      b.x = 0.0; b.y = 0.94; b.z = 67.0;
    }
  } else {
    var passPool = [5, 7, 9, 10, 16, 19, 21];
    var cIdx = passPool[Math.floor(st.t * 0.65) % passPool.length];
    var carrier = st.npcs[cIdx] || activeCarrier;
    if (carrier) {
      b.x += (carrier.x - b.x) * Math.min(1, dt * 3.8);
      b.z += (carrier.z - b.z) * Math.min(1, dt * 3.8);
      b.y = 0.94 + Math.abs(Math.sin(st.t * 9)) * 0.16;
    }
  }

  if (st.exiting) st.exitFade = Math.min(1, st.exitFade + dt * 4.2);

  for (var ri = st.ripples.length - 1; ri >= 0; ri--) {
    st.ripples[ri].t += dt;
    if (st.ripples[ri].t > 0.75) st.ripples.splice(ri, 1);
  }
}

/* ==================== 3. RAYCAST CHỌN ĐIỂM 3D CHUẨN SENIOR DESIGN ==================== */
function raySphereStadium(ox, oy, oz, dx, dy, dz, cx, cy, cz, rad) {
  var ocx = cx - ox, ocy = cy - oy, ocz = cz - oz;
  var proj = ocx * dx + ocy * dy + ocz * dz;
  if (proj < 0.2 || proj > 95) return -1;
  var d2 = (ocx * ocx + ocy * ocy + ocz * ocz) - proj * proj;
  return d2 <= rad * rad ? proj : -1;
}

function isStadiumUpperFloorAt(x, z) {
  if (z >= 13.5 && z < 25.6 && x >= 7.0 && x <= 16.5) return true;
  if (z >= 23.8 && z < 25.6 && ((x >= -6.4 && x <= -3.6) || (x >= 3.6 && x <= 6.4))) return true;
  if (x >= -35.5 && x <= 35.5 && z >= 25.6 && z <= 98.8) {
    if (x > -25.2 && x < 25.2 && z > 39.2 && z < 88.0) return false;
    return true;
  }
  return false;
}

function pickStadiumTarget3D(cam, st, sx, sy) {
  var nx = (sx - cam.vw * 0.5) / (cam.focal || 400);
  var ny = (cam.vh * 0.5 - sy) / (cam.focal || 400);
  var dx = cam.F.x + cam.R.x * nx + cam.U.x * ny;
  var dy = cam.F.y + cam.R.y * nx + cam.U.y * ny;
  var dz = cam.F.z + cam.R.z * nx + cam.U.z * ny;
  var dl = Math.hypot(dx, dy, dz) || 1;
  dx /= dl; dy /= dl; dz /= dl;
  var ox = cam.pos.x, oy = cam.pos.y, oz = cam.pos.z;

  // 0. Chạm trực tiếp bất kỳ Ghế trống nào trên cả 4 Khán Đài (Nam, Tây, Bắc, Đông) bằng capsule 2 cầu (nệm + tựa lưng)!
  var bestSeat = null, bestSeatT = 999;
  if (((st.pig.y || 0) >= 1.8 || (st.pig.z || 0) >= 41.0) && st.stools && st.stools.length) {
    for (var si = 0; si < st.stools.length; si++) {
      var sl = st.stools[si];
      var sYaw = Math.atan2((sl.lookX || 0) - sl.x, (sl.lookZ || 67) - sl.z);
      var fx = Math.sin(sYaw) * 0.14, fz = Math.cos(sYaw) * 0.14;
      var ts1 = raySphereStadium(ox, oy, oz, dx, dy, dz, sl.x + fx, sl.y + 0.36, sl.z + fz, 0.50);
      var ts2 = raySphereStadium(ox, oy, oz, dx, dy, dz, sl.x, sl.y + 0.68, sl.z, 0.50);
      var ts = (ts1 > 0 && ts2 > 0) ? Math.min(ts1, ts2) : (ts1 > 0 ? ts1 : ts2);
      if (ts > 0 && ts < bestSeatT) {
        bestSeatT = ts;
        bestSeat = { kind: 'seat', seatChairId: sl.id, x: sl.x, y: sl.y, z: sl.z, t: ts };
      }
    }
  }

  // 1. Raycast trực tiếp lên 2 Cầu Thang Vomitory (kẹp gọn lòng an toàn ±[4.48, 5.52]) & Dốc Đường Hầm
  var bestRamp = null;
  if (typeof rayRampQuad === 'function') {
    var leftStHit = rayRampQuad(ox, oy, oz, dx, dy, dz, {
      axis: 'z', minX: -6.2, maxX: -3.8, zStart: 18.0, zEnd: 23.8, yStart: 0.0, yEnd: 3.4
    });
    if (leftStHit) {
      bestRamp = {
        kind: 'left_stair', t: leftStHit.t,
        x: Math.max(-5.52, Math.min(-4.48, leftStHit.x)),
        y: leftStHit.y, z: Math.max(18.1, Math.min(23.75, leftStHit.z))
      };
    }

    var rightStHit = rayRampQuad(ox, oy, oz, dx, dy, dz, {
      axis: 'z', minX: 3.8, maxX: 6.2, zStart: 18.0, zEnd: 23.8, yStart: 0.0, yEnd: 3.4
    });
    if (rightStHit && (!bestRamp || rightStHit.t < bestRamp.t)) {
      bestRamp = {
        kind: 'right_stair', t: rightStHit.t,
        x: Math.max(4.48, Math.min(5.52, rightStHit.x)),
        y: rightStHit.y, z: Math.max(18.1, Math.min(23.75, rightStHit.z))
      };
    }

    var tunnelHit = rayRampQuad(ox, oy, oz, dx, dy, dz, {
      axis: 'z', minX: -2.4, maxX: 2.4, zStart: 37.0, zEnd: 44.0, yStart: 0.0, yEnd: 0.8
    });
    if (tunnelHit && (!bestRamp || tunnelHit.t < bestRamp.t)) {
      bestRamp = { kind: 'tunnel_ramp', t: tunnelHit.t, x: tunnelHit.x, y: tunnelHit.y, z: tunnelHit.z };
    }
    // Raycast trực tiếp lên các dốc wedge lên 4 Khán Đài (khi đang ở tầng khán đài Y >= 2.0) -> chạm mặt dốc chuẩn mm (QĐ 314!)
    if ((st.pig.y || 0) >= 2.0) {
      var sRamps = [-16.0, -5.0, 5.0, 16.0];
      for (var sriR = 0; sriR < sRamps.length; sriR++) {
        var srX = sRamps[sriR];
        var srHit = rayRampQuad(ox, oy, oz, dx, dy, dz, { axis: 'z', minX: srX - 1.05, maxX: srX + 1.05, zStart: 28.2, zEnd: 29.6, yStart: 3.40, yEnd: 4.96 });
        if (srHit && (!bestRamp || srHit.t < bestRamp.t)) bestRamp = { kind: 'floor', t: srHit.t, x: srHit.x, y: srHit.y, z: srHit.z };
      }
      var nRamps = [-16.0, 0.0, 16.0];
      for (var nriR = 0; nriR < nRamps.length; nriR++) {
        var nrX = nRamps[nriR];
        var nrHit = rayRampQuad(ox, oy, oz, dx, dy, dz, { axis: 'z', minX: nrX - 1.10, maxX: nrX + 1.10, zStart: 95.9, zEnd: 94.6, yStart: 3.40, yEnd: 4.96 });
        if (nrHit && (!bestRamp || nrHit.t < bestRamp.t)) bestRamp = { kind: 'floor', t: nrHit.t, x: nrHit.x, y: nrHit.y, z: nrHit.z };
      }
      var sideRamps = [52.0, 67.0, 82.0];
      for (var wriR = 0; wriR < sideRamps.length; wriR++) {
        var szR = sideRamps[wriR];
        var wrHit = rayRampQuad(ox, oy, oz, dx, dy, dz, { axis: 'x', minZ: szR - 1.15, maxZ: szR + 1.15, xStart: -33.0, xEnd: -31.8, yStart: 3.40, yEnd: 4.96 });
        if (wrHit && (!bestRamp || wrHit.t < bestRamp.t)) bestRamp = { kind: 'floor', t: wrHit.t, x: wrHit.x, y: wrHit.y, z: wrHit.z };
        var erHit = rayRampQuad(ox, oy, oz, dx, dy, dz, { axis: 'x', minZ: szR - 1.15, maxZ: szR + 1.15, xStart: 33.0, xEnd: 31.8, yStart: 3.40, yEnd: 4.96 });
        if (erHit && (!bestRamp || erHit.t < bestRamp.t)) bestRamp = { kind: 'floor', t: erHit.t, x: erHit.x, y: erHit.y, z: erHit.z };
      }
    }
  }

  // 2. Chạm các cao độ sàn & 4 bậc ghế của cả 4 Khán Đài (Ưu tiên đúng tầng hiện tại)
  var floorHit = null, floorT = 999;
  if (dy < -0.02) {
    function tryFloor0() {
      var tFloor0 = (0.0 - oy) / dy;
      if (tFloor0 > 0.2 && tFloor0 < 48) {
        var fx0 = ox + dx * tFloor0, fz0 = oz + dz * tFloor0;
        var inConc  = (fx0 >= -3.4 && fx0 <= 3.4 && fz0 >= 0.0 && fz0 <= 20.5);
        var inVomF  = (fz0 >= 14.5 && fz0 <= 18.2 && Math.abs(fx0) >= 3.4 && Math.abs(fx0) <= 6.4);
        var allowUnderSlab = !((st.pig.y || 0) >= 1.2 && oy >= 2.8);
        var inPTun  = allowUnderSlab && (fx0 >= -2.4 && fx0 <= 2.4 && fz0 >= 20.5 && fz0 <= 37.0);
        var inHomeL = allowUnderSlab && (fx0 >= -14.5 && fx0 < -2.4 && fz0 >= 24.0 && fz0 <= 35.5);
        var inAwayL = allowUnderSlab && (fx0 > 2.4 && fx0 <= 14.5 && fz0 >= 24.0 && fz0 <= 35.5);
        if (inConc || inVomF || inPTun || inHomeL || inAwayL) {
          return { t: tFloor0, hit: { kind: 'floor', x: fx0, y: 0.0, z: fz0 } };
        }
      }
      return null;
    }
    function tryPitchside() {
      var tPitchside = (0.8 - oy) / dy;
      if (tPitchside > 0.2 && tPitchside < 58) {
        var px2 = ox + dx * tPitchside, pz2 = oz + dz * tPitchside;
        if (px2 >= -20.0 && px2 <= 20.0 && pz2 >= 44.0 && pz2 <= 49.5) {
          return { t: tPitchside, hit: { kind: 'floor', x: px2, y: 0.8, z: pz2 } };
        }
        if ((st.pig.y || 0) < 2.2 && px2 >= -22.0 && px2 <= 22.0 && pz2 > 49.5 && pz2 <= 82.0) {
          return { t: tPitchside, hit: { kind: 'floor', x: Math.max(-18.5, Math.min(18.5, px2)), y: 0.8, z: 48.9 } };
        }
      }
      return null;
    }
    function tryStands() {
      var tierLevels = [4.96, 4.44, 3.92, 3.40];
      var bestTier = null;
      for (var ti = 0; ti < tierLevels.length; ti++) {
        var ty = tierLevels[ti];
        if (oy <= ty + 0.05) continue;
        var tStand = (ty - oy) / dy;
        if (tStand > 0.2 && tStand < 92) {
          var sx2 = ox + dx * tStand, sz2 = oz + dz * tStand;
          if (!isStadiumUpperFloorAt(sx2, sz2)) continue;
          var surfY = getStadiumTierY(sx2, sz2);
          if (Math.abs(surfY - ty) < 0.28) {
            if (!bestTier || tStand < bestTier.t) {
              bestTier = { t: tStand, hit: { kind: 'floor', x: sx2, y: surfY, z: sz2 } };
            }
          }
        }
      }
      return bestTier;
    }
    var pigYNow = st.pig.y || 0;
    var picked = null;
    if (pigYNow >= 0.15 && pigYNow <= 3.25) {
      // Đang leo/xuống cầu thang -> chọn mặt sàn gần camera nhất (đi lên hoặc đi xuống đều mượt!)
      var cands = [tryFloor0(), tryPitchside(), tryStands()];
      for (var ci2 = 0; ci2 < cands.length; ci2++) {
        if (cands[ci2] && (!picked || cands[ci2].t < picked.t)) picked = cands[ci2];
      }
    } else {
      picked = (pigYNow < 1.8)
        ? (tryFloor0() || tryPitchside() || tryStands())
        : (tryStands() || tryPitchside() || tryFloor0());
    }
    if (picked) {
      floorT = picked.t;
      floorHit = picked.hit;
    }
  }

  // 3. Chạm Bất Kỳ Bức Tường Hầm / Phòng Thay Đồ / Hành Lang 4 Khán Đài (Khớp 1:1 cửa Sảnh VIP Z=25.5 & 2 cửa Vomitory X=±5.0)
  var stadiumWalls = ((st.pig.y || 0) >= 1.8)
    ? [
        // Tường bao sau Khán Đài Nam Z=25.5 (chừa 2 cửa Vomitory ±[3.8,6.2] & cửa Sảnh VIP [8.4,14.0])
        { axis: 'z', pos: 25.5, minSpan: -35.2, maxSpan: -6.2,  minY: 3.4, maxY: 13.8, floorY: 3.4, inwardSign: 1, minClamp: -34.2, maxClamp: -6.8 },
        { axis: 'z', pos: 25.5, minSpan: -3.8,  maxSpan:  3.8,  minY: 3.4, maxY: 13.8, floorY: 3.4, inwardSign: 1, minClamp: -3.2,  maxClamp:  3.2 },
        { axis: 'z', pos: 25.5, minSpan:  6.2,  maxSpan:  8.4,  minY: 3.4, maxY: 13.8, floorY: 3.4, inwardSign: 1, minClamp:  6.4,  maxClamp:  8.2 },
        { axis: 'z', pos: 25.5, minSpan:  14.0, maxSpan:  35.2, minY: 3.4, maxY: 13.8, floorY: 3.4, inwardSign: 1, minClamp:  14.2, maxClamp:  34.2 },
        { axis: 'x', pos: -35.2, minSpan: 25.5, maxSpan: 98.4, minY: 3.4, maxY: 16.5, floorY: 3.4, inwardSign: 1,  minClamp: 26.2, maxClamp: 97.6 },
        { axis: 'x', pos:  35.2, minSpan: 25.5, maxSpan: 98.4, minY: 3.4, maxY: 16.5, floorY: 3.4, inwardSign: -1, minClamp: 26.2, maxClamp: 97.6 },
        { axis: 'z', pos:  98.4, minSpan: -35.2, maxSpan: 35.2, minY: 3.4, maxY: 16.5, floorY: 3.4, inwardSign: -1, minClamp: -34.4, maxClamp: 34.4 },
        { axis: 'z', pos: 13.5, minSpan: 7.0, maxSpan: 16.5, minY: 3.4, maxY: 7.0, floorY: 3.4, inwardSign: 1, minClamp: 7.5, maxClamp: 16.0 },
        { axis: 'x', pos: 7.0,  minSpan: 13.5, maxSpan: 25.5, minY: 3.4, maxY: 7.0, floorY: 3.4, inwardSign: 1, minClamp: 14.0, maxClamp: 25.2 },
        { axis: 'x', pos: 16.5, minSpan: 13.5, maxSpan: 25.5, minY: 3.4, maxY: 7.0, floorY: 3.4, inwardSign: -1, minClamp: 14.0, maxClamp: 25.2 }
      ]
    : [
        // Đường Hầm CĐV X = ±3.4 CHỈ CHẶN ĐOẠN TƯỜNG ĐẶC (chừa cửa vòm Vomitory Z ∈ [14.4, 19.9] để chạm cầu thang ăn 100%!)
        { axis: 'x', pos: -3.4, minSpan: 0.0,  maxSpan: 14.4, minY: 0.0, maxY: 3.3, floorY: 0.0, inwardSign: 1, minClamp: 0.6, maxClamp: 14.0 },
        { axis: 'x', pos: -3.4, minSpan: 19.9, maxSpan: 20.5, minY: 0.0, maxY: 3.3, floorY: 0.0, inwardSign: 1, minClamp: 19.9, maxClamp: 20.2 },
        { axis: 'x', pos:  3.4, minSpan: 0.0,  maxSpan: 14.4, minY: 0.0, maxY: 3.3, floorY: 0.0, inwardSign: -1, minClamp: 0.6, maxClamp: 14.0 },
        { axis: 'x', pos:  3.4, minSpan: 19.9, maxSpan: 20.5, minY: 0.0, maxY: 3.3, floorY: 0.0, inwardSign: -1, minClamp: 19.9, maxClamp: 20.2 },
        { axis: 'z', pos: 0.0, minSpan: -3.4, maxSpan: 3.4, minY: 0.0, maxY: 3.3, floorY: 0.0, inwardSign: 1, minClamp: -2.8, maxClamp: 2.8 },
        { axis: 'x', pos: -14.5, minSpan: 24.0, maxSpan: 35.5, minY: 0.0, maxY: 3.3, floorY: 0.0, inwardSign: 1, minClamp: 24.6, maxClamp: 34.8 },
        { axis: 'x', pos: 14.5, minSpan: 24.0, maxSpan: 35.5, minY: 0.0, maxY: 3.3, floorY: 0.0, inwardSign: -1, minClamp: 24.6, maxClamp: 34.8 },
        { axis: 'x', pos: -20.0, minSpan: 44.0, maxSpan: 49.5, minY: 0.8, maxY: 6.5, floorY: 0.8, inwardSign: 1, minClamp: 44.4, maxClamp: 49.0 },
        { axis: 'x', pos: 20.0, minSpan: 44.0, maxSpan: 49.5, minY: 0.8, maxY: 6.5, floorY: 0.8, inwardSign: -1, minClamp: 44.4, maxClamp: 49.0 }
      ];
  var wallHit = (typeof pickWallWalkTarget3D === 'function')
    ? pickWallWalkTarget3D(ox, oy, oz, dx, dy, dz, stadiumWalls, (st.pig.y || 0) >= 1.8 ? 3.4 : 0.0, 0.55, 84)
    : null;

  var best = floorHit, bestT = floorT;
  if (bestRamp && bestRamp.t < bestT) {
    bestT = bestRamp.t;
    best = { kind: bestRamp.kind, x: bestRamp.x, y: bestRamp.y, z: bestRamp.z };
  }
  if (bestSeat && bestSeat.t < bestT + 0.85) {
    bestT = bestSeat.t;
    best = { kind: 'seat', seatChairId: bestSeat.seatChairId, x: bestSeat.x, y: bestSeat.y, z: bestSeat.z };
  }
  if (wallHit && ((!best || best.kind !== 'seat') ? wallHit.t < bestT : wallHit.t + 0.35 < bestT)) {
    best = { kind: 'wall', x: wallHit.x, y: wallHit.y, z: wallHit.z };
  }
  // Bấm vào thành kính 2 bên giếng thang Vomitory khi đang ở trên cầu thang -> dẫn bước mượt dọc cầu thang
  if (!best && (st.pig.y || 0) >= 0.12 && (st.pig.y || 0) <= 3.35 && Math.abs(Math.abs(st.pig.x) - 5.0) <= 1.5) {
    var stSide = st.pig.x < 0 ? -1 : 1;
    var sideWalls = [
      { x: stSide * 6.36, kind: stSide < 0 ? 'left_stair' : 'right_stair' },
      { x: stSide * 3.80, kind: stSide < 0 ? 'left_stair' : 'right_stair' }
    ];
    for (var swi = 0; swi < sideWalls.length; swi++) {
      var sw = sideWalls[swi];
      if (Math.abs(dx) > 0.001) {
        var tw = (sw.x - ox) / dx;
        if (tw > 0.25 && tw < 24) {
          var wz = oz + dz * tw;
          var wy = oy + dy * tw;
          if (wz >= 17.5 && wz <= 25.5 && wy >= 0.0 && wy <= 6.2) {
            var czCl = Math.max(18.1, Math.min(23.75, wz));
            var syCl = Math.max(0, Math.min(1, (czCl - 18.0) / 5.8)) * 3.4;
            return { kind: sw.kind, x: stSide * 5.0, y: syCl, z: czCl };
          }
        }
      }
    }
  }
  return best;
}

/* ==================== 4. CUSTOM SCULPTED WEBGL VBO MESHES (GHẾ BUCKET CONG THẬT & KHÁN ĐÀI BẬC GIẬT CẤP — QĐ 266) ==================== */
function ensureStadiumCustomMeshes(wgl) {
  if (!wgl || typeof wgl.registerMesh !== 'function' || wgl.hasMesh('fifaSeatShell')) return;

  function addSolidBox(p, n, u, ix, cx, cy, cz, sx, sy, sz) {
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
      for (var k = 0; k < 4; k++) {
        p.push(f[k][0], f[k][1], f[k][2]);
        n.push(f[4], f[5], f[6]);
      }
      u.push(0,1, 1,1, 1,0, 0,0);
      ix.push(base, base+1, base+2, base, base+2, base+3);
    }
  }

  // 1) fifaSeatShell — Lưới tam giác điêu khắc Ghế Bucket FIFA cong ôm vai & vát mép đùi (1 draw call/ghế!)
  (function() {
    var p = [], n = [], u = [], ix = [];
    // Đường cong mặt cắt dọc (y, z) từ mép gối trước -> lòng đệm -> eo lưng -> tựa vai -> đỉnh đầu
    var prof = [
      [0.24,  0.27], [0.30,  0.23], [0.295, 0.10], [0.31, -0.05],
      [0.39, -0.11], [0.51, -0.14], [0.63, -0.17], [0.74, -0.20],
      [0.82, -0.215],[0.85, -0.205]
    ];
    var cols = 6, rows = prof.length - 1, thick = 0.022;
    function evalPt(r, c) {
      var un = (c / cols) * 2 - 1; // -1..+1
      var taper = r > 6 ? (1 - 0.24 * ((r - 6) / 3)) : 1.0;
      var x = un * 0.235 * taper;
      var bolster = (un * un) * (r >= 4 ? 0.085 : 0.025);
      var scoop = (r <= 3) ? -(1 - un * un) * 0.022 : 0.0;
      return [x, prof[r][0] + scoop, prof[r][1] + bolster];
    }
    // Tính đỉnh mặt trước (+normal) và mặt sau (-normal) tạo vỏ dày 4.4cm thực thụ
    var gridF = [], gridB = [], normGrid = [];
    for (var r = 0; r <= rows; r++) {
      gridF[r] = []; gridB[r] = []; normGrid[r] = [];
      for (var c = 0; c <= cols; c++) {
        var pt = evalPt(r, c);
        var ptU = evalPt(Math.min(rows, r + 1), c), ptD = evalPt(Math.max(0, r - 1), c);
        var ptR = evalPt(r, Math.min(cols, c + 1)), ptL = evalPt(r, Math.max(0, c - 1));
        var tx = ptR[0] - ptL[0], ty = ptR[1] - ptL[1], tz = ptR[2] - ptL[2];
        var bx = ptU[0] - ptD[0], by = ptU[1] - ptD[1], bz = ptU[2] - ptD[2];
        var nx = ty * bz - tz * by, ny = tz * bx - tx * bz, nz = tx * by - ty * bx;
        var nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        normGrid[r][c] = [nx, ny, nz];
        gridF[r][c] = [pt[0] + nx * thick, pt[1] + ny * thick, pt[2] + nz * thick];
        gridB[r][c] = [pt[0] - nx * thick, pt[1] - ny * thick, pt[2] - nz * thick];
      }
    }
    var fBase = 0;
    for (var r1 = 0; r1 <= rows; r1++) {
      for (var c1 = 0; c1 <= cols; c1++) {
        var pf = gridF[r1][c1], nf = normGrid[r1][c1];
        p.push(pf[0], pf[1], pf[2]); n.push(nf[0], nf[1], nf[2]); u.push(c1 / cols, r1 / rows);
      }
    }
    var bBase = p.length / 3;
    for (var r2 = 0; r2 <= rows; r2++) {
      for (var c2 = 0; c2 <= cols; c2++) {
        var pb = gridB[r2][c2], nb = normGrid[r2][c2];
        p.push(pb[0], pb[1], pb[2]); n.push(-nb[0], -nb[1], -nb[2]); u.push(c2 / cols, r2 / rows);
      }
    }
    var stride = cols + 1;
    for (var r3 = 0; r3 < rows; r3++) {
      for (var c3 = 0; c3 < cols; c3++) {
        var a = fBase + r3 * stride + c3, b = a + 1, d = a + stride, e = d + 1;
        ix.push(a, b, e, a, e, d);
        var ab = bBase + r3 * stride + c3, bb = ab + 1, db = ab + stride, eb = db + 1;
        ix.push(ab, eb, bb, ab, db, eb);
      }
    }
    // Khâu viền dày 2 bên hông + đỉnh đầu
    for (var rs = 0; rs < rows; rs++) {
      var fl0 = fBase + rs * stride, fl1 = fl0 + stride, bl0 = bBase + rs * stride, bl1 = bl0 + stride;
      ix.push(fl0, fl1, bl1, fl0, bl1, bl0);
      var fr0 = fl0 + cols, fr1 = fl1 + cols, br0 = bl0 + cols, br1 = bl1 + cols;
      ix.push(fr0, br1, fr1, fr0, br0, br1);
    }
    for (var ct = 0; ct < cols; ct++) {
      var ft0 = fBase + rows * stride + ct, ft1 = ft0 + 1, bt0 = bBase + rows * stride + ct, bt1 = bt0 + 1;
      ix.push(ft0, ft1, bt1, ft0, bt1, bt0);
    }
    wgl.registerMesh('fifaSeatShell', p, n, u, ix);
  })();

  // 2) fifaSeatFrame — Chân trụ chữ T nhôm đúc + bản lề + 2 tay vịn đen giữ ly (1 draw call/ghế!)
  (function() {
    var p = [], n = [], u = [], ix = [];
    addSolidBox(p, n, u, ix, 0.0,  0.015, -0.02, 0.22, 0.03, 0.26); // Đế bắt bu-lông xuống bậc bê tông
    addSolidBox(p, n, u, ix, 0.0,  0.15,  -0.02, 0.09, 0.26, 0.14); // Cột trụ nhôm đúc
    addSolidBox(p, n, u, ix, 0.0,  0.27,   0.00, 0.44, 0.05, 0.09); // Thanh giằng khớp gập
    addSolidBox(p, n, u, ix, -0.255, 0.36, -0.04, 0.04, 0.18, 0.05); // Trụ tay vịn trái
    addSolidBox(p, n, u, ix,  0.255, 0.36, -0.04, 0.04, 0.18, 0.05); // Trụ tay vịn phải
    addSolidBox(p, n, u, ix, -0.255, 0.46,  0.05, 0.055, 0.04, 0.34); // Tay vịn trái
    addSolidBox(p, n, u, ix,  0.255, 0.46,  0.05, 0.055, 0.04, 0.34); // Tay vịn phải + lỗ giữ ly
    addSolidBox(p, n, u, ix,  0.255, 0.45,  0.23, 0.085, 0.05, 0.085); // Khay đựng ly trước tay vịn
    wgl.registerMesh('fifaSeatFrame', p, n, u, ix);
  })();

  // 3) steppedStandBank — Khối 6 bậc thang bê tông khán đài thật (1 draw call cho 6 bậc liền khối!)
  (function() {
    var p = [], n = [], u = [], ix = [];
    var steps = 6;
    for (var s = 0; s < steps; s++) {
      var y0 = s / steps, y1 = (s + 1) / steps;
      var z0 = s / steps, z1 = (s + 1) / steps;
      // Mặt đứng bậc (riser facing -Z) & mặt ngang bậc (tread facing +Y)
      var h = y1 - y0, d = z1 - z0;
      addSolidBox(p, n, u, ix, 0.0, (y0 + y1) * 0.5, z0 + d * 0.5, 1.0, h, d + 0.02);
      // Phần đế bệ đặc phía dưới bậc tạo khối khép kín không hở gầm
      if (s > 0) addSolidBox(p, n, u, ix, 0.0, y0 * 0.5, z0 + d * 0.5, 1.0, y0, d);
    }
    wgl.registerMesh('steppedStandBank', p, n, u, ix);
  })();
}

// 4A. Ghế Gập FIFA Bucket Cong 3D Thật (hỗ trợ xoay rotY cho cả 4 mặt Khán Đài!)
function drawFifaSeatUnitWebgl(wgl, x, y, z, seatCol, isVip, rotY) {
  var dm = wgl.drawMesh;
  var ry = rotY || 0;
  dm('fifaSeatFrame', 'white', x, y, z, 0, ry, 0, 1, 1, 1, { tint: [0.14, 0.17, 0.22, 1], specPow: 80 });
  dm('fifaSeatShell', 'fifaSeatFabricTex', x, y, z, 0, ry, 0, 1, 1, 1, { tint: seatCol, specPow: 64, rim: 0.24 });
  if (isVip) {
    var ox = -Math.sin(ry) * 0.19, oz = -Math.cos(ry) * 0.19;
    dm('box', 'white', x + ox, y + 0.80, z + oz, -0.18, ry, 0, 0.26, 0.07, 0.06, { tint: [0.98, 0.82, 0.18, 1], specPow: 72 });
  }
}

// 4E. Máy Bay Chở Khách Định Kỳ Bay Ngang Bầu Trời Đêm Trên SVĐ (mỗi ~18 giây)
function drawStadiumAirplaneWebgl(wgl, st) {
  var t = st.t || 0;
  var cycle = 18.0, dur = 8.5, firstAt = 3.5;
  if (t < firstAt) return;
  var phase = (t - firstAt) % cycle;
  if (phase > dur) return;
  var u = phase / dur;
  var sx = -66.0, sz = 40.0, ex = 66.0, ez = 94.0;
  var px = sx + (ex - sx) * u;
  var pz = sz + (ez - sz) * u;
  var py = 27.5 + Math.sin(u * Math.PI) * 2.2;
  var yaw = Math.atan2(ex - sx, ez - sz);
  var cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  var dm = wgl.drawMesh;
  function pt(lx, ly, lz, w, h, d, col, em) {
    var wx = px + lx * cosY + lz * sinY;
    var wz = pz - lx * sinY + lz * cosY;
    dm('box', 'white', wx, py + ly, wz, 0, yaw, 0, w, h, d, { tint: col, emissive: em || 0 });
  }
  // Thân máy bay trắng sọc Đỏ-Vàng + buồng lái + 2 cánh chính + cánh đuôi + 2 động cơ
  pt(0, 0, 0, 0.95, 0.95, 6.4, [0.96, 0.97, 0.99, 1], 0.22);
  pt(0, 0.05, 3.35, 0.68, 0.62, 1.1, [0.94, 0.96, 0.98, 1], 0.22);
  pt(0, 0.20, 2.75, 0.62, 0.28, 0.72, [0.22, 0.80, 1.0, 1], 1.2);
  pt(0, 0.02, 0.0, 0.99, 0.14, 5.4, [0.86, 0.14, 0.14, 1], 0.35);
  pt(0, 0.14, 0.2, 1.01, 0.10, 4.6, [0.98, 0.82, 0.18, 1], 0.85);
  pt(0, -0.08, -0.2, 6.8, 0.14, 1.35, [0.90, 0.93, 0.97, 1], 0.20);
  pt(-1.6, -0.32, 0.1, 0.48, 0.42, 1.05, [0.35, 0.40, 0.48, 1], 0.18);
  pt( 1.6, -0.32, 0.1, 0.48, 0.42, 1.05, [0.35, 0.40, 0.48, 1], 0.18);
  pt(0, 0.95, -2.55, 0.16, 1.45, 1.05, [0.86, 0.14, 0.14, 1], 0.35);
  pt(0, 0.25, -2.75, 2.5, 0.12, 0.72, [0.90, 0.93, 0.97, 1], 0.20);
  // Đèn chớp nháy dẫn đường Đỏ (trái), Lục (phải), Trắng (đuôi) + vệt khói trắng mờ dần
  var blink = (Math.sin(t * 9.0) > 0) ? 1.8 : 0.75;
  pt(-3.45, 0.0, -0.3, 0.22, 0.22, 0.22, [1.0, 0.18, 0.18, 1], blink);
  pt( 3.45, 0.0, -0.3, 0.22, 0.22, 0.22, [0.18, 1.0, 0.42, 1], blink);
  pt(0, 1.65, -2.95, 0.24, 0.24, 0.24, [1.0, 0.98, 0.86, 1], blink);
  wgl.setBlend('alpha');
  for (var ci = 1; ci <= 5; ci++) {
    var alpha = Math.max(0.05, 0.42 - ci * 0.07);
    var trailZ = -3.8 - ci * 2.1;
    var wxL = px - 1.6 * cosY + trailZ * sinY;
    var wzL = pz + 1.6 * sinY + trailZ * cosY;
    var wxR = px + 1.6 * cosY + trailZ * sinY;
    var wzR = pz - 1.6 * sinY + trailZ * cosY;
    dm('sphere', 'white', wxL, py - 0.1, wzL, 0, 0, 0, 0.45 + ci * 0.16, 0.35, 0.45 + ci * 0.16, { tint: [0.92, 0.96, 1.0, alpha], emissive: 0.7 });
    dm('sphere', 'white', wxR, py - 0.1, wzR, 0, 0, 0, 0.45 + ci * 0.16, 0.35, 0.45 + ci * 0.16, { tint: [0.92, 0.96, 1.0, alpha], emissive: 0.7 });
  }
  wgl.setBlend(null);
}

// 4B. Khoang Tủ Cầu Thủ 3D Nổi Khối (2 vách đứng, hộp đèn tên, áo đấu + quần 3D treo móc, ghế da & đôi giày đinh)
function drawLockerCubbyBay3D(wgl, cx, cz, rotY, kitCol, trimCol, numIdx) {
  var dm = wgl.drawMesh;
  var cosR = Math.cos(rotY), sinR = Math.sin(rotY);
  function at(lx, ly, lz, sx, sy, sz, col, tex, em) {
    var wx = cx + lx * cosR + lz * sinR;
    var wz = cz - lx * sinR + lz * cosR;
    dm('box', tex || 'white', wx, ly, wz, 0, rotY, 0, sx, sy, sz, { tint: col, emissive: em || 0 });
  }
  var woodCol = trimCol[0] > 0.5 ? [0.46, 0.18, 0.14, 1] : [0.16, 0.22, 0.34, 1];
  // Vách hậu & 2 vách ngăn hốc tủ + nóc hộp đèn số áo phát sáng
  at(0.0,  1.45, -0.34, 1.38, 2.9, 0.08, woodCol, 'lockerWall');
  at(-0.68,1.45,  0.0,  0.08, 2.9, 0.72, woodCol);
  at( 0.68,1.45,  0.0,  0.08, 2.9, 0.72, woodCol);
  at(0.0,  2.72,  0.04, 1.32, 0.30, 0.66, trimCol, 'white', 0.35);
  // Thanh treo đồ thép + Áo đấu 3D nổi khối (thân áo + 2 tay áo + quần short)
  at(0.0,  2.26,  0.0,  1.26, 0.04, 0.04, [0.78, 0.82, 0.88, 1]);
  at(0.0,  1.92, -0.02, 0.48, 0.60, 0.12, kitCol);
  at(-0.31,2.08, -0.02, 0.16, 0.26, 0.12, kitCol);
  at( 0.31,2.08, -0.02, 0.16, 0.26, 0.12, kitCol);
  at(0.0,  1.42, -0.02, 0.42, 0.34, 0.12, trimCol);
  // Ghế ngồi nệm da + Đôi giày đinh vàng/trắng dưới gầm
  at(0.0,  0.48,  0.10, 1.32, 0.10, 0.68, kitCol);
  at(-0.22,0.12,  0.08, 0.18, 0.12, 0.32, numIdx % 2 === 0 ? [0.98, 0.80, 0.18, 1] : [0.95, 0.96, 0.98, 1]);
  at( 0.22,0.12,  0.08, 0.18, 0.12, 0.32, numIdx % 2 === 0 ? [0.98, 0.80, 0.18, 1] : [0.95, 0.96, 0.98, 1]);
}

// 4C. Khung Vòm Thép Đường Hầm Lặp Nhịp Tạo Chiều Sâu 44m
function drawTunnelArchRib3D(wgl, z, halfW, h) {
  var dm = wgl.drawMesh;
  dm('box', 'white', -halfW + 0.14, h * 0.5, z, 0, 0, 0, 0.24, h, 0.28, { tint: [0.22, 0.26, 0.34, 1] });
  dm('box', 'white',  halfW - 0.14, h * 0.5, z, 0, 0, 0, 0.24, h, 0.28, { tint: [0.22, 0.26, 0.34, 1] });
  dm('box', 'white',  0.0, h - 0.14, z, 0, 0, 0, halfW * 2, 0.22, 0.32, { tint: [0.76, 0.58, 0.22, 1] });
  dm('box', 'white',  0.0, h - 0.28, z, 0, 0, 0, halfW * 1.4, 0.06, 0.14, { tint: [1.0, 0.95, 0.78, 1], emissive: 1.4 });
}

// 4D. Cabin Kỹ Thuật Mái Kính Cong + 6 Ghế Recaro Cho HLV & Dự Bị
function drawTechnicalDugoutWebgl(wgl, cx, z, accentCol) {
  var dm = wgl.drawMesh;
  dm('box', 'standConcrete', cx, 0.90, z, 0, 0, 0, 8.2, 0.20, 2.1, { tint: [0.26, 0.30, 0.38, 1] });
  // Khung thép cột sau + vách bên
  dm('box', 'white', cx - 4.0, 1.75, z - 0.9, 0, 0, 0, 0.12, 1.7, 0.12, { tint: [0.16, 0.20, 0.26, 1] });
  dm('box', 'white', cx + 4.0, 1.75, z - 0.9, 0, 0, 0, 0.12, 1.7, 0.12, { tint: [0.16, 0.20, 0.26, 1] });
  dm('box', 'white', cx, 2.55, z - 0.2, 0, 0, 0, 8.2, 0.10, 0.10, { tint: accentCol });
  // 6 Ghế Recaro bọc da ngồi khít nhau
  for (var ri = 0; ri < 6; ri++) {
    drawFifaSeatUnitWebgl(wgl, cx - 3.0 + ri * 1.2, 1.0, z - 0.35, accentCol, true);
  }
  // Mái vòm kính Acrylic trong suốt
  wgl.setBlend('alpha');
  dm('box', 'white', cx, 2.58, z, -0.22, 0, 0, 8.2, 0.06, 2.1, { tint: [0.70, 0.88, 1.0, 0.30], specPow: 120 });
  dm('quad','white', cx, 1.75, z - 0.95, 0, 0, 0, 8.0, 1.6, 1, { tint: [0.72, 0.90, 1.0, 0.22] });
  wgl.setBlend(null);
}

function drawStadiumTrophyAndDrumWebgl(wgl, x, y, z, t) {
  var dm = wgl.drawMesh;
  dm('box', 'lockerWall', x, y + 0.46, z, 0, 0, 0, 2.35, 0.92, 1.85, { tint: [1.0, 0.92, 0.85, 1] });
  dm('box', 'white', x, y + 0.96, z, 0, 0, 0, 2.48, 0.10, 1.98, { tint: [0.96, 0.74, 0.24, 1], specPow: 96 });
  var cx = x - 0.52, cy = y + 1.02;
  dm('cyl', 'white', cx, cy + 0.06, z, 0, 0, 0, 0.34, 0.12, 0.34, { tint: [0.08, 0.45, 0.22, 1], specPow: 64 });
  dm('cup', 'white', cx, cy + 0.32, z, 0, 0, 0, 0.22, 0.42, 0.22, { tint: [0.98, 0.78, 0.16, 1], specPow: 120, emissive: 0.18 });
  dm('sphere', 'white', cx, cy + 0.62, z, 0, t * 0.8, 0, 0.32, 0.32, 0.32, { tint: [1.0, 0.86, 0.24, 1], specPow: 128, emissive: 0.25 + Math.sin(t * 4) * 0.08 });
  var dx = x + 0.55;
  dm('cyl', 'roofTrongDong', dx, cy + 0.22, z, 0, 0, 0, 0.54, 0.44, 0.54, { tint: [0.96, 0.78, 0.32, 1], specPow: 72 });
  dm('cyl', 'dongSonCenter', dx, cy + 0.45, z, 0, 0, 0, 0.60, 0.06, 0.60, { tint: [1.0, 0.88, 0.35, 1], emissive: 0.20 });
}

function drawStadiumGoalWebgl(wgl, xPos, dirSign) {
  var dm = wgl.drawMesh;
  var y0 = 0.8, zMid = 67.0;
  dm('cyl', 'white', xPos, y0 + 1.15, zMid - 2.8, 0, 0, 0, 0.12, 2.3, 0.12, { tint: [0.98, 0.99, 1.0, 1] });
  dm('cyl', 'white', xPos, y0 + 1.15, zMid + 2.8, 0, 0, 0, 0.12, 2.3, 0.12, { tint: [0.98, 0.99, 1.0, 1] });
  dm('box', 'white', xPos, y0 + 2.28, zMid,       0, 0, 0, 0.12, 0.12, 5.72, { tint: [0.98, 0.99, 1.0, 1] });
  // Cột chống lưới sau chữ L
  dm('box', 'white', xPos + dirSign * 0.8, y0 + 2.24, zMid - 2.8, 0, 0, 0, 1.6, 0.08, 0.08, { tint: [0.82, 0.86, 0.92, 1] });
  dm('box', 'white', xPos + dirSign * 0.8, y0 + 2.24, zMid + 2.8, 0, 0, 0, 1.6, 0.08, 0.08, { tint: [0.82, 0.86, 0.92, 1] });
  dm('cyl', 'white', xPos + dirSign * 1.55, y0 + 1.12, zMid - 2.8, 0, 0, 0, 0.06, 2.24, 0.06, { tint: [0.76, 0.80, 0.86, 1] });
  dm('cyl', 'white', xPos + dirSign * 1.55, y0 + 1.12, zMid + 2.8, 0, 0, 0, 0.06, 2.24, 0.06, { tint: [0.76, 0.80, 0.86, 1] });
  wgl.setBlend('alpha');
  dm('box', 'white', xPos + dirSign * 0.78, y0 + 1.12, zMid, 0, 0, 0, 1.50, 2.2, 5.55, { tint: [0.92, 0.96, 1.0, 0.24] });
  wgl.setBlend(null);
}

function drawFloodlightTowerWebgl(wgl, x, z, lookYaw) {
  var dm = wgl.drawMesh;
  dm('box', 'white', x, 10.6, z, 0, 0, 0, 0.82, 19.6, 0.82, { tint: [0.42, 0.48, 0.56, 1] });
  dm('box', 'white', x, 20.6, z, 0.38, lookYaw, 0, 4.4, 2.0, 0.45, { tint: [0.16, 0.20, 0.26, 1] });
  for (var li = -1; li <= 1; li++) {
    dm('quad', 'white', x + li * 0.95 * Math.cos(lookYaw), 20.55, z - li * 0.95 * Math.sin(lookYaw), 0.38, lookYaw, 0, 0.9, 1.4, 1, { tint: [1.0, 0.97, 0.80, 1], emissive: 1.7 });
  }
}

function renderStadiumWebglScene(wgl, cam, st, W, H) {
  if (typeof computeWebglTpsCamera === 'function') {
    computeWebglTpsCamera(cam, st.pig, STADIUM_NAV_GRAPH, st._lastDt || 0.016);
  }
  var dm = wgl.drawMesh;
  var p = st.pig;
  var isOutdoor = (p.y < 2.2 && p.z >= 41.5) || (p.y >= 2.2 && p.z >= 25.4);
  var isGoalFlash = !!(st.goalFlashUntil && st.t < st.goalFlashUntil);
  var isWave = !!(st.waveUntil && st.t < st.waveUntil);

  var atmo = isOutdoor ? {
    clearColor: [0.04, 0.09, 0.20, 1.0],
    hemiLow: [0.22, 0.26, 0.36],
    hemiHigh: [0.58, 0.68, 0.90],
    sunDir: [0.25, 0.88, -0.40],
    sunCol: [1.06, 0.98, 0.86],
    wrapBias: 0.48,
    lights: [
      { pos: [-24.0, 18.5, 45.0], col: [1.18, 1.10, 0.92] },
      { pos: [ 24.0, 18.5, 45.0], col: [1.18, 1.10, 0.92] },
      { pos: [-24.0, 18.5, 86.0], col: [1.18, 1.10, 0.92] },
      { pos: [ 24.0, 18.5, 86.0], col: [1.18, 1.10, 0.92] }
    ],
    outdoorRect: [-1.0, 0.0, 0.0, 0.88],
    fogCol: [0.06, 0.12, 0.26],
    fogParams: [42.0, 92.0, 0.30]
  } : {
    clearColor: [0.10, 0.08, 0.09, 1.0],
    hemiLow: [0.24, 0.20, 0.18],
    hemiHigh: [0.64, 0.60, 0.54],
    sunDir: [0.32, 0.76, 0.56],
    sunCol: [0.98, 0.88, 0.72],
    wrapBias: 0.46,
    lights: [
      { pos: [0.0, 3.4, 8.0],   col: [1.18, 0.96, 0.64] },
      { pos: [0.0, 3.4, 18.0],  col: [1.15, 0.92, 0.58] },
      { pos: [-8.5, 3.3, 30.0], col: [1.15, 0.84, 0.48] },
      { pos: [ 8.5, 3.3, 30.0], col: [0.82, 0.94, 1.18] }
    ],
    outdoorRect: [0.0, 0.0, 0.0, 0.0],
    fogCol: [0.12, 0.10, 0.11],
    fogParams: [22.0, 54.0, 0.34]
  };

  ensureStadiumCustomMeshes(wgl);
  wgl.beginFrame(W, H, cam, atmo);

  // A. BẦU TRỜI ĐÊM SAO TRÊN ĐỈNH MÁI VÒM & VÒNG SKYLINE ĐẨY XA/THẤP HẲN NGOÀI TƯỜNG BAO SVĐ (0% LỘ NHÀ/CẦU VÀO SÂN!)
  if (typeof drawSaigonHorizonRing3D === 'function') {
    drawSaigonHorizonRing3D(wgl, st, { forceNight: true, cx: 0, cz: 50.0, y: 2.0, rx: 82, rz: 82, widthX: 168, widthZ: 168, height: 10.5 });
  }
  dm('quad', 'skyNightDome', 0,    24.0, 114.0, 0, Math.PI,        0, 128, 28, 1, { tint: [1, 1, 1, 1], emissive: 0.85, us: 2, vs: 1 });
  dm('quad', 'skyNightDome', 0,    24.0,  -6.0, 0, 0,              0, 128, 28, 1, { tint: [1, 1, 1, 1], emissive: 0.85, us: 2, vs: 1 });
  dm('quad', 'skyNightDome', -56.0,24.0,  54.0, 0,  Math.PI * 0.5, 0, 128, 28, 1, { tint: [1, 1, 1, 1], emissive: 0.85, us: 2, vs: 1 });
  dm('quad', 'skyNightDome',  56.0,24.0,  54.0, 0, -Math.PI * 0.5, 0, 128, 28, 1, { tint: [1, 1, 1, 1], emissive: 0.85, us: 2, vs: 1 });
  dm('quad', 'skyNightDome', 0,    37.5,  54.0, Math.PI * 0.5, 0,  0, 128, 128,1, { tint: [1, 1, 1, 1], emissive: 0.82, us: 3, vs: 3 });

  var pigOnUpperStand = (p.y || 0) >= 2.2;
  var pigDeepInTunnel = (p.y || 0) < 0.6 && p.z < 35.5;

  // B, C, D. ĐƯỜNG HẦM CĐV, CẦU THỦ & 2 PHÒNG THAY ĐỒ (chỉ vẽ khi ở hầm/sân — ẩn kín 100% dưới sàn khán đài khi pigOnUpperStand!)
  if (!pigOnUpperStand) {
  dm('box', 'tunnelFloorTex', 0.0, -0.05, 10.25, 0, 0, 0, 6.8, 0.10, 20.5, { tint: [1, 1, 1, 1], us: 2, vs: 6 });
  // Thảm Đỏ tích hợp Mũi Tên LED Vàng dẫn thẳng đường vào sân!
  dm('box', 'floorArrowPitchTex', 0.0, 0.008, 10.25, 0, 0, 0, 2.5, 0.012, 19.6, { tint: [1, 1, 1, 1], us: 1, vs: 6, emissive: 0.25 });
  // 2 Dải Thảm Đỏ Thẫm Viền Vàng dẫn vào 2 Dốc Kính lên Khán Đài (QĐ 313 — bỏ mũi tên xanh!)
  dm('box', 'floorArrowStandsTex', -2.65, 0.010, 16.8, 0, -Math.PI * 0.30, 0, 1.35, 0.012, 4.4, { tint: [1, 1, 1, 1], us: 1, vs: 2, emissive: 0.16 });
  dm('box', 'floorArrowStandsTex',  2.65, 0.010, 16.8, 0,  Math.PI * 0.30, 0, 1.35, 0.012, 4.4, { tint: [1, 1, 1, 1], us: 1, vs: 2, emissive: 0.16 });

  // Cổng Kính Turnstile QR Z = 0 (2 trụ rìa mở thông lối giữa X ∈ [-2.2, 2.2] rộng rãi!)
  dm('box', 'lockerWall', 0.0, 1.63, -0.08, 0, 0, 0, 7.0, 3.26, 0.16, { tint: [0.18, 0.22, 0.30, 1] });
  dm('quad', 'gateSign',  0.0, 2.65,  0.05, 0, 0, 0, 5.6, 1.10, 1, { tint: [1, 1, 1, 1], emissive: 0.72 });
  var tsCols = [-2.35, 2.35];
  for (var tsi = 0; tsi < tsCols.length; tsi++) {
    dm('box', 'white', tsCols[tsi], 0.52, 0.55, 0, 0, 0, 0.26, 1.04, 0.96, { tint: [0.76, 0.82, 0.90, 1], specPow: 96 });
    dm('box', 'white', tsCols[tsi], 1.06, 0.55, 0, 0, 0, 0.22, 0.05, 0.42, { tint: [0.14, 0.92, 0.48, 1], emissive: 1.1 });
  }
  wgl.setBlend('alpha');
  var tsWingXs = [-1.76, -0.80, 0.80, 1.76];
  for (var tsg = 0; tsg < tsWingXs.length; tsg++) {
    var wingYaw = tsWingXs[tsg] < 0 ? 0.52 : -0.52;
    dm('box', 'white', tsWingXs[tsg], 0.62, 0.62, 0, wingYaw, 0, 0.48, 0.76, 0.04, { tint: [0.22, 0.88, 0.96, 0.38], specPow: 120 });
  }
  wgl.setBlend(null);

  // Vách tường Đoạn 1 mở rộng Cửa Vòm Cầu Thang Kính từ Z = 14.5..19.8 (Trần Y = 3.20m -> đỉnh 3.26m < 3.28m đáy sàn trên!)
  dm('box', 'lockerWall', -3.48, 1.63, 7.25, 0, 0, 0, 0.16, 3.26, 14.5, { tint: [0.54, 0.40, 0.34, 1], us: 4.5, vs: 1.5 });
  dm('box', 'lockerWall',  3.48, 1.63, 7.25, 0, 0, 0, 0.16, 3.26, 14.5, { tint: [0.54, 0.40, 0.34, 1], us: 4.5, vs: 1.5 });
  dm('box', 'lockerWall', -3.48, 1.63, 20.15,0, 0, 0, 0.16, 3.26, 0.7,  { tint: [0.54, 0.40, 0.34, 1] });
  dm('box', 'lockerWall',  3.48, 1.63, 20.15,0, 0, 0, 0.16, 3.26, 0.7,  { tint: [0.54, 0.40, 0.34, 1] });
  dm('box', 'lockerWall',  0.0,  3.20, 10.25, 0, 0, 0, 7.0, 0.12, 20.5, { tint: [0.20, 0.22, 0.28, 1], us: 2, vs: 6 });
  for (var ar1 = 2.0; ar1 <= 18.0; ar1 += 4.0) drawTunnelArchRib3D(wgl, ar1, 3.4, 3.16);

  // Quầy Nước STADIUM CRAFT BAR 3D (Trái X = -2.75, Z = 5.0..10.0): vòi rót bia đồng, chồng ly, tủ mát kính xanh
  dm('box', 'white', -2.78, 0.48, 7.5, 0, 0, 0, 1.15, 0.96, 4.6, { tint: [0.14, 0.20, 0.32, 1] });
  dm('box', 'white', -2.72, 1.00, 7.5, 0, 0, 0, 1.32, 0.08, 4.75, { tint: [0.18, 0.76, 0.96, 1], specPow: 96 });
  dm('box', 'white', -2.18, 0.96, 7.5, 0, 0, 0, 0.04, 0.04, 4.6, { tint: [0.32, 0.92, 1.0, 1], emissive: 1.2 }); // Dải LED quầy bar
  // 3 Vòi rót bia bằng đồng sáng & chồng ly nước + Tủ mát kính đứng ánh xanh phía sau
  for (var bti = 0; bti < 3; bti++) {
    var btz = 6.4 + bti * 0.45;
    dm('cyl', 'white', -2.42, 1.24, btz, 0, 0, 0, 0.06, 0.42, 0.06, { tint: [0.94, 0.76, 0.24, 1], specPow: 120 });
    dm('box', 'white', -2.32, 1.42, btz, 0, 0, -0.35, 0.18, 0.04, 0.04, { tint: [0.16, 0.18, 0.22, 1] });
  }
  dm('cup', 'white', -2.42, 1.12, 8.6, 0, 0, 0, 0.14, 0.20, 0.14, { tint: [0.96, 0.98, 1.0, 1] });
  dm('box', 'white', -3.22, 1.80, 9.2, 0, 0, 0, 0.38, 1.45, 0.95, { tint: [0.14, 0.62, 0.92, 1], emissive: 0.45 }); // Tủ mát sáng xanh
  dm('quad', 'stadiumBarSign', -3.36, 2.55, 7.5, 0, Math.PI * 0.5, 0, 4.2, 1.0, 1, { tint: [1, 1, 1, 1], emissive: 0.82 });

  // Quầy OFFICIAL VIETNAM FAN SHOP 3D (Phải X = +2.75, Z = 5.0..10.0): sào inox treo 4 áo ĐT VN + khăn cổ vũ + bóng FIFA
  dm('box', 'white',  2.78, 0.48, 7.5, 0, 0, 0, 1.15, 0.96, 4.6, { tint: [0.62, 0.10, 0.12, 1] });
  dm('box', 'white',  2.72, 1.00, 7.5, 0, 0, 0, 1.32, 0.08, 4.75, { tint: [0.98, 0.80, 0.18, 1], specPow: 80 });
  dm('cyl', 'white',  3.10, 2.02, 7.5, Math.PI * 0.5, 0, 0, 0.03, 3.8, 0.03, { tint: [0.90, 0.94, 0.98, 1], specPow: 96 }); // Sào treo áo
  for (var fji = 0; fji < 4; fji++) {
    var fjz = 6.0 + fji * 0.92;
    dm('box', 'white', 3.10, 1.66, fjz, 0, 0, 0, 0.08, 0.62, 0.44, { tint: fji % 2 === 0 ? [0.88, 0.12, 0.14, 1] : [0.98, 0.82, 0.14, 1] });
  }
  dm('sphere', 'white', 2.46, 1.22, 6.2, 0, 0, 0, 0.30, 0.30, 0.30, { tint: [0.98, 0.98, 0.98, 1], specPow: 96 }); // Quả bóng trưng bày
  dm('quad', 'fanShopSign',     3.36, 2.55, 7.5, 0, -Math.PI * 0.5, 0, 4.2, 1.0, 1, { tint: [1, 1, 1, 1], emissive: 0.82 });
  dm('quad', 'tunnelMuralVN',  -3.36, 2.1, 12.2, 0, Math.PI * 0.5, 0, 3.6, 1.85, 1, { tint: [1, 1, 1, 1], emissive: 0.48 });
  dm('quad', 'tunnelMuralVN',   3.36, 2.1, 12.2, 0, -Math.PI * 0.5,0, 3.6, 1.85, 1, { tint: [1, 1, 1, 1], emissive: 0.48 });

  // Khung Vòm Sáng 2 Cửa Lên Cầu Thang Kính Vomitory (treo cao sát dầm hành lang, không chắn camera khi leo bậc!)
  dm('box', 'white', -3.45, 3.12, 17.15, 0, 0, 0, 0.22, 0.22, 5.4, { tint: [0.98, 0.80, 0.20, 1], emissive: 0.8 });
  dm('box', 'white',  3.45, 3.12, 17.15, 0, 0, 0, 0.22, 0.22, 5.4, { tint: [0.98, 0.80, 0.20, 1], emissive: 0.8 });
  dm('quad', 'vomitorySign', -3.48, 3.52, 17.15, 0,  Math.PI * 0.5, 0, 2.8, 0.46, 1, { tint: [1, 1, 1, 1], emissive: 0.92 });
  dm('quad', 'vomitorySign',  3.48, 3.52, 17.15, 0, -Math.PI * 0.5, 0, 2.8, 0.46, 1, { tint: [1, 1, 1, 1], emissive: 0.92 });

  // C. NGÃ 3 VOMITORY & ĐOẠN 2 — ĐƯỜNG HẦM CẦU THỦ FIFA (Z ∈ [20.5, 39.25], trần <= 3.26m khớp cổng vòm Khán Đài Nam!)
  dm('box', 'lockerWall', -2.9, 1.63, 20.5, 0, 0, 0, 1.1, 3.26, 0.24, { tint: [0.18, 0.22, 0.30, 1] });
  dm('box', 'lockerWall',  2.9, 1.63, 20.5, 0, 0, 0, 1.1, 3.26, 0.24, { tint: [0.18, 0.22, 0.30, 1] });
  dm('box', 'white', -2.32, 1.60, 20.42, 0, 0, 0, 0.08, 3.16, 0.08, { tint: [0.98, 0.78, 0.18, 1], emissive: 1.1 });
  dm('box', 'white',  2.32, 1.60, 20.42, 0, 0, 0, 0.08, 3.16, 0.08, { tint: [0.98, 0.78, 0.18, 1], emissive: 1.1 });
  dm('quad', 'tunnelSign', 0.0, 2.95, 20.34, 0, Math.PI, 0, 4.4, 0.88, 1, { tint: [1, 1, 1, 1], emissive: 0.72 });
  dm('box',   'tunnelFloorTex',     0.0, -0.05, 28.75, 0, 0, 0, 4.8, 0.10, 16.5, { tint: [1, 1, 1, 1], us: 1.5, vs: 5 });
  dm('box',   'floorArrowPitchTex', 0.0,  0.008, 28.75, 0, 0, 0, 2.8, 0.012, 16.5, { tint: [1, 1, 1, 1], us: 1, vs: 5, emissive: 0.22 });
  dm('wedge', 'floorArrowPitchTex', 0.0,  0.40, 40.5,  0, 0, 0, 4.8, 0.80, 7.0,  { tint: [1, 1, 1, 1], us: 1.2, vs: 2.5 });
  // Tường dọc Đường Hầm Cầu Thủ + Khung Vòm Sáng 2 Phòng Thay Đồ + Trần dừng gọn Z = 39.25 (< 3.28m!)
  dm('box', 'lockerWall', -2.48, 1.60, 24.0, 0, 0, 0, 0.16, 3.20, 7.0,  { tint: [1, 1, 1, 1], us: 2, vs: 1 });
  dm('box', 'lockerWall',  2.48, 1.60, 24.0, 0, 0, 0, 0.16, 3.20, 7.0,  { tint: [1, 1, 1, 1], us: 2, vs: 1 });
  dm('box', 'lockerWall', -2.48, 1.60, 35.9, 0, 0, 0, 0.16, 3.20, 6.8,  { tint: [1, 1, 1, 1], us: 2, vs: 1 });
  dm('box', 'lockerWall',  2.48, 1.60, 35.9, 0, 0, 0, 0.16, 3.20, 6.8,  { tint: [1, 1, 1, 1], us: 2, vs: 1 });
  dm('box', 'lockerWall',  0.0,  3.20, 29.875,0, 0, 0, 5.0, 0.12, 18.75,{ tint: [0.22, 0.24, 0.30, 1], us: 1.5, vs: 5 });
  // Khung cổng phát sáng 2 Phòng Thay Đồ
  dm('box', 'white', -2.42, 2.98, 30.0, 0, 0, 0, 0.18, 0.18, 5.1, { tint: [0.96, 0.78, 0.18, 1], emissive: 0.85 });
  dm('box', 'white',  2.42, 2.98, 30.0, 0, 0, 0, 0.18, 0.18, 5.1, { tint: [0.38, 0.74, 1.0,  1], emissive: 0.85 });
  dm('quad', 'homeLockerPortalSign', -2.32, 2.74, 30.0, 0,  Math.PI * 0.5, 0, 4.4, 0.68, 1, { tint: [1,1,1,1], emissive: 0.85 });
  dm('quad', 'awayLockerPortalSign',  2.32, 2.74, 30.0, 0, -Math.PI * 0.5, 0, 4.4, 0.68, 1, { tint: [1,1,1,1], emissive: 0.85 });
  // Cổng Vòm Mở Ra Sân 11v11 gắn khít vách Khán Đài Nam Z = 39.25 (không nhô thanh trần ra ngoài)
  dm('box', 'white', -2.55, 1.95, 39.25, 0, 0, 0, 0.42, 3.10, 0.42, { tint: [0.16, 0.20, 0.28, 1] });
  dm('box', 'white',  2.55, 1.95, 39.25, 0, 0, 0, 0.42, 3.10, 0.42, { tint: [0.16, 0.20, 0.28, 1] });
  dm('box', 'white',  0.0,  3.22, 39.25, 0, 0, 0, 5.6, 0.30, 0.46, { tint: [0.96, 0.78, 0.18, 1], emissive: 0.45 });
  dm('quad', 'pitchMouthArchSign', 0.0, 3.16, 39.00, 0, Math.PI, 0, 4.9, 0.76, 1, { tint: [1,1,1,1], emissive: 0.88 });
  for (var ar2 = 22.5; ar2 <= 38.5; ar2 += 4.0) drawTunnelArchRib3D(wgl, ar2, 2.4, 3.16);

  // D. 2 NHÁNH PHÒNG THAY ĐỒ VIP WORLD CUP TẢ THỰC (Trần Y = 3.20m -> đỉnh 3.26m < 3.28m đáy sàn trên!)
  // D1. Nhánh Trái — Phòng Thay Đồ ĐT Việt Nam (home_locker: X ∈ [-14.5, -2.4], Z ∈ [24.0, 35.5])
  dm('box', 'lockerFloor', -8.45, -0.05, 29.75, 0, 0, 0, 12.1, 0.10, 11.5, { tint: [1, 1, 1, 1], us: 4, vs: 4 });
  dm('box', 'redCarpet',   -8.45,  0.006, 29.75, 0, 0, 0, 6.2,  0.012, 4.4, { tint: [1, 1, 1, 1], us: 2, vs: 1.5 });
  dm('box', 'lockerWall', -14.58, 1.60, 29.75, 0, 0, 0, 0.16, 3.20, 11.5, { tint: [1, 1, 1, 1], us: 4, vs: 1 });
  dm('box', 'lockerWall',  -8.45, 1.60, 23.92, 0, 0, 0, 12.1, 3.20, 0.16, { tint: [1, 1, 1, 1], us: 4, vs: 1 });
  dm('box', 'lockerWall',  -8.45, 1.60, 35.58, 0, 0, 0, 12.1, 3.20, 0.16, { tint: [1, 1, 1, 1], us: 4, vs: 1 });
  dm('box', 'lockerWall',  -8.45, 3.20, 29.75, 0, 0, 0, 12.1, 0.12, 11.5, { tint: [0.36, 0.22, 0.18, 1], us: 4, vs: 4 });
  for (var hc = 0; hc < 6; hc++) {
    drawLockerCubbyBay3D(wgl, -13.9, 25.4 + hc * 1.55, Math.PI * 0.5, [0.85, 0.14, 0.14, 1], [0.96, 0.78, 0.18, 1], hc);
  }
  for (var hcb = 0; hcb < 4; hcb++) {
    drawLockerCubbyBay3D(wgl, -11.4 + hcb * 1.65, 34.9, Math.PI, [0.85, 0.14, 0.14, 1], [0.96, 0.78, 0.18, 1], hcb + 6);
  }
  dm('cyl', 'dongSonCenter', -8.45, 3.12, 29.8, 0, 0, 0, 1.6, 0.06, 1.6, { tint: [1.0, 0.90, 0.45, 1], emissive: 0.7 });
  dm('quad', 'tacticsBoard', -7.2,  1.80, 24.06, 0, 0, 0, 4.8, 2.1, 1, { tint: [1, 1, 1, 1], emissive: 0.25 });
  dm('box', 'lockerWall', -8.4, 0.42, 29.8, 0, 0, 0, 2.2, 0.76, 1.5, { tint: [0.76, 0.46, 0.22, 1] });
  dm('box', 'fifaGrass',  -8.4, 0.82, 29.8, 0, 0, 0, 2.0, 0.04, 1.3, { tint: [1, 1, 1, 1] });
  dm('box', 'white',     -11.8, 0.36, 25.0, 0, 0, 0, 1.7, 0.72, 1.4, { tint: [0.86, 0.92, 0.98, 1] });
  dm('box', 'white',     -11.8, 0.74, 25.0, 0, 0, 0, 1.45, 0.05, 1.15,{ tint: [0.22, 0.74, 0.96, 1], emissive: 0.5 });

  // D2. Nhánh Phải — Phòng Thay Đồ Đội Khách (away_locker: X ∈ [2.4, 14.5], Z ∈ [24.0, 35.5])
  dm('box', 'lockerFloor', 8.45, -0.05, 29.75, 0, 0, 0, 12.1, 0.10, 11.5, { tint: [0.86, 0.92, 1.0, 1], us: 4, vs: 4 });
  dm('box', 'lockerWall',  14.58, 1.60, 29.75, 0, 0, 0, 0.16, 3.20, 11.5, { tint: [0.28, 0.38, 0.56, 1], us: 4, vs: 1 });
  dm('box', 'lockerWall',   8.45, 1.60, 23.92, 0, 0, 0, 12.1, 3.20, 0.16, { tint: [0.28, 0.38, 0.56, 1], us: 4, vs: 1 });
  dm('box', 'lockerWall',   8.45, 1.60, 35.58, 0, 0, 0, 12.1, 3.20, 0.16, { tint: [0.28, 0.38, 0.56, 1], us: 4, vs: 1 });
  dm('box', 'lockerWall',   8.45, 3.20, 29.75, 0, 0, 0, 12.1, 0.12, 11.5, { tint: [0.18, 0.24, 0.38, 1], us: 4, vs: 4 });
  for (var ac = 0; ac < 6; ac++) {
    drawLockerCubbyBay3D(wgl, 13.9, 25.4 + ac * 1.55, -Math.PI * 0.5, [0.16, 0.42, 0.88, 1], [0.88, 0.94, 1.0, 1], ac);
  }
  for (var acb = 0; acb < 4; acb++) {
    drawLockerCubbyBay3D(wgl, 6.4 + acb * 1.65, 34.9, Math.PI, [0.16, 0.42, 0.88, 1], [0.88, 0.94, 1.0, 1], acb + 6);
  }
  dm('cyl', 'white',          8.45, 3.12, 29.8, 0, 0, 0, 1.6, 0.06, 1.6, { tint: [0.42, 0.78, 1.0, 1], emissive: 0.7 });
  dm('quad', 'awayTacticsBoard', 7.2, 1.80, 24.06, 0, 0, 0, 4.8, 2.1, 1, { tint: [1, 1, 1, 1], emissive: 0.25 });
  dm('box', 'lockerWall', 8.4, 0.42, 29.8, 0, 0, 0, 2.2, 0.76, 1.5, { tint: [0.26, 0.36, 0.58, 1] });
  dm('box', 'fifaGrass',  8.4, 0.82, 29.8, 0, 0, 0, 2.0, 0.04, 1.3, { tint: [1, 1, 1, 1] });
  dm('box', 'white',     11.8, 0.36, 25.0, 0, 0, 0, 1.7, 0.72, 1.4, { tint: [0.86, 0.92, 0.98, 1] });
  dm('box', 'white',     11.8, 0.74, 25.0, 0, 0, 0, 1.45, 0.05, 1.15,{ tint: [0.22, 0.74, 0.96, 1], emissive: 0.5 });
  } // end !pigOnUpperStand

  // E. 2 CẦU THANG KÍNH VOMITORY 12 BẬC BỌC KÍN TƯỜNG & MÁI GIẾNG THANG (Z: 14.5 → 25.5, Y: 0 → 6.75)
  dm('box', 'tunnelFloorTex', -4.9, -0.04, 16.35, 0, 0, 0, 3.0, 0.08, 3.7, { tint: [0.86, 0.90, 0.96, 1] });
  dm('box', 'tunnelFloorTex',  4.9, -0.04, 16.35, 0, 0, 0, 3.0, 0.08, 3.7, { tint: [0.86, 0.90, 0.96, 1] });
  // Bọc kín tường giếng cầu thang Vomitory tới Y=6.8 + lợp mái che kín 0% hở trời!
  dm('box', 'lockerWall', -6.36, 3.40, 20.0, 0, 0, 0, 0.16, 6.80, 11.1, { tint: [0.34, 0.36, 0.42, 1], us: 3, vs: 2 });
  dm('box', 'lockerWall',  6.36, 3.40, 20.0, 0, 0, 0, 0.16, 6.80, 11.1, { tint: [0.34, 0.36, 0.42, 1], us: 3, vs: 2 });
  dm('box', 'lockerWall', -3.48, 5.02, 20.0, 0, 0, 0, 0.16, 3.55, 11.1, { tint: [0.34, 0.36, 0.42, 1], us: 3, vs: 1 });
  dm('box', 'lockerWall',  3.48, 5.02, 20.0, 0, 0, 0, 0.16, 3.55, 11.1, { tint: [0.34, 0.36, 0.42, 1], us: 3, vs: 1 });
  dm('box', 'lockerWall', -4.9,  3.40, 14.48,0, 0, 0, 3.0,  6.80, 0.16, { tint: [0.38, 0.36, 0.40, 1] });
  dm('box', 'lockerWall',  4.9,  3.40, 14.48,0, 0, 0, 3.0,  6.80, 0.16, { tint: [0.38, 0.36, 0.40, 1] });
  dm('box', 'lockerWall', -4.9,  6.72, 20.0, 0, 0, 0, 3.1,  0.16, 11.1, { tint: [0.22, 0.25, 0.32, 1] });
  dm('box', 'lockerWall',  4.9,  6.72, 20.0, 0, 0, 0, 3.1,  0.16, 11.1, { tint: [0.22, 0.25, 0.32, 1] });
  // Dốc Thoai Thoải Vomitory 1 Mảnh Liên Tục (Z: 18.0 -> 23.8, Y: 0 -> 3.4 — bỏ 12 bậc gồ ghề, QĐ 313!)
  dm('wedge', 'standConcrete', -5.0, 1.70, 20.9, 0, 0, 0, 2.4, 3.40, 5.8, { tint: [0.80, 0.84, 0.90, 1], us: 2, vs: 4 });
  dm('wedge', 'standConcrete',  5.0, 1.70, 20.9, 0, 0, 0, 2.4, 3.40, 5.8, { tint: [0.80, 0.84, 0.90, 1], us: 2, vs: 4 });
  // Chiếu nghỉ đỉnh dốc Vomitory (Z = 23.8..25.8, Y = 3.4 — nằm TRÊN trần Phòng Thay Đồ, 0mm đâm xuống dưới!)
  dm('box', 'standConcrete', -5.0, 3.34, 24.8, 0, 0, 0, 2.6, 0.12, 2.0, { tint: [0.82, 0.86, 0.90, 1] });
  dm('box', 'standConcrete',  5.0, 3.34, 24.8, 0, 0, 0, 2.6, 0.12, 2.0, { tint: [0.82, 0.86, 0.90, 1] });
  // Tay vịn inox đôi + Lan can kính cường lực trong suốt 2 bên cầu thang Vomitory
  var railXs = [-6.15, -3.85, 3.85, 6.15];
  for (var rxi = 0; rxi < railXs.length; rxi++) {
    dm('box', 'white', railXs[rxi], 2.52, 20.9, -0.52, 0, 0, 0.07, 0.07, 6.8, { tint: [0.92, 0.95, 0.98, 1], specPow: 96 });
  }
  wgl.setBlend('alpha');
  for (var gxi = 0; gxi < railXs.length; gxi++) {
    dm('box', 'white', railXs[gxi], 2.08, 20.9, -0.52, 0, 0, 0.03, 0.84, 6.6, { tint: [0.68, 0.90, 1.0, 0.26] });
  }
  wgl.setBlend(null);

  // F. KHÁN ĐÀI 4 MẶT LIÊN THÔNG 360° (NAM, TÂY, BẮC, ĐÔNG) + HÀNH LANG VÒNG + GHẾ BUCKET CONG + SẢNH CÚP VIP
  var waveBoost = isWave ? Math.sin(st.t * 8.0) * 0.14 : 0.0;
  // 1) Bệ tường bê tông quanh sân nâng đỡ Tầng 1 (Y = 0.8..3.34 — chừa trống miệng hầm X ∈ [-2.5, 2.5] tại Z = 39.2)
  dm('box', 'standConcrete', -14.2, 2.07, 39.25, 0, 0, 0, 23.4, 2.54, 0.36, { tint: [0.24, 0.28, 0.34, 1] });
  dm('box', 'standConcrete',  14.2, 2.07, 39.25, 0, 0, 0, 23.4, 2.54, 0.36, { tint: [0.24, 0.28, 0.34, 1] });
  dm('box', 'standConcrete',   0.0, 2.07, 88.05, 0, 0, 0, 50.8, 2.54, 0.36, { tint: [0.24, 0.28, 0.34, 1] });
  dm('box', 'standConcrete', -25.25,2.07, 63.65, 0, 0, 0, 0.36, 2.54, 49.0, { tint: [0.24, 0.28, 0.34, 1] });
  dm('box', 'standConcrete',  25.25,2.07, 63.65, 0, 0, 0, 0.36, 2.54, 49.0, { tint: [0.24, 0.28, 0.34, 1] });

  // 2) Khán Đài Nam + 2 Sàn Góc Tây Nam & Đông Nam (mở hở đủ 4 cầu thang ±16, ±5 & dựng bậc cầu thang lên khớp cao độ hàng ghế!)
  dm('box', 'standConcrete', 0.0, 3.34, 32.35, 0, 0, 0, 71.2, 0.12, 13.7, { tint: [0.80, 0.84, 0.88, 1], us: 16, vs: 4 });
  var southTiers = [
    { z: 35.0, yTop: 3.92, h: 0.52, tint: [0.76, 0.80, 0.84, 1] },
    { z: 32.8, yTop: 4.44, h: 1.04, tint: [0.70, 0.74, 0.80, 1] },
    { z: 30.6, yTop: 4.96, h: 1.56, tint: [0.64, 0.68, 0.74, 1] }
  ];
  var southSegs = [[-21.2, -17.0], [-15.0, -6.0], [-4.0, 4.0], [6.0, 15.0], [17.0, 21.2]];
  var southAisleXs = [-16.0, -5.0, 5.0, 16.0];
  for (var sti = 0; sti < southTiers.length; sti++) {
    var stT = southTiers[sti];
    var yc = 3.40 + stT.h * 0.5;
    for (var ssi2 = 0; ssi2 < southSegs.length; ssi2++) {
      var sg2Mid = (southSegs[ssi2][0] + southSegs[ssi2][1]) * 0.5;
      var sg2Len = southSegs[ssi2][1] - southSegs[ssi2][0];
      dm('box', 'standConcrete', sg2Mid, yc, stT.z, 0, 0, 0, sg2Len, stT.h, 2.0, { tint: stT.tint });
    }
    for (var sax = 0; sax < southAisleXs.length; sax++) {
      dm('box', 'standConcrete', southAisleXs[sax], yc, stT.z, 0, 0, 0, 2.0, stT.h, 2.0, { tint: [0.70, 0.75, 0.82, 1] });
      dm('box', 'white', southAisleXs[sax], stT.yTop + 0.02, stT.z + 0.88, 0, 0, 0, 1.9, 0.04, 0.14, { tint: [0.98, 0.82, 0.18, 1], emissive: 0.5 });
    }
  }
  for (var sax2 = 0; sax2 < southAisleXs.length; sax2++) {
    // Dốc thoai thoải nối liền hành lang Y=3.4 lên hàng ghế cao Khán Đài Nam (Z = 28.2..29.6 — QĐ 313!)
    dm('wedge', 'standConcrete', southAisleXs[sax2], 4.18, 28.9, 0, 0, 0, 2.0, 1.56, 1.4, { tint: [0.72, 0.77, 0.84, 1] });
    dm('box', 'redCarpet', southAisleXs[sax2], 3.41, 28.05, 0, 0, 0, 1.8, 0.02, 0.4, { tint: [1, 1, 1, 1] });
  }
  // Thanh ray gắn hàng ghế trên cả 4 Khán Đài (Nam, Tây, Đông, Bắc)
  var southRowDefs = [
    { z: 37.2, y: 3.40 }, { z: 35.0, y: 3.92 }, { z: 32.8, y: 4.44 }, { z: 30.6, y: 4.96 }
  ];
  for (var ri2 = 0; ri2 < southRowDefs.length; ri2++) {
    dm('box', 'white', 0.0, southRowDefs[ri2].y + 0.06, southRowDefs[ri2].z - 0.02, 0, 0, 0, 42.0, 0.06, 0.10, { tint: [0.18, 0.22, 0.28, 1] });
  }

  // 3) Khán Đài Tây (X ∈ [-35.6, -25.2]) & Khán Đài Đông (X ∈ [25.2, 35.6]) + Hành Lang Vòng 360° (Z ∈ [39.2, 98.8])
  dm('box', 'standConcrete', -30.4, 3.34, 69.0, 0, 0, 0, 10.4, 0.12, 59.6, { tint: [0.78, 0.82, 0.86, 1], us: 3, vs: 14 });
  dm('box', 'standConcrete',  30.4, 3.34, 69.0, 0, 0, 0, 10.4, 0.12, 59.6, { tint: [0.78, 0.82, 0.86, 1], us: 3, vs: 14 });
  // Dải LED dẫn đường trên Hành Lang Vòng 360° (Tây, Đông, Bắc)
  dm('box', 'white', -33.6, 3.41, 63.0, 0, 0, 0, 0.24, 0.015, 68.0, { tint: [0.98, 0.82, 0.22, 1], emissive: 0.45 });
  dm('box', 'white',  33.6, 3.41, 63.0, 0, 0, 0, 0.24, 0.015, 68.0, { tint: [0.98, 0.82, 0.22, 1], emissive: 0.45 });
  dm('box', 'white',   0.0, 3.41, 96.8, 0, 0, 0, 67.2, 0.015, 0.24, { tint: [0.98, 0.82, 0.22, 1], emissive: 0.45 });

  var sideTiers = [
    { off: 28.0, h: 0.52, yTop: 3.92, tint: [0.76, 0.80, 0.84, 1] },
    { off: 29.6, h: 1.04, yTop: 4.44, tint: [0.70, 0.74, 0.80, 1] },
    { off: 31.2, h: 1.56, yTop: 4.96, tint: [0.64, 0.68, 0.74, 1] }
  ];
  var sideSegs = [[41.0, 50.8], [53.2, 65.8], [68.2, 80.8], [83.2, 87.5]];
  var sideVoms = [52.0, 67.0, 82.0];
  for (var wti = 0; wti < sideTiers.length; wti++) {
    var wt = sideTiers[wti];
    var wyc = 3.40 + wt.h * 0.5;
    for (var sgi = 0; sgi < sideSegs.length; sgi++) {
      var sgMid = (sideSegs[sgi][0] + sideSegs[sgi][1]) * 0.5;
      var sgLen = sideSegs[sgi][1] - sideSegs[sgi][0];
      dm('box', 'standConcrete', -wt.off, wyc, sgMid, 0, 0, 0, 1.5, wt.h, sgLen, { tint: wt.tint });
      dm('box', 'standConcrete',  wt.off, wyc, sgMid, 0, 0, 0, 1.5, wt.h, sgLen, { tint: wt.tint });
    }
    for (var svi = 0; svi < sideVoms.length; svi++) {
      dm('box', 'standConcrete', -wt.off, wyc, sideVoms[svi], 0, 0, 0, 1.5, wt.h, 2.2, { tint: [0.70, 0.75, 0.82, 1] });
      dm('box', 'standConcrete',  wt.off, wyc, sideVoms[svi], 0, 0, 0, 1.5, wt.h, 2.2, { tint: [0.70, 0.75, 0.82, 1] });
      dm('box', 'white', -wt.off + 0.68, wt.yTop + 0.02, sideVoms[svi], 0, 0, 0, 0.14, 0.04, 2.1, { tint: [0.98, 0.82, 0.18, 1], emissive: 0.5 });
      dm('box', 'white',  wt.off - 0.68, wt.yTop + 0.02, sideVoms[svi], 0, 0, 0, 0.14, 0.04, 2.1, { tint: [0.98, 0.82, 0.18, 1], emissive: 0.5 });
    }
  }
  for (var svi2 = 0; svi2 < sideVoms.length; svi2++) {
    // Dốc thoai thoải lên Khán Đài Tây/Đông (thay cục tam cấp 0.78m dựng đứng — QĐ 313!)
    dm('wedge', 'standConcrete', -32.45, 4.18, sideVoms[svi2], 0,  Math.PI * 0.5, 0, 2.2, 1.56, 1.3, { tint: [0.72, 0.77, 0.84, 1] });
    dm('wedge', 'standConcrete',  32.45, 4.18, sideVoms[svi2], 0, -Math.PI * 0.5, 0, 2.2, 1.56, 1.3, { tint: [0.72, 0.77, 0.84, 1] });
  }
  var sideRowXs = [{ off: 26.4, y: 3.40 }, { off: 28.0, y: 3.92 }, { off: 29.6, y: 4.44 }, { off: 31.2, y: 4.96 }];
  for (var sri = 0; sri < sideRowXs.length; sri++) {
    var srInfo = sideRowXs[sri];
    dm('box', 'white', -srInfo.off, srInfo.y + 0.06, 64.5, 0, 0, 0, 0.10, 0.06, 46.0, { tint: [0.18, 0.22, 0.28, 1] });
    dm('box', 'white',  srInfo.off, srInfo.y + 0.06, 64.5, 0, 0, 0, 0.10, 0.06, 46.0, { tint: [0.18, 0.22, 0.28, 1] });
  }

  // 4) Khán Đài Bắc (X ∈ [-25.2, 25.2], Z ∈ [88.0, 98.8], Y = 3.4..4.96) + 3 Cổng Vomitory Bắc
  dm('box', 'standConcrete', 0.0, 3.34, 93.4, 0, 0, 0, 50.4, 0.12, 10.8, { tint: [0.78, 0.82, 0.86, 1], us: 12, vs: 3 });
  var northTiers = [
    { z: 90.8, h: 0.52, yTop: 3.92, tint: [0.76, 0.80, 0.84, 1] },
    { z: 92.4, h: 1.04, yTop: 4.44, tint: [0.70, 0.74, 0.80, 1] },
    { z: 94.0, h: 1.56, yTop: 4.96, tint: [0.64, 0.68, 0.74, 1] }
  ];
  var northSegs = [[-24.2, -17.2], [-14.8, -1.2], [1.2, 14.8], [17.2, 24.2]];
  for (var nti = 0; nti < northTiers.length; nti++) {
    var nt = northTiers[nti];
    var nyc = 3.40 + nt.h * 0.5;
    for (var nsi = 0; nsi < northSegs.length; nsi++) {
      var nMid = (northSegs[nsi][0] + northSegs[nsi][1]) * 0.5;
      var nLen = northSegs[nsi][1] - northSegs[nsi][0];
      dm('box', 'standConcrete', nMid, nyc, nt.z, 0, 0, 0, nLen, nt.h, 1.5, { tint: nt.tint });
    }
    for (var nvi2 = -16; nvi2 <= 16; nvi2 += 16) {
      dm('box', 'standConcrete', nvi2, nyc, nt.z, 0, 0, 0, 2.2, nt.h, 1.5, { tint: [0.70, 0.75, 0.82, 1] });
      dm('box', 'white', nvi2, nt.yTop + 0.02, nt.z - 0.68, 0, 0, 0, 2.1, 0.04, 0.14, { tint: [0.98, 0.82, 0.18, 1], emissive: 0.5 });
    }
  }
  for (var nvi3 = -16; nvi3 <= 16; nvi3 += 16) {
    // Dốc thoai thoải lên Khán Đài Bắc (thay cục tam cấp 0.78m dựng đứng — QĐ 313!)
    dm('wedge', 'standConcrete', nvi3, 4.18, 95.35, 0, Math.PI, 0, 2.2, 1.56, 1.3, { tint: [0.72, 0.77, 0.84, 1] });
  }
  var northRowZs = [{ z: 89.2, y: 3.40 }, { z: 90.8, y: 3.92 }, { z: 92.4, y: 4.44 }, { z: 94.0, y: 4.96 }];
  for (var nri = 0; nri < northRowZs.length; nri++) {
    var nrInfo = northRowZs[nri];
    dm('box', 'white', 0.0, nrInfo.y + 0.06, nrInfo.z + 0.02, 0, 0, 0, 48.0, 0.06, 0.10, { tint: [0.18, 0.22, 0.28, 1] });
  }

  // Vẽ toàn bộ 520+ Ghế Bucket 3D cong trên 4 mặt Khán Đài từ nguồn sự thật duy nhất (behind-camera culling + <= 16m trên khán đài giữ 60fps!)
  var standSeatsRender = st.standSeats || buildStadiumStandSeatsData().allSeats;
  var maxSeatDistSq = pigOnUpperStand ? 256.0 : 576.0;
  if (!pigDeepInTunnel) {
    for (var ssi = 0; ssi < standSeatsRender.length; ssi++) {
      var sObj = standSeatsRender[ssi];
      var sdx = sObj.x - cam.pos.x, sdz = sObj.z - cam.pos.z;
      if (sdx * cam.F.x + sdz * cam.F.z < -1.8) continue;
      if (sdx * sdx + sdz * sdz > 576.0 || sdx * sdx + sdz * sdz > maxSeatDistSq) continue;
      drawFifaSeatUnitWebgl(wgl, sObj.x, sObj.y, sObj.z, sObj.seatCol, sObj.isVip, sObj.rotY);
    }
  }

  // 5) Lan can kính bảo vệ 4 mặt Khán Đài nhìn thẳng xuống sân 11v11
  dm('box', 'white',   0.0, 4.42, 39.15, 0, 0, 0, 50.6, 0.08, 0.08, { tint: [0.96, 0.78, 0.28, 1] });
  dm('box', 'white',   0.0, 4.42, 88.05, 0, 0, 0, 50.6, 0.08, 0.08, { tint: [0.96, 0.78, 0.28, 1] });
  dm('box', 'white', -25.2, 4.42, 63.6,  0, 0, 0, 0.08, 0.08, 49.0, { tint: [0.96, 0.78, 0.28, 1] });
  dm('box', 'white',  25.2, 4.42, 63.6,  0, 0, 0, 0.08, 0.08, 49.0, { tint: [0.96, 0.78, 0.28, 1] });
  wgl.setBlend('alpha');
  dm('quad', 'white',   0.0, 3.92, 39.15, 0, 0, 0, 50.6, 1.0, 1, { tint: [0.74, 0.92, 1.0, 0.22] });
  dm('quad', 'white',   0.0, 3.92, 88.05, 0, 0, 0, 50.6, 1.0, 1, { tint: [0.74, 0.92, 1.0, 0.22] });
  dm('quad', 'white', -25.2, 3.92, 63.6,  0, Math.PI * 0.5, 0, 49.0, 1.0, 1, { tint: [0.74, 0.92, 1.0, 0.22] });
  dm('quad', 'white',  25.2, 3.92, 63.6,  0, Math.PI * 0.5, 0, 49.0, 1.0, 1, { tint: [0.74, 0.92, 1.0, 0.22] });
  wgl.setBlend(null);

  // Sảnh Cúp Vàng VIP Kín Trần Y = 6.72m nối sau Khán Đài Nam (X ∈ [7.0, 16.5], Z ∈ [13.5, 25.5], cửa vòm ở Z = 25.5 X ∈ [8.4, 14.0])
  dm('box', 'vipMarble', 11.75, 3.34, 19.50, 0, 0, 0, 9.6, 0.12, 12.1, { tint: [1, 1, 1, 1], us: 4, vs: 4 });
  dm('box', 'redCarpet', 11.2,  3.406, 20.0, 0, 0, 0, 3.4, 0.012, 10.6, { tint: [1, 1, 1, 1], us: 1, vs: 4 });
  dm('box', 'lockerWall', 11.75, 5.1, 13.5, 0, 0, 0, 9.6, 3.4, 0.16, { tint: [1, 1, 1, 1], us: 3, vs: 1 });
  dm('box', 'lockerWall', 16.5,  5.1, 19.50,0, 0, 0, 0.16, 3.4, 12.1, { tint: [1, 1, 1, 1], us: 4, vs: 1 });
  dm('box', 'lockerWall', 7.0,   5.1, 19.50,0, 0, 0, 0.16, 3.4, 12.1, { tint: [1, 1, 1, 1], us: 4, vs: 1 });
  // Trần Sảnh Cúp Vàng VIP kín 100% + Phù điêu Trống Đồng trần phát sáng
  dm('box', 'lockerWall', 11.75, 6.72, 19.50,0, 0, 0, 9.8, 0.16, 12.2, { tint: [0.38, 0.22, 0.18, 1], us: 3, vs: 4 });
  dm('cyl', 'dongSonCenter', 11.75, 6.60, 19.50, 0, 0, 0, 1.8, 0.06, 1.8, { tint: [1.0, 0.90, 0.45, 1], emissive: 0.72 });
  dm('quad', 'hallOfChampions',  11.75, 5.15, 13.62, 0, 0, 0, 6.2, 2.4, 1, { tint: [1, 1, 1, 1] });
  dm('quad', 'vipPressBackdrop', 16.38, 5.15, 20.2,  0, -Math.PI * 0.5, 0, 6.4, 2.5, 1, { tint: [1, 1, 1, 1] });
  drawStadiumTrophyAndDrumWebgl(wgl, 11.2, 3.4, 18.6, st.t);

  // G. SÂN CỎ 11v11 TRỐNG ĐỒNG (X ∈ [-22, 22], Z ∈ [52, 82], Y = 0.8) + CABIN KÍNH RECARO CONG + RÀO LED 4 MẶT + 4 CỜ GÓC
  dm('box', 'pisteTrack', 0.0, 0.72, 66.0, 0, 0, 0, 56.0, 0.14, 44.0, { tint: [1, 1, 1, 1], us: 10, vs: 8 });
  dm('box', 'fifaGrass',  0.0, 0.804, 67.0, 0, 0, 0, 44.0, 0.016, 30.0, { tint: [1, 1, 1, 1], us: 11, vs: 7 });
  dm('box', 'white',  0.0,   0.818, 52.0, 0, 0, 0, 44.0, 0.01, 0.14, { tint: [1, 1, 1, 1], emissive: 0.25 });
  dm('box', 'white',  0.0,   0.818, 82.0, 0, 0, 0, 44.0, 0.01, 0.14, { tint: [1, 1, 1, 1], emissive: 0.25 });
  dm('box', 'white', -22.0,  0.818, 67.0, 0, 0, 0, 0.14, 0.01, 30.0, { tint: [1, 1, 1, 1], emissive: 0.25 });
  dm('box', 'white',  22.0,  0.818, 67.0, 0, 0, 0, 0.14, 0.01, 30.0, { tint: [1, 1, 1, 1], emissive: 0.25 });
  dm('box', 'white',  0.0,   0.818, 67.0, 0, 0, 0, 0.12, 0.01, 30.0, { tint: [1, 1, 1, 1], emissive: 0.25 });
  dm('box', 'white', -18.5,  0.818, 60.0, 0, 0, 0, 7.0, 0.01, 0.12, { tint: [1, 1, 1, 1] });
  dm('box', 'white', -18.5,  0.818, 74.0, 0, 0, 0, 7.0, 0.01, 0.12, { tint: [1, 1, 1, 1] });
  dm('box', 'white', -15.0,  0.818, 67.0, 0, 0, 0, 0.12, 0.01, 14.1, { tint: [1, 1, 1, 1] });
  dm('box', 'white',  18.5,  0.818, 60.0, 0, 0, 0, 7.0, 0.01, 0.12, { tint: [1, 1, 1, 1] });
  dm('box', 'white',  18.5,  0.818, 74.0, 0, 0, 0, 7.0, 0.01, 0.12, { tint: [1, 1, 1, 1] });
  dm('box', 'white',  15.0,  0.818, 67.0, 0, 0, 0, 0.12, 0.01, 14.1, { tint: [1, 1, 1, 1] });
  wgl.setBlend('alpha');
  dm('quad', 'dongSonCenter', 0.0, 0.824, 67.0, -Math.PI * 0.5, 0, 0, 7.2, 7.2, 1, { tint: [1, 0.96, 0.65, 0.84], emissive: 0.42 });
  wgl.setBlend(null);

  var cCorners = [[-22.0, 52.0], [22.0, 52.0], [-22.0, 82.0], [22.0, 82.0]];
  for (var cci = 0; cci < cCorners.length; cci++) {
    dm('cyl', 'white', cCorners[cci][0], 1.4, cCorners[cci][1], 0, 0, 0, 0.05, 1.2, 0.05, { tint: [0.98, 0.98, 0.98, 1] });
    dm('box', 'white', cCorners[cci][0] + 0.18, 1.9, cCorners[cci][1], 0, 0, 0, 0.36, 0.22, 0.04, { tint: [0.92, 0.14, 0.14, 1] });
  }
  drawStadiumGoalWebgl(wgl, -22.0, -1);
  drawStadiumGoalWebgl(wgl,  22.0,  1);
  drawTechnicalDugoutWebgl(wgl, -7.6, 47.0, [0.86, 0.16, 0.16, 1]);
  drawTechnicalDugoutWebgl(wgl,  7.6, 47.0, [0.16, 0.42, 0.86, 1]);

  dm('box', 'ledPitchBoard',   0.0,  1.25, 49.8, 0, 0, 0, 42.0, 0.9, 0.24, { tint: [1, 1, 1, 1], us: 2.0, vs: 1, emissive: 0.62 });
  dm('box', 'ledPitchBoard',   0.0,  1.25, 84.2, 0, 0, 0, 46.0, 0.9, 0.24, { tint: [1, 1, 1, 1], us: 2.0, vs: 1, emissive: 0.62 });
  dm('box', 'ledPitchBoard', -24.2,  1.25, 67.0, 0, 0, 0, 0.24, 0.9, 36.0, { tint: [1, 1, 1, 1], us: 1.5, vs: 1, emissive: 0.62 });
  dm('box', 'ledPitchBoard',  24.2,  1.25, 67.0, 0, 0, 0, 0.24, 0.9, 36.0, { tint: [1, 1, 1, 1], us: 1.5, vs: 1, emissive: 0.62 });

  // H. TẦNG 2 KHÁN ĐÀI 4 MẶT + 4 KHỐI GÓC BO VÁT 45° KHÉP KÍN 360° + DẢI LED RIBBON + MÁI VÒM TRỐNG ĐỒNG + MÁY BAY
  dm('box', 'ribbonLedTex',                   0.0, 6.0,             99.0, 0, 0, 0, 70.0, 0.88, 0.34, { tint: [1, 1, 1, 1], us: 3.0, vs: 1, emissive: 0.85 });
  dm('steppedStandBank', 'grandstandRedGold', 0.0, 6.4 - waveBoost, 99.6, 0, 0, 0, 72.0, 4.8, 5.6, { tint: [1, 1, 1, 1], us: 9, vs: 1.5 });

  // Khán Đài Nam Tầng 2 (tọa lạc trên mái Hành Lang Nam & Sảnh VIP Y = 6.82m, hướng +Z nhìn xuống sân!)
  dm('box', 'ribbonLedTex',                   0.0, 6.45,            25.6, 0, 0, 0, 70.0, 0.72, 0.34, { tint: [1, 1, 1, 1], us: 3.0, vs: 1, emissive: 0.85 });
  dm('steppedStandBank', 'grandstandRedGold', 0.0, 6.82 - waveBoost,25.5, 0, Math.PI, 0, 70.0, 4.6, 5.4, { tint: [1, 1, 1, 1], us: 9, vs: 1.5 });
  dm('quad', 'bannerVnChamp',                 0.0, 11.9,            20.35,0, 0, 0, 26.0, 2.4, 1, { tint: [1, 1, 1, 1], emissive: 0.65 });

  dm('box', 'ribbonLedTex',                   -35.7, 6.0,             64.0, 0, 0, 0, 0.34, 0.88, 72.0, { tint: [1, 1, 1, 1], us: 3.0, vs: 1, emissive: 0.85 });
  dm('steppedStandBank', 'grandstandRedGold', -36.3, 6.4 + waveBoost, 64.0, 0, -Math.PI * 0.5, 0, 72.0, 4.8, 5.4, { tint: [1, 1, 1, 1], us: 9, vs: 1.5 });

  dm('box', 'ribbonLedTex',                    35.7, 6.0,             64.0, 0, 0, 0, 0.34, 0.88, 72.0, { tint: [1, 1, 1, 1], us: 3.0, vs: 1, emissive: 0.85 });
  dm('steppedStandBank', 'grandstandRedGold',  36.3, 6.4 - waveBoost, 64.0, 0,  Math.PI * 0.5, 0, 72.0, 4.8, 5.4, { tint: [1, 1, 1, 1], us: 9, vs: 1.5 });

  // 4 Khối Khán Đài Góc Bo Vát ±45° Khép Kín Tầng 1 + Tầng 2 + Tường Bao Góc + Mái Vòm (SW, SE, NW, NE — 0% hở góc!)
  var bowlCorners = [
    { t1x: -25.6, t1z: 36.2, cx: -31.8, cz: 30.2, ry: -Math.PI * 0.75, wx: -34.2, wz: 28.0, roofX: -32.8, roofZ: 29.2, tilt: -0.14 },
    { t1x:  25.6, t1z: 36.2, cx:  31.8, cz: 30.2, ry:  Math.PI * 0.75, wx:  34.2, wz: 28.0, roofX:  32.8, roofZ: 29.2, tilt: -0.14 },
    { t1x: -25.6, t1z: 90.6, cx: -31.8, cz: 93.8, ry: -Math.PI * 0.25, wx: -34.2, wz: 96.0, roofX: -32.8, roofZ: 94.8, tilt:  0.14 },
    { t1x:  25.6, t1z: 90.6, cx:  31.8, cz: 93.8, ry:  Math.PI * 0.25, wx:  34.2, wz: 96.0, roofX:  32.8, roofZ: 94.8, tilt:  0.14 }
  ];
  for (var bci = 0; bci < bowlCorners.length; bci++) {
    var bc = bowlCorners[bci];
    dm('steppedStandBank', 'grandstandRedGold', bc.t1x, 3.40,           bc.t1z, 0, bc.ry, 0, 9.2,  1.60, 4.2, { tint: [1, 1, 1, 1], us: 2, vs: 1 });
    dm('steppedStandBank', 'grandstandRedGold', bc.cx, 6.4 - waveBoost, bc.cz,  0, bc.ry, 0, 18.0, 4.8,  5.4, { tint: [1, 1, 1, 1], us: 3, vs: 1.5 });
    dm('box', 'ribbonLedTex',                   bc.cx, 6.0, bc.cz, 0, bc.ry, 0, 18.0, 0.88, 0.34, { tint: [1, 1, 1, 1], us: 1.0, vs: 1, emissive: 0.85 });
    dm('box', 'lockerWall',                     bc.wx, 8.6, bc.wz, 0, bc.ry, 0, 22.0, 10.6, 0.32, { tint: [0.16, 0.20, 0.28, 1], us: 4, vs: 2 });
    dm('box', 'roofTrongDong',                  bc.roofX, 13.4, bc.roofZ, bc.tilt, bc.ry, 0, 22.0, 0.42, 10.6, { tint: [1, 1, 1, 1], us: 4, vs: 1, emissive: 0.18 });
  }

  // Tường bao kín phía sau Hành Lang Vòng 360° — Tây, Đông, Bắc & Nam (đóng trọn Y = 3.4..13.8, mở đúng 2 cửa Vomitory & 1 cửa Sảnh VIP!)
  dm('box', 'lockerWall', -35.6, 8.6, 62.0, 0, 0, 0, 0.28, 10.6, 73.2, { tint: [0.18, 0.22, 0.28, 1], us: 16, vs: 2 });
  dm('box', 'lockerWall',  35.6, 8.6, 62.0, 0, 0, 0, 0.28, 10.6, 73.2, { tint: [0.18, 0.22, 0.28, 1], us: 16, vs: 2 });
  dm('box', 'lockerWall',   0.0, 8.6, 98.8, 0, 0, 0, 71.4, 10.6, 0.28, { tint: [0.18, 0.22, 0.28, 1], us: 16, vs: 2 });
  // Tường bao Nam Tầng 1 (Z = 25.45) chừa đúng 3 cửa vòm + Tường bao Nam Tầng 2 (Z = 20.1, Y = 6.7..13.8)
  dm('box', 'lockerWall', -20.8, 5.1, 25.45, 0, 0, 0, 29.2, 3.4, 0.24, { tint: [0.18, 0.22, 0.28, 1], us: 6, vs: 1 });
  dm('box', 'lockerWall',   0.0, 5.1, 25.45, 0, 0, 0,  7.6, 3.4, 0.24, { tint: [0.18, 0.22, 0.28, 1], us: 2, vs: 1 });
  dm('box', 'lockerWall',   7.3, 5.1, 25.45, 0, 0, 0,  2.2, 3.4, 0.24, { tint: [0.18, 0.22, 0.28, 1], us: 1, vs: 1 });
  dm('box', 'lockerWall',  24.8, 5.1, 25.45, 0, 0, 0, 21.6, 3.4, 0.24, { tint: [0.18, 0.22, 0.28, 1], us: 5, vs: 1 });
  dm('box', 'white',       11.2, 6.45,25.45, 0, 0, 0,  5.8, 0.65,0.28, { tint: [0.96, 0.78, 0.18, 1], emissive: 0.45 });
  dm('box', 'lockerWall',   0.0, 10.3,20.1,  0, 0, 0, 71.4, 7.2, 0.28, { tint: [0.18, 0.22, 0.28, 1], us: 16, vs: 2 });
  dm('box', 'standConcrete',0.0, 6.72,22.8,  0, 0, 0, 71.2, 0.16, 5.4, { tint: [0.22, 0.25, 0.32, 1] });

  // Mái vòm Trống Đồng Đông Sơn + Giàn kèo thép không gian 4 cánh phủ trên Tầng 2
  dm('box', 'roofTrongDong',   0.0, 13.6, 100.8,  0.14, 0, 0, 76.0, 0.42, 9.6, { tint: [1, 1, 1, 1], us: 12, vs: 1, emissive: 0.18 });
  dm('box', 'roofTrongDong', -37.2, 13.6,  64.0,  0, 0,  0.14, 9.6, 0.42, 74.0,{ tint: [1, 1, 1, 1], us: 10, vs: 1, emissive: 0.18 });
  dm('box', 'roofTrongDong',  37.2, 13.6,  64.0,  0, 0, -0.14, 9.6, 0.42, 74.0,{ tint: [1, 1, 1, 1], us: 10, vs: 1, emissive: 0.18 });
  dm('box', 'roofTrongDong',   0.0, 13.6,  24.2, -0.14, 0, 0, 76.0, 0.42, 9.6, { tint: [1, 1, 1, 1], us: 12, vs: 1, emissive: 0.18 });
  for (var trk = -24; trk <= 24; trk += 12) {
    dm('box', 'white', trk, 13.1, 96.8, 0.14, 0, 0, 0.28, 0.32, 8.4, { tint: [0.78, 0.84, 0.90, 1] });
  }

  var sbTex = ensureStadiumScoreboardTex(wgl, st.vnScore, isGoalFlash);
  dm('quad', sbTex,           0.0,   11.6, 98.2, 0, Math.PI, 0, 19.5, 4.8, 1, { tint: [1, 1, 1, 1], emissive: 1.0 });
  dm('quad', 'bannerVnChamp', -35.0, 10.6, 64.0, 0, Math.PI * 0.5, 0, 26.0, 2.6, 1, { tint: [1, 1, 1, 1], emissive: 0.65 });
  dm('quad', 'bannerVnChamp',  35.0, 10.6, 64.0, 0, -Math.PI * 0.5, 0, 26.0, 2.6, 1, { tint: [1, 1, 1, 1], emissive: 0.65 });

  drawFloodlightTowerWebgl(wgl, -36.0, 39.5,  Math.PI * 0.25);
  drawFloodlightTowerWebgl(wgl,  36.0, 39.5, -Math.PI * 0.25);
  drawFloodlightTowerWebgl(wgl, -36.0, 96.5,  Math.PI * 0.75);
  drawFloodlightTowerWebgl(wgl,  36.0, 96.5, -Math.PI * 0.75);

  // 4 Luồng Tia Sáng Đèn Pha Bán Trong Suốt Chiếu Xuống Sân Cỏ 11v11 + Máy Bay Bay Ngang Trời Đêm
  if (isOutdoor) {
    wgl.setBlend('add');
    var beams = [[-19.5, 51.5, 0.42, -0.42], [19.5, 51.5, 0.42, 0.42], [-19.5, 79.5, -0.42, -0.42], [19.5, 79.5, -0.42, 0.42]];
    for (var bbi = 0; bbi < beams.length; bbi++) {
      dm('cone', 'white', beams[bbi][0], 11.8, beams[bbi][1], beams[bbi][2], 0, beams[bbi][3], 9.5, 16.0, 9.5, {
        tint: [1.0, 0.96, 0.78, 0.06], emissive: 1.2
      });
    }
    wgl.setBlend(null);
    drawStadiumAirplaneWebgl(wgl, st);
  }

  // Quả bóng FIFA 3D trên sân cỏ
  wgl.setBlend('alpha');
  dm('cyl', 'white', st.ball.x, 0.82, st.ball.z, 0, 0, 0, 0.36, 0.01, 0.36, { tint: [0.05, 0.08, 0.05, 0.35], emissive: 1.0 });
  wgl.setBlend(null);
  dm('sphere', 'white', st.ball.x, st.ball.y + 0.14, st.ball.z, 0, st.t * 3, 0, 0.34, 0.34, 0.34, { tint: [0.99, 0.99, 0.99, 1], specPow: 96 });

  // I. TOÀN BỘ 22 CẦU THỦ + 3 TRỌNG TÀI + 2 HLV + 8 DỰ BỊ + AN NINH + 185+ CĐV NGỒI 4 KHÁN ĐÀI & CHÚ HEO
  if (typeof drawHumanBillboardWebgl === 'function') {
    for (var hi = 0; hi < st.npcs.length; hi++) {
      var h = st.npcs[hi];
      if (pigDeepInTunnel && (h.role === 'vn_fan' || h.y >= 0.7)) continue;
      if (pigOnUpperStand && h.y < 0.7) continue;
      var hdx = h.x - cam.pos.x, hdz = h.z - cam.pos.z;
      if (hdx * cam.F.x + hdz * cam.F.z < -2.0) continue;
      var distSq = hdx * hdx + hdz * hdz;
      var maxDistSq = h.role === 'vn_fan' ? 676.0 : 4624.0;
      if (distSq > maxDistSq) continue;
      h.skipShadow = distSq > 196.0;
      drawHumanBillboardWebgl(wgl, cam, h, st.t);
    }
  }
  if (typeof drawPigBillboardWebgl === 'function') {
    drawPigBillboardWebgl(wgl, cam, st.pig, st.t, false);
  }
  if (typeof drawPhysicsDebugOverlay === 'function') {
    drawPhysicsDebugOverlay(wgl, st.pig, getStadiumPhysicsData(st).boxes);
  }

  // J. VÒNG SÓNG CHẠM SÀN & PHÁO GIẤY CỔ VŨ
  wgl.setBlend('add');
  for (var ri = 0; ri < st.ripples.length; ri++) {
    var rp = st.ripples[ri];
    var rAlpha = Math.max(0, 1 - rp.t / 0.75) * 0.75;
    dm('torus', 'white', rp.x, (rp.y || 0) + 0.03, rp.z, Math.PI * 0.5, 0, 0, 0.35 + rp.t * 0.9, 0.35 + rp.t * 0.9, 0.2, { tint: [0.98, 0.84, 0.28, rAlpha], emissive: 1.2 });
  }
  if (isGoalFlash || (st.confettiUntil && st.t < st.confettiUntil)) {
    for (var ci = 0; ci < 26; ci++) {
      var cAng = ci * 0.52 + st.t * 2.2;
      var cRad = 1.4 + (ci % 5) * 0.55;
      var cy = (p.y || 0) + 0.6 + ((ci * 0.37 + st.t * 1.4) % 2.8);
      dm('box', 'white', p.x + Math.cos(cAng) * cRad, cy, p.z + Math.sin(cAng) * cRad, st.t * 3, st.t * 2, 0, 0.14, 0.14, 0.04, {
        tint: ci % 2 === 0 ? [1.0, 0.88, 0.18, 0.92] : [0.92, 0.16, 0.16, 0.92],
        emissive: 1.3
      });
    }
  }
  wgl.setBlend(null);
}

/* ==================== 5. FALLBACK CANVAS2D CHO HEADLESS SMOKE TEST (TEST 183) ==================== */
function drawFootballSprite3D(ctx, cam, wx, wy, wz) {
  var pr = projectPoint3D(cam, wx, wy, wz);
  if (!pr || pr.cz > 34 || pr.cz < 0.35) return;
  var r = Math.max(3, Math.min(14, pr.scale * 0.18));
  var px = Math.round(pr.sx), py = Math.round(pr.sy);
  ctx.save();
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath(); ctx.arc(px, py, r * 0.36, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawGoldenTrophySprite3D(ctx, cam, wx, wy, wz, t) {
  var pr = projectPoint3D(cam, wx, wy, wz);
  if (!pr || pr.cz > 28 || pr.cz < 0.4) return;
  var u = Math.max(0.55, Math.min(3.4, pr.scale / 36));
  var px = Math.round(pr.sx), py = Math.round(pr.sy);
  ctx.save();
  ctx.globalAlpha = 0.26 + Math.sin(t * 4) * 0.08;
  ctx.fillStyle = '#FDE047';
  ctx.beginPath(); ctx.arc(px, py - 12 * u, 16 * u, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#16A34A';
  ctx.fillRect(px - 5.2 * u, py - 5 * u, 10.4 * u, 2 * u);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(px - 3.5 * u, py - 15 * u, 7 * u, 10 * u);
  ctx.fillStyle = '#FACC15'; ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(px, py - 19 * u, 6.2 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function renderStadiumTpsScene(ctx, cam, st, W, H) {
  var room = st.room || st.zone || 'fan_concourse';
  var isPitch = room === 'pitch_arena' || room === 'pitchside' || room === 'stands_south';
  var isTrophy = room === 'trophy_vip';

  ctx.fillStyle = isPitch ? '#0F172A' : (isTrophy ? '#3B0D0C' : '#2B120C');
  ctx.fillRect(0, 0, W, H);

  if (isPitch) {
    drawPoly3D(ctx, cam, [[-6, 0, 0], [6, 0, 0], [6, 0, 14.8], [-6, 0, 14.8]], '#9A3412', '#7C2D12', 1);
    drawPoly3D(ctx, cam, [[-4.4, 0.005, 1.2], [4.4, 0.005, 1.2], [4.4, 0.005, 13.8], [-4.4, 0.005, 13.8]], '#15803D', '#FFFFFF', 2.0);
    for (var pz = 1.2; pz < 13.4; pz += 1.6) {
      drawPoly3D(ctx, cam, [[-4.36, 0.008, pz], [4.36, 0.008, pz], [4.36, 0.008, pz + 0.8], [-4.36, 0.008, pz + 0.8]], '#16A34A', null, 0);
    }
    drawPoly3D(ctx, cam, [[-4.36, 0.012, 7.36], [4.36, 0.012, 7.36], [4.36, 0.012, 7.44], [-4.36, 0.012, 7.44]], '#FFFFFF', null, 0);
    drawPoly3D(ctx, cam, [[-1.3, 0.014, 6.2], [1.3, 0.014, 6.2], [1.3, 0.014, 8.6], [-1.3, 0.014, 8.6]], 'rgba(250,204,21,0.18)', '#FDE047', 1.5);
  } else if (isTrophy) {
    drawPoly3D(ctx, cam, [[-6, 0, 0], [6, 0, 0], [6, 0, 14.8], [-6, 0, 14.8]], '#E7E0D0', '#A89F8D', 1);
    drawPoly3D(ctx, cam, [[-1.95, 0.01, 1.0], [1.95, 0.01, 1.0], [1.95, 0.01, 13.6], [-1.95, 0.01, 13.6]], '#991B1B', '#F4B93B', 2.0);
  } else {
    drawPoly3D(ctx, cam, [[-6, 0, 0], [6, 0, 0], [6, 0, 14.0], [-6, 0, 14.0]], '#334155', '#1E293B', 1);
    for (var lz = 0; lz < 13.6; lz += 1.6) {
      drawPoly3D(ctx, cam, [[-6, 0.004, lz], [6, 0.004, lz], [6, 0.004, lz + 0.8], [-6, 0.004, lz + 0.8]], '#3E4C5E', null, 0);
    }
    drawPoly3D(ctx, cam, [[-1.65, 0.008, 0.3], [1.65, 0.008, 0.3], [1.65, 0.008, 14.0], [-1.65, 0.008, 14.0]], '#991B1B', '#F4B93B', 1.8);
  }

  drawPoly3D(ctx, cam, [[-6, 3.85, 0], [6, 3.85, 0], [6, 3.85, 14.8], [-6, 3.85, 14.8]], isPitch ? '#1E293B' : '#3B1810', '#F4B93B', 1.2);
  drawPoly3D(ctx, cam, [[-6, 0, 0], [-6, 0, 14.8], [-6, 3.85, 14.8], [-6, 3.85, 0]], '#4A1812', '#78350F', 1);
  drawPoly3D(ctx, cam, [[6, 0, 14.8], [6, 0, 0], [6, 3.85, 0], [6, 3.85, 14.8]], '#42140F', '#78350F', 1);
  drawPoly3D(ctx, cam, [[-6, 0, 14.8], [6, 0, 14.8], [6, 3.85, 14.8], [-6, 3.85, 14.8]], '#3B100C', '#78350F', 1);

  if (typeof drawStadiumRoomWalls3D === 'function') {
    drawStadiumRoomWalls3D(ctx, cam, room, st);
  }

  if (isPitch) {
    drawBox3D(ctx, cam, -1.75, 0, 13.45, 0.14, 1.85, 0.14, { top: '#FFFFFF', front: '#F8FAFC', side: '#E2E8F0', stroke: '#0F172A' });
    drawBox3D(ctx, cam,  1.75, 0, 13.45, 0.14, 1.85, 0.14, { top: '#FFFFFF', front: '#F8FAFC', side: '#E2E8F0', stroke: '#0F172A' });
    drawBox3D(ctx, cam,  0.00, 1.75, 13.45, 3.64, 0.14, 0.14, { top: '#FFFFFF', front: '#F8FAFC', side: '#E2E8F0', stroke: '#0F172A' });
    drawBox3D(ctx, cam, -5.0, 0, 7.0, 1.1, 0.45, 3.6, { top: '#DA251D', front: '#991B1B', side: '#7F1D1D', stroke: '#FDE047' });
    drawBox3D(ctx, cam,  5.0, 0, 5.5, 1.1, 0.45, 3.6, { top: '#1E40AF', front: '#1E3A8A', side: '#172554', stroke: '#93C5FD' });
    drawFootballSprite3D(ctx, cam, 0.0, 0.14, 7.4);
  } else if (isTrophy) {
    drawBox3D(ctx, cam, 0, 0, 8.3, 2.15, 0.92, 1.45, { top: '#7F1D1D', front: '#451A03', side: '#3B100C', stroke: '#FDE047' });
    drawGoldenTrophySprite3D(ctx, cam, -0.42, 1.05, 8.3, st.t);
    drawBox3D(ctx, cam, 0, 0, 12.2, 4.4, 0.86, 1.15, { top: '#991B1B', front: '#7F1D1D', side: '#450A0A', stroke: '#FDE047' });
    for (var ti = 0; ti < 3; ti++) {
      drawBox3D(ctx, cam, -1.1 + ti * 1.1, 0.86, 11.9, 0.16, 0.26, 0.16, { top: '#1E293B', front: '#0F172A', side: '#334155', stroke: '#FDE047' });
    }
  } else {
    drawBox3D(ctx, cam, -5.0, 0, 6.6, 1.15, 0.48, 9.6, { top: '#991B1B', front: '#7F1D1D', side: '#450A0A', stroke: '#F4B93B' });
    drawBox3D(ctx, cam, 0, 0, 5.8, 1.75, 0.76, 1.15, { top: '#166534', front: '#78350F', side: '#451A03', stroke: '#F4B93B' });
    drawBox3D(ctx, cam, 4.1, 0, 3.8, 1.45, 0.68, 1.45, { top: '#38BDF8', front: '#CBD5E1', side: '#94A3B8', stroke: '#0284C7' });
    for (var s2 = 0; s2 < 6; s2++) {
      drawBox3D(ctx, cam, 4.3, 0, 7.0 + s2 * 0.85, 1.7, 0.28 * (s2 + 1), 0.75, { top: '#991B1B', front: '#7F1D1D', side: '#450A0A', stroke: '#F4B93B' });
    }
  }

  for (var hIdx = 0; hIdx < 3; hIdx++) {
    var npc = st.npcs[hIdx];
    if (npc) drawHumanTps3D(ctx, cam, npc, st.t);
  }
  drawPigTps3D(ctx, cam, st.pig, st.t);
}
`;
}
