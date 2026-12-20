((VV) => {
  'use strict';

  const PALETTE = {
    bg: '#04060d',
    cyan: '#00f5ff',
    blue: '#38bdf8',
    magenta: '#ff3b7f',
    violet: '#a855f7',
    amber: '#fbbf24',
    orange: '#ff7a18',
    emerald: '#34d399',
    lime: '#a3e635',
    red: '#ff4d6d',
    white: '#f8fafc',
    grid: 'rgba(0, 245, 255, 0.055)',
  };

  const CONSTANTS = {
    RUN_DURATION: 900, // 15:00
    TURBO_DURATION: 420, // 7:00
    MAX_WEAPONS: 6,
    MAX_PASSIVES: 6,
    BASE_REROLLS: 1,
    BASE_BANISHES: 2,
    CELL_SIZE: 120,
    MAX_PARTICLES: 550,
    MAX_SHARDS: 140,
    MAX_DMG_TEXTS: 80,
    MAX_GEMS: 220,
    MAX_ENEMIES: 260,
    MAX_DT: 0.05,
    DASH_DURATION: 0.17,
    DASH_COOLDOWN: 2.0,
    DASH_SPEED_MULT: 3.15,
    DASH_IFRAMES: 0.28,
    HP_IFRAMES: 0.45,
    SHIELD_REGEN_DELAY: 3.2,
    SHIELD_REGEN_RATE: 0.16,
    BASE_MAGNET_RADIUS: 105,
    PLAYER_RADIUS: 14,
    BOSS_TIMES: [300, 600, 900],
    TURBO_BOSS_TIMES: [120, 270, 420],
    EVENT_FIRST: 70,
    EVENT_INTERVAL: 95,
    TURBO_EVENT_FIRST: 30,
    TURBO_EVENT_INTERVAL: 42,
  };

  const SECTORS = [
    {
      index: 1,
      name: 'NEBULOSA CIAN',
      start: 0,
      bgTint: '#04060d',
      nebulaA: 'rgba(0, 180, 255, 0.11)',
      nebulaB: 'rgba(99, 102, 241, 0.09)',
      gridColor: 'rgba(0, 245, 255, 0.055)',
      accent: '#00f5ff',
    },
    {
      index: 2,
      name: 'CINTURÓN ÁMBAR',
      start: 180,
      bgTint: '#07060b',
      nebulaA: 'rgba(251, 191, 36, 0.09)',
      nebulaB: 'rgba(255, 92, 56, 0.08)',
      gridColor: 'rgba(251, 191, 36, 0.05)',
      accent: '#fbbf24',
    },
    {
      index: 3,
      name: 'GRIETAS VIOLETA',
      start: 360,
      bgTint: '#07040f',
      nebulaA: 'rgba(168, 85, 247, 0.11)',
      nebulaB: 'rgba(236, 72, 153, 0.08)',
      gridColor: 'rgba(168, 85, 247, 0.06)',
      accent: '#a855f7',
    },
    {
      index: 4,
      name: 'CORONA CARMESÍ',
      start: 540,
      bgTint: '#0b0408',
      nebulaA: 'rgba(255, 59, 127, 0.11)',
      nebulaB: 'rgba(249, 115, 22, 0.08)',
      gridColor: 'rgba(255, 59, 127, 0.055)',
      accent: '#ff3b7f',
    },
    {
      index: 5,
      name: 'HORIZONTE DEL VACÍO',
      start: 720,
      bgTint: '#04040a',
      nebulaA: 'rgba(52, 211, 153, 0.09)',
      nebulaB: 'rgba(168, 85, 247, 0.12)',
      gridColor: 'rgba(52, 211, 153, 0.055)',
      accent: '#34d399',
    },
  ];

  const ARENAS = [
    {
      id: 'nebula',
      name: 'Nebulosa Cian',
      shortName: 'Nebulosa',
      creditMult: 1.0,
      asteroidRate: 1.0,
      blackHole: false,
      color: '#00f5ff',
      desc: 'Sector equilibrado ideal para cualquier nave.',
    },
    {
      id: 'asteroid_belt',
      name: 'Cinturón de Asteroides',
      shortName: 'Asteroides',
      creditMult: 1.2,
      asteroidRate: 2.3,
      blackHole: false,
      color: '#fbbf24',
      desc: 'Rocas fragmentables densas con mayor botín (+20% créditos).',
    },
    {
      id: 'black_hole',
      name: 'Borde del Agujero Negro',
      shortName: 'Agujero Negro',
      creditMult: 1.5,
      asteroidRate: 1.1,
      blackHole: true,
      color: '#a855f7',
      desc: 'Gravedad central constante y hordas intensas (+50% créditos).',
    },
  ];

  const RELICS = [
    {
      id: 'phase_reset',
      name: 'Reinicio de Fase',
      color: '#00f5ff',
      desc: 'Eliminar 6 enemigos recarga tu Dash al instante.',
    },
    {
      id: 'crit_siphon',
      name: 'Sifón Crítico',
      color: '#fde047',
      desc: 'Los golpes críticos restauran 2 de escudo (enfriamiento 0,15 s).',
    },
    {
      id: 'temporal_echo',
      name: 'Eco Temporal',
      color: '#a855f7',
      desc: 'Cada 5.º disparo de arma activa se repite automáticamente.',
    },
    {
      id: 'overload_core',
      name: 'Núcleo Inestable',
      color: '#ff3b7f',
      desc: '+30% daño global y +20% área, pero -15% escudo máximo.',
    },
    {
      id: 'gravity_repulsor',
      name: 'Repulsor de Proximidad',
      color: '#34d399',
      desc: 'Cada 2,5 s repele y daña enemigos que se acerquen a tu casco.',
    },
    {
      id: 'midas_reactor',
      name: 'Reactor Midas',
      color: '#fbbf24',
      desc: '+40% créditos y los cristales de XP tienen 8% de curar 2 HP.',
    },
  ];

  const SKINS = [
    {
      id: 'default',
      name: 'Estándar',
      color: null,
      secondary: null,
      missionId: null,
    },
    {
      id: 'solar_gold',
      name: 'Oro Solar',
      color: '#fbbf24',
      secondary: '#ff7a18',
      missionId: 'hunter_200',
    },
    {
      id: 'matrix_emerald',
      name: 'Matriz Neón',
      color: '#34d399',
      secondary: '#a3e635',
      missionId: 'first_evo',
    },
    {
      id: 'crimson_void',
      name: 'Carmesí Oscuro',
      color: '#ff3b7f',
      secondary: '#fb7185',
      missionId: 'boss_slayer',
    },
    {
      id: 'prismatic_violet',
      name: 'Plasma Ultra',
      color: '#c084fc',
      secondary: '#00f5ff',
      missionId: 'first_win',
    },
  ];

  const MISSIONS = [
    {
      id: 'hunter_200',
      name: 'Cazador Estelar',
      desc: 'Acumula 200 bajas totales.',
      reward: 120,
      skinId: 'solar_gold',
    },
    {
      id: 'first_evo',
      name: 'Ingeniero Evolutivo',
      desc: 'Evoluciona 1 arma en combate.',
      reward: 150,
      skinId: 'matrix_emerald',
    },
    {
      id: 'boss_slayer',
      name: 'Cazador de Jefes',
      desc: 'Derrota 1 Jefe de Sector.',
      reward: 180,
      skinId: 'crimson_void',
    },
    {
      id: 'first_win',
      name: 'Superviviente del Vacío',
      desc: 'Completa una partida victoriosamente.',
      reward: 300,
      skinId: 'prismatic_violet',
    },
    {
      id: 'evo_master',
      name: 'Arsenal Definitivo',
      desc: 'Evoluciona 3 armas en una sola partida.',
      reward: 250,
      skinId: null,
    },
    {
      id: 'level_15',
      name: 'Ascenso Cósmico',
      desc: 'Alcanza el Nivel 15.',
      reward: 150,
      skinId: null,
    },
    {
      id: 'turbo_win',
      name: 'Piloto Relámpago',
      desc: 'Gana una partida en Modo Turbo (7 min).',
      reward: 220,
      skinId: null,
    },
    {
      id: 'blackhole_survive',
      name: 'Horizonte de Sucesos',
      desc: 'Sobrevive 3 minutos en Borde del Agujero Negro.',
      reward: 200,
      skinId: null,
    },
  ];

  const SHIPS = [
    {
      id: 'interceptor',
      name: 'Interceptor MK-I',
      cost: 0,
      color: '#00f5ff',
      secondary: '#38bdf8',
      startWeapon: 'plasma_twin',
      hp: 100,
      shield: 35,
      speed: 250,
      critChance: 0.15,
      dashDistMult: 1.2,
      damageTakenMult: 1,
      shieldRegenMult: 1,
      extraSummons: 0,
      summonDmgMult: 1,
      dashCdMult: 1,
      voidDashBlast: false,
      perk: '+15% Prob. Crítico y Dash con +20% de distancia.',
    },
    {
      id: 'bastion',
      name: 'Bastión Aegis',
      cost: 400,
      color: '#34d399',
      secondary: '#00f5ff',
      startWeapon: 'orbital_saws',
      hp: 150,
      shield: 80,
      speed: 220,
      critChance: 0.05,
      dashDistMult: 1.0,
      damageTakenMult: 0.85,
      shieldRegenMult: 1.4,
      extraSummons: 0,
      summonDmgMult: 1,
      dashCdMult: 1,
      voidDashBlast: false,
      perk: '-15% daño recibido y escudo se regenera 40% más rápido.',
    },
    {
      id: 'carrier',
      name: 'Portadrones Nexo-7',
      cost: 750,
      color: '#fbbf24',
      secondary: '#38bdf8',
      startWeapon: 'interceptor_drones',
      hp: 115,
      shield: 50,
      speed: 235,
      critChance: 0.05,
      dashDistMult: 1.0,
      damageTakenMult: 1,
      shieldRegenMult: 1,
      extraSummons: 1,
      summonDmgMult: 1.25,
      dashCdMult: 1,
      voidDashBlast: false,
      perk: '+1 Dron/Torreta adicional y +25% daño de drones y torretas.',
    },
    {
      id: 'specter',
      name: 'Espectro Umbra-X',
      cost: 1200,
      color: '#a855f7',
      secondary: '#ff3b7f',
      startWeapon: 'singularity',
      hp: 90,
      shield: 45,
      speed: 265,
      critChance: 0.08,
      dashDistMult: 1.15,
      damageTakenMult: 1,
      shieldRegenMult: 1,
      extraSummons: 0,
      summonDmgMult: 1,
      dashCdMult: 0.7,
      voidDashBlast: true,
      perk: '-30% enfriamiento del Dash; cada Dash detona una Explosión de Vacío.',
    },
  ];

  const SHOP_UPGRADES = [
    {
      id: 'maxHp',
      name: 'Casco Reforzado',
      desc: '+15 HP máximo por rango.',
      maxRank: 5,
      baseCost: 80,
      costStep: 90,
      perRankText: '+15 HP',
    },
    {
      id: 'maxShield',
      name: 'Generador de Escudo',
      desc: '+12 Escudo máximo por rango.',
      maxRank: 5,
      baseCost: 90,
      costStep: 95,
      perRankText: '+12 Escudo',
    },
    {
      id: 'damage',
      name: 'Amplificador de Armas',
      desc: '+7% daño global por rango.',
      maxRank: 5,
      baseCost: 110,
      costStep: 120,
      perRankText: '+7% Daño',
    },
    {
      id: 'cooldown',
      name: 'Celeridad de Sistemas',
      desc: '-5% enfriamiento global por rango.',
      maxRank: 5,
      baseCost: 120,
      costStep: 130,
      perRankText: '-5% CDR',
    },
    {
      id: 'speed',
      name: 'Propulsión Base',
      desc: '+5% velocidad de movimiento por rango.',
      maxRank: 5,
      baseCost: 75,
      costStep: 85,
      perRankText: '+5% Vel.',
    },
    {
      id: 'greed',
      name: 'Extractor de Datos',
      desc: '+10% XP y Créditos ganados por rango.',
      maxRank: 5,
      baseCost: 100,
      costStep: 110,
      perRankText: '+10% XP/Cr',
    },
    {
      id: 'rerolls',
      name: 'Protocolo Reroll',
      desc: '+1 reroll adicional por partida por rango (base 1).',
      maxRank: 3,
      baseCost: 140,
      costStep: 180,
      perRankText: '+1 Reroll',
    },
    {
      id: 'magnet',
      name: 'Magnetismo Cuántico',
      desc: '+20% radio de recolección por rango.',
      maxRank: 4,
      baseCost: 80,
      costStep: 95,
      perRankText: '+20% Imán',
    },
  ];

  function getSector(time) {
    let active = SECTORS[0];
    for (let i = 0; i < SECTORS.length; i++) {
      if (time >= SECTORS[i].start) active = SECTORS[i];
    }
    return active;
  }

  function getShipById(id) {
    return SHIPS.find((s) => s.id === id) || SHIPS[0];
  }

  function getUpgradeById(id) {
    return SHOP_UPGRADES.find((u) => u.id === id) || null;
  }

  function getArenaById(id) {
    return ARENAS.find((a) => a.id === id) || ARENAS[0];
  }

  function getSkinById(id) {
    return SKINS.find((s) => s.id === id) || SKINS[0];
  }

  function getRelicById(id) {
    return RELICS.find((r) => r.id === id) || null;
  }

  function getMissionById(id) {
    return MISSIONS.find((m) => m.id === id) || null;
  }

  function xpRequiredForLevel(level) {
    if (level <= 1) return 10;
    return Math.floor(10 + (level - 1) * 9 + Math.pow(level - 1, 1.55) * 2.2);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  VV.config = {
    PALETTE,
    CONSTANTS,
    SECTORS,
    ARENAS,
    RELICS,
    SKINS,
    MISSIONS,
    SHIPS,
    SHOP_UPGRADES,
    getSector,
    getShipById,
    getUpgradeById,
    getArenaById,
    getSkinById,
    getRelicById,
    getMissionById,
    xpRequiredForLevel,
    formatTime,
  };
})(globalThis.VV = globalThis.VV || {});
