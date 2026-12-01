import React, { useEffect, useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { WebglTpsBannerShell } from './WebglTpsBannerShell';
import { buildCathedralWallArtScript } from './cathedral/cathedralWallArt';
import { buildCathedralTps3dSceneScript } from './cathedral/cathedralTps3dScene';

interface NotreDameCathedralBannerWebViewProps {
  active?: boolean;
  onExitCathedral?: () => void;
  onExitToHub?: () => void;
  onProximityChange?: (nearSanctuary: boolean) => void;
}

/**
 * Nhà Thờ Đức Bà Sài Gòn WebGL 3D Hợp Nhất Không Cắt Cảnh (Quyết định 250 & 279)
 */
export const NotreDameCathedralBannerWebView: React.FC<NotreDameCathedralBannerWebViewProps> = ({
  active = true,
  onExitCathedral,
  onExitToHub,
  onProximityChange,
}) => {
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const wallArtScript = useMemo(() => buildCathedralWallArtScript(), []);
  const sceneScript = useMemo(() => buildCathedralTps3dSceneScript(), []);

  const initScript = useMemo(
    () => `
(function() {
  var cv = document.getElementById('tpsCv');
  var wgl = typeof createPixelWebglRenderer === 'function' ? createPixelWebglRenderer(cv) : null;
  var ctx = wgl ? null : cv.getContext('2d');
  if (wgl && typeof buildCathedralProceduralTextures === 'function') {
    buildCathedralProceduralTextures(wgl);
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

  var st = createCathedralTpsState();
  var cam = createTpsCamera({ yaw: 0.0, pitch: -0.24, dist: 2.5, targetHeight: 0.62 });
  var cathedralBounds = { minX: -15.2, maxX: 6.0, minZ: 0.0, maxZ: 24.4, maxY: 7.8 };

  bindTpsCanvasGestures(cv, cam, {
    getSize: function() { return { w: W, h: H }; },
    onTap: function(sx, sy) {
      var target = wgl ? pickCathedralTarget3D(cam, st, sx, sy) : null;
      if (!wgl && !target) {
        var hit = unprojectFloorTap(cam, sx, sy);
        if (hit) target = { kind: 'floor', x: hit.x, y: st.pig.y >= 3.2 ? 4.0 : (hit.z >= 14.8 ? 0.45 : 0), z: hit.z };
      }
      if (target) {
        planCathedralRealtimePath(st, target.x, target.y, target.z, null, target);
        st.ripples.push({ x: target.x, y: target.y, z: target.z, t: 0 });
        postRN({ type: 'HAPTIC_LIGHT' });
      }
    }
  });

  var lastNow = performance.now();
  var lastNearSanctuary = null;
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (window.__isActive !== false) {
      stepCathedralTps(st, dt);
      var nearSanctuary = !!(st.pig && st.pig.z >= 14.2);
      if (nearSanctuary !== lastNearSanctuary) {
        lastNearSanctuary = nearSanctuary;
        postRN({ type: 'CATHEDRAL_PROXIMITY', nearSanctuary: nearSanctuary });
      }
      if (wgl) {
        cam.vw = W; cam.vh = H;
        var asp = W / Math.max(1, H);
        var fovy = asp < 1 ? Math.min(1.68, 2 * Math.atan(Math.tan(0.54) / Math.max(0.42, asp))) : 0.82;
        cam.focal = (H * 0.5) / Math.tan(fovy * 0.5);
        renderCathedralWebglScene(wgl, cam, st, W, H);
      } else {
        updateTpsCamera(cam, st.pig.x, st.pig.y || 0, st.pig.z, W, H, cathedralBounds);
        renderCathedralTpsScene(ctx, cam, st, W, H);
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
    if (d.type === 'CATHEDRAL_PROXIMITY') {
      onProximityChange?.(!!d.nearSanctuary);
    } else if (d.type === 'EXIT_CATHEDRAL') {
      const exitHandler = onExitCathedral || onExitToHub;
      if (exitHandler) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
        exitTimerRef.current = setTimeout(() => exitHandler(), 120);
      }
    }
  };

  return (
    <WebglTpsBannerShell
      title="Nhà Thờ Đức Bà Sài Gòn WebGL 3D"
      backgroundHex="#2C1D16"
      active={active}
      venueAudioId="cathedral"
      wallArtScript={wallArtScript}
      sceneScript={sceneScript}
      initScript={initScript}
      onPayload={handlePayload}
    />
  );
};
