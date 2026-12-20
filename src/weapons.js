((VV) => {
  'use strict';

  const WEAPONS = {
    plasma_twin: {
      id: 'plasma_twin',
      name: 'Cañón de Plasma Gemelo',
      category: 'Proyectiles',
      color: '#00f5ff',
      desc: 'Ráfagas paralelas de plasma veloz hacia el enemigo más cercano (o el ratón).',
      lvDesc: [
        'Dispara 2 haces de plasma veloces.',
        '+30% daño y cadencia mejorada.',
        '+1 haz central (3 proyectiles).',
        '+35% daño y mayor perforación.',
        '+1 haz y ráfagas ultrarrápidas.',
      ],
      passiveSynergy: 'crit_core',
      evolutionId: 'plasma_hyper',
    },
    railgun: {
      id: 'railgun',
      name: 'Lanza de Riel',
      category: 'Proyectiles',
      color: '#38bdf8',
      desc: 'Disparo láser instantáneo que perfora filas enteras de amenazas.',
      lvDesc: [
        'Haz lineal perforante de largo alcance.',
        '+35% daño y haz más grueso.',
        'Dispara con -18% enfriamiento.',
        '+40% daño y doble destello.',
        'Dispara 2 haces en paralelo con gran daño.',
      ],
      passiveSynergy: 'overclock_reactor',
      evolutionId: 'hypernova_cannon',
    },
    missile_swarm: {
      id: 'missile_swarm',
      name: 'Enjambre de Misiles',
      category: 'Proyectiles',
      color: '#ff7a18',
      desc: 'Salvas de micro-misiles teledirigidos con explosión en área.',
      lvDesc: [
        'Lanza 2 misiles teledirigidos explosivos.',
        '+1 misil y +20% radio explosivo.',
        '+30% daño explosivo y menor recarga.',
        '+1 misil adicional y mayor velocidad.',
        '+2 misiles y gran onda expansiva.',
      ],
      passiveSynergy: 'replication_battery',
      evolutionId: 'supernova_rain',
    },
    prismatic_beam: {
      id: 'prismatic_beam',
      name: 'Rayo Prismático',
      category: 'Proyectiles',
      color: '#e879f9',
      desc: 'Láser refractivo que rebota en cadena entre enemigos cercanos.',
      lvDesc: [
        'Rebota entre 3 objetivos cercanos.',
        '+1 rebote y +25% daño.',
        '+1 rebote y mayor alcance de salto.',
        '+35% daño y menor enfriamiento.',
        '+2 rebotes (7 objetivos) y daño masivo.',
      ],
      passiveSynergy: 'crit_core',
      evolutionId: 'stellar_prism',
    },
    frag_cannon: {
      id: 'frag_cannon',
      name: 'Cañón de Fragmentación',
      category: 'Proyectiles',
      color: '#fbbf24',
      desc: 'Cono corto de metralla espacial con fuerte retroceso.',
      lvDesc: [
        'Dispara 5 fragmentos en abanico.',
        '+2 fragmentos y más empuje.',
        '+30% daño y menor enfriamiento.',
        '+2 fragmentos y mayor alcance.',
        '+3 fragmentos con gran potencia de choque.',
      ],
      passiveSynergy: 'reactive_armor',
      evolutionId: 'shrapnel_supernova',
    },
    graviton_boomerang: {
      id: 'graviton_boomerang',
      name: 'Búmeran de Gravitones',
      category: 'Proyectiles',
      color: '#34d399',
      desc: 'Discos giratorios que salen y regresan cortando todo a su paso.',
      lvDesc: [
        'Lanza 1 disco gravitatorio perforante.',
        '+25% daño y mayor radio de corte.',
        '+1 disco en dirección opuesta.',
        '+35% daño y recarga más rápida.',
        '+1 disco (3 totales) con gran alcance.',
      ],
      passiveSynergy: 'ion_thrusters',
      evolutionId: 'chrono_glaives',
    },
    orbital_saws: {
      id: 'orbital_saws',
      name: 'Satélites Orbitales',
      category: 'Control de Área',
      color: '#00f5ff',
      desc: 'Cuchillas orbitales que dañan enemigos y destruyen proyectiles pequeños.',
      lvDesc: [
        '2 satélites protectores alrededor de la nave.',
        '+1 satélite y +20% velocidad de giro.',
        '+30% daño y mayor radio orbital.',
        '+1 satélite y mayor tamaño de hoja.',
        '+2 satélites (6 totales) y corte letal.',
      ],
      passiveSynergy: 'regen_shield',
      evolutionId: 'dyson_ring',
    },
    emp_pulse: {
      id: 'emp_pulse',
      name: 'Pulso EMP',
      category: 'Control de Área',
      color: '#38bdf8',
      desc: 'Onda expansiva periódica que daña, empuja y ralentiza un 45%.',
      lvDesc: [
        'Onda radial con ralentización del 45%.',
        '+25% radio y +25% daño.',
        '-18% enfriamiento y mayor empuje.',
        '+35% daño y mayor duración del slow.',
        '+25% radio masivo y recarga rápida.',
      ],
      passiveSynergy: 'reactive_armor',
      evolutionId: 'aegis_nova',
    },
    antimatter_mines: {
      id: 'antimatter_mines',
      name: 'Minas de Antimateria',
      category: 'Control de Área',
      color: '#ff3b7f',
      desc: 'Despliega minas de proximidad en tu estela con explosión masiva.',
      lvDesc: [
        'Deja 1 mina explosiva tras la nave.',
        '+25% radio de detonación y +25% daño.',
        'Suelta 2 minas con menor recarga.',
        '+35% daño y mayor sensibilidad.',
        'Suelta 3 minas de gran calibre.',
      ],
      passiveSynergy: 'amp_lenses',
      evolutionId: 'singularity_mines',
    },
    singularity: {
      id: 'singularity',
      name: 'Singularidad',
      category: 'Control de Área',
      color: '#a855f7',
      desc: 'Crea un micro agujero negro que atrae enemigos 2,6 s y luego implota.',
      lvDesc: [
        'Vórtice atractor con implosión final.',
        '+25% radio y mayor fuerza gravitatoria.',
        '+35% daño de implosión y menor recarga.',
        '+25% duración y +20% radio.',
        'Lanza 2 singularidades simultáneas.',
      ],
      passiveSynergy: 'amp_lenses',
      evolutionId: 'collapsed_quasar',
    },
    tesla_storm: {
      id: 'tesla_storm',
      name: 'Tormenta de Tesla',
      category: 'Control de Área',
      color: '#60a5fa',
      desc: 'Descargas eléctricas que golpean enemigos al azar y saltan a cercanos.',
      lvDesc: [
        '2 rayos con 2 saltos cada uno.',
        '+1 rayo y +25% daño.',
        '+1 salto y menor enfriamiento.',
        '+1 rayo y mayor alcance.',
        '+1 rayo, +1 salto y alto voltaje.',
      ],
      passiveSynergy: 'dark_magnet',
      evolutionId: 'magnetic_tempest',
    },
    plasma_trail: {
      id: 'plasma_trail',
      name: 'Estela de Plasma',
      category: 'Control de Área',
      color: '#fb923c',
      desc: 'Deja fuego estelar al moverte y un destello ardiente al hacer Dash.',
      lvDesc: [
        'Nodos de plasma ardiente al moverte.',
        '+25% daño y mayor radio de llama.',
        '+30% duración de la estela.',
        '+35% daño y mayor explosión al hacer Dash.',
        'Estela ancha de altísima temperatura.',
      ],
      passiveSynergy: 'overclock_reactor',
      evolutionId: 'solar_wake',
    },
    interceptor_drones: {
      id: 'interceptor_drones',
      name: 'Drones Interceptores',
      category: 'Drones y Tecnología',
      color: '#fbbf24',
      desc: 'Mini-naves aliadas que persiguen enemigos y disparan ráfagas.',
      lvDesc: [
        'Despliega 1 dron autónomo de combate.',
        '+1 dron y +20% daño.',
        'Ráfagas más rápidas y mayor alcance.',
        '+1 dron (3 totales) y +30% daño.',
        '+1 dron y fuego constante preciso.',
      ],
      passiveSynergy: 'ion_thrusters',
      evolutionId: 'phantom_fleet',
    },
    beacon_turret: {
      id: 'beacon_turret',
      name: 'Torretas Baliza',
      category: 'Drones y Tecnología',
      color: '#34d399',
      desc: 'Despliega torretas fijas en el espacio que protegen un sector.',
      lvDesc: [
        'Hasta 2 torretas láser simultáneas.',
        '+1 torreta y +25% daño.',
        'Cadencia más rápida y mayor duración.',
        '+1 torreta (4 totales) y +30% daño.',
        '+1 torreta y láseres de largo alcance.',
      ],
      passiveSynergy: 'replication_battery',
      evolutionId: 'orbital_citadel',
    },
    harvester_probe: {
      id: 'harvester_probe',
      name: 'Sonda Recolectora',
      category: 'Drones y Tecnología',
      color: '#2dd4bf',
      desc: 'Dron veloz que recoge cristales y botiquines mientras electrocuta enemigos.',
      lvDesc: [
        '1 sonda que recolecta XP y daña cerca.',
        'Mayor radio de búsqueda y velocidad.',
        '+30% daño de arco eléctrico.',
        '+1 sonda recolectora (2 totales).',
        'Recolección ultrarrápida y arco potente.',
      ],
      passiveSynergy: 'dark_magnet',
      evolutionId: 'quantum_swarm',
    },
  };

  const PASSIVES = {
    overclock_reactor: {
      id: 'overclock_reactor',
      name: 'Reactor Sobrecargado',
      color: '#38bdf8',
      desc: '-10% enfriamiento de todas las armas por nivel.',
      lvDesc: '-10% enfriamiento global.',
      synergyWeapon: 'railgun',
      synergyWeapons: ['railgun', 'plasma_trail'],
    },
    replication_battery: {
      id: 'replication_battery',
      name: 'Batería de Replicación',
      color: '#ff7a18',
      desc: '+1 proyectil en niveles 1, 3 y 5, y +8% daño por nivel.',
      lvDesc: '+8% daño (+1 proyectil en NV 1, 3 y 5).',
      synergyWeapon: 'missile_swarm',
      synergyWeapons: ['missile_swarm', 'beacon_turret'],
    },
    amp_lenses: {
      id: 'amp_lenses',
      name: 'Lentes de Amplificación',
      color: '#a855f7',
      desc: '+16% tamaño de área y proyectiles por nivel.',
      lvDesc: '+16% área y tamaño de proyectiles.',
      synergyWeapon: 'singularity',
      synergyWeapons: ['singularity', 'antimatter_mines'],
    },
    dark_magnet: {
      id: 'dark_magnet',
      name: 'Imán de Materia Oscura',
      color: '#60a5fa',
      desc: '+45% radio de recolección y +8% XP por nivel.',
      lvDesc: '+45% imán y +8% ganancia de XP.',
      synergyWeapon: 'tesla_storm',
      synergyWeapons: ['tesla_storm', 'harvester_probe'],
    },
    regen_shield: {
      id: 'regen_shield',
      name: 'Escudo Regenerativo',
      color: '#00f5ff',
      desc: '+25 escudo máximo y recarga más rápida por nivel.',
      lvDesc: '+25 escudo máx. y +18% regeneración.',
      synergyWeapon: 'orbital_saws',
      synergyWeapons: ['orbital_saws'],
    },
    ion_thrusters: {
      id: 'ion_thrusters',
      name: 'Propulsores de Iones',
      color: '#fbbf24',
      desc: '+10% velocidad de movimiento y -12% enfriamiento del Dash por nivel.',
      lvDesc: '+10% velocidad y -12% recarga Dash.',
      synergyWeapon: 'interceptor_drones',
      synergyWeapons: ['interceptor_drones', 'graviton_boomerang'],
    },
    crit_core: {
      id: 'crit_core',
      name: 'Núcleo Crítico',
      color: '#fde047',
      desc: '+9% probabilidad crítica y +20% multiplicador crítico por nivel.',
      lvDesc: '+9% Prob. Crítico y +20% Daño Crítico.',
      synergyWeapon: 'plasma_twin',
      synergyWeapons: ['plasma_twin', 'prismatic_beam'],
    },
    reactive_armor: {
      id: 'reactive_armor',
      name: 'Blindaje Reactivo',
      color: '#ff3b7f',
      desc: '+25 HP máx., -6% daño recibido y nova reactiva al recibir golpes.',
      lvDesc: '+25 HP máx., -6% daño recibido y nova reactiva.',
      synergyWeapon: 'emp_pulse',
      synergyWeapons: ['emp_pulse', 'frag_cannon'],
    },
  };

  const EVOLUTIONS = {
    plasma_hyper: {
      id: 'plasma_hyper',
      baseWeapon: 'plasma_twin',
      passive: 'crit_core',
      name: 'Tormenta de Hiperplasma',
      color: '#fde047',
      desc: 'Torrente perforante de plasma hipercargado con golpes críticos devastadores.',
    },
    hypernova_cannon: {
      id: 'hypernova_cannon',
      baseWeapon: 'railgun',
      passive: 'overclock_reactor',
      name: 'Cañón Hipernova',
      color: '#38bdf8',
      desc: 'Haz colosal doble que deja un corredor de plasma incandescente durante 2,5 s.',
    },
    supernova_rain: {
      id: 'supernova_rain',
      baseWeapon: 'missile_swarm',
      passive: 'replication_battery',
      name: 'Lluvia de Supernovas',
      color: '#ff7a18',
      desc: 'Bombardeo teledirigido cuyas ojivas se dividen en 3 mini-bombas al detonar.',
    },
    dyson_ring: {
      id: 'dyson_ring',
      baseWeapon: 'orbital_saws',
      passive: 'regen_shield',
      name: 'Anillo de Dyson',
      color: '#fbbf24',
      desc: 'Aro continuo de energía solar que desintegra enemigos y proyectiles al contacto.',
    },
    aegis_nova: {
      id: 'aegis_nova',
      baseWeapon: 'emp_pulse',
      passive: 'reactive_armor',
      name: 'Nova de Aegis',
      color: '#00f5ff',
      desc: 'Doble onda expansiva masiva que restaura escudo por cada enemigo golpeado.',
    },
    collapsed_quasar: {
      id: 'collapsed_quasar',
      baseWeapon: 'singularity',
      passive: 'amp_lenses',
      name: 'Quásar Colapsado',
      color: '#c084fc',
      desc: 'Agujero negro gigante que además dispara dos haces gamma giratorios.',
    },
    magnetic_tempest: {
      id: 'magnetic_tempest',
      baseWeapon: 'tesla_storm',
      passive: 'dark_magnet',
      name: 'Tempestad Magnética',
      color: '#60a5fa',
      desc: 'Tormenta rápida multicadena que atrae cristales de XP hacia tu nave al impactar.',
    },
    phantom_fleet: {
      id: 'phantom_fleet',
      baseWeapon: 'interceptor_drones',
      passive: 'ion_thrusters',
      name: 'Flota Fantasma',
      color: '#e879f9',
      desc: 'Drones espectrales ultrarrápidos que hacen embestidas críticas perforantes y disparan sin cesar.',
    },
    // 7 nuevas evoluciones v2.0 (15/15 armas evolucionables!)
    stellar_prism: {
      id: 'stellar_prism',
      baseWeapon: 'prismatic_beam',
      passive: 'crit_core',
      name: 'Prisma Estelar',
      color: '#e879f9',
      desc: 'Dispara 2 cadenas arcoíris simultáneas de hasta 10 rebotes con crítico potenciado.',
    },
    shrapnel_supernova: {
      id: 'shrapnel_supernova',
      baseWeapon: 'frag_cannon',
      passive: 'reactive_armor',
      name: 'Supernova de Metralla',
      color: '#fbbf24',
      desc: 'Nova de metralla en 360° de gran alcance, perforación y enorme empuje.',
    },
    chrono_glaives: {
      id: 'chrono_glaives',
      baseWeapon: 'graviton_boomerang',
      passive: 'ion_thrusters',
      name: 'Guja Crónica',
      color: '#34d399',
      desc: '4 gujas hiperveloces doradas-esmeralda que cortan y ralentizan a las hordas.',
    },
    singularity_mines: {
      id: 'singularity_mines',
      baseWeapon: 'antimatter_mines',
      passive: 'amp_lenses',
      name: 'Minas de Singularidad',
      color: '#ff3b7f',
      desc: 'Al detonar crean una mini-singularidad que absorbe y destruye enemigos cercanos.',
    },
    solar_wake: {
      id: 'solar_wake',
      baseWeapon: 'plasma_trail',
      passive: 'overclock_reactor',
      name: 'Estela Solar',
      color: '#fde047',
      desc: 'Rastro solar gigante de altísimo daño y nova incendiaria masiva al hacer Dash.',
    },
    orbital_citadel: {
      id: 'orbital_citadel',
      baseWeapon: 'beacon_turret',
      passive: 'replication_battery',
      name: 'Ciudadela Orbital',
      color: '#34d399',
      desc: 'Fortalezas gemelas que disparan ráfagas triples perforantes a gran velocidad.',
    },
    quantum_swarm: {
      id: 'quantum_swarm',
      baseWeapon: 'harvester_probe',
      passive: 'dark_magnet',
      name: 'Enjambre Cuántico',
      color: '#2dd4bf',
      desc: '3 sondas ultrarrápidas con enorme radio magnético y rayos eléctricos encadenados.',
    },
  };

  const WEAPON_LIST = Object.values(WEAPONS);
  const PASSIVE_LIST = Object.values(PASSIVES);
  const EVOLUTION_LIST = Object.values(EVOLUTIONS);

  function getWeaponDef(id) {
    return WEAPONS[id] || null;
  }

  function getPassiveDef(id) {
    return PASSIVES[id] || null;
  }

  function getEvolutionDef(id) {
    return EVOLUTIONS[id] || null;
  }

  function getAnyDef(id) {
    return WEAPONS[id] || PASSIVES[id] || EVOLUTIONS[id] || (VV.config && VV.config.getRelicById(id)) || null;
  }

  function pointToSegDistSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }

  function fireBeamDamage(engine, x1, y1, x2, y2, radius, dmg, weaponId, color, knockback = 0, piercing = true) {
    const minX = Math.min(x1, x2) - radius;
    const maxX = Math.max(x1, x2) + radius;
    const minY = Math.min(y1, y2) - radius;
    const maxY = Math.max(y1, y2) + radius;
    const dirLen = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / dirLen;
    const uy = (y2 - y1) / dirLen;
    const targets = engine.collectHitTargetsInBox(minX, minY, maxX, maxY);
    const hitBosses = new Set();
    for (const t of targets) {
      const rSum = radius + t.radius;
      if (pointToSegDistSq(t.x, t.y, x1, y1, x2, y2) <= rSum * rSum) {
        if (t.isSegment) {
          if (hitBosses.has(t.boss)) continue;
          hitBosses.add(t.boss);
        }
        engine.damageEnemy(t.enemy, dmg, weaponId, {
          piercing,
          knockX: ux * knockback,
          knockY: uy * knockback,
          hitAngle: Math.atan2(uy, ux),
          hitX: t.x,
          hitY: t.y,
        });
      }
    }
    void color;
  }

  function triggerWeaponFire(engine, slot, isEcho = false) {
    const id = slot.id;
    const lv = slot.level;
    const evo = Boolean(slot.evolved);
    const stats = engine.stats;
    const p = engine.player;
    const area = stats.areaMult;
    const extraProj = stats.extraProjectiles;
    const dmgBase = stats.dmgMult;

    let cdReturn = 1;

    switch (id) {
      case 'plasma_twin': {
        const angle = engine.getAimAngle();
        const perpX = -Math.sin(angle);
        const perpY = Math.cos(angle);
        const count = (evo ? 5 : (lv >= 5 ? 4 : lv >= 3 ? 3 : 2)) + extraProj;
        const speed = evo ? 790 : 660;
        const dmg = (evo ? 30 : 14 * (1 + (lv - 1) * 0.25)) * dmgBase;
        const pierce = evo ? 3 : (lv >= 4 ? 2 : 1);
        const spacing = evo ? 9 : 11;
        for (let i = 0; i < count; i++) {
          const offset = (i - (count - 1) / 2) * spacing;
          const spread = evo ? (i - (count - 1) / 2) * 0.04 : (count > 2 ? (i - (count - 1) / 2) * 0.035 : 0);
          const a = angle + spread;
          engine.projectiles.push({
            kind: 'plasma',
            weaponId: id,
            x: p.x + Math.cos(angle) * 16 + perpX * offset,
            y: p.y + Math.sin(angle) * 16 + perpY * offset,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            radius: (evo ? 6.5 : 4.5) * area,
            dmg,
            life: 1.45,
            pierce,
            color: evo ? '#fde047' : '#00f5ff',
            critBonus: evo ? 0.25 : 0,
            knockback: 35,
            hitIds: new Map(),
          });
        }
        VV.audio.play('plasma');
        cdReturn = evo ? 0.14 : Math.max(0.2, 0.38 - (lv - 1) * 0.035);
        break;
      }

      case 'railgun': {
        const target = engine.findNearestEnemy(p.x, p.y, 780);
        const angle = target ? Math.atan2(target.y - p.y, target.x - p.x) : p.angle;
        const range = 760 * Math.min(1.45, area * 0.5 + 0.5);
        const lines = evo ? 2 : (lv >= 5 ? 2 : 1);
        const perpX = -Math.sin(angle);
        const perpY = Math.cos(angle);
        const beamRadius = (evo ? 22 : (10 + lv * 2.5)) * area;
        const dmg = (evo ? 105 : 42 * (1 + (lv - 1) * 0.34)) * dmgBase;

        for (let i = 0; i < lines; i++) {
          const off = lines === 1 ? 0 : (i === 0 ? -13 : 13);
          const x1 = p.x + perpX * off + Math.cos(angle) * 14;
          const y1 = p.y + perpY * off + Math.sin(angle) * 14;
          const x2 = x1 + Math.cos(angle) * range;
          const y2 = y1 + Math.sin(angle) * range;
          fireBeamDamage(engine, x1, y1, x2, y2, beamRadius, dmg, id, evo ? '#fde047' : '#38bdf8', 95, true);
          engine.particles.beam(x1, y1, x2, y2, evo ? '#00f5ff' : '#38bdf8', evo ? 14 : 6 + lv, evo ? 0.28 : 0.18, false);
          if (evo) {
            engine.hazards.push({
              kind: 'rail_corridor',
              weaponId: id,
              x1, y1, x2, y2,
              radius: beamRadius * 0.9,
              dmg: 22 * dmgBase,
              life: 2.5,
              maxLife: 2.5,
              tickTimer: 0.12,
              color: '#00f5ff',
            });
          }
        }
        engine.addShake(evo ? 6 : 3);
        VV.audio.play('railgun');
        cdReturn = evo ? 1.15 : Math.max(1.1, 2.05 - (lv - 1) * 0.19);
        break;
      }

      case 'missile_swarm': {
        const count = (evo ? 6 : 2 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0) + (lv >= 5 ? 2 : 0)) + extraProj;
        const dmg = (evo ? 52 : 28 * (1 + (lv - 1) * 0.26)) * dmgBase;
        const blastR = (evo ? 86 : 56 + (lv - 1) * 8) * area;
        for (let i = 0; i < count; i++) {
          const a = p.angle + Math.PI + (Math.random() - 0.5) * 2.2;
          const speed = evo ? 380 : 310 + lv * 18;
          engine.projectiles.push({
            kind: 'missile',
            weaponId: id,
            x: p.x + Math.cos(a) * 14,
            y: p.y + Math.sin(a) * 14,
            vx: Math.cos(a) * speed * 0.7,
            vy: Math.sin(a) * speed * 0.7,
            speed,
            radius: 5.5,
            blastR,
            dmg,
            life: 2.9,
            pierce: 1,
            color: evo ? '#fbbf24' : '#ff7a18',
            cluster: evo,
            hitIds: new Map(),
          });
        }
        VV.audio.play('missile');
        cdReturn = evo ? 1.55 : Math.max(1.45, 2.4 - (lv - 1) * 0.2);
        break;
      }

      case 'prismatic_beam': {
        const chains = evo ? 2 : 1;
        const maxBounces = evo ? 10 : (2 + lv + (lv >= 5 ? 2 : 0) + Math.floor(extraProj * 0.5));
        const bounceRange = (evo ? 320 : (210 + lv * 22)) * Math.min(1.45, area * 0.4 + 0.6);
        const dmg = (evo ? 42 : 26 * (1 + (lv - 1) * 0.28)) * dmgBase;
        const colors = ['#e879f9', '#00f5ff', '#fbbf24', '#34d399', '#ff3b7f'];
        let firedAny = false;
        const startExcluded = new Set();
        for (let ch = 0; ch < chains; ch++) {
          const visited = new Set();
          let cx = p.x;
          let cy = p.y;
          let cur = engine.findNearestEnemy(cx, cy, 500, startExcluded) || engine.findNearestEnemy(cx, cy, 500);
          if (!cur) break;
          startExcluded.add(cur);
          firedAny = true;
          let bounces = 0;
          while (cur && bounces < maxBounces) {
            visited.add(cur);
            engine.particles.beam(cx, cy, cur.x, cur.y, colors[(bounces + ch * 2) % colors.length], evo ? 6 : 4.5, evo ? 0.24 : 0.2, false);
            if (evo) engine.particles.burst(cur.x, cur.y, colors[bounces % colors.length], 4, 85, 2.4, 0.22);
            engine.damageEnemy(cur, dmg * Math.pow(evo ? 0.98 : 0.95, bounces), id, {
              piercing: true,
              critBonus: evo ? 0.25 : 0,
              hitX: cur.x,
              hitY: cur.y,
            });
            cx = cur.x;
            cy = cur.y;
            cur = engine.findNearestEnemy(cx, cy, bounceRange, visited);
            bounces++;
          }
        }
        if (!firedAny) return 0.35;
        VV.audio.play('zap');
        cdReturn = evo ? 0.72 : Math.max(0.75, 1.35 - (lv - 1) * 0.14);
        break;
      }

      case 'frag_cannon': {
        const angle = engine.getAimAngle();
        const pellets = evo ? (20 + extraProj * 2) : (5 + (lv >= 2 ? 2 : 0) + (lv >= 4 ? 2 : 0) + (lv >= 5 ? 3 : 0) + extraProj * 2);
        const dmg = (evo ? 32 : 13 * (1 + (lv - 1) * 0.26)) * dmgBase;
        const speed = evo ? 640 : 560;
        for (let i = 0; i < pellets; i++) {
          const a = evo
            ? (i / pellets) * Math.PI * 2 + (Math.random() - 0.5) * 0.08
            : angle + (pellets === 1 ? 0 : (i / (pellets - 1) - 0.5)) * 0.78 + (Math.random() - 0.5) * 0.08;
          engine.projectiles.push({
            kind: 'frag',
            weaponId: id,
            x: p.x + Math.cos(a) * 14,
            y: p.y + Math.sin(a) * 14,
            vx: Math.cos(a) * (speed * (0.88 + Math.random() * 0.26)),
            vy: Math.sin(a) * (speed * (0.88 + Math.random() * 0.26)),
            radius: (evo ? 5.5 : 4) * area,
            dmg,
            life: evo ? 0.68 : 0.42 * (1 + (lv >= 4 ? 0.25 : 0)),
            pierce: evo ? 5 : 2,
            color: evo ? '#ff7a18' : '#fbbf24',
            knockback: evo ? 300 : (180 + lv * 25),
            hitIds: new Map(),
          });
        }
        if (evo) engine.particles.ring(p.x, p.y, 145 * area, '#fbbf24', 0.3, 4);
        engine.addShake(evo ? 4.2 : 2.2);
        VV.audio.play('plasma');
        cdReturn = evo ? 0.74 : Math.max(0.65, 1.12 - (lv - 1) * 0.1);
        break;
      }

      case 'graviton_boomerang': {
        const count = (evo ? 4 : (lv >= 5 ? 3 : lv >= 3 ? 2 : 1)) + extraProj;
        const baseTarget = engine.findNearestEnemy(p.x, p.y, 520);
        const baseAngle = baseTarget ? Math.atan2(baseTarget.y - p.y, baseTarget.x - p.x) : p.angle;
        const dmg = (evo ? 52 : 28 * (1 + (lv - 1) * 0.3)) * dmgBase;
        const outTime = evo ? 0.76 : 0.52 + lv * 0.05;
        for (let i = 0; i < count; i++) {
          const a = baseAngle + (i * Math.PI * 2) / count;
          const speed = evo ? 520 : 420;
          engine.projectiles.push({
            kind: 'boomerang',
            weaponId: id,
            x: p.x,
            y: p.y,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            speed,
            spin: 0,
            radius: (evo ? 24 : 15 + lv * 1.6) * area,
            dmg,
            age: 0,
            outTime,
            life: outTime * 2.6,
            pierce: 999,
            color: evo ? '#fde047' : '#34d399',
            slowDur: evo ? 2.0 : 0,
            knockback: evo ? 110 : 70,
            hitIds: new Map(),
          });
        }
        VV.audio.play('plasma');
        cdReturn = evo ? 1.05 : Math.max(1.05, 1.75 - (lv - 1) * 0.16);
        break;
      }

      case 'emp_pulse': {
        const radius = (evo ? 245 : 138 + (lv - 1) * 24) * area;
        const dmg = (evo ? 68 : 26 * (1 + (lv - 1) * 0.28)) * dmgBase;
        const slowDur = evo ? 3.2 : 2.0 + lv * 0.25;
        const triggerPulse = (rMult, color) => {
          const r = radius * rMult;
          engine.particles.ring(p.x, p.y, r, color, evo ? 0.5 : 0.38, evo ? 6 : 4);
          const targets = engine.queryEnemies(p.x, p.y, r + 40);
          let hits = 0;
          for (const e of targets) {
            const d = Math.hypot(e.x - p.x, e.y - p.y);
            if (d <= r + e.radius) {
              const nx = d > 1 ? (e.x - p.x) / d : 1;
              const ny = d > 1 ? (e.y - p.y) / d : 0;
              engine.damageEnemy(e, dmg, id, {
                piercing: true,
                knockX: nx * (220 + lv * 20),
                knockY: ny * (220 + lv * 20),
                hitX: e.x,
                hitY: e.y,
              });
              e.slowTimer = Math.max(e.slowTimer || 0, slowDur);
              hits++;
            }
          }
          if (evo && hits > 0) {
            const restored = Math.min(28, hits * 1.6);
            p.shield = Math.min(stats.maxShield, p.shield + restored);
          }
        };
        triggerPulse(1, evo ? '#00f5ff' : '#38bdf8');
        if (evo) {
          engine.delayedActions.push({ timer: 0.22, fn: () => triggerPulse(1.12, '#a855f7') });
        }
        engine.addShake(evo ? 6 : 3.5);
        VV.audio.play('emp');
        cdReturn = evo ? 2.65 : Math.max(2.1, 3.6 - (lv - 1) * 0.32);
        break;
      }

      case 'antimatter_mines': {
        const count = (evo ? 3 : (lv >= 5 ? 3 : lv >= 3 ? 2 : 1)) + Math.floor(extraProj * 0.5);
        const dmg = (evo ? 92 : 54 * (1 + (lv - 1) * 0.3)) * dmgBase;
        const blastR = (evo ? 128 : 84 + (lv - 1) * 14) * area;
        for (let i = 0; i < count; i++) {
          const jitterA = p.angle + Math.PI + (Math.random() - 0.5) * 1.2;
          const dist = i === 0 ? 12 : 28 + Math.random() * 18;
          engine.hazards.push({
            kind: 'mine',
            weaponId: id,
            x: p.x + Math.cos(jitterA) * dist,
            y: p.y + Math.sin(jitterA) * dist,
            radius: (evo ? 14 : 11) * Math.min(1.5, area),
            triggerR: (evo ? 52 : 36 + lv * 5) * area,
            blastR,
            dmg,
            armTimer: 0.3,
            life: 16,
            maxLife: 16,
            color: evo ? '#c084fc' : '#ff3b7f',
            spawnSingularity: evo,
          });
        }
        if (engine.hazards.length > 65) {
          const idx = engine.hazards.findIndex((h) => h.kind === 'mine');
          if (idx >= 0) engine.hazards.splice(idx, 1);
        }
        cdReturn = evo ? 1.45 : Math.max(1.25, 2.25 - (lv - 1) * 0.24);
        break;
      }

      case 'singularity': {
        const count = evo ? 1 : (lv >= 5 ? 2 : 1);
        const radius = (evo ? 170 : 95 + (lv - 1) * 16) * area;
        const dur = evo ? 4.2 : 2.6 + (lv >= 4 ? 0.65 : 0);
        const implosionDmg = (evo ? 155 : 64 * (1 + (lv - 1) * 0.34)) * dmgBase;
        for (let i = 0; i < count; i++) {
          const target = engine.findRandomEnemyNear(p.x, p.y, 420);
          let tx;
          let ty;
          if (target) {
            tx = target.x + (i === 1 ? 85 : 0);
            ty = target.y + (i === 1 ? -55 : 0);
          } else {
            const a = p.angle + (i === 1 ? 0.8 : 0);
            tx = p.x + Math.cos(a) * 170;
            ty = p.y + Math.sin(a) * 170;
          }
          engine.hazards.push({
            kind: evo ? 'quasar' : 'singularity',
            weaponId: id,
            x: tx,
            y: ty,
            radius,
            pullStrength: evo ? 195 : 145 + lv * 14,
            dotDmg: (evo ? 32 : 14 + lv * 4) * dmgBase,
            implosionDmg,
            life: dur,
            maxLife: dur,
            tickTimer: 0.2,
            gammaAngle: Math.random() * Math.PI * 2,
            color: evo ? '#c084fc' : '#a855f7',
          });
        }
        cdReturn = evo ? 4.8 : Math.max(3.1, 4.9 - (lv - 1) * 0.36);
        break;
      }

      case 'tesla_storm': {
        const strikes = (evo ? 6 : 2 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0) + (lv >= 5 ? 1 : 0)) + extraProj;
        const chains = evo ? 4 : 2 + (lv >= 3 ? 1 : 0) + (lv >= 5 ? 1 : 0);
        const dmg = (evo ? 46 : 24 * (1 + (lv - 1) * 0.25)) * dmgBase;
        const range = (390 + lv * 26) * Math.min(1.4, area * 0.35 + 0.65);
        for (let i = 0; i < strikes; i++) {
          let target = engine.findRandomEnemyNear(p.x, p.y, range);
          if (!target) break;
          const visited = new Set();
          let sx = target.x + (Math.random() - 0.5) * 32;
          let sy = target.y - 120;
          for (let c = 0; c <= chains && target; c++) {
            visited.add(target);
            engine.particles.beam(sx, sy, target.x, target.y, evo ? '#00f5ff' : '#60a5fa', evo ? 5 : 3.5, 0.2, true);
            engine.particles.burst(target.x, target.y, '#60a5fa', 4, 90, 2.6, 0.24);
            engine.damageEnemy(target, dmg * Math.pow(0.88, c), id, { piercing: true, hitX: target.x, hitY: target.y });
            if (evo) engine.pullNearbyGems(target.x, target.y, 175 * area);
            sx = target.x;
            sy = target.y;
            target = engine.findNearestEnemy(sx, sy, 145 * area, visited);
          }
        }
        VV.audio.play('zap');
        cdReturn = evo ? 0.92 : Math.max(1.15, 1.95 - (lv - 1) * 0.18);
        break;
      }

      case 'beacon_turret': {
        const maxTurrets = Math.min(8, (evo ? 5 : 2 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0) + (lv >= 5 ? 1 : 0)) + (engine.ship.extraSummons || 0));
        if (engine.turrets.length >= maxTurrets) engine.turrets.shift();
        const a = Math.random() * Math.PI * 2;
        const tx = p.x + Math.cos(a) * 36;
        const ty = p.y + Math.sin(a) * 36;
        engine.turrets.push({
          weaponId: id,
          x: tx,
          y: ty,
          angle: 0,
          fireCd: 0.2,
          life: evo ? 32 : 16 + lv * 3,
          maxLife: evo ? 32 : 16 + lv * 3,
          level: lv,
          evolved: evo,
        });
        engine.particles.ring(tx, ty, evo ? 48 : 34, '#34d399', 0.28, 2);
        cdReturn = evo ? 2.6 : Math.max(2.8, 4.6 - (lv - 1) * 0.35);
        break;
      }

      default:
        return 1;
    }

    // Temporal Echo Relic: every 5th active weapon fire echoes once free!
    if (!isEcho && engine.hasRelic && engine.hasRelic('temporal_echo')) {
      engine.weaponFireCounter = (engine.weaponFireCounter || 0) + 1;
      if (engine.weaponFireCounter % 5 === 0) {
        engine.delayedActions.push({
          timer: 0.13,
          fn: () => {
            if (engine.mode === 'playing') triggerWeaponFire(engine, slot, true);
          },
        });
      }
    }

    return cdReturn;
  }

  function updateOrbitals(engine, slot, dt) {
    const p = engine.player;
    const lv = slot.level;
    const evo = Boolean(slot.evolved);
    const stats = engine.stats;
    const area = stats.areaMult;
    const dmg = (evo ? 42 : 16 * (1 + (lv - 1) * 0.28)) * stats.dmgMult;

    if (!slot.state) slot.state = { angle: 0, hitMap: new Map() };
    const st = slot.state;
    const rotSpeed = evo ? 4.2 : 2.35 + (lv - 1) * 0.28;
    st.angle += rotSpeed * dt;

    for (const [key, t] of st.hitMap) {
      if (t - dt <= 0) st.hitMap.delete(key);
      else st.hitMap.set(key, t - dt);
    }

    const orbitRadius = (evo ? 96 : 68 + (lv >= 3 ? 16 : 0)) * Math.min(1.55, area * 0.55 + 0.45);
    const bladeCount = evo ? 8 : Math.min(8, 2 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0) + (lv >= 5 ? 2 : 0) + stats.extraProjectiles);
    const bladeR = (evo ? 18 : 11 + (lv >= 4 ? 3 : 0)) * Math.min(1.5, area * 0.5 + 0.5);

    engine.orbitalsView = {
      x: p.x,
      y: p.y,
      radius: orbitRadius,
      count: bladeCount,
      angle: st.angle,
      bladeR,
      evolved: evo,
      color: evo ? '#fbbf24' : '#00f5ff',
    };

    if (evo) {
      const bandInner = orbitRadius - 22;
      const bandOuter = orbitRadius + 24;
      const targets = engine.queryEnemies(p.x, p.y, bandOuter + 35);
      for (const e of targets) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d + e.radius >= bandInner && d - e.radius <= bandOuter) {
          if (!st.hitMap.has(e)) {
            st.hitMap.set(e, 0.22);
            engine.damageEnemy(e, dmg, slot.id, { piercing: true, hitX: e.x, hitY: e.y });
          }
        }
      }
      for (let i = engine.enemyBullets.length - 1; i >= 0; i--) {
        const b = engine.enemyBullets[i];
        const d = Math.hypot(b.x - p.x, b.y - p.y);
        if (Math.abs(d - orbitRadius) < 22 + b.radius) {
          engine.particles.burst(b.x, b.y, '#fbbf24', 3, 70, 2.2, 0.2);
          engine.enemyBullets.splice(i, 1);
        }
      }
    } else {
      for (let i = 0; i < bladeCount; i++) {
        const a = st.angle + (i * Math.PI * 2) / bladeCount;
        const bx = p.x + Math.cos(a) * orbitRadius;
        const by = p.y + Math.sin(a) * orbitRadius;
        const targets = engine.queryEnemies(bx, by, bladeR + 30);
        for (const e of targets) {
          const d = Math.hypot(e.x - bx, e.y - by);
          if (d <= bladeR + e.radius && !st.hitMap.has(e)) {
            st.hitMap.set(e, 0.34);
            const nx = d > 1 ? (e.x - bx) / d : Math.cos(a);
            const ny = d > 1 ? (e.y - by) / d : Math.sin(a);
            engine.damageEnemy(e, dmg, slot.id, {
              piercing: true,
              knockX: nx * 110,
              knockY: ny * 110,
              hitX: e.x,
              hitY: e.y,
            });
          }
        }
        for (let bi = engine.enemyBullets.length - 1; bi >= 0; bi--) {
          const b = engine.enemyBullets[bi];
          if (b.large) continue;
          const d = Math.hypot(b.x - bx, b.y - by);
          if (d <= bladeR + b.radius + 3) {
            engine.particles.burst(b.x, b.y, '#00f5ff', 3, 75, 2, 0.18);
            engine.enemyBullets.splice(bi, 1);
          }
        }
      }
    }
  }

  function updatePlasmaTrail(engine, slot, dt) {
    const p = engine.player;
    const lv = slot.level;
    const evo = Boolean(slot.evolved);
    if (!slot.state) slot.state = { dropTimer: 0, lastX: p.x, lastY: p.y };
    const st = slot.state;
    st.dropTimer -= dt;
    const moved = Math.hypot(p.x - st.lastX, p.y - st.lastY);
    if (st.dropTimer <= 0 && moved > 14) {
      st.dropTimer = evo ? 0.065 : Math.max(0.08, 0.15 - lv * 0.012);
      st.lastX = p.x;
      st.lastY = p.y;
      const area = engine.stats.areaMult;
      const dur = evo ? 4.4 : (2.1 + (lv >= 3 ? 0.9 : 0) + lv * 0.18);
      engine.hazards.push({
        kind: 'plasma_node',
        weaponId: slot.id,
        x: p.x,
        y: p.y,
        radius: (evo ? 42 : (20 + lv * 3.5)) * area,
        dmg: (evo ? 38 : (13 * (1 + (lv - 1) * 0.3))) * engine.stats.dmgMult,
        life: dur,
        maxLife: dur,
        tickTimer: 0.2,
        color: evo ? '#fde047' : '#fb923c',
      });
      if (engine.hazards.length > 90) {
        const idx = engine.hazards.findIndex((h) => h.kind === 'plasma_node');
        if (idx >= 0) engine.hazards.splice(idx, 1);
      }
    }
  }

  function onPlayerDash(engine, x, y, angle) {
    const trail = engine.getWeaponSlot('plasma_trail');
    if (trail) {
      const lv = trail.level;
      const evo = Boolean(trail.evolved);
      const r = (evo ? 165 : (75 + lv * 14)) * engine.stats.areaMult;
      const dmg = (evo ? 105 : (28 + lv * 14)) * engine.stats.dmgMult;
      engine.particles.ring(x, y, r, evo ? '#fde047' : '#fb923c', 0.38, evo ? 6 : 4);
      engine.particles.burst(x, y, evo ? '#fde047' : '#fb923c', evo ? 22 : 14, 210, 4, 0.42);
      const targets = engine.queryEnemies(x, y, r + 30);
      for (const e of targets) {
        if (Math.hypot(e.x - x, e.y - y) <= r + e.radius) {
          engine.damageEnemy(e, dmg, 'plasma_trail', { piercing: true, hitX: e.x, hitY: e.y });
        }
      }
      const extraNodes = evo ? 4 : 2;
      for (let i = 0; i < extraNodes; i++) {
        engine.hazards.push({
          kind: 'plasma_node',
          weaponId: 'plasma_trail',
          x: x - Math.cos(angle) * (i * 26),
          y: y - Math.sin(angle) * (i * 26),
          radius: (evo ? 44 : (26 + lv * 4)) * engine.stats.areaMult,
          dmg: (evo ? 42 : (16 + lv * 5)) * engine.stats.dmgMult,
          life: evo ? 4.5 : 3.0,
          maxLife: evo ? 4.5 : 3.0,
          tickTimer: 0.15,
          color: evo ? '#fde047' : '#fb923c',
        });
      }
    }
  }

  function updateDrones(engine, slot, dt) {
    const p = engine.player;
    const lv = slot.level;
    const evo = Boolean(slot.evolved);
    const stats = engine.stats;
    const desired = Math.min(8, (evo ? 4 : 1 + (lv >= 2 ? 1 : 0) + (lv >= 4 ? 1 : 0) + (lv >= 5 ? 1 : 0)) + (engine.ship.extraSummons || 0) + Math.floor(stats.extraProjectiles * 0.5));
    while (engine.drones.length < desired) {
      const a = Math.random() * Math.PI * 2;
      engine.drones.push({
        weaponId: slot.id,
        x: p.x + Math.cos(a) * 50,
        y: p.y + Math.sin(a) * 50,
        vx: 0,
        vy: 0,
        angle: a,
        fireCd: 0.2 + Math.random() * 0.3,
        ramCd: 0.4,
        orbitIdx: engine.drones.length,
        evolved: evo,
      });
    }
    while (engine.drones.length > desired) engine.drones.pop();

    const summonMult = engine.ship.summonDmgMult || 1;
    const dmg = (evo ? 24 : 11 * (1 + (lv - 1) * 0.26)) * stats.dmgMult * summonMult;

    for (let i = 0; i < engine.drones.length; i++) {
      const d = engine.drones[i];
      d.evolved = evo;
      d.fireCd -= dt;
      d.ramCd -= dt;
      const target = engine.findNearestEnemy(d.x, d.y, 440) || engine.findNearestEnemy(p.x, p.y, 520);
      const speed = evo ? 430 : 285 + lv * 18;

      if (target) {
        const dx = target.x - d.x;
        const dy = target.y - d.y;
        const dist = Math.hypot(dx, dy) || 1;
        const desiredDist = evo ? 18 : 115;
        if (dist > desiredDist || (evo && d.ramCd <= 0)) {
          d.vx += ((dx / dist) * speed - d.vx) * Math.min(1, dt * (evo ? 9 : 5));
          d.vy += ((dy / dist) * speed - d.vy) * Math.min(1, dt * (evo ? 9 : 5));
        } else {
          d.vx += ((-dy / dist) * speed * 0.75 - d.vx) * Math.min(1, dt * 5);
          d.vy += ((dx / dist) * speed * 0.75 - d.vy) * Math.min(1, dt * 5);
        }
        d.angle = Math.atan2(dy, dx);

        if (evo && dist < target.radius + 20 && d.ramCd <= 0) {
          d.ramCd = 0.55;
          engine.damageEnemy(target, dmg * 2.1, slot.id, { piercing: true, critBonus: 0.45, hitX: target.x, hitY: target.y });
          engine.particles.burst(target.x, target.y, '#e879f9', 6, 120, 2.8, 0.25);
        }

        if (d.fireCd <= 0 && dist < 440) {
          d.fireCd = (evo ? 0.24 : Math.max(0.32, 0.62 - (lv - 1) * 0.06)) * stats.cdMult;
          engine.projectiles.push({
            kind: 'drone_bolt',
            weaponId: slot.id,
            x: d.x + Math.cos(d.angle) * 10,
            y: d.y + Math.sin(d.angle) * 10,
            vx: Math.cos(d.angle) * 580,
            vy: Math.sin(d.angle) * 580,
            radius: 3.6,
            dmg,
            life: 0.9,
            pierce: evo ? 2 : 1,
            color: evo ? '#e879f9' : '#fbbf24',
            critBonus: evo ? 0.2 : 0,
            hitIds: new Map(),
          });
        }
      } else {
        const oa = engine.time * 1.8 + (i * Math.PI * 2) / desired;
        const tx = p.x + Math.cos(oa) * 62;
        const ty = p.y + Math.sin(oa) * 62;
        d.vx = (tx - d.x) * 4.5;
        d.vy = (ty - d.y) * 4.5;
        d.angle = oa + Math.PI * 0.5;
      }

      d.x += d.vx * dt;
      d.y += d.vy * dt;
      const pd = Math.hypot(d.x - p.x, d.y - p.y);
      if (pd > 560) {
        d.x = p.x + ((d.x - p.x) / pd) * 320;
        d.y = p.y + ((d.y - p.y) / pd) * 320;
      }
    }
  }

  function updateTurrets(engine, dt) {
    const summonMult = engine.ship.summonDmgMult || 1;
    for (let i = engine.turrets.length - 1; i >= 0; i--) {
      const t = engine.turrets[i];
      t.life -= dt;
      if (t.life <= 0) {
        engine.turrets.splice(i, 1);
        continue;
      }
      t.fireCd -= dt;
      const range = t.evolved ? 480 : (340 + t.level * 28);
      const target = engine.findNearestEnemy(t.x, t.y, range);
      if (target) {
        t.angle = Math.atan2(target.y - t.y, target.x - t.x);
        if (t.fireCd <= 0) {
          t.fireCd = (t.evolved ? 0.22 : Math.max(0.22, 0.54 - (t.level - 1) * 0.065)) * engine.stats.cdMult;
          const shots = t.evolved ? 3 : 1;
          for (let k = 0; k < shots; k++) {
            const spread = shots === 1 ? 0 : (k - 1) * 0.14;
            const a = t.angle + spread;
            engine.projectiles.push({
              kind: 'turret_bolt',
              weaponId: t.weaponId,
              x: t.x + Math.cos(a) * 14,
              y: t.y + Math.sin(a) * 14,
              vx: Math.cos(a) * (t.evolved ? 720 : 630),
              vy: Math.sin(a) * (t.evolved ? 720 : 630),
              radius: t.evolved ? 4.8 : 3.8,
              dmg: (t.evolved ? 24 : 14 * (1 + (t.level - 1) * 0.28)) * engine.stats.dmgMult * summonMult,
              life: 0.85,
              pierce: t.evolved ? 4 : (t.level >= 4 ? 2 : 1),
              color: t.evolved ? '#a7f3d0' : '#34d399',
              hitIds: new Map(),
            });
          }
        }
      }
    }
  }

  function updateProbes(engine, slot, dt) {
    const p = engine.player;
    const lv = slot.level;
    const evo = Boolean(slot.evolved);
    const desired = evo ? 3 : (lv >= 4 ? 2 : 1);
    while (engine.probes.length < desired) {
      engine.probes.push({ x: p.x + 30, y: p.y - 30, zapCd: 0.3, angle: 0, evolved: evo });
    }
    while (engine.probes.length > desired) engine.probes.pop();

    const searchR = evo ? 620 : (360 + lv * 75);
    const speed = evo ? 520 : (290 + lv * 42);
    const zapDmg = (evo ? 32 : (12 + lv * 6)) * engine.stats.dmgMult * (engine.ship.summonDmgMult || 1);

    for (let i = 0; i < engine.probes.length; i++) {
      const pr = engine.probes[i];
      pr.evolved = evo;
      pr.zapCd -= dt;
      let best = null;
      let bestD = searchR * searchR;
      for (const pk of engine.pickups) {
        if (pk.kind === 'xp' || pk.kind === 'heal' || pk.kind === 'credit') {
          const dSq = (pk.x - p.x) * (pk.x - p.x) + (pk.y - p.y) * (pk.y - p.y);
          if (dSq < bestD) {
            bestD = dSq;
            best = pk;
          }
        }
      }
      let tx = p.x + Math.cos(engine.time * 2.2 + (i * Math.PI * 2) / desired) * (evo ? 78 : 58);
      let ty = p.y + Math.sin(engine.time * 2.2 + (i * Math.PI * 2) / desired) * (evo ? 78 : 58);
      if (best) {
        tx = best.x;
        ty = best.y;
      }
      const dx = tx - pr.x;
      const dy = ty - pr.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > 6) {
        pr.x += (dx / dist) * Math.min(dist, speed * dt);
        pr.y += (dy / dist) * Math.min(dist, speed * dt);
        pr.angle = Math.atan2(dy, dx);
      }
      const pullR = evo ? 120 : 58;
      for (const pk of engine.pickups) {
        if (Math.hypot(pk.x - pr.x, pk.y - pr.y) < pullR) pk.magnetized = true;
      }
      if (pr.zapCd <= 0) {
        let foe = engine.findNearestEnemy(pr.x, pr.y, evo ? 190 : 130);
        if (foe) {
          pr.zapCd = (evo ? 0.25 : Math.max(0.28, 0.58 - lv * 0.05)) * engine.stats.cdMult;
          const jumps = evo ? 3 : 1;
          let sx = pr.x;
          let sy = pr.y;
          const visited = new Set();
          for (let j = 0; j < jumps && foe; j++) {
            visited.add(foe);
            engine.particles.beam(sx, sy, foe.x, foe.y, evo ? '#00f5ff' : '#2dd4bf', evo ? 3.5 : 2.8, 0.16, true);
            engine.damageEnemy(foe, zapDmg, slot.id, { piercing: true, hitX: foe.x, hitY: foe.y });
            sx = foe.x;
            sy = foe.y;
            foe = evo ? engine.findNearestEnemy(sx, sy, 130, visited) : null;
          }
        }
      }
    }
  }

  function updateHazards(engine, dt) {
    for (let i = engine.hazards.length - 1; i >= 0; i--) {
      const h = engine.hazards[i];
      h.life -= dt;
      if (h.life <= 0) {
        if (h.kind === 'singularity' || h.kind === 'quasar') {
          const r = h.radius * 1.15;
          engine.particles.ring(h.x, h.y, r, h.color, 0.45, 5);
          engine.particles.burst(h.x, h.y, h.color, 20, 220, 4, 0.48);
          const targets = engine.queryEnemies(h.x, h.y, r + 40);
          for (const e of targets) {
            if (Math.hypot(e.x - h.x, e.y - h.y) <= r + e.radius) {
              engine.damageEnemy(e, h.implosionDmg, h.weaponId, { piercing: true, hitX: e.x, hitY: e.y });
            }
          }
          VV.audio.play('explosionBig');
          engine.addShake(4.5);
        }
        engine.hazards.splice(i, 1);
        continue;
      }

      if (h.kind === 'mine') {
        if (h.armTimer > 0) {
          h.armTimer -= dt;
          continue;
        }
        const foe = engine.findNearestEnemy(h.x, h.y, h.triggerR);
        if (foe) {
          engine.particles.ring(h.x, h.y, h.blastR, h.color, 0.34, 4);
          engine.particles.burst(h.x, h.y, h.color, 16, 200, 3.6, 0.38);
          const targets = engine.queryEnemies(h.x, h.y, h.blastR + 30);
          for (const e of targets) {
            if (Math.hypot(e.x - h.x, e.y - h.y) <= h.blastR + e.radius) {
              engine.damageEnemy(e, h.dmg, h.weaponId, { piercing: true, hitX: e.x, hitY: e.y });
            }
          }
          if (h.spawnSingularity) {
            engine.hazards.push({
              kind: 'singularity',
              weaponId: h.weaponId,
              x: h.x,
              y: h.y,
              radius: h.blastR * 0.9,
              pullStrength: 175,
              dotDmg: h.dmg * 0.22,
              implosionDmg: h.dmg * 0.65,
              life: 1.6,
              maxLife: 1.6,
              tickTimer: 0.2,
              color: '#c084fc',
            });
          }
          VV.audio.play('explosion');
          engine.addShake(3);
          engine.hazards.splice(i, 1);
        }
      } else if (h.kind === 'singularity' || h.kind === 'quasar') {
        h.tickTimer -= dt;
        const targets = engine.queryEnemies(h.x, h.y, h.radius + 45);
        for (const e of targets) {
          const dx = h.x - e.x;
          const dy = h.y - e.y;
          const d = Math.hypot(dx, dy);
          if (d < h.radius + e.radius && d > 8) {
            const resist = e.isBoss ? 0.1 : (e.elite ? 0.4 : 1);
            e.x += (dx / d) * h.pullStrength * resist * dt;
            e.y += (dy / d) * h.pullStrength * resist * dt;
          }
        }
        if (h.tickTimer <= 0) {
          h.tickTimer = 0.25;
          for (const e of targets) {
            if (Math.hypot(e.x - h.x, e.y - h.y) <= h.radius + e.radius) {
              engine.damageEnemy(e, h.dotDmg, h.weaponId, { piercing: true, hitX: e.x, hitY: e.y });
            }
          }
          if (h.kind === 'quasar') {
            const gLen = h.radius * 1.9;
            for (let k = 0; k < 2; k++) {
              const a = h.gammaAngle + k * Math.PI;
              const gx2 = h.x + Math.cos(a) * gLen;
              const gy2 = h.y + Math.sin(a) * gLen;
              fireBeamDamage(engine, h.x, h.y, gx2, gy2, 16, h.dotDmg * 1.5, h.weaponId, '#fde047', 0, true);
              engine.particles.beam(h.x, h.y, gx2, gy2, '#c084fc', 7, 0.18, false);
            }
          }
        }
        if (h.kind === 'quasar') h.gammaAngle += dt * 1.9;
      } else if (h.kind === 'plasma_node') {
        h.tickTimer -= dt;
        if (h.tickTimer <= 0) {
          h.tickTimer = 0.28;
          const targets = engine.queryEnemies(h.x, h.y, h.radius + 20);
          for (const e of targets) {
            if (Math.hypot(e.x - h.x, e.y - h.y) <= h.radius + e.radius) {
              engine.damageEnemy(e, h.dmg, h.weaponId, { piercing: true, hitX: e.x, hitY: e.y });
            }
          }
        }
      } else if (h.kind === 'rail_corridor') {
        h.tickTimer -= dt;
        if (h.tickTimer <= 0) {
          h.tickTimer = 0.22;
          fireBeamDamage(engine, h.x1, h.y1, h.x2, h.y2, h.radius, h.dmg, h.weaponId, '#00f5ff', 0, true);
        }
      }
    }
  }

  function updateProjectiles(engine, dt) {
    for (let i = engine.projectiles.length - 1; i >= 0; i--) {
      const pr = engine.projectiles[i];
      pr.life -= dt;
      if (pr.life <= 0) {
        engine.projectiles.splice(i, 1);
        continue;
      }

      if (pr.kind === 'missile') {
        const target = engine.findNearestEnemy(pr.x, pr.y, 460);
        if (target) {
          const desiredA = Math.atan2(target.y - pr.y, target.x - pr.x);
          const curA = Math.atan2(pr.vy, pr.vx);
          let diff = desiredA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const turn = Math.max(-dt * 6.5, Math.min(dt * 6.5, diff));
          const na = curA + turn;
          pr.vx = Math.cos(na) * pr.speed;
          pr.vy = Math.sin(na) * pr.speed;
        }
      } else if (pr.kind === 'boomerang') {
        pr.age += dt;
        pr.spin += dt * 15;
        if (pr.age > pr.outTime) {
          const dx = engine.player.x - pr.x;
          const dy = engine.player.y - pr.y;
          const d = Math.hypot(dx, dy) || 1;
          pr.vx += ((dx / d) * pr.speed * 1.28 - pr.vx) * Math.min(1, dt * 7);
          pr.vy += ((dy / d) * pr.speed * 1.28 - pr.vy) * Math.min(1, dt * 7);
          if (d < 20) {
            engine.projectiles.splice(i, 1);
            continue;
          }
        }
      }

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.kind === 'missile' || pr.kind === 'boomerang') {
        if (!pr.trail) pr.trail = [];
        pr.trail.push({ x: pr.x, y: pr.y });
        if (pr.trail.length > 7) pr.trail.shift();
      }

      if (pr.hitIds) {
        for (const [k, t] of pr.hitIds) {
          if (t - dt <= 0) pr.hitIds.delete(k);
          else pr.hitIds.set(k, t - dt);
        }
      }

      const targets = engine.collectHitTargetsInBox(pr.x - pr.radius - 28, pr.y - pr.radius - 28, pr.x + pr.radius + 28, pr.y + pr.radius + 28);
      let consumed = false;
      for (const t of targets) {
        const dSq = (t.x - pr.x) * (t.x - pr.x) + (t.y - pr.y) * (t.y - pr.y);
        const rSum = pr.radius + t.radius;
        if (dSq > rSum * rSum) continue;
        const key = t.isSegment ? t.boss : t.enemy;
        if (pr.hitIds && pr.hitIds.has(key)) continue;
        if (pr.hitIds) pr.hitIds.set(key, pr.kind === 'boomerang' ? 0.34 : 0.2);

        if (pr.kind === 'missile' || pr.kind === 'cluster_bomb') {
          engine.particles.ring(pr.x, pr.y, pr.blastR, pr.color, 0.28, 3);
          engine.particles.burst(pr.x, pr.y, pr.color, pr.kind === 'cluster_bomb' ? 7 : 11, 150, 3, 0.32);
          const splash = engine.queryEnemies(pr.x, pr.y, pr.blastR + 30);
          for (const e of splash) {
            if (Math.hypot(e.x - pr.x, e.y - pr.y) <= pr.blastR + e.radius) {
              engine.damageEnemy(e, pr.dmg, pr.weaponId, { piercing: true, hitX: e.x, hitY: e.y });
            }
          }
          if (pr.cluster) {
            for (let c = 0; c < 3; c++) {
              const a = (c * Math.PI * 2) / 3 + Math.random() * 0.6;
              engine.projectiles.push({
                kind: 'cluster_bomb',
                weaponId: pr.weaponId,
                x: pr.x,
                y: pr.y,
                vx: Math.cos(a) * 190,
                vy: Math.sin(a) * 190,
                blastR: pr.blastR * 0.62,
                radius: 4.5,
                dmg: pr.dmg * 0.52,
                life: 0.32,
                pierce: 1,
                color: '#fde047',
                cluster: false,
                hitIds: new Map(),
              });
            }
          }
          VV.audio.play('explosion');
          consumed = true;
          break;
        }

        const speedLen = Math.hypot(pr.vx, pr.vy) || 1;
        engine.damageEnemy(t.enemy, pr.dmg, pr.weaponId, {
          piercing: pr.kind === 'boomerang' || pr.pierce >= 3,
          critBonus: pr.critBonus || 0,
          knockX: pr.knockback ? (pr.vx / speedLen) * pr.knockback : 0,
          knockY: pr.knockback ? (pr.vy / speedLen) * pr.knockback : 0,
          hitAngle: Math.atan2(pr.vy, pr.vx),
          hitX: pr.x,
          hitY: pr.y,
        });
        if (pr.slowDur) {
          t.enemy.slowTimer = Math.max(t.enemy.slowTimer || 0, pr.slowDur);
        }

        pr.pierce -= 1;
        if (pr.pierce <= 0) {
          consumed = true;
          break;
        }
      }
      if (consumed) engine.projectiles.splice(i, 1);
    }
  }

  function updateUltExtras(engine, dt) {
    // Carrier Omega Drones
    if (engine.omegaDrones && engine.omegaDrones.length > 0) {
      const p = engine.player;
      for (let i = engine.omegaDrones.length - 1; i >= 0; i--) {
        const d = engine.omegaDrones[i];
        d.life -= dt;
        if (d.life <= 0) { engine.omegaDrones.splice(i, 1); continue; }
        const a = engine.time * 2.8 + (i * Math.PI * 2) / Math.max(1, engine.omegaDrones.length);
        const tx = p.x + Math.cos(a) * 84;
        const ty = p.y + Math.sin(a) * 84;
        d.x += (tx - d.x) * Math.min(1, dt * 8);
        d.y += (ty - d.y) * Math.min(1, dt * 8);
        d.angle = a + Math.PI * 0.5;
        d.fireCd -= dt;
        if (d.fireCd <= 0) {
          const foe = engine.findNearestEnemy(d.x, d.y, 520);
          if (foe) {
            d.fireCd = 0.24;
            d.angle = Math.atan2(foe.y - d.y, foe.x - d.x);
            engine.particles.beam(d.x, d.y, foe.x, foe.y, '#fde047', 4, 0.14, false);
            engine.damageEnemy(foe, 34 * engine.stats.dmgMult, 'omega_drone', { piercing: true, hitX: foe.x, hitY: foe.y });
          }
        }
      }
    }

    // Chimera Overdrive: screen-wide chain lightning every 0.18s
    if (engine.overdriveActiveTimer > 0 && engine.ship.id === 'chimera') {
      engine.chimeraUltCd = (engine.chimeraUltCd || 0) - dt;
      if (engine.chimeraUltCd <= 0) {
        engine.chimeraUltCd = 0.18;
        let foe = engine.findRandomEnemyNear(engine.player.x, engine.player.y, 560);
        if (foe) {
          const visited = new Set();
          let sx = engine.player.x;
          let sy = engine.player.y;
          for (let j = 0; j < 5 && foe; j++) {
            visited.add(foe);
            engine.particles.beam(sx, sy, foe.x, foe.y, '#c084fc', 5, 0.2, true);
            engine.damageEnemy(foe, 52 * engine.stats.dmgMult, 'chimera_ult', { piercing: true, hitX: foe.x, hitY: foe.y });
            sx = foe.x;
            sy = foe.y;
            foe = engine.findNearestEnemy(sx, sy, 220, visited);
          }
          VV.audio.play('zap');
        }
      }
    }
  }

  function updateWeapons(engine, dt) {
    engine.orbitalsView = null;
    const cdBoost = (engine.overdriveActiveTimer > 0 && engine.ship.id === 'interceptor') ? 0.45 : 1.0;
    for (const slot of engine.weapons) {
      if (slot.id === 'orbital_saws') {
        updateOrbitals(engine, slot, dt);
      } else if (slot.id === 'plasma_trail') {
        updatePlasmaTrail(engine, slot, dt);
      } else if (slot.id === 'interceptor_drones') {
        updateDrones(engine, slot, dt);
      } else if (slot.id === 'harvester_probe') {
        updateProbes(engine, slot, dt);
      } else {
        slot.cooldown = (slot.cooldown || 0) - dt;
        if (slot.cooldown <= 0) {
          const baseCd = triggerWeaponFire(engine, slot, false);
          slot.cooldown = Math.max(0.06, baseCd * engine.stats.cdMult * cdBoost);
        }
      }
    }
    updateTurrets(engine, dt);
    updateUltExtras(engine, dt);
    updateProjectiles(engine, dt);
    updateHazards(engine, dt);
  }

  function drawIcon(ctx, id, size = 40) {
    const def = getAnyDef(id);
    const color = def ? def.color : '#00f5ff';
    ctx.clearRect(0, 0, size, size);
    const c = size / 2;
    const r = size * 0.34;
    ctx.save();
    ctx.translate(c, c);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.8, size * 0.06);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (id) {
      case 'plasma_twin':
      case 'plasma_hyper':
        ctx.beginPath();
        ctx.moveTo(-r, -r * 0.4); ctx.lineTo(r, -r * 0.4);
        ctx.moveTo(-r, r * 0.4); ctx.lineTo(r, r * 0.4);
        ctx.stroke();
        if (id === 'plasma_hyper') {
          ctx.strokeStyle = '#ffffff';
          ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r * 1.1, 0); ctx.stroke();
        }
        break;
      case 'railgun':
      case 'hypernova_cannon':
        ctx.beginPath(); ctx.moveTo(-r * 1.1, r * 0.55); ctx.lineTo(r * 1.1, -r * 0.55); ctx.stroke();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = size * 0.04;
        ctx.stroke();
        ctx.beginPath(); ctx.arc(-r * 0.65, r * 0.35, r * 0.22, 0, Math.PI * 2); ctx.fill();
        break;
      case 'missile_swarm':
      case 'supernova_rain':
        ctx.beginPath();
        ctx.moveTo(r * 0.85, -r * 0.55); ctx.lineTo(-r * 0.1, r * 0.3); ctx.lineTo(-r * 0.65, 0.1 * r); ctx.closePath();
        ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.3, r * 0.5, r * 0.2, 0, Math.PI * 2); ctx.stroke();
        break;
      case 'prismatic_beam':
      case 'stellar_prism':
        ctx.beginPath();
        ctx.moveTo(-r, r * 0.5); ctx.lineTo(-r * 0.1, -r * 0.6); ctx.lineTo(r * 0.3, r * 0.4); ctx.lineTo(r, -r * 0.5);
        ctx.stroke();
        if (id === 'stellar_prism') {
          ctx.strokeStyle = '#00f5ff';
          ctx.beginPath(); ctx.moveTo(-r, -r * 0.5); ctx.lineTo(0, r * 0.6); ctx.lineTo(r, -r * 0.2); ctx.stroke();
        }
        break;
      case 'frag_cannon':
      case 'shrapnel_supernova':
        for (let i = (id === 'shrapnel_supernova' ? 0 : -2); i < (id === 'shrapnel_supernova' ? 8 : 3); i++) {
          const a = id === 'shrapnel_supernova' ? (i * Math.PI) / 4 : i * 0.28;
          ctx.beginPath(); ctx.moveTo(id === 'shrapnel_supernova' ? 0 : -r * 0.6, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
        }
        break;
      case 'graviton_boomerang':
      case 'chrono_glaives':
        ctx.beginPath(); ctx.arc(0, 0, r * 0.85, -1.1, 1.3); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 2, 4.4); ctx.stroke();
        if (id === 'chrono_glaives') {
          ctx.strokeStyle = '#fde047';
          ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 2.2, 4.0); ctx.stroke();
        }
        break;
      case 'orbital_saws':
      case 'dyson_ring':
        ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < (id === 'dyson_ring' ? 6 : 3); i++) {
          const a = (i * Math.PI * 2) / (id === 'dyson_ring' ? 6 : 3);
          ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, r * 0.18, 0, Math.PI * 2); ctx.fill();
        }
        break;
      case 'emp_pulse':
      case 'aegis_nova':
        ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2); ctx.fill();
        break;
      case 'antimatter_mines':
      case 'singularity_mines':
        ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52);
          ctx.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
          ctx.stroke();
        }
        if (id === 'singularity_mines') {
          ctx.fillStyle = '#c084fc';
          ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
        }
        break;
      case 'singularity':
      case 'collapsed_quasar':
        ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.05, r * 0.42, -0.45, 0, Math.PI * 2); ctx.stroke();
        if (id === 'collapsed_quasar') {
          ctx.beginPath(); ctx.moveTo(-r, -r * 0.9); ctx.lineTo(r, r * 0.9); ctx.stroke();
        }
        break;
      case 'tesla_storm':
      case 'magnetic_tempest':
        ctx.beginPath();
        ctx.moveTo(r * 0.25, -r); ctx.lineTo(-r * 0.35, 0); ctx.lineTo(r * 0.18, 0); ctx.lineTo(-r * 0.3, r);
        ctx.stroke();
        break;
      case 'plasma_trail':
      case 'solar_wake':
        ctx.beginPath(); ctx.arc(-r * 0.45, r * 0.35, r * 0.42, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.1, 0, r * 0.3, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.58, -r * 0.35, r * 0.2, 0, Math.PI * 2); ctx.fill();
        break;
      case 'interceptor_drones':
      case 'phantom_fleet':
        ctx.beginPath();
        ctx.moveTo(r * 0.9, 0); ctx.lineTo(-r * 0.55, -r * 0.65); ctx.lineTo(-r * 0.25, 0); ctx.lineTo(-r * 0.55, r * 0.65);
        ctx.closePath(); ctx.stroke();
        break;
      case 'beacon_turret':
      case 'orbital_citadel':
        ctx.strokeRect(-r * 0.5, -r * 0.5, r, r);
        ctx.beginPath(); ctx.moveTo(0, -r * 0.18); ctx.lineTo(r * 0.95, -r * 0.5); ctx.stroke();
        if (id === 'orbital_citadel') {
          ctx.beginPath(); ctx.moveTo(0, r * 0.18); ctx.lineTo(r * 0.95, r * 0.5); ctx.stroke();
        }
        break;
      case 'harvester_probe':
      case 'quantum_swarm':
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.85); ctx.lineTo(r * 0.72, 0); ctx.lineTo(0, r * 0.85); ctx.lineTo(-r * 0.72, 0);
        ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
        break;
      case 'overclock_reactor':
        ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.45); ctx.moveTo(0, 0); ctx.lineTo(r * 0.4, r * 0.2); ctx.stroke();
        break;
      case 'replication_battery':
        ctx.strokeRect(-r * 0.75, -r * 0.5, r * 1.5, r);
        ctx.fillRect(-r * 0.45, -r * 0.22, r * 0.28, r * 0.44);
        ctx.fillRect(r * 0.15, -r * 0.22, r * 0.28, r * 0.44);
        break;
      case 'amp_lenses':
        ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.1, r * 0.62, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(r * 0.3, r * 0.35); ctx.lineTo(r * 0.88, r * 0.88); ctx.stroke();
        break;
      case 'dark_magnet':
        ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.68, Math.PI, 0, false);
        ctx.lineTo(r * 0.68, r * 0.68); ctx.moveTo(-r * 0.68, -r * 0.1); ctx.lineTo(-r * 0.68, r * 0.68);
        ctx.stroke();
        break;
      case 'regen_shield':
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.88); ctx.lineTo(r * 0.72, -r * 0.4); ctx.lineTo(r * 0.52, r * 0.42); ctx.lineTo(0, r * 0.92); ctx.lineTo(-r * 0.52, r * 0.42); ctx.lineTo(-r * 0.72, -r * 0.4);
        ctx.closePath(); ctx.stroke();
        break;
      case 'ion_thrusters':
        ctx.beginPath();
        ctx.moveTo(r * 0.85, -r * 0.5); ctx.lineTo(-r * 0.15, 0); ctx.lineTo(r * 0.85, r * 0.5);
        ctx.moveTo(-r * 0.1, -r * 0.42); ctx.lineTo(-r * 0.88, 0); ctx.lineTo(-r * 0.1, r * 0.42);
        ctx.stroke();
        break;
      case 'crit_core':
        ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
        break;
      case 'reactive_armor':
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI / 6;
          const x = Math.cos(a) * r * 0.86;
          const y = Math.sin(a) * r * 0.86;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
        break;
      // Relic icons
      case 'phase_reset':
        ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0.3, Math.PI * 1.85); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(r * 0.45, -r * 0.75); ctx.lineTo(r * 0.85, -r * 0.45); ctx.lineTo(r * 0.45, -r * 0.2); ctx.stroke();
        break;
      case 'crit_siphon':
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.9); ctx.lineTo(r * 0.7, 0); ctx.lineTo(0, r * 0.9); ctx.lineTo(-r * 0.7, 0);
        ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2); ctx.fill();
        break;
      case 'temporal_echo':
        ctx.beginPath(); ctx.arc(-r * 0.28, 0, r * 0.55, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.28, 0, r * 0.55, 0, Math.PI * 2); ctx.stroke();
        break;
      case 'overload_core':
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
        }
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fill();
        break;
      case 'gravity_repulsor':
        ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.75, -0.7, 0.7); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.75, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
        break;
      case 'midas_reactor':
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const x = Math.cos(a) * r * 0.85;
          const y = Math.sin(a) * r * 0.85;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke();
        ctx.fillRect(-r * 0.16, -r * 0.42, r * 0.32, r * 0.84);
        break;
      default:
        ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2); ctx.stroke();
        break;
    }
    ctx.restore();
  }

  VV.weapons = {
    WEAPONS,
    PASSIVES,
    EVOLUTIONS,
    WEAPON_LIST,
    PASSIVE_LIST,
    EVOLUTION_LIST,
    getWeaponDef,
    getPassiveDef,
    getEvolutionDef,
    getAnyDef,
    updateWeapons,
    onPlayerDash,
    drawIcon,
  };
})(globalThis.VV = globalThis.VV || {});
