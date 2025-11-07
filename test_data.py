#!/usr/bin/env python3

import csv
import os

def test_csv_data():
    """Test reading CSV data without pandas"""
    csv_path = 'backend/data/climate_data.csv'

    if not os.path.exists(csv_path):
        print(f'CSV file not found at: {csv_path}')
        return False

    try:
        with open(csv_path, 'r') as file:
            reader = csv.DictReader(file)
            countries = set()
            years = set()
            row_count = 0

            for row in reader:
                countries.add(row['Country'])
                years.add(int(row['Year']))
                row_count += 1

                if row_count <= 3:  # Show first few rows
                    print(f'Row {row_count}: {row}')

            print(f'✓ CSV data loaded successfully!')
            print(f'  - Total rows: {row_count}')
            print(f'  - Total countries: {len(countries)}')
            print(f'  - Years range: {min(years)}-{max(years)}')
            print(f'  - Sample countries: {sorted(list(countries))[:5]}')

            return True

    except Exception as e:
        print(f'✗ Error reading CSV: {e}')
        return False

def test_frontend_files():
    """Test that all frontend files exist"""
    frontend_files = [
        'frontend/index.html',
        'frontend/css/styles.css',
        'frontend/js/api.js',
        'frontend/js/charts.js',
        'frontend/js/app.js'
    ]

    print('Checking frontend files:')
    all_exist = True
    for file_path in frontend_files:
        exists = os.path.exists(file_path)
        status = '✓' if exists else '✗'
        print(f'  {status} {file_path}')
        if not exists:
            all_exist = False

    return all_exist

def test_backend_files():
    """Test that all backend files exist"""
    backend_files = [
        'backend/app.py',
        'backend/data_processor.py',
        'backend/api/routes.py',
        'backend/api/models.py',
        'backend/data/climate_data.csv'
    ]

    print('Checking backend files:')
    all_exist = True
    for file_path in backend_files:
        exists = os.path.exists(file_path)
        status = '✓' if exists else '✗'
        print(f'  {status} {file_path}')
        if not exists:
            all_exist = False

    return all_exist

if __name__ == '__main__':
    print('🧪 Climate Dashboard Project Test')
    print('=' * 40)

    # Test project structure
    print('\n1. Testing project structure...')
    frontend_ok = test_frontend_files()
    backend_ok = test_backend_files()

    # Test data
    print('\n2. Testing CSV data...')
    data_ok = test_csv_data()

    # Summary
    print('\n' + '=' * 40)
    print('📊 Test Summary:')
    print(f'  Frontend files: {'✓ PASS' if frontend_ok else '✗ FAIL'}')
    print(f'  Backend files:  {'✓ PASS' if backend_ok else '✗ FAIL'}')
    print(f'  CSV data:       {'✓ PASS' if data_ok else '✗ FAIL'}')

    if frontend_ok and backend_ok and data_ok:
        print('\n🎉 All tests passed! Project structure is correct.')
        print('\n📋 Next steps:')
        print('  1. Install Flask dependencies: pip install Flask Flask-CORS pandas')
        print('  2. Start backend: python backend/app.py')
        print('  3. Open browser: http://localhost:5000')
    else:
        print('\n❌ Some tests failed. Please check the issues above.')

    print('\n📖 For detailed setup instructions, see README.md')