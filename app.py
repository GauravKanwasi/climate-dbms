import os, csv, json
from flask import Flask, jsonify, request, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(BASE_DIR, "climate.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class ClimateData(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    year = db.Column(db.Integer, nullable=False)
    country = db.Column(db.String(100), nullable=False)
    avg_temperature = db.Column(db.Float)
    co2_emissions = db.Column(db.Float)
    sea_level_rise = db.Column(db.Float)
    rainfall = db.Column(db.Float)
    population = db.Column(db.BigInteger)
    renewable_energy = db.Column(db.Float)
    extreme_weather_events = db.Column(db.Integer)
    forest_area = db.Column(db.Float)

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}

def safe_convert(value, dtype=float, default=None):
    if value is None or value == '': return default
    try:
        if isinstance(value, str): value = value.replace(',', '')
        return dtype(float(value)) if dtype == int else dtype(value)
    except: return default

def init_db():
    db_path = os.path.join(BASE_DIR, 'climate.db')
    if not os.path.exists(db_path):
        print("Initializing database...")
        with app.app_context():
            db.create_all()
            try:
                with open(os.path.join(BASE_DIR, 'Climate_change_DataSets.csv'), 'r', encoding='utf-8') as f:
                    reader = csv.DictReader(f)
                    entries = []
                    for row in reader:
                        if row.get('Year') and row.get('Country'):
                            entries.append(ClimateData(
                                year=safe_convert(row.get('Year'), int),
                                country=row.get('Country'),
                                avg_temperature=safe_convert(row.get('Avg Temperature (Â°C)')),
                                co2_emissions=safe_convert(row.get('CO2 Emissions (Tons/Capita)')),
                                sea_level_rise=safe_convert(row.get('Sea Level Rise (mm)')),
                                rainfall=safe_convert(row.get('Rainfall (mm)')),
                                population=safe_convert(row.get('Population'), int),
                                renewable_energy=safe_convert(row.get('Renewable Energy (%)')),
                                extreme_weather_events=safe_convert(row.get('Extreme Weather Events'), int),
                                forest_area=safe_convert(row.get('Forest Area (%)'))
                            ))
                    db.session.bulk_save_objects(entries)
                    db.session.commit()
                    print(f"Loaded {len(entries)} entries")
            except Exception as e:
                print(f"Error: {e}")
                db.session.rollback()

@app.route('/') 
def index():
    try: return send_from_directory(BASE_DIR, 'index.html')
    except: return "Error: index.html not found", 404

@app.route('/api/data', methods=['GET'])
def get_data():
    query = ClimateData.query
    if country := request.args.get('country'): query = query.filter(ClimateData.country == country)
    if year := request.args.get('year'):
        try: query = query.filter(ClimateData.year == int(year))
        except: return jsonify({"error": "Invalid year"}), 400
    return jsonify([e.to_dict() for e in query.order_by(ClimateData.year).all()])

@app.route('/api/filters', methods=['GET'])
def get_filters():
    countries = [c[0] for c in db.session.query(ClimateData.country).distinct().order_by(ClimateData.country).all()]
    years = [y[0] for y in db.session.query(ClimateData.year).distinct().order_by(ClimateData.year.desc()).all()]
    return jsonify({"countries": countries, "years": years})

@app.route('/api/add_entry', methods=['POST'])
def add_entry():
    data = request.json
    if not data or not data.get('year') or not data.get('country'):
        return jsonify({"error": "Missing year/country"}), 400
    try:
        entry = ClimateData(
            year=safe_convert(data.get('year'), int),
            country=data.get('country'),
            avg_temperature=safe_convert(data.get('avg_temperature')),
            co2_emissions=safe_convert(data.get('co2_emissions')),
            sea_level_rise=safe_convert(data.get('sea_level_rise')),
            rainfall=safe_convert(data.get('rainfall')),
            population=safe_convert(data.get('population'), int),
            renewable_energy=safe_convert(data.get('renewable_energy')),
            extreme_weather_events=safe_convert(data.get('extreme_weather_events'), int),
            forest_area=safe_convert(data.get('forest_area'))
        )
        db.session.add(entry)
        db.session.commit()
        return jsonify(entry.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    country = request.args.get('country')
    q = ClimateData.query if not country else ClimateData.query.filter(ClimateData.country == country)
    return jsonify({
        "avg_temp": round(db.session.query(func.avg(q.statement.c.avg_temperature)).scalar() or 0, 2),
        "avg_co2": round(db.session.query(func.avg(q.statement.c.co2_emissions)).scalar() or 0, 2),
        "total_events": db.session.query(func.sum(q.statement.c.extreme_weather_events)).scalar() or 0,
        "avg_renewable": round(db.session.query(func.avg(q.statement.c.renewable_energy)).scalar() or 0, 2)
    })

@app.route('/api/delete/<int:id>', methods=['DELETE'])
def delete_entry(id):
    entry = ClimateData.query.get(id)
    if not entry: return jsonify({"error": "Not found"}), 404
    db.session.delete(entry)
    db.session.commit()
    return jsonify({"success": True})

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)