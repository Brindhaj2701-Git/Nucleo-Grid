/* ═══════════════════════════════════════════════════
   NUCLEOGRID — Radiation Monitoring Module
   ═══════════════════════════════════════════════════ */

const RadiationModule = (() => {
    let alertShown = false;

    function update(state) {
        const rad = state.radiation;

        // Main radiation level
        const radNum = document.getElementById('rad-level');
        radNum.textContent = rad.level.toFixed(2);
        if (rad.level >= Simulation.THRESHOLDS.radiation.danger) {
            radNum.style.color = 'var(--neon-red)';
        } else if (rad.level >= Simulation.THRESHOLDS.radiation.moderate) {
            radNum.style.color = 'var(--neon-amber)';
        } else {
            radNum.style.color = 'var(--neon-green)';
        }

        // Status badge
        const radBadge = document.getElementById('rad-status-badge');
        const anyDanger = Object.values(rad.zones).some(z => z.status === 'danger');
        const anyModerate = Object.values(rad.zones).some(z => z.status === 'moderate');

        if (anyDanger) {
            radBadge.textContent = 'DANGER';
            radBadge.className = 'badge badge-red';
        } else if (anyModerate) {
            radBadge.textContent = 'ELEVATED';
            radBadge.className = 'badge badge-amber';
        } else {
            radBadge.textContent = 'SAFE';
            radBadge.className = 'badge badge-green';
        }

        // Zone indicators
        ['a', 'b', 'c', 'd'].forEach(z => {
            const zoneEl = document.getElementById(`zone-${z}`);
            const statusEl = zoneEl.querySelector('.zone-status');
            const zone = rad.zones[z];

            statusEl.textContent = zone.status.toUpperCase();
            statusEl.className = 'zone-status';
            statusEl.classList.add(`zone-${zone.status}`);
        });

        // Alert popup for danger
        if (anyDanger && !alertShown) {
            alertShown = true;
            const modal = document.getElementById('radiation-alert-modal');
            const text = document.getElementById('radiation-alert-text');
            const dangerZones = Object.values(rad.zones)
                .filter(z => z.status === 'danger')
                .map(z => z.name)
                .join(', ');
            text.textContent = `Radiation levels have exceeded safe limits in: ${dangerZones}`;
            modal.classList.remove('hidden');
            SystemLogs.add('critical', 'Radiation', `DANGER: Radiation exceeds safe limits — ${dangerZones}`);
        }

        // Reset alert flag when safe
        if (!anyDanger) {
            alertShown = false;
        }
    }

    return { update };
})();
