/**
 * Main Application Logic
 * Coordinates all components and handles user interactions
 */

class ClimateDashboard {
    constructor() {
        this.api = window.climateAPI;
        this.chartManager = window.chartManager;

        // Application state
        this.state = {
            countries: [],
            selectedCountries: [],
            years: [],
            currentYear: 2022,
            selectedMetric: 'temperature',
            selectedChartType: 'line',
            loading: false,
            error: null,
            data: {
                summary: null,
                temperature: null,
                emissions: null,
                renewable: null,
                comparison: null
            }
        };

        // DOM elements
        this.elements = {};

        // Initialize application
        this.init();
    }

    /**
     * Initialize the application
     */
    async init() {
        try {
            this.cacheElements();
            this.bindEvents();
            await this.loadInitialData();
            this.hideLoadingScreen();
            this.setupInitialState();
        } catch (error) {
            this.handleError(error);
            this.hideLoadingScreen();
        }
    }

    /**
     * Cache DOM elements
     */
    cacheElements() {
        // Loading screen
        this.elements.loadingScreen = document.getElementById('loading-screen');

        // Controls
        this.elements.countrySelect = document.getElementById('country-select');
        this.elements.yearRange = document.getElementById('year-range');
        this.elements.yearDisplay = document.getElementById('year-display');
        this.elements.metricTabs = document.querySelectorAll('.metric-tab');
        this.elements.chartTypeButtons = document.querySelectorAll('.chart-type-btn');

        // Overview cards
        this.elements.avgTemp = document.getElementById('avg-temp');
        this.elements.tempChange = document.getElementById('temp-change');
        this.elements.totalCo2 = document.getElementById('total-co2');
        this.elements.renewablePct = document.getElementById('renewable-pct');

        // Charts
        this.elements.mainChart = document.getElementById('main-chart');
        this.elements.comparisonChart = document.getElementById('comparison-chart');
        this.elements.mainChartLoading = document.getElementById('main-chart-loading');
        this.elements.comparisonChartLoading = document.getElementById('comparison-chart-loading');
        this.elements.mainChartTitle = document.getElementById('main-chart-title');
        this.elements.comparisonChartTitle = document.getElementById('comparison-chart-title');

        // Chart controls
        this.elements.zoomReset = document.getElementById('zoom-reset');
        this.elements.downloadChart = document.getElementById('download-chart');

        // Insights
        this.elements.topEmitters = document.getElementById('top-emitters');
        this.elements.tempLeaders = document.getElementById('temp-leaders');
        this.elements.renewableLeaders = document.getElementById('renewable-leaders');

        // Data table
        this.elements.toggleTable = document.getElementById('toggle-table');
        this.elements.tableContainer = document.getElementById('data-table-container');
        this.elements.dataTable = document.getElementById('data-table');
        this.elements.tableSearch = document.getElementById('table-search');
        this.elements.downloadCsv = document.getElementById('download-csv');

        // Navigation
        this.elements.importBtn = document.getElementById('import-btn');
        this.elements.submitfileBtn = document.getElementById('submit-file-btn');
        this.elements.uploadFile = document.getElementById('add-data');
        this.elements.exportBtn = document.getElementById('export-btn');
        this.elements.aboutBtn = document.getElementById('about-btn');

        // Modals
        this.elements.errorModal = document.getElementById('error-modal');
        this.elements.aboutModal = document.getElementById('about-modal');
        this.elements.errorMessage = document.getElementById('error-message');
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Country selection
        this.elements.countrySelect.addEventListener('change', () => {
            this.handleCountrySelection();
        });

        // Year range
        this.elements.yearRange.addEventListener('input', () => {
            this.handleYearRangeChange();
        });

        // Metric tabs
        this.elements.metricTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.handleMetricTabClick(tab);
            });
        });

        // Chart type buttons
        this.elements.chartTypeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.handleChartTypeClick(btn);
            });
        });

        // Chart controls
        this.elements.zoomReset.addEventListener('click', () => {
            this.handleZoomReset();
        });

        this.elements.downloadChart.addEventListener('click', () => {
            this.handleChartDownload();
        });

        // Data table
        this.elements.toggleTable.addEventListener('click', () => {
            this.toggleDataTable();
        });

        this.elements.tableSearch.addEventListener('input', () => {
            this.filterDataTable();
        });

        this.elements.downloadCsv.addEventListener('click', () => {
            this.downloadCSV();
        });

        // Navigation
        this.elements.importBtn.addEventListener('click', () => {
            this.handleImport();
        });
        
        this.elements.submitfileBtn.addEventListener('click', () => {
            this.handlesubmitData();
        });
        
        this.elements.exportBtn.addEventListener('click', () => {
            this.handleExport();
        });

        this.elements.aboutBtn.addEventListener('click', () => {
            this.showAboutModal();
        });

        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.closeModal(e.target.closest('.modal'));
            });
        });

        document.querySelectorAll('[id$="-modal-ok"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.closeModal(e.target.closest('.modal'));
            });
        });

        // Close modal on background click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    this.closeModal(modal);
                });
            }
        });
    }

    /**
     * Load initial data
     */
    async loadInitialData() {
        this.showLoading('Loading climate data...');

        try {
            const dashboardData = await this.api.getDashboardData();

            this.state.countries = dashboardData.countries;
            this.state.years = dashboardData.years;
            this.state.data.summary = dashboardData.summary;

            // Populate country select
            this.populateCountrySelect();

            // Set year range
            this.elements.yearRange.min = this.state.years[0];
            this.elements.yearRange.max = this.state.years[this.state.years.length - 1];
            this.elements.yearRange.value = this.state.years[this.state.years.length - 1];
            this.state.currentYear = this.state.years[this.state.years.length - 1];

            // Update overview cards
            this.updateOverviewCards();

            // Load initial chart data
            await this.loadChartData();

        } catch (error) {
            throw error;
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Setup initial state
     */
    setupInitialState() {
        // Select a few default countries
        const defaultCountries = ['USA', 'China', 'India', 'Germany'];
        defaultCountries.forEach(country => {
            if (this.state.countries.includes(country)) {
                this.state.selectedCountries.push(country);
                const option = this.elements.countrySelect.querySelector(`option[value="${country}"]`);
                if (option) option.selected = true;
            }
        });

        // Trigger initial data load
        this.handleCountrySelection();
    }

    /**
     * Populate country select dropdown
     */
    populateCountrySelect() {
        this.elements.countrySelect.innerHTML = '';

        this.state.countries.forEach(country => {
            const option = document.createElement('option');
            option.value = country;
            option.textContent = country;
            this.elements.countrySelect.appendChild(option);
        });
    }

    /**
     * Update overview cards with summary data
     */
    updateOverviewCards() {
        const summary = this.state.data.summary;
        if (!summary || !summary.global_stats) return;

        this.setTextContent(this.elements.avgTemp, summary.global_stats.average_temperature);
        this.setTextContent(this.elements.tempChange, `+${summary.global_stats.average_temperature_change}`);
        this.setTextContent(this.elements.totalCo2, summary.global_stats.total_emissions.toLocaleString());
        this.setTextContent(this.elements.renewablePct, summary.global_stats.average_renewable_energy);

        // Update insights
        this.updateInsights(summary);
    }

    /**
     * Update insights section
     */
    updateInsights(summary) {
        // Top emitters
        if (summary.top_emitters) {
            this.elements.topEmitters.innerHTML = summary.top_emitters
                .slice(0, 5)
                .map(emitter => `
                    <div class="insight-item">
                        <span class="insight-name">${emitter.country}</span>
                        <span class="insight-value">${emitter.emissions.toLocaleString()}</span>
                    </div>
                `)
                .join('');
        }

        // Temperature change leaders
        if (summary.temperature_change_leaders) {
            this.elements.tempLeaders.innerHTML = summary.temperature_change_leaders
                .slice(0, 5)
                .map(leader => `
                    <div class="insight-item">
                        <span class="insight-name">${leader.country}</span>
                        <span class="insight-value">+${leader.change}°C</span>
                    </div>
                `)
                .join('');
        }

        // Renewable energy leaders
        if (summary.renewable_energy_leaders) {
            this.elements.renewableLeaders.innerHTML = summary.renewable_energy_leaders
                .slice(0, 5)
                .map(leader => `
                    <div class="insight-item">
                        <span class="insight-name">${leader.country}</span>
                        <span class="insight-value">${leader.percentage}%</span>
                    </div>
                `)
                .join('');
        }
    }

    /**
     * Handle country selection change
     */
    async handleCountrySelection() {
        const selectedOptions = Array.from(this.elements.countrySelect.selectedOptions);
        this.state.selectedCountries = selectedOptions.map(option => option.value);

        if (this.state.selectedCountries.length === 0) {
            this.showWarning('Please select at least one country');
            return;
        }

        await this.loadChartData();
    }

    /**
     * Handle year range change
     */
    handleYearRangeChange() {
        this.state.currentYear = parseInt(this.elements.yearRange.value);
        this.elements.yearDisplay.textContent = `2010-${this.state.currentYear}`;
        this.loadChartData();
    }

    /**
     * Handle metric tab click
     */
    handleMetricTabClick(tab) {
        // Update active state
        this.elements.metricTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Update state
        this.state.selectedMetric = tab.dataset.metric;

        // Update chart title
        this.updateChartTitles();

        // Load new data
        this.loadChartData();
    }

    /**
     * Handle chart type click
     */
    handleChartTypeClick(btn) {
        // Update active state
        this.elements.chartTypeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update state
        this.state.selectedChartType = btn.dataset.type;

        // Reload charts with new type
        this.renderCharts();
    }

    /**
     * Load chart data based on current selections
     */
    async loadChartData() {
        if (this.state.selectedCountries.length === 0) return;

        this.showChartLoading();

        try {
            const filters = {
                countries: this.state.selectedCountries,
                endYear: this.state.currentYear
            };

            // Load data based on selected metric
            switch (this.state.selectedMetric) {
                case 'temperature':
                    this.state.data.temperature = await this.api.getTemperatureData(filters);
                    break;
                case 'emissions':
                    this.state.data.emissions = await this.api.getEmissionsData({
                        ...filters,
                        year: this.state.currentYear
                    });
                    break;
                case 'renewable':
                    this.state.data.renewable = await this.api.getTimeSeriesData('renewable_energy', filters);
                    break;
                case 'comparison':
                    this.state.data.comparison = await this.api.getComparisonData({
                        countries: this.state.selectedCountries,
                        year: this.state.currentYear
                    });
                    break;
            }

            // Load comparison data for side chart
            if (this.state.selectedMetric !== 'comparison') {
                this.state.data.comparison = await this.api.getComparisonData({
                    countries: this.state.selectedCountries.slice(0, 5), // Limit for readability
                    year: this.state.currentYear
                });
            }

            this.renderCharts();
            this.updateDataTable();

        } catch (error) {
            this.handleError(error);
        } finally {
            this.hideChartLoading();
        }
    }

    /**
     * Render charts based on current data
     */
    renderCharts() {
        const mainChartId = 'main-chart';
        const comparisonChartId = 'comparison-chart';

        // Destroy existing charts
        this.chartManager.destroyChart(mainChartId);
        this.chartManager.destroyChart(comparisonChartId);

        try {
            // Render main chart
            this.renderMainChart(mainChartId);

            // Render comparison chart
            if (this.state.data.comparison) {
                this.chartManager.createComparisonChart(comparisonChartId, this.state.data.comparison);
            }
        } catch (error) {
            console.error('Error rendering charts:', error);
            this.showError('Failed to render charts');
        }
    }

    /**
     * Render main chart based on selected metric
     */
    renderMainChart(canvasId) {
        const chartType = this.state.selectedChartType;
        let data;

        switch (this.state.selectedMetric) {
            case 'temperature':
                data = this.state.data.temperature;
                if (chartType === 'line') {
                    this.chartManager.createTemperatureChart(canvasId, data);
                } else if (chartType === 'bar') {
                    this.chartManager.createBarChart(canvasId, data);
                }
                break;

            case 'emissions':
                data = this.state.data.emissions;
                this.chartManager.createEmissionsChart(canvasId, data);
                break;

            case 'renewable':
                data = this.state.data.renewable;
                if (chartType === 'line') {
                    this.chartManager.createRenewableChart(canvasId, data);
                } else if (chartType === 'bar') {
                    this.chartManager.createBarChart(canvasId, data);
                }
                break;

            case 'comparison':
                data = this.state.data.comparison;
                if (chartType === 'radar') {
                    this.chartManager.createComparisonChart(canvasId, data);
                } else if (chartType === 'bar') {
                    this.chartManager.createBarChart(canvasId, data);
                }
                break;
        }
    }

    /**
     * Update chart titles
     */
    updateChartTitles() {
        const titles = {
            temperature: 'Temperature Trends',
            emissions: 'CO₂ Emissions',
            renewable: 'Renewable Energy',
            comparison: 'Regional Comparison'
        };

        this.elements.mainChartTitle.textContent = titles[this.state.selectedMetric] || 'Climate Data';
    }

    /**
     * Update data table
     */
    updateDataTable() {
        // This is a simplified implementation
        // In a real application, you would want to create a more comprehensive table
        const tableData = this.getCurrentTableData();
        if (!tableData) return;

        let tableHTML = `
            <thead>
                <tr>
                    <th>Country</th>
                    <th>Year</th>
                    <th>Temperature (°C)</th>
                    <th>CO₂ Emissions</th>
                    <th>Renewable Energy (%)</th>
                </tr>
            </thead>
            <tbody>
        `;

        // Add sample rows (in real implementation, use actual data)
        this.state.selectedCountries.slice(0, 10).forEach(country => {
            tableHTML += `
                <tr>
                    <td>${country}</td>
                    <td>${this.state.currentYear}</td>
                    <td>--</td>
                    <td>--</td>
                    <td>--</td>
                </tr>
            `;
        });

        tableHTML += '</tbody>';
        this.elements.dataTable.innerHTML = tableHTML;
    }

    /**
     * Get current data for table display
     */
    getCurrentTableData() {
        switch (this.state.selectedMetric) {
            case 'temperature':
                return this.state.data.temperature;
            case 'emissions':
                return this.state.data.emissions;
            case 'renewable':
                return this.state.data.renewable;
            case 'comparison':
                return this.state.data.comparison;
            default:
                return null;
        }
    }

    /**
     * Handle zoom reset
     */
    handleZoomReset() {
        this.chartManager.resetZoom('main-chart');
    }

    /**
     * Handle chart download
     */
    handleChartDownload() {
        const metricNames = {
            temperature: 'temperature-trends',
            emissions: 'co2-emissions',
            renewable: 'renewable-energy',
            comparison: 'regional-comparison'
        };

        const filename = `climate-${metricNames[this.state.selectedMetric]}-${new Date().toISOString().split('T')[0]}.png`;
        this.chartManager.downloadChart('main-chart', filename);
    }

    /**
     * Toggle data table visibility
     */
    toggleDataTable() {
        const isVisible = this.elements.tableContainer.style.display !== 'none';
        this.elements.tableContainer.style.display = isVisible ? 'none' : 'block';
        this.elements.toggleTable.textContent = isVisible ? '👁️ Toggle Table' : '👁️‍🗨️ Hide Table';
    }

    /**
     * Filter data table
     */
    filterDataTable() {
        const searchTerm = this.elements.tableSearch.value.toLowerCase();
        const rows = this.elements.dataTable.querySelectorAll('tbody tr');

        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(searchTerm) ? '' : 'none';
        });
    }

    /**
     * Download CSV data
     */
    async downloadCSV() {
        try {
            const dataType = this.state.selectedMetric;
            const filters = {
                countries: this.state.selectedCountries,
                endYear: this.state.currentYear
            };

            const csvData = await this.api.exportData(dataType, filters);
            const blob = new Blob([csvData], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `climate-${dataType}-data-${new Date().toISOString().split('T')[0]}.csv`;
            link.click();

            URL.revokeObjectURL(url);
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Handle export functionality
     */
    handleExport() {
        // Create a simple export menu
        const exportOptions = [
            { label: 'Download Chart as PNG', action: () => this.handleChartDownload() },
            { label: 'Download Data as CSV', action: () => this.downloadCSV() },
            { label: 'Copy Shareable Link', action: () => this.copyShareableLink() }
        ];

        // For simplicity, just trigger chart download
        this.handleChartDownload();
    }
    
    /**
     * Handle import functionality
     */
     handleImport(){
		 if (this.elements.uploadFile) {
			const currentDisplay = this.elements.uploadFile.style.display;
			this.elements.uploadFile.style.display = (currentDisplay === 'none' || currentDisplay === '') ? 'inline' : 'none';
			//this.elements.uploadFile.style.height = (currentDisplay === 'none' || currentDisplay === '') ? 'auto' : 'auto';
			this.elements.submitfileBtn.style.display = (currentDisplay === 'none' || currentDisplay === '') ? 'inline' : 'none';
		}
	 }
	 
	 /**
     * Handle submit data functionality
     */
	 handlesubmitData(){
		 
	}

    /**
     * Copy shareable link to clipboard
     */
    copyShareableLink() {
        const url = new URL(window.location);
        url.searchParams.set('countries', this.state.selectedCountries.join(','));
        url.searchParams.set('metric', this.state.selectedMetric);
        url.searchParams.set('year', this.state.currentYear);

        navigator.clipboard.writeText(url.toString()).then(() => {
            this.showSuccess('Link copied to clipboard!');
        }).catch(() => {
            this.showError('Failed to copy link');
        });
    }

    /**
     * Show about modal
     */
    showAboutModal() {
        this.elements.aboutModal.classList.add('active');
    }

    /**
     * Close modal
     */
    closeModal(modal) {
        modal.classList.remove('active');
    }

    /**
     * Show loading screen
     */
    showLoadingScreen() {
        this.elements.loadingScreen.classList.remove('hidden');
    }

    /**
     * Hide loading screen
     */
    hideLoadingScreen() {
        this.elements.loadingScreen.classList.add('hidden');
    }

    /**
     * Show loading state
     */
    showLoading(message = 'Loading...') {
        this.state.loading = true;
        // Update UI loading states if needed
    }

    /**
     * Hide loading state
     */
    hideLoading() {
        this.state.loading = false;
        // Update UI loading states if needed
    }

    /**
     * Show chart loading
     */
    showChartLoading() {
        this.elements.mainChartLoading.classList.remove('hidden');
        this.elements.comparisonChartLoading.classList.remove('hidden');
    }

    /**
     * Hide chart loading
     */
    hideChartLoading() {
        this.elements.mainChartLoading.classList.add('hidden');
        this.elements.comparisonChartLoading.classList.add('hidden');
    }

    /**
     * Handle errors
     */
    handleError(error) {
        console.error('Application error:', error);
        this.state.error = error;

        const message = error instanceof window.APIError ? error.getUserMessage() : error.message;
        this.showError(message);
    }

    /**
     * Show error message
     */
    showError(message) {
        this.elements.errorMessage.textContent = message;
        this.elements.errorModal.classList.add('active');
    }

    /**
     * Show warning message
     */
    showWarning(message) {
        // For simplicity, use error modal for warnings too
        this.showError(message);
    }

    /**
     * Show success message
     */
    showSuccess(message) {
        // Simple toast implementation
        const toast = document.createElement('div');
        toast.className = 'toast success';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #48bb78;
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 10000;
            transform: translateY(100px);
            transition: transform 0.3s ease;
        `;

        document.body.appendChild(toast);

        // Animate in
        setTimeout(() => {
            toast.style.transform = 'translateY(0)';
        }, 100);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.transform = 'translateY(100px)';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    /**
     * Set text content safely
     */
    setTextContent(element, content) {
        if (element) {
            element.textContent = content;
        }
    }
}

/**
 * Initialize application when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    // Check for Chart.js availability
    if (typeof Chart === 'undefined') {
        console.error('Chart.js is not loaded');
        alert('Chart.js library is required but not loaded. Please check your internet connection.');
        return;
    }

    // Initialize the dashboard
    window.climateDashboard = new ClimateDashboard();
});

/**
 * Handle page visibility changes
 */
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.climateDashboard) {
        // Refresh data when page becomes visible again
        // window.climateDashboard.loadChartData();
    }
});

/**
 * Handle online/offline status
 */
window.addEventListener('online', () => {
    if (window.climateDashboard) {
        window.climateDashboard.showSuccess('Connection restored');
    }
});

window.addEventListener('offline', () => {
    if (window.climateDashboard) {
        window.climateDashboard.showWarning('Connection lost - some features may not work');
    }
});
