from dataclasses import dataclass
from typing import List, Dict, Any, Optional

@dataclass
class APIResponse:
    """Standard API response format"""
    status: str
    data: Any
    message: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

@dataclass
class Country:
    """Country data model"""
    name: str
    code: Optional[str] = None

@dataclass
class ClimateMetric:
    """Climate metric data model"""
    name: str
    label: str
    unit: str
    description: Optional[str] = None

@dataclass
class DataPoint:
    """Single data point model"""
    country: str
    year: int
    temperature_avg: float
    temperature_change: float
    co2_emissions: float
    renewable_energy: float
    population: int

@dataclass
class FilterParams:
    """API filter parameters model"""
    countries: Optional[List[str]] = None
    start_year: Optional[int] = None
    end_year: Optional[int] = None
    metrics: Optional[List[str]] = None