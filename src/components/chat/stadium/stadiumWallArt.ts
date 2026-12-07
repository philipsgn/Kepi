/**
 * stadiumWallArt.ts — Bộ sinh kết cấu 3D (Procedural Canvas Textures) cho Chiếu Hội Dân Ca Bắc Bộ WebGL 3D (QĐ 327).
 * Không gian khép kín 100% (Interior-Only):
 *  - Nền đá cuội cổ & thảm chiếu hoa lễ hội đỏ-vàng
 *  - Tường vôi vàng mù tạt đình làng + câu đối
 *  - Trần gỗ lim cổ kính + xà ngang
 *  - Lụa đèn lồng đa sắc, trống hội đỏ-vàng, quầy trà sen & nhạc cụ dân tộc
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

  function uploadTex(name, cv, repeat) {
    if (!wgl) return null;
    if (typeof wgl.registerTextureCanvas === 'function') {
      wgl.registerTextureCanvas(name, cv);
    }
    if (!wgl.gl) return name;
    var gl = wgl.gl;
    var tex = gl.createTexture();
    if (!tex) return name;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (typeof gl.pixelStorei === 'function') gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    var wrap = repeat !== false ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return name;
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
      }
    }
    return uploadTex('cobbleFloor', cv, true);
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
    return uploadTex('hoiAnWall', cv, true);
  }

  function buildWoodCeilingTex() {
    var pair = makeCanvas(128, 128), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#4A2B16';
    ctx.fillRect(0, 0, 128, 128);
    for (var y = 0; y < 128; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? '#5C361C' : '#3E2210';
      ctx.fillRect(0, y, 128, 14);
      ctx.fillStyle = '#2B160A';
      ctx.fillRect(0, y + 14, 128, 2);
    }
    return uploadTex('woodCeiling', cv, true);
  }

  function buildFestivalCarpetTex() {
    var pair = makeCanvas(128, 128), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 116, 116);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(16, 16, 96, 96);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(58, 58, 12, 12);
    return uploadTex('festivalCarpet', cv, true);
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
    return uploadTex('darkWood', cv, true);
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
    return uploadTex('lanternSilk', cv, true);
  }

  function buildDrumTex() {
    var pair = makeCanvas(64, 64), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(8, 8, 48, 48);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(26, 26, 12, 12);
    return uploadTex('drumTex', cv, false);
  }

  function buildSignTex(name, text, sub) {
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
    return uploadTex(name, cv, false);
  }

  function buildBrocadeTex() {
    var pair = makeCanvas(64, 64), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(0, 0, 64, 64);
    var bands = ['#EF4444', '#FACC15', '#EC4899', '#22C55E', '#38BDF8', '#F97316'];
    for (var i = 0; i < 8; i++) {
      ctx.fillStyle = bands[i % bands.length];
      ctx.fillRect(0, i * 8, 64, 4);
      ctx.fillStyle = '#FEF08A';
      for (var dx = 0; dx < 64; dx += 8) {
        ctx.fillRect(dx + (i % 2) * 4, i * 8 + 1, 2, 2);
      }
    }
    return uploadTex('brocadeTex', cv, true);
  }

  function buildCeramicTex() {
    var pair = makeCanvas(64, 64), cv = pair[0], ctx = pair[1];
    if (!ctx) return null;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(0, 6, 64, 5);
    ctx.fillRect(0, 52, 64, 5);
    for (var x = 4; x < 64; x += 12) {
      ctx.fillRect(x, 26, 6, 10);
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(x + 2, 28, 2, 6);
      ctx.fillStyle = '#1D4ED8';
    }
    return uploadTex('ceramicTex', cv, true);
  }

  if (typeof buildPigBillboardTextures === 'function') {
    buildPigBillboardTextures(wgl);
  }

  return {
    cobbleFloor: buildCobbleFloorTex(),
    hoiAnWall: buildHoiAnWallTex(),
    woodCeiling: buildWoodCeilingTex(),
    festivalCarpet: buildFestivalCarpetTex(),
    darkWood: buildDarkWoodTex(),
    lanternSilk: buildLanternSilkTex(),
    drumTex: buildDrumTex(),
    brocadeTex: buildBrocadeTex(),
    ceramicTex: buildCeramicTex(),
    gateSign: buildSignTex('gateSign', 'LỄ HỘI VĂN HÓA VIỆT NAM', '54 DÂN TỘC • CA MÚA NHẠC DÂN TỘC'),
    costumeSign: buildSignTex('costumeSign', 'CỔ PHỤC 54 DÂN TỘC', 'ÁO DÀI • TỨ THÂN • THỔ CẨM'),
    toHeSign: buildSignTex('toHeSign', 'TRÒ CHƠI DÂN GIAN & TÒ HE', 'TÒ HE • CHONG CHÓNG • ĐÈN LỒNG'),
    instrumentSign: buildSignTex('instrumentSign', 'NHẠC CỤ TRUYỀN THỐNG', 'ĐÀN NGUYỆT • ĐÀN TRANH • CỒNG CHIÊNG'),
    teaSign: buildSignTex('teaSign', 'ẨM THỰC & TRÀ BÁNH 3 MIỀN', 'TRÀ SEN • BÁNH CHƯNG • MỨT TẾT'),
    artSign: buildSignTex('artSign', 'THƯ PHÁP & TRANH ĐÔNG HỒ', 'CHO CHỮ ĐẦU XUÂN • TRANH DÂN GIAN'),
    craftSign: buildSignTex('craftSign', 'DỆT THỔ CẨM & GỐM BÁT TRÀNG', 'THỔ CẨM VÙNG CAO • GỐM MEN LAM')
  };
}
`;
}
