/* ═══════════════════════════════════════════════════
   NUCLEOGRID — Main Application Controller
   Page navigation, module orchestration, update loop
   ═══════════════════════════════════════════════════ */

// ─── Firebase Initialization ───
const firebaseConfig = {
    apiKey: "AIzaSyBRKxwDTVMlxvLn-zci3dvT6vn4hSzuUP8",
    authDomain: "neucleogird.firebaseapp.com",
    projectId: "neucleogird",
    storageBucket: "neucleogird.firebasestorage.app",
    messagingSenderId: "487474213829",
    appId: "1:487474213829:web:551a2bba6d0e72f15851ac",
    measurementId: "G-TQEW776HLW"
};

try {
    firebase.initializeApp(firebaseConfig);
    firebase.analytics();
    console.log('[NucleoGrid] Firebase initialized');
} catch (e) {
    console.warn('[NucleoGrid] Firebase init skipped:', e.message);
}

// ─── App Controller ───
const App = (() => {
    let updateInterval = null;
    const UPDATE_INTERVAL_MS = 2000;

    const PAGE_TITLES = {
        'dashboard': 'Reactor Dashboard',
        'cybersecurity': 'Cybersecurity Panel',
        'ai-analytics': 'AI Predictive Analytics',
        'logs': 'System Event Logs',
        'about': 'About NucleoGrid'
    };

    function init() {
        // Auth
        Auth.init();

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                navigateTo(item.dataset.page);
            });
        });

        // Logout
        document.getElementById('logout-btn').addEventListener('click', Auth.logout);

        // Log filter
        document.getElementById('log-filter').addEventListener('change', (e) => {
            renderLogs(e.target.value);
        });

        // Clear logs
        document.getElementById('clear-logs-btn').addEventListener('click', () => {
            SystemLogs.clear();
            renderLogs('all');
        });

        // Clock
        updateClock();
        setInterval(updateClock, 1000);
    }

    function onLogin(user) {
        // Initialize modules that need setup
        EmergencyModule.init();
        CybersecurityModule.init();
        Charts.init();

        // Start simulation loop
        startSimulation();

        SystemLogs.add('info', 'System', 'Dashboard activated — all modules online');
    }

    function onLogout() {
        stopSimulation();
    }

    function startSimulation() {
        // Initial tick
        runTick();

        // Update every 2 seconds
        updateInterval = setInterval(runTick, UPDATE_INTERVAL_MS);
    }

    function stopSimulation() {
        if (updateInterval) {
            clearInterval(updateInterval);
            updateInterval = null;
        }
    }

    function runTick() {
        const state = Simulation.tick();

        // Update all modules
        ReactorModule.update(state);
        CoolingModule.update(state);
        RadiationModule.update(state);
        AIModule.update(state);
        EmergencyModule.update(state);
        CybersecurityModule.update(state);
        Charts.update(state);

        // Update sidebar status
        updateSidebarStatus(state);

        // Update logs if on logs page
        if (document.getElementById('page-logs').classList.contains('active')) {
            const filter = document.getElementById('log-filter').value;
            renderLogs(filter);
        }
    }

    function navigateTo(page) {
        // Update nav items
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        document.querySelector(`.nav-item[data-page="${page}"]`).classList.add('active');

        // Update pages
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`page-${page}`).classList.add('active');

        // Update title
        document.getElementById('page-title').textContent = PAGE_TITLES[page] || 'Dashboard';

        // Render logs if navigating to logs page
        if (page === 'logs') {
            const filter = document.getElementById('log-filter').value;
            renderLogs(filter);
        }
    }

    function renderLogs(filter) {
        const logs = SystemLogs.getFiltered(filter);
        const tbody = document.getElementById('system-log-body');
        tbody.innerHTML = '';

        logs.forEach(log => {
            const row = document.createElement('tr');
            const levelClass = `level-${log.level}`;
            row.innerHTML = `
        <td>${log.timestamp}</td>
        <td class="${levelClass}">${log.level.toUpperCase()}</td>
        <td>${log.module}</td>
        <td>${log.message}</td>
      `;
            tbody.appendChild(row);
        });
    }

    function updateSidebarStatus(state) {
        const dot = document.getElementById('sidebar-status-dot');
        const text = document.getElementById('sidebar-status-text');

        if (state.emergency.isScram) {
            dot.style.background = 'var(--neon-cyan)';
            dot.style.boxShadow = '0 0 8px var(--neon-cyan)';
            text.textContent = 'SCRAM Mode';
        } else if (state.emergency.isCritical) {
            dot.style.background = 'var(--neon-red)';
            dot.style.boxShadow = '0 0 8px var(--neon-red)';
            text.textContent = 'CRITICAL';
        } else if (state.reactor.status === 'warning') {
            dot.style.background = 'var(--neon-amber)';
            dot.style.boxShadow = '0 0 8px var(--neon-amber)';
            text.textContent = 'Warning';
        } else {
            dot.style.background = 'var(--neon-green)';
            dot.style.boxShadow = '0 0 8px var(--neon-green)';
            text.textContent = 'System Online';
        }
    }

    function updateClock() {
        const now = new Date();
        document.getElementById('topbar-date').textContent = now.toLocaleDateString('en-US', {
            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
        });
        document.getElementById('topbar-time').textContent = now.toLocaleTimeString('en-US', {
            hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
    }

    return { init, onLogin, onLogout };
})();

// ─── Boot ───
document.addEventListener('DOMContentLoaded', App.init);
