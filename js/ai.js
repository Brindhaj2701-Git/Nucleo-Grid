/* ═══════════════════════════════════════════════════
   NUCLEOGRID — AI Predictive Maintenance Module
   ═══════════════════════════════════════════════════ */

const AIModule = (() => {
    const CIRCUMFERENCE = 2 * Math.PI * 70;

    function update(state) {
        const ai = state.ai;

        // Risk Score Gauge
        updateGauge('gauge-risk', 'risk-score-value', ai.riskScore, 100);
        const riskGauge = document.getElementById('gauge-risk');
        riskGauge.setAttribute('stroke', getRiskColor(ai.riskScore));

        const riskDesc = document.getElementById('risk-desc');
        if (ai.riskScore < 25) {
            riskDesc.textContent = 'Low Risk — System Nominal';
        } else if (ai.riskScore < 50) {
            riskDesc.textContent = 'Moderate Risk — Monitoring Closely';
        } else if (ai.riskScore < 75) {
            riskDesc.textContent = 'High Risk — Action Recommended';
        } else {
            riskDesc.textContent = 'Critical Risk — Immediate Action!';
        }

        // Stability Gauge
        updateGauge('gauge-stability', 'stability-value', ai.stability, 100);
        document.getElementById('gauge-stability').setAttribute('stroke',
            ai.stability > 80 ? '#00d4ff' : ai.stability > 50 ? '#ffaa00' : '#ff3344');

        // Health Gauge
        updateGauge('gauge-health', 'health-value', ai.health, 100);
        document.getElementById('gauge-health').setAttribute('stroke',
            ai.health > 80 ? '#a855f7' : ai.health > 50 ? '#ffaa00' : '#ff3344');

        // Topbar values
        const topbarRisk = document.getElementById('topbar-risk');
        topbarRisk.textContent = `${ai.riskScore}%`;
        topbarRisk.className = 'stat-value ' + (ai.riskScore < 25 ? 'risk-low' : ai.riskScore < 60 ? 'risk-medium' : 'risk-high');

        const topbarHealth = document.getElementById('topbar-health');
        topbarHealth.textContent = `${ai.health}%`;
        topbarHealth.className = 'stat-value ' + (ai.health > 80 ? 'health-good' : ai.health > 50 ? 'health-warn' : 'health-bad');

        // Predictions list
        updatePredictions(ai.predictions);

        // Anomaly count
        document.getElementById('anomaly-count').textContent = ai.anomalyCount;

        // Digital twin
        updateDigitalTwin(state);
    }

    function updateGauge(gaugeId, valueId, value, max) {
        const percent = value / max;
        const dash = percent * CIRCUMFERENCE;
        document.getElementById(gaugeId).setAttribute('stroke-dasharray', `${dash} ${CIRCUMFERENCE}`);
        document.getElementById(valueId).textContent = Math.round(value);
    }

    function getRiskColor(risk) {
        if (risk < 25) return '#00ff88';
        if (risk < 50) return '#ffaa00';
        if (risk < 75) return '#ff6600';
        return '#ff3344';
    }

    function updatePredictions(predictions) {
        const container = document.getElementById('ai-predictions');
        container.innerHTML = '';

        predictions.forEach(p => {
            const statusClass = p.status === 'ok' ? 'prediction-ok' : p.status === 'warn' ? 'prediction-warn' : 'prediction-alert';
            const icon = p.status === 'ok' ? '✅' : p.status === 'warn' ? '⚠️' : '🚨';

            container.innerHTML += `
        <div class="prediction-item ${statusClass}">
          <span class="prediction-icon">${icon}</span>
          <div class="prediction-content">
            <span class="prediction-title">${p.component}</span>
            <span class="prediction-desc">${p.desc}</span>
          </div>
          <span class="prediction-eta">${p.eta}</span>
        </div>
      `;
        });
    }

    function updateDigitalTwin(state) {
        const center = document.getElementById('twin-center-dot');
        const r = state.reactor;

        if (r.status === 'critical') {
            center.style.background = 'var(--neon-red)';
            center.style.boxShadow = '0 0 20px var(--neon-red)';
        } else if (r.status === 'warning') {
            center.style.background = 'var(--neon-amber)';
            center.style.boxShadow = '0 0 20px var(--neon-amber)';
        } else {
            center.style.background = 'var(--neon-green)';
            center.style.boxShadow = '0 0 20px var(--neon-green)';
        }

        document.getElementById('twin-sync').textContent = `${(99 + Math.random() * 0.9).toFixed(1)}%`;
        document.getElementById('twin-accuracy').textContent = `${(96 + Math.random() * 2).toFixed(1)}%`;
        document.getElementById('twin-latency').textContent = `${Math.round(10 + Math.random() * 5)}ms`;
    }

    return { update };
})();
