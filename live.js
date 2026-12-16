(() => {
  'use strict';

  const STORAGE_KEY = 'mocha_live_state_v1';

  const FRAMES = {
    idle:    { badge: '🐕 專心看著你', breathRate: 2.8, breathAmp: 0.0085 },
    blink:   { badge: '🐕 專心看著你', breathRate: 2.8, breathAmp: 0.0085 },
    happy:   { badge: '😊 超開心笑',   breathRate: 1.55, breathAmp: 0.012 },
    pet:     { badge: '🥰 舒服飛機耳', breathRate: 2.4, breathAmp: 0.0095 },
    snack:   { badge: '😋 舔鼻等肉乾', breathRate: 1.9, breathAmp: 0.010 },
    eat:     { badge: '🍖 啊姆咬肉乾', breathRate: 1.4, breathAmp: 0.011 },
    excited: { badge: '🐾 舉手握手！', breathRate: 1.45, breathAmp: 0.012 },
    play:    { badge: '🎾 預備接球！', breathRate: 1.35, breathAmp: 0.013 },
    tilt:    { badge: '🤨 歪頭認真聽', breathRate: 2.6, breathAmp: 0.0085 },
    sad:     { badge: '🥹 垂耳求抱抱', breathRate: 3.1, breathAmp: 0.0075 },
    sleepy:  { badge: '💤 捲成柴犬糰', breathRate: 4.4, breathAmp: 0.011 }
  };

  const EXPR_SPEECH = {
    idle: '摩卡坐得直挺挺的，專心看著你喔！',
    tilt: '嗯？歪頭認真聽你說話中⋯⋯汪！',
    happy: '嘿嘿！看到你我就忍不住裂嘴笑出來了～',
    pet: '飛機耳開起來～摸摸頭跟下巴最舒服了！',
    snack: '舔舔鼻子～我聞到肉乾的香味了對不對！？',
    eat: '啊姆啊姆！這塊雞肉乾超級好吃！',
    excited: '汪！快點握我的小手手！',
    play: '紅球準備好了！快丟出去讓我去追～',
    sad: '耳朵垂下來了⋯⋯你快來摸摸我嘛⋯⋯',
    sleepy: '呼⋯⋯捲在墊子上好溫暖，先瞇一下下喔⋯⋯ZzZ'
  };

  const state = {
    frame: 'idle',
    holdExpr: null,
    soundOn: false,
    affection: 15,
    isPetting: false,
    petSway: 0,
    tiltX: 0,
    tiltY: 0,
    bounceBoost: 0,
    chewPhase: 0,
    isChewing: false,
    audioCtx: null,
    seqTimers: [],
    blinkTimer: null,
    ambientTimer: null,
    zzzTimer: null,
    chat: []
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    stage: $('live-stage'),
    rig: $('mocha-rig'),
    frames: document.querySelectorAll('.frame-layer'),
    propLayer: $('prop-layer'),
    fxLayer: $('fx-layer'),
    stateBadge: $('state-badge'),
    petHintBadge: $('pet-hint-badge'),
    pawHotspot: $('paw-hotspot'),
    speech: $('live-speech'),
    statusText: $('live-status-text'),
    affection: $('live-affection'),
    soundBtn: $('btn-sound'),
    actionBtns: document.querySelectorAll('.live-action-btn'),
    exprPills: document.querySelectorAll('.expr-pill'),
    autoBtn: $('btn-auto-mode'),
    chatLog: $('live-chat-log'),
    chatForm: $('live-chat-form'),
    chatInput: $('live-chat-input'),
    quickChips: document.querySelectorAll('.q-chip')
  };

  const frameEls = Object.fromEntries(Array.from(el.frames).map((img) => [img.dataset.frame, img]));

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (typeof d.affection === 'number') state.affection = d.affection;
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ affection: state.affection }));
    } catch (_) {}
  }

  function addAffection(delta = 1) {
    state.affection += delta;
    el.affection.textContent = String(state.affection);
    saveState();
  }

  // Gentle synthesized Web Audio cues (no external audio assets needed)
  function playTone(type) {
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
      const beep = (freq, start, dur, vol = 0.08, wave = 'sine') => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(vol, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      };

      if (type === 'pet') {
        beep(523.25, 0, 0.14, 0.06);
        beep(659.25, 0.09, 0.18, 0.06);
      } else if (type === 'crunch') {
        beep(310, 0, 0.07, 0.07, 'triangle');
        beep(440, 0.12, 0.07, 0.06, 'triangle');
        beep(360, 0.24, 0.08, 0.06, 'triangle');
      } else if (type === 'happy') {
        beep(587.33, 0, 0.11, 0.07);
        beep(783.99, 0.08, 0.16, 0.07);
      } else if (type === 'sleep') {
        beep(392.0, 0, 0.25, 0.05);
        beep(329.63, 0.18, 0.35, 0.045);
      } else if (type === 'boop') {
        beep(660, 0, 0.09, 0.06);
      }
    } catch (_) {}
  }

  function clearSequences() {
    state.seqTimers.forEach((id) => clearTimeout(id));
    state.seqTimers = [];
    state.isChewing = false;
    el.pawHotspot.classList.add('is-hidden');
  }

  function schedule(fn, ms) {
    const id = setTimeout(fn, ms);
    state.seqTimers.push(id);
    return id;
  }

  function setFrame(name, options = {}) {
    if (!frameEls[name]) return;
    state.frame = name;

    Object.entries(frameEls).forEach(([k, img]) => {
      img.classList.toggle('is-visible', k === name);
    });

    const info = FRAMES[name];
    if (name !== 'blink') {
      el.stateBadge.textContent = info.badge;
      el.exprPills.forEach((p) => p.classList.toggle('is-active', p.dataset.expr === name));
    }

    const sleeping = name === 'sleepy';
    el.stage.classList.toggle('is-sleeping', sleeping);
    if (sleeping) {
      startZzzLoop();
    } else {
      stopZzzLoop();
    }

    if (options.speech) {
      el.speech.textContent = options.speech;
    }
    if (options.status) {
      el.statusText.textContent = options.status;
    }
    if (options.bounce) {
      state.bounceBoost = 1;
    }
  }

  function spawnFx(emojis, xPct, yPct, count = 4) {
    for (let i = 0; i < count; i++) {
      const span = document.createElement('span');
      span.className = 'fx-particle';
      span.textContent = pick(emojis);
      const x = (typeof xPct === 'number' ? xPct : 50) + (Math.random() - 0.5) * 26;
      const y = (typeof yPct === 'number' ? yPct : 42) + (Math.random() - 0.5) * 14;
      span.style.left = `${Math.max(12, Math.min(88, x))}%`;
      span.style.top = `${Math.max(15, Math.min(78, y))}%`;
      span.style.animationDelay = `${i * 75}ms`;
      el.fxLayer.appendChild(span);
      setTimeout(() => span.remove(), 1200);
    }
  }

  function startZzzLoop() {
    if (state.zzzTimer) return;
    const emit = () => {
      if (state.frame !== 'sleepy') return;
      const s = document.createElement('span');
      s.className = 'zzz-particle';
      s.textContent = pick(['Z', 'Zz', 'ZzZ']);
      s.style.left = `${34 + Math.random() * 14}%`;
      s.style.top = `${58 + Math.random() * 6}%`;
      s.style.fontSize = `${1 + Math.random() * 0.45}rem`;
      el.fxLayer.appendChild(s);
      setTimeout(() => s.remove(), 2700);
    };
    emit();
    state.zzzTimer = setInterval(emit, 1500);
  }

  function stopZzzLoop() {
    clearInterval(state.zzzTimer);
    state.zzzTimer = null;
  }

  // Natural automatic eye blinking while in idle
  function scheduleBlink() {
    clearTimeout(state.blinkTimer);
    const delay = 2600 + Math.random() * 2800;
    state.blinkTimer = setTimeout(() => {
      if (state.frame === 'idle' && !state.isPetting && !state.holdExpr) {
        frameEls.blink.classList.add('is-visible');
        setTimeout(() => {
          frameEls.blink.classList.remove('is-visible');
          // Occasional cute double-blink
          if (Math.random() < 0.22 && state.frame === 'idle') {
            setTimeout(() => {
              if (state.frame === 'idle') {
                frameEls.blink.classList.add('is-visible');
                setTimeout(() => frameEls.blink.classList.remove('is-visible'), 120);
              }
            }, 170);
          }
        }, 135);
      }
      scheduleBlink();
    }, delay);
  }

  // Occasional spontaneous curious head-tilt so Mocha feels genuinely alive
  function scheduleAmbientLife() {
    clearTimeout(state.ambientTimer);
    const delay = 7500 + Math.random() * 6500;
    state.ambientTimer = setTimeout(() => {
      if (state.frame === 'idle' && !state.isPetting && !state.holdExpr) {
        setFrame('tilt', { status: '好奇地歪歪頭看著你' });
        schedule(() => {
          if (state.frame === 'tilt' && !state.holdExpr && !state.isPetting) {
            setFrame('idle', { status: '自然呼吸中 · 輕撫摩卡的頭試試看' });
          }
        }, 2200);
      }
      scheduleAmbientLife();
    }, delay);
  }

  // 60 FPS continuous living breathing, chewing, swaying & parallax loop
  let startTime = performance.now();
  function animationLoop(now) {
    const t = (now - startTime) / 1000;
    const cfg = FRAMES[state.frame] || FRAMES.idle;

    // Breathing oscillation anchored at bottom mat
    const breath = Math.sin((t * Math.PI * 2) / cfg.breathRate);
    const scaleY = 1 + breath * cfg.breathAmp;
    const scaleX = 1 - breath * (cfg.breathAmp * 0.25);

    // Decay bounce boost smoothly
    state.bounceBoost *= 0.88;
    const bounceY = -Math.sin(state.bounceBoost * Math.PI) * 9;

    // Gentle rhythmic chewing bob while munching jerky
    let chewScaleY = 0;
    let chewRot = 0;
    if (state.isChewing) {
      chewScaleY = Math.sin(t * 17) * 0.008;
      chewRot = Math.sin(t * 8.5) * 1.1;
    }

    // Smooth pet sway decay
    state.petSway *= 0.9;
    const petRot = state.petSway * 2.4;

    // Playful happy wiggle when playing ball or excited
    let playfulRot = 0;
    if (state.frame === 'play') {
      playfulRot = Math.sin(t * 7.5) * 1.4;
    } else if (state.frame === 'pet') {
      playfulRot = Math.sin(t * 3.4) * 1.2 + petRot;
    }

    // Subtle parallax translation
    const tx = state.tiltX * 5;
    const ty = state.tiltY * 3 + bounceY;

    el.rig.style.transform =
      `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) ` +
      `scale(${scaleX.toFixed(4)}, ${(scaleY + chewScaleY).toFixed(4)}) ` +
      `rotate(${(chewRot + playfulRot + state.tiltX * 0.7).toFixed(2)}deg)`;

    requestAnimationFrame(animationLoop);
  }

  // Choreographed Multi-Step Actions
  function runAction(action) {
    clearSequences();
    state.holdExpr = null;
    el.actionBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.action === action));

    if (action === 'pet') {
      addAffection(1);
      playTone('pet');
      const line = pick([
        '呼嚕呼嚕～飛機耳開起來！你摸頭的力道剛剛好～',
        '眼睛瞇起來了！再多幫摩卡抓兩下下巴嘛～',
        '被你摸摸頭最幸福了，摩卡整個融化了～'
      ]);
      setFrame('pet', { speech: line, status: '正享受你的摸摸頭', bounce: true });
      spawnFx(['♥', '✨', '🐾'], 50, 32, 5);
      schedule(() => {
        setFrame('happy', { status: '摸完超開心！' });
        spawnFx(['♥'], 50, 34, 2);
      }, 2800);
      schedule(() => {
        if (!state.holdExpr && !state.isPetting) {
          el.actionBtns.forEach((b) => b.classList.remove('is-active'));
          setFrame('idle', { status: '自然呼吸中 · 輕撫摩卡的頭試試看' });
        }
      }, 4800);
    } else if (action === 'snack') {
      addAffection(2);
      playTone('boop');
      // Step 1: Toss jerky treat while Mocha licks his black nose
      setFrame('snack', {
        speech: '喔喔喔！是雞肉乾嗎！？舔舔鼻子接住它！',
        status: '雙眼鎖定飛過來的肉乾！',
        bounce: true
      });
      const treat = document.createElement('span');
      treat.className = 'flying-treat';
      treat.textContent = '🍖';
      el.propLayer.appendChild(treat);
      setTimeout(() => treat.remove(), 760);

      // Step 2: Catch & chew jerky right in mouth
      schedule(() => {
        state.isChewing = true;
        playTone('crunch');
        setFrame('eat', {
          speech: '啊姆啊姆！好好吃的烤雞肉乾～咬咬咬！',
          status: '津津有味地咬著肉乾',
          bounce: true
        });
        spawnFx(['✨', '🦴'], 50, 42, 4);
      }, 680);

      // Step 3: Radiant happy smile after finishing
      schedule(() => {
        state.isChewing = false;
        playTone('happy');
        setFrame('happy', {
          speech: '吃光光了！謝謝最棒的主人，摩卡超滿足！',
          status: '吃飽超滿足！',
          bounce: true
        });
        spawnFx(['♥', '✨'], 50, 34, 5);
      }, 2850);

      schedule(() => {
        if (!state.holdExpr && !state.isPetting) {
          el.actionBtns.forEach((b) => b.classList.remove('is-active'));
          setFrame('idle', { status: '自然呼吸中 · 輕撫摩卡的頭試試看' });
        }
      }, 5200);
    } else if (action === 'paw') {
      addAffection(1);
      playTone('happy');
      setFrame('excited', {
        speech: '汪！我把手手舉高高了，快點來跟我握手！',
        status: '正舉起白手套等你握手',
        bounce: true
      });
      el.pawHotspot.classList.remove('is-hidden');
      spawnFx(['🐾', '✨'], 26, 48, 4);

      schedule(() => {
        el.pawHotspot.classList.add('is-hidden');
        if (!state.holdExpr && !state.isPetting && state.frame === 'excited') {
          el.actionBtns.forEach((b) => b.classList.remove('is-active'));
          setFrame('idle', { status: '自然呼吸中 · 輕撫摩卡的頭試試看' });
        }
      }, 6500);
    } else if (action === 'play') {
      addAffection(2);
      playTone('boop');
      setFrame('tilt', { speech: '咦！？是紅球嗎！？丟過來丟過來！', status: '眼睛緊盯著紅球' });
      const ball = document.createElement('span');
      ball.className = 'flying-ball';
      ball.textContent = '🔴';
      el.propLayer.appendChild(ball);
      setTimeout(() => ball.remove(), 920);

      schedule(() => {
        playTone('happy');
        setFrame('play', {
          speech: '接到了！快再跟我玩一次你丟我撿～汪汪！',
          status: '開心壓低前腳準備撲球！',
          bounce: true
        });
        spawnFx(['⚡', '🐾', '✨'], 50, 44, 5);
      }, 780);

      schedule(() => {
        setFrame('happy', {
          speech: '呼哈呼哈～玩球最開心了！尾巴搖不停！',
          status: '玩完球笑得超燦爛'
        });
      }, 3600);

      schedule(() => {
        if (!state.holdExpr && !state.isPetting) {
          el.actionBtns.forEach((b) => b.classList.remove('is-active'));
          setFrame('idle', { status: '自然呼吸中 · 輕撫摩卡的頭試試看' });
        }
      }, 5800);
    } else if (action === 'sleep') {
      if (state.frame === 'sleepy') {
        // Wake up gently
        playTone('pet');
        el.actionBtns.forEach((b) => b.classList.remove('is-active'));
        setFrame('tilt', {
          speech: '唔⋯⋯睡飽醒來囉！剛才夢到跟你一起去散步呢～',
          status: '剛伸完懶腰醒來'
        });
        schedule(() => setFrame('idle', { status: '自然呼吸中 · 輕撫摩卡的頭試試看' }), 2200);
        return;
      }
      addAffection(1);
      playTone('sleep');
      setFrame('sleepy', {
        speech: '呼⋯⋯燈光暗下來好舒服，摩卡捲在墊子上陪你睡覺囉⋯⋯ZzZ',
        status: '安穩熟睡中（輕點畫面可叫醒）'
      });
    }
  }

  // Interactive Continuous Touch / Mouse Petting directly on Mocha
  let pointerDown = false;
  let pointerMovedDist = 0;
  let lastX = 0;
  let lastY = 0;
  let lastParticleTime = 0;
  let petReleaseTimer = null;

  function onPointerDown(e) {
    if (e.target.closest('button')) return;
    pointerDown = true;
    pointerMovedDist = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    clearTimeout(petReleaseTimer);

    // If sleeping, gently wake up on tap
    if (state.frame === 'sleepy') {
      runAction('sleep');
      pointerDown = false;
      return;
    }

    el.stage.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    const rect = el.stage.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    state.tiltX = Math.max(-1, Math.min(1, nx));
    state.tiltY = Math.max(-1, Math.min(1, ny));

    if (!pointerDown) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    pointerMovedDist += Math.hypot(dx, dy);
    lastX = e.clientX;
    lastY = e.clientY;

    if (pointerMovedDist > 14) {
      if (!state.isPetting) {
        clearSequences();
        state.isPetting = true;
        state.holdExpr = null;
        el.stage.classList.add('is-petting');
        playTone('pet');
        setFrame('pet', {
          speech: pick([
            '舒服到耳朵都變成飛機耳了～繼續摸不要停喔！',
            '呼嚕呼嚕～你的手好溫暖，摩卡最愛貼貼了！',
            '眼睛瞇成一條線～最喜歡你這樣輕輕撫摸我！'
          ]),
          status: '正開心地享受你的撫摸⋯⋯'
        });
      }
      state.petSway = Math.max(-1, Math.min(1, dx * 0.08));

      const now = performance.now();
      if (now - lastParticleTime > 220) {
        lastParticleTime = now;
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        spawnFx(['♥', '✨', '🐾'], xPct, yPct, 1);
      }
    }
  }

  function onPointerUp(e) {
    if (!pointerDown) return;
    pointerDown = false;
    el.stage.classList.remove('is-petting');

    const rect = el.stage.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    if (state.isPetting) {
      state.isPetting = false;
      addAffection(2);
      spawnFx(['♥', '✨'], xPct, yPct, 3);
      petReleaseTimer = setTimeout(() => {
        setFrame('happy', { speech: '嘿嘿！謝謝你摸摸摩卡，覺得好幸福喔！', status: '心情超好！' });
        schedule(() => {
          if (!state.holdExpr && !state.isPetting) {
            setFrame('idle', { status: '自然呼吸中 · 輕撫摩卡的頭試試看' });
          }
        }, 2200);
      }, 450);
    } else if (pointerMovedDist <= 14) {
      // Quick tap / boop!
      addAffection(1);
      playTone('boop');
      spawnFx(['♥', '🐾'], xPct, yPct, 3);
      clearSequences();
      state.holdExpr = null;
      const reaction = pick(['happy', 'tilt', 'pet']);
      setFrame(reaction, {
        speech: pick([
          '汪！你點到我的鼻頭啦～嘿嘿！',
          '歪頭～你叫摩卡嗎？我在這裡喔！',
          '嘿嘿！最喜歡跟你玩互動了！'
        ]),
        bounce: true
      });
      schedule(() => {
        if (!state.holdExpr && !state.isPetting) {
          setFrame('idle', { status: '自然呼吸中 · 輕撫摩卡的頭試試看' });
        }
      }, 2400);
    }
  }

  function onPointerLeave() {
    state.tiltX = 0;
    state.tiltY = 0;
  }

  // Chat with Mocha Live
  function addChat(who, text) {
    state.chat.push({ who, text });
    if (state.chat.length > 20) state.chat.shift();
    el.chatLog.innerHTML = '';
    for (const m of state.chat) {
      const d = document.createElement('div');
      d.className = `c-msg c-msg-${m.who}`;
      d.textContent = m.text;
      el.chatLog.appendChild(d);
    }
    el.chatLog.scrollTop = el.chatLog.scrollHeight;
  }

  function handleChat(raw) {
    const text = raw.trim();
    if (!text) return;
    addChat('user', text);
    clearSequences();
    state.holdExpr = null;

    // Brief listening head-tilt before responding
    setFrame('tilt', { status: '歪頭認真聽你說話⋯⋯' });

    schedule(() => {
      if (/肉乾|零食|吃|餓|餅乾|罐頭|飯|點心/.test(text)) {
        runAction('snack');
        addChat('mocha', '汪！聽到肉乾我馬上舔鼻子坐好，啊姆啊姆超好吃！');
      } else if (/握手|手手|擊掌|棒/.test(text)) {
        runAction('paw');
        addChat('mocha', '白手套舉高高囉！快點點我的手手跟我握手～');
      } else if (/球|玩|散步|公園|出門|跑/.test(text)) {
        runAction('play');
        addChat('mocha', '耶！！紅球準備好囉！我們快一起玩你丟我撿～');
      } else if (/晚安|睡|睏|累|休息/.test(text)) {
        if (state.frame !== 'sleepy') runAction('sleep');
        addChat('mocha', '辛苦了～我先捲在墊子上陪你休息喔，晚安 ZzZ');
      } else if (/對不起|抱歉|晚回|加班|委屈|難過/.test(text)) {
        addAffection(1);
        playTone('sleep');
        const reply = '嗚⋯⋯耳朵稍微垂下來了啦⋯⋯不過你現在摸摸我我就馬上原諒你喔！';
        setFrame('sad', { speech: reply, status: '垂耳等你的安慰抱抱' });
        addChat('mocha', reply);
      } else if (/乖|愛你|想你|摸|抱|可愛|撒嬌|摩卡/.test(text)) {
        runAction('pet');
        addChat('mocha', '飛機耳開滿！摩卡也最最最愛你了～');
      } else {
        addAffection(1);
        playTone('happy');
        const reply = pick([
          '汪嘿嘿！我都有歪頭認真聽你說喔，只要你在身邊我就好開心！',
          '耳朵轉向你！你今天發生什麼事都可以跟我分享喔～',
          '尾巴搖搖搖～摩卡永遠在這裡陪你！'
        ]);
        setFrame('happy', { speech: reply, status: '聽你說話笑得好開心', bounce: true });
        spawnFx(['♥', '🐾'], 50, 35, 3);
        addChat('mocha', reply);
        schedule(() => {
          if (!state.holdExpr && !state.isPetting) setFrame('idle');
        }, 3200);
      }
    }, 340);
  }

  function bindEvents() {
    el.stage.addEventListener('pointerdown', onPointerDown);
    el.stage.addEventListener('pointermove', onPointerMove);
    el.stage.addEventListener('pointerup', onPointerUp);
    el.stage.addEventListener('pointercancel', onPointerUp);
    el.stage.addEventListener('pointerleave', onPointerLeave);

    el.pawHotspot.addEventListener('click', (e) => {
      e.stopPropagation();
      el.pawHotspot.classList.add('is-hidden');
      addAffection(3);
      playTone('happy');
      spawnFx(['♥', '🐾', '✨'], 32, 46, 6);
      setFrame('happy', {
        speech: '握手成功！！摩卡最乖了，獲得滿滿的稱讚～',
        status: '握手成功超開心！',
        bounce: true
      });
      schedule(() => {
        if (!state.holdExpr && !state.isPetting) {
          el.actionBtns.forEach((b) => b.classList.remove('is-active'));
          setFrame('idle', { status: '自然呼吸中 · 輕撫摩卡的頭試試看' });
        }
      }, 2600);
    });

    el.actionBtns.forEach((btn) => {
      btn.addEventListener('click', () => runAction(btn.dataset.action));
    });

    el.exprPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const expr = pill.dataset.expr;
        clearSequences();
        el.actionBtns.forEach((b) => b.classList.remove('is-active'));
        state.holdExpr = expr === 'idle' ? null : expr;
        state.isChewing = expr === 'eat';
        setFrame(expr, {
          speech: EXPR_SPEECH[expr],
          status: expr === 'idle' ? '自然呼吸中 · 輕撫摩卡的頭試試看' : '表情定格中（點互動鈕或自然互動可解除）',
          bounce: true
        });
      });
    });

    el.autoBtn.addEventListener('click', () => {
      clearSequences();
      state.holdExpr = null;
      el.actionBtns.forEach((b) => b.classList.remove('is-active'));
      setFrame('idle', {
        speech: '回到自然互動模式囉！摩卡會自己呼吸、眨眼、偶爾歪頭看你～',
        status: '自然呼吸中 · 輕撫摩卡的頭試試看'
      });
    });

    el.soundBtn.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      el.soundBtn.textContent = state.soundOn ? '🔊' : '🔇';
      if (state.soundOn) playTone('pet');
    });

    el.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleChat(el.chatInput.value);
      el.chatInput.value = '';
    });

    el.quickChips.forEach((chip) => {
      chip.addEventListener('click', () => handleChat(chip.dataset.msg));
    });
  }

  function init() {
    loadSaved();
    el.affection.textContent = String(state.affection);
    addChat('mocha', '汪！我是擬真動態版的摩卡～你可以直接用手指滑動摸我的頭，或按上方的按鈕餵我肉乾、握手、丟球玩喔！');
    bindEvents();
    scheduleBlink();
    scheduleAmbientLife();
    requestAnimationFrame(animationLoop);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
