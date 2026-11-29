import React, { useEffect, useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { WebglTpsBannerShell } from './WebglTpsBannerShell';
import { buildPagodaWallArtScript } from './pagoda/pagodaWallArt';
import { buildPagodaTps3dSceneScript } from './pagoda/pagodaTps3dScene';

interface PagodaTempleBannerWebViewProps {
  active?: boolean;
  onExitToHub?: () => void;
  onExitPagoda?: () => void;
}

/**
 * Ngôi Chùa Cổ Kính & Vườn Chùa WebGL 3D Hợp Nhất Không Cắt Cảnh (Quyết định 250)
 * - Hợp nhất Vườn Chùa (Chế độ B) ↔ Tam Cấp ↔ Chánh Điện ↔ Hành Lang Đông ↔ Nhà Chuông & Thiền Trà TÂM AN (Chế độ A).
 * - Dùng khung dùng chung WebglTpsBannerShell (0-CDN, SafeWebView + iframe srcDoc, không cắt cảnh).
 * - Tối đa 1 Context Action Pill (offer_incense, ring_bell, sit_tea, sip_tea, exit_pagoda) + Seated Auto-Stand.
 */
export const PagodaTempleBannerWebView: React.FC<PagodaTempleBannerWebViewProps> = ({
  active = true,
  onExitToHub,
  onExitPagoda,
}) => {
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const wallArtScript = useMemo(() => buildPagodaWallArtScript(), []);
  const sceneScript = useMemo(() => buildPagodaTps3dSceneScript(), []);

  const initScript = useMemo(
    () => `
(function() {
  var cv = document.getElementById('tpsCv');
  var pillBtn = document.getElementById('ctxPillBtn');
  var wgl = typeof createPixelWebglRenderer === 'function' ? createPixelWebglRenderer(cv) : null;
  var ctx = wgl ? null : cv.getContext('2d');
  if (wgl && typeof buildPagodaProceduralTextures === 'function') {
    buildPagodaProceduralTextures(wgl);
  }

  // ==================== ÂM THANH PHÒNG CHÙA 0-CDN WEB AUDIO (QĐ 267) ====================
  function createPagodaAudioEngine() {
    var AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    var ac = null, master = null, droneGain = null;
    var muted = false, unlocked = false, lastBeat = -1, lastBellAt = 0;

    function ensureCtx() {
      if (!AC || muted) return null;
      if (!ac) {
        try {
          ac = new AC();
          master = ac.createGain();
          master.gain.value = 0.24;
          master.connect(ac.destination);
          // Hợp âm thiền trầm ấm phòng chùa (110Hz A2 + 165Hz E3 qua Lowpass 240Hz)
          var lp = ac.createBiquadFilter();
          lp.type = 'lowpass'; lp.frequency.value = 240;
          droneGain = ac.createGain();
          droneGain.gain.value = 0.045;
          lp.connect(droneGain); droneGain.connect(master);
          var o1 = ac.createOscillator(), o2 = ac.createOscillator();
          o1.type = 'sine'; o1.frequency.value = 110;
          o2.type = 'triangle'; o2.frequency.value = 164.81;
          o1.connect(lp); o2.connect(lp);
          o1.start(); o2.start();
        } catch (_e) { ac = null; }
      }
      if (ac && ac.state === 'suspended') {
        try { ac.resume(); } catch (_e) {}
      }
      return ac;
    }

    function playWoodenFish() {
      var a = ensureCtx(); if (!a || !master) return;
      var now = a.currentTime;
      // Tiếng mõ gỗ trầm tròn (580Hz -> 410Hz + hài bậc hai 1120Hz)
      var o = a.createOscillator(), g = a.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(610, now);
      o.frequency.exponentialRampToValueAtTime(420, now + 0.085);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
      o.connect(g); g.connect(master);
      o.start(now); o.stop(now + 0.15);
    }

    function playTempleChime() {
      var a = ensureCtx(); if (!a || !master) return;
      var now = a.currentTime;
      var freqs = [1480, 2960, 4420];
      for (var i = 0; i < freqs.length; i++) {
        var o = a.createOscillator(), g = a.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freqs[i], now);
        var amp = i === 0 ? 0.11 : (i === 1 ? 0.045 : 0.02);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(amp, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + (2.4 - i * 0.45));
        o.connect(g); g.connect(master);
        o.start(now); o.stop(now + 2.5);
      }
    }

    function playGreatBell() {
      var a = ensureCtx(); if (!a || !master) return;
      var now = a.currentTime;
      // Đại Hồng Chung cổ 5 họa âm đồng ngân vang 6.5s
      var partials = [[110, 0.24, 6.4], [218, 0.13, 5.1], [329, 0.08, 3.8], [472, 0.045, 2.7], [660, 0.025, 1.9]];
      for (var i = 0; i < partials.length; i++) {
        var o = a.createOscillator(), g = a.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(partials[i][0], now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(partials[i][1], now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + partials[i][2]);
        o.connect(g); g.connect(master);
        o.start(now); o.stop(now + partials[i][2] + 0.1);
      }
    }

    function unlock() {
      unlocked = true;
      if (!muted) ensureCtx();
    }

    function setMuted(m) {
      muted = !!m;
      if (ac) {
        try {
          if (muted && ac.state === 'running') ac.suspend();
          else if (!muted && unlocked && ac.state === 'suspended') ac.resume();
        } catch (_e) {}
      } else if (!muted && unlocked) {
        ensureCtx();
      }
    }

    function tick(st) {
      if (!unlocked || muted || window.__isActive === false) return;
      if (st.soundEvent === 'bell') {
        st.soundEvent = null;
        playGreatBell();
        lastBellAt = st.t;
      } else if (st.soundEvent === 'chime') {
        st.soundEvent = null;
        playTempleChime();
      }
      if (st.chantBeat !== lastBeat) {
        lastBeat = st.chantBeat;
        // Tiếng mõ gỗ rõ nhất trong Đại Hùng Bảo Điện, dịu hơn ở Tiền Đường & Thiền Trà
        if (master) master.gain.value = (st.zone === 'main_hall') ? 0.28 : 0.15;
        playWoodenFish();
        if (lastBeat > 0 && lastBeat % 8 === 0) playTempleChime();
        if (st.t - lastBellAt > 28.0) { lastBellAt = st.t; playGreatBell(); }
      }
    }

    function pause() {
      if (ac && ac.state === 'running') { try { ac.suspend(); } catch (_e) {} }
    }

    return {
      unlock: unlock, setMuted: setMuted, isMuted: function() { return muted; },
      playWoodenFish: playWoodenFish, playTempleChime: playTempleChime, playGreatBell: playGreatBell,
      tick: tick, pause: pause
    };
  }

  var pagodaAudio = createPagodaAudioEngine();
  var audioBtn = document.createElement('button');
  audioBtn.id = 'pagodaAudioBtn';
  audioBtn.textContent = '🔊';
  audioBtn.setAttribute('aria-label', 'Bật tắt âm thanh phòng chùa');
  audioBtn.style.cssText = 'position:fixed;top:14px;right:14px;z-index:20;width:42px;height:42px;border-radius:14px;border:3px solid #2B2118;background:#FFFBF1;color:#2B2118;font-size:18px;font-weight:900;box-shadow:0 3px 0 #2B2118;cursor:pointer;display:flex;align-items:center;justify-content:center;';
  audioBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    pagodaAudio.unlock();
    pagodaAudio.setMuted(!pagodaAudio.isMuted());
    audioBtn.textContent = pagodaAudio.isMuted() ? '🔇' : '🔊';
    if (!pagodaAudio.isMuted()) pagodaAudio.playTempleChime();
  });
  document.body.appendChild(audioBtn);

  function unlockOnGesture() { pagodaAudio.unlock(); }
  cv.addEventListener('pointerdown', unlockOnGesture, { passive: true });
  cv.addEventListener('touchstart', unlockOnGesture, { passive: true });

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

  var st = createPagodaTpsState();
  var cam = createTpsCamera({ yaw: 0.04, pitch: -0.26, dist: 4.75, targetHeight: 0.72 });
  var fallbackBounds = { minX: -10.5, maxX: 16.8, minZ: 0.0, maxZ: 44.5, maxY: 9.0 };
  var currentActionId = null;
  var exitSent = false;

  function updateContextPill() {
    if (!pillBtn) return;
    var p = st.pig;
    var actId = null;
    var label = '';
    var bg = '#F4B93B';
    var fg = '#2B2118';

    if (p.chanting) {
      actId = 'offer_incense';
      label = '🙏 Chắp tay niệm Phật & Dâng hương';
      bg = '#991B1B'; fg = '#FDE047';
    } else if (p.seated) {
      actId = 'sip_tea';
      label = '🍵 Nhâm nhi trà sen nóng';
    } else if (st.zone === 'main_hall' && p.z >= 31.6 && p.z <= 37.0 && Math.abs(p.x) <= 3.6) {
      actId = 'offer_incense';
      label = '🙏 Thắp Nhang Đại Lư Hương Cúng Phật';
      bg = '#991B1B'; fg = '#FDE047';
    } else if (st.zone === 'main_hall' && p.z >= 22.0 && p.z < 31.6 && Math.abs(p.x) <= 3.2) {
      actId = 'join_chant';
      label = '📿 Quỳ Tụng Kinh Cùng 12 Sư Thầy';
      bg = '#B45309'; fg = '#FEF08A';
    } else if (st.zone === 'garden' && p.z >= 5.2 && p.z <= 9.2 && Math.abs(p.x) <= 2.4) {
      actId = 'offer_incense';
      label = '🙏 Thắp Nhang Bái Phật Di Lặc';
      bg = '#991B1B'; fg = '#FDE047';
    } else if (st.zone === 'bell_tea' && p.x >= 7.2 && p.x <= 11.4 && p.z >= 8.4 && p.z <= 13.8) {
      actId = 'ring_bell';
      label = '🔔 Thỉnh Đại Hồng Chung';
      bg = '#991B1B'; fg = '#FDE047';
    } else if (st.zone === 'bell_tea' && p.x >= 11.2 && p.x <= 16.2 && p.z >= 7.2 && p.z <= 12.0) {
      actId = 'sit_tea';
      label = '🍵 Ngồi thưởng Thiền Trà';
    } else if (st.zone === 'garden' && p.z <= 2.3 && Math.abs(p.x) <= 2.4 && p.y < 0.25) {
      actId = 'exit_pagoda';
      label = '🚪 Ra lại Đại Lộ Sài Gòn';
    }

    currentActionId = actId;
    if (actId) {
      pillBtn.textContent = label;
      pillBtn.style.background = bg;
      pillBtn.style.color = fg;
      pillBtn.hidden = false;
    } else {
      pillBtn.hidden = true;
    }
  }

  if (pillBtn) {
    pillBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      pagodaAudio.unlock();
      if (!currentActionId) return;
      postRN({ type: 'HAPTIC_MEDIUM' });
      runPagodaContextAction(st, currentActionId);
      pagodaAudio.tick(st);
    });
  }

  bindTpsCanvasGestures(cv, cam, {
    getSize: function() { return { w: W, h: H }; },
    onTap: function(sx, sy) {
      pagodaAudio.unlock();
      var target = wgl ? pickPagodaTarget3D(cam, st, sx, sy) : null;
      if (!wgl && !target) {
        var hit = unprojectFloorTap(cam, sx, sy);
        if (hit) target = { kind: 'floor', x: hit.x, y: getPagodaSurfaceY(hit.x, hit.z, st.pig.y), z: hit.z, pendingAction: null };
      }
      if (target) {
        planPagodaRealtimePath(st, target.x, target.y, target.z, target.pendingAction);
        st.ripples.push({ x: target.x, y: target.y, z: target.z, t: 0 });
        postRN({ type: target.pendingAction ? 'HAPTIC_MEDIUM' : 'HAPTIC_LIGHT' });
      }
    }
  });

  var lastNow = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (window.__isActive !== false) {
      stepPagodaTps(st, dt);
      pagodaAudio.tick(st);
      if (st.exiting && !exitSent && st.exitFade >= 0.85) {
        exitSent = true;
        pagodaAudio.pause();
        postRN({ type: 'EXIT_PAGODA' });
      }
      if (wgl) {
        cam.vw = W; cam.vh = H;
        var asp = W / Math.max(1, H);
        var fovy = asp < 1 ? Math.min(1.68, 2 * Math.atan(Math.tan(0.54) / Math.max(0.42, asp))) : 0.82;
        cam.focal = (H * 0.5) / Math.tan(fovy * 0.5);
        renderPagodaWebglScene(wgl, cam, st, W, H);
      } else {
        updateTpsCamera(cam, st.pig.x, st.pig.y || 0, st.pig.z, W, H, fallbackBounds);
        renderPagodaTpsScene(ctx, cam, st, W, H);
      }
      updateContextPill();
    } else {
      pagodaAudio.pause();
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
    if (d.type === 'EXIT_PAGODA') {
      const exitFn = onExitPagoda || onExitToHub;
      if (exitFn) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
        exitTimerRef.current = setTimeout(() => exitFn(), 120);
      }
    }
  };

  return (
    <WebglTpsBannerShell
      title="Ngôi Chùa Cổ Kính & Vườn Chùa WebGL 3D"
      backgroundHex="#4A2418"
      active={active}
      wallArtScript={wallArtScript}
      sceneScript={sceneScript}
      initScript={initScript}
      onPayload={handlePayload}
    />
  );
};
