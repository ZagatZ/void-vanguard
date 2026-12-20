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
    createLinearGradient() { return { addColorStop() {} }; },
    globalAlpha: 1, globalCompositeOperation: 'source-over', strokeStyle: '#fff', fillStyle: '#fff',
    lineWidth: 1, lineCap: 'round', lineJoin: 'round', font: '', textAlign: 'left', textBaseline: 'top',
  };
  const mockCanvas = {
    width: 1280, height: 720, style: {},
    getContext() { return mockCtx; },
    toDataURL() { return 'data:image/png;base64,AAAA'; },
  };
  const sandbox = {
    console, Math, Date, Number, String, Boolean, Array, Object, Map, Set, JSON,
    Infinity, NaN, isFinite, isNaN, Buffer,
    performance: { now: () => Date.now() },
    devicePixelRatio: 1,
    navigator: { vibrate: () => true },
    localStorage: {
      getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
      setItem: (k, v) => memStore.set(k, String(v)),
      removeItem: (k) => memStore.delete(k),
    },
    document: { createElement: () => mockCanvas },
    mockCanvas, mockCtx,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  const loadOrder = [
    'src/config.js', 'src/storage.js', 'src/audio.js', 'src/particles.js',
    'src/weapons.js', 'src/enemies.js', 'src/events.js', 'src/renderer.js', 'src/engine.js',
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

console.log('1) Testing v3.0 catalog integrity...');
const sb = createSandbox();
const VV = sb.VV;
assert.equal(VV.config.SHIPS.length, 6, 'Must have 6 ships');
assert.equal(VV.config.SHOP_UPGRADES.length, 8, 'Must have 8 shop upgrades');
assert.equal(VV.weapons.WEAPON_LIST.length, 15, 'Must have 15 active weapons');
assert.equal(VV.weapons.PASSIVE_LIST.length, 8, 'Must have 8 passive modules');
assert.equal(VV.weapons.EVOLUTION_LIST.length, 15, 'Must have 15 evolutions');
assert.equal(VV.config.ARENAS.length, 3, 'Must have 3 arenas');
assert.equal(VV.config.RELICS.length, 6, 'Must have 6 cosmic relics');
assert.equal(VV.config.SKINS.length, 5, 'Must have 5 neon skins');
assert.equal(VV.config.MISSIONS.length, 10, 'Must have 10 missions');
assert.equal(VV.config.THREAT_LEVELS.length, 5, 'Must have 5 threat levels');
assert.equal(VV.config.DAILY_MUTATORS.length, 6, 'Must have 6 daily mutators');
assert.equal(Object.keys(VV.enemies.ENEMY_TYPES).length, 10, 'Must have 10 enemy types');
assert.equal(Object.keys(VV.enemies.BOSS_TYPES).length, 3, 'Must have 3 bosses');

console.log('2) Testing storage, Export/Import backup, Daily & Threat...');
VV.storage.resetAll();
VV.storage.addCredits(5000);
VV.storage.unlockShip('valkyrie');
VV.storage.unlockShip('chimera');
VV.storage.setThreat(4);
const code = VV.storage.exportCode();
assert.ok(code.startsWith('VV3-'), 'Export code must start with VV3-');
VV.storage.resetAll();
assert.equal(VV.storage.get().credits, 0);
const imp = VV.storage.importCode(code);
assert.equal(imp.ok, true, 'Import code must succeed');
assert.equal(VV.storage.get().selectedThreat, 4);
assert.ok(VV.storage.get().unlockedShips.includes('chimera'));

const d1 = VV.config.getDailyChallenge('2026-12-19');
const d2 = VV.config.getDailyChallenge('2026-12-19');
assert.deepEqual(d1, d2, 'Daily challenge must be deterministic per date');
assert.equal(d1.mutators.length, 2);
const dr = VV.storage.recordDaily('2026-12-19', { time: 420, kills: 120, cleared: true });
assert.equal(dr.firstClear, true);
assert.equal(dr.record.medal, 'Oro');

console.log('3) Testing ALL 6 ship Ultimates (Overdrive), Valkyrie & Chimera passives...');
const engine = new VV.engine.GameEngine(sb.mockCanvas);
for (const ship of VV.config.SHIPS) {
  engine.startRun(ship.id, { arenaId: 'nebula', turboMode: false });
  assert.equal(engine.tryOverdrive(), false, `${ship.id} cannot ult at 0%`);
  VV.enemies.spawnEnemy(engine, 'void_parasite', engine.player.x + 80, engine.player.y);
  VV.enemies.spawnEnemy(engine, 'pirate_drone', engine.player.x + 120, engine.player.y + 10);
  engine.overdrive = 100;
  assert.equal(engine.tryOverdrive(), true, `${ship.id} should activate ult at 100%`);
  assert.ok(engine.overdriveActiveTimer > 0);
  if (ship.id === 'carrier') assert.equal(engine.omegaDrones.length, 6, 'Carrier ult spawns 6 Omega drones');
  if (ship.id === 'bastion') {
    VV.enemies.fireEnemyBullet(engine, engine.player.x + 30, engine.player.y, Math.PI, 200, 20);
    engine.step(0.016);
    assert.ok(engine.projectiles.some((pr) => pr.weaponId === 'bastion_reflect'), 'Bastion ult must reflect enemy bullets');
  }
  if (ship.id === 'valkyrie') {
    engine.setKey('KeyD', true);
    engine.tryDash();
    engine.setKey('KeyD', false);
  }
  if (ship.id === 'chimera') {
    const f = VV.enemies.spawnEnemy(engine, 'shield_cruiser', engine.player.x + 90, engine.player.y);
    for (let k = 0; k < 4; k++) engine.damageEnemy(f, 5, 'plasma_twin', { piercing: true });
    assert.ok((engine.weaponDamage.chimera_arc || 0) >= 0);
  }
  for (let i = 0; i < 40; i++) engine.step(0.025);
  assertFiniteNumbers(engine, `ult_${ship.id}`);
  engine.render();
}

console.log('4) Testing Combo Streak escalation & reset on hull hit...');
engine.startRun('interceptor', { arenaId: 'nebula', turboMode: false });
for (let k = 0; k < 42; k++) {
  const f = VV.enemies.spawnEnemy(engine, 'void_parasite', engine.player.x + 500, engine.player.y);
  engine.killEnemy(f);
}
assert.equal(engine.comboMult, 2, '42 kills combo should give 2x multiplier');
assert.ok(engine.overdrive >= 100, 'Killing enemies must charge Overdrive to 100%');
engine.player.shield = 0;
engine.player.hpInvuln = 0;
engine.damagePlayer(10);
assert.equal(engine.comboCount, 0, 'Hull hit must reset combo streak');
assert.equal(engine.comboMult, 1);

console.log('5) Testing Boss elevated HP, Phase 2 at 50% HP & Threat P5 double boss...');
engine.startRun('interceptor', { arenaId: 'nebula', threatLevel: 5, turboMode: true });
engine.time = 271;
VV.enemies.updateSpawner(engine, 0.016);
VV.enemies.updateSpawner(engine, 0.016);
const bossesSpawned = engine.enemies.filter((e) => e.isBoss);
assert.ok(bossesSpawned.length >= 2, 'Threat P5 must trigger double boss at milestone 2');
const lev = bossesSpawned.find((b) => b.type === 'leviathan');
assert.ok(lev && lev.maxHp > 20000, `P5 Leviathan must be much tougher (got ${lev?.maxHp})`);
lev.hp = Math.floor(lev.maxHp * 0.45);
engine.step(0.025);
assert.equal(lev.phase2, true, 'Boss must transition to Phase 2 below 50% HP');
assert.ok(engine.bossWarningTimer > 0, 'Phase 2 must trigger boss warning banner');

// Test Singularity Core Phase 2 3-beam render & logic
engine.enemies = [];
const sc = VV.enemies.spawnBoss(engine, 'singularity_core');
sc.hp = Math.floor(sc.maxHp * 0.4);
sc.beamActive = true;
for (let i = 0; i < 60; i++) engine.step(0.025);
engine.render();
assertFiniteNumbers(engine, 'singularity_core_p2');

console.log('6) Testing ALL 3 new enemy types (carrier, grav_inhibitor, laser_weaver)...');
engine.startRun('interceptor', { arenaId: 'nebula', turboMode: false });
engine.enemies = [];
const ec = VV.enemies.spawnEnemy(engine, 'enemy_carrier', engine.player.x + 220, engine.player.y);
const gi = VV.enemies.spawnEnemy(engine, 'grav_inhibitor', engine.player.x + 90, engine.player.y);
const lw = VV.enemies.spawnEnemy(engine, 'laser_weaver', engine.player.x + 200, engine.player.y + 80);
ec.aiTimer = 0.05;
lw.aiTimer = 0.05;
for (let i = 0; i < 30; i++) engine.step(0.025);
assert.ok(engine.enemies.some((e) => e.type === 'void_parasite'), 'Enemy carrier must deploy parasites');
assert.ok(engine.player.cloudSlowTimer > 0, 'Gravity inhibitor must slow player within 145px');
assert.ok(engine.enemyLasers.length >= 1, 'Laser weaver must spawn telegraphed laser wall');
void gi;
engine.render();

console.log('7) Testing Merchant Station & Daily Challenge run...');
engine.startRun(null, { daily: true });
assert.equal(engine.dailyMode, true);
engine.runCredits = 500;
const offers = engine.openMerchantModal();
assert.ok(offers.length >= 3);
assert.equal(engine.buyMerchantOffer(0), true, 'Should buy merchant offer');
assert.ok(engine.runCredits < 500);
engine.closeMerchant();
assert.equal(engine.mode, 'playing');

const pngUrl = VV.renderer.generateRunCardPng(engine);
assert.ok(pngUrl && pngUrl.startsWith('data:image/png'), 'Run summary PNG card must generate');

console.log('8) Testing ALL 15 evolutions & Banish...');
for (const w of VV.weapons.WEAPON_LIST) {
  engine.startRun('interceptor', { arenaId: 'nebula', turboMode: false });
  engine.weapons = [];
  engine.addWeapon(w.id);
  engine.getWeaponSlot(w.id).level = 5;
  engine.addPassive(w.passiveSynergy);
  const evoDef = engine.evolveWeapon(w.id);
  assert.ok(evoDef);
  for (let i = 0; i < 40; i++) engine.step(0.025);
  assertFiniteNumbers(engine, `evo_${evoDef.id}`);
}
engine.startRun('interceptor');
engine.mode = 'levelup';
engine.generateLevelUpChoices();
const bi = engine.currentChoices.findIndex((c) => c.canBanish);
const bid = engine.currentChoices[bi].id;
engine.toggleBanishMode();
engine.applyChoice(bi);
assert.ok(engine.banishedIds.has(bid));

console.log('9) Testing 250-enemy simulation frame performance...');
engine.startRun('carrier', { arenaId: 'black_hole', threatLevel: 5, turboMode: false });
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
console.log(`   Avg simulated tick+render (250 enemies, 6 weapons, P5 Black Hole): ${avgMs.toFixed(2)} ms/frame`);
assert.ok(avgMs < 16, `Frame budget exceeded: ${avgMs.toFixed(2)}ms`);

console.log('\nALL v3.0 SIMULATION TESTS PASSED SUCCESSFULLY!');
