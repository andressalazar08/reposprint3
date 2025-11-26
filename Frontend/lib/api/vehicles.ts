import { Vehicle, VehicleCreate, VehicleUpdate } from '@/lib/models/vehicle';
import { API_ENDPOINTS, apiRequest } from '@/lib/config';

/**
 * Obtiene la lista de todos los vehículos
 * Endpoint: GET /api/frontend/vehicles
 */
export async function listVehicles(): Promise<Vehicle[]> {
  try {
    return await apiRequest<Vehicle[]>(API_ENDPOINTS.VEHICLES_BASE, {
      method: 'GET',
    });
  } catch (error) {
    console.error('Error al listar vehículos:', error);
    throw error;
  }
}

/**
 * Crea un nuevo vehículo
 * Endpoint: POST /api/frontend/vehicles
 */
export async function createVehicle(payload: VehicleCreate): Promise<Vehicle> {
  try {
    return await apiRequest<Vehicle>(API_ENDPOINTS.VEHICLES_BASE, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('Error al crear vehículo:', error);
    throw error;
  }
}

/**
 * Actualiza un vehículo existente
 * Endpoint: PUT /api/frontend/vehicles/{id}
 */
export async function updateVehicle(id: string, payload: VehicleUpdate): Promise<Vehicle> {
  try {
    return await apiRequest<Vehicle>(API_ENDPOINTS.VEHICLE_BY_ID(id), {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('Error al actualizar vehículo:', error);
    throw error;
  }
}

/**
 * Elimina un vehículo
 * Endpoint: DELETE /api/frontend/vehicles/{id}
 */
export async function deleteVehicle(id: string): Promise<void> {
  try {
    await apiRequest(API_ENDPOINTS.VEHICLE_BY_ID(id), {
      method: 'DELETE',
    });
  } catch (error) {
    console.error('Error al eliminar vehículo:', error);
    throw error;
  }
}

/**
 * Obtiene un vehículo por su ID
 * Endpoint: GET /api/frontend/vehicles/{id}
 */
export async function getVehicleById(id: string): Promise<Vehicle | null> {
  try {
    return await apiRequest<Vehicle>(API_ENDPOINTS.VEHICLE_BY_ID(id), {
      method: 'GET',
    });
  } catch (error) {
    console.error('Error al obtener vehículo por ID:', error);
    return null;
  }
}

/**
 * Busca un vehículo por su placa
 * Endpoint: GET /api/frontend/vehicles/plate/{plate}
 */
export async function findVehicleByPlate(plate: string): Promise<Vehicle | null> {
  try {
    return await apiRequest<Vehicle>(API_ENDPOINTS.VEHICLE_BY_PLATE(plate), {
      method: 'GET',
    });
  } catch (error) {
    console.error('Error al buscar vehículo por placa:', error);
    return null;
  }
}

/**
 * Cambia el estado de un vehículo (activo/inactivo)
 */
export async function toggleVehicleStatus(id: string): Promise<Vehicle> {
  try {
    const vehicle = await getVehicleById(id);
    if (!vehicle) {
      throw new Error('Vehículo no encontrado');
    }
    
    const newStatus = vehicle.estado === 'activo' ? 'inactivo' : 'activo';
    return await updateVehicle(id, { estado: newStatus });
  } catch (error) {
    console.error('Error al cambiar estado del vehículo:', error);
    throw error;
  }
}