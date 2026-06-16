import os
import requests
from pymongo import MongoClient
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

def fetch_and_store_data():
    mongo_uri = os.getenv('MONGO_URI')
    api_url = os.getenv('OPENAQ_API_URL')
    api_key = os.getenv('OPENAQ_API_KEY')

    if not mongo_uri or not api_url:
        print('Error: Faltan variables en .env')
        return

    print('Conectando con la API de OpenAQ v3...')
    try:
        headers = {'X-API-Key': api_key} if api_key else {}
        response = requests.get(api_url, headers=headers, timeout=10)
        if response.status_code != 200:
            print(f'Error: Codigo {response.status_code}')
            return
        data = response.json()
    except Exception as e:
        print(f'API sin respuesta: {e}')
        return

    print('Conectando a MongoDB Atlas...')
    client = MongoClient(mongo_uri)
    db = client['airguard']
    collection = db['measurements']
    records_added = 0

    for item in data.get('results', []):
        lat = item.get('coordinates', {}).get('latitude')
        lng = item.get('coordinates', {}).get('longitude')
        if lat is None or lng is None:
            continue
        record = {
            'location_name': item.get('name', 'Estacion Desconocida'),
            'country':       item.get('country', ''),
            'coordinates':   {'lat': float(lat), 'lng': float(lng)},
            'processed_at':  datetime.utcnow()
        }
        collection.update_one(
            {'location_name': record['location_name']},
            {'$set': record},
            upsert=True
        )
        records_added += 1

    print(f'Terminado. Se guardaron {records_added} registros.')

if __name__ == '__main__':
    fetch_and_store_data()