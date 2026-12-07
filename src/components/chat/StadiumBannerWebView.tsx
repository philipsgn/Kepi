import React, { useEffect, useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { WebglTpsBannerShell } from './WebglTpsBannerShell';
import { buildStadiumWallArtScript } from './stadium/stadiumWallArt';
import { buildStadiumTps3dSceneScript } from './stadium/stadiumTps3dScene';

interface StadiumBannerWebViewProps {
  onExitStadium?: () => void;
}

/**
 * Sân Vận Động Trống Đồng FIFA WebGL 3D Hợp Nhất 3 Cao Độ (Quyết định 250, 278, 279 & 281)
 * - Tham quan thuần túy + Âm thanh Sân Vận Động.
 */
export const StadiumBannerWebView: React.FC<StadiumBannerWebViewProps> = ({
  onExitStadium,
}) => {
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const wallArtScript = useMemo(() => buildStadiumWallArtScript(), []);
  const sceneScript = useMemo(() => buildStadiumTps3dSceneScript(), []);

  const initScript = useMemo(
    () => `
(function() {
  var cv = document.getElementById('tpsCv');
  var wgl = createPixelWebglRenderer(cv);
  var ctx = wgl ? null : cv.getContext('2d');
  if (wgl) buildStadiumProceduralTextures(wgl);

  var W = 400, H = 720;
  function resizeCanvas() {
    var dw = Math.max(320, window.innerWidth || 390);
    var dh = Math.max(480, window.innerHeight || 760);
    var dpr = wgl ? Math.min(dw <= 500 ? 1.35 : 1.6, window.devicePixelRatio || 1) : (dw > 460 ? 0.72 : 0.84);
    W = Math.round(dw * dpr);
    H = Math.round(dh * dpr);
    cv.width = W; cv.height = H;
    if (ctx) ctx.imageSmoothingEnabled = false;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  var st = createStadiumTpsState();
  var cam = createTpsCamera({ yaw: 0.0, pitch: -0.24, dist: 2.5, targetHeight: 0.62 });
  var stadiumBounds = { minX: -26.0, maxX: 26.0, minZ: -0.5, maxZ: 88.0, maxY: 18.0 };

  bindTpsCanvasGestures(cv, cam, {
    getSize: function() { return { w: W, h: H }; },
    onTap: function(sx, sy) {
      var target = wgl ? pickStadiumTarget3D(cam, st, sx, sy) : null;
      if (!wgl && !target) {
        var hit = unprojectFloorTap(cam, sx, sy);
        if (hit) target = { kind: 'floor', x: hit.x, y: 0, z: hit.z };
      }
      if (target) {
        planStadiumRealtimePath(st, target.x, target.y, target.z, {
          targetKind: target.kind,
          seatChairId: target.seatChairId
        });
        st.ripples.push({ x: target.x, y: target.y, z: target.z, t: 0 });
        postRN({ type: 'HAPTIC_LIGHT' });
      }
    }
  });

  var lastNow = performance.now();
  function loop(now) {
    var rawDt = Math.min(0.1, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (window.__isActive !== false) {
      runFixedTimestepScene(st, rawDt, stepStadiumTps, function() {
        if (wgl) {
          st.camYaw = cam.yaw || 0;
          st.camPitch = Math.max(0.14, Math.min(0.95, Math.abs(cam.pitch || 0.32)));
          st.camDist = Math.max(2.2, Math.min(7.5, cam.dist || 6.2));
          var cCam = computeStadiumWebglCamera(st);
          cam.pos = cCam.pos;
          cam.lookX = cCam.lookX; cam.lookY = cCam.lookY; cam.lookZ = cCam.lookZ;
          cam.F = cCam.F; cam.R = cCam.R; cam.U = cCam.U;
          cam.vw = W; cam.vh = H;
          var asp = W / Math.max(1, H);
          var fovy = asp < 1 ? Math.min(1.68, 2 * Math.atan(Math.tan(0.54) / Math.max(0.42, asp))) : 0.82;
          cam.activeFovy = fovy;
          cam.focal = (H * 0.5) / Math.tan(fovy * 0.5);
          renderStadiumWebglScene(wgl, cam, st, W, H);
        } else {
          updateTpsCamera(cam, st.pig.x, st.pig.y || 0, st.pig.z, W, H, stadiumBounds);
          renderStadiumTpsScene(ctx, cam, st, W, H);
        }
      });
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
    if (d.type === 'EXIT_STADIUM' && onExitStadium) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      exitTimerRef.current = setTimeout(() => onExitStadium(), 120);
    }
  };

  return (
    <WebglTpsBannerShell
      title="Sân Đèn Lồng Phố Cổ Hội An WebGL 3D"
      backgroundHex="#2B120C"
      venueAudioId="stadium"
      showDebugButton={false}
      wallArtScript={wallArtScript}
      sceneScript={sceneScript}
      initScript={initScript}
      onPayload={handlePayload}
    />
  );
};
