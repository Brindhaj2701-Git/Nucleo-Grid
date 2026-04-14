/* ═══════════════════════════════════════════════════
   NUCLEOGRID — Simulation Data Engine
   Generates realistic simulated sensor data every 2s
   ═══════════════════════════════════════════════════ */

const Simulation = (() => {
  // Simulation state
  const state = {
    reactor: {
      coreTemp: 312,
      pressure: 155,
      rodPosition: 65,
      status: 'stable', // stable | warning | critical | scram
      powerOutput: 1000
    },
    cooling: {
      coolantTemp: 45,
      flowRate: 18500,
      pumpStatus: 'active', // active | failure
      loopPressure: 157,
      steamTemp: 280
    },
    radiation: {
      level: 0.08,
      zones: {
        a: { name: 'Zone A — Reactor Hall', level: 0.12, status: 'safe' },
        b: { name: 'Zone B — Turbine Hall', level: 0.05, status: 'safe' },
        c: { name: 'Zone C — Cooling Tower', level: 0.03, status: 'safe' },
        d: { name: 'Zone D — Storage Area', level: 0.07, status: 'safe' }
      }
    },
    ai: {
      riskScore: 12,
      stability: 96,
      health: 98,
      anomalyCount: 0,
      predictions: []
    },
    cybersecurity: {
      firewallStatus: 'active',
      scadaStatus: 'secured',
      networkStatus: 'normal',
      blockedRequests: 1247,
      activeConnections: 24,
      intrusionDetected: false,
      intrusionLog: []
    },
    emergency: {
      isCritical: false,
      isScram: false
    },
    history: {
      coreTemp: [],
      pressure: [],
      timestamps: []
    }
  };

  let tickCount = 0;
  let anomalyInjected = false;

  // Utility: random float in range
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  // Utility: clamp value
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // THRESHOLDS
  const THRESHOLDS = {
    temp: { warning: 500, critical: 650 },
    pressure: { warning: 200, critical: 230 },
    coolantTemp: { warning: 80, critical: 100 },
    radiation: { moderate: 1.0, danger: 5.0 }
  };

  // Simulate one tick
  function tick() {
    if (state.emergency.isScram) return; // frozen during SCRAM

    tickCount++;

    // ─── Reactor ───
    let tempDrift = rand(-5, 5);
    let pressureDrift = rand(-3, 3);
    let rodDrift = rand(-1, 1);

    // Every ~30 ticks (~1 min), maybe inject anomaly
    if (tickCount % 30 === 0 && Math.random() < 0.3 && !anomalyInjected) {
      anomalyInjected = true;
      tempDrift += rand(30, 80);
      pressureDrift += rand(10, 25);
      state.ai.anomalyCount++;
      SystemLogs.add('warning', 'AI Engine', 'Temperature anomaly spike detected — AI analysis triggered');
    }

    // Recover from anomaly
    if (anomalyInjected && tickCount % 30 > 10) {
      tempDrift -= rand(5, 15);
      pressureDrift -= rand(3, 8);
      if (tickCount % 30 > 20) anomalyInjected = false;
    }

    state.reactor.coreTemp = clamp(state.reactor.coreTemp + tempDrift, 250, 750);
    state.reactor.pressure = clamp(state.reactor.pressure + pressureDrift, 80, 245);
    state.reactor.rodPosition = clamp(state.reactor.rodPosition + rodDrift, 10, 95);
    state.reactor.powerOutput = Math.round(1000 * (state.reactor.rodPosition / 65) * (state.reactor.coreTemp / 312) * 0.5);
    state.reactor.powerOutput = clamp(state.reactor.powerOutput, 200, 1200);

    // Determine reactor status
    if (state.reactor.coreTemp >= THRESHOLDS.temp.critical || state.reactor.pressure >= THRESHOLDS.pressure.critical) {
      state.reactor.status = 'critical';
      state.emergency.isCritical = true;
    } else if (state.reactor.coreTemp >= THRESHOLDS.temp.warning || state.reactor.pressure >= THRESHOLDS.pressure.warning) {
      state.reactor.status = 'warning';
      state.emergency.isCritical = false;
    } else {
      state.reactor.status = 'stable';
      state.emergency.isCritical = false;
    }

    // ─── Cooling ───
    state.cooling.coolantTemp = clamp(
      20 + (state.reactor.coreTemp - 250) * 0.15 + rand(-2, 2),
      20, 120
    );
    state.cooling.flowRate = clamp(state.cooling.flowRate + rand(-200, 200), 10000, 25000);
    state.cooling.loopPressure = clamp(state.reactor.pressure + rand(-5, 5), 80, 250);
    state.cooling.steamTemp = clamp(state.reactor.coreTemp * 0.85 + rand(-5, 5), 200, 400);

    // Pump failure simulation (rare)
    if (Math.random() < 0.005 && state.cooling.pumpStatus === 'active') {
      state.cooling.pumpStatus = 'failure';
      state.cooling.flowRate *= 0.3;
      SystemLogs.add('critical', 'Cooling', 'Cooling pump failure detected!');
    } else if (state.cooling.pumpStatus === 'failure' && Math.random() < 0.1) {
      state.cooling.pumpStatus = 'active';
      SystemLogs.add('info', 'Cooling', 'Cooling pump restored to active status');
    }

    // ─── Radiation ───
    state.radiation.level = clamp(
      0.02 + (state.reactor.coreTemp - 250) * 0.0003 + rand(-0.01, 0.02),
      0.01, 15
    );

    ['a', 'b', 'c', 'd'].forEach(zone => {
      let base = state.radiation.level * (zone === 'a' ? 1.5 : zone === 'b' ? 0.8 : zone === 'c' ? 0.4 : 0.6);
      state.radiation.zones[zone].level = clamp(base + rand(-0.01, 0.01), 0.01, 15);

      if (state.radiation.zones[zone].level >= THRESHOLDS.radiation.danger) {
        state.radiation.zones[zone].status = 'danger';
      } else if (state.radiation.zones[zone].level >= THRESHOLDS.radiation.moderate) {
        state.radiation.zones[zone].status = 'moderate';
      } else {
        state.radiation.zones[zone].status = 'safe';
      }
    });

    // ─── AI ───
    let tempFactor = Math.min((state.reactor.coreTemp - 300) / 400, 1) * 50;
    let pressureFactor = Math.min((state.reactor.pressure - 150) / 100, 1) * 30;
    let coolantFactor = state.cooling.pumpStatus === 'failure' ? 20 : 0;
    state.ai.riskScore = clamp(Math.round(tempFactor + pressureFactor + coolantFactor + rand(-3, 3)), 0, 100);
    state.ai.stability = clamp(100 - state.ai.riskScore + Math.round(rand(-2, 2)), 0, 100);
    state.ai.health = clamp(100 - Math.round(state.ai.riskScore * 0.5) + Math.round(rand(-1, 1)), 0, 100);

    // AI predictions
    state.ai.predictions = generatePredictions();

    // ─── History ───
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    state.history.coreTemp.push(Math.round(state.reactor.coreTemp));
    state.history.pressure.push(Math.round(state.reactor.pressure));
    state.history.timestamps.push(timeLabel);

    // Keep last 30 data points
    if (state.history.coreTemp.length > 30) {
      state.history.coreTemp.shift();
      state.history.pressure.shift();
      state.history.timestamps.shift();
    }

    return state;
  }

  function generatePredictions() {
    const predictions = [];

    if (state.cooling.pumpStatus === 'failure') {
      predictions.push({
        component: 'Cooling Pump #1',
        status: 'alert',
        desc: 'Pump failure detected — immediate replacement required',
        eta: 'IMMEDIATE'
      });
    } else if (state.cooling.coolantTemp > 70) {
      predictions.push({
        component: 'Cooling Pump #1',
        status: 'warn',
        desc: 'Elevated coolant temperature — maintenance recommended',
        eta: '48h'
      });
    } else {
      predictions.push({
        component: 'Cooling Pump #1',
        status: 'ok',
        desc: 'Operating within normal parameters',
        eta: 'No Action'
      });
    }

    if (state.reactor.coreTemp > 500) {
      predictions.push({
        component: 'Steam Turbine',
        status: 'warn',
        desc: 'Excessive thermal stress detected on turbine blades',
        eta: '24h'
      });
    } else {
      predictions.push({
        component: 'Steam Turbine',
        status: 'ok',
        desc: 'Vibration levels nominal',
        eta: 'No Action'
      });
    }

    if (state.reactor.pressure > 200) {
      predictions.push({
        component: 'Pressure Vessel',
        status: 'warn',
        desc: 'Pressure approaching operational ceiling — monitor closely',
        eta: '12h'
      });
    } else {
      predictions.push({
        component: 'Control Rod Assembly',
        status: 'ok',
        desc: 'Mechanical integrity verified',
        eta: 'No Action'
      });
    }

    return predictions;
  }

  // SCRAM — reset all values to safe
  function scram() {
    state.emergency.isScram = true;
    state.emergency.isCritical = false;
    state.reactor.coreTemp = 180;
    state.reactor.pressure = 80;
    state.reactor.rodPosition = 100; // fully inserted
    state.reactor.status = 'scram';
    state.reactor.powerOutput = 0;
    state.cooling.coolantTemp = 25;
    state.cooling.flowRate = 20000;
    state.cooling.pumpStatus = 'active';
    state.cooling.loopPressure = 80;
    state.cooling.steamTemp = 100;
    state.radiation.level = 0.02;
    Object.keys(state.radiation.zones).forEach(z => {
      state.radiation.zones[z].level = 0.02;
      state.radiation.zones[z].status = 'safe';
    });
    state.ai.riskScore = 0;
    state.ai.stability = 100;
    state.ai.health = 100;
    state.ai.predictions = [
      { component: 'Reactor', status: 'ok', desc: 'Emergency shutdown complete — reactor in safe mode', eta: 'SCRAM' }
    ];
    SystemLogs.add('critical', 'Emergency', 'SCRAM initiated — reactor shutdown complete');
  }

  // Restart after SCRAM
  function restart() {
    state.emergency.isScram = false;
    state.reactor.coreTemp = 280;
    state.reactor.pressure = 130;
    state.reactor.rodPosition = 50;
    state.reactor.status = 'stable';
    state.reactor.powerOutput = 800;
    tickCount = 0;
    anomalyInjected = false;
    SystemLogs.add('info', 'System', 'Reactor restarted — returning to normal operations');
  }

  return {
    tick,
    scram,
    restart,
    getState: () => state,
    THRESHOLDS
  };
})();

/* ═══════════════════════
   System Logs (global)
   ═══════════════════════ */
const SystemLogs = (() => {
  const logs = [];
  const maxLogs = 200;

  function add(level, module, message) {
    const entry = {
      timestamp: new Date().toLocaleString('en-US', {
        hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
        year: 'numeric', month: 'short', day: '2-digit'
      }),
      level,
      module,
      message
    };
    logs.unshift(entry);
    if (logs.length > maxLogs) logs.pop();
    return entry;
  }

  function getAll() { return logs; }

  function getFiltered(level) {
    if (level === 'all') return logs;
    return logs.filter(l => l.level === level);
  }

  function clear() { logs.length = 0; }

  // Initialize with boot messages
  add('info', 'System', 'NucleoGrid v2.0 initialized');
  add('info', 'Reactor', 'Reactor core monitoring online');
  add('info', 'Cooling', 'Cooling system nominal');
  add('info', 'Radiation', 'Radiation sensors calibrated');
  add('info', 'AI Engine', 'Predictive maintenance module loaded');
  add('info', 'Security', 'Firewall rules applied — 342 active rules');
  add('info', 'Security', 'SCADA intrusion detection system armed');

  return { add, getAll, getFiltered, clear };
})();
