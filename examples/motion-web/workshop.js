(() => {
  const M = window.Motion, $ = selector => document.querySelector(selector);
  const click = (selector, action) => $(selector).addEventListener('click', action);
  const input = (selector, action) => {
    const el = $(selector);
    el.addEventListener('input', () => action(Number(el.value)));
    action(Number(el.value));
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const features = {
    'Intl.Segmenter': typeof Intl.Segmenter === 'function',
    'CSS Typed OM': typeof document.body.computedStyleMap === 'function',
    'ResizeObserver': typeof ResizeObserver === 'function',
    'CSS shape()': CSS.supports('clip-path', 'shape(from 0% 0%, line to 100% 100%, close)'),
  };
  for (const [name, available] of Object.entries(features)) {
    const row = document.createElement('div'), term = document.createElement('dt'), value = document.createElement('dd');
    row.className = 'feature'; term.textContent = name; value.textContent = available ? 'Available' : 'Fallback';
    row.append(term, value); $('#browser-features').append(row);
  }
  if (!reduced) M.play(M.timeline().wiggle('.form', { x: 9, y: 10, rotation: 5, speed: .23, seed: 19 }));

  const child = M.timeline()
    .fromTo('#timing-block', { x: 0 }, { x: 'random(110,180)', duration: 1, ease: 'power2.inOut', id: 'seeded slide' }, 0)
    .to('#timing-block', { rotation: '90deg', duration: .7, ease: 'none', id: 'turn' }, .2);
  const timing = M.timeline().add(child, 0, { repeat: 2, yoyo: true, repeatDelay: .12, refresh: true })
    .to('#offset-block', { x: 148, duration: 3, ease: 'none' }, 0)
    .to('#offset-block', { x: -30, duration: 1.8, ease: 'power2.inOut', compose: 'add' }, .25);
  const player = M.play(timing, { paused: true });
  let panel = null;
  for (const button of document.querySelectorAll('[data-jump]')) {
    button.addEventListener('click', () => {
      for (const other of document.querySelectorAll('[data-jump]')) other.setAttribute('aria-pressed', String(other === button));
      player.pause().seek(Number(button.dataset.jump));
    });
  }
  click('#play-timing', () => player.restart());
  click('#show-tools', () => {
    if (panel?.el.isConnected) { panel.kill(); panel = null; }
    else panel = M.inspect(player, { id: 'workshop', keep: false });
  });

  const sample = $('#responsive-sample');
  const lengths = M.timeline().to('#measure-block', { x: 'calc(160% + 1em)', duration: 1, ease: 'none' }, 0);
  M.watchLayout(sample, () => lengths.reread().seek(.6));
  input('#resize-sample', width => { sample.style.width = width + '%'; lengths.reread().seek(.6); });

  const drawing = M.timeline()
    .to('#morph-path', { morph: { to: 'M23 59C46 7 78 14 113 40C121 82 90 117 45 105Z', curves: true, start: .15 }, duration: 1, ease: 'none' }, 0)
    .drawParts('#stroke-path', { duration: 1 }, 0);
  input('#seek-svg', value => drawing.seek(value / 100));

  let lines = [], linePlayer;
  M.watchText('#line-sample', 'lines', {}, pieces => { linePlayer?.kill({ restore: true }); lines = pieces; });
  click('#move-text', () => {
    linePlayer?.kill({ restore: true });
    linePlayer = M.play(M.timeline().fromTo(lines.flat(), { y: 9, opacity: .25 }, { y: 0, opacity: 1, duration: .5, stagger: .05 }, 0));
  });
  click('#scramble-text', () => {
    linePlayer?.kill({ restore: true });
    const example = M.timeline().scramble('#scramble-text', { to: 'Scramble', width: 'stable', chars: 'upper', duration: .85 });
    M.play(example, { onComplete() { example.undo(); } });
  });

  const colors = M.timeline().fromTo('#style-block', {
    backgroundImage: 'linear-gradient(45deg, #2147aa 8px, 25%, #96c5ef, #f6bc52 95%)', rotate: '1 0 0 80deg',
  }, {
    backgroundImage: 'linear-gradient(140deg, #a84d35 10%, 45%, #f6bc52, #fffaf0 75px)', rotate: '0 1 0 45deg', duration: 1, ease: 'none',
  }, 0);
  input('#seek-style', value => colors.seek(value / 100));

  const bodies = document.querySelectorAll('.physics-stage .body');
  const physics = M.timeline().simulate(bodies, {
    duration: 2.4, gravity: [0, 110], bounce: .86,
    bodies: [
      { position: [12, 15], velocity: [78, 0], radius: 12 },
      { position: [160, 39], velocity: [-58, 0], radius: 12 },
    ],
    walls: [{ normal: [-.14, -1], offset: -139 }, { normal: [1, 0], offset: 0 }, { normal: [-1, 0], offset: -238 }],
  });
  const physicsPlayer = M.play(physics, { paused: true });
  physics.seek(0);
  click('#run-physics', () => physicsPlayer.restart());

  const sideways = M.horizontal('.side-window', { track: '.side-track' });
  M.onScroll({ trigger: '#side-pin', inside: sideways, pin: true, start: 'left 70%', end: '+=120', snap: { to: .5, delay: .18 } });
  M.sortable('.sort-list', { selected: '.selected', items: ':scope > li', duration: .3 });

  const tile = $('#drag-tile'), layoutShape = $('#layout-shape');
  M.drag(tile, { project: true, bounds: { x: [-38, 38], y: [-24, 24] }, inertia: true });
  let zoom = 1;
  M.gestures('#gesture-pad', {
    onPinch({ scale }) {
      zoom = Math.max(.6, Math.min(2, zoom * scale));
      $('#pinch-output').textContent = Math.round(zoom * 100) + '%';
      $('#gesture-pad').style.setProperty('--pad-zoom', zoom);
    },
  });
  click('#change-layout', () => {
    M.layout([layoutShape, tile], () => layoutShape.classList.toggle('turned'), { resize: 'auto', duration: .65 });
  });

  const effects = {
    wave: ['.effect-word', { height: 10, phase: 45, duration: 1.5 }],
    bounceIn: ['.effect-word', { direction: 'left', height: 35, spin: 16 }],
    neon: ['.effect-word', { rate: 10, color: '#f6bc52' }],
    liquid: ['.effect-word', { strength: 16, octaves: 2 }],
    extrude: ['.effect-word', { layers: 5, depth: .18, appear: .12 }],
    flipBoard: ['.effect-word', { rolls: 3, direction: 'up' }],
    parallax: ['.effect-node', { x: 40, y: -22, depth: [.25, .7, 1], yoyo: true, duration: 1.3 }],
    scanLines: ['#effect-stage', { duration: 1.5, angle: 20 }],
    vignette: ['#effect-stage', { duration: 1.5, center: [64, 45], color: '#10243a' }],
    orbit: ['.effect-node', { radius: [54, 20], center: ['50%', '50%'], spread: 300, duration: 1.5 }],
    ring: ['.effect-word', { shape: 'ellipse', pad: 8, width: 4, to: .74 }],
  };
  const effectStage = $('#effect-stage');
  const effectMarkup = '<div class="effect-word"><span class="effect-node">M</span><span class="effect-node">O</span><span class="effect-node">V</span><span class="effect-node">E</span></div>';
  effectStage.innerHTML = effectMarkup;
  let effectPlayer;
  click('#run-effect', () => {
    effectPlayer?.kill({ restore: true });
    effectStage.innerHTML = effectMarkup;
    const name = $('#effect-choice').value, [target, options] = effects[name];
    const timeline = M.timeline();
    timeline[name](target, options, 0);
    effectPlayer = M.play(timeline);
  });

  let paths, curve, preview;
  click('#open-editors', () => {
    if (paths) { paths.kill(); paths = null; $('#open-editors').textContent = 'Edit paths'; }
    else { paths = M.editPaths('.edit-path', { button: false }); $('#open-editors').textContent = 'Close paths'; }
  });
  click('#open-curve', () => {
    if (curve) { curve.kill(); curve = null; $('#open-curve').textContent = 'Edit easing'; }
    else { curve = M.editCurve('#easing-path', { button: false }); $('#open-curve').textContent = 'Close easing'; }
  });
  click('#try-easing', () => {
    preview?.kill();
    const path = $('#easing-path'), progress = { value: 0 };
    const guide = curve?.ease ?? M.ease('power2.inOut');
    const length = path.getTotalLength();
    preview = M.animate(progress, { value: 1 }, { duration: 1.2, ease: 'none', onUpdate: () => {
      const point = path.getPointAtLength(M.utils.clamp(0, 1, guide(progress.value)) * length);
      $('#curve-dot').setAttribute('cx', point.x); $('#curve-dot').setAttribute('cy', point.y);
    } });
  });
})();
