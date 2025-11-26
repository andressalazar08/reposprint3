'use client';

import { useEffect, useRef, useState } from 'react';
import { VehicleTracking } from '@/lib/models/tracking';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';

interface LeafletMapComponentProps {
  vehicles: VehicleTracking[];
  selectedVehicle?: VehicleTracking | null;
  onVehicleSelect: (vehicle: VehicleTracking) => void;
}

export function LeafletMapComponent({ vehicles, selectedVehicle, onVehicleSelect }: LeafletMapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Map<string, any>>(new Map());
  const [mounted, setMounted] = useState(false);
  const [L, setL] = useState<any>(null);

  // Cargar Leaflet dinámicamente solo en el cliente
  useEffect(() => {
    setMounted(true);
    
    const loadLeaflet = async () => {
      if (typeof window !== 'undefined') {
        const leaflet = await import('leaflet');
        await import('leaflet/dist/leaflet.css');
        
        // Fix para los iconos de Leaflet en Next.js
        delete (leaflet.Icon.Default.prototype as any)._getIconUrl;
        leaflet.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });
        
        setL(leaflet);
      }
    };
    
    loadLeaflet();
  }, []);

  // Inicializar mapa
  useEffect(() => {
    if (!L || !mapRef.current || mapInstanceRef.current) return;

    // Crear mapa centrado en Medellín
    const map = L.map(mapRef.current).setView([6.2476, -75.5658], 12);

    // Añadir capa de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [L]);

  // Actualizar marcadores
  useEffect(() => {
    if (!L || !mapInstanceRef.current || !mounted) return;

    const map = mapInstanceRef.current;
    const currentMarkers = markersRef.current;

    // Limpiar marcadores antiguos
    currentMarkers.forEach(marker => marker.remove());
    currentMarkers.clear();

    // Crear iconos personalizados
    const createIcon = (isSelected: boolean, isOnline: boolean) => {
      const color = isSelected ? '#8B5CF6' : isOnline ? '#10B981' : '#EF4444';
      const size = isSelected ? 40 : 30;
      
      return L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            width: ${size}px;
            height: ${size}px;
            background-color: ${color};
            border: 3px solid white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            cursor: pointer;
            transition: all 0.3s ease;
          ">
            <svg width="${size * 0.6}" height="${size * 0.6}" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size],
      });
    };

    // Crear marcadores para cada vehículo con ubicación
    const bounds: L.LatLngBoundsExpression[] = [];
    
    vehicles.forEach(vehicle => {
      if (!vehicle.currentLocation) return;

      const { latitude, longitude } = vehicle.currentLocation;
      const isSelected = selectedVehicle?.vehicleId === vehicle.vehicleId;
      const position: L.LatLngExpression = [latitude, longitude];
      
      bounds.push(position);

      const marker = L.marker(position, {
        icon: createIcon(isSelected, vehicle.isOnline),
        title: vehicle.vehiclePlate
      });

      // Popup con información del vehículo
      const speed = vehicle.currentLocation.speed || 0;
      const statusText = vehicle.status === 'active' ? 'Activo' : 
                        vehicle.status === 'maintenance' ? 'Mantenimiento' : 'Inactivo';
      const statusColor = vehicle.status === 'active' ? '#10B981' : 
                         vehicle.status === 'maintenance' ? '#F59E0B' : '#EF4444';

      marker.bindPopup(`
        <div style="font-family: system-ui; padding: 8px;">
          <h3 style="margin: 0 0 8px; font-size: 16px; font-weight: bold;">${vehicle.vehiclePlate}</h3>
          <p style="margin: 4px 0; font-size: 14px; color: #666;">
            <strong>Modelo:</strong> ${vehicle.vehicleModel}
          </p>
          <p style="margin: 4px 0; font-size: 14px; color: #666;">
            <strong>Velocidad:</strong> ${speed.toFixed(0)} km/h
          </p>
          <p style="margin: 4px 0; font-size: 14px;">
            <strong>Estado:</strong> 
            <span style="
              color: ${statusColor};
              background: ${statusColor}22;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 12px;
            ">${statusText}</span>
          </p>
          <p style="margin: 4px 0; font-size: 12px; color: #999;">
            ${new Date(vehicle.lastUpdate).toLocaleString('es-CO')}
          </p>
        </div>
      `);

      // Click handler
      marker.on('click', () => {
        onVehicleSelect(vehicle);
      });

      marker.addTo(map);
      currentMarkers.set(vehicle.vehicleId, marker);
    });

    // Ajustar vista para mostrar todos los marcadores
    if (bounds.length > 0) {
      if (bounds.length === 1) {
        map.setView(bounds[0], 14);
      } else {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [L, vehicles, selectedVehicle, onVehicleSelect, mounted]);

  if (!mounted) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-8 flex items-center justify-center">
          <p className="text-gray-400">Cargando mapa...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-gray-100 flex items-center">
          <MapPin className="h-5 w-5 mr-2" />
          Mapa en Tiempo Real
          <Badge className="ml-auto bg-green-600">
            GPS Activo
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div 
          ref={mapRef} 
          style={{ height: '600px', width: '100%', borderRadius: '8px' }}
          className="z-0"
        />
      </CardContent>
    </Card>
  );
}
