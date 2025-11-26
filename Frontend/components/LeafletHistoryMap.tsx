'use client';

import { useEffect, useRef, useState } from 'react';
import { LocationHistory } from '@/lib/models/tracking';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';

interface LeafletHistoryMapProps {
  history: LocationHistory[];
  selectedHistory?: LocationHistory | null;
}

export function LeafletHistoryMap({ history, selectedHistory }: LeafletHistoryMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const routesLayerRef = useRef<any>(null);
  const [mounted, setMounted] = useState(false);
  const [showRoutes, setShowRoutes] = useState(true);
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
    routesLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [L]);

  // Actualizar rutas
  useEffect(() => {
    if (!L || !mapInstanceRef.current || !routesLayerRef.current || !mounted) return;

    const map = mapInstanceRef.current;
    const routesLayer = routesLayerRef.current;

    // Limpiar rutas existentes
    routesLayer.clearLayers();

    if (!showRoutes || history.length === 0) return;

    // Colores para diferentes vehículos
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
    const bounds: L.LatLngBoundsExpression[] = [];

    // Agrupar ubicaciones por vehículo
    const locationsByVehicle = new Map<string, LocationHistory[]>();
    history.forEach(h => {
      if (!locationsByVehicle.has(h.vehicleId)) {
        locationsByVehicle.set(h.vehicleId, []);
      }
      locationsByVehicle.get(h.vehicleId)!.push(h);
    });

    let colorIndex = 0;
    locationsByVehicle.forEach((locations, vehicleId) => {
      const isSelected = selectedHistory?.vehicleId === vehicleId;
      const color = isSelected ? '#8B5CF6' : colors[colorIndex % colors.length];
      const weight = isSelected ? 4 : 2;
      const opacity = isSelected ? 1 : 0.6;

      // Ordenar por timestamp (usar primera ubicación de cada grupo)
      const sortedLocations = [...locations].sort((a, b) => {
        const timeA = a.locations.length > 0 ? new Date(a.locations[0].timestamp).getTime() : 0;
        const timeB = b.locations.length > 0 ? new Date(b.locations[0].timestamp).getTime() : 0;
        return timeA - timeB;
      });

      // Crear ruta con todas las ubicaciones
      const routePoints: any[] = sortedLocations
        .filter(loc => loc.locations && loc.locations.length > 0)
        .flatMap(loc => 
          loc.locations.map(l => [l.latitude, l.longitude])
        );

      if (routePoints.length > 0) {
        // Agregar puntos a bounds
        routePoints.forEach(point => bounds.push(point));

        // Crear polyline para la ruta
        const polyline = L.polyline(routePoints, {
          color,
          weight,
          opacity,
          smoothFactor: 1
        });

        // Popup con info de la ruta
        const firstLoc = sortedLocations[0];
        const firstTimestamp = firstLoc.locations[0]?.timestamp || '';
        polyline.bindPopup(`
          <div style="font-family: system-ui; padding: 8px;">
            <h3 style="margin: 0 0 8px; font-size: 16px; font-weight: bold;">
              Vehículo ${vehicleId}
            </h3>
            <p style="margin: 4px 0; font-size: 14px; color: #666;">
              <strong>Puntos:</strong> ${routePoints.length}
            </p>
            <p style="margin: 4px 0; font-size: 14px; color: #666;">
              <strong>Distancia:</strong> ${firstLoc.totalDistance.toFixed(2)} km
            </p>
            <p style="margin: 4px 0; font-size: 14px; color: #666;">
              <strong>Tiempo:</strong> ${formatDuration(firstLoc.totalTime)}
            </p>
            <p style="margin: 4px 0; font-size: 12px; color: #999;">
              ${firstTimestamp ? new Date(firstTimestamp).toLocaleDateString('es-CO') : 'N/A'}
            </p>
          </div>
        `);

        polyline.addTo(routesLayer);

        // Marcador de inicio (verde)
        const startMarker = L.circleMarker(routePoints[0], {
          radius: 8,
          fillColor: '#10B981',
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8
        }).bindPopup('Inicio');
        startMarker.addTo(routesLayer);

        // Marcador de fin (rojo)
        const endMarker = L.circleMarker(routePoints[routePoints.length - 1], {
          radius: 8,
          fillColor: '#EF4444',
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8
        }).bindPopup('Fin');
        endMarker.addTo(routesLayer);

        // Marcadores de paradas (si hay)
        sortedLocations.forEach((loc, index) => {
          if (loc.stops && loc.stops.length > 0) {
            loc.stops.forEach(stop => {
              const stopMarker = L.circleMarker(
                [stop.location.latitude, stop.location.longitude],
                {
                  radius: 6,
                  fillColor: '#F59E0B',
                  color: '#fff',
                  weight: 2,
                  opacity: 1,
                  fillOpacity: 0.8
                }
              );

              stopMarker.bindPopup(`
                <div style="font-family: system-ui; padding: 8px;">
                  <h4 style="margin: 0 0 4px; font-size: 14px; font-weight: bold;">Parada</h4>
                  <p style="margin: 2px 0; font-size: 12px; color: #666;">
                    <strong>Duración:</strong> ${formatDuration(stop.duration)}
                  </p>
                </div>
              `);

              stopMarker.addTo(routesLayer);
            });
          }
        });
      }

      colorIndex++;
    });

    // Ajustar vista para mostrar todas las rutas
    if (bounds.length > 0) {
      if (bounds.length === 1) {
        map.setView(bounds[0], 14);
      } else {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [L, history, selectedHistory, showRoutes, mounted]);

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
        <CardTitle className="text-gray-100 flex items-center justify-between">
          <div className="flex items-center">
            <MapPin className="h-5 w-5 mr-2" />
            Mapa de Rutas Históricas
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowRoutes(!showRoutes)}
              className={`px-3 py-1 rounded text-xs transition-colors ${
                showRoutes 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-700 text-gray-300'
              }`}
            >
              Rutas
            </button>
            <Badge variant="outline" className="text-xs">
              {history.length} rutas
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div 
          ref={mapRef} 
          style={{ height: '500px', width: '100%', borderRadius: '8px' }}
          className="z-0"
        />
      </CardContent>
    </Card>
  );
}

// Helper function
function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}
