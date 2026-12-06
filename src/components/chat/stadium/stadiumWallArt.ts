/**
 * stadiumWallArt.ts — Bộ sinh kết cấu 3D (Procedural Canvas Textures) cho Phố Cổ Hội An WebGL 3D (QĐ 322).
 * Thay thế hoàn toàn kiến trúc Sân Vận Động cũ bằng Sân Đèn Lồng Phố Cổ Hội An:
 *  - Tường vôi vàng mù tạt cổ kính + vết rêu thời gian
 *  - Ngói âm dương đất nung rêu phong
 *  - Nền đá cuội / gạch lát sân cổ Hội An
 *  - Lụa đèn lồng Hội An đa sắc phát sáng
 *  - Hồ sen cá chép Koi & gỗ lim nhà thủy tạ
 */

export function buildStadiumWallArtScript(): string {
  return String.raw`
function buildStadiumProceduralTextures(wgl) {
  function makeCanvas(w, h) {
    var cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return [cv, cv.getContext('2d')];
  }

  function uploadTex(cv, repeat) {
    if (!wgl || !wgl.gl) return null;
    var gl = wgl.gl;
    var tex = gl.createTexture();
    if (!tex) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (typeof gl.pixelStorei === 'function') gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    var wrap = repeat !== false ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return tex;
  }

  function buildCobbleFloorTex() {
    var pair = makeCanvas(128, 128), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#4B443E';
    ctx.fillRect(0, 0, 128, 128);
    var cols = ['#6D635B', '#7B7067', '#5E554E', '#84786E'];
    var tile = 16;
    for (var y = 0; y < 128; y += tile) {
      var offset = ((y / tile) % 2) * 8;
      for (var x = -8; x < 128; x += tile) {
        var idx = ((x * 7 + y * 13) & 3);
        ctx.fillStyle = cols[idx];
        ctx.fillRect(x + offset + 1, y + 1, tile - 2, tile - 2);
        ctx.fillStyle = 'rgba(255,248,230,0.10)';
        ctx.fillRect(x + offset + 1, y + 1, tile - 2, 2);
        if (((x + y) % 32) === 0) {
          ctx.fillStyle = '#4D6B3C';
          ctx.fillRect(x + offset, y, 4, 2);
        }
      }
    }
    return uploadTex(cv, true);
  }

  function buildHoiAnWallTex() {
    var pair = makeCanvas(128, 128), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#E8B838';
    ctx.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 60; i++) {
      var x = (i * 37) % 128;
      var y = (i * 53) % 128;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(180,120,24,0.18)' : 'rgba(255,232,140,0.16)';
      ctx.fillRect(x, y, 8 + (i % 7), 4 + (i % 5));
    }
    ctx.fillStyle = '#6A5B36';
    ctx.fillRect(0, 114, 128, 14);
    ctx.fillStyle = '#4A5D34';
    ctx.fillRect(0, 110, 128, 4);
    return uploadTex(cv, true);
  }

  function buildRoofTileTex() {
    var pair = makeCanvas(128, 128), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#7D3222';
    ctx.fillRect(0, 0, 128, 128);
    for (var x = 0; x < 128; x += 16) {
      ctx.fillStyle = '#9A432F';
      ctx.fillRect(x + 2, 0, 10, 128);
      ctx.fillStyle = '#5B2216';
      ctx.fillRect(x + 12, 0, 4, 128);
    }
    for (var y = 0; y < 128; y += 16) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, y + 14, 128, 2);
    }
    ctx.fillStyle = '#4A6838';
    ctx.fillRect(18, 20, 12, 10);
    ctx.fillRect(78, 66, 16, 12);
    ctx.fillRect(42, 98, 10, 8);
    return uploadTex(cv, true);
  }

  function buildDarkWoodTex() {
    var pair = makeCanvas(64, 64), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#5A341C';
    ctx.fillRect(0, 0, 64, 64);
    for (var x = 0; x < 64; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#6E4225' : '#492914';
      ctx.fillRect(x, 0, 6, 64);
    }
    return uploadTex(cv, true);
  }

  function buildLanternSilkTex() {
    var pair = makeCanvas(64, 64), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#FFE4B5';
    ctx.fillRect(0, 0, 64, 64);
    for (var y = 0; y < 64; y += 8) {
      ctx.fillStyle = 'rgba(120,40,10,0.22)';
      ctx.fillRect(0, y, 64, 1);
    }
    return uploadTex(cv, true);
  }

  function buildKoiWaterTex() {
    var pair = makeCanvas(128, 128), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#1C5B6E';
    ctx.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(165,243,252,0.18)';
      ctx.fillRect((i * 29) % 110, (i * 19) % 120, 16, 2);
    }
    ctx.fillStyle = '#2E7D32';
    ctx.fillRect(20, 24, 18, 16);
    ctx.fillRect(80, 72, 20, 18);
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(26, 28, 6, 6);
    ctx.fillRect(88, 78, 6, 6);
    return uploadTex(cv, true);
  }

  function buildSignTex(text, sub) {
    var pair = makeCanvas(256, 64), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#4A2812';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = '#FEF08A';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, 30);
    ctx.fillStyle = '#FDE047';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(sub, 128, 48);
    return uploadTex(cv, false);
  }

  return {
    cobbleFloor: buildCobbleFloorTex(),
    hoiAnWall: buildHoiAnWallTex(),
    roofTile: buildRoofTileTex(),
    darkWood: buildDarkWoodTex(),
    lanternSilk: buildLanternSilkTex(),
    koiWater: buildKoiWaterTex(),
    gateSign: buildSignTex('PHỐ CỔ HỘI AN', 'SÂN ĐÈN LỒNG • Y = 0'),
    teaSign: buildSignTex('TRÀ QUÁN HỘI AN', 'CHẠM GHẾ ĐỂ NGỒI THƯỞNG TRÀ'),
    mossStone: buildCobbleFloorTex(),
    bambooMat: buildDarkWoodTex()
  };
}
`;
}
