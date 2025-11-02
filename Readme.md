# Climate Dashboard

A real-time climate data tracking and visualization platform. Monitor global climate metrics, add new data points, and analyze trends across countries and years.

## What It Does

**Track Climate Metrics**
- Monitor average temperature, CO₂ emissions, sea level rise, rainfall patterns, and renewable energy adoption
- View data across multiple countries and time periods
- See live statistics update based on your filters

**Visualize Trends**
- Temperature trends over time or by country
- CO₂ emission patterns with year-over-year comparison
- Sea level rise visualization
- Correlation analysis between CO₂ emissions and temperature

**Manage Data**
- Add new climate records from the web interface
- Filter data by country or year to focus on specific regions
- Export data to CSV for external analysis
- View the actual data values displayed beneath each chart

**Real-Time Stats**
- Average temperature calculation
- CO₂ emissions averages
- Total extreme weather events count
- Renewable energy percentage tracking

## What It Doesn't Do

- **Doesn't predict future climate** - it's a tracking tool, not a forecasting system
- **Doesn't validate data accuracy** - it stores what you enter without external verification
- **Doesn't perform complex statistical analysis** - focuses on visualization, not deep analytics
- **Doesn't support user accounts** - single shared database, no authentication
- **Doesn't handle large-scale data** - designed for moderate datasets, not big data
- **Doesn't auto-update from external sources** - requires manual data entry
- **Doesn't provide real-time API feeds** - all data is stored locally in SQLite

## Quick Start

### Requirements
```
Flask
Flask-SQLAlchemy
```

### Installation

1. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Prepare your data**
   - Place `Climate_change_DataSets.csv` in the same directory as `app.py`
   - CSV should have columns: Year, Country, Avg Temperature (°C), CO2 Emissions (Tons/Capita), Sea Level Rise (mm), Rainfall (mm), Population, Renewable Energy (%), Extreme Weather Events, Forest Area (%)

3. **Run the app**
   ```bash
   python app.py
   ```

4. **Open in browser**
   ```
   http://localhost:5000
   ```

## Features

### Dashboard
- 4 quick-stat cards showing key metrics
- Real-time updates as you filter or add data

### Charts
1. **Temperature Trend** - Line chart tracking average temperatures
2. **CO₂ Emissions** - Emissions over time or by location
3. **Sea Level Rise** - Visual tracking of sea level changes
4. **CO₂ vs Temperature** - Scatter plot showing correlation

### Filters
- **Country Filter** - Focus on specific regions
- **Year Filter** - View data from particular time periods
- Filters apply to all charts and statistics simultaneously

### Data Entry Form
- Quick add form for new climate records
- Input fields for all 10 data metrics
- Validation and error messaging

### Export
- Download current view as CSV
- Useful for further analysis in spreadsheet tools

## API Endpoints

### Get Climate Data
```
GET /api/data?country=USA&year=2020
```
Returns all climate records, optionally filtered by country and/or year.

### Get Available Filters
```
GET /api/filters
```
Returns lists of all unique countries and years in the database.

### Add New Entry
```
POST /api/add_entry
Content-Type: application/json

{
  "year": 2024,
  "country": "USA",
  "avg_temperature": 15.2,
  "co2_emissions": 8.5,
  "sea_level_rise": 3.1,
  "rainfall": 800.5,
  "population": 330000000,
  "renewable_energy": 12.5,
  "extreme_weather_events": 5,
  "forest_area": 33.9
}
```

### Get Statistics
```
GET /api/stats?country=USA
```
Returns aggregated statistics (average temperature, CO₂, total weather events, renewable energy %).

### Delete Entry
```
DELETE /api/delete/1
```
Removes a specific data entry by ID.

## File Structure

```
├── app.py                          # Flask backend & database
├── index.html                      # Web interface & charts
├── requirements.txt                # Python dependencies
├── Climate_change_DataSets.csv    # Data source (your CSV file)
└── climate.db                      # SQLite database (auto-created)
```

## Data Fields

Each climate record contains:
- **Year** - The year of measurement
- **Country** - Country name
- **Avg Temperature** - Average temperature in °C
- **CO2 Emissions** - CO₂ per capita in tons
- **Sea Level Rise** - Sea level change in mm
- **Rainfall** - Annual rainfall in mm
- **Population** - Country population
- **Renewable Energy** - Renewable energy as percentage
- **Extreme Weather Events** - Count of extreme events
- **Forest Area** - Forest coverage as percentage

## Usage Tips

- **First load** - The app automatically creates and populates the database from your CSV on first run
- **Filtering** - Use country filter to focus on one region, or year filter to see a specific time period
- **Charts update live** - All visualizations refresh instantly when you change filters
- **Data display** - Each chart shows the actual values being plotted underneath the graph
- **Adding data** - Use the form on the left to add new records; updates reflect immediately
- **Export workflow** - Filter your data first, then export to get a subset for external analysis

## Performance Notes

- Handles thousands of data points smoothly
- Charts redraw in real-time without lag
- Database queries are optimized with proper ordering
- Responsive design works on mobile, tablet, and desktop

## Future Possibilities

While the current version covers the essentials, here are things you could add:
- User authentication and multiple datasets
- Advanced filtering (date ranges, data validation ranges)
- Comparison mode (side-by-side country or year comparison)
- Data import from external APIs
- Prediction models using historical data
- Custom chart creation and saved views

---

Built to be simple, straightforward, and useful for tracking real-world climate data.