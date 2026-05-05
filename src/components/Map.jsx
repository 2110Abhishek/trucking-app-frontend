import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons
const createIcon = (color) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const icons = {
  'Start': createIcon('blue'),
  'Pickup': createIcon('green'),
  'Dropoff': createIcon('red'),
  'Fuel': createIcon('orange'),
  'Rest': createIcon('grey')
};

const FitBounds = ({ routeGeometry }) => {
  const map = useMap();
  useEffect(() => {
    if (routeGeometry && routeGeometry.length > 0) {
      const bounds = routeGeometry.map(coord => [coord[1], coord[0]]);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [routeGeometry, map]);
  return null;
};

const Map = ({ routeGeometry, stops }) => {
  const center = [39.8283, -98.5795];

  const polylinePositions = routeGeometry ? routeGeometry.map(coord => [coord[1], coord[0]]) : [];

  return (
    <div className="h-full w-full">
      <MapContainer center={center} zoom={4} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {stops && stops.map((stop, index) => {
          if (!stop.location || stop.location[0] === 0) return null;
          return (
            <Marker key={index} position={[stop.location[0], stop.location[1]]} icon={icons[stop.type] || icons['Start']}>
              <Popup>
                <div className="font-bold">{stop.type}</div>
                <div className="text-xs">{stop.name}</div>
              </Popup>
            </Marker>
          );
        })}

        {polylinePositions.length > 0 && (
          <Polyline positions={polylinePositions} color="#2563eb" weight={5} opacity={0.6} />
        )}

        <FitBounds routeGeometry={routeGeometry} />
      </MapContainer>
    </div>
  );
};

export default Map;
