import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { WebglTpsBannerShell } from './WebglTpsBannerShell';
import { buildMarketWallArtScript } from './market/marketWallArt';
import { buildMarketTps3dSceneScript } from './market/marketTps3dScene';

interface BenThanhMarketBannerWebViewProps {
  active?: boolean;
  shoppingTotalText?: string;
  foodTotalText?: string;
  visitsCount?: number;
  selectedZone?: number;
  onExitToMap?: () => void;
  onSelectZoneFromCanvas?: (zoneIdx: number) => void;
  onProximityChange?: (nearFood: boolean) => void;
}

/**
 * Chợ Bến Thành Sài Gòn WebGL 3D Hợp Nhất Không Cắt Cảnh (Quyết định 250)
 * - Dùng khung dùng chung WebglTpsBannerShell (0-CDN, SafeWebView + iframe srcDoc, không cắt cảnh / không nút nhảy phòng).
 * - Đại sảnh chữ L kín 100% (Mái kèo thép 5.8m + ô giếng trời):
 *   1. 'south_hall'  (X ∈ [-6.0, 6.0], Z ∈ [0, 13.6]): Cửa Số 1, Hương Trinh (Áo Dài), Liên Sài Gòn 823.
 *   2. 'food_court'  (X ∈ [-6.0, 6.0], Z ∈ [13.6, 26.8]): Vòm Khu Ăn Uống, Sạp 1044 + 4 ghế inox, Bánh Cuốn 50K, Bánh Bèo 20K.
 *   3. 'fruit_craft' (X ∈ [6.0, 17.2], Z ∈ [13.6, 26.8]): Ngã tư Chợ Đông (Z ∈ [22.6, 25.8]), 1029 Ngọc Hảo, Gốm Sứ, Nón Lá, Cửa Bắc.
 * - Hỗ trợ Seated Auto-Stand, 12 NPC + Chú Heo 24×20 gl.NEAREST Billboard & 1 Context Action Pill tối giản.
 */
export const BenThanhMarketBannerWebView: React.FC<BenThanhMarketBannerWebViewProps> = ({
  active = true,
  shoppingTotalText = '0đ',
  foodTotalText = '0đ',
  visitsCount = 0,
  selectedZone,
  onExitToMap,
  onSelectZoneFromCanvas,
  onProximityChange,
}) => {
  void shoppingTotalText;
  void foodTotalText;
  void visitsCount;

  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCanvasZoneRef = useRef<number | null>(null);
  const cmdSeqRef = useRef(0);
  const [commandPayload, setCommandPayload] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof selectedZone !== 'number') return;
    if (lastCanvasZoneRef.current === selectedZone) {
      lastCanvasZoneRef.current = null;
      return;
    }
    const zoneMap = ['south_hall', 'south_hall', 'food_court', 'fruit_craft'];
    const targetZone = zoneMap[selectedZone] || 'south_hall';
    cmdSeqRef.current += 1;
    setCommandPayload({ type: 'NAV_ZONE', zone: targetZone, seq: cmdSeqRef.current });
  }, [selectedZone]);

  const wallArtScript = useMemo(() => buildMarketWallArtScript(), []);
  const sceneScript = useMemo(() => buildMarketTps3dSceneScript(), []);

  const initScript = useMemo(
    () => `
(function() {
  var cv = document.getElementById('tpsCv');
  var wgl = createPixelWebglRenderer(cv);
  var ctx = wgl ? null : cv.getContext('2d');
  if (wgl) buildMarketProceduralTextures(wgl);

  var W = 400, H = 720;
  function resizeCanvas() {
    var dw = Math.max(320, window.innerWidth || 390);
    var dh = Math.max(480, window.innerHeight || 760);
    var dpr = wgl ? Math.min(2, window.devicePixelRatio || 1) : (dw > 460 ? 0.72 : 0.84);
    W = Math.round(dw * dpr);
    H = Math.round(dh * dpr);
    cv.width = W; cv.height = H;
    if (ctx) ctx.imageSmoothingEnabled = false;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  var st = createMarketTpsState();
  st.onZoneChanged = function(zoneId) {
    postRN({ type: 'SELECT_ZONE', zone: zoneId });
  };
  var cam = createTpsCamera({ yaw: 0.0, pitch: -0.24, dist: 2.5, targetHeight: 0.62 });
  var marketBounds = { minX: -24.0, maxX: 24.0, minZ: 0.0, maxZ: 108.0, maxY: 7.6 };

  window.__handleVenueCmd = function(cmd) {
    if (!cmd) return;
    if (cmd.type === 'NAV_ZONE' && cmd.zone && cmd.zone !== st.zone) {
      navigateMarketToZone(st, cmd.zone);
    }
  };

  bindTpsCanvasGestures(cv, cam, {
    getSize: function() { return { w: W, h: H }; },
    onTap: function(sx, sy) {
      var target = wgl ? pickMarketTarget3D(cam, st, sx, sy) : null;
      if (!wgl && !target) {
        var hit = unprojectFloorTap(cam, sx, sy);
        if (hit) {
          var cl = clampMarketWalkPos(st, hit.x, hit.z);
          target = { kind: 'floor', x: cl.x, y: 0, z: cl.z };
        }
      }
      if (target) {
        planMarketRealtimePath(st, target.x, 0, target.z, {});
        st.ripples.push({ x: target.x, z: target.z, t: 0 });
        postRN({ type: 'HAPTIC_LIGHT' });
      }
    }
  });

  var lastNow = performance.now();
  var lastNearFood = null;
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (window.__isActive !== false) {
      stepMarketTps(st, dt);
      var nearFood = !!(st.pig && st.pig.z >= 52 && st.pig.z <= 86);
      if (nearFood !== lastNearFood) {
        lastNearFood = nearFood;
        postRN({ type: 'MARKET_PROXIMITY', nearFood: nearFood });
      }
      if (wgl) {
        cam.vw = W; cam.vh = H;
        var asp = W / Math.max(1, H);
        var fovy = asp < 1 ? Math.min(1.68, 2 * Math.atan(Math.tan(0.54) / Math.max(0.42, asp))) : 0.82;
        cam.focal = (H * 0.5) / Math.tan(fovy * 0.5);
        renderMarketWebglScene(wgl, cam, st, W, H);
      } else {
        updateTpsCamera(cam, st.pig.x, 0, st.pig.z, W, H, marketBounds);
        renderMarketTpsScene(ctx, cam, st, W, H);
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
`,
    []
  );

  const handlePayload = (d: any) => {
    if (!d) return;
    if (d.type === 'MARKET_PROXIMITY') {
      onProximityChange?.(!!d.nearFood);
    } else if (d.type === 'SELECT_ZONE' && onSelectZoneFromCanvas) {
      const zIdx = d.zone === 'food_court' ? 2 : d.zone === 'fruit_craft' ? 3 : 1;
      lastCanvasZoneRef.current = zIdx;
      onSelectZoneFromCanvas(zIdx);
    } else if (d.type === 'EXIT_MARKET' && onExitToMap) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      exitTimerRef.current = setTimeout(() => onExitToMap(), 120);
    }
  };

  return (
    <WebglTpsBannerShell
      title="Chợ Bến Thành Sài Gòn WebGL 3D"
      backgroundHex="#2B180E"
      venueAudioId="market"
      active={active}
      wallArtScript={wallArtScript}
      sceneScript={sceneScript}
      initScript={initScript}
      commandPayload={commandPayload}
      onPayload={handlePayload}
    />
  );
};
