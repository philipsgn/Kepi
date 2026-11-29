import React, { useEffect, useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { WebglTpsBannerShell } from './WebglTpsBannerShell';
import { buildAdidasWallArtScript } from './adidas/adidasWallArt';
import { buildAdidasTps3dSceneScript } from './adidas/adidasTps3dScene';

interface AdidasStoreBannerWebViewProps {
  onExitAdidas?: () => void;
}

/**
 * Adidas Mall Flagship 1 Tầng Siêu Rộng WebGL 3D (24m × 24m, 16 Gian Hàng & Sút Bóng 3D — Quyết định 255)
 * - Sử dụng khung WebglTpsBannerShell (0-CDN, SafeWebView + iframe srcDoc, 0% card viền/switcher).
 * - Hợp nhất 1 mặt sàn duy nhất Y = 0 gồm 4 phân khu liên hoàn: hall, apparel_sports, fitting_pos, kick_zone.
 * - Hỗ trợ 4 bộ trang phục Heo 24×20 (Áo Khoác 3 Sọc, Polo Cổ Bẻ, Quần Jogger + Samba, Áo Đấu #10) + Túi POS,
 *   12 NPC mua sắm & Thủ môn pixel, cùng Mini-game Sút Bóng vào Gôn trực tiếp 3D.
 */
export const AdidasStoreBannerWebView: React.FC<AdidasStoreBannerWebViewProps> = ({
  onExitAdidas,
}) => {
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const wallArtScript = useMemo(() => buildAdidasWallArtScript(), []);
  const sceneScript = useMemo(() => buildAdidasTps3dSceneScript(), []);

  const initScript = useMemo(
    () => `
(function() {
  var cv = document.getElementById('tpsCv');
  var wgl = typeof createPixelWebglRenderer === 'function' ? createPixelWebglRenderer(cv) : null;
  var ctx = wgl ? null : cv.getContext('2d');
  if (wgl && typeof buildAdidasProceduralTextures === 'function') {
    buildAdidasProceduralTextures(wgl);
  }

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

  var st = createAdidasTpsState();
  var cam = createTpsCamera({ yaw: 0.0, pitch: -0.22, dist: 2.0, targetHeight: 0.62, maxYawOffset: Math.PI * 0.25 });
  var adidasBounds = { minX: -10.0, maxX: 14.0, minZ: 0.0, maxZ: 24.0, maxY: 7.80 };

  bindTpsCanvasGestures(cv, cam, {
    getSize: function() { return { w: W, h: H }; },
    onTap: function(sx, sy) {
      var target = wgl ? pickAdidasTarget3D(cam, st, sx, sy) : null;
      if (!wgl && !target) {
        var hit = unprojectFloorTap(cam, sx, sy);
        if (hit) target = { kind: 'floor', x: hit.x, y: (st.pig.y || 0) >= 1.9 ? 3.4 : 0, z: hit.z };
      }
      if (!target) return;
      planAdidasRealtimePath(st, target.x, target.y || 0, target.z, null);
      st.ripples.push({ x: target.x, y: target.y || 0, z: target.z, t: 0 });
      postRN({ type: 'HAPTIC_LIGHT' });
    }
  });

  var lastNow = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (window.__isActive !== false) {
      stepAdidasTps(st, dt);
      if (wgl) {
        cam.vw = W; cam.vh = H;
        var asp = W / Math.max(1, H);
        var fovy = asp < 1 ? Math.min(1.68, 2 * Math.atan(Math.tan(0.54) / Math.max(0.42, asp))) : 0.82;
        cam.focal = (H * 0.5) / Math.tan(fovy * 0.5);
        renderAdidasWebglScene(wgl, cam, st, W, H);
      } else {
        updateTpsCamera(cam, st.pig.x, st.pig.y || 0, st.pig.z, W, H, adidasBounds);
        renderAdidasTpsScene(ctx, cam, st, W, H);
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
    if (d.type === 'EXIT_ADIDAS' && onExitAdidas) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      exitTimerRef.current = setTimeout(() => onExitAdidas(), 120);
    }
  };

  return (
    <WebglTpsBannerShell
      title="Adidas Mall Flagship WebGL 3D"
      backgroundHex="#2B180E"
      wallArtScript={wallArtScript}
      sceneScript={sceneScript}
      initScript={initScript}
      onPayload={handlePayload}
    />
  );
};
