(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const canvas = $('#dog'), stage = $('.playground'), cursor = $('#touch-cursor');
  const W = 1000, H = 640, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palettes = {
    gold: { name: '松饼', breed: '金毛', desc: '温柔的大暖男', feel: '细软长毛', softness: 1 },
    cream: { name: '奶盖', breed: '萨摩耶', desc: '一朵会微笑的云', feel: '蓬松双层毛', softness: 1.15 },
    cocoa: { name: '可可', breed: '拉布拉多', desc: '巧克力味的好朋友', feel: '顺滑短毛', softness: .6 },
    corgi: { name: '吐司', breed: '柯基', desc: '小短腿，大大的快乐', feel: '厚实绒毛', softness: .8 },
    shiba: { name: '豆柴', breed: '柴犬', desc: '嘴上不说，尾巴很诚实', feel: '密实短绒', softness: .75 },
    husky: { name: '雪球', breed: '哈士奇', desc: '今天先做一只乖狗', feel: '丰厚双层毛', softness: 1 },
    collie: { name: '奥利奥', breed: '边境牧羊犬', desc: '你的小心思，它都懂', feel: '柔顺长毛', softness: .95 },
    poodle: { name: '卷卷', breed: '贵宾犬', desc: '一小团焦糖卷毛', feel: '弹软卷毛', softness: 1.2 }
  };
  // Photo-space tail roots and axes. Curled and short tails need much less travel.
  const tailRigs = {
    gold:   { root: [757, 380], tip: [881, 403], radius: 43, angle: .043, bend: .010, rate: 5.7 },
    cream:  { root: [715, 388], tip: [835, 391], radius: 53, angle: .032, bend: .008, rate: 5.2 },
    cocoa:  { root: [744, 361], tip: [866, 379], radius: 24, angle: .046, bend: .012, rate: 6.0 },
    corgi:  { root: [822, 414], tip: [873, 423], radius: 27, angle: .025, bend: .003, rate: 5.3 },
    shiba:  { root: [787, 323], tip: [795, 219], radius: 60, angle: .014, bend: 0, rate: 4.6 },
    husky:  { root: [726, 366], tip: [841, 377], radius: 34, angle: .032, bend: .007, rate: 5.1 },
    collie: { root: [773, 400], tip: [872, 411], radius: 33, angle: .041, bend: .010, rate: 5.8 },
    poodle: { root: [801, 373], tip: [850, 367], radius: 30, angle: .027, bend: .003, rate: 5.4 }
  };
  const tailMotion = { phase: 0, energy: 0, angle: 0, velocity: 0, bend: 0, bendVelocity: 0 };
  let coat = 'gold', happiness = 20, lastPet = 0, snackUntil = 0;
  let pointer = { x: -1000, y: -1000, vx: 0, vy: 0, down: false, inside: false, pressure: .5 };
  let physics = { x: 0, y: 0, vx: 0, vy: 0, press: 0, pv: 0, touch: 0, mood: 0 };
  let bounds = { x: 0, y: 0, scale: 1 }, lastTime = 0, now = 0, lastHeart = 0;
  let keyboardUntil = 0, bubbleUntil = 0, muted = true, audio;
  const buffer = document.createElement('canvas'); buffer.width = W; buffer.height = H;
  const ctx = buffer.getContext('2d');
  const photos = {}, photoLoads = {};
  let activePhoto = null, textureDirty = true, loadVersion = 0;
  const ground = document.createElement('canvas'); ground.id = 'ground'; ground.setAttribute('aria-hidden', 'true'); canvas.before(ground);
  const groundCtx = ground.getContext('2d');
  function ellipse(g, x, y, rx, ry, fill) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = fill; g.fill(); }
  function drawGround() {
    const dpr = Math.min(devicePixelRatio || 1, 2), g = groundCtx, night = document.body.classList.contains('night');
    ground.width = canvas.width; ground.height = canvas.height;
    g.setTransform(dpr * bounds.scale, 0, 0, dpr * bounds.scale, dpr * bounds.x, dpr * bounds.y);
    ellipse(g, 502, 475, 405, 86, night ? '#53614a' : '#dce1cb');
    g.strokeStyle = night ? '#748269' : '#c4cdb7'; g.lineWidth = 1; g.setLineDash([2, 5]);
    g.beginPath(); g.ellipse(502, 475, 388, 74, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    const shadow = g.createRadialGradient(510, 472, 25, 510, 472, 345); shadow.addColorStop(0, '#463b2e2c'); shadow.addColorStop(1, '#463b2e00');
    ellipse(g, 510, 462, 355, 54, shadow);
  }
  function getPhoto(id) {
    if (photoLoads[id]) return photoLoads[id];
    photoLoads[id] = new Promise((resolve, reject) => {
      const asset = window.DOG_ASSETS?.[id];
      if (!asset) { reject(new Error('Missing photo')); return; }
      const image = new Image();
      image.onload = () => {
        const hit = document.createElement('canvas'); hit.width = W; hit.height = H;
        const g = hit.getContext('2d', { willReadFrequently: true }); g.drawImage(image, 0, 0, W, H);
        photos[id] = { image, mask: g.getImageData(0, 0, W, H).data, ...asset };
        resolve(photos[id]);
      };
      image.onerror = () => { delete photoLoads[id]; reject(new Error('Photo failed to load')); };
      image.src = asset.src;
    });
    return photoLoads[id];
  }
  async function selectDog(id, announce = true) {
    if (!palettes[id]) return;
    const version = ++loadVersion;
    stage.setAttribute('aria-busy', 'true');
    try {
      const photo = await getPhoto(id);
      if (version !== loadVersion) return;
      coat = id; activePhoto = photo; textureDirty = true;
      for (const key of Object.keys(tailMotion)) tailMotion[key] = 0;
      pointer.inside = false; pointer.down = false; physics.x = physics.y = physics.vx = physics.vy = physics.press = physics.pv = physics.touch = 0;
      ctx.clearRect(0, 0, W, H); ctx.drawImage(photo.image, 0, 0, W, H);
      for (const b of document.querySelectorAll('.choice')) { const active = b.dataset.coat === id; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); }
      $('#dog-name').textContent = palettes[id].name;
      $('#dog-desc').textContent = palettes[id].breed + ' · ' + palettes[id].feel;
      canvas.setAttribute('aria-label', palettes[id].breed + '小狗' + palettes[id].name + '。移动顺毛，按住轻揉，或按空格键摸摸。');
      if (announce) say('我是' + palettes[id].name + '，' + palettes[id].desc + '。');
      save();
    } catch {
      if (version === loadVersion) say('小狗照片加载失败，点选它可以重试。', 8000);
    } finally { if (version === loadVersion) stage.setAttribute('aria-busy', 'false'); }
  }
  function buildChoices() {
    $('.choices').replaceChildren();
    for (const [id, dog] of Object.entries(palettes)) {
      const b = document.createElement('button'); b.className = 'choice'; b.dataset.coat = id; b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', dog.name + '，' + dog.breed); b.title = dog.desc;
      const img = document.createElement('img'); img.src = window.DOG_ASSETS[id].src; img.alt = ''; img.className = 'dog-thumb';
      const text = document.createElement('span'); text.className = 'dog-choice-text';
      const name = document.createElement('strong'); name.textContent = dog.name;
      const breed = document.createElement('small'); breed.textContent = dog.breed;
      text.append(name, breed); b.append(img, text); $('.choices').append(b);
    }
  }

  class Surface {
    constructor() {
      this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
      if (!this.gl) { this.fallback = canvas.getContext('2d'); return; }
      this.init();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => { this.init(); textureDirty = true; this.lost = false; resize(); });
    }
    init() {
      const gl = this.gl;
      const vertex = `precision highp float;
      attribute vec2 a; varying vec2 uv; varying float shade;
      uniform vec2 size, touch, drag, head, body, tail, tailAngles;
      uniform vec4 tailShape;
      uniform vec4 box; uniform float pressure, amount, time, mood, motion, softness;
      void main(){
        uv=a; vec2 p=a*vec2(1000.,640.); vec2 d=p-touch;
        float w=exp(-dot(d,d)/7600.)*amount;
        float face=exp(-dot(p-head,p-head)/5300.);
        float foot=1.-smoothstep(440.,518.,p.y);
        float press=pressure*w;
        p+=drag*w*(.65+.35*softness)*(1.-face*.55);
        p+=d*press*.07+vec2(0.,press*5.);
        float chest=exp(-dot(p-body,p-body)/37000.);
        p.y-=sin(time*1.65)*1.5*chest*foot*motion;
        p+=vec2(sin(time*.7)*.7,-mood*1.3)*face*motion;
        // Rotate around a fixed root. A small delayed distal bend preserves thickness.
        // Use resting coordinates for the mask so the rump never follows the tail.
        vec2 td=a*vec2(1000.,640.)-tail;
        float along=dot(td,tailShape.xy);
        float across=abs(dot(td,vec2(-tailShape.y,tailShape.x)));
        float u=clamp(along/tailShape.z,0.,1.);
        float mask=smoothstep(0.,tailShape.z*.28,along);
        mask*=1.-smoothstep(tailShape.w,tailShape.w*1.5,across);
        float angle=(tailAngles.x+tailAngles.y*u*u)*mask*motion;
        float c=cos(angle),s=sin(angle);
        p+=vec2(c*td.x-s*td.y,s*td.x+c*td.y)-td;
        shade=press*.065*(.4+d.y/90.)+dot(d,drag)*w*.000018;
        vec2 screen=box.xy+p*box.z;
        gl_Position=vec4(screen.x/size.x*2.-1.,1.-screen.y/size.y*2.,0.,1.);
      }`;
      const fragment = `precision highp float;
      varying vec2 uv; varying float shade;
      uniform sampler2D image; uniform vec2 touch, drag; uniform float amount, softness;
      void main(){
        vec2 p=uv*vec2(1000.,640.); vec2 delta=p-touch;
        float w=exp(-dot(delta,delta)/5300.)*amount;
        float grain=sin(p.x*1.55+p.y*.7)*sin(p.y*2.1);
        vec2 slip=drag*.000018*w*grain*softness;
        vec4 c=texture2D(image,uv+slip);
        c.rgb*=1.-shade+w*grain*min(length(drag)*.0005,.018);
        gl_FragColor=c;
      }`;
      const program = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) { const shader = gl.createShader(type); gl.shaderSource(shader, src); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader)); gl.attachShader(program, shader); gl.deleteShader(shader); }
      gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program)); gl.useProgram(program); this.program = program;
      const points = [], nx = 80, ny = 52;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let a = x / nx, b = y / ny, c = (x + 1) / nx, d = (y + 1) / ny; points.push(a, b, c, b, a, d, a, d, c, b, c, d); }
      this.count = points.length / 2;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
      const attr = gl.getAttribLocation(program, 'a'); gl.enableVertexAttribArray(attr); gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
      this.texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      this.u = Object.fromEntries(['size', 'box', 'touch', 'drag', 'pressure', 'amount', 'head', 'body', 'tail', 'tailShape', 'tailAngles', 'time', 'mood', 'motion', 'softness'].map(k => [k, gl.getUniformLocation(program, k)]));
    }
    render() {
      const dpr = Math.min(devicePixelRatio || 1, 2), gl = this.gl;
      if (this.lost) return;
      if (!gl) { const g = this.fallback; g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(buffer, bounds.x * dpr, bounds.y * dpr, W * bounds.scale * dpr, H * bounds.scale * dpr); return; }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (textureDirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buffer); textureDirty = false; }
      gl.uniform2f(this.u.size, canvas.width / dpr, canvas.height / dpr); gl.uniform4f(this.u.box, bounds.x, bounds.y, bounds.scale, 0);
      gl.uniform2f(this.u.touch, pointer.x, pointer.y); gl.uniform2f(this.u.drag, physics.x, physics.y);
      gl.uniform2fv(this.u.head, activePhoto.head); gl.uniform2fv(this.u.body, activePhoto.body);
      const rig = tailRigs[coat], dx = rig.tip[0] - rig.root[0], dy = rig.tip[1] - rig.root[1], length = Math.hypot(dx, dy);
      gl.uniform2fv(this.u.tail, rig.root); gl.uniform4f(this.u.tailShape, dx / length, dy / length, length, rig.radius);
      gl.uniform2f(this.u.tailAngles, tailMotion.angle, tailMotion.bend);
      gl.uniform1f(this.u.time, now / 1000); gl.uniform1f(this.u.mood, physics.mood); gl.uniform1f(this.u.motion, reducedMotion ? 0 : 1); gl.uniform1f(this.u.softness, palettes[coat].softness);
      gl.uniform1f(this.u.pressure, physics.press); gl.uniform1f(this.u.amount, physics.touch); gl.drawArrays(gl.TRIANGLES, 0, this.count);
    }
  }
  buildChoices();
  const surface = new Surface();
  if (!surface.gl) $('.dialog-note').append(document.createTextNode(' 当前浏览器不支持 WebGL，已使用基础动画模式。'));
  function resize() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    const scale = Math.min(r.width / 850, r.height / 565);
    bounds = { scale, x: (r.width - W * scale) / 2, y: (r.height - H * scale) / 2 - 12 };
    drawGround();
  }
  new ResizeObserver(resize).observe(canvas); resize();
  function onDog(x, y) {
    if (!activePhoto || x < 0 || y < 0 || x >= W || y >= H) return false;
    return activePhoto.mask[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 48;
  }
  function position(e) {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - bounds.x) / bounds.scale, y = (e.clientY - r.top - bounds.y) / bounds.scale;
    if (pointer.x > -500) { pointer.vx = clamp(x - pointer.x, -45, 45); pointer.vy = clamp(y - pointer.y, -45, 45); }
    pointer.x = x; pointer.y = y; pointer.inside = onDog(x, y); pointer.pressure = e.pointerType === 'pen' ? e.pressure : .65;
    cursor.style.left = `${e.clientX - r.left}px`; cursor.style.top = `${e.clientY - r.top}px`;
    cursor.style.opacity = pointer.inside && e.pointerType !== 'touch' ? '1' : '0'; canvas.style.cursor = pointer.inside ? 'none' : 'default';
    if (pointer.inside) lastPet = performance.now();
  }
  canvas.addEventListener('pointermove', position);
  canvas.addEventListener('pointerdown', e => { position(e); pointer.down = true; canvas.setPointerCapture(e.pointerId); cursor.classList.add('pressing'); if (!muted) startAudio(); });
  function release() { pointer.down = false; cursor.classList.remove('pressing'); }
  canvas.addEventListener('pointerup', e => { release(); if (e.pointerType === 'touch') pointer.inside = false; });
  canvas.addEventListener('pointercancel', () => { release(); pointer.inside = false; });
  canvas.addEventListener('lostpointercapture', release);
  canvas.addEventListener('pointerleave', () => { if (!pointer.down) pointer.inside = false; cursor.style.opacity = '0'; });
  canvas.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); keyboardUntil = performance.now() + 1100; pointer.x = activePhoto?.head[0] ?? 350; pointer.y = activePhoto?.head[1] ?? 200; lastPet = performance.now(); } });
  window.addEventListener('blur', () => { release(); pointer.inside = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); pointer.inside = false; if (audio) audio.ctx.suspend(); } else { lastTime = 0; if (!muted && audio) audio.ctx.resume().catch(() => {}); } });
  function spring(key, velocity, target, dt, frequency = 18) {
    // Substeps keep the damped spring stable on a slow display or after a busy frame.
    const n = Math.ceil(dt / .008), step = dt / n;
    for (let i = 0; i < n; i++) { physics[velocity] += ((target - physics[key]) * frequency * frequency - 1.55 * frequency * physics[velocity]) * step; physics[key] += physics[velocity] * step; }
  }
  function updateTail(dt, engaged) {
    const rig = tailRigs[coat];
    // Integrating phase avoids the sudden accelerations caused by time * changing speed.
    // Rest at zero; a pet starts a gentle wag that settles when contact ends.
    const targetEnergy = engaged && !reducedMotion ? 1 : 0;
    tailMotion.energy += (targetEnergy - tailMotion.energy) * (1 - Math.exp(-dt * (engaged ? 2.4 : 1.6)));
    tailMotion.phase = (tailMotion.phase + dt * rig.rate * (.8 + .2 * tailMotion.energy)) % TAU;
    const angle = Math.sin(tailMotion.phase) * rig.angle * tailMotion.energy;
    const bend = Math.sin(tailMotion.phase - .38) * rig.bend * tailMotion.energy;
    const steps = Math.ceil(dt / .008), h = dt / steps;
    for (let i = 0; i < steps; i++) {
      tailMotion.velocity += ((angle - tailMotion.angle) * 144 - 24 * tailMotion.velocity) * h;
      tailMotion.angle += tailMotion.velocity * h;
      tailMotion.bendVelocity += ((bend - tailMotion.bend) * 100 - 20 * tailMotion.bendVelocity) * h;
      tailMotion.bend += tailMotion.bendVelocity * h;
    }
  }
  function say(text, duration = 3500) { $('#bubble').textContent = text; bubbleUntil = performance.now() + duration; }
  function heart(x, y, biscuit = false) {
    const s = document.createElement('span'); s.className = 'spark' + (biscuit ? ' biscuit' : ''); s.textContent = biscuit ? '🍪' : '♡';
    s.style.left = `${bounds.x + x * bounds.scale}px`; s.style.top = `${bounds.y + y * bounds.scale}px`; stage.append(s); setTimeout(() => s.remove(), 1700);
  }
  $('.choices').addEventListener('click', e => {
    const button = e.target.closest('[data-coat]');
    if (button) selectDog(button.dataset.coat);
  });
  $('#treat').addEventListener('click', () => { if (now < snackUntil) return; snackUntil = performance.now() + 3000; happiness = clamp(happiness + 18, 0, 100); heart(activePhoto?.nose[0] ?? 350, activePhoto?.nose[1] ?? 230, true); say('咔嚓咔嚓……最喜欢你了！'); $('#treat').disabled = true; setTimeout(() => { $('#treat').disabled = false; }, 3000); });
  $('#theme').addEventListener('click', () => { const night = document.body.classList.toggle('night'); drawGround(); $('#theme').setAttribute('aria-pressed', String(night)); $('#theme').setAttribute('aria-label', night ? '切换白天' : '切换夜晚'); save(); });
  function save() { try { localStorage.setItem('pet-dog-settings', JSON.stringify({ coat, night: document.body.classList.contains('night') })); } catch {} }
  let initialDog = 'gold';
  try { const saved = JSON.parse(localStorage.getItem('pet-dog-settings')); if (saved?.coat && palettes[saved.coat]) initialDog = saved.coat; if (saved?.night) $('#theme').click(); } catch {}
  selectDog(initialDog, false);
  $('#about').addEventListener('click', () => $('#about-dialog').showModal());
  $('.close-dialog').addEventListener('click', () => $('#about-dialog').close());
  $('#about-dialog').addEventListener('click', e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.currentTarget.close(); } });

  async function startAudio() {
    try {
      if (!audio) {
        const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return false;
        const ac = new Audio(), noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), data = noise.getChannelData(0); let brown = 0;
        for (let i = 0; i < data.length; i++) { brown = (brown + (Math.random() * 2 - 1) * .03) / 1.03; data[i] = brown * 4; }
        const source = ac.createBufferSource(), filter = ac.createBiquadFilter(), gain = ac.createGain();
        source.buffer = noise; source.loop = true; filter.type = 'lowpass'; filter.frequency.value = 650; gain.gain.value = 0;
        source.connect(filter).connect(gain).connect(ac.destination); source.start(); audio = { ctx: ac, gain, filter };
      }
      await audio.ctx.resume(); return true;
    } catch { return false; }
  }
  $('#sound').addEventListener('click', async () => {
    if (muted) { if (!await startAudio()) { say('这个浏览器暂时无法播放声音。'); return; } muted = false; } else muted = true;
    $('#sound').setAttribute('aria-pressed', String(!muted)); $('#sound').setAttribute('aria-label', muted ? '开启声音' : '关闭声音');
    $('#sound-wave').setAttribute('d', muted ? 'm16 9 5 6m0-6-5 6' : 'M16 8q4 4 0 8M19 5q7 7 0 14');
    if (muted && audio) audio.gain.gain.setTargetAtTime(0, audio.ctx.currentTime, .08);
  });
  let lastUI = 0;
  function frame(timestamp) {
    requestAnimationFrame(frame); if (document.hidden) return;
    now = timestamp; const dt = lastTime ? Math.min((now - lastTime) / 1000, .04) : .016; lastTime = now;
    const keyPet = now < keyboardUntil, active = pointer.inside || keyPet;
    const moving = active && (Math.hypot(pointer.vx, pointer.vy) > .12 || keyPet), pressed = active && (pointer.down || keyPet);
    const targetX = active ? clamp(pointer.vx * 3.5, -25, 25) : 0;
    const targetY = active ? clamp(pointer.vy * 3.5, -19, 19) : 0;
    spring('x', 'vx', keyPet ? Math.sin(now * .009) * 16 : targetX, dt);
    spring('y', 'vy', targetY, dt); spring('press', 'pv', pressed ? pointer.pressure : active ? .14 : 0, dt, 21);
    physics.touch += ((active ? 1 : 0) - physics.touch) * Math.min(dt * 6, 1);
    const affection = pressed || moving || now < snackUntil;
    updateTail(dt, affection);
    physics.mood += ((affection ? 1 : .05) - physics.mood) * Math.min(dt * (affection ? 2.2 : .65), 1);
    pointer.vx *= Math.exp(-dt * 13); pointer.vy *= Math.exp(-dt * 13);
    happiness = clamp(happiness + (affection ? 4.5 : -.35) * dt, 20, 100);
    if (affection && now - lastHeart > 1500) { if (!reducedMotion) heart((activePhoto?.head[0] ?? 350) + Math.random() * 70 - 35, (activePhoto?.head[1] ?? 200) - 65); lastHeart = now; }
    if (now > bubbleUntil && now - lastUI > 180) {
      $('#bubble').textContent = pressed ? '嗯……就是这里，再揉揉。' : moving ? '你的手，好温柔。' : physics.mood > .45 ? '怎么停啦？再摸一下嘛。' : '什么都不做，也可以哦。';
    }
    if (now - lastUI > 180) {
      $('#meter-fill').style.width = `${happiness}%`; $('.meter').setAttribute('aria-valuenow', String(Math.round(happiness)));
      $('#mood').textContent = happiness > 75 ? '幸福得要融化了' : happiness > 40 ? '尾巴藏不住开心' : '安心陪着你'; lastUI = now;
    }
    if (audio && !muted) {
      const breath = .012 + Math.max(0, Math.sin(now * .0018)) ** 2 * .025;
      audio.gain.gain.setTargetAtTime(breath + (moving ? .08 : pressed ? .025 : 0), audio.ctx.currentTime, .09);
      audio.filter.frequency.setTargetAtTime(moving ? 950 : 380, audio.ctx.currentTime, .1);
    }
    if (activePhoto) surface.render();
  }
  requestAnimationFrame(frame);
  // Compact state is useful for browser smoke checks without exposing implementation in the UI.
  window.dogState = () => ({ coat, happiness: Math.round(happiness), pressed: pointer.down, touching: pointer.inside, webgl: !!surface.gl, muted, deformation: Math.hypot(physics.x, physics.y), pressure: physics.press, photoReady: !!activePhoto, breed: palettes[coat].breed, head: activePhoto?.head, nose: activePhoto?.nose, breeds: Object.keys(palettes).length, tail: { ...tailMotion } });
})();
