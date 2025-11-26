import { 
  GpsLocation, 
  VehicleTracking, 
  SpeedAlert, 
  LocationHistory, 
  LocationStop,
  TrackingFilters,
  DashboardStats
} from '@/lib/models/tracking';
import { apiRequest } from '@/lib/config';
import { Vehicle } from '@/lib/models/vehicle';

// API functions
export async function getVehicleTracking(): Promise<VehicleTracking[]> {
  try {
    // Obtener vehículos y ubicaciones actuales del backend
    const [vehicles, locations] = await Promise.all([
      apiRequest<Vehicle[]>('/api/frontend/vehicles'),
      apiRequest<GpsLocation[]>('/api/frontend/locations/current')
    ]);

    // Mapear ubicaciones por vehicleId para acceso rápido
    const locationMap = new Map<string, GpsLocation>();
    locations.forEach(loc => locationMap.set(loc.vehicleId, loc));

    // Combinar datos de vehículos con sus ubicaciones actuales
    return vehicles.map(vehicle => {
      const currentLocation = locationMap.get(vehicle.id);
      
      return {
        vehicleId: vehicle.id,
        vehiclePlate: vehicle.placa,
        vehicleModel: vehicle.modelo,
        currentLocation: currentLocation || null,
        isOnline: !!currentLocation && !!currentLocation.timestamp && 
                  (new Date().getTime() - new Date(currentLocation.timestamp).getTime()) < 300000, // Online si ubicación < 5 min
        lastUpdate: currentLocation?.timestamp || vehicle.fechaActualizacion || new Date().toISOString(),
        status: vehicle.estado === 'activo' ? 'active' : vehicle.estado === 'mantenimiento' ? 'maintenance' : 'inactive',
        speedLimit: 50 // Valor por defecto, podría venir del vehículo o configuración
      };
    });
  } catch (error) {
    console.error('Error fetching vehicle tracking:', error);
    throw error;
  }
}

export async function getVehicleTrackingById(vehicleId: string): Promise<VehicleTracking | null> {
  try {
    // Obtener datos del vehículo y su ubicación actual
    const [vehicle, locations] = await Promise.all([
      apiRequest<Vehicle>(`/api/frontend/vehicles/${vehicleId}`),
      apiRequest<GpsLocation[]>(`/api/frontend/locations/vehicle/${vehicleId}?hours=1`)
    ]);

    const currentLocation = locations[0] || null; // Primera ubicación es la más reciente

    return {
      vehicleId: vehicle.id,
      vehiclePlate: vehicle.placa,
      vehicleModel: vehicle.modelo,
      currentLocation,
      isOnline: currentLocation !== null && currentLocation.timestamp !== undefined && 
                (new Date().getTime() - new Date(currentLocation.timestamp).getTime()) < 300000,
      lastUpdate: currentLocation?.timestamp || vehicle.fechaActualizacion || new Date().toISOString(),
      status: vehicle.estado === 'activo' ? 'active' : vehicle.estado === 'mantenimiento' ? 'maintenance' : 'inactive',
      speedLimit: 50
    };
  } catch (error) {
    console.error(`Error fetching tracking for vehicle ${vehicleId}:`, error);
    return null;
  }
}

export async function getSpeedAlerts(): Promise<SpeedAlert[]> {
  try {
    // Obtener alertas de velocidad (tipo SPEED) del backend
    const alerts = await apiRequest<any[]>('/api/frontend/alerts?type=SPEED&resolved=false');

    return alerts.map(alert => {
      const severityLower = alert.severity?.toLowerCase() || 'warning';
      const mappedSeverity: 'warning' | 'critical' = 
        severityLower === 'critical' || severityLower === 'high' ? 'critical' : 'warning';
      
      return {
        id: alert.id,
        vehicleId: alert.vehicleId,
        vehiclePlate: alert.licensePlate,
        currentSpeed: parseFloat(alert.description?.match(/\d+/)?.[0] || '0'), // Extraer velocidad de descripción
        speedLimit: 50, // Valor por defecto
        location: {
          latitude: parseFloat(alert.latitude),
          longitude: parseFloat(alert.longitude),
          address: alert.title
        },
        timestamp: alert.createdAt,
        severity: mappedSeverity,
        acknowledged: alert.acknowledged
      };
    });
  } catch (error) {
    console.error('Error fetching speed alerts:', error);
    return [];
  }
}

export async function acknowledgeAlert(alertId: string): Promise<void> {
  try {
    // Implementar endpoint de reconocimiento de alertas cuando esté disponible en backend
    console.warn('Alert acknowledgement not yet implemented in backend');
    // await apiRequest('PUT', `/api/frontend/alerts/${alertId}/acknowledge`);
  } catch (error) {
    console.error('Error acknowledging alert:', error);
    throw error;
  }
}

export async function getLocationHistory(filters: TrackingFilters): Promise<LocationHistory[]> {
  try {
    const vehicleIds = filters.vehicleId ? [filters.vehicleId] : [];
    
    // Si no hay filtros de vehículos, obtener historial de todos los vehículos
    let allLocations: GpsLocation[] = [];
    
    if (vehicleIds.length > 0) {
      // Obtener historial para vehículos específicos
      const locationPromises = vehicleIds.map((vehicleId: string) => 
        apiRequest<GpsLocation[]>(`/api/frontend/locations/vehicle/${vehicleId}?hours=168`)
      );
      const locationArrays = await Promise.all(locationPromises);
      allLocations = locationArrays.flat();
    } else {
      // Obtener todo el historial disponible (7 días = 168 horas)
      allLocations = await apiRequest<GpsLocation[]>('/api/frontend/locations/history?hours=168');
    }

    // Aplicar filtros de fecha
    if (filters.startDate || filters.endDate) {
      const startDate = filters.startDate ? new Date(filters.startDate + 'T00:00:00') : new Date(0);
      const endDate = filters.endDate ? new Date(filters.endDate + 'T23:59:59') : new Date();
      
      allLocations = allLocations.filter(loc => {
        const locDate = new Date(loc.timestamp);
        return locDate >= startDate && locDate <= endDate;
      });
    }

    // Aplicar filtro de velocidad mínima
    if (filters.speedMin !== undefined) {
      allLocations = allLocations.filter(loc => (loc.speed || 0) >= filters.speedMin!);
    }

    // Aplicar filtro de velocidad máxima
    if (filters.speedMax !== undefined) {
      allLocations = allLocations.filter(loc => (loc.speed || 0) <= filters.speedMax!);
    }

    // Agrupar ubicaciones por vehículo
    const locationsByVehicle = new Map<string, GpsLocation[]>();
    allLocations.forEach(loc => {
      if (!locationsByVehicle.has(loc.vehicleId)) {
        locationsByVehicle.set(loc.vehicleId, []);
      }
      locationsByVehicle.get(loc.vehicleId)!.push(loc);
    });

    // Obtener información de vehículos
    const vehicles = await apiRequest<Vehicle[]>('/api/frontend/vehicles');
    const vehicleMap = new Map(vehicles.map(v => [v.id, v]));

    // Crear historial para cada vehículo
    const histories: LocationHistory[] = [];
    
    locationsByVehicle.forEach((locations, vehicleId) => {
      const vehicle = vehicleMap.get(vehicleId);
      if (!vehicle) return;

      // Ordenar ubicaciones por timestamp ascendente (más antiguas primero)
      locations.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

      // Calcular estadísticas
      const speeds = locations.map(l => l.speed || 0).filter(s => s > 0);
      const totalDistance = calculateTotalDistance(locations);
      const stops = detectStops(locations);
      
      // Calcular tiempo total en minutos
      const totalTime = locations.length > 1 
        ? Math.abs(
            new Date(locations[locations.length - 1].timestamp).getTime() - 
            new Date(locations[0].timestamp).getTime()
          ) / 60000
        : 0;

      histories.push({
        vehicleId,
        locations,
        totalDistance,
        averageSpeed: speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0,
        maxSpeed: speeds.length > 0 ? Math.max(...speeds) : 0,
        totalTime,
        stops
      });
    });

    return histories;
  } catch (error) {
    console.error('Error fetching location history:', error);
    return [];
  }
}

// Función auxiliar para calcular distancia total entre ubicaciones
function calculateTotalDistance(locations: GpsLocation[]): number {
  if (locations.length < 2) return 0;
  
  let totalDistance = 0;
  for (let i = 0; i < locations.length - 1; i++) {
    const loc1 = locations[i];
    const loc2 = locations[i + 1];
    
    // Fórmula de Haversine para distancia entre dos puntos GPS
    const R = 6371; // Radio de la Tierra en km
    const dLat = toRad(loc2.latitude - loc1.latitude);
    const dLon = toRad(loc2.longitude - loc1.longitude);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRad(loc1.latitude)) * Math.cos(toRad(loc2.latitude)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    totalDistance += R * c;
  }
  
  return totalDistance;
}

function toRad(degrees: number): number {
  return degrees * Math.PI / 180;
}

// Función auxiliar para detectar paradas (cuando velocidad < 5 km/h por más de 5 minutos)
function detectStops(locations: GpsLocation[]): LocationStop[] {
  const stops: LocationStop[] = [];
  let stopStart: GpsLocation | null = null;
  let stopEnd: GpsLocation | null = null;
  
  for (const loc of locations) {
    if ((loc.speed || 0) < 5) {
      if (!stopStart) stopStart = loc;
      stopEnd = loc;
    } else {
      if (stopStart && stopEnd) {
        const duration = Math.abs(
          new Date(stopEnd.timestamp).getTime() - new Date(stopStart.timestamp).getTime()
        ) / 60000; // minutos
        
        if (duration >= 5) {
          stops.push({
            id: `stop-${loc.vehicleId}-${stops.length}`,
            startTime: stopStart.timestamp,
            endTime: stopEnd.timestamp,
            duration,
            location: {
              latitude: stopStart.latitude,
              longitude: stopStart.longitude,
              address: 'Parada detectada'
            }
          });
        }
      }
      stopStart = null;
      stopEnd = null;
    }
  }
  
  return stops;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const [vehicles, locations, alerts] = await Promise.all([
      apiRequest<Vehicle[]>('/api/frontend/vehicles'),
      apiRequest<GpsLocation[]>('/api/frontend/locations/current'),
      apiRequest<any[]>('/api/frontend/alerts?resolved=false')
    ]);

    // Mapear ubicaciones por vehicleId
    const locationMap = new Map<string, GpsLocation>();
    locations.forEach(loc => locationMap.set(loc.vehicleId, loc));

    // Calcular vehículos activos (con ubicación reciente)
    const activeVehicles = vehicles.filter(v => {
      const loc = locationMap.get(v.id);
      return loc && (new Date().getTime() - new Date(loc.timestamp).getTime()) < 300000;
    });

    // Calcular velocidad promedio
    const speeds = Array.from(locationMap.values()).map(loc => loc.speed || 0);
    const averageSpeed = speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;

    // Contar alertas críticas
    const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL').length;

    return {
      totalVehicles: vehicles.length,
      activeVehicles: activeVehicles.length,
      averageSpeed,
      totalAlerts: alerts.length,
      criticalAlerts
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return {
      totalVehicles: 0,
      activeVehicles: 0,
      averageSpeed: 0,
      totalAlerts: 0,
      criticalAlerts: 0
    };
  }
}