/* ═══════════════════════════════════════════════════
   NUCLEOGRID — Chart Visualizations (Chart.js)
   Temperature history, radiation zones, anomaly chart
   ═══════════════════════════════════════════════════ */

const Charts = (() => {
    let tempChart = null;
    let radiationChart = null;
    let anomalyChart = null;

    // Chart.js global config
    Chart.defaults.color = '#8b949e';
    Chart.defaults.font.family = "'Share Tech Mono', monospace";
    Chart.defaults.font.size = 11;

    function init() {
        createTempChart();
        createRadiationChart();
        createAnomalyChart();
    }

    function createTempChart() {
        const ctx = document.getElementById('chart-temp-history');
        if (!ctx) return;
        tempChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Core Temp (°C)',
                        data: [],
                        borderColor: '#00ff88',
                        backgroundColor: 'rgba(0, 255, 136, 0.05)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHoverRadius: 4,
                    },
                    {
                        label: 'Pressure (Bar)',
                        data: [],
                        borderColor: '#00d4ff',
                        backgroundColor: 'rgba(0, 212, 255, 0.03)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHoverRadius: 4,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 500 },
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        labels: {
                            usePointStyle: true,
                            pointStyle: 'circle',
                            padding: 15,
                            font: { size: 10 }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255,255,255,0.03)' },
                        ticks: { maxTicksLimit: 8, font: { size: 9 } }
                    },
                    y: {
                        grid: { color: 'rgba(255,255,255,0.03)' },
                        ticks: { font: { size: 9 } }
                    }
                }
            }
        });
    }

    function createRadiationChart() {
        const ctx = document.getElementById('chart-radiation-zones');
        if (!ctx) return;
        radiationChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Zone A\nReactor Hall', 'Zone B\nTurbine Hall', 'Zone C\nCooling Tower', 'Zone D\nStorage Area'],
                datasets: [{
                    label: 'Radiation (mSv/h)',
                    data: [0.12, 0.05, 0.03, 0.07],
                    backgroundColor: [
                        'rgba(0, 255, 136, 0.3)',
                        'rgba(0, 212, 255, 0.3)',
                        'rgba(168, 85, 247, 0.3)',
                        'rgba(0, 255, 136, 0.25)'
                    ],
                    borderColor: [
                        '#00ff88',
                        '#00d4ff',
                        '#a855f7',
                        '#00ff88'
                    ],
                    borderWidth: 1,
                    borderRadius: 6,
                    barPercentage: 0.6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 500 },
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 9 } }
                    },
                    y: {
                        grid: { color: 'rgba(255,255,255,0.03)' },
                        beginAtZero: true,
                        ticks: { font: { size: 9 } }
                    }
                }
            }
        });
    }

    function createAnomalyChart() {
        const ctx = document.getElementById('chart-anomaly');
        if (!ctx) return;
        anomalyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array.from({ length: 20 }, (_, i) => `${i * 2}s`),
                datasets: [{
                    label: 'Risk Score Trend',
                    data: Array(20).fill(12),
                    borderColor: '#a855f7',
                    backgroundColor: 'rgba(168, 85, 247, 0.08)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.3,
                    pointRadius: 0,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 500 },
                plugins: {
                    legend: {
                        labels: { usePointStyle: true, pointStyle: 'circle', font: { size: 10 } }
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255,255,255,0.03)' },
                        ticks: { maxTicksLimit: 6, font: { size: 9 } }
                    },
                    y: {
                        grid: { color: 'rgba(255,255,255,0.03)' },
                        min: 0, max: 100,
                        ticks: { font: { size: 9 } }
                    }
                }
            }
        });
    }

    function update(state) {
        // Temperature History Chart
        if (tempChart) {
            tempChart.data.labels = state.history.timestamps;
            tempChart.data.datasets[0].data = state.history.coreTemp;
            tempChart.data.datasets[1].data = state.history.pressure;
            tempChart.update('none');
        }

        // Radiation Zone Chart
        if (radiationChart) {
            const zones = state.radiation.zones;
            const data = [zones.a.level, zones.b.level, zones.c.level, zones.d.level];
            radiationChart.data.datasets[0].data = data;

            // Dynamic bar colors
            const bgColors = data.map(v =>
                v >= 5 ? 'rgba(255, 51, 68, 0.35)' :
                    v >= 1 ? 'rgba(255, 170, 0, 0.3)' :
                        'rgba(0, 255, 136, 0.3)'
            );
            const borderColors = data.map(v =>
                v >= 5 ? '#ff3344' : v >= 1 ? '#ffaa00' : '#00ff88'
            );
            radiationChart.data.datasets[0].backgroundColor = bgColors;
            radiationChart.data.datasets[0].borderColor = borderColors;
            radiationChart.update('none');
        }

        // Anomaly / Risk Trend Chart
        if (anomalyChart) {
            const riskData = anomalyChart.data.datasets[0].data;
            riskData.push(state.ai.riskScore);
            if (riskData.length > 20) riskData.shift();

            const labels = anomalyChart.data.labels;
            labels.push('');
            if (labels.length > 20) labels.shift();

            // Dynamic color based on latest risk
            const risk = state.ai.riskScore;
            anomalyChart.data.datasets[0].borderColor =
                risk > 60 ? '#ff3344' : risk > 30 ? '#ffaa00' : '#a855f7';

            anomalyChart.update('none');
        }
    }

    return { init, update };
})();
