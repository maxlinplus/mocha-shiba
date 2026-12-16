(() => {
  'use strict';

  const STORAGE_KEY = 'mocha_live_video_v3';

  const CLIPS = {
    idle:  { badge: '🐕 陽光客廳陪伴中', loop: true },
    pet:   { badge: '🥰 舒服開飛機耳',   loop: false },
    happy: { badge: '😊 開心喘氣大笑',   loop: false },
    eat:   { badge: '🍖 啊姆咬雞肉乾',   loop: false },
    sad:   { badge: '🥹 垂耳求抱抱',     loop: false },
    sleep: { badge: '🌙 捲在墊上熟睡中', loop: true }
  };

  const state = {
    current: 'idle',
    affection: 15,
    soundOn: false,
    audioCtx: null,
    zzzTimer: null,
    chat: []
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    stage: $('video-stage'),
    videos: document.querySelectorAll('.clip-video'),
    atmoCanvas: $('atmo-canvas'),
    fxLayer: $('fx-layer'),
    stateBadge: $('state-badge'),
    hintBadge: $('hint-badge'),
    speech: $('live-speech'),
    statusText: $('live-status-text'),
    affection: $('live-affection'),
    soundBtn: $('btn-sound'),
    actBtns: document.querySelectorAll('.live-action-btn'),
    chatLog: $('live-chat-log'),
    chatForm: $('live-chat-form'),
    chatInput: $('live-chat-input'),
    quickChips: document.querySelectorAll('.q-chip')
  };

  const vidMap = Object.fromEntries(Array.from(el.videos).map((v) => [v.dataset.clip, v]));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function loadSaved() {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (typeof d.affection === 'number') state.affection = d.affection;
    } catch (_) {}
    el.affection.textContent = String(state.affection);
  }

  function addAffection(n = 1) {
    state.affection += n;
    el.affection.textContent = String(state.affection);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ affection: state.affection })); } catch (_) {}
  }

  function playCue(kind) {
    if (!state.soundOn) return;
    try {
      if (!state.audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        state.audioCtx = new Ctx();
      }
      const ctx = state.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const tone = (freq, start, dur, vol = 0.055, wave = 'sine') => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = wave;
        o.frequency.setValueAtTime(freq, now + start);
        g.gain.setValueAtTime(0.001, now + start);
        g.gain.exponentialRampToValueAtTime(vol, now + start + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0008, now + start + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + start); o.stop(now + start + dur + 0.02);
      };
      if (kind === 'pet')   { tone(523, 0, 0.14); tone(659, 0.09, 0.18); }
      if (kind === 'happy') { tone(587, 0, 0.11); tone(784, 0.08, 0.16); }
      if (kind === 'eat')   { tone(300, 0.65, 0.07, 0.06, 'triangle'); tone(420, 0.78, 0.07, 0.05, 'triangle'); tone(350, 0.92, 0.08, 0.05, 'triangle'); }
      if (kind === 'sleep') { tone(392, 0, 0.24, 0.045); tone(330, 0.16, 0.34, 0.04); }
    } catch (_) {}
  }

  function spawnFx(emojis, xPct = 50, yPct = 36, count = 4) {
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'fx-float';
      s.textContent = pick(emojis);
      const x = Math.max(12, Math.min(88, xPct + (Math.random() - 0.5) * 26));
      const y = Math.max(16, Math.min(78, yPct + (Math.random() - 0.5) * 14));
      s.style.left = `${x}%`;
      s.style.top = `${y}%`;
      s.style.animationDelay = `${i * 80}ms`;
      el.fxLayer.appendChild(s);
      setTimeout(() => s.remove(), 1250);
    }
  }

  function startZzz() {
    if (state.zzzTimer) return;
    const emit = () => {
      if (state.current !== 'sleep') return;
      const s = document.createElement('span');
      s.className = 'fx-zzz';
      s.textContent = pick(['Z', 'Zz', 'ZzZ']);
      s.style.left = `${34 + Math.random() * 14}%`;
      s.style.top = `${56 + Math.random() * 6}%`;
      s.style.fontSize = `${1 + Math.random() * 0.4}rem`;
      el.fxLayer.appendChild(s);
      setTimeout(() => s.remove(), 2500);
    };
    emit();
    state.zzzTimer = setInterval(emit, 1500);
  }

  function stopZzz() {
    clearInterval(state.zzzTimer);
    state.zzzTimer = null;
  }

  function playClip(name, options = {}) {
    const target = vidMap[name];
    if (!target) return;

    state.current = name;
    el.stateBadge.textContent = CLIPS[name].badge;
    el.stage.classList.toggle('is-sleeping', name === 'sleep');
    el.hintBadge.textContent = name === 'sleep' ? '輕點畫面叫醒摩卡' : '輕撫或點一下摸頭';

    if (name === 'sleep') startZzz();
    else stopZzz();

    el.actBtns.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.act === name);
    });

    if (options.speech) el.speech.textContent = options.speech;

    // Reset non-looping clips to frame 0 (exact idle anchor frame!) for seamless handoff
    if (!CLIPS[name].loop) {
      try { target.currentTime = 0; } catch (_) {}
    }

    target.play().catch(() => {});

    // Crossfade cleanly over 200ms while keeping idle_loop alive underneath
    Object.entries(vidMap).forEach(([k, v]) => {
      if (k === name) {
        v.classList.add('is-active');
      } else {
        v.classList.remove('is-active');
        if (k !== 'idle') {
          setTimeout(() => {
            if (state.current !== k) v.pause();
          }, 260);
        }
      }
    });
  }

  function triggerAction(act, originX, originY) {
    if (act === 'sleep') {
      if (state.current === 'sleep') {
        playCue('pet');
        playClip('idle', { speech: '唔⋯⋯睡飽醒來囉！剛才在墊子上睡得好香～' });
        return;
      }
      addAffection(1);
      playCue('sleep');
      playClip('sleep', { speech: '呼⋯⋯燈光暗下來好舒服，摩卡捲在墊子上慢慢呼吸陪你休息囉⋯⋯ZzZ' });
      return;
    }

    if (act === 'pet') {
      addAffection(1);
      playCue('pet');
      spawnFx(['♥', '✨', '🐾'], originX ?? 50, originY ?? 34, 4);
      playClip('pet', {
        speech: pick([
          '呼嚕呼嚕～耳朵慢慢折成飛機耳了，摸頭最舒服了！',
          '眼睛瞇起來了～最喜歡你輕輕撫摸我的頭跟下巴！',
          '被你摸摸頭超幸福，整個人都融化了～'
        ])
      });
    } else if (act === 'eat') {
      addAffection(2);
      playCue('eat');
      const treat = document.createElement('span');
      treat.className = 'fx-treat';
      treat.textContent = '🍖';
      el.fxLayer.appendChild(treat);
      setTimeout(() => treat.remove(), 700);
      setTimeout(() => spawnFx(['✨', '🦴'], 50, 40, 3), 750);
      setTimeout(() => spawnFx(['♥', '✨'], 50, 34, 4), 2400);
      playClip('eat', {
        speech: '舔舔鼻子接住肉乾～啊姆啊姆好好吃！謝謝最棒的主人！'
      });
    } else if (act === 'happy') {
      addAffection(1);
      playCue('happy');
      spawnFx(['♥', '☀️', '✨'], 50, 34, 4);
      playClip('happy', {
        speech: pick([
          '汪嘿嘿！看到你笑我也忍不住裂嘴大笑了！',
          '呼哈呼哈～今天有你在身邊真的超級開心！',
          '柴犬招牌燦爛笑容送給你～'
        ])
      });
    } else if (act === 'sad') {
      addAffection(1);
      playCue('sleep');
      spawnFx(['🥺', '♥'], 50, 34, 2);
      playClip('sad', {
        speech: '耳朵垂下來了⋯⋯你快來摸摸我抱一下，我就馬上好起來喔！'
      });
    }
  }

  // Return seamlessly to idle_loop when a one-shot action video finishes (ends on exact idle frame!)
  ['pet', 'happy', 'eat', 'sad'].forEach((k) => {
    vidMap[k].addEventListener('ended', () => {
      if (state.current === k) {
        playClip('idle');
      }
    });
  });

  // Subtle ambient golden dust motes in the sunbeam (ultra-lightweight 2D canvas)
  const dust = Array.from({ length: 18 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.9,
    r: 1.2 + Math.random() * 2.0,
    vx: -0.007 - Math.random() * 0.01,
    vy: 0.004 + Math.random() * 0.008,
    a: 0.16 + Math.random() * 0.34,
    ph: Math.random() * Math.PI * 2
  }));

  function resizeAtmo() {
    const r = el.stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.atmoCanvas.width = Math.max(1, Math.round(r.width * dpr));
    el.atmoCanvas.height = Math.max(1, Math.round(r.height * dpr));
  }

  let lastT = performance.now();
  function drawDust(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    const ctx = el.atmoCanvas.getContext('2d');
    const w = el.atmoCanvas.width;
    const h = el.atmoCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const sleeping = state.current === 'sleep';
    for (const d of dust) {
      d.x += d.vx * dt;
      d.y += (d.vy + Math.sin(now * 0.001 + d.ph) * 0.004) * dt;
      if (d.x < -0.02) d.x = 1.02;
      if (d.y > 0.95) d.y = 0.02;
      const alpha = d.a * (0.65 + 0.35 * Math.sin(now * 0.0014 + d.ph)) * (sleeping ? 0.45 : 1.0);
      ctx.fillStyle = sleeping ? `rgba(255, 224, 155, ${alpha})` : `rgba(255, 248, 225, ${alpha})`;
      ctx.beginPath();
      ctx.arc(d.x * w, d.y * h, d.r * (w / 420), 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(drawDust);
  }

  // Direct tap / stroke petting on the video stage
  let ptrDown = false;
  let strokeTriggered = false;
  let startX = 0, startY = 0;

  el.stage.addEventListener('pointerdown', (e) => {
    ptrDown = true;
    strokeTriggered = false;
    startX = e.clientX;
    startY = e.clientY;
  });

  el.stage.addEventListener('pointermove', (e) => {
    if (!ptrDown || strokeTriggered) return;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 18) {
      strokeTriggered = true;
      const rect = el.stage.getBoundingClientRect();
      const xp = ((e.clientX - rect.left) / rect.width) * 100;
      const yp = ((e.clientY - rect.top) / rect.height) * 100;
      if (state.current === 'sleep') triggerAction('sleep');
      else triggerAction('pet', xp, yp);
    }
  });

  el.stage.addEventListener('pointerup', (e) => {
    if (!ptrDown) return;
    ptrDown = false;
    if (!strokeTriggered) {
      const rect = el.stage.getBoundingClientRect();
      const xp = ((e.clientX - rect.left) / rect.width) * 100;
      const yp = ((e.clientY - rect.top) / rect.height) * 100;
      if (state.current === 'sleep') triggerAction('sleep');
      else triggerAction('pet', xp, yp);
    }
  });

  el.stage.addEventListener('pointercancel', () => { ptrDown = false; });

  // Chat
  function addChat(who, text) {
    state.chat.push({ who, text });
    if (state.chat.length > 20) state.chat.shift();
    el.chatLog.innerHTML = '';
    for (const m of state.chat) {
      const div = document.createElement('div');
      div.className = `c-msg c-msg-${m.who}`;
      div.textContent = m.text;
      el.chatLog.appendChild(div);
    }
    el.chatLog.scrollTop = el.chatLog.scrollHeight;
  }

  function handleChat(raw) {
    const text = raw.trim();
    if (!text) return;
    addChat('user', text);

    if (/肉乾|零食|吃|餓|餅乾|罐頭|飯|雞肉/.test(text)) {
      triggerAction('eat');
      addChat('mocha', '汪！聽到雞肉乾馬上舔鼻子咬咬咬～超幸福！');
    } else if (/晚安|睡|睏|累|休息/.test(text)) {
      if (state.current !== 'sleep') triggerAction('sleep');
      addChat('mocha', '辛苦你了～我先捲在墊子上陪你休息喔，晚安 ZzZ');
    } else if (/對不起|抱歉|晚回|加班|委屈|難過/.test(text)) {
      triggerAction('sad');
      addChat('mocha', '嗚⋯⋯雖然有點想你，但摸摸我我就馬上開飛機耳原諒你喔！');
    } else if (/乖|摸|抱|愛你|想你|撒嬌|可愛|摩卡/.test(text)) {
      triggerAction('pet');
      addChat('mocha', '飛機耳開起來～摩卡也最最最愛你了！');
    } else {
      triggerAction('happy');
      addChat('mocha', pick([
        '汪嘿嘿！只要聽到你的聲音我就忍不住開心笑了！',
        '耳朵轉向你～你今天過得好嗎？我一直在這裡陪你喔！'
      ]));
    }
  }

  function init() {
    loadSaved();
    resizeAtmo();
    window.addEventListener('resize', resizeAtmo);

    el.actBtns.forEach((b) => {
      b.addEventListener('click', () => triggerAction(b.dataset.act));
    });

    el.soundBtn.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      el.soundBtn.textContent = state.soundOn ? '🔊' : '🔇';
      if (state.soundOn) playCue('pet');
    });

    el.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleChat(el.chatInput.value);
      el.chatInput.value = '';
    });

    el.quickChips.forEach((c) => {
      c.addEventListener('click', () => handleChat(c.dataset.msg));
    });

    addChat('mocha', '汪！現在用的是光流合成的 24FPS 流暢動態影片，不破圖又超省資源，你可以直接點我摸頭或按上方按鈕試試看！');
    vidMap.idle.play().catch(() => {});
    requestAnimationFrame(drawDust);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
