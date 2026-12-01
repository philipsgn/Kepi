import React, { useEffect, useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { WebglTpsBannerShell } from './WebglTpsBannerShell';
import { buildStadiumWallArtScript } from './stadium/stadiumWallArt';
import { buildStadiumTps3dSceneScript } from './stadium/stadiumTps3dScene';

interface StadiumBannerWebViewProps {
  onExitStadium?: () => void;
  onRaceFinish?: (rank: number) => void;
  onProximityChange?: (nearTrack: boolean) => void;
  commandPayload?: Record<string, any> | null;
}

/**
 * Sân Vận Động Trống Đồng FIFA WebGL 3D Hợp Nhất 3 Cao Độ (Quyết định 250, 278 & 279)
 * - Proximity-only Đua Chạy Bộ 6 Làn trên Đường Pitch + Âm thanh Sân Vận Động.
 */
export const StadiumBannerWebView: React.FC<StadiumBannerWebViewProps> = ({
  onExitStadium,
  onRaceFinish,
  onProximityChange,
  commandPayload,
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
    var dpr = wgl ? Math.min(2, window.devicePixelRatio || 1) : (dw > 460 ? 0.72 : 0.84);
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

  window.__handleVenueCmd = function(cmd) {
    if (!cmd) return;
    if (cmd.type === 'START_PIG_RACE' && typeof startStadiumPigRace === 'function') {
      startStadiumPigRace(st);
      cam.yaw = -Math.PI * 0.5;
      postRN({ type: 'HAPTIC_MEDIUM' });
    } else if (cmd.type === 'SPRINT_PIG_RACE' && typeof sprintStadiumPigRace === 'function') {
      sprintStadiumPigRace(st);
      postRN({ type: 'HAPTIC_LIGHT' });
    }
  };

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
  var lastNearTrack = null;
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (window.__isActive !== false) {
      stepStadiumTps(st, dt);
      var nearTrack = !!(st.pig && (st.pig.y || 0) < 1.5 && st.pig.z >= 42.5);
      if (nearTrack !== lastNearTrack) {
        lastNearTrack = nearTrack;
        postRN({ type: 'STADIUM_PROXIMITY', nearTrack: nearTrack });
      }
      if (wgl) {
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
    if (d.type === 'STADIUM_PROXIMITY') {
      onProximityChange?.(!!d.nearTrack);
    } else if (d.type === 'STADIUM_RACE_FINISH' && onRaceFinish) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onRaceFinish(Number(d.rank) || 1);
    } else if (d.type === 'EXIT_STADIUM' && onExitStadium) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      exitTimerRef.current = setTimeout(() => onExitStadium(), 120);
    }
  };

  return (
    <WebglTpsBannerShell
      title="Sân Vận Động Trống Đồng FIFA WebGL 3D"
      backgroundHex="#2B120C"
      venueAudioId="stadium"
      wallArtScript={wallArtScript}
      sceneScript={sceneScript}
      initScript={initScript}
      commandPayload={commandPayload}
      onPayload={handlePayload}
    />
  );
};
