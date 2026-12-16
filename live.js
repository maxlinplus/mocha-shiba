(() => {
  'use strict';

  const STORAGE_KEY = 'mocha_real_live_v4';
  const MANIFEST_URL = 'assets/live_manifest.json?v=4';

  const MOOD_META = {
    all:     { badge: '✨ 真實摩卡全集', hint: '輕撫畫面可摸頭' },
    default: { badge: '🏠 日常陪伴中',   hint: '輕撫畫面可摸頭' },
    clingy:  { badge: '🥰 舒服撒嬌摸摸', hint: '繼續輕撫摩卡' },
    snack:   { badge: '🍖 開心吃零食',   hint: '再點餵一塊肉乾' },
    excited: { badge: '🎾 活力玩耍散步', hint: '摩卡超有活力！' },
    happy:   { badge: '😊 柴柴燦爛笑容', hint: '摩卡超開心！' },
    sleepy:  { badge: '🌙 安心打盹睡覺', hint: '輕點叫醒摩卡' },
    sad:     { badge: '🥹 垂耳求安慰',   hint: '快點摸頭秀秀牠' }
  };

  const SPEECHES = {
    clingy: [
      '呼嚕呼嚕～摸下巴跟臉頰最舒服了，最喜歡被你摸摸頭！',
      '眼睛瞇起來了～只要你的手一過來，我就忍不住靠上去撒嬌！',
      '被你這樣輕輕抓抓下巴，摩卡覺得全世界最幸福了～'
    ],
    snack: [
      '汪！眼睛瞬間發亮鎖定肉乾～卡滋卡滋好好吃！',
      '啊姆啊姆！為了最愛的零食，摩卡永遠坐得最端正最乖！',
      '舔舔鼻子～謝謝最棒的主人餵我吃這麼香的點心！'
    ],
    excited: [
      '耶！一說到散步玩耍就充滿電力，小跑步衝向你！',
      '在草地跟家裡盡情跑跳最開心了，快來跟我一起玩！',
      '尾巴捲高高～今天的摩卡活力 100%，準備出發探險囉！'
    ],
    happy: [
      '汪嘿嘿！只要看到你，我就忍不住露出招牌柴柴微笑！',
      '呼哈呼哈～有你在身邊陪著，每一天都像灑滿陽光一樣溫暖！',
      '把最燦爛的柴犬笑容送給你，希望能療癒你一整天～'
    ],
    sleepy: [
      '呼⋯⋯燈光暗下來好舒服，摩卡捲在軟軟的小床裡陪你一起休息囉⋯⋯ZzZ',
      '眼皮重重的，慢慢呼吸打個小盹，有你在旁邊睡得最安心⋯⋯',
      '晚安～累了就放輕鬆，我安安靜靜窩在這裡陪你 ZzZ'
    ],
    sad: [
      '耳朵微微垂下來了⋯⋯你快來摸摸我抱一下，我就馬上笑給你看！',
      '有點想你耶⋯⋯再多陪我說說話好不好？'
    ],
    default: [
      '我就乖乖待在這裡陪你，偶爾轉頭看看你在忙什麼喔～',
      '汪～每一段都是真實的摩卡日常，想看什麼表情隨時點上方按鈕！'
    ]
  };

  const state = {
    manifest: null,
    allClips: [],
    channel: 'all',        // 'all' or a specific mood key
    queue: [],
    queueIdx: 0,
    activeSlot: 0,         // 0 => vid-a, 1 => vid-b
    preloadedSrc: '',
    preloadedClip: null,
    isTransitioning: false,
    autoFlow: true,
    forceCover: false,
    soundOn: false,
    affection: 15,
    zzzTimer: null,
    currentClip: null,
    chat: []
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    stage: $('video-stage'),
    ambientCanvas: $('ambient-canvas'),
    vids: [$('vid-a'), $('vid-b')],
    fxLayer: $('fx-layer'),
    stateBadge: $('state-badge'),
    hintBadge: $('hint-badge'),
    clipCaption: $('clip-caption'),
    clipCounter: $('clip-counter'),
    progressFill: $('progress-fill'),
    speech: $('live-speech'),
    affection: $('live-affection'),
    soundBtn: $('btn-sound'),
    soundIcon: $('sound-icon'),
    soundLabel: $('sound-label'),
    prevBtn: $('btn-prev'),
    nextBtn: $('btn-next'),
    autoFlowBtn: $('btn-autoflow'),
    fitBtn: $('btn-fit'),
    actBtns: document.querySelectorAll('.live-action-btn'),
    moodChips: document.querySelectorAll('.mood-chip'),
    totalCountNote: $('total-count-note'),
    chatLog: $('live-chat-log'),
    chatForm: $('live-chat-form'),
    chatInput: $('live-chat-input'),
    quickChips: document.querySelectorAll('.q-chip')
  };

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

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

  function activeVideo() {
    return el.vids[state.activeSlot];
  }

  function standbyVideo() {
    return el.vids[1 - state.activeSlot];
  }

  function applyFitClass(videoEl, clip) {
    const isLandscape = clip && clip.w && clip.h && (clip.w / clip.h > 1.08);
    const useContain = !state.forceCover && isLandscape;
    videoEl.classList.toggle('fit-contain', Boolean(useContain));
  }

  function syncAudioState() {
    const av = activeVideo();
    const sv = standbyVideo();
    sv.muted = true;
    av.muted = !state.soundOn;
    if (state.soundOn) {
      av.volume = 0.92;
    }
    el.soundBtn.classList.toggle('is-on', state.soundOn);
    el.soundIcon.textContent = state.soundOn ? '🔊' : '🔇';
    el.soundLabel.textContent = state.soundOn ? '原音開' : '原音';
  }

  function buildQueue(channel) {
    if (!state.manifest) return [];
    let list;
    if (channel === 'all') {
      // Interleave featured new clips near the front so the first impression is rich & crisp
      const feat = shuffle(state.allClips.filter((c) => c.featured));
      const rest = shuffle(state.allClips.filter((c) => !c.featured));
      list = [...feat.slice(0, 6), ...shuffle([...feat.slice(6), ...rest])];
    } else {
      const pool = state.manifest.moods[channel] || [];
      const feat = shuffle(pool.filter((c) => c.featured));
      const rest = shuffle(pool.filter((c) => !c.featured));
      list = [...feat, ...rest];
    }
    return list;
  }

  function updateChannelUI() {
    el.moodChips.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.mood === state.channel);
    });
    el.actBtns.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.act === state.channel);
    });
  }

  function updateHudForClip(clip) {
    if (!clip) return;
    const moodKey = clip.mood || 'default';
    const meta = MOOD_META[moodKey] || MOOD_META.default;
    el.stateBadge.textContent = meta.badge;
    el.hintBadge.textContent = meta.hint;
    el.clipCaption.textContent = clip.caption || '真實柴犬摩卡日常';
    el.clipCounter.textContent = `${state.queueIdx + 1} / ${state.queue.length}`;
    const sleeping = state.channel === 'sleepy' || moodKey === 'sleepy';
    el.stage.classList.toggle('is-sleeping', sleeping);
    if (sleeping) startZzz();
    else stopZzz();
  }

  // Preload next clip silently into standby <video> so crossfade is instant
  function preloadNextClip() {
    if (!state.queue.length || state.isTransitioning) return;
    const nextIdx = (state.queueIdx + 1) % state.queue.length;
    const nextClip = state.queue[nextIdx];
    if (!nextClip || state.preloadedSrc === nextClip.file) return;

    const sv = standbyVideo();
    sv.pause();
    sv.muted = true;
    sv.loop = false;
    applyFitClass(sv, nextClip);
    sv.src = nextClip.file;
    sv.preload = 'auto';
    sv.load();
    state.preloadedSrc = nextClip.file;
    state.preloadedClip = nextClip;
  }

  // Smooth double-buffered crossfade to target clip
  function crossfadeToClip(clip, queueIdx) {
    if (!clip) return;
    state.isTransitioning = true;
    state.queueIdx = queueIdx;
    state.currentClip = clip;

    const outVid = activeVideo();
    const inVid = standbyVideo();

    inVid.muted = true;
    inVid.loop = !state.autoFlow;
    applyFitClass(inVid, clip);

    const needsLoad = state.preloadedSrc !== clip.file || inVid.readyState < 2;
    if (needsLoad) {
      inVid.src = clip.file;
      inVid.preload = 'auto';
      inVid.load();
    } else {
      try { inVid.currentTime = 0; } catch (_) {}
    }

    let finished = false;
    const commitSwap = () => {
      if (finished) return;
      finished = true;

      inVid.play().catch(() => {
        // Fallback if unmuted autoplay blocked by browser policy
        inVid.muted = true;
        inVid.play().catch(() => {});
      });

      // Swap visual opacity classes
      inVid.classList.add('is-active');
      outVid.classList.remove('is-active');

      // Flip active slot
      state.activeSlot = 1 - state.activeSlot;
      state.preloadedSrc = '';
      state.preloadedClip = null;

      // Apply audio preference to newly active video
      syncAudioState();
      updateHudForClip(clip);
      el.progressFill.style.width = '0%';

      // Pause old video after fade completes & unlock
      setTimeout(() => {
        outVid.pause();
        outVid.muted = true;
        state.isTransitioning = false;
        // Preload following clip early if short clip
        if (state.autoFlow && (clip.duration || 5) <= 4.5) {
          preloadNextClip();
        }
      }, 540);
    };

    if (inVid.readyState >= 2) {
      commitSwap();
    } else {
      const onReady = () => {
        inVid.removeEventListener('canplay', onReady);
        inVid.removeEventListener('loadeddata', onReady);
        commitSwap();
      };
      inVid.addEventListener('canplay', onReady, { once: true });
      inVid.addEventListener('loadeddata', onReady, { once: true });
      // Safety fallback in case browser buffers slowly
      setTimeout(commitSwap, 1600);
    }
  }

  function playFirstClip(clip) {
    state.currentClip = clip;
    const v = activeVideo();
    v.muted = !state.soundOn;
    v.loop = !state.autoFlow;
    applyFitClass(v, clip);
    v.src = clip.file;
    v.classList.add('is-active');
    v.load();
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(() => {});
    });
    updateHudForClip(clip);
    setTimeout(preloadNextClip, 700);
  }

  function switchChannel(channel, options = {}) {
    if (!state.manifest) return;
    state.channel = channel;
    state.queue = buildQueue(channel);
    state.queueIdx = 0;
    updateChannelUI();

    if (options.speech) {
      el.speech.textContent = options.speech;
    } else if (SPEECHES[channel]) {
      el.speech.textContent = pick(SPEECHES[channel]);
    }

    if (state.queue.length) {
      crossfadeToClip(state.queue[0], 0);
    }
  }

  function stepClip(delta) {
    if (!state.queue.length) return;
    const nextIdx = (state.queueIdx + delta + state.queue.length) % state.queue.length;
    crossfadeToClip(state.queue[nextIdx], nextIdx);
  }

  // Visual FX helpers
  function spawnFx(emojis, xPct = 50, yPct = 38, count = 4) {
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'fx-float';
      s.textContent = pick(emojis);
      const x = Math.max(12, Math.min(88, xPct + (Math.random() - 0.5) * 28));
      const y = Math.max(16, Math.min(76, yPct + (Math.random() - 0.5) * 16));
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
      if (!el.stage.classList.contains('is-sleeping')) return;
      const s = document.createElement('span');
      s.className = 'fx-zzz';
      s.textContent = pick(['Z', 'Zz', 'ZzZ']);
      s.style.left = `${62 + Math.random() * 18}%`;
      s.style.top = `${42 + Math.random() * 14}%`;
      s.style.fontSize = `${1 + Math.random() * 0.4}rem`;
      el.fxLayer.appendChild(s);
      setTimeout(() => s.remove(), 2500);
    };
    emit();
    state.zzzTimer = setInterval(emit, 1650);
  }

  function stopZzz() {
    clearInterval(state.zzzTimer);
    state.zzzTimer = null;
  }

  function triggerAction(act, originX, originY) {
    if (act === 'sleepy' && state.channel === 'sleepy' && originX !== undefined) {
      // Waking up from tap on sleeping stage
      addAffection(1);
      spawnFx(['☀️', '♥', '🐾'], originX, originY, 4);
      switchChannel('happy', { speech: '唔⋯⋯睡飽醒來囉！伸個懶腰露出最開心的笑容給你！' });
      return;
    }

    if (act === 'clingy') {
      addAffection(1);
      spawnFx(['♥', '✨', '🐾'], originX ?? 50, originY ?? 36, 5);
      if (state.channel === 'clingy') {
        el.speech.textContent = pick(SPEECHES.clingy);
        stepClip(1);
      } else {
        switchChannel('clingy');
      }
    } else if (act === 'snack') {
      addAffection(2);
      const treat = document.createElement('span');
      treat.className = 'fx-treat';
      treat.textContent = '🍖';
      el.fxLayer.appendChild(treat);
      setTimeout(() => treat.remove(), 700);
      setTimeout(() => spawnFx(['✨', '🦴', '♥'], 50, 42, 4), 520);
      if (state.channel === 'snack') {
        el.speech.textContent = pick(SPEECHES.snack);
        stepClip(1);
      } else {
        switchChannel('snack');
      }
    } else if (act === 'excited') {
      addAffection(1);
      spawnFx(['🎾', '🐾', '✨'], 50, 38, 4);
      if (state.channel === 'excited') {
        el.speech.textContent = pick(SPEECHES.excited);
        stepClip(1);
      } else {
        switchChannel('excited');
      }
    } else if (act === 'happy') {
      addAffection(1);
      spawnFx(['☀️', '♥', '✨'], 50, 36, 4);
      if (state.channel === 'happy') {
        el.speech.textContent = pick(SPEECHES.happy);
        stepClip(1);
      } else {
        switchChannel('happy');
      }
    } else if (act === 'sleepy') {
      addAffection(1);
      if (state.channel === 'sleepy') {
        el.speech.textContent = pick(SPEECHES.sleepy);
        stepClip(1);
      } else {
        switchChannel('sleepy');
      }
    } else if (act === 'sad') {
      addAffection(1);
      spawnFx(['🥹', '♥'], 50, 38, 3);
      switchChannel('sad');
    }
  }

  // Bind seamless timeupdate preloading + crossfade handoff on BOTH video buffers
  el.vids.forEach((vid, idx) => {
    vid.addEventListener('timeupdate', () => {
      if (idx !== state.activeSlot) return;
      const dur = vid.duration;
      if (!dur || !isFinite(dur)) return;
      const pct = Math.min(100, Math.max(0, (vid.currentTime / dur) * 100));
      el.progressFill.style.width = `${pct.toFixed(1)}%`;

      if (!state.autoFlow) return;

      const remaining = dur - vid.currentTime;
      // Preload standby buffer ~2.6s ahead
      if (remaining <= 2.6 && !state.preloadedSrc && !state.isTransitioning) {
        preloadNextClip();
      }
      // Begin smooth 520ms crossfade just before clip ends (when clip is long enough)
      if (dur >= 2.2 && remaining <= 0.48 && !state.isTransitioning && state.queue.length > 1) {
        const nextIdx = (state.queueIdx + 1) % state.queue.length;
        crossfadeToClip(state.queue[nextIdx], nextIdx);
      }
    });

    vid.addEventListener('ended', () => {
      if (idx !== state.activeSlot) return;
      if (!state.autoFlow) {
        vid.currentTime = 0;
        vid.play().catch(() => {});
        return;
      }
      if (!state.isTransitioning && state.queue.length > 1) {
        const nextIdx = (state.queueIdx + 1) % state.queue.length;
        crossfadeToClip(state.queue[nextIdx], nextIdx);
      }
    });
  });

  // Ultra-lightweight live ambient color backdrop (~8fps tiny 24x32 canvas)
  el.ambientCanvas.width = 24;
  el.ambientCanvas.height = 32;
  const ambientCtx = el.ambientCanvas.getContext('2d');
  let lastAmbientDraw = 0;

  function tickAmbient(now) {
    if (now - lastAmbientDraw > 125) {
      lastAmbientDraw = now;
      const av = activeVideo();
      if (av && av.readyState >= 2 && av.videoWidth > 0) {
        try {
          ambientCtx.drawImage(av, 0, 0, 24, 32);
        } catch (_) {}
      }
    }
    requestAnimationFrame(tickAmbient);
  }

  // Direct tap / stroke petting on the stage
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
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 20) {
      strokeTriggered = true;
      const r = el.stage.getBoundingClientRect();
      const xp = ((e.clientX - r.left) / r.width) * 100;
      const yp = ((e.clientY - r.top) / r.height) * 100;
      triggerAction(state.channel === 'sleepy' ? 'sleepy' : 'clingy', xp, yp);
    }
  });

  el.stage.addEventListener('pointerup', (e) => {
    if (!ptrDown) return;
    ptrDown = false;
    if (!strokeTriggered) {
      const r = el.stage.getBoundingClientRect();
      const xp = ((e.clientX - r.left) / r.width) * 100;
      const yp = ((e.clientY - r.top) / r.height) * 100;
      triggerAction(state.channel === 'sleepy' ? 'sleepy' : 'clingy', xp, yp);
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

    if (/肉乾|零食|吃|餓|餅乾|罐頭|飯|雞肉|飼料/.test(text)) {
      triggerAction('snack');
      addChat('mocha', '汪！聽到肉乾馬上眼睛發亮直盯著你看～卡滋卡滋超好吃！');
    } else if (/散步|公園|玩|球|出門|跑|草地/.test(text)) {
      triggerAction('excited');
      addChat('mocha', '耶！要出門散步玩耍了嗎？摩卡已經小跑步衝過來囉！');
    } else if (/晚安|睡|睏|累|休息|打盹/.test(text)) {
      triggerAction('sleepy');
      addChat('mocha', '辛苦你了～我先窩在舒服的小床裡安安靜靜陪你休息喔，晚安 ZzZ');
    } else if (/對不起|抱歉|晚回|加班|委屈|難過|辛苦/.test(text)) {
      triggerAction('sad');
      addChat('mocha', '嗚⋯⋯雖然有點想你，但只要摸摸我我就馬上打起精神陪你喔！');
    } else if (/乖|摸|抱|愛你|想你|撒嬌|下巴|摩卡/.test(text)) {
      triggerAction('clingy');
      addChat('mocha', '舒服到眼睛瞇起來～最喜歡你輕輕抓抓我的下巴和臉頰了！');
    } else {
      triggerAction('happy');
      addChat('mocha', pick([
        '汪嘿嘿！只要聽到你的聲音我就忍不住開心微笑了！',
        '耳朵動了動專心聽你說～摩卡一直都在這裡陪著你喔！'
      ]));
    }
  }

  async function init() {
    loadSaved();

    el.actBtns.forEach((b) => {
      b.addEventListener('click', () => triggerAction(b.dataset.act));
    });

    el.moodChips.forEach((b) => {
      b.addEventListener('click', () => {
        switchChannel(b.dataset.mood);
      });
    });

    el.prevBtn.addEventListener('click', () => stepClip(-1));
    el.nextBtn.addEventListener('click', () => stepClip(1));

    el.autoFlowBtn.addEventListener('click', () => {
      state.autoFlow = !state.autoFlow;
      el.autoFlowBtn.classList.toggle('is-on', state.autoFlow);
      el.autoFlowBtn.setAttribute('aria-pressed', String(state.autoFlow));
      el.autoFlowBtn.textContent = state.autoFlow ? '♾️ 連續播' : '🔁 單支循環';
      activeVideo().loop = !state.autoFlow;
      if (state.autoFlow) preloadNextClip();
    });

    el.fitBtn.addEventListener('click', () => {
      state.forceCover = !state.forceCover;
      el.fitBtn.classList.toggle('is-on', state.forceCover);
      el.fitBtn.setAttribute('aria-pressed', String(state.forceCover));
      el.fitBtn.textContent = state.forceCover ? '⤢ 滿版填滿' : '🖼️ 智慧框';
      applyFitClass(activeVideo(), state.currentClip);
      if (state.preloadedClip) applyFitClass(standbyVideo(), state.preloadedClip);
    });

    el.soundBtn.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      syncAudioState();
      const av = activeVideo();
      if (av.paused) av.play().catch(() => {});
    });

    el.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleChat(el.chatInput.value);
      el.chatInput.value = '';
    });

    el.quickChips.forEach((c) => {
      c.addEventListener('click', () => handleChat(c.dataset.msg));
    });

    addChat('mocha', '汪！這裡改用 100% 真實的摩卡影片囉（共 78 支），完全零 AI 假感，會自動無縫淡入連續播放；點右上角 🔇 原音還能聽到真實的摩卡現場聲音喔！');

    try {
      const res = await fetch(MANIFEST_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.manifest = data;
      state.allClips = Object.values(data.moods || {}).flat();

      // Update dynamic counters
      if (el.totalCountNote) {
        el.totalCountNote.textContent = `共 ${data.total} 支 · 2017–2023 真實珍藏`;
      }
      document.querySelectorAll('.m-cnt').forEach((span) => {
        const k = span.dataset.cnt;
        span.textContent = k === 'all' ? String(data.total) : String((data.moods[k] || []).length);
      });

      // Start with a warm featured petting / happy clip in 'all' channel
      state.queue = buildQueue('all');
      state.queueIdx = 0;
      if (state.queue.length) {
        playFirstClip(state.queue[0]);
      }
    } catch (err) {
      el.clipCaption.textContent = '影片清單載入失敗，請重新整理頁面';
      console.error('Failed to load live_manifest.json:', err);
    }

    requestAnimationFrame(tickAmbient);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
