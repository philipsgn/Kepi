import React, { useEffect, useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { WebglTpsBannerShell } from './WebglTpsBannerShell';
import { buildAdidasWallArtScript } from './adidas/adidasWallArt';
import { buildAdidasTps3dSceneScript } from './adidas/adidasTps3dScene';

interface AdidasStoreBannerWebViewProps {
  onExitAdidas?: () => void;
  onPenaltyGoal?: (goals: number) => void;
  onProximityChange?: (nearTurf: boolean) => void;
  commandPayload?: Record<string, any> | null;
}

/**
 * Adidas Mall Flagship WebGL 3D (Quyết định 255, 278 & 279)
 * - Proximity-only Sút Penalty tại Turf kick_zone + Âm thanh Adidas.
 */
export const AdidasStoreBannerWebView: React.FC<AdidasStoreBannerWebViewProps> = ({
  onExitAdidas,
  onPenaltyGoal,
  onProximityChange,
  commandPayload,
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
  var cam = createTpsCamera({ yaw: 0.0, pitch: -0.24, dist: 2.5, targetHeight: 0.62 });
  var adidasBounds = { minX: -10.0, maxX: 14.0, minZ: 0.0, maxZ: 24.0, maxY: 7.80 };

  window.__handleVenueCmd = function(cmd) {
    if (!cmd || cmd.type !== 'PENALTY_KICK') return;
    if (Math.hypot((st.pig.x || 0) - 10.0, (st.pig.z || 0) - 18.2) > 2.0 || (st.pig.y || 0) > 1.0) {
      planAdidasRealtimePath(st, 10.0, 0, 18.2, null);
    } else if (typeof triggerAdidasGoalKick === 'function') {
      triggerAdidasGoalKick(st, (Math.random() - 0.5) * 0.44);
    }
    postRN({ type: 'HAPTIC_MEDIUM' });
  };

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
  var lastNearTurf = null;
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (window.__isActive !== false) {
      stepAdidasTps(st, dt);
      var nearTurf = !!(st.pig && (st.pig.y || 0) < 1.0 && st.pig.x >= 5.5 && st.pig.z >= 13.5);
      if (nearTurf !== lastNearTurf) {
        lastNearTurf = nearTurf;
        postRN({ type: 'ADIDAS_PROXIMITY', nearTurf: nearTurf });
      }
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
    if (d.type === 'ADIDAS_PROXIMITY') {
      onProximityChange?.(!!d.nearTurf);
    } else if (d.type === 'ADIDAS_PENALTY_GOAL' && onPenaltyGoal) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onPenaltyGoal(Number(d.goals) || 1);
    } else if (d.type === 'EXIT_ADIDAS' && onExitAdidas) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      exitTimerRef.current = setTimeout(() => onExitAdidas(), 120);
    }
  };

  return (
    <WebglTpsBannerShell
      title="Adidas Mall Flagship WebGL 3D"
      backgroundHex="#2B180E"
      venueAudioId="adidas"
      wallArtScript={wallArtScript}
      sceneScript={sceneScript}
      initScript={initScript}
      commandPayload={commandPayload}
      onPayload={handlePayload}
    />
  );
};
