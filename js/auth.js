/* ═══════════════════════════════════════════════════
   NUCLEOGRID — Authentication Module
   Login, role-based access, inactivity logout
   ═══════════════════════════════════════════════════ */

const Auth = (() => {
    const USERS = {
        admin: { password: 'admin123', role: 'admin', name: 'Administrator' },
        operator: { password: 'op123', role: 'operator', name: 'Operator' }
    };

    const MAX_ATTEMPTS = 3;
    const INACTIVITY_TIMEOUT = 5 * 60 * 1000; // 5 minutes

    let currentUser = null;
    let failedAttempts = 0;
    let locked = false;
    let lockTimeout = null;
    let inactivityTimer = null;

    function init() {
        const form = document.getElementById('login-form');
        form.addEventListener('submit', handleLogin);
        createParticles();
    }

    function handleLogin(e) {
        e.preventDefault();

        if (locked) {
            showError('Account locked. Try again in 30 seconds.');
            return;
        }

        const username = document.getElementById('username').value.trim().toLowerCase();
        const password = document.getElementById('password').value;

        if (!USERS[username] || USERS[username].password !== password) {
            failedAttempts++;
            showError(`Invalid credentials. Attempt ${failedAttempts}/${MAX_ATTEMPTS}`);
            document.getElementById('login-attempts').textContent =
                `Failed attempts: ${failedAttempts}/${MAX_ATTEMPTS}`;

            if (failedAttempts >= MAX_ATTEMPTS) {
                lockAccount();
            }

            SystemLogs.add('security', 'Auth', `Failed login attempt for user "${username}" (${failedAttempts}/${MAX_ATTEMPTS})`);
            return;
        }

        // Successful login
        currentUser = { username, ...USERS[username] };
        failedAttempts = 0;
        SystemLogs.add('info', 'Auth', `User "${username}" logged in with ${USERS[username].role} privileges`);

        // Update UI
        document.getElementById('user-role-badge').textContent = currentUser.role.toUpperCase();
        document.getElementById('user-name-display').textContent = currentUser.username;

        // Apply role-based access
        applyRoleAccess();

        // Transition
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('app').classList.remove('hidden');

        // Start inactivity timer
        resetInactivityTimer();
        setupActivityListeners();

        // Notify app
        if (typeof App !== 'undefined' && App.onLogin) {
            App.onLogin(currentUser);
        }
    }

    function lockAccount() {
        locked = true;
        const loginBtn = document.getElementById('login-btn');
        loginBtn.disabled = true;
        showError('Account locked for 30 seconds due to too many failed attempts.');
        SystemLogs.add('security', 'Auth', 'Account locked — maximum failed attempts exceeded');

        lockTimeout = setTimeout(() => {
            locked = false;
            failedAttempts = 0;
            loginBtn.disabled = false;
            showError('');
            document.getElementById('login-attempts').textContent = '';
        }, 30000);
    }

    function showError(msg) {
        document.getElementById('login-error').textContent = msg;
    }

    function applyRoleAccess() {
        // Operators can't access cybersecurity panel or simulate attacks
        if (currentUser.role === 'operator') {
            const simBtn = document.getElementById('simulate-attack-btn');
            if (simBtn) simBtn.style.display = 'none';
        }
    }

    function logout() {
        currentUser = null;
        clearTimeout(inactivityTimer);
        document.getElementById('app').classList.add('hidden');
        document.getElementById('login-screen').classList.remove('hidden');
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
        document.getElementById('login-error').textContent = '';
        document.getElementById('login-attempts').textContent = '';
        SystemLogs.add('info', 'Auth', 'User logged out');

        if (typeof App !== 'undefined' && App.onLogout) {
            App.onLogout();
        }
    }

    function resetInactivityTimer() {
        clearTimeout(inactivityTimer);
        inactivityTimer = setTimeout(() => {
            SystemLogs.add('security', 'Auth', 'Auto-logout due to inactivity (5 min timeout)');
            logout();
        }, INACTIVITY_TIMEOUT);
    }

    function setupActivityListeners() {
        ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, resetInactivityTimer, { passive: true });
        });
    }

    function getUser() { return currentUser; }

    function createParticles() {
        const container = document.getElementById('login-particles');
        if (!container) return;
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
        position: absolute;
        width: ${Math.random() * 3 + 1}px;
        height: ${Math.random() * 3 + 1}px;
        background: rgba(0, 255, 136, ${Math.random() * 0.3 + 0.1});
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation: float-particle ${Math.random() * 10 + 10}s linear infinite;
        box-shadow: 0 0 ${Math.random() * 6 + 2}px rgba(0, 255, 136, 0.2);
      `;
            container.appendChild(particle);
        }

        // Add keyframe animation
        if (!document.getElementById('particle-styles')) {
            const style = document.createElement('style');
            style.id = 'particle-styles';
            style.textContent = `
        @keyframes float-particle {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(-100vh) translateX(${Math.random() > 0.5 ? '' : '-'}50px); opacity: 0; }
        }
      `;
            document.head.appendChild(style);
        }
    }

    return { init, logout, getUser };
})();
