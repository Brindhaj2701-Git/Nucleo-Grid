/* ═══════════════════════════════════════════════════
   NUCLEOGRID — Emergency Alert System
   SCRAM, flashing banners, critical condition handling
   ═══════════════════════════════════════════════════ */

const EmergencyModule = (() => {
    let scramActive = false;

    function init() {
        // SCRAM button opens confirm modal
        document.getElementById('scram-btn').addEventListener('click', () => {
            document.getElementById('scram-confirm-modal').classList.remove('hidden');
        });

        // Confirm SCRAM
        document.getElementById('scram-confirm-yes').addEventListener('click', () => {
            document.getElementById('scram-confirm-modal').classList.add('hidden');
            executeScram();
        });
    }

    function update(state) {
        const banner = document.getElementById('emergency-banner');

        if (state.emergency.isCritical && !state.emergency.isScram) {
            banner.classList.remove('hidden');
        } else {
            banner.classList.add('hidden');
        }

        // Update SCRAM button text based on state
        const scramBtn = document.getElementById('scram-btn');
        if (state.emergency.isScram) {
            scramBtn.querySelector('.scram-label').textContent = 'RESTART REACTOR';
            scramBtn.querySelector('.scram-sub').textContent = 'Resume Normal Operations';
            scramBtn.style.borderColor = 'var(--neon-cyan)';
            scramBtn.querySelector('.scram-label').style.color = 'var(--neon-cyan)';
            scramActive = true;
        } else {
            scramBtn.querySelector('.scram-label').textContent = 'EMERGENCY SCRAM';
            scramBtn.querySelector('.scram-sub').textContent = 'Initiate Emergency Shutdown';
            scramBtn.style.borderColor = 'var(--neon-red)';
            scramBtn.querySelector('.scram-label').style.color = 'var(--neon-red)';
            scramActive = false;
        }
    }

    function executeScram() {
        if (scramActive) {
            // Restart
            Simulation.restart();
            SystemLogs.add('info', 'Emergency', 'Reactor restart initiated');
        } else {
            // Execute SCRAM
            Simulation.scram();

            // Flash screen effect
            const flash = document.createElement('div');
            flash.style.cssText = `
        position: fixed; inset: 0; z-index: 30000;
        background: rgba(255, 51, 68, 0.3);
        pointer-events: none;
        animation: scram-flash 0.5s ease-out forwards;
      `;
            document.body.appendChild(flash);

            if (!document.getElementById('scram-flash-style')) {
                const style = document.createElement('style');
                style.id = 'scram-flash-style';
                style.textContent = `
          @keyframes scram-flash {
            0% { opacity: 1; }
            100% { opacity: 0; }
          }
        `;
                document.head.appendChild(style);
            }

            setTimeout(() => flash.remove(), 500);
        }
    }

    return { init, update };
})();
