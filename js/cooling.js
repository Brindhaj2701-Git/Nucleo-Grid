/* ═══════════════════════════════════════════════════
   NUCLEOGRID — Cooling System Module
   ═══════════════════════════════════════════════════ */

const CoolingModule = (() => {
    function update(state) {
        const c = state.cooling;

        // Coolant Temperature
        document.getElementById('coolant-temp').textContent = `${Math.round(c.coolantTemp)}°C`;
        const coolantPercent = Math.min(c.coolantTemp / 120 * 100, 100);
        const coolantBar = document.getElementById('coolant-temp-bar');
        coolantBar.style.width = `${coolantPercent}%`;
        coolantBar.className = 'metric-bar-fill ' + (c.coolantTemp > 80 ? 'bar-red' : c.coolantTemp > 60 ? 'bar-orange' : 'bar-blue');

        // Flow Rate
        document.getElementById('flow-rate').textContent = `${Math.round(c.flowRate).toLocaleString()} L/min`;
        const flowPercent = Math.min(c.flowRate / 25000 * 100, 100);
        document.getElementById('flow-rate-bar').style.width = `${flowPercent}%`;

        // Loop Pressure
        document.getElementById('loop-pressure').textContent = `${Math.round(c.loopPressure)} Bar`;
        const lpPercent = Math.min(c.loopPressure / 250 * 100, 100);
        document.getElementById('loop-pressure-bar').style.width = `${lpPercent}%`;

        // Steam Temp
        document.getElementById('steam-temp').textContent = `${Math.round(c.steamTemp)}°C`;
        const steamPercent = Math.min(c.steamTemp / 400 * 100, 100);
        const steamBar = document.getElementById('steam-temp-bar');
        steamBar.style.width = `${steamPercent}%`;
        steamBar.className = 'metric-bar-fill ' + (c.steamTemp > 350 ? 'bar-red' : 'bar-orange');

        // Pump Status Badge
        const pumpBadge = document.getElementById('pump-status-badge');
        if (c.pumpStatus === 'failure') {
            pumpBadge.textContent = 'PUMP FAILURE';
            pumpBadge.className = 'badge badge-red';
        } else {
            pumpBadge.textContent = 'PUMP ACTIVE';
            pumpBadge.className = 'badge badge-green';
        }
    }

    return { update };
})();
