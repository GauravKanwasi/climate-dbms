/**
 * API Communication Module
 * Handles all communication with the backend API
 */

class ClimateAPI {
    constructor(baseURL = 'http://0.0.0.0:5000') {
        this.baseURL = baseURL;
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
    }

    /**
     * Generic API request method
     * @param {string} endpoint - API endpoint
     * @param {Object} options - Request options
     * @returns {Promise} Response data
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const cacheKey = `${url}${JSON.stringify(options)}`;

        // Check cache first
        if (options.cache !== false && this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTimeout) {
                return cached.data;
            }
        }

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new APIError(
                    `HTTP ${response.status}: ${response.statusText}`,
                    response.status,
                    endpoint
                );
            }

            const data = await response.json();

            // Validate response format
            if (data.status === 'error') {
                throw new APIError(data.message || 'Unknown API error', 500, endpoint);
            }

            // Cache successful responses
            if (options.cache !== false) {
                this.cache.set(cacheKey, {
                    data: data.data,
                    timestamp: Date.now()
                });
            }

            return data.data;

        } catch (error) {
            if (error instanceof APIError) {
                throw error;
            }
            throw new APIError(
                `Network error: ${error.message}`,
                0,
                endpoint
            );
        }
    }

    /**
     * Clear API cache
     */
    clearCache() {
        this.cache.clear();
    }

    /**
     * Get available countries
     * @returns {Promise<Array<string>>} List of country names
     */
    async getCountries() {
        return this.request('/api/countries');
    }

    /**
     * Get available years
     * @returns {Promise<Array<number>>} List of years
     */
    async getYears() {
        return this.request('/api/years');
    }

    /**
     * Get available metrics
     * @returns {Promise<Array<Object>>} List of metrics
     */
    async getMetrics() {
        return this.request('/api/metrics');
    }

    /**
     * Get temperature trend data
     * @param {Object} filters - Filter options
     * @param {Array<string>} filters.countries - Countries to include
     * @param {number} filters.startYear - Start year
     * @param {number} filters.endYear - End year
     * @returns {Promise<Object>} Temperature trend data
     */
    async getTemperatureData(filters = {}) {
        const params = new URLSearchParams();

        if (filters.countries && filters.countries.length > 0) {
            params.append('countries', filters.countries.join(','));
        }

        if (filters.startYear) {
            params.append('start_year', filters.startYear);
        }

        if (filters.endYear) {
            params.append('end_year', filters.endYear);
        }

        const endpoint = params.toString()
            ? `/api/data/temperature?${params.toString()}`
            : '/api/data/temperature';

        return this.request(endpoint);
    }

    /**
     * Get CO2 emissions data
     * @param {Object} filters - Filter options
     * @param {Array<string>} filters.countries - Countries to include
     * @param {number} filters.year - Specific year
     * @returns {Promise<Object>} Emissions data
     */
    async getEmissionsData(filters = {}) {
        const params = new URLSearchParams();

        if (filters.countries && filters.countries.length > 0) {
            params.append('countries', filters.countries.join(','));
        }

        if (filters.year) {
            params.append('year', filters.year);
        }

        const endpoint = params.toString()
            ? `/api/data/emissions?${params.toString()}`
            : '/api/data/emissions';

        return this.request(endpoint);
    }

    /**
     * Get regional comparison data
     * @param {Object} filters - Filter options
     * @param {Array<string>} filters.countries - Countries to compare (required)
     * @param {number} filters.year - Specific year
     * @returns {Promise<Object>} Comparison data
     */
    async getComparisonData(filters = {}) {
        if (!filters.countries || filters.countries.length === 0) {
            throw new Error('Countries parameter is required for comparison data');
        }

        const params = new URLSearchParams();
        params.append('countries', filters.countries.join(','));

        if (filters.year) {
            params.append('year', filters.year);
        }

        const endpoint = `/api/data/compare?${params.toString()}`;
        return this.request(endpoint);
    }

    /**
     * Get time series data for a specific metric
     * @param {string} metric - Metric name
     * @param {Object} filters - Filter options
     * @param {Array<string>} filters.countries - Countries to include
     * @returns {Promise<Object>} Time series data
     */
    async getTimeSeriesData(metric, filters = {}) {
        if (!metric) {
            throw new Error('Metric parameter is required for time series data');
        }

        const params = new URLSearchParams();
        params.append('metric', metric);

        if (filters.countries && filters.countries.length > 0) {
            params.append('countries', filters.countries.join(','));
        }

        const endpoint = `/api/data/timeseries?${params.toString()}`;
        return this.request(endpoint);
    }

    /**
     * Get summary statistics
     * @returns {Promise<Object>} Summary statistics
     */
    async getSummaryStats() {
        return this.request('/api/summary');
    }

    /**
     * Health check
     * @returns {Promise<Object>} Health status
     */
    async healthCheck() {
        return this.request('/api/health', { cache: false });
    }

    /**
     * Get filtered data for charts based on metric type
     * @param {string} metricType - Type of metric ('temperature', 'emissions', 'renewable', 'comparison')
     * @param {Object} filters - Filter options
     * @returns {Promise<Object>} Chart data
     */
    async getChartData(metricType, filters = {}) {
        switch (metricType) {
            case 'temperature':
                return this.getTemperatureData(filters);

            case 'emissions':
                return this.getEmissionsData(filters);

            case 'renewable':
                return this.getTimeSeriesData('renewable_energy', filters);

            case 'comparison':
                return this.getComparisonData(filters);

            default:
                throw new Error(`Unknown metric type: ${metricType}`);
        }
    }

    /**
     * Get comprehensive data for dashboard
     * @param {Object} filters - Filter options
     * @returns {Promise<Object>} Dashboard data
     */
    async getDashboardData(filters = {}) {
        const requests = [
            this.getSummaryStats(),
            this.getCountries(),
            this.getYears()
        ];

        const [summary, countries, years] = await Promise.all(requests);

        return {
            summary,
            countries,
            years,
            availableMetrics: await this.getMetrics()
        };
    }

    /**
     * Export data as CSV
     * @param {string} dataType - Type of data to export
     * @param {Object} filters - Filter options
     * @returns {Promise<Blob>} CSV data as blob
     */
    async exportData(dataType, filters = {}) {
        let data;

        try {
            switch (dataType) {
                case 'temperature':
                    data = await this.getTemperatureData(filters);
                    break;
                case 'emissions':
                    data = await this.getEmissionsData(filters);
                    break;
                case 'renewable':
                    data = await this.getTimeSeriesData('renewable_energy', filters);
                    break;
                default:
                    throw new Error(`Unknown data type: ${dataType}`);
            }

            return this.convertToCSV(data);
        } catch (error) {
            throw new Error(`Failed to export ${dataType} data: ${error.message}`);
        }
    }

    /**
     * Convert data object to CSV format
     * @param {Object} data - Data to convert
     * @returns {string} CSV string
     */
    convertToCSV(data) {
        if (!data || !data.countries || !data.years) {
            throw new Error('Invalid data format for CSV export');
        }

        const headers = ['Country', 'Year', 'Value'];
        const rows = [headers];

        data.countries.forEach(country => {
            if (data.data && data.data[country]) {
                data.data[country].forEach((value, index) => {
                    const year = data.years[index];
                    rows.push([country, year, value || '']);
                });
            }
        });

        return rows.map(row => row.join(',')).join('\n');
    }
}

/**
 * Custom API Error class
 */
class APIError extends Error {
    constructor(message, status, endpoint) {
        super(message);
        this.name = 'APIError';
        this.status = status;
        this.endpoint = endpoint;
    }

    /**
     * Get user-friendly error message
     * @returns {string} User-friendly message
     */
    getUserMessage() {
        if (this.status === 0) {
            return 'Network connection failed. Please check your internet connection.';
        } else if (this.status === 404) {
            return 'The requested data was not found.';
        } else if (this.status === 500) {
            return 'Server error occurred. Please try again later.';
        } else if (this.status === 503) {
            return 'Service temporarily unavailable. Please try again later.';
        } else {
            return this.message || 'An unexpected error occurred.';
        }
    }
}

/**
 * Create global API instance
 */
const climateAPI = new ClimateAPI();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ClimateAPI, APIError, climateAPI };
} else {
    window.ClimateAPI = ClimateAPI;
    window.APIError = APIError;
    window.climateAPI = climateAPI;
}
