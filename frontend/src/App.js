import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend } from 'chart.js';
import 'leaflet/dist/leaflet.css';
import './App.css';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

ChartJS.register(CategoryScale,LinearScale,BarElement,Title,Tooltip,Legend);

const mockData = [
  { location_name:'Estacion Centro Historico', parameter:'pm25',
    value:12.5, coordinates:{lat:19.4326,lng:-99.1332}, date_utc:'2026-06-10' },
  { location_name:'Estacion Norte Industrial', parameter:'pm25',
    value:58.2, coordinates:{lat:19.48,lng:-99.1211}, date_utc:'2026-06-10' },
  { location_name:'Estacion Sur Residencial', parameter:'pm10',
    value:105.0, coordinates:{lat:19.3212,lng:-99.1823}, date_utc:'2026-06-10' },
  { location_name:'Estacion Poniente Bosque', parameter:'pm25',
    value:8.1, coordinates:{lat:19.4011,lng:-99.2541}, date_utc:'2026-06-10' }
];

function App() {
  const [data, setData] = useState([]);
  const [filterParam, setFilterParam] = useState('all');

  useEffect(() => { setData(mockData); }, []);

  const getAirQualityStatus = (value, param) => {
    if (param === 'pm25') {
      if (value <= 50) return { color:'#2ecc71', label:'Excelente' };
      if (value <= 100) return { color:'#f1c40f', label:'Moderado' };
      return { color:'#e74c3c', label:'Danino - Alerta Sanitaria' };
    }
    if (value <= 50) return { color:'#2ecc71', label:'Excelente' };
    if (value <= 100) return { color:'#f1c40f', label:'Moderado' };
    return { color:'#e74c3c', label:'Alto Riesgo' };
  };

  const filteredData = filterParam==='all'
    ? data : data.filter(i => i.parameter===filterParam);

  const chartConfig = {
    labels: filteredData.map(i => i.location_name),
    datasets:[{ label:'Concentracion',
      data: filteredData.map(i => i.value),
      backgroundColor: filteredData.map(i=>getAirQualityStatus(i.value,i.parameter).color),
      borderRadius:5 }]
  };

  return (
    <div className='dashboard-container'>
      <header>
        <h1>Portal Ciudadano AirGuard</h1>
        <p>Monitoreo de Calidad del Aire en Tiempo Real</p>
      </header>
      <div style={{padding:'10px 20px'}}>
        <div className='card filters'>
          <label style={{fontWeight:'bold',alignSelf:'center'}}>Filtrar:</label>
          <select onChange={e=>setFilterParam(e.target.value)} value={filterParam}>
            <option value='all'>Ver Todos</option>
            <option value='pm25'>Particulas Finas (PM2.5)</option>
            <option value='pm10'>Particulas Gruesas (PM10)</option>
          </select>
        </div>
      </div>
      <main className='main-content'>
        <div className='card'>
          <h2>Mapa de Estaciones</h2>
          <MapContainer center={[19.4326,-99.1332]} zoom={11} scrollWheelZoom>
            <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
              attribution='OpenStreetMap contributors'/>
            {filteredData.map((item,i)=>{
              const s=getAirQualityStatus(item.value,item.parameter);
              return(<Marker key={i} position={[item.coordinates.lat,item.coordinates.lng]}>
                <Popup><strong>{item.location_name}</strong><br/>
                {item.parameter.toUpperCase()}: <b style={{color:s.color}}>{item.value} ug/m3</b><br/>
                <b style={{color:s.color}}>{s.label}</b></Popup>
              </Marker>);
            })}
          </MapContainer>
        </div>
        <div className='card'>
          <h2>Comparativa por Concentracion</h2>
          <div style={{position:'relative',height:'350px'}}>
            <Bar data={chartConfig} options={{responsive:true,maintainAspectRatio:false}}/>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;