import React, { useEffect, useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { WebglTpsBannerShell } from './WebglTpsBannerShell';
import { buildPhoTps3dSceneScript } from './pho/phoTps3dScene';
import { buildPhoVnWallArtScript } from './pho/phoVnWallArt';

interface PhoRestaurantBannerWebViewProps {
  onExitPho?: () => void;
}

/**
 * Quán Phở Cổ Truyền 1990s — WebGL 3D & TPS 3D Pure Sightseeing (Quyết định 236, 250 & 268)
 * - Dùng khung dùng chung WebglTpsBannerShell (0-CDN, SafeWebView + iframe srcDoc, 0% card action).
 * - Camera khóa sát sau đít chú Heo (dist: 2.0, pitch: -0.22, targetHeight: 0.62, liếc ±45°).
 * - Hỗ trợ chạm sàn & chạm thẳng mọi bức tường để đi tới chân tường (Wall-Tap QĐ 268).
 */
export const PhoRestaurantBannerWebView: React.FC<PhoRestaurantBannerWebViewProps> = ({
  onExitPho,
}) => {
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const wallArtScript = useMemo(() => buildPhoVnWallArtScript(), []);
  const sceneScript = useMemo(() => buildPhoTps3dSceneScript(), []);

  const initScript = useMemo(
    () => `
(function() {
  var cv = document.getElementById('tpsCv');
  var wgl = typeof createPixelWebglRenderer === 'function' ? createPixelWebglRenderer(cv) : null;
  var ctx = wgl ? null : cv.getContext('2d');
  if (wgl && typeof buildPhoProceduralTextures === 'function') buildPhoProceduralTextures(wgl);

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

  var world = createPhoTpsWorld();
  var cam = createTpsCamera({ yaw: 0.0, pitch: -0.22, dist: 2.0, targetHeight: 0.62, maxYawOffset: Math.PI * 0.25 });
  var phoBounds = { minX: -6.0, maxX: 6.0, minZ: 0.0, maxZ: 14.8, maxY: 3.85 };
  var keys = {};

  bindTpsCanvasGestures(cv, cam, {
    getSize: function() { return { w: W, h: H }; },
    onTap: function(sx, sy) {
      var target = wgl ? pickPhoTarget3D(cam, world, sx, sy) : null;
      if (!wgl && !target) {
        var hit = unprojectFloorTap(cam, sx, sy);
        if (hit) target = { kind: 'floor', x: hit.x, z: hit.z };
      }
      if (target) {
        planPhoRealtimePath(world, target.x, target.z, null, null);
        world.ripples.push({ x: target.x, z: target.z, t: 0 });
        world.targetMarker = { x: target.x, z: target.z, ttl: 0.9 };
        postRN({ type: 'HAPTIC_LIGHT' });
      }
    }
  });

  window.addEventListener('keydown', function(e) { keys[String(e.key || '').toLowerCase()] = true; });
  window.addEventListener('keyup', function(e) { keys[String(e.key || '').toLowerCase()] = false; });

  var lastNow = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (window.__isActive !== false) {
      var fwd = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
      var strafe = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
      if (fwd !== 0 || strafe !== 0) {
        var strafeSign = wgl ? -1 : 1;
        var mx = Math.sin(cam.yaw) * fwd + Math.cos(cam.yaw) * strafe * strafeSign;
        var mz = Math.cos(cam.yaw) * fwd - Math.sin(cam.yaw) * strafe * strafeSign;
        var ml = Math.hypot(mx, mz) || 1;
        var cl = clampPigWorldPos(world, world.pig.x + (mx / ml) * 3.5 * dt, world.pig.z + (mz / ml) * 3.5 * dt);
        world.pig.x = cl.x; world.pig.z = cl.z;
        world.pig.tx = cl.x; world.pig.tz = cl.z;
        world.pig.waypoints = [];
        world.pig.yaw = Math.atan2(mx, mz);
        world.pig.walking = true;
      }

      stepPhoTpsWorld(world, dt);

      if (wgl) {
        cam.vw = W; cam.vh = H;
        var asp = W / Math.max(1, H);
        var fovy = asp < 1 ? Math.min(1.68, 2 * Math.atan(Math.tan(0.54) / Math.max(0.42, asp))) : 0.82;
        cam.focal = (H * 0.5) / Math.tan(fovy * 0.5);
        renderPhoWebglScene(wgl, cam, world, W, H);
      } else {
        ctx.imageSmoothingEnabled = false;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, W, H);
        updateTpsCamera(cam, world.pig.x, 0, world.pig.z, W, H, phoBounds);
        renderPhoTps3D(ctx, cam, world);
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
    if (d.type === 'EXIT_PHO' && onExitPho) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      exitTimerRef.current = setTimeout(() => onExitPho(), 120);
    }
  };

  return (
    <WebglTpsBannerShell
      title="Quán Phở Cổ Truyền WebGL 3D"
      backgroundHex="#2B2118"
      wallArtScript={wallArtScript}
      sceneScript={sceneScript}
      initScript={initScript}
      onPayload={handlePayload}
    />
  );
};
