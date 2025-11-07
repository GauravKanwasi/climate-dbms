import pandas as pd
import numpy as np
from typing import List, Dict, Any, Optional, Tuple
import os
from datetime import datetime

class ClimateDataProcessor:
    def __init__(self, csv_path: str = None):
        """
        Initialize the climate data processor.

        Args:
            csv_path: Path to the climate data CSV file
        """
        self.csv_path = csv_path or os.path.join(os.path.dirname(__file__), 'data', 'climate_data.csv')
        self._data = None
        self._last_updated = None

    def load_climate_data(self) -> pd.DataFrame:
        """
        Load and validate climate data from CSV file.

        Returns:
            DataFrame with validated climate data

        Raises:
            FileNotFoundError: If CSV file doesn't exist
            ValueError: If CSV data is invalid
        """
        try:
            if not os.path.exists(self.csv_path):
                raise FileNotFoundError(f"Climate data file not found: {self.csv_path}")

            df = pd.read_csv(self.csv_path)

            # Validate required columns for new CSV structure
            required_columns = ['Year', 'Country', 'Avg Temperature (°C)', 'CO2 Emissions (Tons/Capita)',
                              'Sea Level Rise (mm)', 'Rainfall (mm)', 'Population',
                              'Renewable Energy (%)', 'Extreme Weather Events', 'Forest Area (%)']

            missing_columns = [col for col in required_columns if col not in df.columns]
            if missing_columns:
                raise ValueError(f"Missing required columns: {missing_columns}")

            # Rename columns to match expected format
            df = df.rename(columns={
                'Year': 'year',
                'Country': 'country',
                'Avg Temperature (°C)': 'temperature_avg',
                'CO2 Emissions (Tons/Capita)': 'co2_emissions_per_capita',
                'Sea Level Rise (mm)': 'sea_level_rise',
                'Rainfall (mm)': 'rainfall',
                'Population': 'population',
                'Renewable Energy (%)': 'renewable_energy',
                'Extreme Weather Events': 'extreme_weather_events',
                'Forest Area (%)': 'forest_area'
            })

            # Calculate total CO2 emissions for consistency
            df['co2_emissions'] = df['co2_emissions_per_capita'] * df['population'] / 1000000  # Convert to million tons

            # Add temperature change (calculate from baseline)
            temp_baseline = df.groupby('country')['temperature_avg'].first()
            df['temperature_change'] = df.apply(
                lambda row: row['temperature_avg'] - temp_baseline[row['country']], axis=1
            )

            # Validate data types and ranges
            df['year'] = pd.to_numeric(df['year'], errors='coerce')
            df['temperature_avg'] = pd.to_numeric(df['temperature_avg'], errors='coerce')
            df['temperature_change'] = pd.to_numeric(df['temperature_change'], errors='coerce')
            df['co2_emissions'] = pd.to_numeric(df['co2_emissions'], errors='coerce')
            df['co2_emissions_per_capita'] = pd.to_numeric(df['co2_emissions_per_capita'], errors='coerce')
            df['renewable_energy'] = pd.to_numeric(df['renewable_energy'], errors='coerce')
            df['population'] = pd.to_numeric(df['population'], errors='coerce')
            df['sea_level_rise'] = pd.to_numeric(df['sea_level_rise'], errors='coerce')
            df['rainfall'] = pd.to_numeric(df['rainfall'], errors='coerce')
            df['extreme_weather_events'] = pd.to_numeric(df['extreme_weather_events'], errors='coerce')
            df['forest_area'] = pd.to_numeric(df['forest_area'], errors='coerce')

            # Drop rows with invalid data
            df = df.dropna()

            # Validate ranges
            if not df['year'].between(2000, 2030).all():
                raise ValueError("Year values should be between 2000 and 2030")

            if not df['renewable_energy'].between(0, 100).all():
                raise ValueError("Renewable energy percentage should be between 0 and 100")

            if not df['forest_area'].between(0, 100).all():
                raise ValueError("Forest area percentage should be between 0 and 100")

            self._data = df
            self._last_updated = datetime.now().isoformat()

            return df

        except Exception as e:
            if isinstance(e, (FileNotFoundError, ValueError)):
                raise
            raise ValueError(f"Error loading climate data: {str(e)}")

    def get_data(self) -> pd.DataFrame:
        """Get cached data or load if not cached."""
        if self._data is None:
            self.load_climate_data()
        return self._data

    def get_available_countries(self) -> List[str]:
        """
        Get list of all available countries in the dataset.

        Returns:
            List of country names
        """
        df = self.get_data()
        return sorted(df['country'].unique().tolist())

    def get_available_years(self) -> List[int]:
        """
        Get list of all available years in the dataset.

        Returns:
            List of years
        """
        df = self.get_data()
        return sorted(df['year'].unique().tolist())

    def get_available_metrics(self) -> List[Dict[str, str]]:
        """
        Get list of all available metrics in the dataset.

        Returns:
            List of metric dictionaries with name, label, unit, and description
        """
        return [
            {
                "name": "temperature_avg",
                "label": "Average Temperature",
                "unit": "°C",
                "description": "Average annual temperature"
            },
            {
                "name": "temperature_change",
                "label": "Temperature Change",
                "unit": "°C",
                "description": "Temperature change from baseline (year 2000)"
            },
            {
                "name": "co2_emissions_per_capita",
                "label": "CO2 Emissions per Capita",
                "unit": "Tons/Capita",
                "description": "Annual CO2 emissions per person"
            },
            {
                "name": "co2_emissions",
                "label": "CO2 Emissions",
                "unit": "Million Tons",
                "description": "Total annual CO2 emissions"
            },
            {
                "name": "renewable_energy",
                "label": "Renewable Energy",
                "unit": "%",
                "description": "Percentage of renewable energy consumption"
            },
            {
                "name": "sea_level_rise",
                "label": "Sea Level Rise",
                "unit": "mm",
                "description": "Cumulative sea level rise from baseline"
            },
            {
                "name": "rainfall",
                "label": "Rainfall",
                "unit": "mm",
                "description": "Annual rainfall amount"
            },
            {
                "name": "extreme_weather_events",
                "label": "Extreme Weather Events",
                "unit": "Count",
                "description": "Number of extreme weather events"
            },
            {
                "name": "forest_area",
                "label": "Forest Area",
                "unit": "%",
                "description": "Percentage of land covered by forest"
            },
            {
                "name": "population",
                "label": "Population",
                "unit": "People",
                "description": "Total population"
            }
        ]

    def get_temperature_trends(self, countries: List[str] = None,
                             start_year: int = None,
                             end_year: int = None) -> Dict[str, Any]:
        """
        Calculate temperature trends for specified countries and years.

        Args:
            countries: List of countries to include (all if None)
            start_year: Start year filter
            end_year: End year filter

        Returns:
            Dictionary with temperature trend data
        """
        df = self.get_data().copy()

        # Apply filters
        if countries:
            df = df[df['country'].isin(countries)]

        if start_year:
            df = df[df['year'] >= start_year]

        if end_year:
            df = df[df['year'] <= end_year]

        if df.empty:
            return {"countries": [], "years": [], "values": {}, "changes": {}}

        # Group by country and year
        result = {
            "countries": sorted(df['country'].unique().tolist()),
            "years": sorted(df['year'].unique().tolist()),
            "values": {},
            "changes": {}
        }

        for country in result["countries"]:
            country_data = df[df['country'] == country].sort_values('year')
            result["values"][country] = country_data['temperature_avg'].tolist()
            result["changes"][country] = country_data['temperature_change'].tolist()

        return result

    def get_emissions_data(self, countries: List[str] = None,
                          year: int = None) -> Dict[str, Any]:
        """
        Get CO2 emissions data for specified countries and year.

        Args:
            countries: List of countries to include (all if None)
            year: Specific year (latest if None)

        Returns:
            Dictionary with emissions data
        """
        df = self.get_data().copy()

        # Apply filters
        if countries:
            df = df[df['country'].isin(countries)]

        if year:
            df = df[df['year'] == year]
        else:
            # Use latest year
            year = df['year'].max()
            df = df[df['year'] == year]

        if df.empty:
            return {"countries": [], "emissions": [], "year": year}

        # Sort by emissions (descending)
        df = df.sort_values('co2_emissions', ascending=False)

        return {
            "countries": df['country'].tolist(),
            "emissions": df['co2_emissions'].tolist(),
            "emissions_per_capita": df['co2_emissions_per_capita'].tolist(),
            "year": int(year) if year else None
        }

    def get_regional_comparisons(self, countries: List[str],
                                year: int = None) -> Dict[str, Any]:
        """
        Compare specified countries across multiple metrics.

        Args:
            countries: List of countries to compare
            year: Specific year (latest if None)

        Returns:
            Dictionary with comparison data
        """
        df = self.get_data().copy()

        # Apply filters
        df = df[df['country'].isin(countries)]

        if year:
            df = df[df['year'] == year]
        else:
            # Use latest year available for each country
            df = df.loc[df.groupby('country')['year'].idxmax()]

        if df.empty:
            return {"countries": [], "metrics": {}}

        # Prepare metrics for comparison
        metrics = {
            "temperature": {
                "label": "Average Temperature (°C)",
                "values": {}
            },
            "temperature_change": {
                "label": "Temperature Change (°C)",
                "values": {}
            },
            "emissions_per_capita": {
                "label": "CO2 Emissions (Tons/Capita)",
                "values": {}
            },
            "emissions": {
                "label": "CO2 Emissions (Million Tons)",
                "values": {}
            },
            "renewable": {
                "label": "Renewable Energy (%)",
                "values": {}
            },
            "sea_level": {
                "label": "Sea Level Rise (mm)",
                "values": {}
            },
            "rainfall": {
                "label": "Rainfall (mm)",
                "values": {}
            },
            "forest_area": {
                "label": "Forest Area (%)",
                "values": {}
            },
            "extreme_weather": {
                "label": "Extreme Weather Events",
                "values": {}
            }
        }

        for _, row in df.iterrows():
            country = row['country']
            metrics["temperature"]["values"][country] = round(row['temperature_avg'], 1)
            metrics["temperature_change"]["values"][country] = round(row['temperature_change'], 1)
            metrics["emissions_per_capita"]["values"][country] = round(row['co2_emissions_per_capita'], 1)
            metrics["emissions"]["values"][country] = round(row['co2_emissions'], 1)
            metrics["renewable"]["values"][country] = round(row['renewable_energy'], 1)
            metrics["sea_level"]["values"][country] = round(row['sea_level_rise'], 1)
            metrics["rainfall"]["values"][country] = round(row['rainfall'], 1)
            metrics["forest_area"]["values"][country] = round(row['forest_area'], 1)
            metrics["extreme_weather"]["values"][country] = int(row['extreme_weather_events'])

        return {
            "countries": sorted(df['country'].tolist()),
            "year": int(year) if year else int(df['year'].iloc[0]),
            "metrics": metrics
        }

    def get_summary_statistics(self) -> Dict[str, Any]:
        """
        Generate overview statistics and insights.

        Returns:
            Dictionary with summary statistics
        """
        df = self.get_data()
        latest_year = df['year'].max()
        latest_data = df[df['year'] == latest_year]

        # Global statistics
        global_avg_temp = df['temperature_avg'].mean()
        global_avg_change = df['temperature_change'].mean()
        total_emissions = latest_data['co2_emissions'].sum()
        avg_renewable = latest_data['renewable_energy'].mean()
        avg_forest_area = latest_data['forest_area'].mean()
        avg_sea_level_rise = latest_data['sea_level_rise'].mean()
        total_extreme_events = latest_data['extreme_weather_events'].sum()

        # Top emitters
        top_emitters = latest_data.nlargest(5, 'co2_emissions')[['country', 'co2_emissions']]
        top_emitters_per_capita = latest_data.nlargest(5, 'co2_emissions_per_capita')[['country', 'co2_emissions_per_capita']]

        # Temperature change leaders
        temp_change_leaders = df.groupby('country')['temperature_change'].last().nlargest(5)

        # Renewable energy leaders
        renewable_leaders = latest_data.nlargest(5, 'renewable_energy')[['country', 'renewable_energy']]

        # Forest area leaders
        forest_leaders = latest_data.nlargest(5, 'forest_area')[['country', 'forest_area']]

        return {
            "global_stats": {
                "average_temperature": round(global_avg_temp, 1),
                "average_temperature_change": round(global_avg_change, 2),
                "total_emissions": round(total_emissions, 1),
                "average_renewable_energy": round(avg_renewable, 1),
                "average_forest_area": round(avg_forest_area, 1),
                "average_sea_level_rise": round(avg_sea_level_rise, 1),
                "total_extreme_events": int(total_extreme_events),
                "latest_year": int(latest_year)
            },
            "top_emitters": [
                {"country": row['country'], "emissions": round(row['co2_emissions'], 1)}
                for _, row in top_emitters.iterrows()
            ],
            "top_emitters_per_capita": [
                {"country": row['country'], "emissions_per_capita": round(row['co2_emissions_per_capita'], 1)}
                for _, row in top_emitters_per_capita.iterrows()
            ],
            "temperature_change_leaders": [
                {"country": country, "change": round(change, 2)}
                for country, change in temp_change_leaders.items()
            ],
            "renewable_energy_leaders": [
                {"country": row['country'], "percentage": round(row['renewable_energy'], 1)}
                for _, row in renewable_leaders.iterrows()
            ],
            "forest_area_leaders": [
                {"country": row['country'], "percentage": round(row['forest_area'], 1)}
                for _, row in forest_leaders.iterrows()
            ],
            "data_summary": {
                "total_countries": len(df['country'].unique()),
                "year_range": [int(df['year'].min()), int(df['year'].max())],
                "total_data_points": len(df)
            },
            "last_updated": self._last_updated
        }

    def get_time_series_data(self, metric: str, countries: List[str] = None) -> Dict[str, Any]:
        """
        Get time series data for a specific metric.

        Args:
            metric: Metric name
            countries: List of countries to include (all if None)

        Returns:
            Dictionary with time series data
        """
        valid_metrics = [
            'temperature_avg', 'temperature_change', 'co2_emissions', 'co2_emissions_per_capita',
            'renewable_energy', 'sea_level_rise', 'rainfall', 'extreme_weather_events',
            'forest_area', 'population'
        ]

        if metric not in valid_metrics:
            raise ValueError(f"Invalid metric: {metric}. Valid metrics are: {valid_metrics}")

        df = self.get_data().copy()

        if countries:
            df = df[df['country'].isin(countries)]

        if df.empty:
            return {"countries": [], "years": [], "data": {}}

        # Pivot data for time series
        pivot_df = df.pivot(index='year', columns='country', values=metric)

        result = {
            "countries": sorted(pivot_df.columns.tolist()),
            "years": sorted(pivot_df.index.tolist()),
            "data": {}
        }

        for country in result["countries"]:
            result["data"][country] = [
                round(val, 2) if pd.notna(val) else None
                for val in pivot_df[country].tolist()
            ]

        return result

    def get_sea_level_trends(self, countries: List[str] = None) -> Dict[str, Any]:
        """
        Get sea level rise trends for specified countries.

        Args:
            countries: List of countries to include (all if None)

        Returns:
            Dictionary with sea level data
        """
        return self.get_time_series_data('sea_level_rise', countries)

    def get_forest_area_trends(self, countries: List[str] = None) -> Dict[str, Any]:
        """
        Get forest area trends for specified countries.

        Args:
            countries: List of countries to include (all if None)

        Returns:
            Dictionary with forest area data
        """
        return self.get_time_series_data('forest_area', countries)

    def get_extreme_weather_trends(self, countries: List[str] = None) -> Dict[str, Any]:
        """
        Get extreme weather events trends for specified countries.

        Args:
            countries: List of countries to include (all if None)

        Returns:
            Dictionary with extreme weather data
        """
        return self.get_time_series_data('extreme_weather_events', countries)

    def get_rainfall_trends(self, countries: List[str] = None) -> Dict[str, Any]:
        """
        Get rainfall trends for specified countries.

        Args:
            countries: List of countries to include (all if None)

        Returns:
            Dictionary with rainfall data
        """
        return self.get_time_series_data('rainfall', countries)