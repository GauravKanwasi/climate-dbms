/**
 * Chart Rendering Module
 * Handles all chart creation and management using Chart.js
 */

class ChartManager {
    constructor() {
        this.charts = new Map();
        this.chartColors = this.generateColorPalette();
        this.defaultOptions = this.getDefaultOptions();
    }

    /**
     * Generate color palette for charts
     * @returns {Object} Color palette
     */
    generateColorPalette() {
        return {
            primary: ['#2c7a7b', '#319795', '#38b2ac', '#4fd1c5', '#81e6d9'],
            temperature: ['#3182ce', '#4299e1', '#63b3ed', '#90cdf4', '#bee3f8'],
            emissions: ['#e53e3e', '#fc8181', '#feb2b2', '#fed7d7', '#fff5f5'],
            renewable: ['#48bb78', '#68d391', '#9ae6b4', '#c6f6d5', '#f0fff4'],
            neutral: ['#718096', '#a0aec0', '#cbd5e0', '#e2e8f0', '#edf2f7']
        };
    }

    /**
     * Get default chart options
     * @returns {Object} Default options
     */
    getDefaultOptions() {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 12,
                            family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    cornerRadius: 8,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 12
                    },
                    callbacks: {
                        label: this.formatTooltipLabel.bind(this)
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            animation: {
                duration: 750,
                easing: 'easeInOutQuart'
            }
        };
    }

    /**
     * Format tooltip labels
     * @param {Object} context - Chart context
     * @returns {string} Formatted label
     */
    formatTooltipLabel(context) {
        const label = context.dataset.label || '';
        const value = context.parsed.y !== undefined ? context.parsed.y : context.parsed;

        if (typeof value === 'number') {
            return `${label}: ${value.toLocaleString()}`;
        }
        return `${label}: ${value}`;
    }

    /**
     * Create or update a line chart
     * @param {string} canvasId - Canvas element ID
     * @param {Object} data - Chart data
     * @param {Object} options - Chart options
     * @returns {Object} Chart instance
     */
    createLineChart(canvasId, data, options = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            throw new Error(`Canvas element with id '${canvasId}' not found`);
        }

        // Destroy existing chart if it exists
        if (this.charts.has(canvasId)) {
            this.charts.get(canvasId).destroy();
        }

        const chartData = this.prepareLineChartData(data);
        const chartOptions = this.mergeOptions(this.defaultOptions, options);

        const chart = new Chart(canvas, {
            type: 'line',
            data: chartData,
            options: chartOptions
        });

        this.charts.set(canvasId, chart);
        return chart;
    }

    /**
     * Create or update a bar chart
     * @param {string} canvasId - Canvas element ID
     * @param {Object} data - Chart data
     * @param {Object} options - Chart options
     * @returns {Object} Chart instance
     */
    createBarChart(canvasId, data, options = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            throw new Error(`Canvas element with id '${canvasId}' not found`);
        }

        // Destroy existing chart if it exists
        if (this.charts.has(canvasId)) {
            this.charts.get(canvasId).destroy();
        }

        const chartData = this.prepareBarChartData(data);
        const chartOptions = this.mergeOptions(this.defaultOptions, options);

        const chart = new Chart(canvas, {
            type: 'bar',
            data: chartData,
            options: chartOptions
        });

        this.charts.set(canvasId, chart);
        return chart;
    }

    /**
     * Create or update a horizontal bar chart
     * @param {string} canvasId - Canvas element ID
     * @param {Object} data - Chart data
     * @param {Object} options - Chart options
     * @returns {Object} Chart instance
     */
    createHorizontalBarChart(canvasId, data, options = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            throw new Error(`Canvas element with id '${canvasId}' not found`);
        }

        // Destroy existing chart if it exists
        if (this.charts.has(canvasId)) {
            this.charts.get(canvasId).destroy();
        }

        const chartData = this.prepareBarChartData(data, true);
        const chartOptions = this.mergeOptions(this.defaultOptions, {
            indexAxis: 'y',
            ...options
        });

        const chart = new Chart(canvas, {
            type: 'bar',
            data: chartData,
            options: chartOptions
        });

        this.charts.set(canvasId, chart);
        return chart;
    }

    /**
     * Create or update a radar chart
     * @param {string} canvasId - Canvas element ID
     * @param {Object} data - Chart data
     * @param {Object} options - Chart options
     * @returns {Object} Chart instance
     */
    createRadarChart(canvasId, data, options = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            throw new Error(`Canvas element with id '${canvasId}' not found`);
        }

        // Destroy existing chart if it exists
        if (this.charts.has(canvasId)) {
            this.charts.get(canvasId).destroy();
        }

        const chartData = this.prepareRadarChartData(data);
        const chartOptions = this.mergeOptions(this.defaultOptions, {
            scales: {
                r: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        font: {
                            size: 10
                        }
                    }
                }
            },
            ...options
        });

        const chart = new Chart(canvas, {
            type: 'radar',
            data: chartData,
            options: chartOptions
        });

        this.charts.set(canvasId, chart);
        return chart;
    }

    /**
     * Create or update a doughnut chart
     * @param {string} canvasId - Canvas element ID
     * @param {Object} data - Chart data
     * @param {Object} options - Chart options
     * @returns {Object} Chart instance
     */
    createDoughnutChart(canvasId, data, options = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            throw new Error(`Canvas element with id '${canvasId}' not found`);
        }

        // Destroy existing chart if it exists
        if (this.charts.has(canvasId)) {
            this.charts.get(canvasId).destroy();
        }

        const chartData = this.prepareDoughnutChartData(data);
        const chartOptions = this.mergeOptions(this.defaultOptions, {
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            ...options
        });

        const chart = new Chart(canvas, {
            type: 'doughnut',
            data: chartData,
            options: chartOptions
        });

        this.charts.set(canvasId, chart);
        return chart;
    }

    /**
     * Prepare data for line charts
     * @param {Object} data - Raw data
     * @returns {Object} Chart.js data format
     */
    prepareLineChartData(data) {
        if (!data || !data.countries || !data.years) {
            return { labels: [], datasets: [] };
        }

        const labels = data.years;
        const datasets = [];

        data.countries.forEach((country, index) => {
            const values = data.values && data.values[country]
                ? data.values[country]
                : data.data && data.data[country]
                    ? data.data[country]
                    : [];

            const color = this.chartColors.primary[index % this.chartColors.primary.length];

            datasets.push({
                label: country,
                data: values,
                borderColor: color,
                backgroundColor: color + '20',
                borderWidth: 2,
                fill: false,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: color,
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            });
        });

        return { labels, datasets };
    }

    /**
     * Prepare data for bar charts
     * @param {Object} data - Raw data
     * @param {boolean} horizontal - Whether to create horizontal bars
     * @returns {Object} Chart.js data format
     */
    prepareBarChartData(data, horizontal = false) {
        if (!data || !data.countries) {
            return { labels: [], datasets: [] };
        }

        const labels = horizontal ? data.countries : data.years || data.countries;
        const datasets = [];

        if (data.emissions && data.countries) {
            // Emissions data format
            const values = data.emissions;
            const colors = this.chartColors.emissions;

            datasets.push({
                label: 'CO₂ Emissions (Million Tons)',
                data: values,
                backgroundColor: colors.map(color => color + '80'),
                borderColor: colors[0],
                borderWidth: 2,
                borderRadius: 4
            });
        } else if (data.data && typeof data.data === 'object') {
            // Time series data format
            Object.keys(data.data).forEach((country, index) => {
                const values = data.data[country];
                const color = this.chartColors.primary[index % this.chartColors.primary.length];

                datasets.push({
                    label: country,
                    data: values,
                    backgroundColor: color + '80',
                    borderColor: color,
                    borderWidth: 2,
                    borderRadius: 4
                });
            });
        }

        return { labels, datasets };
    }

    /**
     * Prepare data for radar charts
     * @param {Object} data - Raw comparison data
     * @returns {Object} Chart.js data format
     */
    prepareRadarChartData(data) {
        if (!data || !data.metrics || !data.countries) {
            return { labels: [], datasets: [] };
        }

        const labels = Object.keys(data.metrics).map(key => data.metrics[key].label);
        const datasets = [];

        data.countries.forEach((country, index) => {
            const color = this.chartColors.primary[index % this.chartColors.primary.length];
            const values = [];

            Object.keys(data.metrics).forEach(metricKey => {
                const metricData = data.metrics[metricKey];
                if (metricData.values && metricData.values[country] !== undefined) {
                    values.push(metricData.values[country]);
                } else {
                    values.push(0);
                }
            });

            datasets.push({
                label: country,
                data: values,
                borderColor: color,
                backgroundColor: color + '40',
                borderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: color,
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            });
        });

        return { labels, datasets };
    }

    /**
     * Prepare data for doughnut charts
     * @param {Object} data - Raw data
     * @returns {Object} Chart.js data format
     */
    prepareDoughnutChartData(data) {
        if (!data || !data.countries || !data.emissions) {
            return { labels: [], datasets: [] };
        }

        const labels = data.countries;
        const values = data.emissions;
        const colors = this.chartColors.emissions;

        return {
            labels,
            datasets: [{
                data: values,
                backgroundColor: colors.map(color => color + '80'),
                borderColor: colors,
                borderWidth: 2
            }]
        };
    }

    /**
     * Create temperature trends chart
     * @param {string} canvasId - Canvas element ID
     * @param {Object} data - Temperature data
     * @param {Object} options - Additional options
     * @returns {Object} Chart instance
     */
    createTemperatureChart(canvasId, data, options = {}) {
        const chartOptions = {
            plugins: {
                title: {
                    display: true,
                    text: 'Temperature Trends Over Time',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return `${context.dataset.label}: ${context.parsed.y}°C`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Temperature (°C)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Year'
                    }
                }
            },
            ...options
        };

        return this.createLineChart(canvasId, data, chartOptions);
    }

    /**
     * Create emissions chart
     * @param {string} canvasId - Canvas element ID
     * @param {Object} data - Emissions data
     * @param {Object} options - Additional options
     * @returns {Object} Chart instance
     */
    createEmissionsChart(canvasId, data, options = {}) {
        const chartOptions = {
            plugins: {
                title: {
                    display: true,
                    text: `CO₂ Emissions by Country (${data.year || 'Latest Year'})`,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return `${context.label}: ${context.parsed.x.toLocaleString()} million tons`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'CO₂ Emissions (Million Tons)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Country'
                    }
                }
            },
            ...options
        };

        return this.createHorizontalBarChart(canvasId, data, chartOptions);
    }

    /**
     * Create comparison chart
     * @param {string} canvasId - Canvas element ID
     * @param {Object} data - Comparison data
     * @param {Object} options - Additional options
     * @returns {Object} Chart instance
     */
    createComparisonChart(canvasId, data, options = {}) {
        const chartOptions = {
            plugins: {
                title: {
                    display: true,
                    text: `Regional Comparison (${data.year || 'Latest Year'})`,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                }
            },
            scales: {
                r: {
                    title: {
                        display: true,
                        text: 'Normalized Values'
                    }
                }
            },
            ...options
        };

        return this.createRadarChart(canvasId, data, chartOptions);
    }

    /**
     * Create renewable energy chart
     * @param {string} canvasId - Canvas element ID
     * @param {Object} data - Renewable energy data
     * @param {Object} options - Additional options
     * @returns {Object} Chart instance
     */
    createRenewableChart(canvasId, data, options = {}) {
        const chartOptions = {
            plugins: {
                title: {
                    display: true,
                    text: 'Renewable Energy Percentage Over Time',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return `${context.dataset.label}: ${context.parsed.y}%`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Renewable Energy (%)'
                    },
                    min: 0,
                    max: 100
                },
                x: {
                    title: {
                        display: true,
                        text: 'Year'
                    }
                }
            },
            ...options
        };

        return this.createLineChart(canvasId, data, chartOptions);
    }

    /**
     * Update chart data
     * @param {string} canvasId - Canvas element ID
     * @param {Object} newData - New chart data
     * @param {string} chartType - Type of chart
     */
    updateChart(canvasId, newData, chartType = 'line') {
        const chart = this.charts.get(canvasId);
        if (!chart) {
            console.warn(`Chart with id '${canvasId}' not found`);
            return;
        }

        let preparedData;
        switch (chartType) {
            case 'line':
                preparedData = this.prepareLineChartData(newData);
                break;
            case 'bar':
                preparedData = this.prepareBarChartData(newData);
                break;
            case 'horizontalBar':
                preparedData = this.prepareBarChartData(newData, true);
                break;
            case 'radar':
                preparedData = this.prepareRadarChartData(newData);
                break;
            case 'doughnut':
                preparedData = this.prepareDoughnutChartData(newData);
                break;
            default:
                preparedData = newData;
        }

        chart.data = preparedData;
        chart.update('active');
    }

    /**
     * Destroy a specific chart
     * @param {string} canvasId - Canvas element ID
     */
    destroyChart(canvasId) {
        if (this.charts.has(canvasId)) {
            this.charts.get(canvasId).destroy();
            this.charts.delete(canvasId);
        }
    }

    /**
     * Destroy all charts
     */
    destroyAllCharts() {
        this.charts.forEach(chart => chart.destroy());
        this.charts.clear();
    }

    /**
     * Download chart as image
     * @param {string} canvasId - Canvas element ID
     * @param {string} filename - Download filename
     */
    downloadChart(canvasId, filename = 'chart.png') {
        const chart = this.charts.get(canvasId);
        if (!chart) {
            console.warn(`Chart with id '${canvasId}' not found`);
            return;
        }

        const url = chart.toBase64Image();
        const link = document.createElement('a');
        link.download = filename;
        link.href = url;
        link.click();
    }

    /**
     * Reset chart zoom
     * @param {string} canvasId - Canvas element ID
     */
    resetZoom(canvasId) {
        const chart = this.charts.get(canvasId);
        if (!chart) {
            console.warn(`Chart with id '${canvasId}' not found`);
            return;
        }

        if (chart.resetZoom) {
            chart.resetZoom();
        } else {
            chart.update();
        }
    }

    /**
     * Merge options objects
     * @param {Object} defaultOptions - Default options
     * @param {Object} customOptions - Custom options
     * @returns {Object} Merged options
     */
    mergeOptions(defaultOptions, customOptions) {
        return this.deepMerge(defaultOptions, customOptions);
    }

    /**
     * Deep merge objects
     * @param {Object} target - Target object
     * @param {Object} source - Source object
     * @returns {Object} Merged object
     */
    deepMerge(target, source) {
        const result = { ...target };

        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                result[key] = this.deepMerge(target[key] || {}, source[key]);
            } else {
                result[key] = source[key];
            }
        }

        return result;
    }
}

/**
 * Create global chart manager instance
 */
const chartManager = new ChartManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ChartManager, chartManager };
} else {
    window.ChartManager = ChartManager;
    window.chartManager = chartManager;
}