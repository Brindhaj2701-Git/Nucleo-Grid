/* ═══════════════════════════════════════════════════
   NUCLEOGRID — Reactor Monitoring Module
   Updates gauges and status displays for reactor core
   ═══════════════════════════════════════════════════ */

const ReactorModule = (() => {
    const CIRCUMFERENCE = 2 * Math.PI * 70; // ~440

    function update(state) {
        const r = state.reactor;

        // Core Temperature Gauge
        const tempPercent = (r.coreTemp - 200) / (800 - 200);
        const tempDash = tempPercent * CIRCUMFERENCE;
        const gaugeTemp = document.getElementById('gauge-temp');
        gaugeTemp.setAttribute('stroke-dasharray', `${tempDash} ${CIRCUMFERENCE}`);
        gaugeTemp.setAttribute('stroke', getColor(tempPercent));
        document.getElementById('temp-value').textContent = Math.round(r.coreTemp);

        // Pressure Gauge
        const pressPercent = (r.pressure - 50) / (250 - 50);
        const pressDash = pressPercent * CIRCUMFERENCE;
        const gaugePressure = document.getElementById('gauge-pressure');
        gaugePressure.setAttribute('stroke-dasharray', `${pressDash} ${CIRCUMFERENCE}`);
        gaugePressure.setAttribute('stroke', getColor(pressPercent));
        document.getElementById('pressure-value').textContent = Math.round(r.pressure);

        // Control Rod
        document.getElementById('rod-fill').style.height = `${r.rodPosition}%`;
        document.getElementById('rod-value').textContent = `${Math.round(r.rodPosition)}%`;

        // Reactor Status
        const statusDisplay = document.getElementById('reactor-status-display');
        const statusText = document.getElementById('reactor-status-text');
        const statusSub = document.getElementById('reactor-status-sub');
        const statusBadge = document.getElementById('reactor-status-badge');

        statusDisplay.className = 'reactor-status';
        switch (r.status) {
            case 'stable':
                statusDisplay.classList.add('status-stable-bg');
                statusText.textContent = 'STABLE';
                statusText.style.color = 'var(--neon-green)';
                statusSub.textContent = 'All parameters nominal';
                statusBadge.textContent = 'STABLE';
                statusBadge.className = 'section-badge';
                break;
            case 'warning':
                statusDisplay.classList.add('status-warning-bg');
                statusText.textContent = 'WARNING';
                statusText.style.color = 'var(--neon-amber)';
                statusSub.textContent = 'Parameters elevated — monitoring';
                statusBadge.textContent = 'WARNING';
                statusBadge.className = 'section-badge badge-warning';
                break;
            case 'critical':
                statusDisplay.classList.add('status-critical-bg');
                statusText.textContent = 'CRITICAL';
                statusText.style.color = 'var(--neon-red)';
                statusSub.textContent = 'Immediate action required!';
                statusBadge.textContent = 'CRITICAL';
                statusBadge.className = 'section-badge badge-critical';
                break;
            case 'scram':
                statusDisplay.classList.add('status-scram-bg');
                statusText.textContent = 'SCRAM';
                statusText.style.color = 'var(--neon-cyan)';
                statusSub.textContent = 'Emergency shutdown — safe mode';
                statusBadge.textContent = 'SCRAM';
                statusBadge.className = 'section-badge';
                statusBadge.style.color = 'var(--neon-cyan)';
                statusBadge.style.borderColor = 'rgba(0,212,255,0.3)';
                statusBadge.style.background = 'rgba(0,212,255,0.1)';
                break;
        }

        // Power output
        document.getElementById('power-output-value').textContent = `${r.powerOutput} MW`;

        // Topbar status
        document.getElementById('topbar-reactor-status').textContent = r.status.toUpperCase();
        const topbarStatus = document.getElementById('topbar-reactor-status');
        topbarStatus.className = 'stat-value';
        topbarStatus.classList.add(r.status === 'stable' ? 'status-stable' : r.status === 'warning' ? 'status-warning' : 'status-critical');
    }

    function getColor(percent) {
        if (percent < 0.5) return '#00ff88';
        if (percent < 0.75) return '#ffaa00';
        return '#ff3344';
    }

    return { update };
})();
