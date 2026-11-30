/**
 * Đồ họa Pixel Art Đại Lộ Sài Gòn & Bến Bạch Đằng Panorama (1160 × 128 — Quyết định 221)
 * Chuẩn công thức pixel-mascot-ui: 1 offscreen canvas liền mạch, viền nâu mực #2B2118,
 * bóng tiếp xúc, tự động đổi 3 sắc trời (Sáng/Chiều/Tối), skyline xa Bitexco & Landmark 81,
 * 7 công trình mặt tiền, đại lộ 2 làn 6 loại xe + CSGT áo vàng, và sông Bạch Đằng (Cầu đi bộ, Cầu Ba Son, tàu thuyền lớn).
 */
export function buildSaigonPanoramaArtScript(): string {
  return `
function fbTimePalette(h) {
  if (h >= 6 && h < 16) {
    return {
      mode: 'day',
      sky: ['#69B1F6','#85C2FA','#A2D3FD','#BEE2FF','#D8EEFF','#EAF5FF'],
      cloud: '#FFFDF8', cloudSh: '#C8DEF2',
      skylineFar: '#8BB2D6', skylineMid: '#6E95BC',
      waterTop: '#3B95C9', waterMid: '#2D7FB3', waterBot: '#1F6494',
      waterGlint: '#BEE9FF',
      nightGlow: 0, warmGlow: 0.14
    };
  }
  if (h >= 16 && h < 19) {
    return {
      mode: 'sunset',
      sky: ['#5C4B99','#8C5E9C','#C7778E','#EE9C7C','#F8BD82','#FCE0A4'],
      cloud: '#FFE8C8', cloudSh: '#D98E8E',
      skylineFar: '#6C5986', skylineMid: '#4F4269',
      waterTop: '#6A6596', waterMid: '#554E7F', waterBot: '#39335C',
      waterGlint: '#FFD39A',
      nightGlow: 0.6, warmGlow: 0.65
    };
  }
  return {
    mode: 'night',
    sky: ['#131730','#1A2044','#252C5A','#313970','#3E4682','#4D5490'],
    cloud: '#3B4478', cloudSh: '#22284F',
    skylineFar: '#1E2547', skylineMid: '#151B36',
    waterTop: '#162547', waterMid: '#111D3A', waterBot: '#0B1328',
    waterGlint: '#F4C668',
    nightGlow: 1.0, warmGlow: 0.95
  };
}

function fbDrawLine(c, x0, y0, x1, y1, col) {
  x0 = x0 | 0; y0 = y0 | 0; x1 = x1 | 0; y1 = y1 | 0;
  var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  var sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  var err = dx - dy;
  c.fillStyle = col;
  while (true) {
    c.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    var e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
}

/* ==================== 1. SKYLINE NỀN XA (BITEXCO + LANDMARK 81) ==================== */
function drawFarSkyline(c, pal, W) {
  var farC = pal.skylineFar;
  var midC = pal.skylineMid;
  var winC = pal.mode === 'night' ? '#FFE18A' : (pal.mode === 'sunset' ? '#FFD699' : '#DDF0FF');
  var winA = pal.mode === 'night' ? 0.78 : (pal.mode === 'sunset' ? 0.55 : 0.42);

  // Dãy cao ốc xa mờ tạo chiều sâu dọc toàn tuyến
  var farBlocks = [
    [18, 28, 16], [42, 22, 14], [74, 30, 18], [116, 20, 16], [148, 26, 18],
    [184, 18, 16], [286, 22, 20], [312, 28, 16], [362, 24, 18], [410, 20, 16],
    [468, 18, 22], [500, 24, 18], [552, 22, 20], [608, 18, 22], [652, 26, 18],
    [714, 22, 20], [746, 26, 16], [834, 20, 22], [866, 26, 18], [912, 22, 20],
    [958, 28, 18], [1004, 24, 20], [1096, 26, 18], [1124, 22, 22],
    [1174, 24, 20], [1214, 18, 22], [1262, 20, 24], [1302, 16, 20], [1330, 24, 22]
  ];
  for (var i = 0; i < farBlocks.length; i++) {
    var b = farBlocks[i];
    R(c, b[0], b[1], b[2], 66 - b[1], farC);
    R(c, b[0], b[1], b[2], 1, midC);
    if (pal.mode !== 'day') {
      c.save();
      c.globalAlpha = winA * 0.55;
      for (var wy = b[1] + 3; wy < 56; wy += 4) {
        for (var wx = b[0] + 2; wx < b[0] + b[2] - 2; wx += 3) {
          if (((wx * 7 + wy * 13) % 5) !== 0) R(c, wx, wy, 1, 2, winC);
        }
      }
      c.restore();
    }
  }

  // ---- SKYLINE BỜ ĐÔNG THỦ THIÊM HIỆN ĐẠI (x: 1272..1358) ----
  var ttTowers = [
    { x: 1274, top: 20, w: 14, glass: true },
    { x: 1292, top: 12, w: 16, glass: true, spire: true },
    { x: 1312, top: 24, w: 15, glass: false },
    { x: 1332, top: 16, w: 18, glass: true, spire: true }
  ];
  var ttBody = pal.mode === 'night' ? '#1E2E52' : (pal.mode === 'sunset' ? '#5A4A78' : '#658FB8');
  var ttHi = pal.mode === 'night' ? '#36528A' : (pal.mode === 'sunset' ? '#8570A8' : '#94BEE6');
  for (var tti = 0; tti < ttTowers.length; tti++) {
    var tw = ttTowers[tti];
    R(c, tw.x, tw.top, tw.w, 66 - tw.top, ttBody);
    R(c, tw.x, tw.top, 3, 66 - tw.top, ttHi);
    R(c, tw.x, tw.top, tw.w, 1, ttHi);
    if (tw.spire) {
      R(c, tw.x + Math.floor(tw.w / 2), tw.top - 5, 1, 5, ttHi);
      R(c, tw.x + Math.floor(tw.w / 2), tw.top - 6, 1, 1, '#E0452B');
    }
    if (tw.glass) {
      c.save();
      c.globalAlpha = winA * 0.72;
      for (var twy = tw.top + 3; twy < 60; twy += 3) {
        R(c, tw.x + 4, twy, tw.w - 6, 1, winC);
      }
      c.restore();
    }
  }

  // ---- BITEXCO FINANCIAL TOWER (Nền xa x = 242..266, vươn cao lên trời) ----
  var bx = 246;
  var bitBody = pal.mode === 'night' ? '#24345C' : (pal.mode === 'sunset' ? '#584B78' : '#5E88B4');
  var bitHi = pal.mode === 'night' ? '#3B568E' : (pal.mode === 'sunset' ? '#7E6BA0' : '#89B5DF');
  var bitDk = pal.mode === 'night' ? '#172240' : '#3C5878';
  // Thân tháp thuôn hình búp sen
  for (var ty = 6; ty < 64; ty++) {
    var tNorm = (ty - 6) / 58;
    var wT = Math.round(7 + tNorm * 10);
    var xT = bx + Math.round((17 - wT) * 0.45);
    R(c, xT, ty, wT, 1, bitBody);
    R(c, xT + 1, ty, Math.max(1, Math.floor(wT * 0.35)), 1, bitHi);
    R(c, xT + wT - 2, ty, 2, 1, bitDk);
  }
  // Đỉnh vát chéo Bitexco
  R(c, bx + 4, 4, 4, 2, bitHi);
  R(c, bx + 5, 2, 1, 2, '#E0452B'); // Đèn hàng không đỉnh tháp
  // Sân đáp trực thăng (Helipad) vươn ngang đặc trưng
  R(c, bx + 12, 18, 12, 2, '#D7E5F5');
  R(c, bx + 11, 20, 11, 2, bitDk);
  R(c, bx + 15, 17, 6, 1, '#FFE18A');
  // Cửa kính sọc ngang Bitexco
  c.save();
  c.globalAlpha = winA;
  for (var by = 10; by < 56; by += 3) {
    R(c, bx + 4, by, 7, 1, winC);
  }
  c.restore();

  // ---- LANDMARK 81 (Nền xa x = 776..816, tháp bó tre cao nhất Sài Gòn) ----
  var lx = 784;
  var lmBody = pal.mode === 'night' ? '#223359' : (pal.mode === 'sunset' ? '#5B4C7C' : '#5D89B8');
  var lmHi = pal.mode === 'night' ? '#496DAA' : (pal.mode === 'sunset' ? '#927AB8' : '#96C2EB');
  var lmDk = pal.mode === 'night' ? '#15203C' : '#3A587A';
  // Các khối bó tre giật cấp từ thấp tới cao
  var tiers = [
    { dx: 0, w: 4, top: 34 },
    { dx: 3, w: 5, top: 24 },
    { dx: 7, w: 5, top: 14 },
    { dx: 11, w: 5, top: 6 },
    { dx: 15, w: 4, top: 15 },
    { dx: 18, w: 4, top: 26 },
    { dx: 21, w: 4, top: 36 }
  ];
  for (var ti = 0; ti < tiers.length; ti++) {
    var tr = tiers[ti];
    R(c, lx + tr.dx, tr.top, tr.w, 64 - tr.top, lmBody);
    R(c, lx + tr.dx, tr.top, 2, 64 - tr.top, lmHi);
    R(c, lx + tr.dx + tr.w - 1, tr.top, 1, 64 - tr.top, lmDk);
    R(c, lx + tr.dx, tr.top, tr.w, 1, '#EAF4FF');
  }
  // Ăng-ten đỉnh Landmark 81
  R(c, lx + 13, 1, 1, 5, '#FFF6DA');
  // Đèn kính LED Landmark 81
  c.save();
  c.globalAlpha = winA;
  for (var ly = 9; ly < 56; ly += 3) {
    var spanL = ly < 16 ? 4 : (ly < 26 ? 12 : 18);
    var startL = ly < 16 ? 11 : (ly < 26 ? 7 : 4);
    for (var lxi = startL; lxi < startL + spanL; lxi += 3) {
      R(c, lx + lxi, ly, 2, 1, winC);
    }
  }
  c.restore();
}

/* ==================== 2. 7 CÔNG TRÌNH MẶT TIỀN (x: 0..856) ==================== */
function drawSaigonLandmarks(c, pal) {
  var isDark = pal.mode !== 'day';

  // ---- 1. QUÁN PHỞ CỔ TRUYỀN (x: 8..96, y: 24..68) ----
  R(c, 10, 26, 82, 42, '#F2DBAE'); // Tường vàng phố cổ
  R(c, 10, 26, 82, 2, '#2B2118');
  R(c, 10, 26, 2, 42, '#2B2118');
  R(c, 90, 26, 2, 42, '#2B2118');
  // Mái ngói đỏ âm dương
  R(c, 7, 20, 88, 7, '#B8422A');
  R(c, 9, 18, 84, 3, '#D65A3E');
  R(c, 7, 26, 88, 2, '#2B2118');
  for (var rx = 11; rx < 91; rx += 5) R(c, rx, 20, 1, 6, '#8F2E1C');
  // Cửa sổ tầng 2 chớp gỗ xanh
  R(c, 22, 30, 16, 12, '#2B2118'); R(c, 23, 31, 14, 10, '#3C7A52');
  R(c, 29, 31, 2, 10, '#2B2118');
  R(c, 58, 30, 16, 12, '#2B2118'); R(c, 59, 31, 14, 10, '#3C7A52');
  R(c, 65, 31, 2, 10, '#2B2118');
  // Biển hiệu đỏ chữ vàng "PHO"
  R(c, 18, 43, 66, 9, '#2B2118');
  R(c, 19, 44, 64, 7, '#C92A22');
  R(c, 20, 45, 62, 1, '#F4B93B');
  // Chữ pixel P H O
  R(c, 37, 46, 2, 4, '#FFE57F'); R(c, 39, 46, 2, 2, '#FFE57F');
  R(c, 43, 46, 1, 4, '#FFE57F'); R(c, 46, 46, 1, 4, '#FFE57F'); R(c, 44, 48, 2, 1, '#FFE57F');
  R(c, 49, 46, 4, 4, '#FFE57F'); R(c, 50, 47, 2, 2, '#C92A22');
  R(c, 50, 45, 2, 1, '#FFE57F');
  // Cửa vào quán ấm sáng + Tủ kính thịt bò + Nồi phở inox
  R(c, 15, 53, 72, 15, isDark ? '#543522' : '#4A3123');
  R(c, 17, 55, 26, 13, isDark ? '#F5C469' : '#D9B98A'); // Ánh đèn trong quán
  // Tủ kính phở
  R(c, 46, 54, 18, 14, '#2B2118');
  R(c, 47, 55, 16, 12, '#CBEBF7');
  R(c, 49, 57, 4, 5, '#B84A39'); // Thịt bò treo
  R(c, 55, 58, 5, 4, '#54A34A'); // Hành rau
  // Nồi nước dùng inox lớn bốc khói
  R(c, 68, 57, 13, 11, '#2B2118');
  R(c, 69, 58, 11, 9, '#B8C4CE');
  R(c, 70, 58, 3, 8, '#EAF2F8');
  R(c, 69, 57, 11, 2, '#6C7A86');
  // Bàn ghế nhựa vỉa hè trước quán phở
  R(c, 16, 65, 12, 4, '#C8D4DC'); R(c, 18, 69, 1, 3, '#2B2118'); R(c, 25, 69, 1, 3, '#2B2118');
  R(c, 13, 67, 3, 4, '#2563EB'); R(c, 29, 67, 3, 4, '#E0452B');

  // ---- 2. TIỆM CÀ PHÊ SÀI GÒN (x: 106..204, y: 20..68) — Cổng vào Cafe QĐ 218 ----
  R(c, 108, 22, 92, 46, '#F7E7C6');
  R(c, 108, 22, 92, 2, '#2B2118');
  R(c, 108, 22, 2, 46, '#2B2118');
  R(c, 198, 22, 2, 46, '#2B2118');
  // Mái ngói nâu sẫm & cửa sổ vòm tầng 2
  R(c, 105, 18, 98, 5, '#6B4226');
  R(c, 105, 22, 98, 2, '#2B2118');
  for (var cx = 116; cx <= 180; cx += 24) {
    R(c, cx, 27, 14, 11, '#2B2118');
    R(c, cx + 1, 28, 12, 9, isDark ? '#F5C469' : '#6F98B8');
    R(c, cx + 6, 28, 2, 9, '#5C3A22');
  }
  // Bảng hiệu gỗ "CAFE"
  R(c, 124, 40, 60, 8, '#2B2118');
  R(c, 125, 41, 58, 6, '#3B2618');
  // Chữ CAFE sáng vàng
  R(c, 140, 42, 3, 4, '#FFE08A'); R(c, 141, 43, 2, 2, '#3B2618');
  R(c, 145, 42, 3, 4, '#FFE08A'); R(c, 146, 43, 1, 1, '#3B2618'); R(c, 146, 45, 1, 1, '#3B2618');
  R(c, 150, 42, 3, 4, '#FFE08A'); R(c, 151, 43, 2, 1, '#3B2618'); R(c, 151, 45, 2, 1, '#3B2618');
  R(c, 155, 42, 3, 4, '#FFE08A'); R(c, 156, 43, 2, 1, '#3B2618'); R(c, 156, 45, 2, 1, '#3B2118');
  // Mái hiên sọc đỏ - kem
  for (var ax = 109; ax < 199; ax += 6) {
    R(c, ax, 48, 3, 6, '#D94330');
    R(c, ax + 3, 48, 3, 6, '#FFF6E5');
  }
  R(c, 108, 54, 92, 1, '#2B2118');
  // Cửa kính ấm & cửa ra vào
  R(c, 114, 55, 28, 13, '#2B2118'); R(c, 115, 56, 26, 12, isDark ? '#F5C469' : '#A9C8D9');
  R(c, 146, 55, 18, 13, '#2B2118'); R(c, 147, 56, 16, 12, '#6E452A'); // Cửa gỗ vào quán
  R(c, 150, 58, 10, 7, isDark ? '#FFE291' : '#C9E1EE');
  R(c, 168, 55, 26, 13, '#2B2118'); R(c, 169, 56, 24, 12, isDark ? '#F5C469' : '#A9C8D9');
  // Chậu cây & bảng phấn trước tiệm cafe
  R(c, 109, 62, 5, 6, '#A65432'); R(c, 108, 58, 7, 5, '#4A8C3F');
  R(c, 194, 62, 5, 6, '#A65432'); R(c, 193, 58, 7, 5, '#4A8C3F');

  // ---- 3. CỬA HÀNG ADIDAS ORIGINALS HỘI AN (x: 214..314, y: 12..68) — 1:1 4 ẢNH THỰC TẾ QĐ 229 & NÂNG CẤP HỘI HỌA QĐ 230 ----
  // Nhà cổ 2 tầng tường vàng nghệ Hội An rực rỡ (#E6A825 / #F4C042)
  R(c, 216, 14, 94, 54, '#E6A825');
  R(c, 216, 14, 94, 3, '#4A2C1A'); // Gờ mái cổ nâu sẫm
  R(c, 216, 17, 94, 2, '#FFFBF1'); // Phào chỉ trắng cổ điển
  // Họa tiết diềm hoa văn Hội An trên phào mái
  for (var hf = 220; hf < 306; hf += 6) {
    R(c, hf, 17, 2, 1, '#C93424');
    R(c, hf + 3, 18, 2, 1, '#1D5AA6');
  }
  R(c, 216, 14, 2, 54, '#2B2118');
  R(c, 308, 14, 2, 54, '#2B2118');
  // TẦNG 2: 3 Vòm cong viền trắng + Ban công con tiện trắng + Chùm đèn lồng nhiều màu (Ảnh 1 & 4)
  var archXs = [221, 250, 279];
  var lanCols = ['#FFFDF7', '#E0452B', '#F4B93B', '#4ADE80'];
  for (var ai2 = 0; ai2 < 3; ai2++) {
    var ax2 = archXs[ai2];
    R(c, ax2, 20, 24, 18, '#3B2314');           // Hốc hành lang tầng 2
    R(c, ax2, 19, 24, 2, '#FFFBF1');            // Viền vòm trắng trên
    R(c, ax2 + 2, 21, 20, 2, '#FFFBF1');        // Vòm cong trắng
    R(c, ax2, 21, 2, 17, '#F4C042');            // Cột vàng trái
    R(c, ax2 + 22, 21, 2, 17, '#F4C042');       // Cột vàng phải
    // Ban công con tiện trắng cổ điển chạy dọc đáy vòm
    R(c, ax2, 33, 24, 5, '#FFFBF1');
    for (var bal = ax2 + 2; bal < ax2 + 22; bal += 4) R(c, bal, 34, 2, 3, '#8F6E42');
    // Chùm đèn lồng lụa Hội An nhiều màu có tua rua treo dưới 3 vòm (Ảnh 1 & 4)
    R(c, ax2 + 5, 24, 4, 4, lanCols[(ai2 * 2) % 4]);
    R(c, ax2 + 6, 28, 1, 2, '#E0452B');
    R(c, ax2 + 11, 24, 5, 5, lanCols[(ai2 * 2 + 1) % 4]);
    R(c, ax2 + 13, 29, 1, 2, '#F4B93B');
    R(c, ax2 + 18, 23, 3, 4, lanCols[(ai2 + 2) % 4]);
    if (isDark) {
      c.save(); c.globalAlpha = 0.3;
      E(c, ax2 + 12, 27, 9, 6, '#FFE08A');
      c.restore();
    }
  }
  // Mái ngói âm dương Hội An nhô ra giữa Tầng 1 & Tầng 2 (y: 38..43)
  R(c, 214, 38, 98, 4, '#57463B');
  R(c, 214, 42, 98, 1, '#2B2118');
  for (var ng = 216; ng < 310; ng += 4) R(c, ng, 39, 2, 3, '#A89B91'); // Đầu ngói ống sáng

  // TẦNG 1: Bảng hiệu ADIDAS Đen viền LED trắng SIÊU RÕ NÉT (3 sọc Performance + chữ ADIDAS sắc bén — QĐ 230)
  R(c, 238, 42, 50, 11, '#111318');
  R(c, 238, 42, 50, 1, '#FFFFFF'); R(c, 238, 52, 50, 1, '#FFFFFF');
  R(c, 238, 42, 1, 11, '#FFFFFF'); R(c, 287, 42, 1, 11, '#FFFFFF');
  // Logo 3 Sọc bậc thang trắng sắc nét bên trái bảng hiệu
  R(c, 241, 48, 2, 3, '#FFFFFF');
  R(c, 244, 46, 2, 5, '#FFFFFF');
  R(c, 247, 44, 2, 7, '#FFFFFF');
  // Chữ pixel "ADIDAS" rõ từng ký tự (3×5px, khoảng cách 1px, bắt đầu từ x=253, y=45)
  // A (253..256)
  R(c, 254, 45, 2, 1, '#FFFFFF'); R(c, 253, 46, 1, 4, '#FFFFFF'); R(c, 256, 46, 1, 4, '#FFFFFF'); R(c, 254, 47, 2, 1, '#FFFFFF');
  // D (258..261)
  R(c, 258, 45, 1, 5, '#FFFFFF'); R(c, 259, 45, 2, 1, '#FFFFFF'); R(c, 259, 49, 2, 1, '#FFFFFF'); R(c, 261, 46, 1, 3, '#FFFFFF');
  // I (263..265)
  R(c, 263, 45, 3, 1, '#FFFFFF'); R(c, 264, 46, 1, 3, '#FFFFFF'); R(c, 263, 49, 3, 1, '#FFFFFF');
  // D (267..270)
  R(c, 267, 45, 1, 5, '#FFFFFF'); R(c, 268, 45, 2, 1, '#FFFFFF'); R(c, 268, 49, 2, 1, '#FFFFFF'); R(c, 270, 46, 1, 3, '#FFFFFF');
  // A (272..275)
  R(c, 273, 45, 2, 1, '#FFFFFF'); R(c, 272, 46, 1, 4, '#FFFFFF'); R(c, 275, 46, 1, 4, '#FFFFFF'); R(c, 273, 47, 2, 1, '#FFFFFF');
  // S (277..280)
  R(c, 278, 45, 3, 1, '#FFFFFF'); R(c, 277, 46, 1, 1, '#FFFFFF'); R(c, 278, 47, 2, 1, '#FFFFFF'); R(c, 280, 48, 1, 1, '#FFFFFF'); R(c, 277, 49, 3, 1, '#FFFFFF');

  // Họa tiết hội họa gốm sứ Hội An trang trí 2 trụ tường vàng tầng 1 (QĐ 230)
  R(c, 219, 45, 4, 4, '#1D5AA6'); R(c, 220, 46, 2, 2, '#FFFBF1');
  R(c, 245, 55, 3, 10, '#C93424'); R(c, 246, 56, 1, 8, '#FFE066');
  R(c, 275, 55, 3, 10, '#C93424'); R(c, 276, 56, 1, 8, '#FFE066');

  // Cửa chính sáng đèn vàng ấm lộ mannequin áo 3 sọc bên trong + bậc tam cấp đá
  R(c, 250, 53, 24, 15, '#2B2118');
  R(c, 252, 54, 20, 14, isDark ? '#F5C469' : '#FCE7B2');
  // Mannequin mặc áo thể thao đỏ-trắng 3 sọc nổi bật giữa cửa
  R(c, 260, 56, 4, 2, '#FFFBF1');
  R(c, 259, 58, 6, 5, '#E0452B'); R(c, 260, 59, 1, 3, '#FFFFFF'); R(c, 262, 59, 1, 3, '#FFFFFF'); R(c, 264, 59, 1, 3, '#FFFFFF');
  R(c, 260, 63, 2, 4, '#181B22'); R(c, 262, 63, 2, 4, '#181B22');
  // Bậc tam cấp đá & thảm gạch bông Hội An họa tiết ngay trước cửa (y: 66..68)
  R(c, 248, 66, 28, 2, '#CBD5E1');
  R(c, 250, 67, 24, 1, '#94A3B8');

  // Cửa kính + Cửa lá sách gỗ nâu bên trái (trưng bày quần áo & giày)
  R(c, 222, 50, 22, 16, '#3B2314'); R(c, 225, 52, 16, 12, isDark ? '#F5C469' : '#DCE9F2');
  R(c, 227, 56, 4, 6, '#181B22'); R(c, 232, 56, 4, 6, '#E0452B'); R(c, 237, 56, 3, 6, '#FFFFFF');
  // Cửa kính bên phải phía sau tượng Trefoil
  R(c, 280, 50, 24, 16, '#3B2314'); R(c, 283, 52, 18, 12, isDark ? '#A5B4FC' : '#DCE9F2');

  // 2 Bụi dây leo & giàn hoa giấy Hội An hồng rực 2 bên mặt tiền (QĐ 230)
  R(c, 213, 44, 6, 24, '#2E7D32'); R(c, 214, 46, 3, 20, '#4CAF50');
  R(c, 214, 46, 2, 2, '#EC4899'); R(c, 216, 51, 2, 2, '#F472B6'); R(c, 213, 56, 2, 2, '#EC4899'); R(c, 215, 61, 2, 2, '#FBCFE8');
  R(c, 307, 44, 6, 24, '#2E7D32'); R(c, 308, 46, 3, 20, '#4CAF50');
  R(c, 308, 47, 2, 2, '#EC4899'); R(c, 310, 52, 2, 2, '#F472B6'); R(c, 307, 58, 2, 2, '#EC4899'); R(c, 309, 62, 2, 2, '#FBCFE8');
  // 2 Đèn lồng đỏ treo tay sắt 2 bên cửa tầng 1
  R(c, 245, 48, 3, 4, '#E0452B'); R(c, 246, 49, 1, 2, '#FFE066');
  R(c, 276, 48, 3, 4, '#E0452B'); R(c, 277, 49, 1, 2, '#FFE066');

  // TƯỢNG LOGO CỎ BA LÁ (TREFOIL) ĐEN VIỀN LED TRẮNG KHỔNG LỒ SẮC NÉT GÓC PHẢI MẶT TIỀN (1:1 Ảnh 1 & 3 — QĐ 230!)
  // Bệ đá đen nâng tượng
  R(c, 286, 66, 12, 2, '#2B2118');
  // Cánh lá giữa nhọn cao (x: 289..295, y: 50..65)
  R(c, 291, 50, 2, 2, '#FFFFFF');
  R(c, 290, 52, 4, 2, '#FFFFFF'); R(c, 291, 52, 2, 2, '#111318');
  R(c, 289, 54, 6, 12, '#FFFFFF'); R(c, 290, 55, 4, 10, '#111318');
  // Cánh lá trái xòe rộng (x: 280..289, y: 54..65)
  R(c, 280, 54, 4, 2, '#FFFFFF');
  R(c, 280, 56, 9, 9, '#FFFFFF'); R(c, 281, 57, 7, 7, '#111318');
  // Cánh lá phải xòe rộng (x: 295..304, y: 54..65)
  R(c, 300, 54, 4, 2, '#FFFFFF');
  R(c, 295, 56, 9, 9, '#FFFFFF'); R(c, 296, 57, 7, 7, '#111318');
  // 3 Dải sọc LED trắng phát sáng sắc nét cắt ngang toàn bộ 3 cánh lá Trefoil!
  R(c, 281, 59, 22, 1, '#FFFFFF');
  R(c, 282, 61, 20, 1, '#FFFFFF');
  R(c, 284, 63, 16, 1, '#FFFFFF');

  // ---- 4. NHÀ THỜ ĐỨC BÀ SÀI GÒN (x: 324..404, y: 6..68) — Cổng vào Cathedral QĐ 219 ----
  var ndBrick = '#B54B34', ndHi = '#CE6046', ndDk = '#873321', ndCream = '#EFE2C8';
  // Hai tháp chuông gạch đỏ cổ kính
  var towers = [328, 376];
  for (var nti = 0; nti < 2; nti++) {
    var tx = towers[nti];
    // Chóp sắt nhọn + thánh giá
    R(c, tx + 9, 5, 2, 4, '#F4C44E'); R(c, tx + 8, 6, 4, 1, '#F4C44E');
    for (var sy = 9; sy < 22; sy++) {
      var sw = Math.max(2, Math.round(((sy - 8) / 13) * 16));
      R(c, tx + 10 - Math.floor(sw / 2), sy, sw, 1, '#4C5866');
    }
    R(c, tx, 22, 20, 46, ndBrick);
    R(c, tx, 22, 2, 46, ndHi);
    R(c, tx + 18, 22, 2, 46, ndDk);
    R(c, tx - 1, 22, 22, 2, ndCream);
    R(c, tx - 1, 38, 22, 2, ndCream);
    R(c, tx - 1, 52, 22, 2, ndCream);
    // Ô cửa vòm tháp chuông
    R(c, tx + 6, 26, 8, 10, '#2B2118'); R(c, tx + 7, 27, 6, 8, isDark ? '#F5C469' : '#4E2A20');
    R(c, tx + 7, 42, 6, 8, '#2B2118'); R(c, tx + 8, 43, 4, 6, isDark ? '#F5C469' : '#4E2A20');
  }
  // Khối thân chính giữa & cửa sổ hoa hồng
  R(c, 348, 30, 28, 38, ndBrick);
  R(c, 348, 30, 28, 2, ndCream);
  // Đồng hồ / Hoa hồng tròn
  E(c, 362, 40, 5, 5, '#2B2118');
  E(c, 362, 40, 4, 4, isDark ? '#FFE08A' : '#EFE2C8');
  E(c, 362, 40, 2, 2, '#D9534F');
  // Vòm cổng chính
  R(c, 353, 52, 18, 16, '#2B2118');
  R(c, 355, 54, 14, 14, isDark ? '#F2B857' : '#4A2C1D');
  R(c, 358, 58, 8, 10, '#2B1B12');

  // ---- 5. CHỢ BẾN THÀNH — CỬA NAM (x: 414..526, y: 12..68) — Cổng vào Market QĐ 217 ----
  // Hai cánh mái ngói đỏ
  R(c, 416, 36, 108, 32, '#F2DFC0');
  R(c, 414, 30, 112, 7, '#C4452C');
  R(c, 416, 28, 108, 3, '#DE5D40');
  R(c, 414, 36, 112, 2, '#2B2118');
  R(c, 416, 36, 2, 32, '#2B2118');
  R(c, 522, 36, 2, 32, '#2B2118');
  // Tháp đồng hồ trung tâm
  R(c, 452, 16, 36, 52, '#F7E7CA');
  R(c, 452, 16, 2, 52, '#2B2118'); R(c, 486, 16, 2, 52, '#2B2118');
  R(c, 449, 13, 42, 5, '#C4452C');
  R(c, 455, 9, 30, 4, '#DE5D40');
  R(c, 464, 6, 12, 3, '#C4452C');
  // Mặt đồng hồ tròn Cửa Nam
  E(c, 470, 26, 7, 7, '#2B2118');
  E(c, 470, 26, 6, 6, '#FFFDF5');
  R(c, 470, 22, 1, 4, '#2B2118'); R(c, 470, 26, 4, 1, '#C4452C');
  // Bảng chữ xanh "CHỢ BẾN THÀNH"
  R(c, 454, 36, 32, 6, '#1E5B3A');
  R(c, 456, 38, 28, 2, '#FFF9E6');
  // 3 Cửa vòm chợ sâu hút
  var arches = [424, 458, 496];
  for (var ai = 0; ai < 3; ai++) {
    var axx = arches[ai];
    var aw = ai === 1 ? 24 : 18;
    var ay = ai === 1 ? 45 : 48;
    R(c, axx, ay, aw, 68 - ay, '#2B2118');
    R(c, axx + 2, ay + 2, aw - 4, 66 - ay, isDark ? '#E8A94E' : '#573624');
    R(c, axx + 4, ay + 5, aw - 8, 63 - ay, '#2B1B12');
  }
  // 2 Chậu bonsai trước cổng
  R(c, 448, 62, 6, 6, '#B55B34'); E(c, 451, 59, 4, 3, '#3D8C40');
  R(c, 486, 62, 6, 6, '#B55B34'); E(c, 489, 59, 4, 3, '#3D8C40');

  // ---- 6. SÂN VẬN ĐỘNG BÓNG ĐÁ THỐNG NHẤT (x: 536..686, y: 10..68) — MỚI ----
  // 4 Trụ đèn pha cao vút
  var floodXs = [544, 576, 646, 678];
  for (var fi = 0; fi < floodXs.length; fi++) {
    var fx = floodXs[fi];
    R(c, fx, 14, 3, 36, '#7C8B99');
    R(c, fx, 14, 1, 36, '#B5C4D1');
    // Giàn đèn pha lớn trên đỉnh
    R(c, fx - 5, 9, 13, 6, '#2B2118');
    R(c, fx - 4, 10, 11, 4, '#FFF9C4');
    R(c, fx - 3, 11, 2, 2, '#FFFFFF'); R(c, fx + 1, 11, 2, 2, '#FFFFFF'); R(c, fx + 4, 11, 2, 2, '#FFFFFF');
  }
  // Sân cỏ xanh & hàng khán đài lộ phía trên
  R(c, 542, 26, 138, 16, '#2E7D32');
  R(c, 542, 32, 138, 1, '#FFFFFF'); // Đường biên sân cỏ
  R(c, 560, 27, 102, 5, '#455A64'); // Khán đài đối diện
  // Khán giả chấm sắc màu trên khán đài
  var fanCols = ['#E0452B','#F4B93B','#FFFFFF','#38BDF8','#EF4444'];
  for (var fxi = 562; fxi < 660; fxi += 3) {
    R(c, fxi, 28 + (fxi % 2), 2, 2, fanCols[fxi % fanCols.length]);
  }
  // Mái vòm khán đài A đúc hoa văn Trống Đồng Đông Sơn (ánh đồng-đỏ son — QĐ 231)
  R(c, 538, 34, 146, 8, '#E6EEF5');
  R(c, 542, 31, 138, 4, '#9A631B'); // Mái vòm đồng cổ Trống Đồng
  R(c, 544, 32, 134, 1, '#F3C969'); // Chỉ vàng đồng ánh kim
  for (var tdm = 548; tdm < 672; tdm += 12) {
    R(c, tdm, 33, 6, 1, '#B8291E'); // Họa tiết Chim Lạc & Mặt Trời Trống Đồng
  }
  R(c, 538, 34, 146, 2, '#B8291E'); // Viền đỏ son biểu tượng SVĐ Trống Đồng
  R(c, 538, 41, 146, 2, '#2B2118');
  // Khối mặt tiền khán đài A & cổng chính
  R(c, 540, 43, 142, 25, '#EEF2F5');
  R(c, 540, 43, 2, 25, '#2B2118'); R(c, 680, 43, 2, 25, '#2B2118');
  // Các trụ vòm xanh-trắng
  for (var sx = 548; sx <= 668; sx += 15) {
    R(c, sx, 43, 4, 25, '#2563EB');
    R(c, sx + 1, 43, 1, 25, '#60A5FA');
  }
  // Bảng hiệu lớn "SVD THONG NHAT" chính giữa
  R(c, 578, 44, 66, 9, '#1B3B73');
  R(c, 579, 45, 64, 7, '#1D4ED8');
  R(c, 581, 47, 60, 2, '#FFE066'); // Chữ vàng nổi bật
  // Cổng vào sân cỏ & bảng tỷ số
  R(c, 594, 54, 34, 14, '#2B2118');
  R(c, 596, 56, 30, 12, '#2E7D32');
  R(c, 606, 59, 10, 9, '#1B4D21');
  // Quả bóng pixel trang trí trên cổng
  E(c, 611, 56, 3, 3, '#FFFFFF'); R(c, 611, 56, 1, 1, '#2B2118');

  // ---- 7. CHÙA VIỆT NAM CỔ KÍNH HÙNG VĨ (x: 688..856, y: 4..68) — 3 LỚP: CÂY XANH XA + CHÙA MỘT CỘT + TAM QUAN + CÂY ĐA (QĐ 230) ----
  // Lớp 1A: Rặng cây xanh xa mướt mắt bao quanh khuôn viên chùa
  for (var txp = 690; txp <= 852; txp += 11) {
    var th = 14 + ((txp * 7) % 9);
    E(c, txp + 4, 64 - th, 9, 7, '#2A6338');
    E(c, txp + 3, 62 - th, 7, 5, '#3C8547');
    E(c, txp + 5, 60 - th, 4, 3, '#55A45C');
  }
  R(c, 688, 58, 168, 10, '#2A6338');

  // Lớp 1B (Trái hậu cảnh): Bảo Tháp 7 tầng mái đao cong đỏ-vàng cao vút (x: 702..734)
  var px = 704;
  R(c, px + 14, 4, 2, 6, '#F4B93B'); // Đỉnh tháp vàng
  R(c, px + 13, 6, 4, 1, '#FFF3B0');
  for (var pt = 0; pt < 7; pt++) {
    var py = 10 + pt * 7;
    var pw = 10 + pt * 3;
    var pLeft = px + 15 - Math.floor(pw / 2);
    R(c, pLeft - 3, py + 1, pw + 6, 3, '#C93424'); // Mái đao cong đỏ
    R(c, pLeft - 4, py, 3, 2, '#F4B93B');         // Đầu đao cong trái
    R(c, pLeft + pw + 1, py, 3, 2, '#F4B93B');    // Đầu đao cong phải
    R(c, pLeft, py + 4, pw, 4, '#F0C778');        // Thân tầng vàng
    R(c, pLeft + Math.floor(pw / 2) - 1, py + 5, 2, 2, '#3B2116');
  }

  // Lớp 1C (Phải hậu cảnh rõ nét): CHÙA MỘT CỘT (DIÊN HỰU TỰ) trên Hồ Sen (x: 806..854, y: 24..68)
  // Hồ sen xanh ngọc & bờ kè đá
  R(c, 806, 56, 48, 12, '#2B7A88');
  R(c, 808, 57, 44, 9, '#3FA3B0');
  R(c, 806, 66, 48, 2, '#CBD5E1'); // Bờ kè đá hồ sen
  // Lá sen xanh & hoa sen hồng nở trên mặt hồ
  E(c, 814, 62, 4, 2, '#3D8C40'); R(c, 813, 60, 2, 2, '#F472B6');
  E(c, 822, 64, 4, 2, '#2E7D32');
  E(c, 840, 62, 5, 2, '#3D8C40'); R(c, 840, 60, 2, 2, '#FBCFE8');
  E(c, 848, 64, 3, 2, '#2E7D32'); R(c, 847, 62, 2, 2, '#EC4899');
  // Trụ đá tròn duy nhất dựng giữa hồ (x: 827..833, y: 46..61) + hệ thống con sơn gỗ xòe đỡ đài sen
  R(c, 827, 46, 6, 15, '#94A3B8');
  R(c, 828, 46, 2, 15, '#E2E8F0'); // Ánh sáng trụ đá
  R(c, 825, 59, 10, 2, '#64748B'); // Chân đế trụ dưới mặt nước
  // Hệ thống cột chống (con sơn) xòe 2 bên
  R(c, 822, 44, 16, 2, '#6E3B23');
  R(c, 824, 46, 3, 2, '#5C2F1A'); R(c, 833, 46, 3, 2, '#5C2F1A');
  // Liên Hoa Đài vuông cổ kính + Mái cong 2 tầng đỏ vàng
  R(c, 820, 36, 20, 9, '#8C3B24');
  R(c, 822, 38, 16, 6, '#F5E1B8');
  R(c, 827, 39, 6, 5, isDark ? '#F5C469' : '#3B2116'); // Cửa điện thờ Chùa Một Cột
  // Mái tầng dưới
  R(c, 814, 32, 32, 4, '#B83224');
  R(c, 812, 31, 4, 2, '#F4B93B'); R(c, 844, 31, 4, 2, '#F4B93B');
  // Mái tầng trên & búp sen vàng trên đỉnh
  R(c, 819, 27, 22, 5, '#D13E2C');
  R(c, 817, 26, 4, 2, '#F4B93B'); R(c, 839, 26, 4, 2, '#F4B93B');
  R(c, 829, 23, 2, 4, '#F4B93B'); R(c, 828, 24, 4, 1, '#FFF3B0');

  // Lớp 2 (Trung cảnh): MẶT TIỀN CỔNG TAM QUAN HÙNG VĨ 2 TẦNG MÁI ĐAO CONG (x: 734..806, y: 18..68)
  // Khối tường Tam Quan lớn
  R(c, 738, 38, 64, 30, '#F5E1B8');
  R(c, 738, 38, 2, 30, '#2B2118'); R(c, 800, 38, 2, 30, '#2B2118');
  // Mái đao cong tầng 1 (rộng 76px)
  R(c, 732, 31, 76, 7, '#B83224');
  R(c, 732, 37, 76, 1, '#2B2118');
  R(c, 729, 29, 5, 3, '#F4B93B'); R(c, 806, 29, 5, 3, '#F4B93B'); // Đầu đao cong uốn lượn
  // Cổ lâu tầng 2 có cửa sổ tròn chữ Thọ
  R(c, 748, 25, 44, 6, '#F0C778');
  R(c, 766, 26, 8, 4, '#9E261B'); R(c, 768, 27, 4, 2, '#F4B93B');
  // Mái đao cong tầng 2 & Lưỡng long chầu nguyệt trên đỉnh nóc
  R(c, 742, 20, 56, 6, '#D13E2C');
  R(c, 739, 18, 5, 3, '#F4B93B'); R(c, 796, 18, 5, 3, '#F4B93B');
  R(c, 766, 16, 8, 4, '#F4B93B'); R(c, 769, 15, 2, 2, '#E0452B'); // Biểu tượng đỉnh mái chùa
  // 4 Cột gỗ đỏ sơn son thếp vàng cao lớn + chân tảng đá
  var pCols = [742, 756, 780, 794];
  for (var ci = 0; ci < pCols.length; ci++) {
    R(c, pCols[ci], 38, 4, 28, '#9E261B');
    R(c, pCols[ci] + 1, 38, 1, 28, '#D64535');
    R(c, pCols[ci] - 1, 66, 6, 2, '#CBD5E1');
  }
  // Cổng chính giữa uy nghiêm & 2 cổng phụ 2 bên
  R(c, 760, 44, 20, 24, '#2B2118');
  R(c, 762, 46, 16, 22, isDark ? '#F5C469' : '#4E2C1B');
  R(c, 766, 51, 8, 17, '#2B1910');
  R(c, 747, 50, 8, 18, '#3B2116'); // Cổng phụ trái
  R(c, 785, 50, 8, 18, '#3B2116'); // Cổng phụ phải
  // Bảng hoành phi sơn son thếp vàng nổi bật
  R(c, 759, 39, 22, 5, '#2B2118'); R(c, 760, 40, 20, 3, '#F4B93B'); R(c, 763, 41, 14, 1, '#9E261B');
  // Bậc tam cấp đá & Lư hương đồng lớn chính giữa sân chùa
  R(c, 758, 66, 24, 2, '#CBD5E1');
  R(c, 765, 59, 10, 7, '#7C4F2B'); R(c, 766, 58, 8, 2, '#F4B93B'); R(c, 764, 60, 2, 3, '#F4B93B'); R(c, 774, 60, 2, 3, '#F4B93B');

  // Lớp 3 (Tiền cảnh trái): CÂY ĐA CỔ THỤ TÁN RỘNG & RỄ PHỤ RỦ XUỐNG TRƯỚC CHÙA (x: 688..734, y: 24..68)
  // Thân cây đa xù xì & bệ rễ cổ thụ
  R(c, 706, 44, 10, 24, '#5C3A21');
  R(c, 708, 44, 3, 24, '#7C4F2B');
  R(c, 702, 62, 18, 6, '#4A2D18'); // Gốc đa bạnh rộng
  R(c, 698, 43, 26, 4, '#5C3A21'); // Cành lớn vươn ngang
  // Rễ phụ cây đa rủ xuống mềm mại
  R(c, 699, 46, 1, 14, '#7C4F2B');
  R(c, 703, 46, 1, 16, '#6E452A');
  R(c, 719, 46, 1, 15, '#7C4F2B');
  R(c, 723, 45, 1, 12, '#6E452A');
  // Tán lá Cây Đa cổ thụ dày nhiều tầng màu xanh mượt
  E(c, 711, 38, 22, 11, '#1B5E20');
  E(c, 701, 36, 13, 8, '#2E7D32');
  E(c, 721, 37, 13, 8, '#2E7D32');
  E(c, 711, 31, 17, 9, '#388E3C');
  E(c, 707, 29, 10, 5, '#4CAF50');
  E(c, 716, 30, 8, 4, '#66BB6A');
  // Đèn đá cổ nhỏ trước cổng phải
  R(c, 801, 59, 4, 9, '#94A3B8'); R(c, 800, 57, 6, 2, '#64748B'); R(c, 802, 60, 2, 2, isDark ? '#FFE08A' : '#E2E8F0');
}

/* ==================== 3. VỈA HÈ RỘNG + ĐẠI LỘ 2 LÀN + TAI NẠN TRÁI & DỐC CHUYỂN TIẾP BẾN BẠCH ĐẰNG ==================== */
function drawLeftAccidentZoneStatic(c, pal) {
  var isDark = pal.mode !== 'day';
  // Vệt phanh đen dài dẫn vào hiện trường va chạm bên trái (x: 10..62)
  c.save();
  c.globalAlpha = 0.34;
  R(c, 22, 107, 34, 1, '#111827');
  R(c, 24, 113, 30, 1, '#111827');
  R(c, 16, 137, 26, 1, '#111827');
  c.restore();

  // Mũi tên sơn trắng quay đầu U-Turn trên mặt đường tại nút phân luồng (x: 62..84, Làn 0 -> Làn 1)
  c.save();
  c.globalAlpha = 0.78;
  R(c, 68, 108, 14, 2, '#E2E8F0');
  R(c, 64, 110, 4, 24, '#E2E8F0');
  R(c, 68, 132, 14, 2, '#E2E8F0');
  R(c, 79, 130, 2, 6, '#E2E8F0');
  R(c, 81, 131, 3, 4, '#E2E8F0');
  R(c, 84, 132, 2, 2, '#E2E8F0');
  c.restore();

  // Xe 1 (Taxi vàng va chạm nhẹ nghiêng mũi sát tim đường x: 6..36, y: 108..126)
  R(c, 7, 123, 28, 3, 'rgba(18,14,10,0.45)');
  R(c, 6, 113, 30, 10, '#2B2118');
  R(c, 7, 114, 28, 8, '#FACC15');
  R(c, 12, 108, 16, 6, '#2B2118');
  R(c, 13, 109, 14, 5, '#FDE047');
  R(c, 15, 110, 5, 3, '#BAE6FD');
  R(c, 21, 110, 5, 3, '#E0F2FE');
  R(c, 17, 106, 6, 2, '#F8FAFC'); // Đèn nóc taxi
  R(c, 33, 117, 4, 3, '#94A3B8'); // Nắp capo hơi bật nhô lên
  E(c, 12, 123, 3.2, 3.2, '#18181B');
  E(c, 29, 123, 3.2, 3.2, '#18181B');

  // Xe 2 (Xe tay ga ngã nghiêng nhẹ va vào mũi taxi x: 26..44, y: 124..140)
  R(c, 25, 136, 18, 3, 'rgba(18,14,10,0.40)');
  R(c, 27, 128, 13, 6, '#2B2118');
  R(c, 28, 129, 11, 4, '#38BDF8');
  R(c, 29, 124, 5, 5, '#FFF8E6');
  R(c, 35, 125, 3, 3, '#3B424C');
  E(c, 29, 135, 2.8, 2.8, '#18181B');
  E(c, 39, 135, 2.8, 2.8, '#18181B');

  // Hàng rào đỏ-trắng "TAI NẠN / CẤM VÀO" chắn vỉa hè mép trái (x: 36..48, y: 78..95)
  R(c, 37, 81, 2, 15, '#475569');
  R(c, 45, 81, 2, 15, '#475569');
  R(c, 35, 82, 14, 5, '#2B2118');
  R(c, 36, 83, 12, 3, '#FFFFFF');
  R(c, 37, 83, 3, 3, '#DC2626');
  R(c, 43, 83, 3, 3, '#DC2626');

  // Biển tam giác cảnh báo (!) bên cạnh hàng rào (x: 42, y: 74)
  R(c, 41, 74, 1, 9, '#334155');
  R(c, 38, 70, 7, 5, '#2B2118');
  R(c, 39, 71, 5, 3, '#FACC15');
  R(c, 41, 71, 1, 2, '#DC2626');

  // Dãy 5 cọc tiêu cam-trắng xếp chéo chặn lòng đường bên trái (x: 42..50, y: 98..156)
  var cones = [[42, 98], [44, 112], [46, 126], [47, 140], [49, 153]];
  for (var ci = 0; ci < cones.length; ci++) {
    var cx = cones[ci][0], cy = cones[ci][1];
    R(c, cx - 2, cy + 4, 6, 2, '#2B2118');
    R(c, cx - 1, cy - 1, 4, 5, '#EA580C');
    R(c, cx, cy + 1, 2, 1, '#FFFFFF');
  }
  if (isDark) {
    c.save();
    c.globalAlpha = 0.20;
    E(c, 34, 118, 10, 7, '#F59E0B');
    c.restore();
  }
}

function drawPigBanSignUnit(c, x, topY, poleBotY, hasBollard) {
  // Cột sọc đỏ-trắng & bảng tròn biển báo Cấm Heo (🚫🐷)
  R(c, x, topY + 12, 2, Math.max(4, poleBotY - (topY + 12)), '#CBD5E1');
  for (var sy = topY + 14; sy < poleBotY; sy += 4) {
    R(c, x, sy, 2, 2, '#DC2626');
  }
  // Bảng phụ nhỏ phía dưới biển tròn
  R(c, x - 4, topY + 13, 10, 4, '#2B2118');
  R(c, x - 3, topY + 14, 8, 2, '#FFFBF1');
  R(c, x - 2, topY + 14, 2, 2, '#DC2626');
  R(c, x + 1, topY + 14, 3, 2, '#2B2118');

  // Viền tròn đỏ dày của biển báo Cấm
  E(c, x + 1, topY + 6, 6.2, 6.2, '#2B2118');
  E(c, x + 1, topY + 6, 5.4, 5.4, '#DC2626');
  E(c, x + 1, topY + 6, 3.6, 3.6, '#FFFBF1');
  // Mặt Heo Hồng mini bên trong biển
  R(c, x - 2, topY + 4, 6, 4, '#F596A8');
  R(c, x - 2, topY + 3, 2, 1, '#D96D85');
  R(c, x + 2, topY + 3, 2, 1, '#D96D85');
  R(c, x - 1, topY + 5, 1, 1, '#2B2118');
  R(c, x + 2, topY + 5, 1, 1, '#2B2118');
  R(c, x, topY + 6, 2, 1, '#FBC2CE');
  // Gạch chéo đỏ cấm 45 độ xuyên qua mặt Heo
  fbDrawLine(c, x - 3, topY + 2, x + 5, topY + 10, '#DC2626');
  fbDrawLine(c, x - 3, topY + 3, x + 4, topY + 10, '#B91C1C');

  // Hàng bollard thấp vàng-đen chặn vỉa hè (không chặn lòng đường)
  if (hasBollard) {
    R(c, x - 3, poleBotY + 1, 3, 9, '#2B2118');
    R(c, x - 2, poleBotY + 2, 1, 7, '#FACC15');
    R(c, x - 2, poleBotY + 4, 1, 2, '#18181B');
  }
}

function drawAvenueAndSidewalk(c, pal) {
  var isDark = pal.mode !== 'day';
  // Vỉa hè lát gạch rộng thoáng cho Chú Heo Mascot 24×20 đi dạo (x: 0..848, y: 68..96)
  R(c, 0, 68, 852, 28, '#DFCFB2');
  R(c, 0, 68, 852, 1, '#2B2118');
  for (var gx = 0; gx < 852; gx += 12) {
    R(c, gx, 69, 1, 25, 'rgba(43,33,24,0.12)');
  }
  R(c, 0, 77, 852, 1, 'rgba(43,33,24,0.10)');
  R(c, 0, 86, 852, 1, 'rgba(43,33,24,0.10)');
  // Bó vỉa vạch trắng-đen liền mạch tới đoạn thuôn Bến Bạch Đằng (x: 0..848, y: 94..96)
  for (var kx = 0; kx < 848; kx += 12) {
    R(c, kx, 94, 6, 2, '#F5F5F5');
    R(c, kx + 6, 94, 6, 2, '#2B2118');
  }
  // Sân gạch bông họa tiết Hội An nghệ thuật ngay trước cửa hàng Adidas (x: 242..282, y: 69..76 — QĐ 230)
  R(c, 242, 69, 40, 7, '#F5E8C8');
  R(c, 242, 69, 40, 1, '#C93424'); R(c, 242, 75, 40, 1, '#C93424');
  for (var mx = 244; mx < 280; mx += 6) {
    R(c, mx, 71, 4, 3, '#1D5AA6');
    R(c, mx + 1, 72, 2, 1, '#FFFBF1');
  }
  // Hàng cây xanh & đèn đường dọc vỉa hè
  var lampXs = [100, 208, 318, 408, 530, 686, 838];
  for (var li = 0; li < lampXs.length; li++) {
    var lx = lampXs[li];
    // Trụ đèn cổ điển
    R(c, lx, 44, 2, 26, '#3B424C');
    R(c, lx - 2, 44, 6, 2, '#3B424C');
    R(c, lx - 3, 46, 3, 3, isDark ? '#FFE891' : '#EAF2F8');
    R(c, lx + 2, 46, 3, 3, isDark ? '#FFE891' : '#EAF2F8');
    if (isDark) {
      c.save();
      c.globalAlpha = 0.24;
      E(c, lx + 1, 48, 10, 8, '#FFE08A');
      c.restore();
    }
  }

  // Đại lộ nhựa 2 làn đoạn phố chính (x: 0..760, y: 96..164)
  R(c, 0, 96, 760, 68, '#3B3C42');
  R(c, 0, 96, 760, 2, '#25262B');
  R(c, 0, 162, 760, 2, '#2B2118');
  // Đường vạch phân cách tim vàng đứt đoạn ở giữa (chừa khoảng mở x: 56..94 cho nút quay đầu!)
  for (var dx = 98; dx < 752; dx += 22) {
    R(c, dx, 129, 13, 2, '#F4C44E');
  }
  // Vạch dừng & vạch ngựa vằn đi bộ lớn trước Chợ Bến Thành (x: 452..484) & SVĐ (x: 598..626)
  var zXs = [452, 598];
  for (var zi = 0; zi < zXs.length; zi++) {
    for (var zy = 100; zy < 158; zy += 7) {
      R(c, zXs[zi], zy, 28, 4, '#E8E6DF');
    }
  }
  // Bục CSGT điều tiết giao thông tại giao lộ (x: 468, y: 125)
  R(c, 456, 125, 24, 9, '#2B2118');
  R(c, 457, 126, 22, 7, '#FFFFFF');
  R(c, 460, 126, 4, 7, '#D93B30');
  R(c, 471, 126, 4, 7, '#D93B30');

  // Vẽ hiện trường va chạm giao thông nhẹ & nút quay đầu ở mép trái (x: 0..92)
  drawLeftAccidentZoneStatic(c, pal);
}

/* ==================== 4. HAI BỜ SÔNG BẾN BẠCH ĐẰNG ↔ THỦ THIÊM (KHỚP CẢNH ĐỒNG BỘ 0 VẾT GHÉP) ==================== */
function drawBachDangRiverStatic(c, pal) {
  var isDark = pal.mode !== 'day';

  // Mặt nước Sông Sài Gòn chính bắt đầu đúng từ Bờ Kè Tây Bến Bạch Đằng (x: 890..1268, y: 56..164 — 0% che bên phải Chùa & vỉa hè!)
  R(c, 890, 56, 378, 26, pal.waterTop);
  R(c, 890, 82, 378, 40, pal.waterMid);
  R(c, 890, 122, 378, 42, pal.waterBot);
  // Bờ xa đối diện phía chân trời (x: 888..1268, y: 52..57)
  R(c, 888, 52, 380, 5, pal.mode === 'night' ? '#1B2E2A' : '#3C6E47');
  for (var tx = 896; tx < 1264; tx += 14) {
    E(c, tx, 51, 6, 3, pal.mode === 'night' ? '#243D36' : '#4D8A55');
  }

  // ---- ĐOẠN CHUYỂN TIẾP THUÔN GÓC CHỮ V BẾN BẠCH ĐẰNG ↔ CẦU BA SON (x: 760..896) ----
  // Thuôn mượt mép dưới mặt nhựa từ y=162 (x=760) lên y=138 (x=896) để nối liền vào Cầu Ba Son không vết cắt!
  for (var px = 760; px <= 896; px++) {
    var k = (px - 760) / 136;
    var ks = k * k * (3 - 2 * k);
    var roadBot = Math.round(162 - 24 * ks);
    // Mặt nước gợn sát chân bờ kè đường dẫn Cầu Ba Son (chỉ từ y >= roadBot + 6 trở xuống tới 164!)
    if (px < 890 && roadBot + 6 < 164) {
      R(c, px, roadBot + 6, 1, 164 - (roadBot + 6), pal.waterBot);
    }
    // Mặt đường dẫn thuôn mượt
    R(c, px, 96, 1, roadBot - 96, '#3B3C42');
    R(c, px, 96, 1, 2, px > 852 ? '#E8EFF5' : '#25262B');
    // Thành kè đá nghiêng & rêu xanh bám dưới mép đường tiếp xúc nước sông
    R(c, px, roadBot, 1, 3, '#CBD5E1');
    R(c, px, roadBot + 3, 1, 3, '#7C8894');
    R(c, px, roadBot + 6, 1, 2, '#3E6B48');
    R(c, px, roadBot + 8, 1, 1, 'rgba(15,23,42,0.45)');
    // Vạch tim đường vàng nâng mượt từ y=129 -> y=116
    var centerY = Math.round(129 - 13 * ks);
    if (((px - 760) % 20) < 11) {
      R(c, px, centerY, 1, 2, '#F4C44E');
    }
    // Bó vỉa thuôn & vạch dẫn chevron hướng lên cầu
    if (px >= 786 && px <= 874 && ((px - 786) % 14) < 3) {
      R(c, px, roadBot - 5, 2, 3, 'rgba(226,232,240,0.65)');
    }
  }

  // ---- BỜ TÂY: CÔNG VIÊN VEN SÔNG CHÙA ↔ QUẢNG TRƯỜNG BẾN BẠCH ĐẰNG ↔ BỜ KÈ SÀI GÒN (x: 846..896) ----
  // Nền đá lát quảng trường hòa liền vỉa hè phố (x: 846..892, y: 68..96)
  R(c, 846, 68, 46, 28, '#DFCFB2');
  R(c, 846, 68, 46, 1, '#2B2118');
  for (var kx2 = 848; kx2 < 890; kx2 += 12) {
    R(c, kx2, 94, 6, 2, '#F5F5F5');
    R(c, kx2 + 6, 94, 6, 2, '#2B2118');
  }
  // Trụ đá ranh giới khuôn viên Chùa Một Cột & Công viên ven sông + thảm cỏ xanh (x: 853..868)
  R(c, 853, 59, 3, 9, '#CBD5E1'); R(c, 852, 57, 5, 2, '#64748B'); R(c, 854, 55, 1, 2, '#F4B93B');
  R(c, 856, 65, 34, 3, '#3C8547');
  // Ghế đá công viên nhìn ra Sông Sài Gòn (x: 857..865, y: 63..68)
  R(c, 857, 64, 8, 2, '#8B5A2B'); R(c, 858, 66, 2, 2, '#64748B'); R(c, 862, 66, 2, 2, '#64748B');
  // Cây xanh công viên ven sông (x: 876, y: 47..67)
  R(c, 876, 56, 2, 11, '#5C3A21');
  E(c, 877, 52, 6, 5, '#2E7D32'); E(c, 875, 49, 4, 3, '#4CAF50');
  // Tường bờ kè đá Bờ Tây Sông Sài Gòn (x: 890..895, y: 66..96) + Lan can an toàn + Trụ neo Waterbus
  R(c, 890, 66, 4, 30, '#94A3B8');
  R(c, 890, 66, 2, 30, '#CBD5E1');
  R(c, 894, 66, 1, 30, '#2B2118');
  R(c, 890, 93, 4, 3, '#3E6B48'); // Rêu xanh chân kè sát mặt sông
  // Lan can thép an toàn dọc mép bờ sông (y: 63..68)
  R(c, 888, 63, 4, 1, '#E2E8F0');
  for (var rlY = 63; rlY < 94; rlY += 7) {
    R(c, 891, rlY, 1, 3, '#475569');
  }
  // 2 Trụ neo tàu Waterbus đen-vàng trên mép bờ kè Bến Bạch Đằng
  R(c, 890, 65, 3, 3, '#2B2118'); R(c, 891, 65, 1, 1, '#FACC15');
  R(c, 890, 90, 3, 3, '#2B2118'); R(c, 891, 90, 1, 1, '#FACC15');
  // Trạm chờ Saigon Waterbus mái cong đặt lùi gọn phía hậu quảng trường (x: 852..874, y: 48..66)
  R(c, 852, 50, 22, 4, '#2563EB');
  R(c, 854, 48, 18, 2, '#F4B93B');
  R(c, 855, 54, 2, 12, '#4B5563'); R(c, 869, 54, 2, 12, '#4B5563');
  R(c, 858, 59, 10, 5, '#FFF8E6');
  // Bậc/dốc lát đá sáng & lan can kính xanh dẫn liên hoàn lên Cầu Đi Bộ (x: 866..896)
  for (var rx = 866; rx <= 894; rx++) {
    var ru = (rx - 866) / 28;
    var rDeckY = Math.round(78 - ru * 6);
    R(c, rx, rDeckY, 1, 6, '#E8EFF5');
    R(c, rx, rDeckY + 6, 1, 1, '#2B2118');
    R(c, rx, rDeckY - 4, 1, 4, 'rgba(186,230,253,0.52)');
    R(c, rx, rDeckY - 5, 1, 1, isDark ? '#7DD3FC' : '#FFFFFF');
  }
  // Biển báo "CHỈ ĐI BỘ" (x: 879) & Cổng biển chỉ dẫn trên cao đầu Cầu Ba Son (x: 852)
  R(c, 879, 62, 1, 9, '#475569');
  E(c, 879, 60, 3.2, 3.2, '#1D4ED8');
  R(c, 879, 58, 1, 3, '#FFFFFF');
  // Khung cổng chỉ dẫn trên cao (Overhead Steel Gantry) nối nhịp phố -> Cầu Ba Son
  R(c, 850, 84, 2, 12, '#64748B');
  R(c, 850, 82, 42, 3, '#475569');
  R(c, 856, 80, 30, 5, '#15803D');
  R(c, 857, 81, 28, 3, '#16A34A');
  R(c, 859, 82, 18, 1, '#FFFFFF');
  R(c, 879, 82, 4, 1, '#FDE047');

  // ---- BỜ ĐÔNG: CÔNG VIÊN & QUẢNG TRƯỜNG THỦ THIÊM (x: 1262..1360) ----
  // Bờ kè đá bậc thang ven sông chỉ đỡ dưới chân cầu (KHÔNG cắt dọc ngang mặt đường 96..138)
  R(c, 1263, 76, 6, 20, '#8E8475');
  R(c, 1265, 76, 4, 20, '#A39989');
  R(c, 1262, 76, 1, 20, '#2B2118');
  R(c, 1263, 93, 6, 3, '#4E9A51');
  R(c, 1263, 139, 6, 25, '#8E8475');
  R(c, 1265, 139, 4, 25, '#A39989');
  R(c, 1262, 139, 1, 25, '#2B2118');
  R(c, 1263, 139, 6, 2, '#4E9A51');

  // Nền cỏ & lối dạo bộ lát đá Thủ Thiêm (y: 66..96)
  R(c, 1269, 66, 91, 30, '#4E9A51');
  R(c, 1269, 66, 91, 2, '#3F8446');
  R(c, 1269, 93, 91, 3, '#3F8446');
  R(c, 1269, 70, 91, 14, '#DFCFB2');
  for (var ptx = 1272; ptx < 1358; ptx += 8) {
    R(c, ptx, 72, 4, 4, '#E8DBC2');
    R(c, ptx + 4, 77, 4, 4, '#D2C0A0');
  }
  R(c, 1269, 70, 91, 1, '#2B2118');
  R(c, 1269, 84, 91, 1, '#2B2118');

  // Quảng trường đáp cong + 3 bậc tam cấp nối liền 100% Cầu Đi Bộ (x: 1266..1296) vào lối dạo bộ Thủ Thiêm
  R(c, 1280, 71, 16, 12, '#DFCFB2');
  R(c, 1280, 72, 10, 10, '#E8EFF5');
  R(c, 1282, 73, 8, 8, '#CBD5E1');
  for (var st = 0; st < 3; st++) {
    R(c, 1284 + st * 3, 73 + st, 2, 9 - st * 2, '#94A3B8');
    R(c, 1283 + st * 3, 73 + st, 1, 9 - st * 2, '#F1F5F9');
  }
  for (var erx = 1266; erx <= 1282; erx++) {
    var eru = (erx - 1266) / 16;
    var eDeckY = Math.round(72 + Math.pow(eru, 1.35) * 4);
    R(c, erx, eDeckY, 1, 5, '#E8EFF5');
    R(c, erx, eDeckY + 5, 1, 1, '#2B2118');
    R(c, erx, eDeckY - 4, 1, 4, 'rgba(186,230,253,0.48)');
    R(c, erx, eDeckY - 5, 1, 1, isDark ? '#7DD3FC' : '#FFFFFF');
  }
  // Trụ chốt đầu lan can Cầu Đi Bộ tại quảng trường đáp
  R(c, 1282, 70, 2, 7, '#64748B');
  R(c, 1282, 69, 2, 1, isDark ? '#FFE08A' : '#FFFFFF');

  // Thảm hoa nhiều màu dọc công viên Thủ Thiêm (y: 86..92)
  var ttFlowerClusters = [1274, 1304, 1340];
  for (var fi = 0; fi < ttFlowerClusters.length; fi++) {
    var fx0 = ttFlowerClusters[fi];
    R(c, fx0, 87, 14, 5, '#2E6B34');
    R(c, fx0 + 2, 88, 2, 2, '#E0452B');
    R(c, fx0 + 6, 89, 2, 2, '#F4C44E');
    R(c, fx0 + 10, 88, 2, 2, '#E11D48');
  }

  // Hàng cây 2 tầng tán đa dáng công viên Thủ Thiêm
  var ttTrees = [
    { x: 1298, h: 12, r: 7 },
    { x: 1320, h: 14, r: 8 },
    { x: 1348, h: 11, r: 7 }
  ];
  for (var ti = 0; ti < ttTrees.length; ti++) {
    var tr = ttTrees[ti];
    R(c, tr.x, 68 - tr.h, 3, tr.h, '#6E472B');
    E(c, tr.x + 1, 65 - tr.h, tr.r + 1, 6, '#2E6B34');
    E(c, tr.x + 1, 63 - tr.h, tr.r, 5, '#3B8242');
    E(c, tr.x, 61 - tr.h, Math.max(4, tr.r - 2), 3, '#56A859');
  }

  // Ghế công viên Thủ Thiêm hướng sông (x: 1303 & 1341)
  var ttBenches = [1303, 1341];
  for (var bi = 0; bi < ttBenches.length; bi++) {
    var bnx = ttBenches[bi];
    R(c, bnx, 78, 10, 2, '#8A5A36');
    R(c, bnx + 1, 80, 1, 3, '#2B2118');
    R(c, bnx + 8, 80, 1, 3, '#2B2118');
    R(c, bnx, 76, 10, 1, '#A67249');
  }

  // Đèn đường công viên Thủ Thiêm (tỏa ánh vàng ấm ban đêm)
  var ttLamps = [1296, 1326, 1354];
  for (var li = 0; li < ttLamps.length; li++) {
    var lpx = ttLamps[li];
    R(c, lpx, 55, 1, 15, '#475569');
    R(c, lpx - 1, 54, 3, 2, isDark ? '#FFE08A' : '#CBD5E1');
    if (isDark) {
      c.save();
      c.globalAlpha = 0.28;
      E(c, lpx, 55, 5, 4, '#FFE08A');
      c.restore();
    }
  }

  // Đại lộ Thủ Thiêm 2 làn khớp phẳng 100% đầu Cầu Ba Son (y: 96..138, đồng bộ màu gờ & nhựa)
  R(c, 1268, 96, 92, 42, '#3D3F47');
  R(c, 1268, 96, 92, 3, '#E8EFF5');
  R(c, 1268, 95, 92, 1, isDark ? '#FFE08A' : '#FFFFFF');
  R(c, 1268, 136, 92, 3, '#CBD5E1');
  R(c, 1268, 139, 92, 2, '#475569');
  for (var tdx = 1278; tdx < 1354; tdx += 20) {
    R(c, tdx, 116, 11, 2, '#F4C44E');
  }
  R(c, 1269, 99, 1, 37, 'rgba(43,33,24,0.32)'); // Khe co giãn mảnh 1px

  // Thảm cỏ & cụm hoa ven sông phía dưới bờ Đông (y: 141..164)
  R(c, 1269, 141, 91, 23, '#3F8446');
  R(c, 1269, 141, 91, 3, '#58A35C');
  R(c, 1284, 148, 16, 5, '#2E6B34');
  R(c, 1286, 149, 2, 2, '#F4C44E');
  R(c, 1292, 150, 2, 2, '#E0452B');
  R(c, 1326, 147, 16, 5, '#2E6B34');
  R(c, 1328, 148, 2, 2, '#E11D48');
  R(c, 1335, 149, 2, 2, '#F4C44E');

  // Cụm 2 cột Biển Báo "CẤM HEO" bên phải Thủ Thiêm (x: 1328 & x: 1335 — xe cộ dưới đường đi qua bình thường!)
  drawPigBanSignUnit(c, 1328, 48, 70, true);
  drawPigBanSignUnit(c, 1336, 70, 94, false);

  // ---- CẦU ĐI BỘ QUA SÔNG SÀI GÒN (Tầng trên x: 890..1268, y: 54..76 — CHỈ ĐI BỘ) ----
  var pPiers = [948, 1028, 1130, 1210];
  for (var pi = 0; pi < pPiers.length; pi++) {
    R(c, pPiers[pi], 70, 5, 16, '#A7B5C4');
    R(c, pPiers[pi], 70, 1, 16, '#E2E8F0');
  }
  for (var pbx = 890; pbx <= 1268; pbx++) {
    var u = (pbx - 890) / 378;
    var deckY = Math.round(72 - Math.sin(u * Math.PI) * 5);
    var archWave = Math.abs(Math.sin(u * Math.PI * 2));
    var archY = Math.round(deckY - 6 - archWave * 9);
    R(c, pbx, deckY, 1, 5, '#E8EFF5');
    R(c, pbx, deckY + 5, 1, 1, '#2B2118');
    R(c, pbx, deckY + 1, 1, 2, '#CBD5E1');
    R(c, pbx, archY, 1, 2, isDark ? '#7DD3FC' : '#FFFFFF');
    if (pbx % 8 === 0) {
      R(c, pbx, archY + 2, 1, deckY - archY - 2, 'rgba(255,255,255,0.65)');
    }
    if (isDark && pbx % 10 === 0) {
      R(c, pbx, deckY - 1, 2, 1, '#FFE08A');
    }
  }

  // ---- CẦU BA SON (THỦ THIÊM 2) DÂY VĂNG TRẮNG (x: 888..1270, y: 96..138 — KHỚP 100% ĐƯỜNG DẪN) ----
  R(c, 962, 136, 7, 16, '#7C8E9E');
  R(c, 1074, 136, 12, 18, '#7C8E9E');
  R(c, 1192, 136, 7, 16, '#7C8E9E');
  R(c, 892, 96, 378, 42, '#3D3F47');
  R(c, 892, 96, 378, 3, '#E8EFF5');
  R(c, 892, 95, 378, 1, isDark ? '#FFE08A' : '#FFFFFF');
  R(c, 892, 136, 378, 3, '#CBD5E1');
  R(c, 892, 139, 378, 2, '#475569');
  for (var bdx = 898; bdx < 1262; bdx += 20) {
    R(c, bdx, 116, 11, 2, '#F4C44E');
  }
  for (var py = 10; py <= 96; py++) {
    var pr = (96 - py) / 86;
    var pxMain = Math.round(1078 + pr * 18);
    var pwMain = Math.max(3, Math.round(8 - pr * 3.5));
    R(c, pxMain, py, pwMain, 1, '#FFFFFF');
    R(c, pxMain + pwMain - 1, py, 1, 1, '#9EB0C2');
  }
  var cableCol = isDark ? '#FFE8A3' : '#F4F8FC';
  var leftTargets = [916, 940, 964, 988, 1012, 1036, 1058];
  for (var cl = 0; cl < leftTargets.length; cl++) {
    var anchorY = 16 + cl * 9;
    var anchorX = Math.round(1078 + ((96 - anchorY) / 86) * 18);
    fbDrawLine(c, anchorX, anchorY, leftTargets[cl], 96, cableCol);
  }
  var rightTargets = [1106, 1130, 1154, 1178, 1202, 1226, 1250];
  for (var cr = 0; cr < rightTargets.length; cr++) {
    var rAnchorY = 16 + cr * 9;
    var rAnchorX = Math.round(1082 + ((96 - rAnchorY) / 86) * 18);
    fbDrawLine(c, rAnchorX, rAnchorY, rightTargets[cr], 96, cableCol);
  }
}

/* ==================== 5. HOẠT CẢNH ĐỘNG 60FPS: ĐỘI XE TO BỰ + CSGT 12×22 + TÀU LỚN ==================== */
function drawTrafficPolice(c, x, y, t) {
  var wave = Math.sin(t * 5.2) > 0;
  // Bóng tiếp xúc
  R(c, x - 5, y + 1, 11, 2, 'rgba(43,33,24,0.4)');
  // Giày & quần đồng phục vàng cát CSGT (to rõ 12×22)
  R(c, x - 4, y - 7, 3, 8, '#2B2118'); R(c, x - 3, y - 6, 2, 6, '#C7A23A');
  R(c, x + 1, y - 7, 3, 8, '#2B2118'); R(c, x + 1, y - 6, 2, 6, '#C7A23A');
  R(c, x - 4, y - 1, 3, 2, '#1F1A17'); R(c, x + 1, y - 1, 3, 2, '#1F1A17');
  // Áo CSGT vàng rực có viền + dây chéo nâu + thắt lưng
  R(c, x - 5, y - 15, 10, 9, '#2B2118');
  R(c, x - 4, y - 14, 8, 7, '#F4D059');
  R(c, x - 4, y - 14, 8, 2, '#FFE484');
  R(c, x - 3, y - 14, 2, 6, '#7A4B2A'); // Dây chéo
  R(c, x - 4, y - 9, 8, 2, '#5C3A21');  // Thắt lưng da
  R(c, x - 1, y - 9, 2, 2, '#F4B93B');  // Khóa thắt lưng
  // Đầu & Mũ kê-pi vàng viền đỏ to rõ
  R(c, x - 4, y - 20, 8, 5, '#2B2118');
  R(c, x - 3, y - 19, 6, 4, '#FFD5B5');
  R(c, x - 2, y - 18, 1, 1, '#2B2118'); R(c, x + 1, y - 18, 1, 1, '#2B2118');
  R(c, x - 5, y - 23, 10, 3, '#2B2118');
  R(c, x - 4, y - 22, 8, 2, '#E8C048');
  R(c, x - 3, y - 20, 6, 1, '#C92A22'); // Dải đỏ mũ kê-pi
  // Tay trái chống hông, tay phải giơ gậy chỉ huy trắng-đỏ vẫy nhịp nhàng
  R(c, x - 6, y - 13, 2, 4, '#F4D059');
  if (wave) {
    R(c, x + 5, y - 17, 3, 5, '#F4D059');
    R(c, x + 7, y - 24, 2, 8, '#FFFFFF');
    R(c, x + 7, y - 22, 2, 3, '#E0452B');
    R(c, x + 7, y - 17, 2, 2, '#2B2118');
  } else {
    R(c, x + 5, y - 13, 4, 3, '#F4D059');
    R(c, x + 9, y - 13, 7, 2, '#FFFFFF');
    R(c, x + 12, y - 13, 3, 2, '#E0452B');
  }
}

function drawWheel(c, cx, cy, r) {
  E(c, cx, cy, r, r, '#18181B');
  E(c, cx, cy, Math.max(1, r - 1.5), Math.max(1, r - 1.5), '#94A3B8');
  R(c, cx, cy, 1, 1, '#18181B');
}

function drawVehicle(c, v, t, isDark) {
  var x = Math.round(v.x), y = Math.round(v.y), dir = v.dir;
  c.save();
  if (dir < 0) {
    c.translate(x + v.w / 2, 0);
    c.scale(-1, 1);
    c.translate(-(x + v.w / 2), 0);
  }
  // Bóng gầm xe đậm
  R(c, x + 2, y + v.h - 2, v.w - 4, 3, 'rgba(18,14,10,0.45)');

  if (v.kind === 'moto') {
    // Xe máy Việt Nam to rõ (22×16) + người lái đội mũ bảo hiểm
    drawWheel(c, x + 4, y + 12, 3.2);
    drawWheel(c, x + 17, y + 12, 3.2);
    // Thân & yếm xe viền đậm
    R(c, x + 3, y + 7, 15, 5, '#2B2118');
    R(c, x + 4, y + 8, 13, 3, v.col);
    R(c, x + 14, y + 4, 4, 6, v.col); // Yếm trước
    R(c, x + 15, y + 2, 2, 3, '#3B424C'); // Tay lái
    R(c, x + 18, y + 5, 2, 2, '#FFF59D'); // Đèn pha
    R(c, x + 2, y + 8, 2, 2, '#EF4444');  // Đèn hậu
    // Người lái áo khoác & mũ bảo hiểm
    R(c, x + 7, y + 3, 6, 6, '#2B2118');
    R(c, x + 8, y + 4, 4, 4, v.riderCol);
    R(c, x + 8, y - 2, 5, 5, '#2B2118');
    R(c, x + 9, y - 1, 4, 3, v.helmCol);
    R(c, x + 11, y + 1, 2, 2, '#FFD5B5'); // Mặt
    if (isDark) R(c, x + 20, y + 4, 8, 4, 'rgba(255,232,140,0.38)');
  } else if (v.kind === 'car') {
    // Xe hơi Sedan/SUV to rõ (40×20)
    R(c, x + 1, y + 7, 38, 10, '#2B2118');
    R(c, x + 2, y + 8, 36, 8, v.col);
    R(c, x + 2, y + 8, 36, 2, 'rgba(255,255,255,0.22)'); // Viền sáng thân trên
    // Mui & kính chắn gió
    R(c, x + 8, y + 1, 21, 7, '#2B2118');
    R(c, x + 9, y + 2, 19, 6, v.col);
    R(c, x + 11, y + 3, 7, 4, '#BAE6FD'); // Kính sau
    R(c, x + 19, y + 3, 8, 4, '#E0F2FE'); // Kính trước phản sáng
    R(c, x + 18, y + 9, 3, 1, '#2B2118'); // Tay nắm cửa
    // Đèn pha & đèn hậu
    R(c, x + 36, y + 10, 3, 3, '#FEF08A');
    R(c, x + 1, y + 10, 3, 3, '#EF4444');
    // 2 Bánh xe lớn có vành bạc
    drawWheel(c, x + 9, y + 16, 4);
    drawWheel(c, x + 30, y + 16, 4);
    if (isDark) R(c, x + 39, y + 8, 12, 7, 'rgba(255,232,140,0.30)');
  } else if (v.kind === 'police') {
    // Xe Cảnh Sát Giao Thông to bự (40×20) nháy đèn Xanh-Đỏ rực rỡ
    R(c, x + 1, y + 7, 38, 10, '#2B2118');
    R(c, x + 2, y + 8, 36, 8, '#F8FAFC');
    R(c, x + 2, y + 11, 36, 3, '#1D4ED8'); // Sọc xanh CSGT nổi bật
    R(c, x + 16, y + 12, 8, 1, '#FDE047'); // Huy hiệu vàng
    R(c, x + 8, y + 1, 22, 7, '#2B2118');
    R(c, x + 9, y + 2, 20, 6, '#F8FAFC');
    R(c, x + 11, y + 3, 7, 4, '#93C5FD');
    R(c, x + 19, y + 3, 8, 4, '#BFDBFE');
    R(c, x + 36, y + 10, 3, 3, '#FEF08A');
    R(c, x + 1, y + 10, 3, 3, '#EF4444');
    drawWheel(c, x + 9, y + 16, 4);
    drawWheel(c, x + 30, y + 16, 4);
    // Thanh đèn còi ưu tiên chớp luân phiên Xanh / Đỏ
    var blink = Math.floor(t * 10) % 2 === 0;
    R(c, x + 14, y - 2, 5, 3, blink ? '#38BDF8' : '#1E3A8A');
    R(c, x + 19, y - 2, 5, 3, blink ? '#991B1B' : '#EF4444');
    c.globalAlpha = 0.42;
    E(c, blink ? x + 16 : x + 22, y - 1, 9, 6, blink ? '#38BDF8' : '#EF4444');
    c.globalAlpha = 1;
  } else if (v.kind === 'truck') {
    // Xe tải thùng lớn (52×24)
    R(c, x + 1, y + 1, 34, 18, '#2B2118');
    R(c, x + 2, y + 2, 32, 16, '#E2E8F0'); // Thùng hàng bạc lớn
    R(c, x + 2, y + 2, 32, 3, '#F8FAFC');
    for (var tx = x + 6; tx < x + 32; tx += 5) R(c, tx, y + 5, 1, 12, '#94A3B8');
    // Cabin đầu xe
    R(c, x + 35, y + 5, 16, 14, '#2B2118');
    R(c, x + 36, y + 6, 14, 12, v.col);
    R(c, x + 41, y + 7, 8, 5, '#BAE6FD'); // Kính cabin
    R(c, x + 48, y + 14, 3, 3, '#FEF08A'); // Đèn pha
    R(c, x + 1, y + 14, 2, 3, '#EF4444');
    drawWheel(c, x + 11, y + 19, 4.5);
    drawWheel(c, x + 43, y + 19, 4.5);
    if (isDark) R(c, x + 51, y + 12, 12, 7, 'rgba(255,232,140,0.30)');
  } else if (v.kind === 'bus') {
    // Xe buýt Sài Gòn to bự (66×25)
    R(c, x + 1, y + 1, 64, 20, '#2B2118');
    R(c, x + 2, y + 2, 62, 18, '#2563EB');
    R(c, x + 2, y + 2, 62, 2, '#60A5FA'); // Mái sáng
    R(c, x + 2, y + 12, 62, 4, '#FFFFFF'); // Sọc trắng biểu tượng
    R(c, x + 2, y + 16, 62, 4, '#1D4ED8');
    // 7 Cửa sổ lớn sáng đèn
    for (var bx = x + 5; bx < x + 54; bx += 7) {
      R(c, bx, y + 5, 5, 6, isDark ? '#FFE891' : '#DBEAFE');
      R(c, bx, y + 5, 5, 1, '#1E3A8A');
    }
    // Kính lái phía trước & bảng tuyến
    R(c, x + 56, y + 5, 7, 7, '#BFDBFE');
    R(c, x + 57, y + 3, 5, 2, '#FDE047'); // Đèn số tuyến 01
    R(c, x + 62, y + 15, 3, 3, '#FEF08A');
    R(c, x + 1, y + 15, 2, 3, '#EF4444');
    drawWheel(c, x + 14, y + 20, 4.8);
    drawWheel(c, x + 51, y + 20, 4.8);
    if (isDark) R(c, x + 65, y + 13, 14, 8, 'rgba(255,232,140,0.30)');
  } else if (v.kind === 'container') {
    // Xe Container đầu kéo khổng lồ (82×28)
    R(c, x + 1, y + 1, 58, 19, '#2B2118');
    R(c, x + 2, y + 2, 56, 17, v.col); // Thùng container dài
    R(c, x + 2, y + 2, 56, 2, 'rgba(255,255,255,0.22)');
    for (var cx = x + 6; cx < x + 56; cx += 5) R(c, cx, y + 4, 2, 14, 'rgba(0,0,0,0.20)');
    // Khung rơ-moóc thép
    R(c, x + 1, y + 20, 62, 3, '#334155');
    // Đầu kéo lớn màu đỏ
    R(c, x + 60, y + 5, 21, 18, '#2B2118');
    R(c, x + 61, y + 6, 19, 16, '#DC2626');
    R(c, x + 61, y + 6, 19, 2, '#F87171');
    R(c, x + 68, y + 8, 10, 6, '#BAE6FD'); // Kính đầu kéo
    R(c, x + 78, y + 17, 3, 3, '#FEF08A'); // Đèn pha lớn
    // 3 Trục bánh xe lớn
    drawWheel(c, x + 10, y + 23, 4.8);
    drawWheel(c, x + 21, y + 23, 4.8);
    drawWheel(c, x + 71, y + 23, 4.8);
    if (isDark) R(c, x + 81, y + 15, 14, 8, 'rgba(255,232,140,0.32)');
  }
  // Đèn xi-nhan rẽ quay đầu nhấp nháy cam khi xe đang đổi làn trước hiện trường tai nạn trái
  if (v.turning && Math.floor(t * 9) % 2 === 0) {
    R(c, x + v.w - 3, y + Math.max(4, v.h - 7), 3, 3, '#F59E0B');
    c.globalAlpha = 0.45;
    E(c, x + v.w - 2, y + Math.max(5, v.h - 6), 5, 4, '#FDE047');
    c.globalAlpha = 1;
  }
  c.restore();
}

function drawRiverBoat(c, b, t, isDark) {
  var x = Math.round(b.x), y = Math.round(b.y);
  var bob = Math.round(Math.sin(t * 2.4 + b.phase) * 0.9);
  y += bob;
  c.save();
  if (b.dir < 0) {
    c.translate(x + b.w / 2, 0);
    c.scale(-1, 1);
    c.translate(-(x + b.w / 2), 0);
  }
  // Vệt sóng trắng rẽ nước phía sau đuôi tàu
  var wake = Math.floor(t * 6) % 2;
  R(c, x - 14, y + b.h - 3, 13, 2, 'rgba(255,255,255,0.65)');
  R(c, x - 9 - wake * 2, y + b.h, 9, 1, 'rgba(255,255,255,0.42)');

  if (b.kind === 'cruise') {
    // Tàu du lịch 2 tầng cỡ lớn (68×22)
    R(c, x + 2, y + 12, 58, 9, '#2B2118');
    R(c, x + 3, y + 13, 56, 7, '#F8FAFC');
    R(c, x + 59, y + 14, 7, 5, '#F8FAFC'); // Mũi tàu
    R(c, x + 2, y + 18, 63, 3, '#B91C1C'); // Đáy đỏ
    R(c, x + 9, y + 5, 44, 8, '#2B2118');
    R(c, x + 10, y + 6, 42, 7, '#FFF8E6'); // Tầng 2
    R(c, x + 7, y + 2, 48, 4, '#D97706'); // Mái vòm vàng
    for (var wx = x + 13; wx < x + 49; wx += 6) {
      R(c, wx, y + 8, 4, 4, isDark ? '#FFE066' : '#60A5FA');
      R(c, wx, y + 14, 4, 3, isDark ? '#FFE066' : '#3B82F6');
    }
  } else if (b.kind === 'waterbus') {
    // Saigon Waterbus cỡ lớn (54×20)
    R(c, x + 1, y + 9, 45, 9, '#2B2118');
    R(c, x + 2, y + 10, 43, 7, '#F4B93B');
    R(c, x + 45, y + 12, 7, 5, '#F4B93B');
    R(c, x + 6, y + 4, 34, 6, '#FFFFFF');
    for (var wbx = x + 9; wbx < x + 36; wbx += 6) {
      R(c, wbx, y + 5, 4, 4, isDark ? '#FFE891' : '#38BDF8');
    }
  } else {
    // Tàu chở hàng / Sà lan container khổng lồ (78×24)
    R(c, x + 1, y + 12, 68, 10, '#2B2118');
    R(c, x + 2, y + 13, 66, 8, '#475569');
    R(c, x + 68, y + 15, 8, 6, '#475569');
    R(c, x + 2, y + 19, 73, 3, '#991B1B');
    // Cabin lái lớn phía sau
    R(c, x + 4, y + 3, 13, 10, '#2B2118');
    R(c, x + 5, y + 4, 11, 9, '#F8FAFC');
    R(c, x + 9, y + 6, 6, 4, '#93C5FD');
    // 3 Khối container lớn trên sà lan
    R(c, x + 20, y + 5, 15, 8, '#EA580C');
    R(c, x + 36, y + 5, 15, 8, '#2563EB');
    R(c, x + 52, y + 6, 14, 7, '#16A34A');
  }
  c.restore();
}

function drawBridgePedestrians(c, pedestrians, t) {
  for (var i = 0; i < pedestrians.length; i++) {
    var p = pedestrians[i];
    var px = Math.round(p.x);
    var u = Math.max(0, Math.min(1, (px - 890) / 378));
    var deckY = Math.round(72 - Math.sin(u * Math.PI) * 5);
    var step = Math.floor(t * 7 + i) % 2;
    // Bóng & người đi bộ 2 chiều trên Cầu Đi Bộ
    R(c, px - 1, deckY - 1, 4, 1, 'rgba(43,33,24,0.3)');
    R(c, px, deckY - 4 + step, 1, 3, '#1E293B');
    R(c, px + 2, deckY - 4 + (1 - step), 1, 3, '#1E293B');
    R(c, px - 1, deckY - 8, 5, 4, p.shirt);
    R(c, px, deckY - 11, 3, 3, '#FFD5B5');
    R(c, px, deckY - 12, 3, 1, p.hair);
  }
}

// Hàm vẽ Lá Cờ Đỏ Sao Vàng Việt Nam cỡ lớn bay phấp phới 60fps trên SVĐ Thống Nhất (QĐ 230)
function drawWavingVietnamFlag(c, x, y, w, h, poleH, t, withStar) {
  // Cột cờ thép sáng & quả cầu vàng trên đỉnh
  R(c, x - 1, y - 1, 2, poleH + 1, '#94A3B8');
  R(c, x - 1, y - 1, 1, poleH, '#F8FAFC');
  R(c, x - 2, y - 3, 3, 3, '#F4B93B');
  // Thân lá cờ đỏ uốn lượn theo sóng sin 60fps
  for (var dx = 0; dx < w; dx++) {
    var phase = t * 6.5 - dx * 0.28;
    var wave = Math.sin(phase);
    var amp = (dx / w) * 2.4;
    var dy = Math.round(wave * amp);
    var col = wave > 0.45 ? '#EF4444' : (wave < -0.45 ? '#B91C1C' : '#DA251D');
    R(c, x + 1 + dx, y + dy, 1, h, col);
    // Viền mảnh sắc nét trên/dưới lá cờ
    R(c, x + 1 + dx, y + dy, 1, 1, '#991B1B');
  }
  if (withStar) {
    // Ngôi sao vàng 5 cánh sắc nét giữa lá cờ, lượn theo đúng sóng tại tâm lá cờ
    var cx = x + 1 + Math.floor(w / 2);
    var midWave = Math.sin(t * 6.5 - (w / 2) * 0.28);
    var cy = y + Math.floor(h / 2) + Math.round(midWave * 1.2);
    if (w >= 20) {
      // Ngôi sao 5 cánh cỡ lớn (9×9px) sắc bén
      c.save();
      c.fillStyle = '#FFFF00';
      c.beginPath();
      for (var spi = 0; spi < 10; spi++) {
        var r = spi % 2 === 0 ? 4.8 : 2.0;
        var ang = -Math.PI / 2 + (spi * Math.PI) / 5;
        var sx = Math.round(cx + Math.cos(ang) * r);
        var sy = Math.round(cy + Math.sin(ang) * r);
        if (spi === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
      }
      c.closePath();
      c.fill();
      // Củng cố tâm sao rõ nét từng pixel
      R(c, cx - 1, cy - 1, 3, 3, '#FFFF00');
      R(c, cx, cy - 4, 1, 2, '#FFFF00');
      c.restore();
    } else {
      // Ngôi sao nhỏ cho cờ phụ 2 bên cánh
      R(c, cx, cy - 2, 1, 5, '#FFFF00');
      R(c, cx - 2, cy, 5, 1, '#FFFF00');
      R(c, cx - 1, cy - 1, 3, 3, '#FFFF00');
    }
  }
}

function drawLeftAccidentLiveFx(c, t, isDark) {
  // Đèn hazard 4 góc nhấp nháy luân phiên trên 2 xe tai nạn nhẹ bên trái (x: 6..42)
  var blink = Math.floor(t * 4.5) % 2 === 0;
  if (blink) {
    R(c, 7, 115, 2, 2, '#F59E0B'); R(c, 34, 115, 2, 2, '#F59E0B');
    R(c, 28, 128, 2, 2, '#F59E0B'); R(c, 38, 128, 2, 2, '#F59E0B');
    c.save();
    c.globalAlpha = isDark ? 0.42 : 0.25;
    E(c, 34, 117, 6, 4, '#FACC15');
    E(c, 37, 128, 5, 4, '#FACC15');
    c.restore();
  }
  // Làn khói tản nhiệt trắng xám bốc nhẹ từ nắp capo xe va chạm
  for (var si = 0; si < 3; si++) {
    var sp = (t * 0.8 + si * 0.33) % 1;
    c.save();
    c.globalAlpha = (1 - sp) * 0.48;
    R(c, 32 + Math.round(Math.sin(t * 2.2 + si) * 2), Math.round(115 - sp * 14), 3, 2, '#E2E8F0');
    c.restore();
  }
  // CSGT #2 điều tiết quay đầu tại nút phân luồng bên trái (x: 54, y: 95)
  drawTrafficPolice(c, 54, 95, t + 0.9);
}

function drawRiverArtProductionFx(c, t, pal) {
  var isDark = pal.mode !== 'day';
  // 1. Sương mù khí quyển & Hòa sắc chuyển vùng Phố <-> Bờ sông (x: 800..1360)
  c.save();
  c.globalAlpha = isDark ? 0.14 : 0.11;
  R(c, 810, 44, 548, 14, pal.mode === 'night' ? '#38BDF8' : (pal.mode === 'sunset' ? '#FDBA74' : '#E0F2FE'));
  c.restore();

  // 2. Bóng đổ gầm Cầu Ba Son & 4 trụ Cầu Đi Bộ lên mặt sông (clip gọn đúng lòng sông x >= 890, 0% tràn lên Chùa & vỉa hè)
  c.save();
  c.beginPath(); c.rect(890, 56, 378, 108); c.clip();
  c.globalAlpha = isDark ? 0.28 : 0.20;
  R(c, 892, 138, 376, 8, '#0F172A');
  var pPiers = [948, 1028, 1130, 1210];
  for (var pi = 0; pi < pPiers.length; pi++) {
    R(c, pPiers[pi] + 1, 84, 6, 8, '#0F172A');
    // Gợn sóng vòng tròn quanh chân trụ cầu
    var rw = ((t * 1.4 + pi * 0.25) % 1);
    c.save();
    c.globalAlpha = (1 - rw) * 0.42;
    R(c, pPiers[pi] - Math.round(rw * 4), 85 + Math.round(rw), 6 + Math.round(rw * 8), 1, pal.waterGlint);
    c.restore();
  }

  // 3. Phản chiếu tháp Cầu Ba Son & dãy đèn sông rung theo sóng nước
  c.globalAlpha = isDark ? 0.34 : 0.22;
  for (var ry = 80; ry < 158; ry += 3) {
    var waveShift = Math.round(Math.sin(t * 2.8 + ry * 0.45) * 2.2);
    // Phản chiếu tháp trụ Cầu Ba Son (x ~ 1084)
    if (ry > 138) {
      R(c, 1082 + waveShift, ry, 7, 1, isDark ? '#FFE08A' : '#E2E8F0');
    }
    // Phản chiếu dãy đèn Cầu Đi Bộ & Bến Bạch Đằng dưới sông (y: 78..95)
    if (ry >= 78 && ry <= 94) {
      for (var glx = 908; glx < 1252; glx += 34) {
        R(c, glx + waveShift, ry, 5, 1, pal.waterGlint);
      }
    }
  }
  c.restore();

  // 4. Đèn cảnh báo chớp vàng trên đỉnh cụm biển Cấm Heo bên phải (x: 1328 & 1336) & đèn cổng Gantry (x: 871)
  if (Math.floor(t * 3.6) % 2 === 0) {
    R(c, 1328, 46, 2, 2, '#F59E0B');
    R(c, 1336, 68, 2, 2, '#F59E0B');
    c.save();
    c.globalAlpha = isDark ? 0.38 : 0.20;
    E(c, 1329, 47, 5, 4, '#FDE047');
    c.restore();
  }
  if (isDark) {
    c.save();
    c.globalAlpha = 0.22;
    E(c, 871, 82, 16, 4, '#22C55E');
    c.restore();
  }

  // 5. Lá xanh bay nhẹ ở rặng cây Thủ Thiêm (x: 1272..1355)
  for (var lf = 0; lf < 3; lf++) {
    var lt = (t * 0.35 + lf * 0.34) % 1;
    var lx2 = 1280 + lf * 28 + Math.round(Math.sin(t * 2 + lf) * 5);
    var ly2 = Math.round(54 + lt * 22);
    R(c, lx2, ly2, 2, 1, '#86EFAC');
  }
}

function drawSaigonLiveTrafficAndRiver(c, t, pal, vehicles, boats, pedestrians, pigState, drawPigFn) {
  var isDark = pal.mode !== 'day';

  // 1. Khói nồi Phở bốc lên (x: 74, y: 55) & Khói hương Chùa cổ kính (x: 770, y: 57)
  for (var si = 0; si < 3; si++) {
    var st = (t * 0.9 + si * 0.33) % 1;
    c.save();
    c.globalAlpha = (1 - st) * 0.55;
    R(c, 73 + Math.round(Math.sin(t * 2.5 + si) * 2), Math.round(55 - st * 14), 3, 2, '#FFFDF7');
    R(c, 769 + Math.round(Math.sin(t * 2.0 + si * 1.3) * 2), Math.round(57 - st * 16), 2, 2, '#F1F5F9');
    c.restore();
  }

  // 2. Cờ đỏ sao vàng Việt Nam CỠ LỚN bay phấp phới đầy tự hào trên SVĐ Thống Nhất (QĐ 230)
  drawWavingVietnamFlag(c, 608, 3, 26, 17, 25, t, true);
  drawWavingVietnamFlag(c, 558, 12, 12, 8, 16, t + 0.8, true);
  drawWavingVietnamFlag(c, 658, 12, 12, 8, 16, t + 1.5, true);

  // 3. Quầng đèn pha SVĐ Thống Nhất lấp lánh
  if (isDark) {
    c.save();
    c.globalAlpha = 0.22 + Math.sin(t * 2) * 0.04;
    var fls = [545, 577, 647, 679];
    for (var fli = 0; fli < fls.length; fli++) {
      E(c, fls[fli], 12, 10, 7, '#FFF9C4');
    }
    c.restore();
  }

  // 4. Hiệu ứng Art Production mặt sông, sương mù hòa sắc & sóng nước + người đi bộ trên Cầu Đi Bộ
  drawRiverArtProductionFx(c, t, pal);
  c.save();
  c.beginPath(); c.rect(760, 56, 508, 108); c.clip();
  for (var wi = 0; wi < 20; wi++) {
    var wx = 896 + ((wi * 43 + Math.floor(t * 9 * (wi % 2 ? 1 : -1))) % 364 + 364) % 364;
    var wy = 78 + (wi * 13) % 82;
    R(c, wx, wy, 8, 1, pal.waterGlint);
  }
  c.restore();
  if (pedestrians && pedestrians.length) {
    drawBridgePedestrians(c, pedestrians, t);
  }

  // 5. Nếu Heo đang đi bộ ở tầng trên (vỉa hè / Cầu Đi Bộ / Công viên Thủ Thiêm, y < 94) -> vẽ trước các làn xe
  var pigY = pigState ? pigState.y : 80;
  if (drawPigFn && pigY < 94) drawPigFn();

  // 6. Hiện trường tai nạn hazard + CSGT #2 bên trái & Làn xe trên (lane === 0)
  drawLeftAccidentLiveFx(c, t, isDark);
  for (var vi = 0; vi < vehicles.length; vi++) {
    if (vehicles[vi].lane === 0) drawVehicle(c, vehicles[vi], t, isDark);
  }
  // Nếu Heo đang lái xe máy ở làn trên (94 <= y < 126)
  if (drawPigFn && pigY >= 94 && pigY < 126) drawPigFn();

  // 7. CSGT áo vàng 12×22 đứng bục giữa giao lộ (x: 468, y: 130)
  drawTrafficPolice(c, 468, 130, t);

  // 8. Làn xe dưới (Đại lộ + Cầu Ba Son + Thủ Thiêm, lane === 1)
  for (var vj = 0; vj < vehicles.length; vj++) {
    if (vehicles[vj].lane === 1) drawVehicle(c, vehicles[vj], t, isDark);
  }
  // Nếu Heo đang lái xe máy ở làn dưới (y >= 126)
  if (drawPigFn && pigY >= 126) drawPigFn();

  // 9. 3 Tàu thuyền lớn rẽ sóng chạy dưới gầm Cầu Ba Son trên Sông Sài Gòn (x: 840..1264, y: 136..164)
  c.save();
  c.beginPath(); c.rect(840, 136, 426, 28); c.clip();
  for (var bi = 0; bi < boats.length; bi++) {
    drawRiverBoat(c, boats[bi], t, isDark);
  }
  // Phủ bóng râm gầm Cầu Ba Son lên nóc tàu lúc đi qua gầm (y: 136..143)
  c.globalAlpha = 0.24;
  R(c, 892, 137, 376, 5, '#0F172A');
  c.restore();
}
`;
}
