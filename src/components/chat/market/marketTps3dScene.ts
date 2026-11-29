/**
 * Chợ Bến Thành Sài Gòn 1914 — Siêu Đại Sảnh Ô Bàn Cờ 48m × 108m (Gấp 4×, Quyết định 260)
 * - Chiều rộng 48m (X ∈ [-24, 24]), chiều sâu 108m (Z ∈ [0, 108]), trần mái kèo thép xanh rêu 7.6m + louvers.
 * - CHỈ 2 LỐI RA DUY NHẤT: Lối Trước (Cửa Nam Z = 0) & Lối Sau (Cửa Bắc Z = 108). Hai tường Đông–Tây đóng kín.
 * - Khuôn viên Lối Trước (Z < 0): vỉa hè cây xanh/xe máy, đại lộ 2 làn 6 xe chạy 60fps, bờ kè & dọc Sông Bạch Đằng
 *   tàu thủy + Skyline Bitexco/Landmark 81 mờ sương giống Tab Cà Phê & Adidas Shop (`drawSaigonStreetBackdrop3D`).
 * - Khuôn viên Lối Sau (Z > 108): đường phố Lê Thánh Tôn 4 xe chạy 2 chiều + hàng cây + nhà phố & Skyline 3 sắc.
 * - 56 NPCs chen chúc tấp nập (tiểu thương, đầu bếp, khách ngồi ăn & đoàn khách đi bộ) + culling 28m mượt 60fps.
 * - Đủ >= 38 cụm sạp hàng thật (Adidas, Nike, Giày, Túi, Áo Dài, Toàn Bộ Món Việt, Trái Cây 3D, Hoa, Hải Sản, Đồ Khô, Mỹ Nghệ).
 */
export function buildMarketTps3dSceneScript(): string {
  return String.raw`
/* ==================== 1. ĐỒ THỊ SIÊU ĐẠI SẢNH 48m × 108m (CHỈ 2 LỐI RA TRƯỚC & SAU — QĐ 260) ==================== */
var MARKET_NAV_GRAPH = {
  wallMargin: 0.42,
  outerBounds: { minX: -24.0, maxX: 24.0, minZ: 0.0, maxZ: 108.0, minY: 0.45, maxY: 7.6 },
  zones: [
    { id: 'south_hall',  minX: -24.0, maxX: 24.0, minZ:  0.0, maxZ:  40.0, floorY: 0 },
    { id: 'food_court',  minX: -24.0, maxX: 24.0, minZ: 40.0, maxZ:  82.0, floorY: 0 },
    { id: 'fruit_craft', minX: -24.0, maxX: 24.0, minZ: 15.0, maxZ: 108.0, floorY: 0 }
  ],
  dividerWalls: [],
  camBoxes: [
    // Các cụm đảo trung tâm tránh camera xoay sát gây góc khuất
    { x1: -1.75, y1: 0, z1: 19.7, x2: 1.75,  y2: 1.45, z2: 22.9 },  // Sạp 1044
    { x1:  9.95, y1: 0, z1: 18.8, x2: 13.25, y2: 1.45, z2: 22.0 },  // Đảo 1029 Ngọc Hảo
    { x1: -9.2,  y1: 0, z1: 3.5,  x2: -5.6,  y2: 2.1,  z2: 9.5 },   // Sạp Adidas
    { x1:  5.6,  y1: 0, z1: 3.5,  x2:  9.2,  y2: 2.1,  z2: 9.5 },   // Sạp Nike
    { x1: -2.5,  y1: 0, z1: 42.0, x2:  2.5,  y2: 1.8,  z2: 50.0 }   // Đảo Lưu Niệm Trung Tâm
  ],
  edges: []
};

var MARKET_ZONE_CENTERS = {
  south_hall:  { x:  0.0, y: 0, z:  8.5 },
  food_court:  { x:  0.0, y: 0, z: 68.0 },
  fruit_craft: { x: 11.6, y: 0, z: 88.0 }
};

function getMarketZoneAt(x, z) {
  if (z < 38.0) return 'south_hall';
  if (z >= 82.0 || (x >= 8.5 && z < 28.0)) return 'fruit_craft';
  return 'food_court';
}

function createMarketStools() {
  // 40 ghế đẩu inox tương tác (4 ghế Sạp 1044 + 36 ghế Đại Khu Ẩm Thực Z = 59..78)
  var stools = [
    { id: 0, floorY: 0, x: -1.15, y: 0, z: 19.15, lookX: -1.15, lookZ: 20.1, yaw: 0 },
    { id: 1, floorY: 0, x: -0.38, y: 0, z: 19.15, lookX: -0.38, lookZ: 20.1, yaw: 0 },
    { id: 2, floorY: 0, x:  0.38, y: 0, z: 19.15, lookX:  0.38, lookZ: 20.1, yaw: 0 },
    { id: 3, floorY: 0, x:  1.15, y: 0, z: 19.15, lookX:  1.15, lookZ: 20.1, yaw: 0 },
    { id: 4, floorY: 0, x: -5.4,  y: 0, z: 62.5,  lookX: -7.5,  lookZ: 62.5, yaw: -Math.PI * 0.5 },
    { id: 5, floorY: 0, x: -5.4,  y: 0, z: 71.5,  lookX: -7.5,  lookZ: 71.5, yaw: -Math.PI * 0.5 },
    { id: 6, floorY: 0, x:  5.4,  y: 0, z: 62.5,  lookX:  7.5,  lookZ: 62.5, yaw:  Math.PI * 0.5 },
    { id: 7, floorY: 0, x:  5.4,  y: 0, z: 71.5,  lookX:  7.5,  lookZ: 71.5, yaw:  Math.PI * 0.5 },
    { id: 8, floorY: 0, x: -1.4,  y: 0, z: 66.8,  lookX: -1.4,  lookZ: 68.4, yaw: 0 },
    { id: 9, floorY: 0, x:  1.4,  y: 0, z: 66.8,  lookX:  1.4,  lookZ: 68.4, yaw: 0 }
  ];
  var extraFoodSeats = [
    [-5.4, 60.4, -Math.PI * 0.5], [-5.4, 64.6, -Math.PI * 0.5], [-5.4, 66.6, -Math.PI * 0.5],
    [-5.4, 69.2, -Math.PI * 0.5], [-5.4, 73.6, -Math.PI * 0.5], [-5.4, 75.8, -Math.PI * 0.5],
    [ 5.4, 60.4,  Math.PI * 0.5], [ 5.4, 64.6,  Math.PI * 0.5], [ 5.4, 66.6,  Math.PI * 0.5],
    [ 5.4, 69.2,  Math.PI * 0.5], [ 5.4, 73.6,  Math.PI * 0.5], [ 5.4, 75.8,  Math.PI * 0.5],
    [-16.8, 59.8, -Math.PI * 0.5], [-16.8, 62.2, -Math.PI * 0.5], [-16.8, 65.4, -Math.PI * 0.5],
    [-16.8, 67.6, -Math.PI * 0.5], [-16.8, 70.6, -Math.PI * 0.5], [-16.8, 72.8, -Math.PI * 0.5],
    [-16.8, 75.4, -Math.PI * 0.5], [-16.8, 77.6, -Math.PI * 0.5],
    [ 16.8, 59.8,  Math.PI * 0.5], [ 16.8, 62.2,  Math.PI * 0.5], [ 16.8, 65.4,  Math.PI * 0.5],
    [ 16.8, 67.6,  Math.PI * 0.5], [ 16.8, 70.6,  Math.PI * 0.5], [ 16.8, 72.8,  Math.PI * 0.5],
    [ 16.8, 75.4,  Math.PI * 0.5], [ 16.8, 77.6,  Math.PI * 0.5],
    [-0.5, 66.8, 0], [0.5, 66.8, 0]
  ];
  for (var ei = 0; ei < extraFoodSeats.length; ei++) {
    var es = extraFoodSeats[ei];
    stools.push({
      id: 10 + ei, floorY: 0, x: es[0], y: 0, z: es[1],
      lookX: es[0] + Math.sin(es[2]) * 1.4, lookZ: es[1] + Math.cos(es[2]) * 1.4, yaw: es[2]
    });
  }
  return stools;
}

/* ==================== 1B. 120 HÀNG QUÁN TO–NHỎ–LẺ CHỢ BẾN THÀNH (CHUẨN BÀN CỜ SẮC CẠNH — QĐ 264) ==================== */
var MARKET_STALLS = (function() {
  var list = [];
  var idxSeq = 0;
  function add(id, cx, cz, sw, sd, faceSide, kind, signTex, wallTex, bodyTex, awningTex, sizeTier, subtype) {
    list.push({
      id: id, cx: cx, cz: cz, sw: sw, sd: sd, faceSide: faceSide,
      kind: kind, subtype: subtype || kind, seed: idxSeq++,
      signTex: signTex, wallTex: wallTex, bodyTex: bodyTex || 'marketWood',
      awningTex: awningTex || 'awningRedTex', sizeTier: sizeTier || 'med'
    });
  }

  // 1. DÃY TƯỜNG TÂY (22 sạp dọc X = -19.8, sd = 4.4 -> X ∈ [-22.0, -17.6], faceSide: 'right')
  add('ao_dai_huong_trinh', -19.8,  5.0, 3.4, 4.4, 'right', 'fabric',  'signHuongTrinh', 'artAoDaiFabric',     'marketWood',        'awningRedTex',    'large', 'aodai');
  add('w1_ao_dai_2',        -19.8,  8.5, 3.2, 4.4, 'right', 'fabric',  'signSap108Vai',  'fabricBoltsShelfTex','marketWood',        'awningYellowTex', 'med',   'aodai');
  add('w1_lua_ha_dong',     -19.8, 12.1, 3.4, 4.4, 'right', 'fabric',  'signSap108Vai',  'artAoDaiFabric',     'marketWood',        'awningBlueTex',   'med',   'fabric_bolts');
  add('saigon_tees',        -19.8, 15.8, 3.2, 4.4, 'right', 'fashion', 'signAoThunSG',   'artSaigonTees',      'marketWood',        'awningRedTex',    'med',   'street_tees');
  add('fabric_silk_w1',     -19.8, 21.2, 3.0, 4.4, 'right', 'fabric',  'signSap108Vai',  'fabricBoltsShelfTex','marketWood',        'awningYellowTex', 'large', 'fabric_bolts');
  add('w1_vai_gam',         -19.8, 24.4, 3.0, 4.4, 'right', 'fabric',  'signHuongTrinh', 'artAoDaiFabric',     'marketWood',        'awningBlueTex',   'med',   'fabric_bolts');
  add('w1_vai_ren',         -19.8, 27.6, 3.0, 4.4, 'right', 'fabric',  'signSap108Vai',  'fabricBoltsShelfTex','marketWood',        'awningGreenTex',  'med',   'fabric_bolts');
  add('w1_may_ao_dai',      -19.8, 30.8, 3.0, 4.4, 'right', 'fabric',  'signHuongTrinh', 'artAoDaiFabric',     'marketWood',        'awningRedTex',    'med',   'aodai');
  add('w1_khan_choang',     -19.8, 34.0, 3.0, 4.4, 'right', 'fabric',  'signSap108Vai',  'fabricBoltsShelfTex','marketWood',        'awningYellowTex', 'med',   'fabric_bolts');
  add('gom_su_son_mai',     -19.8, 39.6, 3.4, 4.4, 'right', 'craft',   'signGomSu',      'artGomSonMai',       'marketWood',        'awningBlueTex',   'large', 'pottery');
  add('w1_bat_trang',       -19.8, 43.2, 3.4, 4.4, 'right', 'craft',   'signGomSu',      'artGomSonMai',       'marketWood',        'awningYellowTex', 'med',   'pottery');
  add('w1_son_mai',         -19.8, 46.8, 3.4, 4.4, 'right', 'craft',   'signSap512MayTre','artHandicraftRattan','marketWood',       'awningRedTex',    'med',   'pottery');
  add('non_la_lantern',     -19.8, 50.4, 3.4, 4.4, 'right', 'craft',   'signNonLa',      'artNonLaRack',       'marketWood',        'awningRedTex',    'med',   'nonla_lantern');
  add('w1_den_long',        -19.8, 54.0, 3.4, 4.4, 'right', 'craft',   'signSap512MayTre','artNonLaRack',      'marketWood',        'awningYellowTex', 'med',   'nonla_lantern');
  add('banh_cuon_50k_fc',   -19.8, 60.8, 4.8, 4.4, 'right', 'food',    'signBanhCuon50k','artBanhCuonWall',    'marketCeramicTile', 'awningRedTex',    'large', 'banh_cuon');
  add('w1_banh_uot',        -19.8, 66.0, 4.8, 4.4, 'right', 'food',    'signBanhTrang',  'inoxGlassVitrineTex','marketCeramicTile', 'awningBlueTex',   'med',   'banh_cuon');
  add('banh_beo_20k_fc',    -19.8, 71.2, 4.8, 4.4, 'right', 'food',    'signBanhBeo20k', 'artBanhBeoWall',     'marketCeramicTile', 'awningYellowTex', 'large', 'banh_beo');
  add('w1_bun_dau',         -19.8, 76.4, 4.8, 4.4, 'right', 'food',    'signSap704BanhXeo','banhXeoPanTex',    'marketCeramicTile', 'awningGreenTex',  'med',   'banh_xeo');
  add('flowers_west_n',     -19.8, 85.2, 4.6, 4.4, 'right', 'flower',  'signHoaTuoi',    'flowerBucketRackTex','marketWood',        'awningRedTex',    'large', 'flower');
  add('w1_hoa_sen',         -19.8, 90.2, 4.6, 4.4, 'right', 'flower',  'signHoaTuoi',    'artFreshFlowers',    'marketWood',        'awningYellowTex', 'med',   'flower');
  add('meat_veg_w2',        -19.8, 95.4, 4.6, 4.4, 'right', 'produce', 'signNgocHao1029','artTropicalFruits',  'marketWood',        'awningGreenTex',  'med',   'fruit_durian');
  add('w1_rau_da_lat',      -19.8,100.2, 4.4, 4.4, 'right', 'produce', 'signNgocHao1029','artFruitDisplay',    'marketWood',        'awningGreenTex',  'med',   'fruit_durian');

  // 2. DÃY TƯỜNG ĐÔNG (22 sạp dọc X = +19.8, sd = 4.4 -> X ∈ [17.6, 22.0], faceSide: 'left')
  add('lien_sai_gon_823',    19.8,  5.0, 3.4, 4.4, 'left', 'produce', 'signLienSaiGon', 'artLienTeaShelves',   'marketWood',        'awningGreenTex',  'large', 'dry_spices');
  add('e1_tra_sen',          19.8,  8.5, 3.2, 4.4, 'left', 'produce', 'signSap906CaPhe','dryJarsTrayTex',      'marketWood',        'awningYellowTex', 'med',   'dry_spices');
  add('e1_mut_tet',          19.8, 12.1, 3.4, 4.4, 'left', 'produce', 'signLienSaiGon', 'dryJarsTrayTex',      'marketWood',        'awningRedTex',    'med',   'dry_spices');
  add('balo_hats_east',      19.8, 15.8, 3.2, 4.4, 'left', 'fashion', 'signSap305TuiDa','artShoesBags',        'marketWood',        'awningBlueTex',   'med',   'vali_bags');
  add('coffee_chon_e1',      19.8, 21.2, 3.0, 4.4, 'left', 'produce', 'signSap906CaPhe','artCoffeeSpices',     'marketWood',        'awningRedTex',    'large', 'dry_spices');
  add('e1_ca_phe_phin',      19.8, 24.4, 3.0, 4.4, 'left', 'produce', 'signSap906CaPhe','dryJarsTrayTex',      'marketWood',        'awningYellowTex', 'med',   'dry_spices');
  add('e1_hat_dieu',         19.8, 27.6, 3.0, 4.4, 'left', 'produce', 'signGiaVi',      'dryJarsTrayTex',      'marketWood',        'awningGreenTex',  'med',   'dry_spices');
  add('e1_hat_mac_ca',       19.8, 30.8, 3.0, 4.4, 'left', 'produce', 'signLienSaiGon', 'artCoffeeSpices',     'marketWood',        'awningRedTex',    'med',   'dry_spices');
  add('e1_banh_pia',         19.8, 34.0, 3.0, 4.4, 'left', 'produce', 'signGiaVi',      'artLienTeaShelves',   'marketWood',        'awningBlueTex',   'med',   'dry_spices');
  add('dried_fruits_e',      19.8, 39.6, 3.4, 4.4, 'left', 'produce', 'signGiaVi',      'dryJarsTrayTex',      'marketWood',        'awningYellowTex', 'large', 'dry_spices');
  add('e1_tieu_phu_quoc',    19.8, 43.2, 3.4, 4.4, 'left', 'produce', 'signGiaVi',      'artCoffeeSpices',     'marketWood',        'awningGreenTex',  'med',   'dry_spices');
  add('e1_nuoc_mam',         19.8, 46.8, 3.4, 4.4, 'left', 'produce', 'signGiaVi',      'dryJarsTrayTex',      'marketWood',        'awningRedTex',    'med',   'dry_spices');
  add('seafood_dry_e',       19.8, 50.4, 3.4, 4.4, 'left', 'produce', 'signGiaVi',      'dryJarsTrayTex',      'marketWood',        'awningBlueTex',   'med',   'dry_spices');
  add('e1_muc_kho',          19.8, 54.0, 3.4, 4.4, 'left', 'produce', 'signGiaVi',      'artCoffeeSpices',     'marketWood',        'awningYellowTex', 'med',   'dry_spices');
  add('che_3_mien_fc',       19.8, 60.8, 4.8, 4.4, 'left', 'food',    'signSap704BanhXeo','cheRainbowTex',     'marketCeramicTile', 'awningBlueTex',   'large', 'che_sinhto');
  add('e1_che_thai',         19.8, 66.0, 4.8, 4.4, 'left', 'food',    'signGanhTraDa',  'cheRainbowTex',       'marketCeramicTile', 'awningYellowTex', 'med',   'che_sinhto');
  add('sinhto_nuocmia_fc',   19.8, 71.2, 4.8, 4.4, 'left', 'food',    'signNuocMia',    'artCheSinhTo',        'marketCeramicTile', 'awningGreenTex',  'large', 'che_sinhto');
  add('e1_sua_dau_nanh',     19.8, 76.4, 4.8, 4.4, 'left', 'food',    'signNuocMia',    'cheRainbowTex',       'marketCeramicTile', 'awningRedTex',    'med',   'che_sinhto');
  add('seafood_east_n',      19.8, 85.2, 4.6, 4.4, 'left', 'seafood', 'signHaiSan',     'seafoodIceTex',       'marketCeramicTile', 'awningBlueTex',   'large', 'seafood');
  add('e1_cua_bien',         19.8, 90.2, 4.6, 4.4, 'left', 'seafood', 'signHaiSan',     'artWetSeafood',       'marketCeramicTile', 'awningBlueTex',   'med',   'seafood');
  add('live_fish_e2',        19.8, 95.4, 4.6, 4.4, 'left', 'seafood', 'signHaiSan',     'seafoodIceTex',       'marketCeramicTile', 'awningBlueTex',   'med',   'seafood');
  add('e1_oc_ngheu',         19.8,100.2, 4.4, 4.4, 'left', 'seafood', 'signHaiSan',     'artWetSeafood',       'marketCeramicTile', 'awningGreenTex',  'med',   'seafood');

  // 3. DÃY SẠP LẺ / GÁNH HÀNG / XE ĐẨY GIỮA TÂY (14 sạp lẻ X = -13.1, X ∈ [-13.9, -12.3])
  var w2Mini = [
    ['w2_m1', 6.2, 'food',    'signNuocMia',     'inoxGlassVitrineTex','right', 'nuoc_mia'],
    ['w2_m2', 10.0,'food',    'signGanhTraDa',   'inoxGlassVitrineTex','left',  'nuoc_mia'],
    ['w2_m3', 13.4,'fashion', 'signAoThunSG',    'artShoesBags',       'right', 'street_tees'],
    ['w2_m4', 24.4,'fabric',  'signSap108Vai',   'fabricBoltsShelfTex','right', 'fabric_bolts'],
    ['w2_m5', 28.4,'craft',   'signNonLa',       'artNonLaRack',       'left',  'nonla_lantern'],
    ['w2_m6', 32.4,'fabric',  'signHuongTrinh',  'artAoDaiFabric',     'right', 'aodai'],
    ['w2_m7', 42.5,'craft',   'signSap512MayTre','artHandicraftRattan','right', 'nonla_lantern'],
    ['w2_m8', 46.8,'craft',   'signNonLa',       'artNonLaRack',       'left',  'nonla_lantern'],
    ['w2_m9', 51.2,'craft',   'signGomSu',       'artGomSonMai',       'right', 'pottery'],
    ['w2_m10',63.5,'food',    'signGanhTraDa',   'inoxGlassVitrineTex','right', 'nuoc_mia'],
    ['w2_m11',69.0,'food',    'signBanhTrang',   'artBanhBeoWall',     'left',  'banh_beo'],
    ['w2_m12',74.5,'food',    'signNuocMia',     'artCheSinhTo',       'right', 'nuoc_mia'],
    ['w2_m13',87.0,'produce', 'signSauRieng',    'artFruitDisplay',    'right', 'fruit_durian'],
    ['w2_m14',94.0,'flower',  'signHoaTuoi',     'flowerBucketRackTex','left',  'flower']
  ];
  var awnCycle = ['awningGreenTex', 'awningRedTex', 'awningYellowTex', 'awningBlueTex'];
  for (var wi = 0; wi < w2Mini.length; wi++) {
    var wm = w2Mini[wi];
    add(wm[0], -13.1, wm[1], 1.7, 1.6, wm[5], wm[2], wm[3], wm[4], 'marketWood', awnCycle[wi % 4], 'mini', wm[6]);
  }

  // 4. DÃY SẠP LẺ / GÁNH HÀNG ĐÔNG + ĐẢO NGỌC HẢO 1029 (16 sạp X = +13.1 & X ∈ [10.5, 13.2])
  add('ngoc_hao_1029',    11.1, 20.4, 2.8, 1.3, 'left',  'produce', 'signNgocHao1029', 'artFruitDisplay',   'marketWood', 'awningGreenTex',  'large', 'fruit_durian');
  add('e2_ngoc_hao_xoai', 12.5, 20.4, 2.8, 1.3, 'right', 'produce', 'signSauRieng',    'artTropicalFruits', 'marketWood', 'awningYellowTex', 'med',   'fruit_durian');
  var e2Mini = [
    ['e2_m1', 6.2, 'fashion', 'signSap305TuiDa', 'artShoesBags',       'left',  'vali_bags'],
    ['e2_m2', 10.0,'produce', 'signLienSaiGon',  'dryJarsTrayTex',     'right', 'dry_spices'],
    ['e2_m3', 13.4,'food',    'signNuocMia',     'inoxGlassVitrineTex','left',  'nuoc_mia'],
    ['e2_m4', 25.0,'produce', 'signSap906CaPhe', 'dryJarsTrayTex',     'left',  'dry_spices'],
    ['e2_m5', 29.0,'produce', 'signGiaVi',       'artCoffeeSpices',    'right', 'dry_spices'],
    ['e2_m6', 33.0,'fashion', 'signAoThunSG',    'artSaigonTees',      'left',  'street_tees'],
    ['e2_m7', 42.5,'produce', 'signGiaVi',       'dryJarsTrayTex',     'left',  'dry_spices'],
    ['e2_m8', 46.8,'produce', 'signSap906CaPhe', 'artCoffeeSpices',    'right', 'dry_spices'],
    ['e2_m9', 51.2,'craft',   'signSap512MayTre','artHandicraftRattan','left',  'nonla_lantern'],
    ['e2_m10',63.5,'food',    'signNuocMia',     'artCheSinhTo',       'left',  'nuoc_mia'],
    ['e2_m11',69.0,'food',    'signGanhTraDa',   'inoxGlassVitrineTex','right', 'nuoc_mia'],
    ['e2_m12',74.5,'food',    'signBanhTrang',   'artBanhBeoWall',     'left',  'banh_beo'],
    ['e2_m13',87.0,'seafood', 'signHaiSan',      'seafoodIceTex',      'left',  'seafood'],
    ['e2_m14',94.0,'produce', 'signSauRieng',    'artTropicalFruits',  'right', 'fruit_durian']
  ];
  for (var ei2 = 0; ei2 < e2Mini.length; ei2++) {
    var em = e2Mini[ei2];
    add(em[0], 13.1, em[1], 1.7, 1.6, em[5], em[2], em[3], em[4], 'marketWood', awnCycle[(ei2 + 2) % 4], 'mini', em[6]);
  }

  // 5. DÃY GIỮA TÂY (19 sạp X = -8.1, sd = 3.8 -> X ∈ [-10.0, -6.2], faceSide: 'right')
  add('adidas_stall',       -8.1,  5.2, 3.0, 3.8, 'right', 'fashion', 'signAdidasMarket', 'artAdidasMarket',     'marketWood',        'awningBlueTex',   'large', 'adidas');
  add('w3_adidas_shoes',    -8.1,  8.4, 2.8, 3.8, 'right', 'fashion', 'signAdidasMarket', 'artAdidasMarket',     'marketWood',        'awningBlueTex',   'med',   'adidas');
  add('shoes_bags_west',    -8.1, 11.4, 2.6, 3.8, 'right', 'fashion', 'signShoesBags',    'artShoesBags',        'marketWood',        'awningRedTex',    'med',   'vali_bags');
  add('w3_vali_west',       -8.1, 14.4, 2.6, 3.8, 'right', 'fashion', 'signSap305TuiDa',  'artShoesBags',        'marketWood',        'awningYellowTex', 'med',   'vali_bags');
  add('jackets_jogger_w2',  -8.1, 25.2, 3.0, 3.8, 'right', 'fashion', 'signAoThunSG',     'artSaigonTees',       'marketWood',        'awningRedTex',    'med',   'street_tees');
  add('w3_jean_kaki',       -8.1, 28.6, 3.0, 3.8, 'right', 'fabric',  'signSap108Vai',    'fabricBoltsShelfTex', 'marketWood',        'awningBlueTex',   'med',   'fabric_bolts');
  add('w3_so_mi_nam',       -8.1, 32.2, 3.0, 3.8, 'right', 'fabric',  'signHuongTrinh',   'artAoDaiFabric',      'marketWood',        'awningYellowTex', 'med',   'fabric_bolts');
  add('rattan_wood_craft',  -8.1, 41.6, 3.6, 3.8, 'right', 'craft',   'signSap512MayTre', 'artHandicraftRattan', 'marketWood',        'awningGreenTex',  'large', 'nonla_lantern');
  add('w3_gio_coi',         -8.1, 45.6, 3.6, 3.8, 'right', 'craft',   'signNonLa',        'artNonLaRack',        'marketWood',        'awningRedTex',    'med',   'nonla_lantern');
  add('w3_tranh_theu',      -8.1, 49.6, 3.6, 3.8, 'right', 'craft',   'signGomSu',        'artGomSonMai',        'marketWood',        'awningBlueTex',   'med',   'pottery');
  add('w3_luu_niem_mini',   -8.1, 53.0, 2.4, 3.8, 'right', 'craft',   'signNonLa',        'artHandicraftRattan', 'marketWood',        'awningYellowTex', 'mini',  'nonla_lantern');
  add('pho_hutieu_fc',      -8.1, 61.8, 4.0, 3.8, 'right', 'food',    'signPhoHuTieu',    'phoMeatCabinetTex',   'marketCeramicTile', 'awningRedTex',    'large', 'pho_bun');
  add('w3_hu_tieu_nam_vang',-8.1, 66.2, 4.0, 3.8, 'right', 'food',    'signPhoHuTieu',    'phoMeatCabinetTex',   'marketCeramicTile', 'awningBlueTex',   'med',   'pho_bun');
  add('bunbo_mam_fc',       -8.1, 70.6, 4.0, 3.8, 'right', 'food',    'signBunBoComTam',  'phoMeatCabinetTex',   'marketCeramicTile', 'awningYellowTex', 'large', 'pho_bun');
  add('w3_bun_rieu_cua',    -8.1, 75.0, 4.0, 3.8, 'right', 'food',    'signBanhCuon50k',  'phoMeatCabinetTex',   'marketCeramicTile', 'awningGreenTex',  'med',   'pho_bun');
  add('tropical_w1',        -8.1, 86.2, 3.6, 3.8, 'right', 'produce', 'signSauRieng',     'artTropicalFruits',   'marketWood',        'awningGreenTex',  'large', 'fruit_durian');
  add('w3_mang_cut',        -8.1, 90.4, 3.6, 3.8, 'right', 'produce', 'signNgocHao1029',  'artFruitDisplay',     'marketWood',        'awningYellowTex', 'med',   'fruit_durian');
  add('durian_mango_w',     -8.1, 95.0, 3.8, 3.8, 'right', 'produce', 'signSauRieng',     'artTropicalFruits',   'marketWood',        'awningRedTex',    'large', 'fruit_durian');
  add('w3_buoi_da_xanh',    -8.1, 99.6, 3.8, 3.8, 'right', 'produce', 'signNgocHao1029',  'artFruitDisplay',     'marketWood',        'awningGreenTex',  'med',   'fruit_durian');

  // 6. DÃY GIỮA ĐÔNG (19 sạp X = +8.1, sd = 3.8 -> X ∈ [6.2, 10.0], faceSide: 'left')
  add('nike_stall',          8.1,  5.2, 3.0, 3.8, 'left', 'fashion', 'signNikeMarket',   'artNikeMarket',       'marketWood',        'awningRedTex',    'large', 'nike');
  add('e3_nike_running',     8.1,  8.4, 2.8, 3.8, 'left', 'fashion', 'signNikeMarket',   'artNikeMarket',       'marketWood',        'awningYellowTex', 'med',   'nike');
  add('bags_watches_east',   8.1, 11.4, 2.6, 3.8, 'left', 'fashion', 'signShoesBags',    'artShoesBags',        'marketWood',        'awningBlueTex',   'med',   'vali_bags');
  add('e3_dong_ho_mat_kinh', 8.1, 14.4, 2.6, 3.8, 'left', 'fashion', 'signSap305TuiDa',  'artShoesBags',        'marketWood',        'awningRedTex',    'med',   'vali_bags');
  add('dresses_shirts_e2',   8.1, 25.2, 3.0, 3.8, 'left', 'fabric',  'signHuongTrinh',   'artAoDaiFabric',      'marketWood',        'awningRedTex',    'med',   'aodai');
  add('e3_dam_lua',          8.1, 28.6, 3.0, 3.8, 'left', 'fabric',  'signSap108Vai',    'fabricBoltsShelfTex', 'marketWood',        'awningBlueTex',   'med',   'fabric_bolts');
  add('e3_ao_thun_sg',       8.1, 32.2, 3.0, 3.8, 'left', 'fashion', 'signAoThunSG',     'artSaigonTees',       'marketWood',        'awningGreenTex',  'med',   'street_tees');
  add('tea_spices_e',        8.1, 41.6, 3.6, 3.8, 'left', 'produce', 'signLienSaiGon',   'artLienTeaShelves',   'marketWood',        'awningGreenTex',  'large', 'dry_spices');
  add('e3_hat_sen_mut',      8.1, 45.6, 3.6, 3.8, 'left', 'produce', 'signLienSaiGon',   'dryJarsTrayTex',      'marketWood',        'awningRedTex',    'med',   'dry_spices');
  add('e3_yen_sao',          8.1, 49.6, 3.6, 3.8, 'left', 'produce', 'signGiaVi',        'dryJarsTrayTex',      'marketWood',        'awningYellowTex', 'med',   'dry_spices');
  add('e3_socola_vn',        8.1, 53.0, 2.4, 3.8, 'left', 'produce', 'signSap906CaPhe',  'artCoffeeSpices',     'marketWood',        'awningBlueTex',   'mini',  'dry_spices');
  add('com_tam_suon_fc',     8.1, 61.8, 4.0, 3.8, 'left', 'food',    'signSap618ComTam', 'comTamGrillTex',      'marketCeramicTile', 'awningRedTex',    'large', 'com_tam');
  add('e3_bun_thit_nuong',   8.1, 66.2, 4.0, 3.8, 'left', 'food',    'signSap618ComTam', 'comTamGrillTex',      'marketCeramicTile', 'awningYellowTex', 'med',   'com_tam');
  add('banhxeo_banhmi_fc',   8.1, 70.6, 4.0, 3.8, 'left', 'food',    'signBanhXeoBanhMi','banhXeoPanTex',       'marketCeramicTile', 'awningBlueTex',   'large', 'banh_xeo');
  add('e3_goi_cuon_bo_bia',  8.1, 75.0, 4.0, 3.8, 'left', 'food',    'signSap704BanhXeo','banhXeoPanTex',       'marketCeramicTile', 'awningGreenTex',  'med',   'banh_xeo');
  add('tropical_e1',         8.1, 86.2, 3.6, 3.8, 'left', 'produce', 'signNgocHao1029',  'artTropicalFruits',   'marketWood',        'awningGreenTex',  'large', 'fruit_durian');
  add('e3_thanh_long_mit',   8.1, 90.4, 3.6, 3.8, 'left', 'produce', 'signSauRieng',     'artFruitDisplay',     'marketWood',        'awningRedTex',    'med',   'fruit_durian');
  add('juice_coconut_e',     8.1, 95.0, 3.8, 3.8, 'left', 'food',    'signNuocMia',      'cheRainbowTex',       'marketWood',        'awningYellowTex', 'large', 'che_sinhto');
  add('e3_dua_xiem_bo',      8.1, 99.6, 3.8, 3.8, 'left', 'produce', 'signNgocHao1029',  'artTropicalFruits',   'marketWood',        'awningGreenTex',  'med',   'fruit_durian');

  // 7. 10 KI-ỐT ĐẢO TRUNG TÂM ĐA MẶT + SẠP LẺ ĐẦU HỒI (Tổng 122 SẠP!)
  add('sap_1044',           0.0, 20.5, 3.5, 1.4, 'front', 'food',   'signSap1044',     'artBanhCuonWall',     'marketCeramicTile', 'awningRedTex',    'large', 'banh_cuon');
  add('sap_1044_back',      0.0, 22.1, 3.5, 1.4, 'back',  'food',   'signKhuAnUong',   'phoMeatCabinetTex',   'marketCeramicTile', 'awningYellowTex', 'med',   'pho_bun');
  add('central_souvenir',  -1.1, 44.0, 3.6, 2.2, 'left',  'craft',  'signAoThunSG',    'artSaigonTees',       'marketWood',        'awningBlueTex',   'large', 'nonla_lantern');
  add('c_souvenir_ne',      1.1, 44.0, 3.6, 2.2, 'right', 'craft',  'signNonLa',       'artNonLaRack',        'marketWood',        'awningRedTex',    'med',   'nonla_lantern');
  add('c_souvenir_sw',     -1.1, 48.0, 3.6, 2.2, 'left',  'craft',  'signGomSu',       'artGomSonMai',        'marketWood',        'awningGreenTex',  'med',   'pottery');
  add('c_souvenir_se',      1.1, 48.0, 3.6, 2.2, 'right', 'produce','signSap906CaPhe', 'dryJarsTrayTex',      'marketWood',        'awningYellowTex', 'med',   'dry_spices');
  add('food_island_center', 0.0, 69.4, 4.0, 2.8, 'front', 'food',   'signSap1044',     'phoMeatCabinetTex',   'marketCeramicTile', 'awningRedTex',    'large', 'pho_bun');
  add('c_food_back',        0.0, 72.5, 4.0, 2.8, 'back',  'food',   'signSap618ComTam','comTamGrillTex',      'marketCeramicTile', 'awningYellowTex', 'med',   'com_tam');
  add('c_mini_tra_1044',   -1.4, 24.4, 1.3, 1.3, 'left',  'food',   'signGanhTraDa',   'artCheSinhTo',        'marketWood',        'awningGreenTex',  'mini',  'nuoc_mia');
  add('c_mini_banhtrang',   1.4, 24.4, 1.3, 1.3, 'right', 'food',   'signBanhTrang',   'artBanhBeoWall',      'marketWood',        'awningRedTex',    'mini',  'banh_beo');
  return list;
})();

var MARKET_STALL_AABBS = MARKET_STALLS.map(function(s) {
  var wx = (s.faceSide === 'left' || s.faceSide === 'right') ? s.sd : s.sw;
  var wz = (s.faceSide === 'left' || s.faceSide === 'right') ? s.sw : s.sd;
  return {
    id: s.id,
    x1: Number((s.cx - wx * 0.5).toFixed(2)),
    z1: Number((s.cz - wz * 0.5).toFixed(2)),
    x2: Number((s.cx + wx * 0.5).toFixed(2)),
    z2: Number((s.cz + wz * 0.5).toFixed(2))
  };
});

// 52 Nút hành lang & mặt tiền sạp phủ kín Thảm Đỏ + mọi hẻm để đám đông đi loạn xạ 360° (QĐ 265)
var MARKET_CROWD_NODES = [
  // Trục thảm đỏ trung tâm (X ∈ [-2.1, +2.1]) các khoảng thông thoáng
  [-1.6, 2.2], [0.0, 2.5], [1.6, 2.2], [-1.8, 7.5], [0.2, 8.2], [1.8, 7.2],
  [-1.5, 14.5], [0.0, 15.8], [1.5, 14.5], [-1.4, 28.5], [0.3, 31.0], [1.7, 34.5],
  [-1.8, 37.2], [0.0, 38.0], [1.8, 37.2], [-1.6, 54.5], [0.2, 56.5], [1.7, 58.0],
  [-1.5, 62.5], [1.5, 62.5], [-1.6, 78.8], [0.0, 81.2], [1.6, 82.0],
  [-1.8, 90.0], [0.2, 94.5], [1.8, 98.5], [-1.2, 104.8], [0.0, 105.5], [1.2, 104.8],
  // 2 Đại lộ chính hai bên thảm đỏ (X = ±3.8..±4.8)
  [-4.2, 6.0], [4.2, 6.0], [-4.4, 16.5], [4.4, 16.5], [-3.8, 22.0], [3.8, 22.0],
  [-4.4, 36.5], [4.4, 36.5], [-4.0, 46.5], [4.0, 46.5], [-4.4, 57.0], [4.4, 57.0],
  [-4.2, 70.0], [4.2, 70.0], [-4.4, 81.5], [4.4, 81.5], [-4.2, 95.0], [4.2, 95.0],
  // Các làn giữa & ngoài Tây/Đông (X = ±11.2, ±15.6)
  [-15.6, 8.0], [15.6, 8.0], [-11.2, 18.0], [11.2, 18.0], [-15.6, 28.0], [15.6, 28.0],
  [-11.2, 36.8], [11.2, 36.8], [-15.6, 48.0], [15.6, 48.0], [-11.2, 56.8], [11.2, 56.8],
  [-15.6, 68.0], [15.6, 68.0], [-11.2, 81.2], [11.2, 81.2], [-15.6, 92.0], [15.6, 92.0]
];

function marketSeededRng(seed) {
  var s = seed | 0;
  return function() {
    s = (s + 0x6D2B79F5) | 0;
    var t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createMarketNpcs() {
  // Organic Bazaar Crowd AI — 1.024 người: 108 tiểu thương + 40 thực khách + 240 dòng tràn Thảm Đỏ + 436 đi loạn xạ 360° + 200 cụm chen lấn (QĐ 265)
  var npcs = [];
  var rng = marketSeededRng(2651914);
  var shirts = ['#E11D48', '#2563EB', '#16A34A', '#D97706', '#0EA5E9', '#9333EA', '#EA580C', '#0D9488'];
  var hairs  = ['#1C1917', '#292524', '#451A03', '#3F2E21'];
  var shopperProps = ['none', 'none', 'none', 'bag', 'coffee', 'bag', 'none', 'tray'];

  // 1. 108 Tiểu thương & Đầu bếp đứng quầy xoay người mời khách
  for (var vi = 0; vi < 108; vi++) {
    var s = MARKET_STALLS[vi % MARKET_STALLS.length];
    var wx = (s.faceSide === 'left' || s.faceSide === 'right') ? s.sd : s.sw;
    var wz = (s.faceSide === 'left' || s.faceSide === 'right') ? s.sw : s.sd;
    var vx = s.cx, vz = s.cz, vyaw = 0;
    if (s.faceSide === 'right') { vx = s.cx + wx * 0.5 + 0.50; vyaw = Math.PI * 0.5; }
    else if (s.faceSide === 'left') { vx = s.cx - wx * 0.5 - 0.50; vyaw = -Math.PI * 0.5; }
    else if (s.faceSide === 'front') { vz = s.cz - wz * 0.5 - 0.50; vyaw = Math.PI; }
    else { vz = s.cz + wz * 0.5 + 0.50; vyaw = 0; }
    var vrole = (s.kind === 'food') ? (vi % 2 === 0 ? 'chef' : 'chef_noodle') : 'waiter';
    var vshirt = vrole === 'waiter' ? shirts[(vi * 3) % shirts.length] : '#FFFFFF';
    var vprop = (s.kind === 'food') ? (vi % 2 === 0 ? 'bowl' : 'tray') : 'none';
    npcs.push({
      id: 'mk_v_' + vi, x: vx, y: 0, z: vz, yaw: vyaw, baseYaw: vyaw, vendorIdle: true,
      role: vrole, shirt: vshirt, hair: hairs[vi % 4], carryProp: vprop,
      moving: false, seated: false, phase: rng() * 6.28
    });
  }

  // 2. 40 Thực khách ngồi ghế đẩu ăn tấp nập (chừa ghế 1 & 2 Sạp 1044 cho chú Heo)
  var stoolsRef = createMarketStools();
  var eatCount = 0;
  for (var si = 0; si < stoolsRef.length && eatCount < 40; si++) {
    if (si === 1 || si === 2) continue;
    var stSeat = stoolsRef[si];
    npcs.push({
      id: 'mk_eat_' + eatCount, x: stSeat.x, y: 0, z: stSeat.z, yaw: stSeat.yaw,
      role: 'customer', shirt: shirts[(eatCount + 2) % shirts.length], hair: hairs[eatCount % 4],
      moving: false, seated: true, eating: true, phase: rng() * 6.28
    });
    eatCount++;
  }
  while (eatCount < 40) {
    npcs.push({
      id: 'mk_eat_' + eatCount, x: (eatCount % 2 === 0 ? -5.4 : 5.4), y: 0, z: 61.2 + (eatCount % 6) * 2.4,
      yaw: (eatCount % 2 === 0 ? -Math.PI * 0.5 : Math.PI * 0.5),
      role: 'customer', shirt: shirts[eatCount % shirts.length], hair: hairs[eatCount % 4],
      moving: false, seated: true, eating: true, phase: rng() * 6.28
    });
    eatCount++;
  }

  // 3. 240 DÒNG NGƯỜI TRÀN KÍN THẢM ĐỎ TRUNG TÂM (X ∈ [-2.35, +2.35], tự lượn mượt qua 3 đảo giữa) & 2 CỔNG
  for (var ri = 0; ri < 240; ri++) {
    var rBaseX = -2.30 + rng() * 4.60;
    var rZ = -5.5 + rng() * 119.0;
    var rDir = (ri % 2 === 0) ? 1 : -1;
    var rYaw = (rDir > 0 ? 0 : Math.PI) + (rng() - 0.5) * 0.45;
    npcs.push({
      id: 'mk_rc_' + ri,
      x: rBaseX, y: 0, z: rZ, yaw: rYaw,
      role: 'customer', shirt: shirts[ri % shirts.length], hair: hairs[ri % 4],
      carryProp: shopperProps[ri % shopperProps.length],
      moving: true, seated: false, stream: true, redCarpet: true,
      dir: rDir, baseX: rBaseX, speed: 1.05 + rng() * 0.85,
      swayAmp: 0.25 + rng() * 0.45, swayFreq: 0.65 + rng() * 0.8,
      phase: rng() * 6.28
    });
  }

  // 4. 436 KHÁCH ĐI LOẠN XẠ 360° ĐA HƯỚNG + DỪNG XEM HÀNG / MẶC CẢ (WALK ↔ BROWSE)
  for (var wi = 0; wi < 436; wi++) {
    var startN = MARKET_CROWD_NODES[Math.floor(rng() * MARKET_CROWD_NODES.length)];
    var endN = MARKET_CROWD_NODES[Math.floor(rng() * MARKET_CROWD_NODES.length)];
    var sx = startN[0] + (rng() - 0.5) * 2.4;
    var sz = startN[1] + (rng() - 0.5) * 2.4;
    var tx = endN[0] + (rng() - 0.5) * 2.2;
    var tz = endN[1] + (rng() - 0.5) * 2.2;
    var startBrowsing = (wi % 5 === 0);
    var initYaw = Math.atan2(tx - sx, tz - sz);
    npcs.push({
      id: 'mk_w360_' + wi,
      x: sx, y: 0, z: sz, yaw: initYaw,
      tx: tx, tz: tz,
      state: startBrowsing ? 'BROWSE' : 'WALK',
      pauseTimer: startBrowsing ? (0.8 + rng() * 2.8) : 0,
      role: 'customer', shirt: shirts[(wi * 3) % shirts.length], hair: hairs[(wi + 1) % 4],
      carryProp: shopperProps[(wi + 2) % shopperProps.length],
      moving: !startBrowsing, seated: false, wander360: true,
      speed: 0.95 + rng() * 0.95, rngState: (wi * 1664525 + 1013904223) | 0,
      phase: rng() * 6.28
    });
  }

  // 5. 200 CỤM GIA ĐÌNH / BẠN BÈ ĐI CHEN LẤN LÁCH VAI (100 cặp/nhóm đi chéo đa hướng & xuyên cổng)
  for (var ji = 0; ji < 200; ji++) {
    var grp = Math.floor(ji / 2);
    var isLead = (ji % 2 === 0);
    var gNodeA = MARKET_CROWD_NODES[(grp * 7) % MARKET_CROWD_NODES.length];
    var gNodeB = MARKET_CROWD_NODES[(grp * 13 + 5) % MARKET_CROWD_NODES.length];
    var gFrac = (grp * 0.17) % 1.0;
    var gx = gNodeA[0] + (gNodeB[0] - gNodeA[0]) * gFrac + (isLead ? -0.32 : 0.34);
    var gz = gNodeA[1] + (gNodeB[1] - gNodeA[1]) * gFrac + (isLead ? -0.24 : 0.26);
    var gyaw = Math.atan2(gNodeB[0] - gNodeA[0], gNodeB[1] - gNodeA[1]);
    npcs.push({
      id: 'mk_jostle_' + ji,
      x: gx, y: 0, z: gz, yaw: gyaw,
      tx: gNodeB[0] + (isLead ? -0.32 : 0.34), tz: gNodeB[1] + (isLead ? -0.24 : 0.26),
      state: 'WALK', pauseTimer: 0,
      role: 'customer', shirt: shirts[(ji + 5) % shirts.length], hair: hairs[(ji + 2) % 4],
      carryProp: isLead ? 'bag' : 'coffee',
      moving: true, seated: false, wander360: true, jostle: true,
      speed: 1.05 + (grp % 5) * 0.15, rngState: (grp * 2246822519 + 3266489917) | 0,
      phase: (grp % 19) * 0.33 + (isLead ? 0 : 0.4)
    });
  }
  return npcs;
}

function createMarketTpsState() {
  var npcs = createMarketNpcs();
  var stools = createMarketStools();
  var traffic = (typeof createSaigonBackdropTraffic === 'function')
    ? createSaigonBackdropTraffic()
    : { vehicles: [], boats: [] };
  // 4 xe chạy ngoài phố Lê Thánh Tôn sau Lối Sau (Cửa Bắc Z > 108)
  var backVehicles = [
    { kind: 'bus',  x: -16.0, lane: 0, dir:  1, speed: 3.3, col: [0.10, 0.62, 0.42, 1] },
    { kind: 'taxi', x:   5.0, lane: 0, dir:  1, speed: 4.5, col: [0.96, 0.74, 0.16, 1] },
    { kind: 'car',  x:  15.0, lane: 1, dir: -1, speed: 4.1, col: [0.86, 0.20, 0.20, 1] },
    { kind: 'moto', x:  -6.0, lane: 1, dir: -1, speed: 5.2, col: [0.20, 0.48, 0.92, 1] }
  ];

  return {
    zone: 'south_hall',
    room: 'south_hall',
    pig: {
      x: 0.0, y: 0.0, z: 1.8, yaw: 0.0,
      targetX: 0.0, targetZ: 3.2,
      waypoints: [],
      walking: true, seated: false, seatChairId: -1,
      pendingSeatId: -1, pendingAction: null,
      eating: false, activeDish: 'banhcuon',
      wearingAoDai: false, outfit: 'none', boughtSamba: false,
      ateFood: false, boughtFruit: false,
      _stuckTimer: 0
    },
    stools: stools,
    npcs: npcs,
    southPeople: npcs.slice(0, 20),
    foodPeople: npcs.slice(20, 44),
    fruitPeople: npcs.slice(44, 68),
    traffic: traffic,
    backVehicles: backVehicles,
    southGateOpen: 0.0,
    northGateOpen: 0.0,
    rightDoorOpen: 0.0,
    exitFade: 0,
    exiting: false,
    onZoneChanged: null,
    ripples: [],
    toast: 'Chợ Bến Thành 120 Sạp Chi Tiết · 1.024 Người Vào Ra Liên Tục Cửa Nam ↔ Cửa Bắc! 🏪',
    toastUntil: 5.2,
    t: 0
  };
}

function clampMarketWalkPos(st, x, z) {
  var nx = Math.max(-23.4, Math.min(23.4, x));
  var nz = Math.max(0.65, Math.min(107.35, z));
  for (var i = 0; i < MARKET_STALL_AABBS.length; i++) {
    var b = MARKET_STALL_AABBS[i];
    if (nx > b.x1 - 0.34 && nx < b.x2 + 0.34 && nz > b.z1 - 0.34 && nz < b.z2 + 0.34) {
      var dl = Math.abs(nx - (b.x1 - 0.34)), dr = Math.abs(nx - (b.x2 + 0.34));
      var dt = Math.abs(nz - (b.z1 - 0.34)), db = Math.abs(nz - (b.z2 + 0.34));
      var m = Math.min(dl, dr, dt, db);
      if (m === dl) nx = b.x1 - 0.34;
      else if (m === dr) nx = b.x2 + 0.34;
      else if (m === dt) nz = b.z1 - 0.34;
      else nz = b.z2 + 0.34;
    }
  }
  return { x: nx, z: nz };
}

function marketSegHitsBox(ax, az, bx, bz, b, pad) {
  var x1 = b.x1 - pad, x2 = b.x2 + pad, z1 = b.z1 - pad, z2 = b.z2 + pad;
  var dx = bx - ax, dz = bz - az;
  var t0 = 0, t1 = 1;
  var p = [-dx, dx, -dz, dz];
  var q = [ax - x1, x2 - ax, az - z1, z2 - az];
  for (var i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-6) {
      if (q[i] < 0) return false;
    } else {
      var t = q[i] / p[i];
      if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
      else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
  }
  return t0 < t1;
}

function routeAroundMarketObstacles(startPt, endPt) {
  var out = [];
  var cur = startPt;
  var obs = MARKET_STALL_AABBS;
  for (var iter = 0; iter < 12; iter++) {
    var hitBox = null, pad = 0.22;
    for (var i = 0; i < obs.length; i++) {
      if (marketSegHitsBox(cur.x, cur.z, endPt.x, endPt.z, obs[i], pad)) {
        hitBox = obs[i];
        break;
      }
    }
    if (!hitBox) break;
    var cands = [
      { x: hitBox.x1 - 0.42, z: hitBox.z1 - 0.42, y: 0 },
      { x: hitBox.x2 + 0.42, z: hitBox.z1 - 0.42, y: 0 },
      { x: hitBox.x1 - 0.42, z: hitBox.z2 + 0.42, y: 0 },
      { x: hitBox.x2 + 0.42, z: hitBox.z2 + 0.42, y: 0 }
    ];
    var best = null, bestScore = 99999;
    for (var ci = 0; ci < cands.length; ci++) {
      var cp = cands[ci];
      if (cp.x < -23.2 || cp.x > 23.2 || cp.z < 0.8 || cp.z > 107.2) continue;
      if (Math.hypot(cp.x - cur.x, cp.z - cur.z) < 0.18) continue;
      var blocked = false;
      for (var j = 0; j < obs.length; j++) {
        if (marketSegHitsBox(cur.x, cur.z, cp.x, cp.z, obs[j], 0.14)) { blocked = true; break; }
      }
      if (blocked) continue;
      var stillHits = marketSegHitsBox(cp.x, cp.z, endPt.x, endPt.z, hitBox, pad) ? 40 : 0;
      var score = stillHits + Math.hypot(cp.x - cur.x, cp.z - cur.z) + Math.hypot(endPt.x - cp.x, endPt.z - cp.z);
      if (score < bestScore) { bestScore = score; best = cp; }
    }
    if (!best) break;
    out.push(best);
    cur = best;
  }
  out.push(endPt);
  return out;
}

function planMarketRealtimePath(st, tx, targetFloorY, tz, extraOpts) {
  var p = st.pig;
  var eo = extraOpts || {};
  p.seated = false;
  p.seatChairId = -1;
  p.eating = false;
  p.pendingSeatId = typeof eo.seatChairId === 'number' ? eo.seatChairId : -1;
  p.pendingAction = eo.pendingAction || null;
  if (eo.dish) p.activeDish = eo.dish;
  p._stuckTimer = 0;

  var pushed = (typeof pushPointOutOfBoxes === 'function')
    ? pushPointOutOfBoxes(tx, tz, MARKET_STALL_AABBS, 0.38)
    : { x: tx, z: tz };
  var cl = clampMarketWalkPos(st, pushed.x, pushed.z);
  tx = cl.x; tz = cl.z;

  var rawWps = [{ x: tx, y: 0, z: tz }];
  if (typeof planNavGraphRealtimePath === 'function') {
    planNavGraphRealtimePath(MARKET_NAV_GRAPH, st, tx, 0, tz, eo);
    rawWps = p.waypoints || rawWps;
  }

  var pre = [];
  var prevX = p.x, prevZ = p.z;
  for (var i = 0; i < rawWps.length; i++) {
    var wp = rawWps[i];
    if (Math.min(prevX, wp.x) < 2.0 && Math.max(prevX, wp.x) > -2.0 &&
        Math.min(prevZ, wp.z) < 23.2 && Math.max(prevZ, wp.z) > 19.4) {
      var sideX = ((prevX + wp.x) * 0.5 >= 0) ? 2.55 : -2.55;
      pre.push({ x: sideX, y: 0, z: 21.3 });
    }
    if (Math.min(prevX, wp.x) < 13.5 && Math.max(prevX, wp.x) > 9.7 &&
        Math.min(prevZ, wp.z) < 22.3 && Math.max(prevZ, wp.z) > 18.5) {
      var fSideX = ((prevX + wp.x) * 0.5 >= 11.6) ? 14.05 : 9.15;
      pre.push({ x: fSideX, y: 0, z: 20.4 });
    }
    pre.push(wp);
    prevX = wp.x; prevZ = wp.z;
  }
  var out = [];
  var curPt = { x: p.x, y: 0, z: p.z };
  for (var pi = 0; pi < pre.length; pi++) {
    var segs = routeAroundMarketObstacles(curPt, pre[pi]);
    for (var si = 0; si < segs.length; si++) out.push(segs[si]);
    curPt = pre[pi];
  }
  p.waypoints = out;
  p.targetX = out[0].x;
  p.targetZ = out[0].z;
  p.walking = true;
}

function navigateMarketToZone(st, zoneId) {
  var center = MARKET_ZONE_CENTERS[zoneId];
  if (!center) return;
  planMarketRealtimePath(st, center.x, 0, center.z, {});
}

function pushCrowdPointOut(x, z) {
  var nx = x, nz = z;
  for (var i = 0; i < MARKET_STALL_AABBS.length; i++) {
    var b = MARKET_STALL_AABBS[i];
    if (nz < b.z1 - 0.30 || nz > b.z2 + 0.30) continue;
    if (nx > b.x1 - 0.28 && nx < b.x2 + 0.28) {
      var dl = Math.abs(nx - (b.x1 - 0.28)), dr = Math.abs(nx - (b.x2 + 0.28));
      var dt = Math.abs(nz - (b.z1 - 0.28)), db = Math.abs(nz - (b.z2 + 0.28));
      var m = Math.min(dl, dr, dt, db);
      if (m === dl) nx = b.x1 - 0.28;
      else if (m === dr) nx = b.x2 + 0.28;
      else if (m === dt) nz = b.z1 - 0.28;
      else nz = b.z2 + 0.28;
    }
  }
  return { x: nx, z: nz };
}

function stepMarketNpcs(st, dt) {
  if (!st.npcs) return;
  var t = st.t;
  function smoothIslandPush(z, zA, zB, padZ, baseX, halfW) {
    if (z < zA - padZ || z > zB + padZ) return baseX;
    var u = z < zA ? (z - (zA - padZ)) / padZ : (z > zB ? ((zB + padZ) - z) / padZ : 1.0);
    var s = u * u * (3 - 2 * u);
    var side = baseX >= 0 ? 1 : -1;
    var targetX = side * (halfW + Math.abs(baseX) * 0.36);
    return baseX * (1 - s) + targetX * s;
  }
  for (var i = 0; i < st.npcs.length; i++) {
    var n = st.npcs[i];
    if (n.vendorIdle) {
      n.yaw = (n.baseYaw || 0) + Math.sin(t * 0.9 + n.phase) * 0.34;
    } else if (n.redCarpet) {
      var prevX = n.x, prevZ = n.z;
      n.z += n.dir * n.speed * dt;
      if (n.dir > 0 && n.z > 114.0) n.z = -5.5;
      else if (n.dir < 0 && n.z < -6.0) n.z = 113.5;
      var rx = n.baseX + Math.sin(t * n.swayFreq + n.phase) * n.swayAmp;
      // Lượn mượt hai bên qua 3 đảo giữa rồi hòa lại thẳng lên thảm đỏ trung tâm!
      rx = smoothIslandPush(n.z, 19.2, 25.4, 2.2, rx, 2.65);
      rx = smoothIslandPush(n.z, 41.6, 50.4, 2.4, rx, 2.82);
      rx = smoothIslandPush(n.z, 67.4, 74.6, 2.4, rx, 2.75);
      if (n.z < 3.5 || n.z > 104.5) rx = Math.max(-2.5, Math.min(2.5, rx));
      n.x = rx;
      var rdx = n.x - prevX, rdz = n.z - prevZ;
      if (rdx * rdx + rdz * rdz > 1e-6) n.yaw = Math.atan2(rdx, rdz);
    } else if (n.wander360) {
      if (n.state === 'BROWSE') {
        n.moving = false;
        n.pauseTimer -= dt;
        n.yaw += Math.sin(t * 1.4 + n.phase) * dt * 0.6;
        if (n.pauseTimer <= 0) {
          n.rngState = (Math.imul(n.rngState || (i + 17), 1664525) + 1013904223) | 0;
          var r1 = ((n.rngState >>> 0) % 1000) / 1000;
          n.rngState = (Math.imul(n.rngState, 1664525) + 1013904223) | 0;
          var r2 = ((n.rngState >>> 0) % 1000) / 1000;
          var pick = MARKET_CROWD_NODES[Math.floor(r1 * MARKET_CROWD_NODES.length)];
          n.tx = Math.max(-22.2, Math.min(22.2, pick[0] + (r2 - 0.5) * 3.0));
          n.tz = Math.max(1.2, Math.min(106.5, pick[1] + ((r1 * 7) % 1 - 0.5) * 3.0));
          n.state = 'WALK';
          n.moving = true;
        }
      } else {
        var dx = n.tx - n.x, dz = n.tz - n.z;
        var d = Math.hypot(dx, dz);
        if (d < 0.45) {
          if (n.jostle) {
            n.rngState = (Math.imul(n.rngState || (i + 31), 1664525) + 1013904223) | 0;
            var pickJ = MARKET_CROWD_NODES[(n.rngState >>> 0) % MARKET_CROWD_NODES.length];
            n.tx = pickJ[0] + (((i % 2 === 0) ? -0.35 : 0.35));
            n.tz = pickJ[1] + (((i % 2 === 0) ? -0.25 : 0.25));
          } else {
            n.state = 'BROWSE';
            n.moving = false;
            n.pauseTimer = 1.5 + ((i * 37) % 25) * 0.1;
          }
        } else {
          var step = Math.min(d, n.speed * dt);
          // Chen lấn lách vai tự nhiên (jostle) vuông góc hướng đi
          var jostleMag = n.jostle ? Math.sin(t * 3.1 + n.phase) * 0.42 : Math.sin(t * 1.9 + n.phase) * 0.16;
          var vx = (dx / d) - (dz / d) * jostleMag * 0.32;
          var vz = (dz / d) + (dx / d) * jostleMag * 0.32;
          var vl = Math.hypot(vx, vz) || 1;
          var nextPos = pushCrowdPointOut(n.x + (vx / vl) * step, n.z + (vz / vl) * step);
          var adx = nextPos.x - n.x, adz = nextPos.z - n.z;
          n.x = nextPos.x; n.z = nextPos.z;
          if (adx * adx + adz * adz > 1e-6) n.yaw = Math.atan2(adx, adz);
        }
      }
    }
  }
}

function stepMarketTps(st, dt) {
  st.t += dt;
  st._lastDt = dt;
  var p = st.pig;

  if (typeof stepSaigonBackdropTraffic === 'function' && st.traffic) {
    stepSaigonBackdropTraffic(st.traffic, dt);
  }
  if (st.backVehicles) {
    for (var bi = 0; bi < st.backVehicles.length; bi++) {
      var bv = st.backVehicles[bi];
      bv.x += bv.dir * bv.speed * dt;
      if (bv.dir > 0 && bv.x > 30) bv.x = -30;
      if (bv.dir < 0 && bv.x < -30) bv.x = 30;
    }
  }

  stepMarketNpcs(st, dt);

  if (!p.seated && p.walking) {
    var curWp = (p.waypoints && p.waypoints.length > 0) ? p.waypoints[0] : { x: p.targetX, z: p.targetZ };
    var dx = curWp.x - p.x, dz = curWp.z - p.z;
    var dist = Math.hypot(dx, dz);
    if (dist < 0.12) {
      p.x = curWp.x; p.z = curWp.z;
      if (p.waypoints && p.waypoints.length > 0) p.waypoints.shift();
      if (p.waypoints && p.waypoints.length > 0) {
        p.targetX = p.waypoints[0].x;
        p.targetZ = p.waypoints[0].z;
      } else {
        p.walking = false;
        if (p.pendingSeatId >= 0 && st.stools && st.stools[p.pendingSeatId]) {
          var sl = st.stools[p.pendingSeatId];
          p.x = sl.x; p.z = sl.z; p.y = 0;
          p.yaw = Math.atan2(sl.lookX - sl.x, sl.lookZ - sl.z);
          p.seated = true; p.seatChairId = sl.id;
          p.eating = (p.pendingAction === 'eat_banhcuon' || p.pendingAction === 'eat_dish');
          if (p.eating) {
            p.ateFood = true;
            st.toast = 'Đại Khu Ẩm Thực: Phở, Bún Bò Huế, Cơm Tấm, Bánh Xèo, Bánh Cuốn 50K, Chè & Dừa Xiêm! 🍜🥞';
            st.toastUntil = st.t + 4.4;
          } else {
            st.toast = 'Đã ngồi ghế inox Chợ Bến Thành! Bấm gọi món Việt hoặc chạm sàn tự đứng dậy 🪑';
            st.toastUntil = st.t + 3.8;
          }
          p.pendingSeatId = -1;
        }
        if (p.pendingAction === 'try_aodai') {
          p.wearingAoDai = !p.wearingAoDai;
          p.outfit = p.wearingAoDai ? 'aodai' : 'none';
          p.yaw = -Math.PI * 0.5;
          st.toast = p.wearingAoDai ? 'Sạp Hương Trinh 415: Đã ướm thử Áo Dài Lụa Hà Đông! 👘✨' : 'Đã xếp gọn Áo Dài Lụa!';
          st.toastUntil = st.t + 4.0;
        } else if (p.pendingAction === 'try_adidas') {
          var adSeq = ['adidas_jacket', 'adidas_polo', 'adidas_jogger', 'none'];
          var ai = adSeq.indexOf(p.outfit);
          p.outfit = adSeq[(ai + 1) % adSeq.length];
          p.wearingAoDai = false; p.boughtSamba = true;
          st.toast = p.outfit === 'none' ? 'Đã cởi đồ Adidas!' : 'Sạp Adidas 208: Đang thử bộ Adidas 3 Sọc + Giày & Túi! 🧥👟';
          st.toastUntil = st.t + 4.0;
        } else if (p.pendingAction === 'try_nike') {
          var nkSeq = ['nike_tee', 'nike_hoodie', 'none'];
          var ni = nkSeq.indexOf(p.outfit);
          p.outfit = nkSeq[(ni + 1) % nkSeq.length];
          p.wearingAoDai = false; p.boughtSamba = true;
          st.toast = p.outfit === 'none' ? 'Đã cởi đồ Nike!' : 'Sạp Nike 212: Đang thử áo Nike Swoosh thể thao cực ngầu! ✔️👕';
          st.toastUntil = st.t + 4.0;
        } else if (p.pendingAction === 'buy_shoes_bags') {
          p.boughtSamba = true;
          st.toast = 'Sạp 306: Đã chọn Giày Sneaker, Dép Da, Túi Xách & Đồng Hồ Bến Thành! 👟🎒';
          st.toastUntil = st.t + 4.0;
        } else if (p.pendingAction === 'buy_mango' || p.pendingAction === 'buy_tropical') {
          p.boughtFruit = true; p.boughtSamba = true;
          st.toast = 'Trái Cây 1029 Ngọc Hảo & Cửa Bắc: Sầu riêng Ri6, Măng cụt, Chôm chôm, Xoài cát & Dừa xiêm! 🥭🍈';
          st.toastUntil = st.t + 4.4;
        } else if (p.pendingAction === 'buy_coffee_dry') {
          p.boughtSamba = true;
          st.toast = 'Đồ Khô & Đặc Sản 823: Cà phê Chồn, Trà Sen, Hạt Điều, Tiêu & Nước Mắm Phú Quốc! ☕📦';
          st.toastUntil = st.t + 4.2;
        } else if (p.pendingAction === 'buy_craft') {
          p.boughtSamba = true;
          st.toast = 'Mỹ Nghệ Bến Thành: Gốm Bát Tràng, Sơn Mài, Nón Lá Bài Thơ & Mây Tre Đan! 🏺👒';
          st.toastUntil = st.t + 4.2;
        } else if (p.pendingAction === 'buy_seafood_flower') {
          p.boughtSamba = true;
          st.toast = 'Khu Tươi Sống Cửa Bắc: Tôm Sú, Cua Ghẹ, Hoa Sen & Hoa Cúc Tươi Rực Rỡ! 🦞💐';
          st.toastUntil = st.t + 4.2;
        } else if (p.pendingAction === 'exit_market') {
          st.exiting = true;
        }
        p.pendingAction = null;
      }
    } else {
      if (typeof slidePigStep === 'function') {
        var stpMk = slidePigStep(p, curWp.x, curWp.z, 3.6, dt, function(cx, cz) {
          return clampMarketWalkPos(st, cx, cz);
        });
        p.x = stpMk.x; p.z = stpMk.z;
        if (stpMk.stuck) {
          if (p.waypoints && p.waypoints.length > 0) p.waypoints.shift();
          if (!p.waypoints || p.waypoints.length === 0) { p.walking = false; p.pendingAction = null; }
          p._stuckTimer = 0;
        }
      } else {
        var spd = Math.min(dist, 3.6 * dt);
        var next = clampMarketWalkPos(st, p.x + (dx / dist) * spd, p.z + (dz / dist) * spd);
        p.x = next.x; p.z = next.z;
        var tyaw = Math.atan2(dx, dz);
        p.yaw = (typeof tpsLerpAngle === 'function') ? tpsLerpAngle(p.yaw || 0, tyaw, Math.min(1, dt * 12)) : tyaw;
      }
    }

    var newZone = getMarketZoneAt(p.x, p.z);
    if (newZone !== st.zone) {
      st.zone = newZone;
      st.room = newZone;
      if (typeof st.onZoneChanged === 'function') st.onZoneChanged(newZone);
    }
  }

  // CHỈ 2 LỐI RA DUY NHẤT: Lối Trước (Cửa Nam Z=0) & Lối Sau (Cửa Bắc Z=108)
  st.southGateOpen += (((st.exiting && p.z < 54.0) ? 0.92 : 0.0) - st.southGateOpen) * Math.min(1, dt * 6.0);
  st.northGateOpen += (((st.exiting && p.z >= 54.0) ? 0.92 : 0.0) - st.northGateOpen) * Math.min(1, dt * 6.0);
  st.rightDoorOpen = st.southGateOpen;
  if (st.exiting) st.exitFade = Math.min(1, st.exitFade + dt * 4.2);

  for (var ri = st.ripples.length - 1; ri >= 0; ri--) {
    st.ripples[ri].t += dt;
    if (st.ripples[ri].t > 0.75) st.ripples.splice(ri, 1);
  }
}

/* ==================== 2. RAYCAST 3D TƯƠNG TÁC MỌI SẠP & CHỈ 2 LỐI RA TRƯỚC/SAU ==================== */
function rayMarketSphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, rad) {
  var ocx = cx - ox, ocy = cy - oy, ocz = cz - oz;
  var proj = ocx * dx + ocy * dy + ocz * dz;
  if (proj < 0.2 || proj > 44) return -1;
  var d2 = (ocx * ocx + ocy * ocy + ocz * ocz) - proj * proj;
  return d2 <= rad * rad ? proj : -1;
}

function pickMarketTarget3D(cam, st, sx, sy) {
  var nx = (sx - cam.vw * 0.5) / (cam.focal || 400);
  var ny = (cam.vh * 0.5 - sy) / (cam.focal || 400);
  var dx = cam.F.x + cam.R.x * nx + cam.U.x * ny;
  var dy = cam.F.y + cam.R.y * nx + cam.U.y * ny;
  var dz = cam.F.z + cam.R.z * nx + cam.U.z * ny;
  var dl = Math.hypot(dx, dy, dz) || 1;
  dx /= dl; dy /= dl; dz /= dl;
  var ox = cam.pos.x, oy = cam.pos.y, oz = cam.pos.z;

  // 1. Ghế đẩu inox
  if (st.stools) {
    var bestS = null, bestT = 999;
    for (var i = 0; i < st.stools.length; i++) {
      var sl = st.stools[i];
      var ht = rayMarketSphere(ox, oy, oz, dx, dy, dz, sl.x, 0.32, sl.z, 0.55);
      if (ht > 0 && ht < bestT) { bestT = ht; bestS = sl; }
    }
    if (bestS) return { kind: 'stool', stool: bestS, x: bestS.x, y: 0, z: bestS.z };
  }

  // 2. Các cụm sạp suốt 108m + ĐÚNG 2 LỐI RA (Z=0 & Z=108)
  var spots = [
    { cx: -19.0, cy: 1.0, cz:  7.8, r: 2.5, tgt: { kind: 'aodai',      x: -14.8, y: 0, z:  7.8 } },
    { cx:  -7.4, cy: 1.0, cz:  6.5, r: 2.0, tgt: { kind: 'try_adidas', x:  -4.8, y: 0, z:  6.5 } },
    { cx:   7.4, cy: 1.0, cz:  6.5, r: 2.0, tgt: { kind: 'try_nike',   x:   4.8, y: 0, z:  6.5 } },
    { cx:  -7.4, cy: 0.9, cz: 12.4, r: 1.8, tgt: { kind: 'buy_shoes',  x:  -4.8, y: 0, z: 12.4 } },
    { cx:   7.4, cy: 0.9, cz: 12.4, r: 1.8, tgt: { kind: 'buy_shoes',  x:   4.8, y: 0, z: 12.4 } },
    { cx:  19.0, cy: 1.0, cz:  7.8, r: 2.5, tgt: { kind: 'buy_coffee', x:  14.8, y: 0, z:  7.8 } },
    { cx:   0.0, cy: 0.9, cz: 21.3, r: 2.0, tgt: { kind: 'food',       x: -0.38, y: 0, z: 19.15, stoolId: 1, dish: 'banhcuon' } },
    { cx:  11.6, cy: 0.9, cz: 20.4, r: 2.0, tgt: { kind: 'fruit',      x:  11.6, y: 0, z: 18.0 } },
    { cx: -19.0, cy: 1.0, cz: 42.5, r: 2.5, tgt: { kind: 'buy_craft',  x: -14.8, y: 0, z: 42.5 } },
    { cx:  19.0, cy: 1.0, cz: 42.5, r: 2.5, tgt: { kind: 'buy_coffee', x:  14.8, y: 0, z: 42.5 } },
    { cx:  -9.0, cy: 0.9, cz: 62.5, r: 2.2, tgt: { kind: 'food',       x:  -5.4, y: 0, z: 62.5, stoolId: 4, dish: 'pho' } },
    { cx:  -9.0, cy: 0.9, cz: 71.5, r: 2.2, tgt: { kind: 'food',       x:  -5.4, y: 0, z: 71.5, stoolId: 5, dish: 'bunbo' } },
    { cx:   9.0, cy: 0.9, cz: 62.5, r: 2.2, tgt: { kind: 'food',       x:   5.4, y: 0, z: 62.5, stoolId: 6, dish: 'banhxeo' } },
    { cx:   9.0, cy: 0.9, cz: 71.5, r: 2.2, tgt: { kind: 'food',       x:   5.4, y: 0, z: 71.5, stoolId: 7, dish: 'che' } },
    { cx:  -8.5, cy: 1.0, cz: 88.0, r: 2.6, tgt: { kind: 'fruit',      x:  -8.5, y: 0, z: 82.5 } },
    { cx:   8.5, cy: 1.0, cz: 88.0, r: 2.6, tgt: { kind: 'fruit',      x:   8.5, y: 0, z: 82.5 } },
    { cx: -19.0, cy: 1.0, cz: 88.0, r: 2.4, tgt: { kind: 'buy_fresh',  x: -14.8, y: 0, z: 88.0 } },
    { cx:  19.0, cy: 1.0, cz: 88.0, r: 2.4, tgt: { kind: 'buy_fresh',  x:  14.8, y: 0, z: 88.0 } },
    // Chỉ 2 lối ra duy nhất: Lối Trước (Z = 0) & Lối Sau (Z = 108)
    { cx:   0.0, cy: 1.6, cz:   0.1, r: 2.4, tgt: { kind: 'exit',      x:  0.0,  y: 0, z:   1.2 } },
    { cx:   0.0, cy: 1.6, cz: 107.9, r: 2.4, tgt: { kind: 'exit',      x:  0.0,  y: 0, z: 106.8 } }
  ];
  var bestSpot = null, bestSpotT = 999;
  for (var si = 0; si < spots.length; si++) {
    var sp = spots[si];
    var ts = rayMarketSphere(ox, oy, oz, dx, dy, dz, sp.cx, sp.cy, sp.cz, sp.r);
    if (ts > 0 && ts < bestSpotT) { bestSpotT = ts; bestSpot = sp.tgt; }
  }
  if (bestSpot) return bestSpot;

  // 3. Chạm sàn trong toàn đại sảnh 48m × 108m
  if (dy < -0.025) {
    var tFloor = -oy / dy;
    if (tFloor > 0.2 && tFloor < 48) {
      var fx = ox + dx * tFloor, fz = oz + dz * tFloor;
      if (fx >= -24.0 && fx <= 24.0 && fz >= 0.0 && fz <= 108.0) {
        var cl = clampMarketWalkPos(st, fx, fz);
        return { kind: 'floor', x: cl.x, y: 0, z: cl.z };
      }
    }
  }
  return null;
}

/* ==================== 3. RENDER WEBGL 3D CHỢ 48×108M + KHUÔN VIÊN XE CỘ DỌC SÔNG BẠCH ĐẰNG MỜ SƯƠNG ==================== */
var MARKET_ATMO = {
  clearColor: [0.24, 0.20, 0.18, 1.0],
  hemiLow: [0.38, 0.30, 0.22],
  hemiHigh: [0.84, 0.76, 0.62],
  sunDir: [0.24, 0.88, -0.40],
  sunCol: [1.10, 0.96, 0.72],
  wrapBias: 0.48,
  outdoorRect: [1.0, 0.2, 0.0, 0.40],
  // Sương mờ nhẹ giúp Sông Bạch Đằng & Skyline ngoài cửa hiện lên bảng lảng đầy chiều sâu!
  fogCol: [0.66, 0.74, 0.84],
  fogParams: [22.0, 62.0, 0.44]
};

function drawMarketHangingLampWebgl(wgl, x, z, col) {
  var dm = wgl.drawMesh;
  dm('cyl', 'white', x, 5.7, z, 0, 0, 0, 0.03, 3.6, 0.03, { tint: [0.16, 0.12, 0.08, 1] });
  dm('cone', 'white', x, 3.95, z, 0, 0, 0, 0.56, 0.22, 0.56, { tint: col });
  dm('sphere', 'white', x, 3.82, z, 0, 0, 0, 0.16, 0.16, 0.16, { tint: [1.0, 0.90, 0.50, 1], emissive: 1.5 });
}

function drawMarketCeilingFanWebgl(wgl, x, z, t, phase) {
  var dm = wgl.drawMesh;
  dm('cyl', 'white', x, 6.2, z, 0, 0, 0, 0.06, 2.4, 0.06, { tint: [0.20, 0.22, 0.26, 1] });
  dm('cyl', 'white', x, 5.02, z, 0, 0, 0, 0.32, 0.10, 0.32, { tint: [0.28, 0.32, 0.38, 1] });
  var base = t * 5.6 + (phase || 0);
  for (var i = 0; i < 3; i++) {
    var a = base + (i * Math.PI * 2) / 3;
    dm('box', 'white', x + Math.sin(a) * 0.62, 5.00, z + Math.cos(a) * 0.62, 0, a, 0, 0.18, 0.025, 1.12, { tint: [0.46, 0.52, 0.60, 1] });
  }
}

function drawMarketPropPhoPotWebgl(wgl, x, y, z) {
  var dm = wgl.drawMesh;
  dm('cyl', 'white', x, y + 0.26, z, 0, 0, 0, 0.66, 0.52, 0.66, { tint: [0.80, 0.84, 0.88, 1], specPow: 96, rim: 0.28 });
  dm('cyl', 'white', x, y + 0.53, z, 0, 0, 0, 0.56, 0.02, 0.56, { tint: [0.88, 0.56, 0.14, 1] });
}

function drawMarketPropCoconutClusterWebgl(wgl, x, y, z) {
  var dm = wgl.drawMesh;
  var pts = [[-0.18, 0, 0], [0.18, 0, 0], [0, 0, 0.20], [-0.08, 0.24, 0.08], [0.10, 0.24, 0.10]];
  for (var i = 0; i < pts.length; i++) {
    dm('sphere', 'white', x + pts[i][0], y + 0.14 + pts[i][1], z + pts[i][2], 0, 0, 0, 0.28, 0.26, 0.28, { tint: [0.12, 0.56, 0.22, 1], specPow: 48 });
  }
}

function drawMarketPropBanhBeoTrayWebgl(wgl, x, y, z) {
  var dm = wgl.drawMesh;
  dm('cyl', 'white', x, y + 0.02, z, 0, 0, 0, 0.54, 0.04, 0.54, { tint: [0.82, 0.86, 0.90, 1], specPow: 72 });
  var pts = [[-0.14, -0.10], [0.14, -0.10], [0, 0], [-0.14, 0.12], [0.14, 0.12]];
  for (var i = 0; i < pts.length; i++) {
    dm('cup', 'white', x + pts[i][0], y + 0.06, z + pts[i][1], 0, 0, 0, 0.11, 0.06, 0.11, { tint: [0.98, 0.98, 0.98, 1] });
    dm('sphere', 'white', x + pts[i][0], y + 0.09, z + pts[i][1], 0, 0, 0, 0.05, 0.03, 0.05, { tint: [0.92, 0.34, 0.08, 1] });
  }
}

function renderMarketWebglScene(wgl, cam, st, W, H) {
  computeWebglTpsCamera(cam, st.pig, MARKET_NAV_GRAPH, st._lastDt || 0.016);
  var p = st.pig;
  var atmo = {
    clearColor: MARKET_ATMO.clearColor,
    hemiLow: MARKET_ATMO.hemiLow,
    hemiHigh: MARKET_ATMO.hemiHigh,
    sunDir: MARKET_ATMO.sunDir,
    sunCol: MARKET_ATMO.sunCol,
    wrapBias: MARKET_ATMO.wrapBias,
    outdoorRect: MARKET_ATMO.outdoorRect,
    fogCol: MARKET_ATMO.fogCol,
    fogParams: MARKET_ATMO.fogParams,
    lights: [
      { pos: [0.0, 5.8, Math.max(8, Math.min(98, p.z - 8))], col: [1.10, 0.88, 0.52] },
      { pos: [0.0, 5.8, Math.max(12, Math.min(102, p.z + 8))], col: [1.14, 0.88, 0.50] },
      { pos: [-12.0, 5.6, p.z], col: [1.05, 0.86, 0.50] },
      { pos: [ 12.0, 5.6, p.z], col: [1.05, 0.86, 0.50] }
    ]
  };
  wgl.beginFrame(W, H, cam, atmo);
  var dm = wgl.drawMesh;

  // Distance culling 30m theo camera (hiệu năng ổn định 60fps ngay cả khi sảnh dài 108m & 56 NPC)
  function inRangeZ(z1, z2, margin) {
    var m = margin || 32.0;
    return z2 >= cam.pos.z - m && z1 <= cam.pos.z + m;
  }
  function nearCam(wx, wz, rad) {
    return Math.hypot(wx - cam.pos.x, wz - cam.pos.z) <= (rad || 28.0);
  }

  /* ---------------- A. KHUÔN VIÊN 2 LỐI RA: TRƯỚC (XE CỘ + DỌC SÔNG BẠCH ĐẰNG MỜ SƯƠNG) & SAU (PHỐ XE CHẠY) ---------------- */
  if (cam.pos.z < 40.0 || p.z < 36.0) {
    // Khuôn viên hiên Cửa Nam (Z ∈ [-2.0, 0.0]): Sân gạch rộng + bồn cây + xe máy dựng trước cửa
    dm('box', 'marketTileSouth', 0, -0.06, -1.0, 0, 0, 0, 52.0, 0.12, 2.2, { tint: [0.92, 0.88, 0.82, 1], us: 18, vs: 1 });
    if (typeof drawSaigonStreetBackdrop3D === 'function') {
      drawSaigonStreetBackdrop3D(wgl, st, st.traffic, {
        centerX: 0.0,
        frontZ: -1.8,
        width: 72,
        leftNeighborX: -29.0,
        rightNeighborX: 29.0,
        neighborHeight: 8.2
      });
      // Lớp sương mờ bảng lảng dọc Sông Bạch Đằng giống hiệu ứng chiều sâu Cafe/Adidas
      wgl.setBlend('alpha');
      dm('quad', 'white', 0, 4.5, -14.0, 0, 0, 0, 72, 10.0, 1, { tint: [0.76, 0.84, 0.92, 0.24], emissive: 1.0 });
      wgl.setBlend(null);
    } else {
      dm('quad', 'white', 0, 2.2, -0.22, 0, 0, 0, 6.4, 4.4, 1, { tint: [0.85, 0.90, 0.96, 1], emissive: 0.72 });
    }
  }
  if (cam.pos.z > 68.0 || p.z > 72.0) {
    // Khuôn viên Lối Sau Cửa Bắc (Z = 108..126): Vỉa hè cây xanh, đường Lê Thánh Tôn 2 làn xe chạy & nhà phố
    dm('box', 'marketTileFruit', 0, -0.06, 109.2, 0, 0, 0, 54.0, 0.12, 2.6, { tint: [0.90, 0.88, 0.82, 1], us: 18, vs: 1 });
    dm('box', 'white', 0, -0.09, 113.0, 0, 0, 0, 58.0, 0.08, 5.2, { tint: [0.22, 0.26, 0.34, 1] });
    dm('box', 'white', 0, -0.04, 113.0, 0, 0, 0, 54.0, 0.02, 0.14, { tint: [0.98, 0.84, 0.20, 1] });
    dm('box', 'marketWallGold', 0, 4.2, 121.0, 0, Math.PI, 0, 56.0, 8.6, 5.0, { tint: [0.88, 0.84, 0.76, 1], us: 8, vs: 2 });
    if (st.backVehicles) {
      for (var bvi = 0; bvi < st.backVehicles.length; bvi++) {
        var bv = st.backVehicles[bvi];
        var bvz = bv.lane === 0 ? 111.7 : 114.2;
        dm('box', 'white', bv.x, 0.56, bvz, 0, 0, 0, bv.kind === 'bus' ? 3.4 : (bv.kind === 'moto' ? 1.2 : 2.2), 0.78, 0.95, { tint: bv.col });
      }
    }
  }

  /* ---------------- B. SÀN Ô BÀN CỜ 48m × 108m, MÁI VÒM 7.6M & CỬA GIÓ LOUVERS ---------------- */
  for (var seg = 0; seg < 6; seg++) {
    var sz0 = seg * 18.0, sz1 = sz0 + 18.0, szc = sz0 + 9.0;
    if (!inRangeZ(sz0, sz1, 36.0)) continue;
    var fTex = seg < 2 ? 'marketTileSouth' : (seg < 4 ? 'marketTileFood' : 'marketTileFruit');
    dm('box', fTex, -12.0, -0.05, szc, 0, 0, 0, 24.0, 0.10, 18.0, { tint: [1,1,1,1], us: 8, vs: 6 });
    dm('box', fTex,  12.0, -0.05, szc, 0, 0, 0, 24.0, 0.10, 18.0, { tint: [1,1,1,1], us: 8, vs: 6 });
    dm('box', 'white', 0.0, 0.008, szc, 0, 0, 0, 5.2, 0.012, 17.9, { tint: [0.56, 0.11, 0.15, 1] });
    // Mái kèo thép & giếng trời & louvers
    dm('box', 'marketRoofPanel', 0.0, 7.68, szc, 0, 0, 0, 48.2, 0.18, 18.0, { tint: [1,1,1,1], us: 12, vs: 6 });
    dm('quad', 'marketSkylight', 0.0, 7.56, szc, Math.PI * 0.5, 0, 0, 5.2, 17.6, 1, { tint: [1,1,1,1], emissive: 1.0, us: 1, vs: 4 });
    dm('box', 'white', 0.0, 7.12, szc, 0, 0, 0, 47.6, 0.24, 0.26, { tint: [0.22, 0.34, 0.26, 1] });
    dm('quad', 'marketLouvers', -12.0, 6.82, szc, 0, 0, 0, 10.0, 0.78, 1, { tint: [1,1,1,1], emissive: 0.55 });
    dm('quad', 'marketLouvers',  12.0, 6.82, szc, 0, 0, 0, 10.0, 0.78, 1, { tint: [1,1,1,1], emissive: 0.55 });
    // Cột thép dọc đại sảnh
    var cxs = [-15.2, -4.4, 4.4, 15.2];
    for (var ci = 0; ci < cxs.length; ci++) {
      dm('box', 'white', cxs[ci], 3.65, szc, 0, 0, 0, 0.34, 7.3, 0.34, { tint: [0.20, 0.32, 0.24, 1] });
    }
    // Tường Đông & Tây đóng kín 100% (KHÔNG làm cửa thoát ở Đông/Tây!)
    dm('box', 'marketWallGold', -24.08, 3.8, szc, 0, 0, 0, 0.16, 7.6, 18.0, { tint: [1,1,1,1], us: 6, vs: 2.5 });
    dm('box', 'marketWallGold',  24.08, 3.8, szc, 0, 0, 0, 0.16, 7.6, 18.0, { tint: [1,1,1,1], us: 6, vs: 2.5 });
    dm('quad', 'marketLouvers', -23.94, 6.2, szc, 0,  Math.PI * 0.5, 0, 14.0, 0.85, 1, { tint: [1,1,1,1], emissive: 0.55 });
    dm('quad', 'marketLouvers',  23.94, 6.2, szc, 0, -Math.PI * 0.5, 0, 14.0, 0.85, 1, { tint: [1,1,1,1], emissive: 0.55 });
  }

  // Mặt tiền Cửa Nam (Z = 0, mở cổng chính [-3.2, 3.2] + 2 cửa sổ vòm [-16..-7] & [7..16] ngắm xe cộ & Sông Bạch Đằng!)
  if (inRangeZ(0, 4, 42)) {
    dm('box', 'marketWallGold', -20.0, 3.8, -0.08, 0, 0, 0, 8.0, 7.6, 0.16, { tint: [1,1,1,1], us: 3, vs: 2.5 });
    dm('box', 'marketWallGold',  20.0, 3.8, -0.08, 0, 0, 0, 8.0, 7.6, 0.16, { tint: [1,1,1,1], us: 3, vs: 2.5 });
    dm('box', 'marketWallGold',  -5.1, 3.8, -0.08, 0, 0, 0, 3.8, 7.6, 0.16, { tint: [1,1,1,1], us: 1.5, vs: 2.5 });
    dm('box', 'marketWallGold',   5.1, 3.8, -0.08, 0, 0, 0, 3.8, 7.6, 0.16, { tint: [1,1,1,1], us: 1.5, vs: 2.5 });
    dm('box', 'marketWallGold',   0.0, 5.7, -0.08, 0, 0, 0, 6.4, 3.8, 0.16, { tint: [1,1,1,1], us: 2.5, vs: 1.5 });
    dm('box', 'marketWallGold', -11.5, 0.65,-0.08, 0, 0, 0, 9.0, 1.3, 0.16, { tint: [1,1,1,1], us: 3, vs: 0.5 });
    dm('box', 'marketWallGold', -11.5, 6.3, -0.08, 0, 0, 0, 9.0, 2.6, 0.16, { tint: [1,1,1,1], us: 3, vs: 1 });
    dm('box', 'marketWallGold',  11.5, 0.65,-0.08, 0, 0, 0, 9.0, 1.3, 0.16, { tint: [1,1,1,1], us: 3, vs: 0.5 });
    dm('box', 'marketWallGold',  11.5, 6.3, -0.08, 0, 0, 0, 9.0, 2.6, 0.16, { tint: [1,1,1,1], us: 3, vs: 1 });
    dm('quad', 'marketIronGate', -2.4, 1.85, 0.04, 0, 0, 0, 1.6, 3.7, 1, { tint: [1,1,1,1] });
    var sgA = st.southGateOpen * 1.15;
    dm('quad', 'marketIronGate', 3.2 - Math.cos(sgA) * 0.8, 1.85, 0.04 + Math.sin(sgA) * 0.8, 0, -sgA, 0, 1.6, 3.7, 1, { tint: [1,1,1,1] });
    dm('quad', 'signCuaSo1', 0.0, 4.35, 0.06, 0, 0, 0, 5.8, 1.15, 1, { tint: [1,1,1,1] });
  }

  // Mặt hậu Lối Sau Cửa Bắc (Z = 108, mở cổng [-3.2, 3.2] + 2 cửa sổ vòm [-16..-7] & [7..16])
  if (inRangeZ(104, 108, 42)) {
    dm('box', 'marketWallGold', -20.0, 3.8, 108.08, 0, 0, 0, 8.0, 7.6, 0.16, { tint: [1,1,1,1], us: 3, vs: 2.5 });
    dm('box', 'marketWallGold',  20.0, 3.8, 108.08, 0, 0, 0, 8.0, 7.6, 0.16, { tint: [1,1,1,1], us: 3, vs: 2.5 });
    dm('box', 'marketWallGold',  -5.1, 3.8, 108.08, 0, 0, 0, 3.8, 7.6, 0.16, { tint: [1,1,1,1], us: 1.5, vs: 2.5 });
    dm('box', 'marketWallGold',   5.1, 3.8, 108.08, 0, 0, 0, 3.8, 7.6, 0.16, { tint: [1,1,1,1], us: 1.5, vs: 2.5 });
    dm('box', 'marketWallGold',   0.0, 5.7, 108.08, 0, 0, 0, 6.4, 3.8, 0.16, { tint: [1,1,1,1], us: 2.5, vs: 1.5 });
    dm('box', 'marketWallGold', -11.5, 0.65,108.08, 0, 0, 0, 9.0, 1.3, 0.16, { tint: [1,1,1,1], us: 3, vs: 0.5 });
    dm('box', 'marketWallGold', -11.5, 6.3, 108.08, 0, 0, 0, 9.0, 2.6, 0.16, { tint: [1,1,1,1], us: 3, vs: 1 });
    dm('box', 'marketWallGold',  11.5, 0.65,108.08, 0, 0, 0, 9.0, 1.3, 0.16, { tint: [1,1,1,1], us: 3, vs: 0.5 });
    dm('box', 'marketWallGold',  11.5, 6.3, 108.08, 0, 0, 0, 9.0, 2.6, 0.16, { tint: [1,1,1,1], us: 3, vs: 1 });
    dm('quad', 'marketIronGate', -2.4, 1.85, 107.96, 0, Math.PI, 0, 1.6, 3.7, 1, { tint: [1,1,1,1] });
    var ngA = st.northGateOpen * 1.15;
    dm('quad', 'marketIronGate', 3.2 - Math.cos(ngA) * 0.8, 1.85, 107.96 - Math.sin(ngA) * 0.8, 0, Math.PI + ngA, 0, 1.6, 3.7, 1, { tint: [1,1,1,1] });
    dm('quad', 'signCuaBac', 0.0, 4.35, 107.94, 0, Math.PI, 0, 6.2, 1.15, 1, { tint: [1,1,1,1] });
  }

  /* ---------------- C. 122 SẠP → 19 KIẾN TRÚC ĐỘC BẢN THEO NGHỀ CÓ VI HOẠT ẢNH & 3-TIER LOD (QĐ 265) ---------------- */
  function dLoc(s, cR, sR, ry, mesh, tex, lx, ly, lz, rrx, rry, rrz, sx, sy, sz, opts) {
    dm(mesh, tex, s.cx + lx * cR + lz * sR, ly, s.cz - lx * sR + lz * cR, rrx || 0, ry + (rry || 0), rrz || 0, sx, sy, sz, opts);
  }

  function drawStallOverheadStructure(s, cR, sR, ry, near, mid, frameCol, poleH) {
    var sw = s.sw, sd = s.sd, hw = sw * 0.5, hd = sd * 0.5;
    if (mid) {
      dLoc(s, cR, sR, ry, 'box', 'white', -hw + 0.06, poleH * 0.5, hd - 0.06, 0, 0, 0, 0.07, poleH, 0.07, { tint: frameCol });
      dLoc(s, cR, sR, ry, 'box', 'white',  hw - 0.06, poleH * 0.5, hd - 0.06, 0, 0, 0, 0.07, poleH, 0.07, { tint: frameCol });
      dLoc(s, cR, sR, ry, 'box', 'white', 0, poleH - 0.04, hd - 0.06, 0, 0, 0, sw, 0.07, 0.07, { tint: frameCol });
    }
    dLoc(s, cR, sR, ry, 'box', s.awningTex || 'awningRedTex', 0, poleH + 0.06, 0.14, 0.28, 0, 0, sw + 0.14, 0.06, sd * 0.72 + 0.35, { tint: [1,1,1,1], us: 2, vs: 1 });
    if (s.signTex) {
      dLoc(s, cR, sR, ry, 'box', 'white', 0, poleH + 0.24, hd + 0.06, 0, 0, 0, sw * 0.90, 0.48, 0.06, { tint: [0.16, 0.12, 0.10, 1] });
      dLoc(s, cR, sR, ry, 'quad', s.signTex, 0, poleH + 0.24, hd + 0.10, 0, 0, 0, sw * 0.88, 0.44, 1, { tint: [1,1,1,1] });
    }
    if (near && s.sizeTier !== 'mini') {
      dLoc(s, cR, sR, ry, 'sphere', 'white', -hw * 0.44, poleH - 0.14, hd + 0.18, 0, 0, 0, 0.10, 0.10, 0.10, { tint: [1.0, 0.92, 0.58, 1], emissive: 1.4 });
      dLoc(s, cR, sR, ry, 'sphere', 'white',  hw * 0.44, poleH - 0.14, hd + 0.18, 0, 0, 0, 0.10, 0.10, 0.10, { tint: [1.0, 0.92, 0.58, 1], emissive: 1.4 });
    }
  }

  function drawRisingVapor(s, cR, sR, ry, lx, baseY, lz, t, phase, count, isSmoke) {
    wgl.setBlend('alpha');
    for (var vi = 0; vi < count; vi++) {
      var u = ((t * (isSmoke ? 0.52 : 0.72) + phase + vi / count) % 1.0);
      var wy = baseY + u * (isSmoke ? 0.95 : 0.72);
      var swX = lx + Math.sin(u * 5.2 + phase) * 0.10;
      var rad = (isSmoke ? 0.14 : 0.10) + u * (isSmoke ? 0.22 : 0.14);
      var alp = Math.sin(u * Math.PI) * (isSmoke ? 0.32 : 0.28);
      dLoc(s, cR, sR, ry, 'sphere', 'white', swX, wy, lz, 0, 0, 0, rad, rad * 0.85, rad, {
        tint: isSmoke ? [0.88, 0.90, 0.94, alp] : [0.98, 0.99, 1.0, alp], emissive: 0.9
      });
    }
    wgl.setBlend(null);
  }

  // ---- 7 KIẾN TRÚC ẨM THỰC ĐỘC BẢN (KHÁC HẲN NHAU 100%) ----

  // 1. QUÁN CƠM TẤM SƯỜN NƯỚNG: Lò than đỏ + vỉ 4 miếng sườn cánh gián + chụp hút khói tôn & khói bay + tủ nghiêng 6 khay
  function drawComTamGrillStall3D(s, cR, sR, ry, t, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5, mir = (s.seed % 2 === 0) ? 1 : -1;
    dLoc(s, cR, sR, ry, 'box', 'white', 0, 0.06, 0, 0, 0, 0, sw - 0.14, 0.12, sd - 0.14, { tint: [0.22, 0.18, 0.16, 1] });
    dLoc(s, cR, sR, ry, 'box', 'marketCeramicTile', 0, 0.46, 0, 0, 0, 0, sw - 0.04, 0.68, sd - 0.06, { tint: [1.0, 0.95, 0.88, 1], us: 2, vs: 1 });
    dLoc(s, cR, sR, ry, 'box', 'marketInoxTex', 0, 0.83, 0.05, 0, 0, 0, sw + 0.10, 0.07, sd + 0.08, { tint: [1,1,1,1], specPow: 96 });
    // Lò than nướng sườn chữ nhật + chụp hút khói tôn vươn cao 2.4m (dấu hiệu nhận diện ngay từ xa!)
    var gx = mir * hw * 0.44, gz = hd - 0.36;
    dLoc(s, cR, sR, ry, 'box', 'white', gx, 0.98, gz, 0, 0, 0, sw * 0.34, 0.24, 0.54, { tint: [0.16, 0.18, 0.20, 1] });
    dLoc(s, cR, sR, ry, 'box', 'white', gx, 1.11, gz, 0, 0, 0, sw * 0.30, 0.03, 0.46, { tint: [0.96, 0.32, 0.06, 1], emissive: 1.2 + Math.sin(t * 7 + s.seed) * 0.2 });
    if (mid) {
      dLoc(s, cR, sR, ry, 'cone', 'marketInoxTex', gx, 1.98, gz, 0, 0, 0, sw * 0.42, 0.36, 0.72, { tint: [0.76, 0.80, 0.86, 1], specPow: 80 });
      dLoc(s, cR, sR, ry, 'cyl', 'marketInoxTex', gx, 2.38, gz, 0, 0, 0, 0.24, 0.54, 0.24, { tint: [0.70, 0.75, 0.82, 1] });
    }
    // Nửa đối diện: Tủ kính nghiêng bày 6 khay sườn bì chả ốp la (comTamGrillTex)
    var tx = -mir * hw * 0.28;
    dLoc(s, cR, sR, ry, 'box', 'comTamGrillTex', tx, 1.10, hd - 0.34, 0.26, 0, 0, sw * 0.48, 0.42, 0.60, { tint: [1,1,1,1] });
    if (near) {
      // 4 miếng sườn nướng cánh gián nằm trên vỉ lưới + nồi cơm tấm tròn to + 3 cuộn khói bay
      for (var ri = 0; ri < 4; ri++) {
        dLoc(s, cR, sR, ry, 'box', 'white', gx + (ri - 1.5) * 0.22, 1.15, gz + ((ri % 2) ? 0.08 : -0.08), 0, 0.18 * ri, 0, 0.16, 0.04, 0.22, { tint: [0.46, 0.18, 0.06, 1] });
      }
      dLoc(s, cR, sR, ry, 'cyl', 'marketInoxTex', tx + mir * 0.08, 1.04, -0.05, 0, 0, 0, 0.48, 0.34, 0.48, { tint: [0.90, 0.94, 0.98, 1], specPow: 96 });
      drawRisingVapor(s, cR, sR, ry, gx, 1.22, gz, t, s.seed * 0.7, 3, true);
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.58, 0.14, 0.10, 1], 2.55);
  }

  // 2. QUÁN BÁNH XÈO MIỀN TÂY: 3 bếp lò lửa đỏ + 3 chảo gang cán dài đổ bánh vàng tôm đỏ + thau bột nghệ + mẹt rau sống
  function drawBanhXeoGriddleStall3D(s, cR, sR, ry, t, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5, mir = (s.seed % 2 === 0) ? 1 : -1;
    // Bàn bếp thấp hơn (0.76m) sơn vàng kem đặc trưng miền Tây
    dLoc(s, cR, sR, ry, 'box', 'white', 0, 0.05, 0, 0, 0, 0, sw - 0.14, 0.10, sd - 0.14, { tint: [0.24, 0.14, 0.06, 1] });
    dLoc(s, cR, sR, ry, 'box', 'marketCeramicTile', 0, 0.40, 0, 0, 0, 0, sw - 0.04, 0.60, sd - 0.06, { tint: [1.0, 0.92, 0.70, 1], us: 2, vs: 1 });
    dLoc(s, cR, sR, ry, 'box', 'marketInoxTex', 0, 0.73, 0.06, 0, 0, 0, sw + 0.10, 0.06, sd + 0.08, { tint: [0.95, 0.96, 0.98, 1], specPow: 88 });
    // Dãy 3 bếp tròn & chảo gang bánh xèo vàng rực
    var panStart = -mir * hw * 0.46;
    var panN = near ? 3 : 2;
    for (var pi = 0; pi < panN; pi++) {
      var px = panStart + mir * pi * (sw * 0.22);
      var pz = hd - 0.38;
      dLoc(s, cR, sR, ry, 'cyl', 'white', px, 0.80, pz, 0, 0, 0, 0.34, 0.10, 0.34, { tint: [0.22, 0.24, 0.26, 1] });
      if (near) {
        dLoc(s, cR, sR, ry, 'cyl', 'white', px, 0.82, pz, 0, 0, 0, 0.22, 0.04, 0.22, { tint: [1.0, 0.38, 0.06, 1], emissive: 1.35 + Math.sin(t * 9 + pi) * 0.2 });
      }
      dLoc(s, cR, sR, ry, 'cyl', 'white', px, 0.88, pz, 0, 0, 0, 0.42, 0.05, 0.42, { tint: [0.10, 0.12, 0.14, 1], specPow: 72 });
      // Bánh xèo vàng ươm gập nửa & con tôm đỏ nổi trên chảo
      dLoc(s, cR, sR, ry, 'cyl', 'white', px, 0.92, pz, 0, 0, 0, 0.34, 0.03, 0.34, { tint: [0.98, 0.78, 0.12, 1] });
      if (near) {
        dLoc(s, cR, sR, ry, 'box', 'white', px, 0.90, pz + 0.26, 0, 0, 0, 0.05, 0.04, 0.28, { tint: [0.14, 0.14, 0.16, 1] }); // Cán chảo
        dLoc(s, cR, sR, ry, 'sphere', 'white', px + 0.06, 0.95, pz, 0, 0, 0, 0.08, 0.05, 0.08, { tint: [0.92, 0.20, 0.12, 1] }); // Tôm đỏ
      }
    }
    // Mẹt tre rau sống xanh ngắt cực to & thau bột nghệ vàng + tô nước mắm ớt
    var vegX = mir * hw * 0.46;
    dLoc(s, cR, sR, ry, 'cyl', 'marketWood', vegX, 0.80, hd - 0.36, 0, 0, 0, 0.68, 0.08, 0.68, { tint: [0.84, 0.64, 0.32, 1] });
    dLoc(s, cR, sR, ry, 'sphere', 'white', vegX, 0.92, hd - 0.36, 0, 0, 0, 0.56, 0.26, 0.56, { tint: [0.14, 0.64, 0.22, 1] });
    if (near) {
      dLoc(s, cR, sR, ry, 'cup', 'marketInoxTex', vegX - mir * 0.46, 0.88, hd - 0.26, 0, 0, 0, 0.30, 0.22, 0.30, { tint: [0.98, 0.82, 0.16, 1] }); // Thau bột nghệ
      dLoc(s, cR, sR, ry, 'cup', 'white', vegX + mir * 0.08, 0.85, hd - 0.04, 0, 0, 0, 0.16, 0.10, 0.16, { tint: [0.92, 0.38, 0.08, 1] }); // Nước mắm
      if (s.wallTex) dLoc(s, cR, sR, ry, 'quad', s.wallTex, 0, 1.56, -hd + 0.14, 0, 0, 0, sw * 0.86, 1.05, 1, { tint: [1,1,1,1] });
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.74, 0.36, 0.08, 1], 2.48);
  }

  // 3. QUÁN PHỞ / HỦ TIẾU / BÚN BÒ HUẾ: Tủ kính đứng cao 1.15m treo thịt bò & hành lá + 2 nồi nước lèo cực sâu + vợt trụng tre + hơi
  function drawPhoBunTallPotStall3D(s, cR, sR, ry, t, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5, mir = (s.seed % 2 === 0) ? 1 : -1;
    dLoc(s, cR, sR, ry, 'box', 'white', 0, 0.06, 0, 0, 0, 0, sw - 0.16, 0.12, sd - 0.16, { tint: [0.18, 0.24, 0.32, 1] });
    dLoc(s, cR, sR, ry, 'box', 'marketCeramicTile', 0, 0.48, 0, 0, 0, 0, sw - 0.06, 0.72, sd - 0.08, { tint: [0.94, 0.98, 1.0, 1], us: 2, vs: 1 });
    dLoc(s, cR, sR, ry, 'box', 'marketInoxTex', 0, 0.87, 0.05, 0, 0, 0, sw + 0.10, 0.07, sd + 0.08, { tint: [1,1,1,1], specPow: 96 });
    // Tủ kính đứng CAO 1.12m (cao hơn hẳn các quán khác) treo thịt nạm & bánh phở
    var cx = -mir * hw * 0.34, cw = sw * 0.42, gz = hd - 0.34;
    dLoc(s, cR, sR, ry, 'box', 'phoMeatCabinetTex', cx, 1.44, gz, 0, 0, 0, cw, 1.12, 0.54, { tint: [1,1,1,1] });
    if (mid) {
      dLoc(s, cR, sR, ry, 'box', 'marketInoxTex', cx, 2.02, gz, 0, 0, 0, cw + 0.06, 0.05, 0.58, { tint: [0.88, 0.92, 0.96, 1], specPow: 96 });
    }
    // 2 NỒI NƯỚC LÈO INOX SÂU LÒNG (0.58m & 0.46m) + vợt tre cắm nghiêng + luồng hơi nước
    var px = mir * hw * 0.36;
    dLoc(s, cR, sR, ry, 'cyl', 'marketInoxTex', px - mir * 0.18, 1.18, gz, 0, 0, 0, 0.50, 0.58, 0.50, { tint: [0.88, 0.92, 0.96, 1], specPow: 96 });
    dLoc(s, cR, sR, ry, 'cyl', 'marketInoxTex', px + mir * 0.34, 1.12, gz, 0, 0, 0, 0.38, 0.46, 0.38, { tint: [0.84, 0.88, 0.94, 1], specPow: 96 });
    if (near) {
      dLoc(s, cR, sR, ry, 'cyl', 'white', px - mir * 0.18, 1.48, gz, 0, 0, 0, 0.42, 0.02, 0.42, { tint: [0.90, 0.54, 0.14, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'marketWood', px - mir * 0.06, 1.56, gz, 0, 0, mir * 0.36, 0.03, 0.56, 0.03, { tint: [0.82, 0.64, 0.32, 1] }); // Cán vợt trụng tre
      dLoc(s, cR, sR, ry, 'cup', 'white', 0, 1.02, gz + 0.08, 0, 0, 0, 0.20, 0.24, 0.20, { tint: [0.96, 0.98, 1.0, 1] }); // Chồng tô sứ
      drawRisingVapor(s, cR, sR, ry, px - mir * 0.18, 1.52, gz, t, s.seed * 0.5, 2, false);
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.14, 0.32, 0.56, 1], 2.58);
  }

  // 4. QUÁN BÁNH CUỐN NÓNG TRÁNG TAY: Nồi căng vải trắng + vung hình nón mở hé + thanh tre + khay chả lụa lá chuối & hơi dày
  function drawBanhCuonSteamerStall3D(s, cR, sR, ry, t, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5, mir = (s.seed % 2 === 0) ? 1 : -1;
    dLoc(s, cR, sR, ry, 'box', 'marketCeramicTile', 0, 0.44, 0, 0, 0, 0, sw - 0.06, 0.82, sd - 0.08, { tint: [0.98, 0.99, 1.0, 1], us: 2, vs: 1 });
    dLoc(s, cR, sR, ry, 'box', 'marketInoxTex', 0, 0.87, 0.05, 0, 0, 0, sw + 0.10, 0.06, sd + 0.08, { tint: [1,1,1,1], specPow: 96 });
    var sx = -mir * hw * 0.32, gz = hd - 0.34;
    // Nồi tráng bánh tròn căng mặt vải trắng + nắp chóp nghiêng
    dLoc(s, cR, sR, ry, 'cyl', 'marketInoxTex', sx, 1.08, gz, 0, 0, 0, 0.58, 0.38, 0.58, { tint: [0.86, 0.90, 0.94, 1], specPow: 96 });
    dLoc(s, cR, sR, ry, 'cyl', 'white', sx, 1.28, gz, 0, 0, 0, 0.54, 0.03, 0.54, { tint: [0.99, 0.99, 0.97, 1] }); // Mặt vải trắng
    dLoc(s, cR, sR, ry, 'cone', 'marketInoxTex', sx - mir * 0.16, 1.44, gz - 0.10, 0.35, 0, mir * 0.45, 0.56, 0.28, 0.56, { tint: [0.84, 0.88, 0.92, 1], specPow: 96 });
    // Khay lá chuối xanh xếp đòn chả lụa hồng + đĩa bánh cuốn trắng
    var tx = mir * hw * 0.34;
    dLoc(s, cR, sR, ry, 'box', 'white', tx, 0.93, gz, 0, 0, 0, sw * 0.42, 0.04, 0.50, { tint: [0.16, 0.58, 0.22, 1] });
    if (near) {
      dLoc(s, cR, sR, ry, 'cyl', 'white', tx - 0.16, 1.02, gz, 0, 0, Math.PI * 0.5, 0.16, 0.34, 0.16, { tint: [0.96, 0.80, 0.76, 1] }); // Đòn chả lụa
      dLoc(s, cR, sR, ry, 'cyl', 'white', tx + 0.18, 0.99, gz, 0, 0, 0, 0.24, 0.06, 0.24, { tint: [0.72, 0.42, 0.10, 1] }); // Chảo hành phi
      dLoc(s, cR, sR, ry, 'cyl', 'marketWood', sx + mir * 0.20, 1.34, gz + 0.12, 0, 0.4, Math.PI * 0.46, 0.025, 0.55, 0.025, { tint: [0.86, 0.72, 0.40, 1] }); // Thanh tre vớt bánh
      drawRisingVapor(s, cR, sR, ry, sx, 1.32, gz, t, s.seed * 0.9, 3, false);
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.68, 0.14, 0.14, 1], 2.52);
  }

  // 5. QUÁN BÁNH BÈO CHÉN HUẾ: Quầy gạch đỏ bày 2 mâm tròn chồng chén sứ trắng tôm cam + chồng xửng hấp tre 3 tầng
  function drawBanhBeoSteamerStall3D(s, cR, sR, ry, t, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5, mir = (s.seed % 2 === 0) ? 1 : -1;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.42, 0, 0, 0, 0, sw - 0.06, 0.80, sd - 0.08, { tint: [0.94, 0.46, 0.28, 1], us: 2, vs: 1 });
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.84, 0.05, 0, 0, 0, sw + 0.08, 0.06, sd + 0.06, { tint: [1.08, 0.98, 0.88, 1] });
    var gz = hd - 0.34;
    // Xửng hấp tre 3 tầng xếp chồng đặc trưng
    var bx = -mir * hw * 0.38;
    dLoc(s, cR, sR, ry, 'cyl', 'marketWood', bx, 1.08, gz, 0, 0, 0, 0.46, 0.42, 0.46, { tint: [0.86, 0.68, 0.36, 1] });
    // Mâm tròn bày hàng chén bánh bèo trắng chấm tôm chấy cam
    var mx = mir * hw * 0.28;
    dLoc(s, cR, sR, ry, 'cyl', 'marketInoxTex', mx, 0.89, gz, 0, 0, 0, 0.62, 0.04, 0.62, { tint: [0.86, 0.90, 0.94, 1] });
    if (near) {
      var cupPts = [[-0.16,-0.12],[0.16,-0.12],[0,0],[-0.16,0.14],[0.16,0.14]];
      for (var ci = 0; ci < cupPts.length; ci++) {
        dLoc(s, cR, sR, ry, 'cup', 'white', mx + cupPts[ci][0], 0.94, gz + cupPts[ci][1], 0, 0, 0, 0.12, 0.06, 0.12, { tint: [0.99, 0.99, 0.98, 1] });
        dLoc(s, cR, sR, ry, 'sphere', 'white', mx + cupPts[ci][0], 0.97, gz + cupPts[ci][1], 0, 0, 0, 0.05, 0.03, 0.05, { tint: [0.96, 0.36, 0.08, 1] });
      }
      drawRisingVapor(s, cR, sR, ry, bx, 1.32, gz, t, s.seed * 0.4, 2, false);
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.72, 0.34, 0.08, 1], 2.50);
  }

  // 6. QUÁN CHÈ 3 MIỀN & SINH TỐ: 8 Nồi/thố chè cầu vồng nhiều màu + thùng đá bào xanh + tháp ly & 2 máy xay sinh tố
  function drawCheSinhtoRainbowStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketCeramicTile', 0, 0.42, 0, 0, 0, 0, sw - 0.04, 0.78, sd - 0.06, { tint: [0.88, 0.98, 1.0, 1], us: 2, vs: 1 });
    dLoc(s, cR, sR, ry, 'box', 'cheRainbowTex', 0, 0.85, 0.05, 0, 0, 0, sw + 0.08, 0.08, sd + 0.06, { tint: [1,1,1,1] });
    // Tầng kệ kính thấp trưng bày 6–8 nồi chè tròn cầu vồng nổi 3D
    var cCols = [[0.66,0.10,0.12,1],[0.98,0.82,0.10,1],[0.12,0.68,0.28,1],[0.12,0.12,0.14,1],[0.99,0.98,0.94,1],[0.96,0.42,0.64,1],[0.96,0.48,0.10,1],[0.88,0.14,0.18,1]];
    var potN = near ? 6 : 3;
    for (var pi = 0; pi < potN; pi++) {
      var px = -hw * 0.62 + (pi % 3) * (sw * 0.24);
      var pz = hd - 0.26 - Math.floor(pi / 3) * 0.36;
      dLoc(s, cR, sR, ry, 'cyl', 'marketInoxTex', px, 0.97, pz, 0, 0, 0, 0.28, 0.16, 0.28, { tint: [0.88, 0.92, 0.96, 1], specPow: 96 });
      dLoc(s, cR, sR, ry, 'cyl', 'white', px, 1.06, pz, 0, 0, 0, 0.24, 0.02, 0.24, { tint: cCols[(pi + s.seed) % cCols.length] });
    }
    if (near) {
      // Thùng đá bào xanh dương + 2 máy xay sinh tố cối trong bên phải
      dLoc(s, cR, sR, ry, 'box', 'white', hw * 0.56, 1.04, hd - 0.32, 0, 0, 0, 0.44, 0.34, 0.38, { tint: [0.12, 0.52, 0.88, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'white', hw * 0.24, 1.12, hd - 0.28, 0, 0, 0, 0.16, 0.38, 0.16, { tint: [0.98, 0.72, 0.20, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'white', hw * 0.40, 1.12, hd - 0.28, 0, 0, 0, 0.16, 0.38, 0.16, { tint: [0.96, 0.34, 0.56, 1] });
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.06, 0.48, 0.64, 1], 2.52);
  }

  // 7. XE NƯỚC MÍA & GÁNH TRÀ ĐÁ: Xe đẩy 4 bánh cao su + máy ép Inox + BÓ 5 CÂY MÍA XANH 1.75M dựng đứng + thùng đá đỏ
  function drawNuocMiaCartStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5, mir = (s.seed % 2 === 0) ? 1 : -1;
    // 4 Bánh xe đẩy đen + thân tủ xe kính cao & máy ép mía Inox
    if (mid) {
      dLoc(s, cR, sR, ry, 'cyl', 'white', -hw + 0.12, 0.14,  hd - 0.16, 0, 0, Math.PI * 0.5, 0.26, 0.08, 0.26, { tint: [0.10, 0.12, 0.14, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'white',  hw - 0.12, 0.14,  hd - 0.16, 0, 0, Math.PI * 0.5, 0.26, 0.08, 0.26, { tint: [0.10, 0.12, 0.14, 1] });
    }
    dLoc(s, cR, sR, ry, 'box', 'marketInoxTex', 0, 0.54, 0, 0, 0, 0, sw - 0.08, 0.68, sd - 0.14, { tint: [0.94, 0.98, 0.94, 1], specPow: 90 });
    dLoc(s, cR, sR, ry, 'box', 'inoxGlassVitrineTex', -mir * 0.14, 1.24, 0, 0, 0, 0, sw * 0.62, 0.72, sd * 0.68, { tint: [1,1,1,1] });
    // BÓ CÂY MÍA XANH CAO 1.75m DỰNG NGHIÊNG BÊN HÔNG XE (biểu tượng nhận diện tức thì!)
    var caneX = mir * (hw - 0.18);
    var caneN = near ? 4 : 2;
    for (var ci = 0; ci < caneN; ci++) {
      dLoc(s, cR, sR, ry, 'cyl', 'white', caneX + (ci - 1.5) * 0.045, 0.94, 0.05, 0.06, 0, -mir * (0.08 + ci * 0.03), 0.05, 1.72, 0.05, { tint: (ci % 2 === 0) ? [0.22, 0.68, 0.20, 1] : [0.46, 0.78, 0.24, 1] });
    }
    if (near) {
      dLoc(s, cR, sR, ry, 'box', 'white', mir * 0.18, 1.04, hd - 0.24, 0, 0, 0, 0.34, 0.34, 0.32, { tint: [0.86, 0.16, 0.16, 1] }); // Thùng đá đỏ
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.08, 0.52, 0.24, 1], 2.42);
  }

  // ---- 12 KIẾN TRÚC THỜI TRANG, VẢI VÓC, MỸ NGHỆ, ĐỒ KHÔ & TƯƠI SỐNG ĐỘC BẢN ----

  // 8. GIAN ADIDAS 3 SỌC: Khung đen mạnh + 3 Sọc LED trắng nghiêng + hộp giày xanh lam + sào áo khoác Firebird
  function drawAdidasMarketBoutique3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'white', 0, 0.42, 0, 0, 0, 0, sw - 0.04, 0.78, sd - 0.06, { tint: [0.10, 0.12, 0.16, 1] });
    dLoc(s, cR, sR, ry, 'box', 'white', 0, 0.84, 0.05, 0, 0, 0, sw + 0.08, 0.06, sd + 0.06, { tint: [0.95, 0.97, 1.0, 1], specPow: 80 });
    dLoc(s, cR, sR, ry, 'box', 'white', 0, 1.56, -hd + 0.20, 0, 0, 0, sw - 0.08, 1.48, 0.32, { tint: [0.08, 0.10, 0.14, 1] });
    if (s.wallTex) dLoc(s, cR, sR, ry, 'quad', s.wallTex, 0, 1.56, -hd + 0.38, 0, 0, 0, sw * 0.88, 1.32, 1, { tint: [1,1,1,1] });
    // 3 Sọc Trắng Phát Sáng LED bên hông quầy (chữ ký thương hiệu Adidas!)
    for (var st3 = 0; st3 < 3; st3++) {
      dLoc(s, cR, sR, ry, 'box', 'white', -hw * 0.65 + st3 * 0.14, 0.44, hd - 0.01, 0, 0, 0.30, 0.06, 0.62, 0.04, { tint: [1,1,1,1], emissive: 0.9 });
    }
    if (near) {
      // Tháp hộp giày Adidas xanh lam + đôi sneaker trắng trên bệ + sào áo khoác Firebird
      dLoc(s, cR, sR, ry, 'box', 'white', -hw * 0.34, 1.00, hd - 0.28, 0, 0.12, 0, 0.42, 0.26, 0.30, { tint: [0.10, 0.36, 0.82, 1] });
      dLoc(s, cR, sR, ry, 'box', 'white', -hw * 0.34, 1.22, hd - 0.28, 0, -0.08, 0, 0.36, 0.18, 0.26, { tint: [0.14, 0.44, 0.90, 1] });
      dLoc(s, cR, sR, ry, 'box', 'white', -hw * 0.34, 1.36, hd - 0.28, 0, 0.20, 0, 0.26, 0.11, 0.12, { tint: [0.98, 0.98, 0.98, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'white', hw * 0.36, 1.32, hd - 0.26, 0, 0, 0, 0.04, 0.92, 0.04, { tint: [0.18, 0.20, 0.24, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'white', hw * 0.36, 1.76, hd - 0.26, 0, 0, Math.PI * 0.5, 0.03, sw * 0.38, 0.03, { tint: [0.92, 0.94, 0.98, 1] });
      var adC = [[0.10, 0.28, 0.72, 1], [0.10, 0.12, 0.15, 1], [0.96, 0.96, 0.98, 1]];
      for (var ai = 0; ai < 3; ai++) dLoc(s, cR, sR, ry, 'box', 'white', hw * 0.36 + (ai - 1) * 0.24, 1.50, hd - 0.26, 0, 0, 0, 0.18, 0.44, 0.06, { tint: adC[ai] });
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.08, 0.24, 0.58, 1], 2.60);
  }

  // 9. GIAN NIKE SWOOSH: Tông đen–cam năng động + tháp hộp giày CAM Nike + kệ Air nghiêng
  function drawNikeMarketBoutique3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'white', 0, 0.42, 0, 0, 0, 0, sw - 0.04, 0.78, sd - 0.06, { tint: [0.14, 0.12, 0.12, 1] });
    dLoc(s, cR, sR, ry, 'box', 'white', 0, 0.84, 0.05, 0, 0, 0, sw + 0.08, 0.06, sd + 0.06, { tint: [0.96, 0.42, 0.10, 1], specPow: 80 });
    dLoc(s, cR, sR, ry, 'box', 'white', 0, 1.56, -hd + 0.20, 0, 0, 0, sw - 0.08, 1.48, 0.32, { tint: [0.14, 0.12, 0.12, 1] });
    if (s.wallTex) dLoc(s, cR, sR, ry, 'quad', s.wallTex, 0, 1.56, -hd + 0.38, 0, 0, 0, sw * 0.88, 1.32, 1, { tint: [1,1,1,1] });
    if (near) {
      // Tháp hộp giày CAM Nike rực rỡ + giày Air đỏ-trắng
      dLoc(s, cR, sR, ry, 'box', 'white', hw * 0.32, 1.00, hd - 0.28, 0, -0.10, 0, 0.44, 0.24, 0.30, { tint: [0.94, 0.36, 0.08, 1] });
      dLoc(s, cR, sR, ry, 'box', 'white', hw * 0.32, 1.20, hd - 0.28, 0, 0.14, 0, 0.38, 0.18, 0.26, { tint: [0.98, 0.46, 0.12, 1] });
      dLoc(s, cR, sR, ry, 'box', 'white', hw * 0.32, 1.35, hd - 0.28, 0, -0.18, 0, 0.26, 0.12, 0.12, { tint: [0.90, 0.14, 0.16, 1] });
      // Sào áo thể thao bên trái
      dLoc(s, cR, sR, ry, 'cyl', 'white', -hw * 0.36, 1.32, hd - 0.26, 0, 0, 0, 0.04, 0.92, 0.04, { tint: [0.94, 0.36, 0.08, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'white', -hw * 0.36, 1.76, hd - 0.26, 0, 0, Math.PI * 0.5, 0.03, sw * 0.38, 0.03, { tint: [0.96, 0.96, 0.98, 1] });
      var nkC = [[0.90, 0.16, 0.18, 1], [0.98, 0.98, 0.98, 1], [0.96, 0.44, 0.10, 1]];
      for (var ni = 0; ni < 3; ni++) dLoc(s, cR, sR, ry, 'box', 'white', -hw * 0.36 + (ni - 1) * 0.24, 1.50, hd - 0.26, 0, 0, 0, 0.18, 0.44, 0.06, { tint: nkC[ni] });
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.78, 0.24, 0.06, 1], 2.60);
  }

  // 10. GIAN VALI KÉO, TÚI DA & ĐỒNG HỒ: 3–4 Chiếc Vali kéo cứng 3D có tay kéo chữ U Inox + kệ balo & hộp kính đồng hồ
  function drawValiBagsStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.24, 0, 0, 0, 0, sw, 0.44, sd - 0.08, { tint: [0.34, 0.24, 0.18, 1] });
    if (s.wallTex && sd > 1.8) dLoc(s, cR, sR, ry, 'quad', s.wallTex, 0, 1.56, -hd + 0.18, 0, 0, 0, sw * 0.86, 1.24, 1, { tint: [1,1,1,1] });
    // 3–4 Vali kéo cứng đứng bậc thang với tay kéo Inox vươn lên cao!
    var vCols = [[0.78, 0.12, 0.18, 1], [0.12, 0.26, 0.56, 1], [0.78, 0.82, 0.88, 1], [0.92, 0.68, 0.14, 1]];
    var vN = (s.sizeTier === 'mini' || !near) ? 2 : 4;
    for (var vi = 0; vi < vN; vi++) {
      var vx = (vi - (vN - 1) * 0.5) * (sw * 0.23);
      var vh = 0.62 + (vi % 2) * 0.16;
      dLoc(s, cR, sR, ry, 'box', 'white', vx, 0.46 + vh * 0.5, hd - 0.26, 0, 0, 0, 0.36, vh, 0.24, { tint: vCols[(vi + s.seed) % 4], specPow: 64 });
      if (near) {
        dLoc(s, cR, sR, ry, 'box', 'marketInoxTex', vx - 0.08, 0.46 + vh + 0.16, hd - 0.26, 0, 0, 0, 0.025, 0.32, 0.025, { tint: [0.88, 0.92, 0.96, 1] });
        dLoc(s, cR, sR, ry, 'box', 'marketInoxTex', vx + 0.08, 0.46 + vh + 0.16, hd - 0.26, 0, 0, 0, 0.025, 0.32, 0.025, { tint: [0.88, 0.92, 0.96, 1] });
        dLoc(s, cR, sR, ry, 'box', 'white', vx, 0.46 + vh + 0.32, hd - 0.26, 0, 0, 0, 0.20, 0.04, 0.04, { tint: [0.14, 0.16, 0.18, 1] });
      }
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.22, 0.24, 0.30, 1], 2.56);
  }

  // 11. SẠP ÁO DÀI LỤA HƯƠNG TRINH: 2–3 Mannequin mặc Áo Dài tà dài đỏ/vàng/ngọc trên bục gỗ + rèm lụa 2 bên + gương cao
  function drawAoDaiMannequinStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.18, 0, 0, 0, 0, sw, 0.34, sd - 0.06, { tint: [0.58, 0.16, 0.20, 1] });
    if (s.wallTex && sd > 1.8) dLoc(s, cR, sR, ry, 'quad', s.wallTex, 0, 1.54, -hd + 0.22, 0, 0, 0, sw * 0.88, 1.32, 1, { tint: [1,1,1,1] });
    // 2–3 Mannequin mặc Áo Dài lụa thướt tha (quần lụa trắng + tà dài màu nổi + đầu nón lá)
    var mCols = [[0.88, 0.12, 0.22, 1], [0.96, 0.74, 0.12, 1], [0.08, 0.60, 0.52, 1]];
    var mN = (s.sizeTier === 'mini' || !near) ? 2 : 3;
    for (var mi = 0; mi < mN; mi++) {
      var mx = (mi - (mN - 1) * 0.5) * (sw * 0.30);
      dLoc(s, cR, sR, ry, 'cyl', 'white', mx, 0.72, hd - 0.34, 0, 0, 0, 0.24, 0.72, 0.20, { tint: [0.98, 0.98, 0.96, 1] }); // Quần lụa trắng
      dLoc(s, cR, sR, ry, 'box', 'white', mx, 1.12, hd - 0.28, 0, 0, 0, 0.30, 1.04, 0.14, { tint: mCols[(mi + s.seed) % 3] }); // Tà áo dài
      if (near) {
        dLoc(s, cR, sR, ry, 'sphere', 'white', mx, 1.76, hd - 0.32, 0, 0, 0, 0.16, 0.18, 0.16, { tint: [0.96, 0.88, 0.76, 1] });
        dLoc(s, cR, sR, ry, 'cone', 'white', mx, 1.90, hd - 0.32, 0, 0, 0, 0.34, 0.18, 0.34, { tint: [0.92, 0.78, 0.42, 1] });
      }
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.56, 0.12, 0.20, 1], 2.58);
  }

  // 12. SẠP VẢI CUỘN 3D & LỤA GẤM: Tủ gỗ ô chất 12+ cuộn vải 3D nằm ngang & dựng đứng + tấm vải mở trên bàn + thước gỗ 1m
  function drawFabricBolts3DStall(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.42, 0, 0, 0, 0, sw - 0.04, 0.76, sd - 0.06, { tint: [1,1,1,1], us: 2, vs: 1 });
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.82, 0.05, 0, 0, 0, sw + 0.10, 0.06, sd + 0.08, { tint: [1.14, 1.06, 0.96, 1] });
    dLoc(s, cR, sR, ry, 'box', 'fabricBoltsShelfTex', 0, 1.54, -hd + 0.24, 0, 0, 0, sw - 0.08, 1.40, 0.46, { tint: [1,1,1,1] });
    if (near) {
      var bCols = [[0.86,0.14,0.36,1],[0.96,0.74,0.12,1],[0.12,0.58,0.52,1],[0.24,0.38,0.88,1],[0.78,0.22,0.76,1],[0.92,0.44,0.12,1]];
      // 6 Cuộn vải dựng chéo góc trái + 4 cuộn xếp chồng ngang trên mặt bàn + thước gỗ 1m
      for (var bi = 0; bi < 4; bi++) {
        dLoc(s, cR, sR, ry, 'cyl', 'white', -hw * 0.54 + bi * 0.18, 1.24, hd - 0.30, 0.10, 0, -0.10, 0.14, 0.84, 0.14, { tint: bCols[(bi + s.seed) % 6] });
      }
      for (var bh = 0; bh < 3; bh++) {
        dLoc(s, cR, sR, ry, 'cyl', 'white', hw * 0.22, 0.94 + bh * 0.13, hd - 0.28, 0, 0, Math.PI * 0.5, 0.13, 0.68, 0.13, { tint: bCols[(bh + 3 + s.seed) % 6] });
      }
      dLoc(s, cR, sR, ry, 'box', 'white', hw * 0.22, 0.87, hd - 0.04, 0, 0.14, 0, 0.82, 0.025, 0.05, { tint: [0.92, 0.78, 0.36, 1] }); // Thước gỗ 1m
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.46, 0.22, 0.12, 1], 2.58);
  }

  // 13. SẠP GỐM SỨ BÁT TRÀNG & SƠN MÀI: Kệ gỗ lim 3 bậc + Cặp Lục Bình men lam xanh-trắng cao 0.85m + ấm chén + đĩa sơn mài
  function drawPotteryLacquerStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.34, hd * 0.32, 0, 0, 0, sw, 0.66, sd * 0.42, { tint: [0.56, 0.32, 0.18, 1] });
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.62, -hd * 0.22, 0, 0, 0, sw, 1.22, sd * 0.46, { tint: [0.44, 0.24, 0.12, 1] });
    if (s.wallTex && sd > 1.8) dLoc(s, cR, sR, ry, 'quad', s.wallTex, 0, 1.72, -hd + 0.18, 0, 0, 0, sw * 0.86, 1.04, 1, { tint: [1,1,1,1] });
    // Cặp Lục Bình men lam Bát Tràng 2 bên đặc trưng
    dLoc(s, cR, sR, ry, 'cyl', 'white', -hw * 0.66, 1.06, hd - 0.26, 0, 0, 0, 0.28, 0.78, 0.28, { tint: [0.92, 0.96, 1.0, 1], specPow: 96 });
    dLoc(s, cR, sR, ry, 'sphere', 'white', -hw * 0.66, 0.96, hd - 0.26, 0, 0, 0, 0.36, 0.42, 0.36, { tint: [0.14, 0.34, 0.76, 1], specPow: 96 });
    dLoc(s, cR, sR, ry, 'cyl', 'white',  hw * 0.66, 1.06, hd - 0.26, 0, 0, 0, 0.28, 0.78, 0.28, { tint: [0.92, 0.96, 1.0, 1], specPow: 96 });
    dLoc(s, cR, sR, ry, 'sphere', 'white',  hw * 0.66, 0.96, hd - 0.26, 0, 0, 0, 0.36, 0.42, 0.36, { tint: [0.14, 0.34, 0.76, 1], specPow: 96 });
    if (near) {
      // Bộ ấm trà men ngọc & đĩa tranh sơn mài đỏ viền vàng ở giữa
      dLoc(s, cR, sR, ry, 'sphere', 'white', 0, 0.78, hd - 0.22, 0, 0, 0, 0.22, 0.18, 0.22, { tint: [0.10, 0.56, 0.48, 1], specPow: 96 });
      dLoc(s, cR, sR, ry, 'cyl', 'white', -0.26, 1.38, -0.06, Math.PI * 0.42, 0, 0, 0.34, 0.04, 0.34, { tint: [0.78, 0.12, 0.12, 1], specPow: 96 });
      dLoc(s, cR, sR, ry, 'cyl', 'white',  0.26, 1.38, -0.06, Math.PI * 0.42, 0, 0, 0.34, 0.04, 0.34, { tint: [0.92, 0.68, 0.12, 1], specPow: 96 });
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.14, 0.28, 0.62, 1], 2.54);
  }

  // 14. SẠP NÓN LÁ & ĐÈN LỒNG HỘI AN: Chùm đèn lồng lụa phát sáng ĐUNG ĐƯA theo st.t + xâu nón lá hình nón + giỏ cói tre
  function drawNonLaLanternStall3D(s, cR, sR, ry, t, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.36, 0, 0, 0, 0, sw - 0.06, 0.68, sd - 0.08, { tint: [0.94, 0.80, 0.52, 1] });
    if (s.wallTex && sd > 1.8) dLoc(s, cR, sR, ry, 'quad', s.wallTex, 0, 1.54, -hd + 0.18, 0, 0, 0, sw * 0.86, 1.18, 1, { tint: [1,1,1,1] });
    // Chùm 4–5 Đèn Lồng Lụa tròn phát sáng ĐUNG ĐƯA nhẹ trên giàn tre!
    var lCols = [[0.96,0.16,0.18,1],[0.98,0.78,0.12,1],[0.94,0.34,0.62,1],[0.12,0.72,0.58,1]];
    var lanN = near ? 4 : 2;
    for (var li = 0; li < lanN; li++) {
      var lx = (li - (lanN - 1) * 0.5) * (sw * 0.24);
      var sway = near ? Math.sin(t * 2.2 + s.seed + li * 1.1) * 0.08 : 0;
      dLoc(s, cR, sR, ry, 'sphere', 'white', lx + sway, 2.18 - (li % 2) * 0.22, hd - 0.16, 0, 0, 0, 0.26, 0.30, 0.26, { tint: lCols[(li + s.seed) % 4], emissive: 1.15 });
    }
    if (near) {
      // Xâu nón lá treo rủ & chồng giỏ cói tròn trên bàn
      for (var ni = 0; ni < 3; ni++) {
        var nx = (ni - 1) * (sw * 0.28);
        dLoc(s, cR, sR, ry, 'cone', 'white', nx, 1.56, hd - 0.26, 0, 0, 0, 0.42, 0.26, 0.42, { tint: [0.94, 0.80, 0.44, 1] });
      }
      dLoc(s, cR, sR, ry, 'cyl', 'marketWood', -hw * 0.36, 0.86, hd - 0.24, 0, 0, 0, 0.38, 0.32, 0.38, { tint: [0.88, 0.72, 0.42, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'marketWood',  hw * 0.36, 0.86, hd - 0.24, 0, 0, 0, 0.38, 0.32, 0.38, { tint: [0.84, 0.66, 0.36, 1] });
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.64, 0.22, 0.10, 1], 2.54);
  }

  // 15. SẠP CÀ PHÊ, TRÀ SEN & ĐỒ KHÔ: Hàng 4 BAO TẢI ĐAY mở miệng lộ hạt cà phê/tiêu/hạt điều + kệ 3 tầng hũ nắp đỏ
  function drawDrySpicesBurlapStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.42, -hd * 0.12, 0, 0, 0, sw - 0.06, 0.80, sd * 0.62, { tint: [0.92, 0.82, 0.72, 1] });
    dLoc(s, cR, sR, ry, 'box', 'dryJarsTrayTex', 0, 1.48, -hd + 0.26, 0, 0, 0, sw - 0.08, 1.32, 0.44, { tint: [1,1,1,1] });
    // Hàng 3–4 BAO TẢI ĐAY NÂU mở miệng lộ hạt cà phê rang nâu, tiêu đen, hạt điều vàng ngay hàng đầu!
    var seedCols = [[0.24, 0.12, 0.05, 1], [0.12, 0.10, 0.10, 1], [0.92, 0.72, 0.28, 1], [0.86, 0.34, 0.14, 1]];
    var sackN = (s.sizeTier === 'mini' || !near) ? 2 : 4;
    for (var si = 0; si < sackN; si++) {
      var sx = (si - (sackN - 1) * 0.5) * (sw * 0.23);
      dLoc(s, cR, sR, ry, 'cyl', 'burlapCoffeeTex', sx, 0.36, hd - 0.24, 0.16, 0, 0, 0.38, 0.68, 0.36, { tint: [1,1,1,1] });
      dLoc(s, cR, sR, ry, 'sphere', 'white', sx, 0.70, hd - 0.20, 0, 0, 0, 0.32, 0.14, 0.30, { tint: seedCols[(si + s.seed) % 4] });
    }
    if (near) {
      // Hàng hũ thủy tinh nắp đỏ bày trên bàn gỗ phía sau bao tải
      for (var ji = 0; ji < 3; ji++) {
        var jx = (ji - 1) * (sw * 0.26);
        dLoc(s, cR, sR, ry, 'cyl', 'white', jx, 0.96, 0.02, 0, 0, 0, 0.18, 0.26, 0.18, { tint: [0.96, 0.88, 0.62, 1] });
        dLoc(s, cR, sR, ry, 'cyl', 'white', jx, 1.11, 0.02, 0, 0, 0, 0.20, 0.06, 0.20, { tint: [0.88, 0.14, 0.14, 1] });
      }
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.42, 0.24, 0.08, 1], 2.55);
  }

  // 16. SẠP SẦU RIÊNG & TRÁI CÂY NHIỆT ĐỚI: Bậc thang bạt xanh + Sầu riêng gai + chùm Dừa xiêm + thúng Xoài/Thanh Long + Cân Nhơn Hòa
  function drawFruitDurianTieredStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.48,  hd * 0.44, 0, 0, 0, sw, 0.14, sd * 0.40, { tint: [0.16, 0.52, 0.24, 1] });
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.80,  0.0,       0, 0, 0, sw, 0.16, sd * 0.40, { tint: [0.20, 0.58, 0.28, 1] });
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 1.12, -hd * 0.44, 0, 0, 0, sw, 0.18, sd * 0.36, { tint: [0.88, 0.72, 0.48, 1] });
    if (mid) {
      dLoc(s, cR, sR, ry, 'box', 'white', -hw + 0.12, 0.26, hd - 0.12, 0, 0, 0, 0.10, 0.52, 0.10, { tint: [0.40, 0.24, 0.12, 1] });
      dLoc(s, cR, sR, ry, 'box', 'white',  hw - 0.12, 0.26, hd - 0.12, 0, 0, 0, 0.10, 0.52, 0.10, { tint: [0.40, 0.24, 0.12, 1] });
    }
    if (s.wallTex && sd > 2.0) dLoc(s, cR, sR, ry, 'quad', s.wallTex, 0, 1.72, -hd + 0.16, 0, 0, 0, sw * 0.86, 1.05, 1, { tint: [1,1,1,1] });
    if (near) {
      var fCols = [[0.46, 0.52, 0.14, 1], [0.98, 0.78, 0.08, 1], [0.88, 0.12, 0.26, 1], [0.14, 0.62, 0.22, 1]]; // Sầu riêng, xoài, thanh long, dừa xiêm
      var baskN = s.sizeTier === 'mini' ? 2 : 4;
      for (var bi = 0; bi < baskN; bi++) {
        var bx = (bi - (baskN - 1) * 0.5) * (sw * 0.22);
        var bz = (bi % 2 === 0) ? hd * 0.44 : 0.0;
        var by = (bi % 2 === 0) ? 0.60 : 0.92;
        dLoc(s, cR, sR, ry, 'cyl', 'marketWood', bx, by, bz, 0, 0, 0, 0.44, 0.10, 0.44, { tint: [0.86, 0.66, 0.36, 1] });
        dLoc(s, cR, sR, ry, 'sphere', 'white', bx, by + 0.11, bz, 0, 0, 0, 0.34, 0.22, 0.34, { tint: fCols[(bi + s.seed) % 4] });
      }
      // Cân đồng hồ Nhơn Hòa xanh lá mặt số trắng
      dLoc(s, cR, sR, ry, 'box', 'white', hw * 0.66, 0.68, hd * 0.52, 0, 0, 0, 0.22, 0.26, 0.22, { tint: [0.08, 0.54, 0.22, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'white', hw * 0.66, 0.84, hd * 0.52, 0, 0, 0, 0.28, 0.04, 0.28, { tint: [0.88, 0.92, 0.96, 1], specPow: 80 });
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.12, 0.48, 0.20, 1], 2.55);
  }

  // 17. SẠP HOA TƯƠI BẾN THÀNH: 2 Tầng 6 Xô Tôn cắm bó hoa Sen hồng, Hướng Dương vàng, Cúc trắng & Hồng đỏ
  function drawFreshFlowerStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.24, hd * 0.34, 0, 0, 0, sw, 0.44, sd * 0.42, { tint: [0.56, 0.36, 0.22, 1] });
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.52, -hd * 0.26, 0, 0, 0, sw, 0.96, sd * 0.44, { tint: [0.46, 0.28, 0.16, 1] });
    var bCols = [[0.98,0.82,0.10,1],[0.96,0.44,0.68,1],[0.92,0.14,0.18,1],[0.99,0.98,0.94,1],[0.98,0.52,0.14,1],[0.78,0.28,0.86,1]];
    var bN = (s.sizeTier === 'mini' || !near) ? 3 : 6;
    for (var fi = 0; fi < bN; fi++) {
      var fx = ((fi % 3) - 1) * (sw * 0.28);
      var row = Math.floor(fi / 3);
      var fz = row === 0 ? hd * 0.36 : -hd * 0.24;
      var fy = row === 0 ? 0.62 : 1.14;
      dLoc(s, cR, sR, ry, 'cyl', 'marketInoxTex', fx, fy, fz, 0, 0, 0, 0.24, 0.30, 0.24, { tint: [0.78, 0.84, 0.90, 1] });
      dLoc(s, cR, sR, ry, 'sphere', 'white', fx, fy + 0.24, fz, 0, 0, 0, 0.38, 0.26, 0.38, { tint: bCols[(fi + s.seed) % 6] });
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.64, 0.14, 0.36, 1], 2.52);
  }

  // 18. SẠP HẢI SẢN TƯƠI CỬA BẮC: Quầy gạch xanh biển + 2 thau nhựa đỏ/xanh nuôi cua ghẹ + khay đá bào nghiêng
  function drawWetSeafoodStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5, hw = sw * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketCeramicTile', 0, 0.40, 0, 0, 0, 0, sw - 0.04, 0.76, sd - 0.06, { tint: [0.80, 0.94, 1.0, 1], us: 2, vs: 1 });
    dLoc(s, cR, sR, ry, 'box', 'seafoodIceTex', 0, 0.84, 0.06, 0.12, 0, 0, sw + 0.06, 0.12, sd * 0.72, { tint: [1,1,1,1], specPow: 72 });
    if (near) {
      // 2 Thau nhựa tròn đỏ & xanh sục khí bày tôm cua tươi sống
      dLoc(s, cR, sR, ry, 'cyl', 'white', -hw * 0.42, 0.96, hd - 0.26, 0, 0, 0, 0.48, 0.16, 0.48, { tint: [0.86, 0.16, 0.16, 1] });
      dLoc(s, cR, sR, ry, 'cyl', 'white',  hw * 0.42, 0.96, hd - 0.26, 0, 0, 0, 0.48, 0.16, 0.48, { tint: [0.10, 0.44, 0.82, 1] });
      dLoc(s, cR, sR, ry, 'sphere', 'white', -hw * 0.42, 1.04, hd - 0.26, 0, 0, 0, 0.28, 0.10, 0.24, { tint: [0.94, 0.34, 0.12, 1] });
      dLoc(s, cR, sR, ry, 'sphere', 'white',  hw * 0.42, 1.04, hd - 0.26, 0, 0, 0, 0.30, 0.10, 0.22, { tint: [0.46, 0.54, 0.62, 1] });
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.06, 0.34, 0.56, 1], 2.52);
  }

  // 19. SẠP ÁO THUN "I ♥ SAIGON" & THỜI TRANG DẠO PHỐ: Giá sào đôi 2 tầng treo dày đặc áo nhiều màu + chồng áo gấp
  function drawStreetTeesRackStall3D(s, cR, sR, ry, near, mid) {
    var sw = s.sw, sd = s.sd, hd = sd * 0.5;
    dLoc(s, cR, sR, ry, 'box', 'marketWood', 0, 0.38, 0, 0, 0, 0, sw - 0.06, 0.72, sd - 0.08, { tint: [0.84, 0.78, 0.72, 1] });
    if (s.wallTex && sd > 1.8) dLoc(s, cR, sR, ry, 'quad', s.wallTex, 0, 1.56, -hd + 0.18, 0, 0, 0, sw * 0.86, 1.24, 1, { tint: [1,1,1,1] });
    if (near) {
      dLoc(s, cR, sR, ry, 'cyl', 'marketInoxTex', 0, 2.08, hd - 0.22, 0, 0, Math.PI * 0.5, 0.03, sw * 0.84, 0.03, { tint: [0.92, 0.94, 0.98, 1] });
      var tCols = [[0.90,0.14,0.18,1],[0.98,0.82,0.10,1],[0.14,0.44,0.88,1],[0.98,0.98,0.98,1],[0.12,0.62,0.34,1]];
      var tN = s.sizeTier === 'mini' ? 3 : 5;
      for (var ti = 0; ti < tN; ti++) {
        var tx = (ti - (tN - 1) * 0.5) * (sw * 0.18);
        dLoc(s, cR, sR, ry, 'box', 'white', tx, 1.78, hd - 0.22, 0, 0, 0, 0.20, 0.50, 0.06, { tint: tCols[(ti + s.seed) % 5] });
      }
    }
    drawStallOverheadStructure(s, cR, sR, ry, near, mid, [0.14, 0.32, 0.68, 1], 2.54);
  }

  // Wrapper bảo toàn tương thích 5 nhóm kiến trúc & định tuyến đủ 19 mẫu độc bản theo subtype
  function drawFoodCartVitrineStall3D(s, cR, sR, ry, t, near, mid) {
    if (s.subtype === 'com_tam') drawComTamGrillStall3D(s, cR, sR, ry, t, near, mid);
    else if (s.subtype === 'banh_xeo') drawBanhXeoGriddleStall3D(s, cR, sR, ry, t, near, mid);
    else if (s.subtype === 'banh_cuon') drawBanhCuonSteamerStall3D(s, cR, sR, ry, t, near, mid);
    else if (s.subtype === 'banh_beo') drawBanhBeoSteamerStall3D(s, cR, sR, ry, t, near, mid);
    else if (s.subtype === 'che_sinhto') drawCheSinhtoRainbowStall3D(s, cR, sR, ry, near, mid);
    else if (s.subtype === 'nuoc_mia') drawNuocMiaCartStall3D(s, cR, sR, ry, near, mid);
    else drawPhoBunTallPotStall3D(s, cR, sR, ry, t, near, mid);
  }
  function drawFabricAoDaiBooth3D(s, cR, sR, ry, near, mid) {
    if (s.subtype === 'aodai') drawAoDaiMannequinStall3D(s, cR, sR, ry, near, mid);
    else drawFabricBolts3DStall(s, cR, sR, ry, near, mid);
  }
  function drawFashionSneakerBoutiqueStall3D(s, cR, sR, ry, near, mid) {
    if (s.subtype === 'adidas') drawAdidasMarketBoutique3D(s, cR, sR, ry, near, mid);
    else if (s.subtype === 'nike') drawNikeMarketBoutique3D(s, cR, sR, ry, near, mid);
    else if (s.subtype === 'vali_bags') drawValiBagsStall3D(s, cR, sR, ry, near, mid);
    else drawStreetTeesRackStall3D(s, cR, sR, ry, near, mid);
  }
  function drawProduceSpiceTieredStall3D(s, cR, sR, ry, near, mid) {
    if (s.subtype === 'dry_spices') drawDrySpicesBurlapStall3D(s, cR, sR, ry, near, mid);
    else drawFruitDurianTieredStall3D(s, cR, sR, ry, near, mid);
  }
  function drawMiniCartAndCraftStall3D(s, cR, sR, ry, t, near, mid) {
    if (s.subtype === 'pottery') drawPotteryLacquerStall3D(s, cR, sR, ry, near, mid);
    else if (s.subtype === 'flower') drawFreshFlowerStall3D(s, cR, sR, ry, near, mid);
    else if (s.subtype === 'seafood') drawWetSeafoodStall3D(s, cR, sR, ry, near, mid);
    else drawNonLaLanternStall3D(s, cR, sR, ry, t, near, mid);
  }

  for (var si2 = 0; si2 < MARKET_STALLS.length; si2++) {
    var s = MARKET_STALLS[si2];
    if (!inRangeZ(s.cz - 3.5, s.cz + 3.5, 32)) continue;
    var distS = Math.hypot(s.cx - cam.pos.x, s.cz - cam.pos.z);
    if (distS > 34.0) continue;
    var near = distS <= 14.0;
    var mid  = distS <= 26.0;
    var ry = s.faceSide === 'right' ? Math.PI * 0.5 : (s.faceSide === 'left' ? -Math.PI * 0.5 : (s.faceSide === 'front' ? Math.PI : 0));
    var cR = Math.cos(ry), sR = Math.sin(ry);
    if (s.kind === 'food') drawFoodCartVitrineStall3D(s, cR, sR, ry, st.t, near, mid);
    else if (s.kind === 'fabric') drawFabricAoDaiBooth3D(s, cR, sR, ry, near, mid);
    else if (s.kind === 'fashion') drawFashionSneakerBoutiqueStall3D(s, cR, sR, ry, near, mid);
    else if (s.kind === 'produce') drawProduceSpiceTieredStall3D(s, cR, sR, ry, near, mid);
    else drawMiniCartAndCraftStall3D(s, cR, sR, ry, st.t, near, mid);
  }

  // Biển vòm Khu Ăn Uống Sạp 1044 & Cụm nồi phở/dừa trên mặt quầy trung tâm
  if (inRangeZ(18, 26, 30)) {
    dm('quad', 'signKhuAnUong', 0.0, 4.05, 19.0, 0, Math.PI, 0, 5.0, 0.95, 1, { tint: [1,1,1,1] });
    if (nearCam(0, 21.0, 18)) {
      drawMarketPropPhoPotWebgl(wgl, -0.85, 0.96, 20.4);
      drawMarketPropPhoPotWebgl(wgl,  0.15, 0.96, 20.5);
      drawMarketPropCoconutClusterWebgl(wgl, 1.15, 0.96, 20.3);
      drawMarketPropBanhBeoTrayWebgl(wgl, -0.35, 0.96, 20.1);
    }
  }

  // 40 Ghế đẩu inox (distance culled 24m) & món ăn khi ngồi
  for (var si = 0; si < st.stools.length; si++) {
    var sl = st.stools[si];
    if (!nearCam(sl.x, sl.z, 24)) continue;
    dm('cyl', 'white', sl.x, 0.24, sl.z, 0, 0, 0, 0.24, 0.48, 0.24, { tint: [0.64, 0.70, 0.78, 1], specPow: 80 });
    dm('cyl', 'white', sl.x, 0.49, sl.z, 0, 0, 0, 0.40, 0.05, 0.40, { tint: [0.90, 0.93, 0.96, 1], specPow: 96 });
  }
  if (st.pig.seated && st.pig.eating) {
    var dCol = st.pig.activeDish === 'che' ? [0.96, 0.35, 0.58, 1] : [0.92, 0.62, 0.18, 1];
    dm('cup', 'white', st.pig.x, 1.06, st.pig.z + (st.pig.z < 24 ? 0.65 : 0), 0, 0, 0, 0.26, 0.14, 0.26, { tint: [0.99, 0.99, 0.98, 1] });
    dm('cyl', 'white', st.pig.x, 1.12, st.pig.z + (st.pig.z < 24 ? 0.65 : 0), 0, 0, 0, 0.22, 0.02, 0.22, { tint: dCol });
  }

  // Đèn & Quạt Trần (distance culled 32m)
  for (var zL = 8.0; zL <= 100.0; zL += 16.0) {
    if (!inRangeZ(zL - 6, zL + 6, 32)) continue;
    drawMarketHangingLampWebgl(wgl, -3.5, zL, [0.96, 0.62, 0.08, 1]);
    drawMarketHangingLampWebgl(wgl,  3.5, zL, [0.96, 0.62, 0.08, 1]);
    drawMarketCeilingFanWebgl(wgl, 0, zL, st.t, zL * 0.1);
  }

  /* ---------------- D. 1.024 NPC VÀO RA LIÊN TỤC (FRUSTUM + 2-TIER LOD CULLING 60FPS) & CHÚ HEO 24×20 ---------------- */
  if (st.npcs && typeof drawHumanBillboardWebgl === 'function') {
    var fX = cam.F ? cam.F.x : 0, fZ = cam.F ? cam.F.z : 1;
    var renderedNpcs = 0;
    for (var npi = 0; npi < st.npcs.length; npi++) {
      var npc = st.npcs[npi];
      var dxC = npc.x - cam.pos.x, dzC = npc.z - cam.pos.z;
      var distSq = dxC * dxC + dzC * dzC;
      if (distSq > 576.0) continue; // > 24m
      var fwd = dxC * fX + dzC * fZ;
      if (fwd < -2.2) continue; // Sau lưng camera
      npc.skipShadow = distSq > 144.0; // > 12m: tắt bóng chân tiết kiệm 50% draw calls
      drawHumanBillboardWebgl(wgl, cam, npc, st.t);
      renderedNpcs++;
      if (renderedNpcs >= 260) break;
    }
  }
  if (typeof drawPigBillboardWebgl === 'function') {
    drawPigBillboardWebgl(wgl, cam, st.pig, st.t, false);
  }

  /* ---------------- E. VÒNG SÓNG CHẠM SÀN TAP-TO-WALK ---------------- */
  wgl.setBlend('add');
  for (var ri = 0; ri < st.ripples.length; ri++) {
    var rp = st.ripples[ri];
    var rAlpha = Math.max(0, 1 - rp.t / 0.75) * 0.68;
    dm('torus', 'white', rp.x, 0.03, rp.z, Math.PI * 0.5, 0, 0, 0.35 + rp.t * 0.85, 0.35 + rp.t * 0.85, 0.2, {
      tint: [0.96, 0.76, 0.24, rAlpha], emissive: 1.2
    });
  }
  wgl.setBlend(null);
}

/* ==================== 4. FALLBACK CANVAS2D CHO HEADLESS SMOKE TEST 183 ==================== */
function drawSteamerPot3D(ctx, cam, wx, wy, wz, t) {
  var pr = projectPoint3D(cam, wx, wy, wz);
  if (!pr || pr.cz > 22 || pr.cz < 0.35) return;
  var u = Math.max(0.45, Math.min(2.8, pr.scale / 38));
  var px = Math.round(pr.sx), py = Math.round(pr.sy);
  ctx.save();
  ctx.fillStyle = '#94A3B8'; ctx.fillRect(px - 10 * u, py - 11 * u, 20 * u, 11 * u);
  ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1; ctx.strokeRect(px - 10 * u, py - 11 * u, 20 * u, 11 * u);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(px, py - 11 * u, 10.5 * u, 3.8 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawBanhBeoTray3D(ctx, cam, wx, wy, wz) {
  var pr = projectPoint3D(cam, wx, wy, wz);
  if (!pr || pr.cz > 22 || pr.cz < 0.35) return;
  var u = Math.max(0.45, Math.min(2.8, pr.scale / 38));
  var px = Math.round(pr.sx), py = Math.round(pr.sy);
  ctx.save();
  ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(px, py, 14 * u, 5.5 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawFreshCoconutsCluster3D(ctx, cam, wx, wy, wz) {
  var pr = projectPoint3D(cam, wx, wy, wz);
  if (!pr || pr.cz > 22 || pr.cz < 0.35) return;
  var u = Math.max(0.45, Math.min(2.8, pr.scale / 38));
  var px = Math.round(pr.sx), py = Math.round(pr.sy);
  ctx.save();
  var pts = [[-6, 0], [0, 0.5], [6, 0], [-3, -4.5], [3, -4.5]];
  for (var i = 0; i < pts.length; i++) {
    ctx.fillStyle = '#15803D'; ctx.strokeStyle = '#052E16'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(px + pts[i][0] * u, py + pts[i][1] * u, 3.6 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawVintageScaleAndFruits3D(ctx, cam, wx, wy, wz) {
  var pr = projectPoint3D(cam, wx, wy, wz);
  if (!pr || pr.cz > 22 || pr.cz < 0.35) return;
  var u = Math.max(0.45, Math.min(2.8, pr.scale / 38));
  var px = Math.round(pr.sx), py = Math.round(pr.sy);
  ctx.save();
  ctx.fillStyle = '#15803D'; ctx.fillRect(px - 5 * u, py - 9 * u, 10 * u, 9 * u);
  ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.ellipse(px - 14 * u, py - 3 * u, 3.5 * u, 2.2 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#E11D48'; ctx.beginPath(); ctx.arc(px + 14 * u, py - 3 * u, 2.8 * u, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function renderMarketTpsScene(ctx, cam, st, W, H) {
  var room = st.room || st.zone || 'south_hall';
  var isSouth = room === 'south_hall';
  var isFood  = room === 'food_court';

  ctx.fillStyle = isFood ? '#3B1D0E' : (isSouth ? '#3E2417' : '#2D2316');
  ctx.fillRect(0, 0, W, H);

  var floorBase = isFood ? '#D8C7A8' : (isSouth ? '#E5D3B3' : '#E2D5B5');
  var tileAlt   = isFood ? '#B45309' : (isSouth ? '#C87D55' : '#C6A468');
  drawPoly3D(ctx, cam, [[-6, 0, 0], [6, 0, 0], [6, 0, 14.8], [-6, 0, 14.8]], floorBase, '#8C6D46', 1);
  for (var tz = 0; tz < 14.4; tz += 1.6) {
    for (var tx = -6; tx < 6; tx += 1.6) {
      if ((Math.round(tx / 1.6) + Math.round(tz / 1.6)) % 2 === 0) {
        drawPoly3D(ctx, cam, [[tx, 0.004, tz], [tx + 1.6, 0.004, tz], [tx + 1.6, 0.004, tz + 1.6], [tx, 0.004, tz + 1.6]], tileAlt, '#78350F', 0.6);
      }
    }
  }
  drawPoly3D(ctx, cam, [[-6, 3.85, 0], [6, 3.85, 0], [6, 3.85, 14.8], [-6, 3.85, 14.8]], '#6B4423', '#2B180E', 1);
  drawPoly3D(ctx, cam, [[-1.6, 3.83, 1.2], [1.6, 3.83, 1.2], [1.6, 3.83, 13.6], [-1.6, 3.83, 13.6]], '#FEF3C7', '#D97706', 1.2);
  drawPoly3D(ctx, cam, [[-6, 0, 0], [-6, 0, 14.8], [-6, 3.85, 14.8], [-6, 3.85, 0]], '#E5B85B', '#5C341D', 1);
  drawPoly3D(ctx, cam, [[6, 0, 14.8], [6, 0, 0], [6, 3.85, 0], [6, 3.85, 14.8]], '#DBA94E', '#5C341D', 1);
  drawPoly3D(ctx, cam, [[-6, 0, 14.8], [6, 0, 14.8], [6, 3.85, 14.8], [-6, 3.85, 14.8]], '#D29E44', '#5C341D', 1);
  drawPoly3D(ctx, cam, [[-6, 0, 0], [6, 0, 0], [6, 3.85, 0], [-6, 3.85, 0]], '#DBA94E', '#5C341D', 1);

  if (typeof drawMarketRoomWalls3D === 'function') drawMarketRoomWalls3D(ctx, cam, room);
  if (typeof drawLanternGlow3D === 'function') {
    drawLanternGlow3D(ctx, cam, -2.4, 3.02, 4.2, '#F59E0B', '#FDE68A', 0.21, 3.85);
    drawLanternGlow3D(ctx, cam,  2.4, 3.02, 4.2, '#F59E0B', '#FDE68A', 0.21, 3.85);
  }
  if (typeof drawCeilingFan3D === 'function') drawCeilingFan3D(ctx, cam, 0, 3.42, 5.2, st.t, 0.2);

  var items = [];
  function pushItem(wx, wz, fn) {
    items.push({ d: Math.hypot(wx - cam.pos.x, wz - cam.pos.z), fn: fn });
  }
  if (isSouth) {
    pushItem(-4.95, 6.5, function() {
      drawBox3D(ctx, cam, -4.95, 0, 6.5, 1.35, 0.86, 9.4, { top: '#8C5229', front: '#5C341D', side: '#4A2C1A', stroke: '#2B180E' });
      drawBox3D(ctx, cam, -4.75, 0.86, 3.2, 0.75, 0.24, 1.1, { top: '#E11D48', front: '#BE123C', side: '#9F1239', stroke: '#2B180E' });
    });
    pushItem(4.95, 4.9, function() {
      drawBox3D(ctx, cam, 4.95, 0, 4.9, 1.35, 0.88, 6.2, { top: '#7C4F2B', front: '#5C341D', side: '#4A2C1A', stroke: '#2B180E' });
    });
  } else if (isFood) {
    pushItem(0, 7.6, function() {
      drawBox3D(ctx, cam, 0, 0, 7.6, 3.1, 0.92, 2.2, { top: '#F8FAFC', front: '#CBD5E1', side: '#94A3B8', stroke: '#1E293B' });
      drawSteamerPot3D(ctx, cam, -0.8, 0.96, 7.2, st.t);
      drawFreshCoconutsCluster3D(ctx, cam, 0.9, 0.98, 7.1);
    });
    pushItem(-4.95, 6.4, function() {
      drawBox3D(ctx, cam, -4.95, 0, 6.4, 1.35, 0.88, 8.8, { top: '#F8FAFC', front: '#E2E8F0', side: '#CBD5E1', stroke: '#1E3A8A' });
    });
    pushItem(4.95, 5.0, function() {
      drawBox3D(ctx, cam, 4.95, 0, 5.0, 1.35, 0.86, 6.0, { top: '#FEF3C7', front: '#D97706', side: '#B45309', stroke: '#2B180E' });
      drawBanhBeoTray3D(ctx, cam, 4.65, 0.90, 4.6);
    });
  } else {
    pushItem(0, 6.8, function() {
      drawBox3D(ctx, cam, 0, 0, 6.8, 2.8, 0.84, 2.2, { top: '#15803D', front: '#166534', side: '#14532D', stroke: '#2B180E' });
      drawVintageScaleAndFruits3D(ctx, cam, 0, 1.02, 6.5);
    });
    pushItem(-4.95, 6.4, function() {
      drawBox3D(ctx, cam, -4.95, 0, 6.4, 1.30, 0.86, 8.8, { top: '#7C4F2B', front: '#5C341D', side: '#4A2C1A', stroke: '#2B180E' });
    });
    pushItem(4.95, 5.0, function() {
      drawBox3D(ctx, cam, 4.95, 0, 5.0, 1.30, 0.86, 6.0, { top: '#8C5229', front: '#5C341D', side: '#4A2C1A', stroke: '#2B180E' });
    });
  }
  pushItem(st.pig.x, st.pig.z, function() {
    if (typeof drawPigTps3D === 'function') drawPigTps3D(ctx, cam, st.pig, st.t);
  });
  items.sort(function(a, b) { return b.d - a.d; });
  for (var ii = 0; ii < items.length; ii++) items[ii].fn();
}
`;
}
