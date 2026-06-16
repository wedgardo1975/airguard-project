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

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const mockData = [
  { location_name:'Estacion Centro Historico', parameter:'pm25', value:12.5,
    coordinates:{lat:19.4326,lng:-99.1332}, date_utc:'2026-06-10', country:'Mexico', city:'Ciudad de Mexico' },
  { location_name:'Estacion Norte Industrial', parameter:'pm25', value:58.2,
    coordinates:{lat:19.48,lng:-99.1211}, date_utc:'2026-06-10', country:'Mexico', city:'Ciudad de Mexico' },
  { location_name:'Estacion Sur Residencial', parameter:'pm10', value:105.0,
    coordinates:{lat:19.3212,lng:-99.1823}, date_utc:'2026-06-09', country:'Mexico', city:'Puebla' },
  { location_name:'Estacion Poniente Bosque', parameter:'pm25', value:8.1,
    coordinates:{lat:19.4011,lng:-99.2541}, date_utc:'2026-06-09', country:'Mexico', city:'Puebla' },
  { location_name:'Estacion San Salvador Centro', parameter:'pm25', value:145.0,
    coordinates:{lat:13.6929,lng:-89.2182}, date_utc:'2026-06-10', country:'El Salvador', city:'San Salvador' },
  { location_name:'Estacion Santa Ana', parameter:'pm10', value:40.0,
    coordinates:{lat:13.9944,lng:-89.5597}, date_utc:'2026-06-10', country:'El Salvador', city:'Santa Ana' },
];

function App() {
  const [data, setData] = useState([]);
  const [filterParam, setFilterParam] = useState('all');
  const [filterRisk, setFilterRisk] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [filterCountry, setFilterCountry] = useState('all');

  useEffect(() => { setData(mockData); }, []);

  const getAirQualityStatus = (value, param) => {
    if (param === 'pm25') {
      if (value <= 50) return { color:'#00b894', label:'Bueno', risk:'bueno' };
      if (value <= 100) return { color:'#fdcb6e', label:'Moderado', risk:'moderado' };
      return { color:'#d63031', label:'Dañino', risk:'danino' };
    }
    if (value <= 50) return { color:'#00b894', label:'Bueno', risk:'bueno' };
    if (value <= 100) return { color:'#fdcb6e', label:'Moderado', risk:'moderado' };
    return { color:'#d63031', label:'Dañino', risk:'danino' };
  };

  const dates = [...new Set(mockData.map(i => i.date_utc))];
  const countries = [...new Set(mockData.map(i => i.country))];

  const filteredData = data.filter(item => {
    const status = getAirQualityStatus(item.value, item.parameter);
    if (filterParam !== 'all' && item.parameter !== filterParam) return false;
    if (filterRisk !== 'all' && status.risk !== filterRisk) return false;
    if (filterDate !== 'all' && item.date_utc !== filterDate) return false;
    if (filterCountry !== 'all' && item.country !== filterCountry) return false;
    return true;
  });

  const chartConfig = {
    labels: filteredData.map(i => i.location_name),
    datasets:[{ label:'Concentracion',
      data: filteredData.map(i => i.value),
      backgroundColor: filteredData.map(i => getAirQualityStatus(i.value, i.parameter).color),
      borderRadius: 8 }]
  };

  const totalBueno = data.filter(i => getAirQualityStatus(i.value,i.parameter).risk==='bueno').length;
  const totalModerado = data.filter(i => getAirQualityStatus(i.value,i.parameter).risk==='moderado').length;
  const totalDanino = data.filter(i => getAirQualityStatus(i.value,i.parameter).risk==='danino').length;

  return (
    <div className='dashboard-container'>
      <header>
        <h1>🌬️ AIRGUARD</h1>
        <p>Portal Ciudadano — Monitoreo de Calidad del Aire en Tiempo Real</p>
      </header>

      <div className='stats-bar'>
        <div className='stat-card'>
          <div className='number'>{data.length}</div>
          <div className='label'>Total Estaciones</div>
        </div>
        <div className='stat-card'>
          <div className='number' style={{color:'#00b894'}}>{totalBueno}</div>
          <div className='label'>✅ Bueno</div>
        </div>
        <div className='stat-card'>
          <div className='number' style={{color:'#fdcb6e'}}>{totalModerado}</div>
          <div className='label'>⚠️ Moderado</div>
        </div>
        <div className='stat-card'>
          <div className='number' style={{color:'#d63031'}}>{totalDanino}</div>
          <div className='label'>🚨 Dañino</div>
        </div>
      </div>

      <div className='filters-bar'>
        <label>Filtrar:</label>
        <select onChange={e=>setFilterParam(e.target.value)} value={filterParam}>
          <option value='all'>Todos los parámetros</option>
          <option value='pm25'>PM2.5 Partículas Finas</option>
          <option value='pm10'>PM10 Partículas Gruesas</option>
        </select>
        <select onChange={e=>setFilterRisk(e.target.value)} value={filterRisk}>
          <option value='all'>Todos los niveles</option>
          <option value='bueno'>✅ Bueno</option>
          <option value='moderado'>⚠️ Moderado</option>
          <option value='danino'>🚨 Dañino</option>
        </select>
        <select onChange={e=>setFilterDate(e.target.value)} value={filterDate}>
          <option value='all'>Todas las fechas</option>
          {dates.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select onChange={e=>setFilterCountry(e.target.value)} value={filterCountry}>
          <option value='all'>Todos los países</option>
          {countries.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <main className='main-content'>
        <div className='card'>
          <h2>🗺️ Mapa de Estaciones ({filteredData.length})</h2>
          <MapContainer center={[16.0, -90.0]} zoom={5} scrollWheelZoom>
            <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
              attribution='OpenStreetMap contributors'/>
            {filteredData.map((item,i)=>{
              const s = getAirQualityStatus(item.value, item.parameter);
              return(
                <Marker key={i} position={[item.coordinates.lat, item.coordinates.lng]}>
                  <Popup>
                    <strong>{item.location_name}</strong><br/>
                    📍 {item.city}, {item.country}<br/>
                    📅 {item.date_utc}<br/>
                    {item.parameter.toUpperCase()}: <b style={{color:s.color}}>{item.value} ug/m3</b><br/>
                    <span className='badge' style={{background:s.color}}>{s.label}</span>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
        <div className='card'>
          <h2>📊 Comparativa por Concentración</h2>
          <div style={{position:'relative', height:'350px'}}>
            {filteredData.length > 0
              ? <Bar data={chartConfig} options={{responsive:true, maintainAspectRatio:false}}/>
              : <p style={{textAlign:'center', marginTop:'100px', color:'#999'}}>No hay datos con estos filtros</p>
            }
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;