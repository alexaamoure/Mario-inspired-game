(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // Constants
  // ---------------------------------------------------------------------------
  const T = 32;                 // tile size (px)
  const W = 960, H = 544;       // canvas size (30 x 17 tiles)
  const ROWS = 17;
  const GRAVITY = 0.6;
  const MAX_FALL = 14;
  const COYOTE_FRAMES = 6;      // grace time after walking off a ledge
  const JUMP_BUFFER_FRAMES = 6; // jump pressed slightly early still counts
  const STAR_FRAMES = 480;      // 8 seconds of invincibility
  const DEATH_FRAMES = 100;
  const CLEAR_FRAMES = 180;
  const STEP = 1000 / 60;

  const CARD_W = 240, CARD_H = 250, CARD_Y = 180, CARD_XS = [80, 360, 640];

  // Original heroes (not Mario characters). Each has a unique ability.
  const CHARACTERS = [
    {
      id: 'fizz', name: 'Fizz the Fox', ability: 'double', abilityName: 'Double jump',
      blurb: 'Hop once more in mid-air.',
      color: '#ff7a2f', dark: '#b84e12', belly: '#fff3e3',
      speed: 4.2, jump: -12.6
    },
    {
      id: 'rex', name: 'Rex the Dino', ability: 'super', abilityName: 'Super jump',
      blurb: 'Towering leaps, slower feet.',
      color: '#43c46b', dark: '#23834a', belly: '#eaffd8',
      speed: 3.3, jump: -14.8
    },
    {
      id: 'pip', name: 'Pip the Penguin', ability: 'glide', abilityName: 'Glide',
      blurb: 'Hold jump while falling to float.',
      color: '#3d7bff', dark: '#1e4fb8', belly: '#ffffff',
      speed: 4.6, jump: -11.8
    }
  ];

  // Level legend:
  //  G ground   B brick    ? coin block   ! star block   U used block
  //  P pipe     C coin     E enemy        S spawn        F flag pole
  //  ops are [col1, row1, col2, row2, char] applied in order (inclusive)
  const LEVELS = [
    {
      name: 'Sunny Meadow', width: 100, enemySpeed: 1.0,
      sky: ['#6ec6ff', '#e4f6ff'], hill: '#7fd38a',
      ops: [
        [0, 14, 29, 16, 'G'],
        [1, 13, 1, 13, 'S'],
        [10, 13, 10, 13, 'E'],
        [12, 9, 12, 9, '?'], [13, 9, 13, 9, 'B'], [14, 9, 14, 9, '!'], [15, 9, 15, 9, 'B'], [16, 9, 16, 9, '?'], [17, 9, 17, 9, 'B'], [18, 9, 18, 9, '?'],
        [13, 11, 15, 11, 'C'],
        [22, 12, 23, 13, 'P'],
        [30, 14, 33, 16, '.'],
        [34, 14, 64, 16, 'G'],
        [38, 13, 38, 13, 'E'],
        [40, 11, 43, 11, 'B'], [40, 10, 43, 10, 'C'],
        [48, 11, 49, 13, 'P'],
        [53, 13, 53, 13, 'E'],
        [56, 9, 56, 9, '?'], [57, 9, 57, 9, 'B'], [58, 9, 58, 9, '?'], [59, 9, 59, 9, 'B'], [60, 9, 60, 9, '?'],
        [65, 14, 68, 16, '.'],
        [69, 14, 99, 16, 'G'],
        [72, 13, 72, 13, 'G'], [73, 12, 73, 13, 'G'], [74, 11, 74, 13, 'G'], [75, 10, 75, 13, 'G'],
        [76, 11, 76, 13, 'G'], [77, 12, 77, 13, 'G'], [78, 13, 78, 13, 'G'],
        [81, 13, 81, 13, 'E'],
        [84, 14, 86, 16, '.'],
        [88, 9, 88, 9, 'B'], [89, 9, 89, 9, '?'], [90, 9, 90, 9, 'B'],
        [92, 13, 92, 13, 'E'],
        [98, 5, 98, 13, 'F']
      ]
    },
    {
      name: 'Crystal Caves', width: 130, enemySpeed: 1.3,
      sky: ['#1d1f4f', '#4b3f8f'], hill: '#2f2d6e',
      ops: [
        [0, 14, 19, 16, 'G'],
        [1, 13, 1, 13, 'S'],
        [8, 13, 8, 13, 'E'],
        [12, 9, 12, 9, '?'], [13, 9, 13, 9, 'B'], [14, 9, 14, 9, '?'], [15, 9, 15, 9, 'B'], [16, 9, 16, 9, '!'],
        [20, 14, 23, 16, '.'],
        [24, 14, 44, 16, 'G'],
        [27, 11, 28, 13, 'P'],
        [33, 13, 33, 13, 'E'],
        [36, 11, 40, 11, 'B'], [36, 10, 40, 10, 'C'],
        [42, 13, 42, 13, 'E'],
        [46, 14, 49, 16, '.'],
        [50, 14, 70, 16, 'G'],
        [54, 11, 55, 13, 'P'],
        [58, 13, 58, 13, 'E'],
        [60, 12, 61, 13, 'P'],
        [62, 13, 62, 13, 'E'],
        [64, 12, 65, 13, 'P'],
        [66, 10, 70, 10, 'B'], [66, 9, 70, 9, 'C'],
        [72, 14, 76, 16, '.'],
        [77, 14, 129, 16, 'G'],
        [80, 9, 80, 9, '?'], [81, 9, 81, 9, 'B'], [82, 9, 82, 9, '?'], [83, 9, 83, 9, 'B'], [84, 9, 84, 9, '?'],
        [86, 13, 86, 13, 'E'], [90, 13, 90, 13, 'E'], [94, 13, 94, 13, 'E'],
        [97, 12, 97, 13, 'P'],
        [102, 14, 105, 16, '.'],
        [110, 13, 110, 13, 'E'], [114, 13, 114, 13, 'E'], [118, 13, 118, 13, 'E'],
        [112, 11, 116, 11, 'B'], [112, 10, 116, 10, 'C'],
        [124, 5, 124, 13, 'F']
      ]
    },
    {
      name: 'Sky Castle', width: 150, enemySpeed: 1.6,
      sky: ['#ff9f68', '#ffe1b0'], hill: '#e0785a',
      ops: [
        [0, 14, 14, 16, 'G'],
        [1, 13, 1, 13, 'S'],
        [9, 13, 9, 13, 'E'],
        [11, 9, 11, 9, '?'], [12, 9, 12, 9, 'B'], [13, 9, 13, 9, '!'],
        [15, 14, 18, 16, '.'],
        [19, 14, 36, 16, 'G'],
        [22, 13, 22, 13, 'E'], [27, 13, 27, 13, 'E'], [33, 13, 33, 13, 'E'],
        [21, 11, 24, 11, 'B'], [21, 10, 24, 10, 'C'],
        [30, 11, 31, 13, 'P'],
        [37, 14, 41, 16, '.'],
        [38, 11, 40, 11, 'B'], [38, 10, 40, 10, 'C'],
        [42, 14, 60, 16, 'G'],
        [45, 13, 45, 13, 'E'], [49, 13, 49, 13, 'E'], [53, 13, 53, 13, 'E'], [57, 13, 57, 13, 'E'],
        [47, 12, 48, 13, 'P'],
        [61, 14, 80, 16, 'G'],
        [64, 11, 66, 13, 'G'],
        [67, 9, 72, 13, 'G'],
        [70, 8, 70, 8, 'E'],
        [81, 14, 84, 16, '.'],
        [85, 14, 149, 16, 'G'],
        [88, 13, 88, 13, 'E'], [95, 13, 95, 13, 'E'], [102, 13, 102, 13, 'E'],
        [110, 13, 110, 13, 'E'], [117, 13, 117, 13, 'E'], [125, 13, 125, 13, 'E'],
        [98, 9, 98, 9, '?'], [99, 9, 99, 9, 'B'], [100, 9, 100, 9, '!'], [101, 9, 101, 9, 'B'], [102, 9, 102, 9, '?'],
        [105, 11, 106, 13, 'P'],
        [120, 12, 121, 13, 'P'],
        [130, 11, 134, 11, 'B'], [130, 10, 134, 10, 'C'],
        [146, 4, 146, 13, 'F']
      ]
    }
  ];

  const SOLID = new Set(['G', 'B', '?', '!', 'U', 'P']);
  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump'
  };

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  const game = {
    state: 'title',         // title | play | clear | over | win
    selected: 0,            // hero highlighted on title screen
    charIndex: 0,
    levelIndex: 0,
    score: 0, coins: 0, lives: 3,
    grid: [], level: null, player: null,
    enemies: [], items: [], bumps: new Map(), texts: [],
    camX: 0, frame: 0, timer: 0
  };

  const held = { left: false, right: false, jump: false };
  const edges = { jump: false, confirm: false, menu: 0, pick: -1 };

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  // ---------------------------------------------------------------------------
  // Audio (tiny synth beeps, no assets needed)
  // ---------------------------------------------------------------------------
  let actx = null;
  function ensureAudio() {
    if (!actx) {
      try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
    }
    if (actx && actx.state === 'suspended') actx.resume();
  }
  function tone(freq, dur, type = 'square', slideTo = null, vol = 0.07) {
    if (!actx) return;
    const t0 = actx.currentTime;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t0); o.stop(t0 + dur);
  }
  const SFX = {
    jump: () => tone(480, 0.15, 'square', 900),
    coin: () => { tone(988, 0.07); setTimeout(() => tone(1319, 0.12), 70); },
    stomp: () => tone(260, 0.12, 'square', 90),
    die: () => tone(440, 0.7, 'sawtooth', 70, 0.08),
    power: () => tone(523, 0.45, 'triangle', 1046),
    bump: () => tone(180, 0.06, 'triangle', 120),
    oneup: () => [660, 880, 1320].forEach((f, i) => setTimeout(() => tone(f, 0.1, 'square'), i * 80)),
    clear: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle'), i * 130))
  };

  // ---------------------------------------------------------------------------
  // Level loading
  // ---------------------------------------------------------------------------
  function makePlayer(c, r) {
    return {
      x: c * T + 3, y: r * T, w: 24, h: 30,
      vx: 0, vy: 0, prevY: 0,
      onGround: false, face: 1, walk: 0,
      coyote: 0, jumpBuf: 0, airJumpUsed: false, gliding: false,
      invincible: 0, dead: false, deadTimer: 0, bumped: null,
      char: CHARACTERS[game.charIndex]
    };
  }

  function makeEnemy(c, r) {
    return {
      x: c * T + 2, y: r * T + 4, w: 28, h: 28,
      vx: 0, vy: 0, dir: -1, onGround: false,
      dead: false, squash: 0, anim: Math.random() * 6, bumped: null
    };
  }

  function makeStar(c, r) {
    return {
      type: 'star', x: c * T + 4, y: (r - 1) * T, w: 24, h: 24,
      vx: 0, vy: -4, dir: 1, onGround: false, bumped: null, alive: true
    };
  }

  function loadLevel(idx) {
    const L = LEVELS[idx];
    const grid = [];
    for (let r = 0; r < ROWS; r++) grid.push(new Array(L.width).fill('.'));
    for (const [c1, r1, c2, r2, ch] of L.ops) {
      for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) grid[r][c] = ch;
    }
    const enemies = [];
    let spawn = { c: 1, r: 13 };
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < L.width; c++) {
        const ch = grid[r][c];
        if (ch === 'E') { enemies.push(makeEnemy(c, r)); grid[r][c] = '.'; }
        else if (ch === 'S') { spawn = { c, r }; grid[r][c] = '.'; }
      }
    }
    game.level = L;
    game.levelIndex = idx;
    game.grid = grid;
    game.enemies = enemies;
    game.items = [];
    game.bumps = new Map();
    game.texts = [];
    game.player = makePlayer(spawn.c, spawn.r);
    game.camX = 0;
  }

  function startGame() {
    game.charIndex = game.selected;
    game.score = 0;
    game.coins = 0;
    game.lives = 3;
    loadLevel(0);
    game.state = 'play';
  }

  function nextLevel() {
    if (game.levelIndex + 1 >= LEVELS.length) {
      game.state = 'win';
      return;
    }
    loadLevel(game.levelIndex + 1);
    game.state = 'play';
  }

  // ---------------------------------------------------------------------------
  // Tile helpers and physics
  // ---------------------------------------------------------------------------
  function tileAt(c, r) {
    if (r < 0 || r >= ROWS) return '.';
    if (c < 0) return 'B';                              // invisible left wall
    if (c >= game.level.width) return 'B';              // invisible right wall
    return game.grid[r][c];
  }
  function isSolid(c, r) { return SOLID.has(tileAt(c, r)); }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Moves an entity with gravity + AABB tile collision. Returns true on wall hit.
  function stepBody(e) {
    e.bumped = null;
    e.vy = Math.min(e.vy + GRAVITY, MAX_FALL);
    let hitWall = false;

    // Horizontal
    e.x += e.vx;
    if (e.vx !== 0) {
      const r1 = Math.floor(e.y / T), r2 = Math.floor((e.y + e.h - 1) / T);
      const col = e.vx > 0 ? Math.floor((e.x + e.w - 1) / T) : Math.floor(e.x / T);
      for (let r = r1; r <= r2; r++) {
        if (isSolid(col, r)) {
          e.x = e.vx > 0 ? col * T - e.w : (col + 1) * T;
          hitWall = true;
          break;
        }
      }
    }

    // Vertical
    e.y += e.vy;
    e.onGround = false;
    const c1 = Math.floor(e.x / T), c2 = Math.floor((e.x + e.w - 1) / T);
    if (e.vy > 0) {
      const row = Math.floor((e.y + e.h) / T);
      for (let c = c1; c <= c2; c++) {
        if (isSolid(c, row)) {
          e.y = row * T - e.h;
          e.vy = 0;
          e.onGround = true;
          break;
        }
      }
    } else if (e.vy < 0) {
      const row = Math.floor(e.y / T);
      for (let c = c1; c <= c2; c++) {
        if (isSolid(c, row)) {
          e.y = (row + 1) * T;
          e.vy = 0;
          e.bumped = [c, row];
          break;
        }
      }
    }
    return hitWall;
  }

  // ---------------------------------------------------------------------------
  // Player
  // ---------------------------------------------------------------------------
  function updatePlayer() {
    const p = game.player;
    const ch = p.char;
    p.prevY = p.y;

    if (p.dead) {
      p.vy = Math.min(p.vy + GRAVITY, MAX_FALL);
      p.y += p.vy;
      p.deadTimer--;
      if (p.deadTimer <= 0) afterDeath();
      return;
    }

    const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    p.vx = dir * ch.speed;
    if (dir) p.face = dir;

    // Coyote time and jump buffer
    if (p.onGround) { p.coyote = COYOTE_FRAMES; p.airJumpUsed = false; }
    else if (p.coyote > 0) p.coyote--;
    if (edges.jump) p.jumpBuf = JUMP_BUFFER_FRAMES;
    else if (p.jumpBuf > 0) p.jumpBuf--;

    if (p.jumpBuf > 0 && p.coyote > 0) {
      p.vy = ch.jump;
      p.jumpBuf = 0; p.coyote = 0;
      SFX.jump();
    } else if (p.jumpBuf > 0 && ch.ability === 'double' && !p.airJumpUsed && !p.onGround) {
      p.vy = ch.jump * 0.85;
      p.airJumpUsed = true;
      p.jumpBuf = 0;
      SFX.jump();
      spawnText(p.x + p.w / 2, p.y, 'hop!', '#ffd0a0');
    }

    // Variable jump height: releasing jump early shortens the hop
    if (!held.jump && p.vy < -4) p.vy = -4;

    // Glide (Pip): holding jump while falling slows the descent
    p.gliding = false;
    if (ch.ability === 'glide' && held.jump && !p.onGround && p.vy > 0) {
      p.vy = Math.min(p.vy, 1.2);
      p.gliding = true;
    }

    const wasOnGround = p.onGround;
    stepBody(p);
    if (p.bumped) { bumpBlock(p.bumped[0], p.bumped[1]); p.bumped = null; }
    if (p.onGround && dir) p.walk += Math.abs(p.vx) * 0.25;
    if (!p.onGround && wasOnGround) p.walk = 0;

    // Fell into a pit
    if (p.y > H + 2 * T) { playerDie(); return; }

    checkPlayerTiles();
  }

  function checkPlayerTiles() {
    const p = game.player;
    const c1 = Math.floor(p.x / T), c2 = Math.floor((p.x + p.w - 1) / T);
    const r1 = Math.floor(p.y / T), r2 = Math.floor((p.y + p.h - 1) / T);
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        const ch = tileAt(c, r);
        if (ch === 'C') {
          game.grid[r][c] = '.';
          addCoin(c * T + T / 2, r * T);
        } else if (ch === 'F' && game.state === 'play') {
          startClear();
          return;
        }
      }
    }
  }

  function addCoin(x, y) {
    game.coins++;
    game.score += 100;
    if (game.coins % 20 === 0) {
      game.lives++;
      SFX.oneup();
      spawnText(x, y, '1UP', '#7CFF7C');
    } else {
      SFX.coin();
      spawnText(x, y, '+100', '#ffd23f');
    }
  }

  function bumpBlock(c, r) {
    const ch = game.grid[r][c];
    if (ch === '?') {
      game.grid[r][c] = 'U';
      game.bumps.set(`${c},${r}`, 8);
      addCoin(c * T + T / 2, (r - 1) * T);
    } else if (ch === '!') {
      game.grid[r][c] = 'U';
      game.bumps.set(`${c},${r}`, 8);
      game.items.push(makeStar(c, r));
      SFX.power();
    } else if (ch === 'B') {
      game.bumps.set(`${c},${r}`, 8);
      SFX.bump();
    }
  }

  function playerDie() {
    const p = game.player;
    if (p.dead) return;
    p.dead = true;
    p.vy = -9;
    p.vx = 0;
    p.deadTimer = DEATH_FRAMES;
    game.lives--;
    SFX.die();
  }

  function afterDeath() {
    if (game.lives <= 0) {
      game.state = 'over';
      return;
    }
    loadLevel(game.levelIndex);
  }

  function startClear() {
    game.state = 'clear';
    game.timer = CLEAR_FRAMES;
    game.score += 500;
    SFX.clear();
  }

  // ---------------------------------------------------------------------------
  // Enemies, items, texts
  // ---------------------------------------------------------------------------
  function killEnemy(e, pts) {
    e.dead = true;
    e.squash = 30;
    game.score += pts;
    spawnText(e.x + e.w / 2, e.y, `+${pts}`, '#ffffff');
  }

  function checkEnemies() {
    const p = game.player;
    if (p.dead) return;
    for (const e of game.enemies) {
      if (e.dead || !overlap(p, e)) continue;
      if (p.invincible > 0) { killEnemy(e, 200); continue; }
      const stomp = p.vy > 0 && p.prevY + p.h <= e.y + 10;
      if (stomp) {
        killEnemy(e, 200);
        p.vy = held.jump ? -10.5 : -7.5;   // bounce off the enemy
        SFX.stomp();
      } else {
        playerDie();
        return;
      }
    }
  }

  function updateEnemies() {
    for (const e of game.enemies) {
      if (e.dead) { e.squash--; continue; }
      e.vx = e.dir * game.level.enemySpeed;
      const hitWall = stepBody(e);
      if (hitWall) e.dir = -e.dir;
      if (e.onGround) {
        // Turn around at ledges
        const ahead = e.dir > 0 ? Math.floor((e.x + e.w + 1) / T) : Math.floor((e.x - 1) / T);
        const below = Math.floor((e.y + e.h + 1) / T);
        if (!isSolid(ahead, below)) e.dir = -e.dir;
      }
      e.anim += 0.2;
    }
    game.enemies = game.enemies.filter(e => !(e.dead && e.squash <= 0));
  }

  function updateItems() {
    const p = game.player;
    for (const it of game.items) {
      if (!it.alive) continue;
      it.vx = it.dir * 1.8;
      if (stepBody(it)) it.dir = -it.dir;
      if (it.y > H) it.alive = false;
      if (!p.dead && overlap(p, it)) {
        it.alive = false;
        p.invincible = STAR_FRAMES;
        game.score += 1000;
        SFX.power();
        spawnText(it.x + 12, it.y, 'STAR!', '#ffe066');
      }
    }
    game.items = game.items.filter(i => i.alive);
  }

  function spawnText(x, y, text, color) {
    game.texts.push({ x, y, text, color, t: 40 });
  }

  function updateTexts() {
    for (const tx of game.texts) { tx.t--; tx.y -= 0.6; }
    game.texts = game.texts.filter(tx => tx.t > 0);
  }

  function updateCamera() {
    const p = game.player;
    const maxX = game.level.width * T - W;
    const target = p.x + p.w / 2 - W * 0.42;
    // Mario-style: the camera only moves forward
    game.camX = Math.max(game.camX, Math.min(maxX, Math.max(0, target)));
  }

  // ---------------------------------------------------------------------------
  // Update loop
  // ---------------------------------------------------------------------------
  function updatePlay() {
    if (game.player.invincible > 0) game.player.invincible--;
    updatePlayer();
    if (game.state !== 'play') return; // flag reached or died in a pit this frame
    updateEnemies();
    if (!game.player.dead) checkEnemies();
    updateItems();
    updateTexts();
    for (const [key, v] of game.bumps) {
      if (v <= 1) game.bumps.delete(key); else game.bumps.set(key, v - 1);
    }
    updateCamera();
  }

  function updateTitle() {
    if (edges.menu) {
      game.selected = (game.selected + edges.menu + CHARACTERS.length) % CHARACTERS.length;
    }
    if (edges.pick >= 0) game.selected = edges.pick;
    if (edges.confirm || edges.jump) startGame();
  }

  function update() {
    game.frame++;
    switch (game.state) {
      case 'title': updateTitle(); break;
      case 'play': updatePlay(); break;
      case 'clear':
        game.timer--;
        if (game.timer <= 0) nextLevel();
        break;
      case 'over':
      case 'win':
        if (edges.confirm || edges.jump) game.state = 'title';
        break;
    }
    edges.jump = false;
    edges.confirm = false;
    edges.menu = 0;
    edges.pick = -1;
  }

  // ---------------------------------------------------------------------------
  // Rendering helpers
  // ---------------------------------------------------------------------------
  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function text(str, x, y, size, color, align = 'left', weight = 'bold') {
    ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = align;
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, size / 6);
    ctx.strokeStyle = 'rgba(20, 10, 40, 0.75)';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function cloud(x, y, s) {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    const parts = [[0, 0, 18], [22, -10, 22], [46, 0, 18], [24, 4, 16]];
    for (const [dx, dy, r] of parts) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function starPath(cx, cy, R, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? R : r;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawBackground() {
    const L = game.level || LEVELS[0];
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, L.sky[0]);
    grd.addColorStop(1, L.sky[1]);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    // Clouds (slow parallax)
    for (let i = 0; i < 6; i++) {
      const x = (((i * 230) - game.camX * 0.25) % 1000 + 1000) % 1000 - 40;
      cloud(x, 60 + (i % 3) * 60, 1 + (i % 2) * 0.3);
    }

    // Hills (medium parallax)
    ctx.fillStyle = L.hill;
    const off = (game.camX * 0.5) % 300;
    for (let x = -300; x < W + 300; x += 300) {
      ctx.beginPath();
      ctx.ellipse(x - off + 150, H - 140, 180, 130, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGround(c, r) {
    const x = c * T, y = r * T;
    ctx.fillStyle = '#9a6234';
    ctx.fillRect(x, y, T, T);
    ctx.fillStyle = '#7a4a25';
    ctx.fillRect(x + ((c * 13) % 20), y + 12 + ((r * 7) % 10), 6, 4);
    ctx.fillRect(x + ((c * 7 + 5) % 22), y + 24, 4, 3);
    if (!isSolid(c, r - 1)) {
      ctx.fillStyle = '#58c45a';
      ctx.fillRect(x, y, T, 8);
      ctx.fillStyle = '#2f8f3a';
      ctx.fillRect(x, y + 8, T, 3);
    }
  }

  function drawBrick(x, y, r) {
    ctx.fillStyle = '#d9742f';
    ctx.fillRect(x, y, T, T);
    ctx.fillStyle = '#f2a062';
    ctx.fillRect(x + 2, y + 2, T - 4, 2);
    ctx.fillStyle = '#8c3f16';
    ctx.fillRect(x, y + 15, T, 2);
    ctx.fillRect(x + 15, y, 2, 15);
    ctx.fillRect(r % 2 ? x + 7 : x + 23, y + 17, 2, 15);
  }

  function drawQuestion(x, y, ch) {
    const pulse = 0.5 + 0.5 * Math.sin(game.frame * 0.12);
    ctx.fillStyle = ch === '?' ? `hsl(44 95% ${60 + pulse * 8}%)` : `hsl(290 80% ${60 + pulse * 8}%)`;
    ctx.fillRect(x, y, T, T);
    ctx.strokeStyle = 'rgba(90, 50, 0, 0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, T - 2, T - 2);
    ctx.fillStyle = '#fff8dc';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch === '?' ? '?' : '\u2605', x + T / 2, y + T / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }

  function drawUsed(x, y) {
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(x, y, T, T);
    ctx.strokeStyle = '#5c3b1d';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
  }

  function drawPipe(c, r) {
    const x = c * T, y = r * T;
    ctx.fillStyle = '#1f8f3d';
    ctx.fillRect(x, y, T, T);
    ctx.fillStyle = '#4fd17a';
    ctx.fillRect(x + 6, y, 4, T);
    ctx.fillStyle = '#145c28';
    ctx.fillRect(x + T - 5, y, 3, T);
    if (game.grid[r - 1] && game.grid[r - 1][c] === 'P') return;
    ctx.fillStyle = '#2fae55';
    ctx.fillRect(x - 3, y, T + 6, 12);
    ctx.fillStyle = '#145c28';
    ctx.fillRect(x - 3, y + 10, T + 6, 2);
    ctx.fillStyle = '#7be39a';
    ctx.fillRect(x, y + 2, 4, 7);
  }

  function drawCoin(x, y) {
    const w = Math.abs(Math.cos(game.frame * 0.08)) * 9 + 2;
    ctx.fillStyle = '#ffd23f';
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + T / 2, y + T / 2, w, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawFlag(c, r) {
    const x = c * T, y = r * T, px = x + T / 2;
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(px - 2, y, 4, T);
    if (game.grid[r - 1] && game.grid[r - 1][c] === 'F') return;
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(px, y, 5, 0, Math.PI * 2);
    ctx.fill();
    const wave = Math.sin(game.frame * 0.15) * 3;
    ctx.fillStyle = '#e53935';
    ctx.beginPath();
    ctx.moveTo(px + 2, y + 4);
    ctx.lineTo(px + 30, y + 12 + wave);
    ctx.lineTo(px + 2, y + 22);
    ctx.closePath();
    ctx.fill();
  }

  function drawTiles() {
    const L = game.level;
    const c0 = Math.max(0, Math.floor(game.camX / T) - 1);
    const c1 = Math.min(L.width - 1, Math.ceil((game.camX + W) / T) + 1);
    for (let r = 0; r < ROWS; r++) {
      for (let c = c0; c <= c1; c++) {
        const ch = game.grid[r][c];
        if (ch === '.') continue;
        const x = c * T, y = r * T;
        const b = game.bumps.get(`${c},${r}`);
        const dy = b ? -Math.sin((b / 8) * Math.PI) * 6 : 0;
        switch (ch) {
          case 'G': drawGround(c, r); break;
          case 'B': drawBrick(x, y + dy, r); break;
          case '?':
          case '!': drawQuestion(x, y + dy, ch); break;
          case 'U': drawUsed(x, y + dy); break;
          case 'P': drawPipe(c, r); break;
          case 'C': drawCoin(x, y); break;
          case 'F': drawFlag(c, r); break;
        }
      }
    }
  }

  function drawGloop(e) {
    const cx = e.x + e.w / 2, base = e.y + e.h;
    const hf = e.dead ? Math.max(0.15, e.squash / 30) : 1;
    const bob = e.dead ? 0 : Math.abs(Math.sin(e.anim)) * 2;
    const by = base - bob;
    ctx.fillStyle = '#7d3cc8';
    ctx.beginPath();
    ctx.ellipse(cx, by, 14, 20 * hf, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4b1f86';
    ctx.fillRect(cx - 14, by - 1, 28, 3);
    if (!e.dead) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 5, by - 11, 4, 0, Math.PI * 2);
      ctx.arc(cx + 5, by - 11, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(cx - 5 + e.dir, by - 10.5, 1.8, 0, Math.PI * 2);
      ctx.arc(cx + 5 + e.dir, by - 10.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2a0f4f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 9, by - 17); ctx.lineTo(cx - 2, by - 15);
      ctx.moveTo(cx + 9, by - 17); ctx.lineTo(cx + 2, by - 15);
      ctx.stroke();
    }
  }

  function drawEnemies() {
    for (const e of game.enemies) drawGloop(e);
  }

  function drawItems() {
    for (const it of game.items) {
      const cx = it.x + it.w / 2, cy = it.y + it.h / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(game.frame * 0.1);
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      starPath(0, 0, 12, 5.5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawTexts() {
    ctx.save();
    for (const tx of game.texts) {
      ctx.globalAlpha = Math.min(1, tx.t / 20);
      text(tx.text, tx.x, tx.y, 16, tx.color, 'center');
    }
    ctx.restore();
  }

  // Hero drawing: (x, y) is the feet position, facing right at scale 1.
  function drawHero(g, ch, x, y, o) {
    const s = o.scale || 1;
    const face = o.face || 1;
    const legSwing = o.onGround ? Math.sin(o.walk || 0) * 3 : 0;
    const body = o.invincible ? `hsl(${(o.frame * 12) % 360} 95% 60%)` : ch.color;
    const legColor = ch.id === 'pip' ? '#ffb020' : ch.dark;

    g.save();
    g.globalAlpha = o.alpha == null ? 1 : o.alpha;
    g.translate(x, y);
    g.scale(face * s, s);

    // Back parts
    if (ch.id === 'fizz') {
      g.fillStyle = body;
      g.beginPath(); g.ellipse(-14, -13, 8, 4, -0.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(-19.5, -15.5, 3, 2.2, -0.5, 0, Math.PI * 2); g.fill();
    } else if (ch.id === 'rex') {
      g.fillStyle = body;
      rr(g, -18, -13, 10, 5, 2); g.fill();
      g.fillStyle = ch.dark;
      for (const sx of [-8, -3, 2]) {
        g.beginPath(); g.moveTo(sx - 2, -18); g.lineTo(sx + 1, -26); g.lineTo(sx + 4, -18); g.closePath(); g.fill();
      }
    } else if (ch.id === 'pip') {
      g.fillStyle = ch.dark;
      if (o.gliding) {
        g.beginPath(); g.moveTo(-6, -16); g.lineTo(-23, -28); g.lineTo(-8, -8); g.closePath(); g.fill();
      } else {
        g.beginPath(); g.ellipse(-10, -12, 3, 5, 0.3, 0, Math.PI * 2); g.fill();
      }
    }

    // Legs
    g.fillStyle = legColor;
    rr(g, -8 + legSwing, -7, 6, 7, 2); g.fill();
    rr(g, 2 - legSwing, -7, 6, 7, 2); g.fill();

    // Body
    g.fillStyle = body;
    rr(g, -10, -20, 20, 15, 7); g.fill();
    g.fillStyle = ch.belly;
    g.beginPath();
    if (ch.id === 'pip') g.ellipse(1, -12, 7, 8, 0, 0, Math.PI * 2);
    else g.ellipse(2, -12, 6, 6.5, 0, 0, Math.PI * 2);
    g.fill();

    // Ears (fox) go behind the head
    if (ch.id === 'fizz') {
      g.fillStyle = body;
      g.beginPath(); g.moveTo(-6, -27); g.lineTo(-7, -38); g.lineTo(1, -30); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(2, -30); g.lineTo(6, -38); g.lineTo(7, -27); g.closePath(); g.fill();
      g.fillStyle = '#ffd7b0';
      g.beginPath(); g.moveTo(-5, -29); g.lineTo(-6, -35); g.lineTo(-1, -30); g.closePath(); g.fill();
    }

    // Head
    g.fillStyle = body;
    g.beginPath(); g.arc(1, -23, 8.5, 0, Math.PI * 2); g.fill();

    // Snout / beak
    if (ch.id === 'fizz') {
      g.fillStyle = ch.belly;
      g.beginPath(); g.moveTo(6, -20); g.lineTo(15, -18); g.lineTo(6, -15); g.closePath(); g.fill();
      g.fillStyle = '#222';
      g.beginPath(); g.arc(14.5, -18.5, 1.6, 0, Math.PI * 2); g.fill();
    } else if (ch.id === 'rex') {
      g.fillStyle = body;
      rr(g, 5, -22, 9, 6, 2); g.fill();
      g.fillStyle = '#ffffff';
      rr(g, 9, -17, 4, 2, 1); g.fill();
    } else if (ch.id === 'pip') {
      g.fillStyle = '#ffb020';
      g.beginPath(); g.moveTo(6, -25); g.lineTo(14, -22); g.lineTo(6, -19); g.closePath(); g.fill();
    }

    // Eye
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(5, -24, 3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#222';
    g.beginPath(); g.arc(6, -24, 1.6, 0, Math.PI * 2); g.fill();

    g.restore();
  }

  function drawPlayer() {
    const p = game.player;
    drawHero(ctx, p.char, p.x + p.w / 2, p.y + p.h, {
      face: p.face,
      walk: p.walk,
      onGround: p.onGround,
      gliding: p.gliding,
      invincible: p.invincible > 0,
      frame: game.frame,
      alpha: p.dead ? 0.8 : 1
    });
  }

  function drawHUD() {
    const L = game.level;
    const p = game.player;
    text(`SCORE ${String(game.score).padStart(6, '0')}`, 20, 34, 20, '#ffffff');
    text(`COINS x${game.coins}`, 20, 62, 20, '#ffd23f');
    text(`LIVES x${game.lives}`, W - 20, 34, 20, '#ffffff', 'right');
    text(`WORLD ${game.levelIndex + 1} \u00b7 ${L.name}`, W - 20, 62, 18, '#ffffff', 'right');
    text(CHARACTERS[game.charIndex].name, W / 2, 34, 18, '#ffffff', 'center');
    if (p.invincible > 0) {
      text(`STAR ${Math.ceil(p.invincible / 60)}s`, W / 2, 62, 18, '#ffe066', 'center');
    }
  }

  function panel(title, sub) {
    ctx.fillStyle = 'rgba(10, 8, 30, 0.55)';
    ctx.fillRect(0, 0, W, H);
    text(title, W / 2, H / 2 - 10, 56, '#ffd23f', 'center');
    text(sub, W / 2, H / 2 + 36, 22, '#ffffff', 'center');
  }

  function drawTitle() {
    game.camX = 0;
    drawBackground();

    text('CRITTER QUEST', W / 2, 110, 64, '#ffd23f', 'center');
    text('Choose your hero', W / 2, 150, 22, '#ffffff', 'center');

    CHARACTERS.forEach((ch, i) => {
      const x = CARD_XS[i], y = CARD_Y;
      const sel = i === game.selected;

      ctx.fillStyle = sel ? '#fff8d6' : 'rgba(255,255,255,0.88)';
      rr(ctx, x, y, CARD_W, CARD_H, 18);
      ctx.fill();
      if (sel) {
        ctx.strokeStyle = '#ffb000';
        ctx.lineWidth = 6;
        rr(ctx, x, y, CARD_W, CARD_H, 18);
        ctx.stroke();
      }

      // Platform the hero stands on
      const feetY = y + 160;
      ctx.fillStyle = '#7fd66a';
      rr(ctx, x + 30, feetY, CARD_W - 60, 10, 4);
      ctx.fill();

      drawHero(ctx, ch, x + CARD_W / 2, feetY, {
        scale: 2.6, face: 1, walk: 0, onGround: true, frame: game.frame,
        invincible: false, gliding: ch.id === 'pip' && sel
      });

      ctx.fillStyle = '#222';
      text(ch.name, x + CARD_W / 2, y + 200, 19, '#222222', 'center');
      text(`Ability: ${ch.abilityName}`, x + CARD_W / 2, y + 224, 16, '#c05a00', 'center');
      text(ch.blurb, x + CARD_W / 2, y + 244, 13, '#555555', 'center', 'normal');
      text(String(i + 1), x + 20, y + 30, 18, '#444444', 'left');
    });

    text('Click a hero (or press 1-3), then Enter / Space to start', W / 2, 490, 18, '#ffffff', 'center');
    text('Stomp enemies \u00b7 Grab coins \u00b7 Hit ? blocks \u00b7 Reach the flag', W / 2, 518, 16, '#ffffff', 'center', 'normal');
  }

  function render() {
    if (game.state === 'title') { drawTitle(); return; }

    drawBackground();
    ctx.save();
    ctx.translate(-Math.round(game.camX), 0);
    drawTiles();
    drawEnemies();
    drawItems();
    drawPlayer();
    drawTexts();
    ctx.restore();
    drawHUD();

    if (game.state === 'clear') {
      panel('COURSE CLEAR!', '+500 bonus');
    } else if (game.state === 'over') {
      panel('GAME OVER', `Final score ${game.score} \u00b7 press Enter`);
    } else if (game.state === 'win') {
      panel('YOU WIN!', `Final score ${game.score} \u00b7 press Enter`);
    }
  }

  // ---------------------------------------------------------------------------
  // Input
  // ---------------------------------------------------------------------------
  function press(act) {
    ensureAudio();
    held[act] = true;
    if (act === 'jump') edges.jump = true;
    if (act === 'left') edges.menu = -1;
    if (act === 'right') edges.menu = 1;
  }
  function release(act) {
    held[act] = false;
  }

  window.addEventListener('keydown', (e) => {
    ensureAudio();
    const act = KEYMAP[e.code];
    if (act) {
      e.preventDefault();
      if (!e.repeat) press(act);
    }
    if (e.code === 'Enter' || e.code === 'NumpadEnter') edges.confirm = true;
    const digits = { Digit1: 0, Digit2: 1, Digit3: 2 };
    if (digits[e.code] !== undefined) edges.pick = digits[e.code];
  });

  window.addEventListener('keyup', (e) => {
    const act = KEYMAP[e.code];
    if (act) release(act);
  });

  window.addEventListener('blur', () => {
    held.left = held.right = held.jump = false;
  });

  document.querySelectorAll('[data-act]').forEach((btn) => {
    const act = btn.dataset.act;
    btn.addEventListener('pointerdown', (ev) => { ev.preventDefault(); press(act); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((type) => {
      btn.addEventListener(type, () => release(act));
    });
  });

  canvas.addEventListener('pointerdown', (ev) => {
    ensureAudio();
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (W / rect.width);
    const y = (ev.clientY - rect.top) * (H / rect.height);
    if (game.state === 'over' || game.state === 'win') { edges.confirm = true; return; }
    if (game.state !== 'title') return;
    CARD_XS.forEach((cx, i) => {
      if (x >= cx && x <= cx + CARD_W && y >= CARD_Y && y <= CARD_Y + CARD_H) {
        if (game.selected === i) edges.confirm = true;
        else game.selected = i;
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Main loop (fixed 60 Hz logic, render every frame)
  // ---------------------------------------------------------------------------
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    acc += Math.min(now - last, 100);
    last = now;
    while (acc >= STEP) {
      update();
      acc -= STEP;
    }
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
