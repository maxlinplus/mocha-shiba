(() => {
  'use strict';

  const STORAGE_KEY = 'mocha_live_world_v2';

  // Exact anatomical UV landmarks verified on 864x1152 Mocha studio portraits:
  // Left Ear Tip: (0.37, 0.17), Right Ear Tip: (0.64, 0.17)
  // Left Eye: (0.435, 0.305), Right Eye: (0.555, 0.305)
  // Nose: (0.492, 0.368), Mouth/Jaw: (0.492, 0.408)
  // Neck Pivot: (0.495, 0.485), Chest Core: (0.495, 0.615)
  // Grounded Paws: y > 0.78

  const VERT_SRC = `
    attribute vec2 a_uv;
    varying vec2 v_uv;

    uniform float u_breath;       // -1..1 smooth breathing wave
    uniform float u_breathAmp;    // breathing depth
    uniform vec2  u_headLook;     // -1..1 smooth spring look X, Y
    uniform float u_headTilt;     // radians head tilt
    uniform float u_headNod;      // vertical head nod / sleep droop
    uniform float u_earLeft;      // left ear twitch/perk/fold (-1 fold .. +1 perk)
    uniform float u_earRight;     // right ear twitch/perk/fold
    uniform float u_petFold;      // 0..1 continuous airplane ear fold
    uniform float u_jawOpen;      // 0..1 continuous panting/chewing jaw pulse

    vec2 rotateAround(vec2 p, vec2 pivot, float ang) {
      vec2 d = p - pivot;
      // Aspect-correct rotation (3:4 portrait => x*0.75)
      d.x *= 0.75;
      float c = cos(ang);
      float s = sin(ang);
      vec2 r = vec2(d.x * c - d.y * s, d.x * s + d.y * c);
      r.x /= 0.75;
      return pivot + r;
    }

    void main() {
      v_uv = a_uv;
      vec2 p = a_uv;

      // 1. Ground lock: paws (y > 0.79) stay 100% glued to the linen mat
      float groundLock = smoothstep(0.84, 0.66, a_uv.y);

      // 2. Biological ribcage / chest breathing expansion
      vec2 chestC = vec2(0.495, 0.615);
      vec2 dChest = (a_uv - chestC) / vec2(0.24, 0.20);
      float wChest = exp(-dot(dChest, dChest) * 1.4) * groundLock;
      p.x += (a_uv.x - chestC.x) * u_breath * u_breathAmp * 1.45 * wChest;
      p.y -= u_breath * u_breathAmp * 0.62 * wChest;

      // Upper torso subtle follow with head look
      float wTorso = smoothstep(0.80, 0.48, a_uv.y) * 0.28;
      p.x += u_headLook.x * 0.012 * wTorso;
      p.y += u_headLook.y * 0.008 * wTorso;

      // 3. Independent Left & Right Ear Bones (twitching + continuous airplane ears!)
      vec2 lEarBase = vec2(0.405, 0.255);
      vec2 rEarBase = vec2(0.585, 0.255);
      float dLEar = length((a_uv - vec2(0.365, 0.195)) / vec2(0.085, 0.085));
      float dREar = length((a_uv - vec2(0.625, 0.195)) / vec2(0.085, 0.085));
      float wLEar = exp(-dLEar * dLEar * 1.8) * smoothstep(0.295, 0.225, a_uv.y);
      float wREar = exp(-dREar * dREar * 1.8) * smoothstep(0.295, 0.225, a_uv.y);

      float lAng = (-u_petFold * 0.22) + (u_earLeft * 0.14);
      float rAng = ( u_petFold * 0.22) - (u_earRight * 0.14);
      vec2 pLEar = rotateAround(p, lEarBase, lAng);
      vec2 pREar = rotateAround(p, rEarBase, rAng);
      p = mix(p, pLEar, wLEar);
      p = mix(p, pREar, wREar);
      // Slight downward fold for airplane ears
      p.y += (wLEar + wREar) * u_petFold * 0.014;

      // 4. Continuous Jaw & Cheek motion (panting / chewing jerky)
      vec2 dJaw = (a_uv - vec2(0.492, 0.415)) / vec2(0.08, 0.048);
      float wJaw = exp(-dot(dJaw, dJaw) * 1.9);
      p.y += u_jawOpen * 0.014 * wJaw;
      p.x += (a_uv.x - 0.492) * u_jawOpen * 0.05 * wJaw;

      // 5. Continuous Skeletal Head Pivot around Neck Collar (0.495, 0.485)
      vec2 neckPivot = vec2(0.495, 0.485);
      float wHead = smoothstep(0.545, 0.415, a_uv.y);
      // Smooth continuous rotation (curious tilt + tracking lean)
      vec2 pHead = rotateAround(p, neckPivot, u_headTilt);
      // Subtle 2.5D head shift & forward/downward nod
      pHead.x += u_headLook.x * 0.024;
      pHead.y += u_headLook.y * 0.016 + u_headNod * 0.028;
      // Subtle 2.5D perspective foreshortening as head turns left/right
      float persp = 1.0 + (a_uv.x - 0.495) * u_headLook.x * 0.14;
      pHead.x = neckPivot.x + (pHead.x - neckPivot.x) * persp;
      // Subtle breathing lift on head too
      pHead.y -= u_breath * u_breathAmp * 0.35;

      p = mix(p, pHead, wHead);

      // Convert UV [0..1] (top-left origin) to NDC [-1..1]
      vec2 ndc = vec2(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0);
      gl_Position = vec4(ndc, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision mediump float;
    varying vec2 v_uv;

    uniform sampler2D u_idle;
    uniform sampler2D u_blink;
    uniform sampler2D u_happy;
    uniform sampler2D u_pet;
    uniform sampler2D u_snack;
    uniform sampler2D u_eat;
    uniform sampler2D u_sad;
    uniform sampler2D u_masks;

    uniform float u_blinkWipe;  // 0 = eyes open, 1 = eyelids fully closed (smooth top-down wipe!)
    uniform float u_happyMix;   // 0..1 smile + tongue
    uniform float u_petMix;     // 0..1 blissful squint + airplane ears
    uniform float u_snackMix;   // 0..1 nose licking anticipation
    uniform float u_eatMix;     // 0..1 chewing chicken jerky
    uniform float u_sadMix;     // 0..1 soulful puppy eyes
    uniform float u_nightMix;   // 0..1 cozy evening warm lamplight

    void main() {
      vec3 cIdle = texture2D(u_idle, v_uv).rgb;
      vec3 col = cIdle;

      // Face region mask (keeps body/collar razor-sharp while morphing facial expressions smoothly)
      vec2 dFace = (v_uv - vec2(0.495, 0.355)) / vec2(0.22, 0.18);
      float wFace = smoothstep(1.35, 0.55, length(dFace));

      // Mouth / snout region mask for seamless happy/snack/eat blending
      vec2 dSnout = (v_uv - vec2(0.492, 0.392)) / vec2(0.14, 0.095);
      float wSnout = smoothstep(1.3, 0.45, length(dSnout));

      // 1. Sad expression (full head including drooped ears)
      if (u_sadMix > 0.004) {
        vec3 cSad = texture2D(u_sad, v_uv).rgb;
        float wHead = smoothstep(0.50, 0.34, v_uv.y);
        col = mix(col, cSad, u_sadMix * wHead);
      }

      // 2. Happy smile expression (eyes + cheeks + smiling mouth)
      if (u_happyMix > 0.004) {
        vec3 cHappy = texture2D(u_happy, v_uv).rgb;
        col = mix(col, cHappy, u_happyMix * wFace);
      }

      // 3. Snack anticipation (licking black nose!)
      if (u_snackMix > 0.004) {
        vec3 cSnack = texture2D(u_snack, v_uv).rgb;
        col = mix(col, cSnack, u_snackMix * max(wSnout, wFace * 0.65));
      }

      // 4. Eating roasted chicken jerky (jerky in mouth!)
      if (u_eatMix > 0.004) {
        vec3 cEat = texture2D(u_eat, v_uv).rgb;
        col = mix(col, cEat, u_eatMix * wFace);
      }

      // 5. Blissful Petting (airplane ears + squinting smiling eyes!)
      if (u_petMix > 0.004) {
        vec3 cPet = texture2D(u_pet, v_uv).rgb;
        float wUpper = smoothstep(0.50, 0.36, v_uv.y);
        col = mix(col, cPet, u_petMix * wUpper);
      }

      // 6. REAL CONTINUOUS TOP-TO-BOTTOM EYELID WIPE (in eye sockets ONLY!)
      if (u_blinkWipe > 0.004 && u_petMix < 0.85) {
        vec2 dLEye = (v_uv - vec2(0.435, 0.305)) / vec2(0.052, 0.036);
        vec2 dREye = (v_uv - vec2(0.555, 0.305)) / vec2(0.052, 0.036);
        float eyeMask = max(
          smoothstep(1.25, 0.55, length(dLEye)),
          smoothstep(1.25, 0.55, length(dREye))
        );
        // Eyelid glides smoothly downward from y=0.278 to y=0.334
        float lidEdge = mix(0.274, 0.338, u_blinkWipe);
        float lidSlide = smoothstep(lidEdge + 0.012, lidEdge - 0.012, v_uv.y);
        float blinkFactor = eyeMask * lidSlide * (1.0 - u_petMix);
        vec3 cBlink = texture2D(u_blink, v_uv).rgb;
        col = mix(col, cBlink, blinkFactor);
      }

      // 7. Cozy evening warm lamp tint when night mode is active
      if (u_nightMix > 0.004) {
        vec3 warmLamp = col * vec3(0.76, 0.65, 0.54);
        col = mix(col, warmLamp, u_nightMix);
      }

      // Blend clean fur alpha matte (R=idle matte, G=airplane-ear matte)
      vec2 masks = texture2D(u_masks, v_uv).rg;
      float alpha = mix(masks.r, masks.g, u_petMix);

      gl_FragColor = vec4(col, alpha);
    }
  `;

  // Application State
  const state = {
    tool: 'pet',          // 'pet' | 'jerky' | 'ball' | 'sleep'
    affection: 15,
    soundOn: false,
    audioCtx: null,
    ready: false,

    // Continuous spring-damper skeletal parameters (ZERO hard cuts!)
    headLookX: 0, headLookY: 0, headVelX: 0, headVelY: 0,
    targetLookX: 0, targetLookY: 0,
    headTilt: 0, headTiltVel: 0, targetTilt: 0,
    headNod: 0, targetNod: 0,

    // Ears
    earL: 0, earLVel: 0, targetEarL: 0,
    earR: 0, earRVel: 0, targetEarR: 0,

    // Continuous facial blend weights (0..1)
    blinkWipe: 0,
    happyMix: 0, targetHappy: 0.08,
    petMix: 0, targetPet: 0,
    snackMix: 0, targetSnack: 0,
    eatMix: 0, targetEat: 0,
    sadMix: 0, targetSad: 0,
    nightMix: 0, targetNight: 0,

    // Dynamic behaviors
    isSleeping: false,
    isPetting: false,
    isEating: false,
    eatTimer: 0,
    happyBoostTimer: 0,
    sadTimer: 0,
    jawOpen: 0,

    // Tail physics
    tailPhase: 0,
    tailSpeed: 7.0,
    tailAmp: 5.5,

    // Ambient timers
    nextBlinkAt: 2.2,
    blinkState: 'open', // 'open' | 'closing' | 'hold' | 'opening'
    blinkPhaseT: 0,
    doubleBlinkPending: false,
    nextEarTwitchAt: 1.8,
    nextWanderAt: 3.5,
    wanderX: 0, wanderY: 0, wanderTilt: 0,

    // Interactive draggable Chicken Jerky
    jerky: { active: false, dragging: false, x: 0.78, y: 0.68, vx: 0, vy: 0, rot: -0.35 },

    // Interactive Physics Red Ball
    ball: { active: false, dragging: false, x: 0.25, y: 0.78, vx: 0, vy: 0, rot: 0, r: 0.052 },

    // Atmosphere & particles
    dust: [],
    fx: [],
    chat: []
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    stage: $('world-stage'),
    bgAtmo: $('bg-atmo-canvas'),
    tail: $('mocha-tail'),
    glCanvas: $('mocha-gl-canvas'),
    fgFx: $('fg-fx-canvas'),
    loading: $('loading-pill'),
    stateBadge: $('state-badge'),
    toolTip: $('tool-tip-badge'),
    speech: $('live-speech'),
    statusText: $('live-status-text'),
    affection: $('live-affection'),
    soundBtn: $('btn-sound'),
    toolBtns: document.querySelectorAll('.live-action-btn'),
    chatLog: $('live-chat-log'),
    chatForm: $('live-chat-form'),
    chatInput: $('live-chat-input'),
    quickChips: document.querySelectorAll('.q-chip')
  };

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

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

  // Gentle Web Audio sound cues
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
      const tone = (freq, start, dur, vol = 0.06, type = 'sine') => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, now + start);
        g.gain.setValueAtTime(0.001, now + start);
        g.gain.exponentialRampToValueAtTime(vol, now + start + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0008, now + start + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + start); o.stop(now + start + dur + 0.02);
      };
      if (kind === 'pet') { tone(523, 0, 0.14, 0.05); tone(659, 0.08, 0.18, 0.05); }
      else if (kind === 'crunch') { tone(290, 0, 0.06, 0.06, 'triangle'); tone(420, 0.11, 0.06, 0.05, 'triangle'); tone(340, 0.22, 0.07, 0.05, 'triangle'); }
      else if (kind === 'bounce') { tone(240, 0, 0.07, 0.045); }
      else if (kind === 'happy') { tone(587, 0, 0.1, 0.06); tone(784, 0.08, 0.16, 0.06); }
      else if (kind === 'sleep') { tone(392, 0, 0.24, 0.045); tone(330, 0.16, 0.34, 0.04); }
    } catch (_) {}
  }

  function spawnFx(emoji, nx, ny, count = 3) {
    for (let i = 0; i < count; i++) {
      state.fx.push({
        emoji,
        x: clamp(nx + (Math.random() - 0.5) * 0.14, 0.08, 0.92),
        y: clamp(ny + (Math.random() - 0.5) * 0.08, 0.1, 0.85),
        vx: (Math.random() - 0.5) * 0.06,
        vy: -0.14 - Math.random() * 0.08,
        age: 0,
        life: 0.95 + Math.random() * 0.45,
        size: 18 + Math.random() * 10
      });
    }
  }

  // Initialize drifting golden morning dust motes
  for (let i = 0; i < 24; i++) {
    state.dust.push({
      x: Math.random(),
      y: Math.random() * 0.9,
      r: 1.2 + Math.random() * 2.4,
      vx: -0.008 - Math.random() * 0.012,
      vy: 0.004 + Math.random() * 0.009,
      alpha: 0.18 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2
    });
  }

  // ---------- WebGL Setup ----------
  let gl = null;
  let glProg = null;
  let glUniforms = {};
  let indexCount = 0;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function uploadTexture(unit, img) {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    return tex;
  }

  async function initWebGL() {
    gl = el.glCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
    if (!gl) {
      el.loading.textContent = '瀏覽器不支援 WebGL';
      return false;
    }

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    glProg = gl.createProgram();
    gl.attachShader(glProg, vs);
    gl.attachShader(glProg, fs);
    gl.linkProgram(glProg);
    gl.useProgram(glProg);

    // Build subdivided 32x44 mesh for smooth organic fur/head/ear deformation
    const cols = 32, rows = 44;
    const verts = [];
    const indices = [];
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        verts.push(c / cols, r / rows);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i0 = r * (cols + 1) + c;
        const i1 = i0 + 1;
        const i2 = i0 + (cols + 1);
        const i3 = i2 + 1;
        indices.push(i0, i2, i1, i1, i2, i3);
      }
    }
    indexCount = indices.length;

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const aUv = gl.getAttribLocation(glProg, 'a_uv');
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const uNames = [
      'u_idle', 'u_blink', 'u_happy', 'u_pet', 'u_snack', 'u_eat', 'u_sad', 'u_masks',
      'u_breath', 'u_breathAmp', 'u_headLook', 'u_headTilt', 'u_headNod',
      'u_earLeft', 'u_earRight', 'u_petFold', 'u_jawOpen',
      'u_blinkWipe', 'u_happyMix', 'u_petMix', 'u_snackMix', 'u_eatMix', 'u_sadMix', 'u_nightMix'
    ];
    uNames.forEach((n) => { glUniforms[n] = gl.getUniformLocation(glProg, n); });

    // Load 8 pixel-aligned textures (strictly within WebGL1 mobile 8-unit guarantee)
    const texList = [
      ['u_idle', 'assets/live/idle.jpg'],
      ['u_blink', 'assets/live/blink.jpg'],
      ['u_happy', 'assets/live/happy.jpg'],
      ['u_pet', 'assets/live/pet.jpg'],
      ['u_snack', 'assets/live/snack.jpg'],
      ['u_eat', 'assets/live/eat.jpg'],
      ['u_sad', 'assets/live/sad.jpg'],
      ['u_masks', 'assets/live/masks.png']
    ];
    const imgs = await Promise.all(texList.map(([, src]) => loadImage(src)));
    texList.forEach(([uName], idx) => {
      uploadTexture(idx, imgs[idx]);
      gl.uniform1i(glUniforms[uName], idx);
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    state.ready = true;
    el.loading.classList.add('is-done');
    return true;
  }

  // Resize canvases cleanly for Retina/mobile DPI
  function resizeCanvases() {
    const rect = el.stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    [el.bgAtmo, el.glCanvas, el.fgFx].forEach((c) => {
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    });
    if (gl) gl.viewport(0, 0, w, h);
  }

  // ---------- Interactive Tools & Gestures ----------
  function setTool(tool) {
    if (tool === 'sleep') {
      state.isSleeping = !state.isSleeping;
      if (state.isSleeping) {
        state.tool = 'sleep';
        state.jerky.active = false;
        state.ball.active = false;
        state.targetNight = 1;
        playCue('sleep');
        el.stateBadge.textContent = '🌙 夜燈好眠中';
        el.toolTip.textContent = '輕點畫面可開燈叫醒';
        el.speech.textContent = '呼⋯⋯燈光變溫暖了，眼皮慢慢變重，摩卡陪你一起休息囉⋯⋯ZzZ';
        el.statusText.textContent = '夜燈伴睡中 · 緩慢深呼吸';
      } else {
        wakeUp();
      }
      updateToolButtons();
      return;
    }

    if (state.isSleeping) wakeUp(false);
    state.tool = tool;
    state.sadTimer = 0;

    if (tool === 'pet') {
      state.jerky.active = false;
      state.ball.active = false;
      el.toolTip.textContent = '在摩卡頭上來回滑動撫摸';
      el.statusText.textContent = '輕輕滑動摩卡的額頭或臉頰，看他慢慢開飛機耳';
      el.speech.textContent = '汪～直接用手指在我的頭上慢慢滑動摸摸我吧！';
    } else if (tool === 'jerky') {
      state.ball.active = false;
      state.jerky.active = true;
      state.jerky.dragging = false;
      state.jerky.x = 0.78;
      state.jerky.y = 0.66;
      el.toolTip.textContent = '按住肉乾左右晃動，拿到嘴邊餵牠';
      el.statusText.textContent = '拖曳肉乾逗摩卡轉頭，放到嘴邊放開即可餵食！';
      el.speech.textContent = '喔喔！！是烤雞肉乾！！快左右晃給我看，再放到我嘴邊喔！';
      playCue('happy');
    } else if (tool === 'ball') {
      state.jerky.active = false;
      state.ball.active = true;
      state.ball.dragging = false;
      state.ball.x = 0.22;
      state.ball.y = 0.32;
      state.ball.vx = 0.55;
      state.ball.vy = -0.25;
      el.toolTip.textContent = '拖曳紅球隨意丟出彈跳！';
      el.statusText.textContent = '抓起紅球丟出去，看摩卡專心追著球轉頭！';
      el.speech.textContent = '紅球來囉！！再大力一點丟出去讓我盯著追～汪！';
      playCue('bounce');
    }
    updateToolButtons();
  }

  function wakeUp(say = true) {
    state.isSleeping = false;
    state.targetNight = 0;
    if (state.tool === 'sleep') state.tool = 'pet';
    state.happyBoostTimer = 2.0;
    playCue('pet');
    if (say) {
      el.stateBadge.textContent = '☀️ 睡飽醒來囉';
      el.toolTip.textContent = '滑動畫面撫摸摩卡';
      el.speech.textContent = '唔⋯⋯睡飽睜開眼睛了！剛才做了一個有你的好夢～';
      el.statusText.textContent = '陽光灑落的午後 · 直接滑動摸摸摩卡的頭';
    }
    updateToolButtons();
  }

  function updateToolButtons() {
    el.toolBtns.forEach((b) => {
      const t = b.dataset.tool;
      const active = t === 'sleep' ? state.isSleeping : (!state.isSleeping && state.tool === t);
      b.classList.toggle('is-active', active);
    });
  }

  function feedJerkyCatch() {
    state.jerky.active = false;
    state.jerky.dragging = false;
    state.isEating = true;
    state.eatTimer = 2.8;
    state.happyBoostTimer = 5.2;
    addAffection(2);
    playCue('crunch');
    spawnFx('✨', 0.49, 0.39, 4);
    spawnFx('🦴', 0.49, 0.36, 2);
    el.stateBadge.textContent = '🍖 啊姆咬肉乾';
    el.speech.textContent = '啊姆啊姆！好好吃的烤雞肉乾～咬咬咬超香的！';
    // Respawn a fresh jerky after eating if still in jerky tool
    setTimeout(() => {
      if (state.tool === 'jerky' && !state.isSleeping && !state.jerky.active) {
        state.jerky.active = true;
        state.jerky.x = 0.78;
        state.jerky.y = 0.66;
      }
    }, 3100);
  }

  // Pointer interaction on the living room stage
  let activePointer = null;
  let lastPtrX = 0, lastPtrY = 0;
  let ptrMoveSum = 0;
  let lastHeartAt = 0;

  function getNormPos(e) {
    const rect = el.stage.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1)
    };
  }

  el.stage.addEventListener('pointerdown', (e) => {
    const pos = getNormPos(e);
    activePointer = e.pointerId;
    lastPtrX = pos.x;
    lastPtrY = pos.y;
    ptrMoveSum = 0;
    el.stage.setPointerCapture?.(e.pointerId);
    el.stage.classList.add('is-dragging');

    if (state.isSleeping) {
      wakeUp(true);
      activePointer = null;
      el.stage.classList.remove('is-dragging');
      return;
    }

    // Check if grabbing draggable jerky
    if (state.jerky.active && Math.hypot(pos.x - state.jerky.x, pos.y - state.jerky.y) < 0.16) {
      state.jerky.dragging = true;
      return;
    }

    // Check if grabbing physics red ball (or spawning/tossing right from tap)
    if (state.ball.active) {
      state.ball.dragging = true;
      state.ball.x = pos.x;
      state.ball.y = pos.y;
      state.ball.vx = 0;
      state.ball.vy = 0;
      return;
    }

    // If in jerky mode and user tapped anywhere, teleport jerky to finger to drag!
    if (state.tool === 'jerky' && !state.isEating) {
      state.jerky.active = true;
      state.jerky.dragging = true;
      state.jerky.x = pos.x;
      state.jerky.y = pos.y;
      return;
    }
  });

  el.stage.addEventListener('pointermove', (e) => {
    const pos = getNormPos(e);
    const dx = pos.x - lastPtrX;
    const dy = pos.y - lastPtrY;

    // Gentle passive gaze follow on desktop hover
    if (activePointer === null && !state.isSleeping && !state.ball.active && !state.jerky.active) {
      state.targetLookX = (pos.x - 0.5) * 1.4;
      state.targetLookY = (pos.y - 0.38) * 1.1;
      state.targetTilt = (pos.x - 0.5) * 0.14;
      return;
    }
    if (activePointer !== e.pointerId) return;

    ptrMoveSum += Math.hypot(dx, dy);
    lastPtrX = pos.x;
    lastPtrY = pos.y;

    if (state.jerky.dragging) {
      state.jerky.x = pos.x;
      state.jerky.y = pos.y;
      state.jerky.rot = clamp(-0.35 + dx * 6, -0.9, 0.5);
      return;
    }

    if (state.ball.dragging) {
      state.ball.x = pos.x;
      state.ball.y = pos.y;
      state.ball.vx = dx * 28;
      state.ball.vy = dy * 28;
      return;
    }

    // Continuous Petting when stroking Mocha's head / cheeks / body!
    const distToHead = Math.hypot((pos.x - 0.495) / 0.24, (pos.y - 0.34) / 0.22);
    if (distToHead < 1.35 && ptrMoveSum > 0.012) {
      if (!state.isPetting) {
        state.isPetting = true;
        state.sadTimer = 0;
        playCue('pet');
        el.stateBadge.textContent = '🥰 舒服開飛機耳';
        el.speech.textContent = pick([
          '呼嚕呼嚕～耳朵慢慢變成飛機耳了，你的手好溫暖！',
          '眼睛舒服到瞇起來了～繼續摸摸不要停喔！',
          '最喜歡你輕輕揉我的額頭跟下巴了～尾巴搖不停！'
        ]);
      }
      // Head leans softly toward petting finger
      state.targetLookX = clamp((pos.x - 0.495) * 2.2, -0.9, 0.9);
      state.targetLookY = clamp((pos.y - 0.32) * 1.6, -0.5, 0.6);
      state.targetTilt = clamp((pos.x - 0.495) * 0.38, -0.18, 0.18);

      const now = performance.now();
      if (now - lastHeartAt > 240) {
        lastHeartAt = now;
        spawnFx(pick(['♥', '✨', '🐾']), pos.x, pos.y, 1);
      }
    }
  });

  function onPointerEnd(e) {
    if (activePointer !== e.pointerId) return;
    const pos = getNormPos(e);
    activePointer = null;
    el.stage.classList.remove('is-dragging');

    if (state.jerky.dragging) {
      state.jerky.dragging = false;
      // If released near Mocha's mouth/nose -> feed him!
      const dMouth = Math.hypot((pos.x - 0.492) / 0.16, (pos.y - 0.39) / 0.14);
      if (dMouth < 1.15) {
        feedJerkyCatch();
      }
      return;
    }

    if (state.ball.dragging) {
      state.ball.dragging = false;
      // Give a fun playful toss if velocity was small
      if (Math.hypot(state.ball.vx, state.ball.vy) < 0.25) {
        state.ball.vx = (pos.x < 0.5 ? 0.85 : -0.85);
        state.ball.vy = -0.95;
      }
      playCue('bounce');
      return;
    }

    if (state.isPetting) {
      state.isPetting = false;
      state.happyBoostTimer = 2.6;
      addAffection(2);
      spawnFx('♥', 0.495, 0.28, 3);
      el.stateBadge.textContent = '😊 摸完超開心';
      el.speech.textContent = '嘿嘿！謝謝你幫摩卡馬殺雞，覺得好幸福喔！';
    } else if (ptrMoveSum < 0.025) {
      // Gentle boop / tap on Mocha
      addAffection(1);
      state.happyBoostTimer = 2.0;
      state.targetTilt = (Math.random() < 0.5 ? -1 : 1) * 0.16;
      playCue('pet');
      spawnFx('♥', pos.x, pos.y, 2);
      el.speech.textContent = pick([
        '汪！你輕輕點到我啦～再多摸摸我嘛！',
        '歪頭看著你～今天也想跟你待在一起喔！',
        '尾巴搖搖搖～摩卡隨時都在等你！'
      ]);
    }
  }

  el.stage.addEventListener('pointerup', onPointerEnd);
  el.stage.addEventListener('pointercancel', onPointerEnd);
  el.stage.addEventListener('pointerleave', () => {
    if (activePointer === null) {
      state.targetLookX = 0;
      state.targetLookY = 0;
      state.targetTilt = 0;
    }
  });

  // ---------- Chat ----------
  function pushChat(who, text) {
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
    pushChat('user', text);
    addAffection(1);

    // Curious listening head-tilt right away!
    state.targetTilt = (Math.random() < 0.5 ? -1 : 1) * 0.18;
    state.targetEarL = 0.6;
    state.targetEarR = 0.6;

    setTimeout(() => {
      if (/肉乾|零食|吃|餓|餅乾|飯|雞肉/.test(text)) {
        if (state.isSleeping) wakeUp(false);
        setTool('jerky');
        feedJerkyCatch();
        pushChat('mocha', '汪！聽到雞肉乾馬上啊姆啊姆吃起來～超幸福！');
      } else if (/球|玩|散步|公園|跑/.test(text)) {
        setTool('ball');
        pushChat('mocha', '紅球丟出來了！！我會一直盯著球轉頭喔，快再丟給我！');
      } else if (/晚安|睡|睏|累|休息/.test(text)) {
        if (!state.isSleeping) setTool('sleep');
        pushChat('mocha', '辛苦了～我把燈關暗一點，陪你慢慢呼吸休息喔，晚安 ZzZ');
      } else if (/對不起|抱歉|晚回|加班|委屈|難過/.test(text)) {
        if (state.isSleeping) wakeUp(false);
        state.sadTimer = 4.5;
        state.targetTilt = -0.1;
        state.targetNod = 0.35;
        const reply = '嗚⋯⋯耳朵稍微垂下來了⋯⋯你現在滑動畫面摸摸我，我就馬上開飛機耳原諒你！';
        el.stateBadge.textContent = '🥹 垂耳求摸摸';
        el.speech.textContent = reply;
        pushChat('mocha', reply);
      } else {
        if (state.isSleeping) wakeUp(false);
        state.happyBoostTimer = 3.2;
        playCue('happy');
        spawnFx('♥', 0.5, 0.3, 3);
        const reply = pick([
          '汪嘿嘿！我有歪著頭認真聽你說喔，尾巴忍不住搖得好快！',
          '只要聽到你的聲音我就好安心～再多跟我聊一下嘛！',
          '耳朵轉向你！摩卡一直都在這個陽光客廳裡陪你喔～'
        ]);
        el.stateBadge.textContent = '😊 開心搖尾巴';
        el.speech.textContent = reply;
        pushChat('mocha', reply);
      }
    }, 280);
  }

  // ---------- 60FPS Living Simulation & Render Loop ----------
  let prevTime = performance.now();
  let elapsed = 0;
  let zzzCooldown = 0;

  function stepSpring(pos, vel, target, stiffness, damping, dt) {
    const force = (target - pos) * stiffness;
    vel += force * dt;
    vel *= Math.exp(-damping * dt);
    pos += vel * dt;
    return [pos, vel];
  }

  function renderAtmoAndFx(dt) {
    const bgCtx = el.bgAtmo.getContext('2d');
    const fgCtx = el.fgFx.getContext('2d');
    const w = el.bgAtmo.width;
    const h = el.bgAtmo.height;

    bgCtx.clearRect(0, 0, w, h);
    fgCtx.clearRect(0, 0, w, h);

    // 1. Living golden morning sunbeam shafts from shoji window on the right
    const sunStrength = 1.0 - state.nightMix * 0.85;
    if (sunStrength > 0.05) {
      const shimmer = 0.88 + 0.12 * Math.sin(elapsed * 0.65);
      const grad = bgCtx.createLinearGradient(w * 0.98, h * 0.05, w * 0.15, h * 0.85);
      grad.addColorStop(0, `rgba(255, 240, 200, ${0.20 * sunStrength * shimmer})`);
      grad.addColorStop(0.55, `rgba(255, 232, 185, ${0.07 * sunStrength * shimmer})`);
      grad.addColorStop(1, 'rgba(255, 232, 185, 0)');
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(0, 0, w, h);
    }

    // 2. Drifting dust motes in the sunbeam
    for (const d of state.dust) {
      d.x += d.vx * dt;
      d.y += (d.vy + Math.sin(elapsed * 0.9 + d.phase) * 0.005) * dt;
      if (d.x < -0.02) d.x = 1.02;
      if (d.y > 0.96) d.y = 0.02;
      const a = d.alpha * (0.65 + 0.35 * Math.sin(elapsed * 1.4 + d.phase)) * (0.4 + 0.6 * sunStrength);
      bgCtx.fillStyle = state.nightMix > 0.5
        ? `rgba(255, 224, 155, ${a * 0.85})`
        : `rgba(255, 248, 225, ${a})`;
      bgCtx.beginPath();
      bgCtx.arc(d.x * w, d.y * h, d.r * (w / 420), 0, Math.PI * 2);
      bgCtx.fill();
    }

    // 3. Cozy warm evening twilight vignette when night lamp mode is active
    if (state.nightMix > 0.01) {
      const vig = fgCtx.createRadialGradient(w * 0.5, h * 0.42, w * 0.12, w * 0.5, h * 0.5, w * 0.82);
      vig.addColorStop(0, `rgba(255, 198, 120, ${0.05 * state.nightMix})`);
      vig.addColorStop(1, `rgba(18, 20, 38, ${0.52 * state.nightMix})`);
      fgCtx.fillStyle = vig;
      fgCtx.fillRect(0, 0, w, h);
    }

    // 4. Draw Interactive Draggable Chicken Jerky Treat
    if (state.jerky.active) {
      const jx = state.jerky.x * w;
      const jy = state.jerky.y * h;
      const sc = w / 420;
      fgCtx.save();
      fgCtx.translate(jx, jy);
      fgCtx.rotate(state.jerky.rot);
      // Soft drop shadow
      fgCtx.shadowColor = 'rgba(35, 18, 6, 0.35)';
      fgCtx.shadowBlur = 12 * sc;
      fgCtx.shadowOffsetY = 6 * sc;
      // Roasted chicken jerky strip graphic (rich realistic golden-brown texture)
      const jGrad = fgCtx.createLinearGradient(-34 * sc, -10 * sc, 34 * sc, 10 * sc);
      jGrad.addColorStop(0, '#9c4e1c');
      jGrad.addColorStop(0.5, '#c86f2d');
      jGrad.addColorStop(1, '#7c3812');
      fgCtx.fillStyle = jGrad;
      fgCtx.beginPath();
      fgCtx.roundRect(-34 * sc, -11 * sc, 68 * sc, 22 * sc, 9 * sc);
      fgCtx.fill();
      // Subtle sear highlights
      fgCtx.shadowBlur = 0;
      fgCtx.fillStyle = 'rgba(255, 226, 175, 0.25)';
      fgCtx.beginPath();
      fgCtx.roundRect(-24 * sc, -6 * sc, 46 * sc, 6 * sc, 4 * sc);
      fgCtx.fill();
      // Subtle ring prompt when not yet dragged
      if (!state.jerky.dragging) {
        const pulse = 1 + 0.08 * Math.sin(elapsed * 4.5);
        fgCtx.strokeStyle = 'rgba(255, 245, 225, 0.78)';
        fgCtx.lineWidth = 2 * sc;
        fgCtx.beginPath();
        fgCtx.arc(0, 0, 36 * sc * pulse, 0, Math.PI * 2);
        fgCtx.stroke();
      }
      fgCtx.restore();
    }

    // 5. Draw Interactive Physics Red Ball
    if (state.ball.active) {
      const bx = state.ball.x * w;
      const by = state.ball.y * h;
      const br = state.ball.r * w;
      // Floor contact shadow on tatami mat
      const floorY = h * 0.90;
      const distFloor = clamp((floorY - by) / (h * 0.6), 0, 1);
      fgCtx.fillStyle = `rgba(38, 24, 12, ${0.28 * (1 - distFloor * 0.75)})`;
      fgCtx.beginPath();
      fgCtx.ellipse(bx, floorY + br * 0.2, br * (1.05 - distFloor * 0.35), br * 0.28, 0, 0, Math.PI * 2);
      fgCtx.fill();

      // Glossy 3D red rubber ball
      fgCtx.save();
      fgCtx.translate(bx, by);
      fgCtx.rotate(state.ball.rot);
      const bGrad = fgCtx.createRadialGradient(-br * 0.32, -br * 0.32, br * 0.1, 0, 0, br);
      bGrad.addColorStop(0, '#ff6b5b');
      bGrad.addColorStop(0.55, '#d93228');
      bGrad.addColorStop(1, '#7f1410');
      fgCtx.fillStyle = bGrad;
      fgCtx.beginPath();
      fgCtx.arc(0, 0, br, 0, Math.PI * 2);
      fgCtx.fill();
      // Rubber ball treat-hole detail
      fgCtx.fillStyle = 'rgba(80, 10, 8, 0.55)';
      fgCtx.beginPath();
      fgCtx.arc(br * 0.28, -br * 0.12, br * 0.2, 0, Math.PI * 2);
      fgCtx.fill();
      fgCtx.restore();
    }

    // 6. Floating FX particles (hearts, sparkles, Zzz)
    const sc = w / 420;
    for (let i = state.fx.length - 1; i >= 0; i--) {
      const p = state.fx[i];
      p.age += dt;
      if (p.age >= p.life) {
        state.fx.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const t = p.age / p.life;
      const alpha = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
      fgCtx.save();
      fgCtx.globalAlpha = clamp(alpha, 0, 1);
      fgCtx.font = `700 ${Math.round(p.size * sc)}px "Zen Maru Gothic", sans-serif`;
      fgCtx.textAlign = 'center';
      fgCtx.fillStyle = p.emoji.startsWith('Z') ? '#fff5df' : '#ffffff';
      fgCtx.fillText(p.emoji, p.x * w, p.y * h);
      fgCtx.restore();
    }
  }

  function frameLoop(now) {
    const dt = Math.min((now - prevTime) / 1000, 0.05);
    prevTime = now;
    elapsed += dt;

    // Update physics red ball
    if (state.ball.active && !state.ball.dragging) {
      state.ball.vy += 2.3 * dt; // gravity
      state.ball.x += state.ball.vx * dt;
      state.ball.y += state.ball.vy * dt;
      state.ball.rot += state.ball.vx * dt * 5;

      const minX = state.ball.r + 0.02;
      const maxX = 1.0 - state.ball.r - 0.02;
      const floor = 0.87;
      if (state.ball.x < minX) { state.ball.x = minX; state.ball.vx = Math.abs(state.ball.vx) * 0.72; playCue('bounce'); }
      if (state.ball.x > maxX) { state.ball.x = maxX; state.ball.vx = -Math.abs(state.ball.vx) * 0.72; playCue('bounce'); }
      if (state.ball.y > floor) {
        state.ball.y = floor;
        if (Math.abs(state.ball.vy) > 0.24) playCue('bounce');
        state.ball.vy = -Math.abs(state.ball.vy) * 0.68;
        state.ball.vx *= 0.92;
        if (Math.abs(state.ball.vy) < 0.08) state.ball.vy = 0;
      }
    }

    // Decay transient timers
    if (state.eatTimer > 0) {
      state.eatTimer = Math.max(0, state.eatTimer - dt);
      if (state.eatTimer === 0) {
        state.isEating = false;
        el.stateBadge.textContent = '😊 吃飽超滿足';
        el.speech.textContent = '吃光光了！謝謝主人，摩卡尾巴搖個不停～';
        spawnFx('♥', 0.495, 0.30, 4);
      }
    }
    if (state.happyBoostTimer > 0) state.happyBoostTimer = Math.max(0, state.happyBoostTimer - dt);
    if (state.sadTimer > 0) state.sadTimer = Math.max(0, state.sadTimer - dt);

    // Determine target gaze, tilt, ears, and continuous expression weights
    let snackProximity = 0;
    if (state.isSleeping) {
      state.targetLookX = 0;
      state.targetLookY = 0.35;
      state.targetTilt = 0.09;
      state.targetNod = 0.65;
      state.targetPet = 0;
      state.targetHappy = 0;
      state.targetSnack = 0;
      state.targetEat = 0;
      state.targetSad = 0;
      state.targetEarL = -0.5;
      state.targetEarR = -0.5;
      zzzCooldown -= dt;
      if (zzzCooldown <= 0) {
        zzzCooldown = 1.6;
        spawnFx(pick(['Z', 'Zz', 'ZzZ']), 0.56, 0.27, 1);
      }
    } else {
      state.targetNod = state.sadTimer > 0 ? 0.35 : 0;

      if (state.jerky.active) {
        // Track chicken jerky treat continuously at 60fps!
        const jdx = state.jerky.x - 0.495;
        const jdy = state.jerky.y - 0.36;
        state.targetLookX = clamp(jdx * 2.5, -1.0, 1.0);
        state.targetLookY = clamp(jdy * 2.0, -0.8, 0.8);
        state.targetTilt = clamp(jdx * 0.34, -0.22, 0.22);
        const dist = Math.hypot(jdx / 0.24, jdy / 0.22);
        snackProximity = clamp(1.35 - dist, 0, 1);
        state.targetEarL = 0.65;
        state.targetEarR = 0.65;
        el.stateBadge.textContent = snackProximity > 0.45 ? '😋 舔鼻子等吃！' : '🍖 緊盯肉乾中';
      } else if (state.ball.active) {
        // Track bouncing red ball continuously at 60fps!
        const bdx = state.ball.x - 0.495;
        const bdy = state.ball.y - 0.36;
        state.targetLookX = clamp(bdx * 2.4, -1.0, 1.0);
        state.targetLookY = clamp(bdy * 1.9, -0.7, 0.85);
        state.targetTilt = clamp(bdx * 0.30, -0.20, 0.20);
        state.targetEarL = 0.7;
        state.targetEarR = 0.7;
        el.stateBadge.textContent = '🔴 專心追著紅球';
      } else if (!state.isPetting && activePointer === null) {
        // Organic ambient micro-wandering gaze & curious tilts when calm
        if (elapsed > state.nextWanderAt) {
          state.nextWanderAt = elapsed + 3.2 + Math.random() * 3.8;
          state.wanderX = (Math.random() - 0.5) * 0.75;
          state.wanderY = (Math.random() - 0.5) * 0.4;
          state.wanderTilt = Math.random() < 0.45 ? (Math.random() - 0.5) * 0.24 : 0;
        }
        state.targetLookX = state.wanderX;
        state.targetLookY = state.wanderY;
        state.targetTilt = state.wanderTilt;
      }

      // Independent spontaneous ear twitching
      if (elapsed > state.nextEarTwitchAt && !state.isPetting) {
        state.nextEarTwitchAt = elapsed + 2.4 + Math.random() * 4.0;
        if (Math.random() < 0.5) state.earLVel += 4.2;
        else state.earRVel += 4.2;
      }
      if (!state.jerky.active && !state.ball.active) {
        state.targetEarL = state.sadTimer > 0 ? -0.65 : 0;
        state.targetEarR = state.sadTimer > 0 ? -0.65 : 0;
      }

      state.targetPet = state.isPetting ? 1.0 : 0.0;
      state.targetEat = state.isEating ? 1.0 : 0.0;
      state.targetSnack = (!state.isEating && snackProximity > 0.25) ? snackProximity : 0.0;
      state.targetSad = (!state.isPetting && !state.isEating && state.sadTimer > 0) ? 1.0 : 0.0;
      state.targetHappy = (!state.isPetting && !state.isEating && !state.sadTimer && (state.happyBoostTimer > 0 || state.ball.active))
        ? 0.95
        : (state.jerky.active ? 0.25 : 0.05);
    }

    // Smooth 2nd-order spring physics for head & ears (organic living inertia!)
    [state.headLookX, state.headVelX] = stepSpring(state.headLookX, state.headVelX, state.targetLookX, 34, 7.5, dt);
    [state.headLookY, state.headVelY] = stepSpring(state.headLookY, state.headVelY, state.targetLookY, 34, 7.5, dt);
    [state.headTilt, state.headTiltVel] = stepSpring(state.headTilt, state.headTiltVel, state.targetTilt, 28, 6.8, dt);
    state.headNod = lerp(state.headNod, state.targetNod, 1 - Math.exp(-3.5 * dt));

    [state.earL, state.earLVel] = stepSpring(state.earL, state.earLVel, state.targetEarL, 68, 9.5, dt);
    [state.earR, state.earRVel] = stepSpring(state.earR, state.earRVel, state.targetEarR, 68, 9.5, dt);

    // Smooth expression weight transitions
    const kExpr = 1 - Math.exp(-5.5 * dt);
    state.happyMix = lerp(state.happyMix, state.targetHappy, kExpr);
    state.petMix   = lerp(state.petMix,   state.targetPet,   1 - Math.exp(-6.5 * dt));
    state.snackMix = lerp(state.snackMix, state.targetSnack, 1 - Math.exp(-7.5 * dt));
    state.eatMix   = lerp(state.eatMix,   state.targetEat,   1 - Math.exp(-8.0 * dt));
    state.sadMix   = lerp(state.sadMix,   state.targetSad,   1 - Math.exp(-4.5 * dt));
    state.nightMix = lerp(state.nightMix, state.targetNight, 1 - Math.exp(-2.4 * dt));

    // Continuous natural eyelid blink state machine (or gentle sleep eye droop)
    if (state.isSleeping) {
      state.blinkWipe = lerp(state.blinkWipe, 1.0, 1 - Math.exp(-2.0 * dt));
    } else {
      if (state.blinkState === 'open') {
        state.blinkWipe = lerp(state.blinkWipe, 0.0, 1 - Math.exp(-18 * dt));
        if (elapsed >= state.nextBlinkAt) {
          state.blinkState = 'closing';
          state.blinkPhaseT = 0;
          state.doubleBlinkPending = Math.random() < 0.22;
        }
      } else if (state.blinkState === 'closing') {
        state.blinkPhaseT += dt / 0.075;
        state.blinkWipe = clamp(state.blinkPhaseT, 0, 1);
        if (state.blinkPhaseT >= 1) { state.blinkState = 'hold'; state.blinkPhaseT = 0; }
      } else if (state.blinkState === 'hold') {
        state.blinkPhaseT += dt / 0.065;
        state.blinkWipe = 1;
        if (state.blinkPhaseT >= 1) { state.blinkState = 'opening'; state.blinkPhaseT = 0; }
      } else if (state.blinkState === 'opening') {
        state.blinkPhaseT += dt / 0.095;
        state.blinkWipe = clamp(1 - state.blinkPhaseT, 0, 1);
        if (state.blinkPhaseT >= 1) {
          state.blinkState = 'open';
          state.blinkWipe = 0;
          state.nextBlinkAt = elapsed + (state.doubleBlinkPending ? 0.18 : 2.6 + Math.random() * 3.0);
          state.doubleBlinkPending = false;
        }
      }
    }

    // Biological breathing rhythm & jaw panting/chewing
    const breathFreq = state.isSleeping ? 0.24 : (state.happyMix > 0.5 || state.ball.active ? 0.85 : 0.36);
    const breathVal = Math.sin(elapsed * Math.PI * 2 * breathFreq);
    const breathAmp = state.isSleeping ? 0.022 : (state.happyMix > 0.5 ? 0.020 : 0.015);

    if (state.isEating) {
      state.jawOpen = 0.5 + 0.5 * Math.sin(elapsed * 16.5);
    } else if (state.happyMix > 0.4) {
      state.jawOpen = (0.35 + 0.35 * Math.sin(elapsed * 10.5)) * state.happyMix;
    } else {
      state.jawOpen = lerp(state.jawOpen, 0, 1 - Math.exp(-8 * dt));
    }

    // Continuous wagging fluffy tail physics
    const targetTailSpeed = state.isSleeping ? 1.8
      : (state.isEating || state.ball.active || state.jerky.active) ? 18.0
      : (state.isPetting || state.happyMix > 0.45) ? 12.5
      : 4.5;
    const targetTailAmp = state.isSleeping ? 2.0
      : (state.isEating || state.ball.active || state.jerky.active) ? 19.0
      : (state.isPetting || state.happyMix > 0.45) ? 13.0
      : 5.5;
    state.tailSpeed = lerp(state.tailSpeed, targetTailSpeed, 1 - Math.exp(-4 * dt));
    state.tailAmp = lerp(state.tailAmp, targetTailAmp, 1 - Math.exp(-4 * dt));
    state.tailPhase += state.tailSpeed * dt;
    const tailDeg = Math.sin(state.tailPhase) * state.tailAmp;
    el.tail.style.transform = `rotate(${tailDeg.toFixed(2)}deg) translateY(${(-breathVal * 1.6).toFixed(2)}px)`;
    el.tail.style.filter = state.nightMix > 0.05
      ? `brightness(${(1 - state.nightMix * 0.26).toFixed(2)}) drop-shadow(0 4px 8px rgba(48,32,18,0.18))`
      : 'drop-shadow(0 4px 8px rgba(48,32,18,0.18))';

    // Draw WebGL living Mocha mesh
    if (state.ready && gl) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(glUniforms.u_breath, breathVal);
      gl.uniform1f(glUniforms.u_breathAmp, breathAmp);
      gl.uniform2f(glUniforms.u_headLook, state.headLookX, state.headLookY);
      gl.uniform1f(glUniforms.u_headTilt, state.headTilt);
      gl.uniform1f(glUniforms.u_headNod, state.headNod);
      gl.uniform1f(glUniforms.u_earLeft, state.earL);
      gl.uniform1f(glUniforms.u_earRight, state.earR);
      gl.uniform1f(glUniforms.u_petFold, state.petMix);
      gl.uniform1f(glUniforms.u_jawOpen, state.jawOpen);
      gl.uniform1f(glUniforms.u_blinkWipe, state.blinkWipe);
      gl.uniform1f(glUniforms.u_happyMix, state.happyMix);
      gl.uniform1f(glUniforms.u_petMix, state.petMix);
      gl.uniform1f(glUniforms.u_snackMix, state.snackMix);
      gl.uniform1f(glUniforms.u_eatMix, state.eatMix);
      gl.uniform1f(glUniforms.u_sadMix, state.sadMix);
      gl.uniform1f(glUniforms.u_nightMix, state.nightMix);
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
    }

    renderAtmoAndFx(dt);
    requestAnimationFrame(frameLoop);
  }

  function bindUI() {
    el.toolBtns.forEach((b) => {
      b.addEventListener('click', () => setTool(b.dataset.tool));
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

    window.addEventListener('resize', resizeCanvases);
  }

  async function init() {
    loadSaved();
    bindUI();
    resizeCanvases();
    pushChat('mocha', '汪！現在我在陽光客廳裡會自己呼吸、眨眼、搖尾巴，你點上方「拿肉乾逗」或「丟紅球玩」，我就會跟著你即時轉頭喔！');
    await initWebGL();
    requestAnimationFrame(frameLoop);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
