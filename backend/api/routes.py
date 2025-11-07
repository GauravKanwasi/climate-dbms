from flask import Blueprint, request, jsonify
from typing import Dict, Any, List
import sys
import os

# Add the parent directory to the path to import data_processor
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from data_processor import ClimateDataProcessor
from .models import APIResponse

# Create Blueprint
api_bp = Blueprint('api', __name__, url_prefix='/api')

# Initialize data processor
data_processor = ClimateDataProcessor()

def create_success_response(data: Any, metadata: Dict[str, Any] = None) -> APIResponse:
    """Create a standardized success response."""
    return APIResponse(
        status="success",
        data=data,
        metadata=metadata or {}
    )

def create_error_response(message: str, status_code: int = 400) -> tuple:
    """Create a standardized error response."""
    response = APIResponse(
        status="error",
        data=None,
        message=message
    )
    return jsonify(response.__dict__), status_code

@api_bp.route('/countries', methods=['GET'])
def get_countries():
    """
    Get list of available countries.

    Query Parameters:
        None

    Returns:
        JSON list of country names
    """
    try:
        countries = data_processor.get_available_countries()
        response = create_success_response(countries)
        return jsonify(response.__dict__)
    except Exception as e:
        return create_error_response(f"Failed to fetch countries: {str(e)}", 500)

@api_bp.route('/years', methods=['GET'])
def get_years():
    """
    Get list of available years in the dataset.

    Returns:
        JSON list of years
    """
    try:
        years = data_processor.get_available_years()
        response = create_success_response(years)
        return jsonify(response.__dict__)
    except Exception as e:
        return create_error_response(f"Failed to fetch years: {str(e)}", 500)

@api_bp.route('/metrics', methods=['GET'])
def get_metrics():
    """
    Get list of available climate metrics.

    Returns:
        JSON list of available metrics
    """
    try:
        metrics = data_processor.get_available_metrics()
        response = create_success_response(metrics)
        return jsonify(response.__dict__)
    except Exception as e:
        return create_error_response(f"Failed to fetch metrics: {str(e)}", 500)

@api_bp.route('/data/temperature', methods=['GET'])
def get_temperature_data():
    """
    Get temperature trend data for specified countries and years.

    Query Parameters:
        countries: Comma-separated list of country names (optional)
        start_year: Start year for filtering (optional)
        end_year: End year for filtering (optional)

    Returns:
        Temperature trend data
    """
    try:
        # Parse query parameters
        countries = request.args.get('countries')
        countries = countries.split(',') if countries else None

        start_year = request.args.get('start_year', type=int)
        end_year = request.args.get('end_year', type=int)

        # Get temperature data
        data = data_processor.get_temperature_trends(
            countries=countries,
            start_year=start_year,
            end_year=end_year
        )

        metadata = {
            "source": "climate_data.csv",
            "filters": {
                "countries": countries,
                "start_year": start_year,
                "end_year": end_year
            }
        }

        response = create_success_response(data, metadata)
        return jsonify(response.__dict__)

    except Exception as e:
        return create_error_response(f"Failed to fetch temperature data: {str(e)}", 500)

@api_bp.route('/data/emissions', methods=['GET'])
def get_emissions_data():
    """
    Get CO2 emissions data for specified countries and year.

    Query Parameters:
        countries: Comma-separated list of country names (optional)
        year: Specific year (optional, defaults to latest)

    Returns:
        CO2 emissions data
    """
    try:
        # Parse query parameters
        countries = request.args.get('countries')
        countries = countries.split(',') if countries else None

        year = request.args.get('year', type=int)

        # Get emissions data
        data = data_processor.get_emissions_data(
            countries=countries,
            year=year
        )

        metadata = {
            "source": "climate_data.csv",
            "filters": {
                "countries": countries,
                "year": year
            }
        }

        response = create_success_response(data, metadata)
        return jsonify(response.__dict__)

    except Exception as e:
        return create_error_response(f"Failed to fetch emissions data: {str(e)}", 500)

@api_bp.route('/data/compare', methods=['GET'])
def get_comparison_data():
    """
    Get comparison data for multiple countries across various metrics.

    Query Parameters:
        countries: Comma-separated list of country names (required)
        year: Specific year (optional, defaults to latest)

    Returns:
        Regional comparison data
    """
    try:
        # Parse query parameters
        countries = request.args.get('countries')
        if not countries:
            return create_error_response("countries parameter is required", 400)

        countries = countries.split(',')
        year = request.args.get('year', type=int)

        # Get comparison data
        data = data_processor.get_regional_comparisons(
            countries=countries,
            year=year
        )

        metadata = {
            "source": "climate_data.csv",
            "filters": {
                "countries": countries,
                "year": year
            }
        }

        response = create_success_response(data, metadata)
        return jsonify(response.__dict__)

    except Exception as e:
        return create_error_response(f"Failed to fetch comparison data: {str(e)}", 500)

@api_bp.route('/data/timeseries', methods=['GET'])
def get_timeseries_data():
    """
    Get time series data for a specific metric.

    Query Parameters:
        metric: Metric name (required)
        countries: Comma-separated list of country names (optional)

    Returns:
        Time series data
    """
    try:
        # Parse query parameters
        metric = request.args.get('metric')
        if not metric:
            return create_error_response("metric parameter is required", 400)

        countries = request.args.get('countries')
        countries = countries.split(',') if countries else None

        # Get time series data
        data = data_processor.get_time_series_data(
            metric=metric,
            countries=countries
        )

        metadata = {
            "source": "climate_data.csv",
            "filters": {
                "metric": metric,
                "countries": countries
            }
        }

        response = create_success_response(data, metadata)
        return jsonify(response.__dict__)

    except ValueError as e:
        return create_error_response(str(e), 400)
    except Exception as e:
        return create_error_response(f"Failed to fetch time series data: {str(e)}", 500)

@api_bp.route('/summary', methods=['GET'])
def get_summary_stats():
    """
    Get overview statistics and insights about the climate data.

    Returns:
        Summary statistics
    """
    try:
        # Get summary statistics
        data = data_processor.get_summary_statistics()

        metadata = {
            "source": "climate_data.csv",
            "type": "summary_statistics"
        }

        response = create_success_response(data, metadata)
        return jsonify(response.__dict__)

    except Exception as e:
        return create_error_response(f"Failed to fetch summary statistics: {str(e)}", 500)

@api_bp.route('/data/sea-level', methods=['GET'])
def get_sea_level_data():
    """
    Get sea level rise trends for specified countries.

    Query Parameters:
        countries: Comma-separated list of country names (optional)
        start_year: Start year for filtering (optional)
        end_year: End year for filtering (optional)

    Returns:
        Sea level rise data
    """
    try:
        # Parse query parameters
        countries = request.args.get('countries')
        countries = countries.split(',') if countries else None

        start_year = request.args.get('start_year', type=int)
        end_year = request.args.get('end_year', type=int)

        # Get sea level data
        data = data_processor.get_sea_level_trends(countries=countries)

        # Apply year filters if specified
        if start_year or end_year:
            filtered_data = {"countries": data["countries"], "years": [], "data": {}}
            for i, year in enumerate(data["years"]):
                if (not start_year or year >= start_year) and (not end_year or year <= end_year):
                    filtered_data["years"].append(year)
                    for country in data["countries"]:
                        if country not in filtered_data["data"]:
                            filtered_data["data"][country] = []
                        filtered_data["data"][country].append(data["data"][country][i])
            data = filtered_data

        metadata = {
            "source": "climate_data.csv",
            "filters": {
                "countries": countries,
                "start_year": start_year,
                "end_year": end_year
            }
        }

        response = create_success_response(data, metadata)
        return jsonify(response.__dict__)

    except Exception as e:
        return create_error_response(f"Failed to fetch sea level data: {str(e)}", 500)

@api_bp.route('/data/forest-area', methods=['GET'])
def get_forest_area_data():
    """
    Get forest area trends for specified countries.

    Query Parameters:
        countries: Comma-separated list of country names (optional)
        start_year: Start year for filtering (optional)
        end_year: End year for filtering (optional)

    Returns:
        Forest area data
    """
    try:
        # Parse query parameters
        countries = request.args.get('countries')
        countries = countries.split(',') if countries else None

        start_year = request.args.get('start_year', type=int)
        end_year = request.args.get('end_year', type=int)

        # Get forest area data
        data = data_processor.get_forest_area_trends(countries=countries)

        # Apply year filters if specified
        if start_year or end_year:
            filtered_data = {"countries": data["countries"], "years": [], "data": {}}
            for i, year in enumerate(data["years"]):
                if (not start_year or year >= start_year) and (not end_year or year <= end_year):
                    filtered_data["years"].append(year)
                    for country in data["countries"]:
                        if country not in filtered_data["data"]:
                            filtered_data["data"][country] = []
                        filtered_data["data"][country].append(data["data"][country][i])
            data = filtered_data

        metadata = {
            "source": "climate_data.csv",
            "filters": {
                "countries": countries,
                "start_year": start_year,
                "end_year": end_year
            }
        }

        response = create_success_response(data, metadata)
        return jsonify(response.__dict__)

    except Exception as e:
        return create_error_response(f"Failed to fetch forest area data: {str(e)}", 500)

@api_bp.route('/data/extreme-weather', methods=['GET'])
def get_extreme_weather_data():
    """
    Get extreme weather events trends for specified countries.

    Query Parameters:
        countries: Comma-separated list of country names (optional)
        start_year: Start year for filtering (optional)
        end_year: End year for filtering (optional)

    Returns:
        Extreme weather events data
    """
    try:
        # Parse query parameters
        countries = request.args.get('countries')
        countries = countries.split(',') if countries else None

        start_year = request.args.get('start_year', type=int)
        end_year = request.args.get('end_year', type=int)

        # Get extreme weather data
        data = data_processor.get_extreme_weather_trends(countries=countries)

        # Apply year filters if specified
        if start_year or end_year:
            filtered_data = {"countries": data["countries"], "years": [], "data": {}}
            for i, year in enumerate(data["years"]):
                if (not start_year or year >= start_year) and (not end_year or year <= end_year):
                    filtered_data["years"].append(year)
                    for country in data["countries"]:
                        if country not in filtered_data["data"]:
                            filtered_data["data"][country] = []
                        filtered_data["data"][country].append(data["data"][country][i])
            data = filtered_data

        metadata = {
            "source": "climate_data.csv",
            "filters": {
                "countries": countries,
                "start_year": start_year,
                "end_year": end_year
            }
        }

        response = create_success_response(data, metadata)
        return jsonify(response.__dict__)

    except Exception as e:
        return create_error_response(f"Failed to fetch extreme weather data: {str(e)}", 500)

@api_bp.route('/data/rainfall', methods=['GET'])
def get_rainfall_data():
    """
    Get rainfall trends for specified countries.

    Query Parameters:
        countries: Comma-separated list of country names (optional)
        start_year: Start year for filtering (optional)
        end_year: End year for filtering (optional)

    Returns:
        Rainfall data
    """
    try:
        # Parse query parameters
        countries = request.args.get('countries')
        countries = countries.split(',') if countries else None

        start_year = request.args.get('start_year', type=int)
        end_year = request.args.get('end_year', type=int)

        # Get rainfall data
        data = data_processor.get_rainfall_trends(countries=countries)

        # Apply year filters if specified
        if start_year or end_year:
            filtered_data = {"countries": data["countries"], "years": [], "data": {}}
            for i, year in enumerate(data["years"]):
                if (not start_year or year >= start_year) and (not end_year or year <= end_year):
                    filtered_data["years"].append(year)
                    for country in data["countries"]:
                        if country not in filtered_data["data"]:
                            filtered_data["data"][country] = []
                        filtered_data["data"][country].append(data["data"][country][i])
            data = filtered_data

        metadata = {
            "source": "climate_data.csv",
            "filters": {
                "countries": countries,
                "start_year": start_year,
                "end_year": end_year
            }
        }

        response = create_success_response(data, metadata)
        return jsonify(response.__dict__)

    except Exception as e:
        return create_error_response(f"Failed to fetch rainfall data: {str(e)}", 500)

@api_bp.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint for monitoring.

    Returns:
        Health status
    """
    try:
        # Try to load data to verify everything is working
        data_processor.get_data()

        response = create_success_response({
            "status": "healthy",
            "data_loaded": True
        })
        return jsonify(response.__dict__)

    except Exception as e:
        return create_error_response(f"Service unhealthy: {str(e)}", 503)

# Error handlers
@api_bp.errorhandler(404)
def not_found(error):
    return create_error_response("Endpoint not found", 404)

@api_bp.errorhandler(500)
def internal_error(error):
    return create_error_response("Internal server error", 500)