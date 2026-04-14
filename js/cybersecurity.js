/* ═══════════════════════════════════════════════════
   NUCLEOGRID — Cybersecurity Protection Module
   Intrusion detection, firewall, SCADA protection
   ═══════════════════════════════════════════════════ */

const CybersecurityModule = (() => {
    let blockedCount = 1247;
    let isUnderAttack = false;
    let attackTimer = null;

    const ATTACK_TYPES = [
        'SQL Injection',
        'Port Scan',
        'Brute Force',
        'DDoS Attempt',
        'SCADA Protocol Exploit',
        'Buffer Overflow',
        'Man-in-the-Middle',
        'Modbus Spoofing',
        'Malware Injection',
        'Privilege Escalation'
    ];

    const SOURCE_IPS = [
        '192.168.1.105', '10.0.0.42', '172.16.0.88', '203.45.67.89',
        '45.33.32.156', '185.220.101.34', '91.219.237.14', '23.129.64.210'
    ];

    const TARGETS = [
        'PLC Controller', 'HMI Interface', 'Modbus Gateway',
        'SCADA Server', 'Historian DB', 'Engineering Workstation',
        'OPC Server', 'Firewall Port 502'
    ];

    function init() {
        const simBtn = document.getElementById('simulate-attack-btn');
        if (simBtn) {
            simBtn.addEventListener('click', simulateAttack);
        }
        // Populate initial intrusion log
        addLogEntry('info');
        addLogEntry('info');
        addLogEntry('info');
    }

    function update(state) {
        // Update blocked count
        blockedCount += Math.floor(Math.random() * 3);
        document.getElementById('blocked-count').textContent = blockedCount.toLocaleString();

        // Last scan
        document.getElementById('last-scan').textContent = `${Math.floor(Math.random() * 5) + 1}s ago`;

        // Active connections
        const connections = 20 + Math.floor(Math.random() * 10);
        document.getElementById('active-connections').textContent = connections;
        document.getElementById('bandwidth').textContent = `${(35 + Math.random() * 15).toFixed(0)} MB/s`;
        document.getElementById('net-latency').textContent = `${(2 + Math.random() * 3).toFixed(0)}ms`;

        // During attack
        if (isUnderAttack) {
            updateAttackState();
        } else {
            updateSecureState();
        }
    }

    function updateSecureState() {
        setStatus('firewall-status-display', 'firewall-status-text', 'ACTIVE', 'secure');
        setStatus('scada-status-display', 'scada-status-text', 'SECURED', 'secure');
        setStatus('network-status-display', 'network-status-text', 'NORMAL', 'secure');

        document.getElementById('protocol-checks').textContent = 'OK';
        document.getElementById('modbus-traffic').textContent = 'Normal';
        document.getElementById('plc-status').textContent = 'Connected';

        const badge = document.getElementById('firewall-badge');
        badge.textContent = 'FIREWALL ACTIVE';
        badge.className = 'section-badge';
    }

    function updateAttackState() {
        setStatus('firewall-status-display', 'firewall-status-text', 'BREACH DETECTED', 'breach');
        setStatus('scada-status-display', 'scada-status-text', 'COMPROMISED', 'breach');
        setStatus('network-status-display', 'network-status-text', 'ANOMALOUS', 'breach');

        document.getElementById('protocol-checks').textContent = '⚠ TAMPERED';
        document.getElementById('modbus-traffic').textContent = 'Abnormal';
        document.getElementById('plc-status').textContent = 'Unauthorized Access';

        const badge = document.getElementById('firewall-badge');
        badge.textContent = 'BREACH DETECTED';
        badge.className = 'section-badge badge-critical';
    }

    function setStatus(displayId, textId, label, type) {
        const display = document.getElementById(displayId);
        const text = document.getElementById(textId);
        display.className = 'cyber-status-block ' + (type === 'breach' ? 'status-breach' : 'status-secure');
        text.textContent = label;
        text.style.color = type === 'breach' ? 'var(--neon-red)' : 'var(--neon-green)';
    }

    function simulateAttack() {
        if (isUnderAttack) return;

        isUnderAttack = true;
        SystemLogs.add('critical', 'Security', 'SCADA intrusion attempt detected — initiating lockdown');

        // Show intrusion alert modal
        document.getElementById('intrusion-alert-modal').classList.remove('hidden');

        // Add multiple intrusion log entries
        for (let i = 0; i < 5; i++) {
            setTimeout(() => addLogEntry('critical'), i * 300);
        }

        // Auto-resolve after 15 seconds
        attackTimer = setTimeout(() => {
            isUnderAttack = false;
            SystemLogs.add('info', 'Security', 'Intrusion contained — system restored to normal');
            addLogEntry('resolved');
        }, 15000);
    }

    function addLogEntry(severity) {
        const tbody = document.getElementById('intrusion-log-body');
        const now = new Date().toLocaleString('en-US', {
            hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
            month: 'short', day: '2-digit'
        });

        let type, sourceIP, target, status, sevClass;

        if (severity === 'critical') {
            type = ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)];
            sourceIP = SOURCE_IPS[Math.floor(Math.random() * SOURCE_IPS.length)];
            target = TARGETS[Math.floor(Math.random() * TARGETS.length)];
            status = 'BLOCKED';
            sevClass = 'level-critical';
        } else if (severity === 'resolved') {
            type = 'System Recovery';
            sourceIP = '—';
            target = 'All Systems';
            status = 'RESOLVED';
            sevClass = 'level-info';
            severity = 'info';
        } else {
            type = 'Routine Scan';
            sourceIP = '10.0.0.' + Math.floor(Math.random() * 254);
            target = TARGETS[Math.floor(Math.random() * TARGETS.length)];
            status = 'PASSED';
            sevClass = 'level-info';
            severity = 'info';
        }

        const row = document.createElement('tr');
        row.innerHTML = `
      <td>${now}</td>
      <td>${sourceIP}</td>
      <td>${type}</td>
      <td>${target}</td>
      <td class="${sevClass}">${severity.toUpperCase()}</td>
      <td>${status}</td>
    `;
        tbody.insertBefore(row, tbody.firstChild);

        // Keep max 50 rows
        while (tbody.children.length > 50) {
            tbody.removeChild(tbody.lastChild);
        }
    }

    return { init, update };
})();
