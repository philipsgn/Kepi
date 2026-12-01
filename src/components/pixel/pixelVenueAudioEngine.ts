/**
 * Engine Âm Thanh 0-CDN 7 Phong Cách Dùng Chung Cho 7 Công Trình 3D (Quyết định 279)
 * - Mở khóa đồng bộ AudioContext trên touchstart / pointerdown / mousedown / click
 *   + phát buffer mồi 1-sample cho WebKit iOS Safari & <iframe srcDoc> trên GitHub Pages.
 * - 7 profile âm thanh riêng: pho, cafe, market, adidas, pagoda, cathedral, stadium.
 */
export function buildPixelVenueAudioEngineScript(): string {
  return String.raw`
function createVenueAudioEngine(venueId) {
  var AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  var ac = null, master = null, noiseBuf = null;
  var muted = false, unlocked = false, started = false, stepTimer = null, tick = 0;

  function ensureNoiseBuffer(a) {
    if (noiseBuf) return noiseBuf;
    var len = a.sampleRate * 2;
    var buf = a.createBuffer(1, len, a.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    noiseBuf = buf;
    return buf;
  }

  function primeWebkitAudio(a) {
    try {
      var b = a.createBuffer(1, 1, 22050);
      var s = a.createBufferSource();
      s.buffer = b;
      s.connect(a.destination);
      s.start(0);
    } catch (_e) {}
  }

  function startAmbientBed(a) {
    if (started || !a || !master) return;
    started = true;
    try {
      if (venueId === 'pho') {
        // Tiếng sôi nhẹ nồi nước dùng (filtered pink-ish noise) + ấm áp quán ăn
        var ns = a.createBufferSource();
        ns.buffer = ensureNoiseBuffer(a);
        ns.loop = true;
        var bp = a.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 620; bp.Q.value = 0.8;
        var ng = a.createGain();
        ng.gain.value = 0.055;
        ns.connect(bp); bp.connect(ng); ng.connect(master);
        ns.start();
      } else if (venueId === 'cafe') {
        // Pad acoustic / lo-fi ấm nhẹ
        var lpC = a.createBiquadFilter();
        lpC.type = 'lowpass'; lpC.frequency.value = 420;
        var cg = a.createGain(); cg.gain.value = 0.032;
        lpC.connect(cg); cg.connect(master);
        var c1 = a.createOscillator(), c2 = a.createOscillator();
        c1.type = 'triangle'; c1.frequency.value = 196.0; // G3
        c2.type = 'sine'; c2.frequency.value = 246.94;    // B3
        c1.connect(lpC); c2.connect(lpC);
        c1.start(); c2.start();
      } else if (venueId === 'market') {
        // Tiếng xôn xao nhộn nhịp Chợ Bến Thành
        var ms = a.createBufferSource();
        ms.buffer = ensureNoiseBuffer(a);
        ms.loop = true;
        var mbp = a.createBiquadFilter();
        mbp.type = 'bandpass'; mbp.frequency.value = 480; mbp.Q.value = 0.55;
        var mg = a.createGain(); mg.gain.value = 0.075;
        ms.connect(mbp); mbp.connect(mg); mg.connect(master);
        ms.start();
      } else if (venueId === 'pagoda') {
        // Hợp âm thiền trầm ấm phòng chùa
        var plp = a.createBiquadFilter();
        plp.type = 'lowpass'; plp.frequency.value = 240;
        var pg = a.createGain(); pg.gain.value = 0.045;
        plp.connect(pg); pg.connect(master);
        var p1 = a.createOscillator(), p2 = a.createOscillator();
        p1.type = 'sine'; p1.frequency.value = 110;
        p2.type = 'triangle'; p2.frequency.value = 164.81;
        p1.connect(plp); p2.connect(plp);
        p1.start(); p2.start();
      } else if (venueId === 'cathedral') {
        // Hợp âm Đàn Ống Pipe Organ thánh thót
        var olp = a.createBiquadFilter();
        olp.type = 'lowpass'; olp.frequency.value = 520;
        var og = a.createGain(); og.gain.value = 0.038;
        olp.connect(og); og.connect(master);
        var o1 = a.createOscillator(), o2 = a.createOscillator(), o3 = a.createOscillator();
        o1.type = 'sawtooth'; o1.frequency.value = 130.81; // C3
        o2.type = 'triangle'; o2.frequency.value = 196.00; // G3
        o3.type = 'sine';     o3.frequency.value = 261.63; // C4
        o1.connect(olp); o2.connect(olp); o3.connect(olp);
        o1.start(); o2.start(); o3.start();
      } else if (venueId === 'stadium') {
        // Tiếng rì rào biển CĐV trên 4 khán đài
        var ss = a.createBufferSource();
        ss.buffer = ensureNoiseBuffer(a);
        ss.loop = true;
        var sbp = a.createBiquadFilter();
        sbp.type = 'bandpass'; sbp.frequency.value = 340; sbp.Q.value = 0.6;
        var sg = a.createGain(); sg.gain.value = 0.085;
        ss.connect(sbp); sbp.connect(sg); sg.connect(master);
        ss.start();
      } else if (venueId === 'adidas') {
        // Nhịp nền thể thao nhẹ
        var alp = a.createBiquadFilter();
        alp.type = 'lowpass'; alp.frequency.value = 380;
        var ag = a.createGain(); ag.gain.value = 0.028;
        alp.connect(ag); ag.connect(master);
        var ao = a.createOscillator();
        ao.type = 'triangle'; ao.frequency.value = 98.0; // G2
        ao.connect(alp); ao.start();
      }
    } catch (_e) {}
  }

  function ensureCtx() {
    if (!AC) return null;
    if (!ac) {
      try {
        ac = new AC();
        master = ac.createGain();
        master.gain.value = muted ? 0.0 : 0.24;
        master.connect(ac.destination);
      } catch (_e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') {
      try { ac.resume(); } catch (_e) {}
    }
    if (ac && !started) startAmbientBed(ac);
    return ac;
  }

  function playTone(freqStart, freqEnd, dur, type, amp) {
    if (muted || window.__isActive === false) return;
    var a = ensureCtx(); if (!a || !master) return;
    var now = a.currentTime;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      o.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur);
    }
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(amp || 0.12, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    o.connect(g); g.connect(master);
    o.start(now); o.stop(now + dur + 0.02);
  }

  function playSfx(kind) {
    if (muted || window.__isActive === false) return;
    if (kind === 'pickup' || kind === 'deliver') {
      playTone(587, 880, 0.14, 'triangle', 0.16);
      setTimeout(function() { playTone(880, 1174, 0.18, 'sine', 0.14); }, 85);
    } else if (kind === 'goal' || kind === 'cheer') {
      playTone(523, 659, 0.18, 'triangle', 0.18);
      setTimeout(function() { playTone(659, 1046, 0.35, 'triangle', 0.20); }, 110);
    } else if (kind === 'whistle') {
      playTone(2650, 2820, 0.22, 'sine', 0.14);
    } else if (kind === 'bell') {
      playTone(220, 218, 2.2, 'sine', 0.20);
      playTone(440, 438, 1.4, 'sine', 0.10);
    }
  }

  function stepPeriodicMotif() {
    if (!unlocked || muted || window.__isActive === false) return;
    tick++;
    if (venueId === 'pho') {
      // Tiếng bát đũa leng keng nhẹ mỗi vài giây
      if (tick % 4 === 0) playTone(1950 + (tick % 3) * 180, 1450, 0.09, 'sine', 0.045);
    } else if (venueId === 'cafe') {
      // Tiếng nhỏ giọt cà phê phin & nốt acoustic êm
      if (tick % 3 === 0) playTone(1120, 1580, 0.06, 'sine', 0.04);
      if (tick % 6 === 0) playTone(392, 392, 0.45, 'triangle', 0.045);
    } else if (venueId === 'market') {
      // Tiếng dao thớt / rao nhẹ nhộn nhịp
      if (tick % 3 === 0) playTone(320 + (tick % 4) * 50, 190, 0.07, 'square', 0.03);
    } else if (venueId === 'adidas') {
      // Nhịp beat thể thao năng động
      playTone(tick % 2 === 0 ? 110 : 165, 65, 0.12, 'triangle', 0.08);
    } else if (venueId === 'pagoda') {
      // Tiếng mõ gỗ đều nhịp & khánh
      playTone(600, 420, 0.12, 'triangle', 0.11);
      if (tick % 8 === 0) playTone(1480, 1475, 1.4, 'sine', 0.06);
    } else if (venueId === 'cathedral') {
      // Nốt ngân thánh thót trong thánh đường
      if (tick % 5 === 0) playTone(523.25, 523.25, 1.3, 'sine', 0.05);
    } else if (venueId === 'stadium') {
      // Tiếng trống cổ vũ nhịp điệu trên khán đài
      if (tick % 2 === 0) playTone(95, 55, 0.16, 'sine', 0.11);
    }
  }

  function unlock() {
    var a = ensureCtx();
    if (!a) return;
    primeWebkitAudio(a);
    unlocked = true;
    if (!stepTimer) {
      stepTimer = setInterval(stepPeriodicMotif, 780);
    }
  }

  function bindUnlockEvents() {
    if (typeof window === 'undefined') return;
    var events = ['touchstart', 'pointerdown', 'mousedown', 'click', 'keydown'];
    for (var i = 0; i < events.length; i++) {
      window.addEventListener(events[i], unlock, { passive: true });
    }
  }
  bindUnlockEvents();

  return {
    unlock: unlock,
    setMuted: function(m) {
      muted = !!m;
      if (master && ac) {
        try { master.gain.setValueAtTime(muted ? 0.0 : 0.24, ac.currentTime); } catch (_e) {}
      }
      if (!muted) unlock();
    },
    isMuted: function() { return muted; },
    playSfx: playSfx
  };
}
`;
}
