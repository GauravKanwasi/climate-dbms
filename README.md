# Climate Visualization Dashboard

An interactive web-based climate data visualization platform that provides comprehensive insights into global climate patterns, temperature trends, CO2 emissions, and renewable energy adoption across different countries and regions.

## 🌟 Features

### 📊 Interactive Visualizations
- **Temperature Trends**: Multi-line charts showing temperature changes over time
- **CO₂ Emissions**: Bar charts displaying emissions by country with ranking
- **Renewable Energy**: Time series visualization of renewable energy adoption
- **Regional Comparisons**: Radar charts for multi-metric country comparisons
- **Dynamic Chart Types**: Switch between line, bar, and radar chart visualizations

### 🎛️ Advanced Filtering
- **Country Selection**: Multi-select dropdown for comparing multiple countries
- **Time Range Control**: Interactive slider to filter data by year range
- **Metric Tabs**: Switch between temperature, emissions, renewable energy, and comparison views
- **Real-time Updates**: Charts update instantly when filters change

### 📈 Data Insights
- **Global Overview**: Key climate statistics at a glance
- **Top Emitters**: Countries with highest CO₂ emissions
- **Temperature Change Leaders**: Countries experiencing most significant warming
- **Renewable Energy Champions**: Leaders in renewable energy adoption
- **Summary Statistics**: Comprehensive climate data analysis

### 🎨 User Experience
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Loading States**: Smooth transitions with loading indicators
- **Error Handling**: User-friendly error messages and recovery options
- **Export Options**: Download charts as images and data as CSV
- **Accessibility**: Full keyboard navigation and screen reader support

## 🏗️ Architecture

### Backend (Python Flask)
```
backend/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── data_processor.py      # CSV data processing and analysis
├── api/
│   ├── __init__.py
│   ├── routes.py          # RESTful API endpoints
│   └── models.py          # Data models and response formats
└── data/
    └── climate_data.csv   # Sample climate dataset
```

### Frontend (HTML/CSS/JavaScript)
```
frontend/
├── index.html            # Main application interface
├── css/
│   └── styles.css        # Responsive CSS styling
├── js/
│   ├── app.js            # Main application logic
│   ├── charts.js         # Chart rendering with Chart.js
│   └── api.js            # API communication module
└── assets/
    └── icons/            # UI icons and images
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser with JavaScript enabled

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd CLIMATE
   ```

2. **Set up the backend**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Start the Flask server**
   ```bash
   python app.py
   ```

4. **Access the application**

   Open your web browser and navigate to:
   ```
   http://localhost:5000
   ```

   The application will serve both the backend API and frontend from the same server.

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Available Endpoints

#### Countries and Years
- `GET /countries` - List of available countries
- `GET /years` - List of available years
- `GET /metrics` - List of available climate metrics

#### Climate Data
- `GET /data/temperature` - Temperature trend data
- `GET /data/emissions` - CO₂ emissions data
- `GET /data/compare` - Regional comparison data
- `GET /data/timeseries` - Time series data for specific metrics

#### Summary and Health
- `GET /summary` - Overview statistics and insights
- `GET /health` - API health check

### Query Parameters

#### Temperature Data
```
GET /data/temperature?countries=USA,China&start_year=2010&end_year=2022
```

#### Emissions Data
```
GET /data/emissions?countries=USA,China&year=2022
```

#### Comparison Data
```
GET /data/compare?countries=USA,China,India&year=2022
```

#### Time Series Data
```
GET /data/timeseries?metric=renewable_energy&countries=USA,China
```

### Response Format

All API responses follow this standard format:

```json
{
  "status": "success",
  "data": {
    // Response data varies by endpoint
  },
  "metadata": {
    "source": "climate_data.csv",
    "filters": {
      // Applied filters
    }
  }
}
```

## 📊 Data Structure

### Climate Data Format

The application uses CSV data with the following structure:

```csv
country,year,temperature_avg,temperature_change,co2_emissions,renewable_energy,population
USA,2010,14.5,0.8,5300,8.5,310000000
China,2010,12.1,1.2,8300,15.2,1340000000
```

### Field Descriptions

- **country**: Country name
- **year**: Year of measurement
- **temperature_avg**: Average annual temperature (°C)
- **temperature_change**: Temperature change from baseline (°C)
- **co2_emissions**: Annual CO₂ emissions (million tons)
- **renewable_energy**: Renewable energy percentage (%)
- **population**: Total population

## 🎨 Customization

### Adding New Countries

1. Add data to `backend/data/climate_data.csv`
2. Restart the Flask server
3. Countries will appear automatically in the dropdown

### Modifying Chart Colors

Edit the CSS custom properties in `frontend/css/styles.css`:

```css
:root {
  --primary-color: #2c7a7b;
  --temp-cold: #3182ce;
  --temp-hot: #e53e3e;
  /* ... other color variables */
}
```

### Adding New Metrics

1. Update the data processor in `backend/data_processor.py`
2. Add new API endpoints in `backend/api/routes.py`
3. Update frontend chart rendering in `frontend/js/charts.js`
4. Add new metric tab in `frontend/js/app.js`

## 🧪 Testing

### Manual Testing Checklist

#### Basic Functionality
- [ ] Application loads without errors
- [ ] Initial charts display with sample data
- [ ] Country selection works correctly
- [ ] Year range slider updates charts
- [ ] Metric tabs switch data views

#### API Integration
- [ ] All endpoints return valid JSON responses
- [ ] CORS headers allow frontend communication
- [ ] Error handling works for invalid parameters
- [ ] Response times are acceptable (<2 seconds)

#### User Interactions
- [ ] Chart hover tooltips display correctly
- [ ] Zoom and pan controls work
- [ ] Chart download functionality works
- [ ] Data table search and filter work
- [ ] Export to CSV works correctly

#### Responsive Design
- [ ] Desktop layout (1920x1080) works correctly
- [ ] Tablet layout (768x1024) is responsive
- [ ] Mobile layout (375x667) is functional
- [ ] Touch interactions work on mobile devices

### Automated Testing

The application can be extended with automated tests:

```bash
# Backend tests (pytest)
cd backend
pytest tests/

# Frontend tests (Jest)
cd frontend
npm test
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
FLASK_HOST=0.0.0.0
FLASK_PORT=5000
FLASK_DEBUG=True
```

### Production Deployment

For production deployment:

1. **Backend Configuration**
   ```env
   FLASK_DEBUG=False
   FLASK_HOST=127.0.0.1
   ```

2. **Use a WSGI Server**
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 app:app
   ```

3. **Set up Reverse Proxy** (nginx/Apache)
4. **Enable HTTPS** with SSL certificates

## 📈 Performance

### Optimization Features

- **Data Caching**: API responses cached for 5 minutes
- **Lazy Loading**: Chart data loaded only when needed
- **Debounced Filters**: Reduced API calls during filter changes
- **Compressed Responses**: Gzip compression for API responses
- **Optimized Charts**: Efficient Chart.js configuration

### Monitoring

Monitor application performance with:

- **API Response Times**: Health check endpoint
- **Error Rates**: Comprehensive error logging
- **Memory Usage**: Efficient data processing
- **Chart Performance**: Optimized rendering

## 🤝 Contributing

### Development Setup

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Code Style

- **Python**: Follow PEP 8 guidelines
- **JavaScript**: Use ESLint configuration
- **CSS**: Follow BEM methodology
- **HTML**: Use semantic HTML5 elements

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙋‍♂️ Support

### Common Issues

**Application won't start**
- Check Python version (3.8+ required)
- Verify all dependencies installed
- Check if port 5000 is available

**Charts not displaying**
- Verify Chart.js is loading (check browser console)
- Check API connectivity
- Ensure data format is correct

**Data not updating**
- Check browser console for errors
- Verify API endpoints are responding
- Check network connectivity

### Getting Help

1. Check this README for common solutions
2. Review browser console for error messages
3. Check Flask server logs for backend issues
4. Create an issue with detailed information

## 🔮 Future Enhancements

### Planned Features

- **Real-time Data**: Integration with live climate APIs
- **Advanced Analytics**: Statistical analysis and predictions
- **Geographic Maps**: Interactive world maps with climate data
- **Data Import**: Upload custom climate datasets
- **User Accounts**: Save preferences and custom views
- **Mobile App**: Native mobile application
- **API Expansion**: More comprehensive climate metrics
- **Machine Learning**: Climate trend predictions

### Data Sources

Future versions may integrate with:
- NASA Climate Data
- NOAA Weather Service
- IPCC Reports
- World Bank Climate Data
- European Environment Agency

---

**Built with ❤️ for climate awareness and data transparency**