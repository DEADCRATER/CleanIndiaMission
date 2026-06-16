import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, useMap, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet markers if needed (using custom icons anyway)
const garbageIcon = new L.DivIcon({
  html: `<div style="font-size: 24px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));">🗑️</div>`,
  className: 'custom-garbage-icon',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

const cleanerIcon = new L.DivIcon({
  html: `<div style="font-size: 24px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));">🕵️</div>`,
  className: 'custom-cleaner-icon',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

/**
 * HeatmapLayer Component
 */
const HeatmapLayer = ({ points }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !points || points.length === 0) return;

    const heatLayer = L.heatLayer(points, {
      radius: 20,
      blur: 10,
      maxZoom: 17,
      gradient: {
        0.4: '#EF4444', // Red 500
        0.6: '#F59E0B', // Amber 500
        0.8: '#34D399', // Emerald 400
        1.0: '#10B981'  // Emerald 500
      }
    }).addTo(map);

    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, points]);

  return null;
};

/**
 * Centering Component to handle dynamic map centering
 */
const MapController = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      // Zoom 15 is roughly 2km view scale
      map.setView(center, 15, { animate: true });
    }
  }, [center, map]);
  return null;
};

const WasteHeatmap = ({ reports = [], workers = [] }) => {
  // Extract coordinates for heatmap
  const heatPoints = useMemo(() => reports
    .filter(r => r.location && r.location.lat && r.location.lng)
    .map(r => [
      r.location.lat, 
      r.location.lng, 
      r.severity === 'urgent' ? 1.0 : r.severity === 'high' ? 0.7 : 0.4
    ]), [reports]);

  // Calculate dynamic center
  const mapCenter = useMemo(() => {
    const validReports = reports.filter(r => r.location && r.location.lat && r.location.lng);
    if (validReports.length > 0) {
      return [validReports[0].location.lat, validReports[0].location.lng];
    }
    
    // If no reports, center on the first worker with location
    const validWorkers = workers.filter(w => w.location && w.location.lat && w.location.lng);
    if (validWorkers.length > 0) {
      return [validWorkers[0].location.lat, validWorkers[0].location.lng];
    }

    return [20.5937, 78.9629]; // Default India center
  }, [reports, workers]);

  return (
    <div className="w-full h-[500px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative group">
      {/* Premium Glassmorphic Overlay for Map Controls */}
      <div className="absolute top-4 left-4 z-[1000] bg-gray-900/80 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-2xl">
        <h4 className="text-white font-bold text-sm flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          Command Center: Live Missions
        </h4>
        <div className="flex gap-4 mt-3">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 uppercase font-bold">Incidents</span>
            <span className="text-lg font-bold text-white">{reports.length}</span>
          </div>
          <div className="w-[1px] h-full bg-white/10 self-stretch"></div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 uppercase font-bold">Field Agents</span>
            <span className="text-lg font-bold text-emerald-400">{workers.filter(w => w.location).length || workers.length}</span>
          </div>
        </div>
      </div>

      <MapContainer 
        center={mapCenter} 
        zoom={15} 
        scrollWheelZoom={true}
        className="w-full h-full z-10"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        <HeatmapLayer points={heatPoints} />
        <MapController center={mapCenter} />

        {/* Garbage Markers */}
        {reports.map((report) => (
          report.location && report.location.lat && (
            <Marker 
              key={report._id} 
              position={[report.location.lat, report.location.lng]} 
              icon={garbageIcon}
            >
              <Popup>
                <div className="p-1">
                  <h4 className="font-bold text-gray-900 capitalize">{report.wasteType} Waste</h4>
                  <p className="text-xs text-gray-600 line-clamp-1">{report.location.address}</p>
                  <p className={`text-[10px] uppercase font-bold mt-1 ${report.severity === 'urgent' ? 'text-red-500' : 'text-orange-500'}`}>
                    {report.severity} Priority
                  </p>
                </div>
              </Popup>
            </Marker>
          )
        ))}

        {/* Worker Markers & Coverage Circles */}
        {workers.map((worker) => (
          worker.location && worker.location.lat && (
            <React.Fragment key={worker._id}>
              <Circle 
                center={[worker.location.lat, worker.location.lng]}
                radius={500}
                pathOptions={{ 
                  fillColor: '#34D399', 
                  fillOpacity: 0.15, 
                  color: '#10B981', 
                  weight: 1,
                  dashArray: '5, 10' 
                }}
              />
              <Marker 
                position={[worker.location.lat, worker.location.lng]} 
                icon={cleanerIcon}
              >
                <Popup>
                  <div className="p-1 text-center">
                    <h4 className="font-bold text-gray-900">{worker.fullName}</h4>
                    <span className="text-[9px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold uppercase">500m Zone</span>
                    <p className="text-[10px] text-gray-500 mt-1 uppercase font-bold">Active Shield</p>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          )
        ))}
      </MapContainer>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-gray-900/80 backdrop-blur-md border border-white/10 p-3 rounded-xl flex flex-col gap-2 shadow-2xl">
        <div className="flex items-center gap-2">
          <span className="text-lg">🕵️</span>
          <span className="text-[10px] text-gray-300 font-bold uppercase tracking-tight">Active Workers</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg">🗑️</span>
          <span className="text-[10px] text-gray-300 font-bold uppercase tracking-tight">Waste Reports</span>
        </div>
      </div>
    </div>
  );
};

export default WasteHeatmap;
