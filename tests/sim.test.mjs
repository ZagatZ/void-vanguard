import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function createSandbox() {
  const memStore = new Map();
  const mockCtx = {
    save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, setTransform() {},
    clearRect() {}, fillRect() {}, strokeRect() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, rect() {}, fill() {}, stroke() {},
    clip() {}, setLineDash() {}, fillText() {}, drawImage() {},
    createRadialGradient() { return { addColorStop() {} }; },
    globalAlpha: 1, globalCompositeOperation: 'source-over', strokeStyle: '#fff', fillStyle: '#fff',
    lineWidth: 1, lineCap: 'round', lineJoin: 'round', font: '', textAlign: 'left', textBaseline: 'top',
  };
  const mockCanvas = {
    width: 1280, height: 720, style: {},
    getContext() { return mockCtx; },
  };
  const sandbox = {
    console,
    Math,
    Date,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    JSON,
    Infinity,
    NaN,
    isFinite,
    isNaN,
    performance: { now: () => Date.now() },
    devicePixelRatio: 1,
    navigator: { vibrate: () => true },
    localStorage: {
      getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
      setItem: (k, v) => memStore.set(k, String(v)),
      removeItem: (k) => memStore.delete(k),
    },
    document: {
      createElement: () => mockCanvas,
    },
    mockCanvas,
    mockCtx,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  const loadOrder = [
    'src/config.js',
    'src/storage.js',
    'src/audio.js',
    'src/particles.js',
    'src/weapons.js',
    'src/enemies.js',
    'src/events.js',
    'src/renderer.js',
    'src/engine.js',
  ];
  for (const rel of loadOrder) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }
  return sandbox;
}

function assertFiniteNumbers(engine, label) {
  assert.ok(Number.isFinite(engine.player.x) && Number.isFinite(engine.player.y), `${label}: player pos finite`);
  assert.ok(Number.isFinite(engine.player.hp) && Number.isFinite(engine.player.shield), `${label}: player vitals finite`);
  for (const e of engine.enemies) {
    assert.ok(Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.hp), `${label}: enemy ${e.type} finite`);
  }
  for (const pr of engine.projectiles) {
    assert.ok(Number.isFinite(pr.x) && Number.isFinite(pr.y), `${label}: projectile ${pr.kind} finite`);
  }
}

console.log('1) Testing config & v2.0 catalog integrity...');
const sb = createSandbox();
const VV = sb.VV;
assert.equal(VV.config.SHIPS.length, 4, 'Must have 4 ships');
assert.equal(VV.config.SHOP_UPGRADES.length, 8, 'Must have 8 shop upgrades');
assert.equal(VV.weapons.WEAPON_LIST.length, 15, 'Must have 15 active weapons');
assert.equal(VV.weapons.PASSIVE_LIST.length, 8, 'Must have 8 passive modules');
assert.equal(VV.weapons.EVOLUTION_LIST.length, 15, 'Must have 15 evolutions (ALL weapons evolve!)');
assert.equal(VV.config.ARENAS.length, 3, 'Must have 3 arenas');
assert.equal(VV.config.RELICS.length, 6, 'Must have 6 cosmic relics');
assert.equal(VV.config.SKINS.length, 5, 'Must have 5 neon skins');
assert.equal(VV.config.MISSIONS.length, 8, 'Must have 8 missions');
assert.equal(Object.keys(VV.enemies.ENEMY_TYPES).length, 7, 'Must have 7 enemy types');
assert.equal(Object.keys(VV.enemies.BOSS_TYPES).length, 3, 'Must have 3 bosses');

// Every weapon links to a real evolution & passive synergy, and passive lists include it
for (const w of VV.weapons.WEAPON_LIST) {
  assert.ok(w.evolutionId && w.passiveSynergy, `Weapon ${w.id} must have evolutionId and passiveSynergy`);
  const ev = VV.weapons.getEvolutionDef(w.evolutionId);
  const p = VV.weapons.getPassiveDef(w.passiveSynergy);
  assert.ok(ev && p, `Weapon ${w.id} links valid evolution & passive`);
  assert.equal(ev.baseWeapon, w.id);
  assert.equal(ev.passive, w.passiveSynergy);
  assert.ok(p.synergyWeapons.includes(w.id), `Passive ${p.id} synergyWeapons should include ${w.id}`);
}

console.log('2) Testing storage, shop purchases, refunds, ship unlocks, missions & skins...');
VV.storage.resetAll();
VV.storage.addCredits(5000);
const buy1 = VV.storage.buyUpgrade('damage');
assert.equal(buy1.ok, true);
assert.equal(VV.storage.get().upgrades.damage, 1);
const refunded = VV.storage.refundAll();
assert.equal(refunded, buy1.cost);
assert.equal(VV.storage.get().credits, 5000);

const uShip = VV.storage.unlockShip('specter');
assert.equal(uShip.ok, true);
assert.ok(VV.storage.get().unlockedShips.includes('specter'));

const mRes = VV.storage.completeMission('first_evo');
assert.equal(mRes.newlyCompleted, true);
assert.ok(VV.storage.get().unlockedSkins.includes('matrix_emerald'), 'Mission should unlock Matrix Neon skin');
assert.equal(VV.storage.selectSkin('matrix_emerald'), true);
const mDup = VV.storage.completeMission('first_evo');
assert.equal(mDup.newlyCompleted, false, 'Mission cannot award twice');

console.log('3) Testing direct arcade WASD movement (zero drift) & Phase Dash...');
const engine = new VV.engine.GameEngine(sb.mockCanvas);
engine.startRun('specter', { arenaId: 'nebula', turboMode: false });
const startX = engine.player.x;
engine.setKey('KeyD', true);
for (let i = 0; i < 20; i++) engine.step(0.016);
const movedX = engine.player.x;
assert.ok(movedX > startX + 40, 'Player should move right with KeyD');
engine.setKey('KeyD', false);
engine.step(0.016);
assert.equal(engine.player.x, movedX, 'Direct arcade movement must stop immediately with zero drift');

VV.enemies.spawnEnemy(engine, 'void_parasite', engine.player.x + 60, engine.player.y);
assert.equal(engine.tryDash(), true);
for (let i = 0; i < 20; i++) engine.step(0.016);
assertFiniteNumbers(engine, 'after_dash');

console.log('4) Testing ALL 15 weapons & ALL 15 evolutions in live combat...');
for (const w of VV.weapons.WEAPON_LIST) {
  engine.startRun('interceptor', { arenaId: 'nebula', turboMode: false });
  engine.weapons = [];
  engine.addWeapon(w.id);
  const slot = engine.getWeaponSlot(w.id);
  slot.level = 5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    VV.enemies.spawnEnemy(engine, i % 2 === 0 ? 'void_parasite' : 'shield_cruiser', Math.cos(a) * 140, Math.sin(a) * 140);
  }
  engine.spawnPickup(120, -80, 'xp', 5);
  engine.setKey('KeyD', true);
  for (let i = 0; i < 140; i++) engine.step(0.025);
  engine.setKey('KeyD', false);
  assertFiniteNumbers(engine, `weapon_${w.id}`);
  engine.render();

  engine.addPassive(w.passiveSynergy);
  const evos = engine.getAvailableEvolutions();
  assert.ok(evos.length >= 1, `Evolution should be available for ${w.id} + ${w.passiveSynergy}`);
  const evoDef = engine.evolveWeapon(w.id);
  assert.ok(evoDef && slot.evolved, `Weapon ${w.id} should evolve to ${w.evolutionId}`);
  engine.tryDash();
  for (let i = 0; i < 120; i++) engine.step(0.025);
  assertFiniteNumbers(engine, `evolved_${w.evolutionId}`);
  engine.render();
}

console.log('5) Testing ALL 7 enemy types, elites, ALL 3 bosses & Leviathan segment...');
engine.startRun('bastion', { arenaId: 'nebula', turboMode: false });
engine.addWeapon('railgun');
engine.addWeapon('orbital_saws');
engine.enemies = [];
let idx = 0;
for (const typeId of Object.keys(VV.enemies.ENEMY_TYPES)) {
  const a = (idx++ / 7) * Math.PI * 2;
  VV.enemies.spawnEnemy(engine, typeId, Math.cos(a) * 200, Math.sin(a) * 200);
}
VV.enemies.spawnEnemy(engine, 'pirate_drone', 220, 0, { elite: true });
for (let i = 0; i < 150; i++) engine.step(0.025);
assertFiniteNumbers(engine, 'all_enemies');

for (const bossId of Object.keys(VV.enemies.BOSS_TYPES)) {
  engine.startRun('carrier', { arenaId: 'nebula', turboMode: false });
  engine.enemies = [];
  const boss = VV.enemies.spawnBoss(engine, bossId);
  assert.ok(boss && boss.isBoss, `Boss ${bossId} should spawn`);
  for (let i = 0; i < 160; i++) engine.step(0.025);
  assertFiniteNumbers(engine, `boss_${bossId}`);
  engine.render();
}

engine.startRun('interceptor', { arenaId: 'nebula', turboMode: false });
engine.enemies = [];
const lev = VV.enemies.spawnBoss(engine, 'leviathan');
engine.rebuildGrid();
const startHp = lev.hp;
const tail = lev.segments[lev.segments.length - 1];
const hits = engine.collectHitTargetsInBox(tail.x - 10, tail.y - 10, tail.x + 10, tail.y + 10);
const segHit = hits.find((h) => h.isSegment && h.boss === lev);
assert.ok(segHit, 'Leviathan tail segment must be hittable');
engine.damageEnemy(segHit.enemy, 100, 'plasma_twin', { piercing: true });
assert.ok(lev.hp < startHp, 'Hitting Leviathan segment must damage boss HP');

// Test boss shatter + slow-mo + pending relic pick
engine.enemies = [];
const dread = VV.enemies.spawnBoss(engine, 'dreadnought');
engine.killEnemy(dread);
assert.ok(engine.particles.shards.length > 0, 'Boss kill must emit neon vector shards');
assert.ok(engine.slowMoTimer > 0, 'Boss kill must trigger brief slow-mo');
assert.ok(engine.pendingRelicPicks >= 1, 'Dreadnought kill must queue a Relic pick');

console.log('6) Testing ALL 4 space events...');
for (const evType of VV.events.EVENT_POOL) {
  engine.startRun('interceptor', { arenaId: 'nebula', turboMode: false });
  engine.activeEvent = null;
  VV.events.startEvent(engine, evType);
  assert.ok(engine.activeEvent && engine.activeEvent.type === evType, `Event ${evType} should activate`);
  for (let i = 0; i < 100; i++) engine.step(0.025);
  assertFiniteNumbers(engine, `event_${evType}`);
  engine.render();
}

console.log('7) Testing Level-Up evolution priority, pair-owned flag, Banish & overflow...');
engine.startRun('interceptor', { arenaId: 'nebula', turboMode: false });
engine.addWeapon('plasma_twin');
engine.getWeaponSlot('plasma_twin').level = 5;
engine.addPassive('crit_core');
const evoChoices = engine.generateLevelUpChoices();
assert.equal(evoChoices[0].kind, 'evolution', 'Evolution card must take top priority');
assert.equal(evoChoices[0].pairOwned, true, 'Evolution card must flag pairOwned');
engine.applyChoice(0);
assert.equal(engine.getWeaponSlot('plasma_twin').evolved, true);

// Test Banish excludes item from future pools
engine.startRun('interceptor', { arenaId: 'nebula', turboMode: false });
engine.mode = 'levelup';
engine.generateLevelUpChoices();
const banishableIdx = engine.currentChoices.findIndex((c) => c.canBanish);
assert.ok(banishableIdx >= 0, 'Should have a banishable card');
const banishedId = engine.currentChoices[banishableIdx].id;
assert.equal(engine.toggleBanishMode(), true);
assert.equal(engine.applyChoice(banishableIdx), true);
assert.ok(engine.banishedIds.has(banishedId), 'Banished ID must be recorded');
assert.equal(engine.banishesLeft, VV.config.CONSTANTS.BASE_BANISHES - 1);
for (let k = 0; k < 10; k++) {
  const roll = engine.generateLevelUpChoices();
  assert.ok(!roll.some((c) => c.id === banishedId), 'Banished item must never reappear');
}

// Max out 6 weapons + 6 passives and verify overflow cards + Cosmic Chest
engine.startRun('interceptor', { arenaId: 'nebula', turboMode: false });
for (let i = 0; i < 6; i++) {
  const w = VV.weapons.WEAPON_LIST[i];
  engine.addWeapon(w.id);
  engine.getWeaponSlot(w.id).level = 5;
  engine.evolveWeapon(w.id);
}
for (let i = 0; i < 6; i++) {
  const p = VV.weapons.PASSIVE_LIST[i];
  engine.addPassive(p.id);
  engine.getPassiveSlot(p.id).level = 5;
}
const overflowChoices = engine.generateLevelUpChoices();
assert.ok(overflowChoices.every((c) => c.kind.startsWith('overflow_')), 'Fallback overflow cards expected when maxed');
assert.ok(engine.openCosmicChest().length >= 1, 'Cosmic Chest must return valid rewards even when maxed');

console.log('8) Testing ALL 6 Cosmic Relics, 3 Arenas & Turbo Mode...');
engine.startRun('interceptor', { arenaId: 'black_hole', turboMode: true });
assert.equal(engine.arena.id, 'black_hole');
assert.equal(engine.turboMode, true);
assert.ok(engine.stats.creditMult >= 1.5, 'Black Hole arena must boost credits +50%');
const baseXp = engine.stats.xpMult;
assert.ok(baseXp >= 1.5, 'Turbo Mode must boost XP gain');
const bhStartDist = Math.hypot(engine.player.x, engine.player.y);
for (let i = 0; i < 20; i++) engine.step(0.016);
const bhAfterDist = Math.hypot(engine.player.x, engine.player.y);
assert.ok(bhAfterDist < bhStartDist, 'Black Hole gravity must pull player gently inward');
engine.render();

const baseDmg = engine.stats.dmgMult;
const baseShield = engine.stats.maxShield;
engine.addRelic('overload_core');
assert.ok(engine.stats.dmgMult > baseDmg * 1.25, 'Overload Core must boost damage +30%');
assert.ok(engine.stats.maxShield < baseShield, 'Overload Core must reduce max shield -15%');
const beforeMidas = engine.stats.creditMult;
engine.addRelic('midas_reactor');
assert.ok(engine.stats.creditMult > beforeMidas * 1.35, 'Midas Reactor must boost credits +40%');
engine.addRelic('phase_reset');
engine.addRelic('crit_siphon');
engine.addRelic('temporal_echo');
engine.addRelic('gravity_repulsor');
engine.player.dashCd = 1.5;
for (let k = 0; k < 6; k++) {
  const f = VV.enemies.spawnEnemy(engine, 'void_parasite', engine.player.x + 300, engine.player.y);
  engine.killEnemy(f);
}
assert.equal(engine.player.dashCd, 0, 'Phase Reset relic must reset Dash cooldown after 6 kills');
assert.equal(engine.openRelicModal(), false, 'No relic modal left when all 6 relics owned');

// Test Turbo Mode spawns Dreadnought at 2:00 (120s)
engine.startRun('interceptor', { arenaId: 'asteroid_belt', turboMode: true });
engine.time = 121;
VV.enemies.updateSpawner(engine, 0.016);
assert.equal(engine.spawnedBosses.dreadnought, true, 'Turbo Mode must spawn Dreadnought at 2:00');

console.log('9) Testing 250-enemy simulation frame performance...');
engine.startRun('carrier', { arenaId: 'black_hole', turboMode: false });
engine.addWeapon('plasma_twin');
engine.addWeapon('orbital_saws');
engine.addWeapon('missile_swarm');
engine.addWeapon('tesla_storm');
engine.addWeapon('emp_pulse');
engine.addWeapon('singularity');
for (let i = 0; i < 250; i++) {
  const a = Math.random() * Math.PI * 2;
  const d = 120 + Math.random() * 420;
  VV.enemies.spawnEnemy(engine, i % 3 === 0 ? 'void_parasite' : 'pirate_drone', Math.cos(a) * d, Math.sin(a) * d);
}
const t0 = Date.now();
for (let i = 0; i < 60; i++) {
  engine.step(0.016);
  engine.render();
}
const avgMs = (Date.now() - t0) / 60;
console.log(`   Avg simulated tick+render (250 enemies, 6 weapons, Black Hole + radar): ${avgMs.toFixed(2)} ms/frame`);
assert.ok(avgMs < 16, `Frame budget exceeded: ${avgMs.toFixed(2)}ms`);

console.log('10) Testing mobile camera zoom, floating touch joystick & orientation support...');
engine.startRun('interceptor');
engine.resize(390, 844);
assert.ok(engine.camZoom < 0.7 && engine.camZoom >= 0.62, `Portrait zoom expected ~0.63, got ${engine.camZoom}`);
engine.resize(844, 390);
assert.ok(engine.camZoom < 0.7 && engine.camZoom >= 0.62, `Landscape zoom expected ~0.63, got ${engine.camZoom}`);
engine.resize(1280, 720);
assert.equal(engine.camZoom, 1, 'Desktop zoom must be 1');

engine.resize(390, 844);
const jStartX = engine.player.x;
const jStartY = engine.player.y;
engine.setTouchStick(true, 100, 600, 103, 602, 7);
for (let i = 0; i < 10; i++) engine.step(0.016);
assert.equal(engine.player.x, jStartX, 'Deadzone should prevent tiny drift X');
assert.equal(engine.player.y, jStartY, 'Deadzone should prevent tiny drift Y');

engine.setTouchStick(true, 100, 600, 180, 600, 7);
assert.ok(engine.touchStick.originX > 100, 'Floating origin should follow thumb when exceeding maxR + 14');
for (let i = 0; i < 20; i++) engine.step(0.016);
assert.ok(engine.player.x > jStartX + 40, 'Touch joystick should move ship right');
engine.render();
assertFiniteNumbers(engine, 'mobile_joystick_active');

const beforeStopX = engine.player.x;
engine.setTouchStick(false);
engine.step(0.016);
assert.equal(engine.player.x, beforeStopX, 'Release touch joystick must stop immediately');

engine.setTouchStick(true, 100, 600, 140, 600, 9);
engine.clearKeys();
assert.equal(engine.touchStick.active, false, 'clearKeys must deactivate touch stick');

console.log('\nALL v2.0 SIMULATION TESTS PASSED SUCCESSFULLY!');
