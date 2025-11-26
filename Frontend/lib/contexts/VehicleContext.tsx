'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Vehicle, VehicleFormData } from '@/lib/models/vehicle';
import { toast } from 'sonner';
import * as vehiclesApi from '@/lib/api/vehicles';

interface VehicleContextType {
  vehicles: Vehicle[];
  isLoading: boolean;
  error: string | null;
  createVehicle: (data: VehicleFormData) => Promise<boolean>;
  updateVehicle: (id: string, data: Partial<VehicleFormData>) => Promise<boolean>;
  deleteVehicle: (id: string) => Promise<boolean>;
  getVehicle: (id: string) => Vehicle | undefined;
  refreshVehicles: () => Promise<void>;
}

const VehicleContext = createContext<VehicleContextType | undefined>(undefined);

export const VehicleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshVehicles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('🔄 VehicleContext: Starting to fetch vehicles...');
      const vehiclesData = await vehiclesApi.listVehicles();
      console.log('✅ VehicleContext: Received vehicles data:', vehiclesData);
      console.log('📊 VehicleContext: Vehicle count:', vehiclesData?.length || 0);
      
      // Log each vehicle for debugging
      if (vehiclesData && Array.isArray(vehiclesData)) {
        vehiclesData.forEach((vehicle, index) => {
          console.log(`🚗 Vehicle ${index + 1}:`, {
            id: vehicle.id,
            placa: vehicle.placa,
            modelo: vehicle.modelo,
            estado: vehicle.estado
          });
        });
      }
      
      setVehicles(vehiclesData);
      console.log('💾 VehicleContext: State updated with vehicles');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al cargar vehículos';
      setError(errorMessage);
      console.error('❌ VehicleContext: Error loading vehicles:', error);
    }
    
    setIsLoading(false);
  }, []);

  // NO cargar vehículos automáticamente al iniciar
  // Los componentes que necesiten vehículos deben llamar a refreshVehicles() explícitamente
  // Esto evita hacer peticiones innecesarias en páginas como /login
  // useEffect(() => {
  //   console.log('🚀 VehicleContext: Initial load triggered');
  //   refreshVehicles();
  // }, [refreshVehicles]);

  const createVehicle = useCallback(async (data: VehicleFormData): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const newVehicle = await vehiclesApi.createVehicle(data);
      setVehicles(prev => [newVehicle, ...prev]);
      
      toast.success("Vehículo creado con éxito");

      setIsLoading(false);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al crear vehículo';
      setError(errorMessage);
      toast.error(errorMessage);
      setIsLoading(false);
      return false;
    }
  }, []);

  const updateVehicle = useCallback(async (id: string, data: Partial<VehicleFormData>): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const updatedVehicle = await vehiclesApi.updateVehicle(id, data as VehicleFormData);
      
      setVehicles(prev => prev.map(vehicle => 
        vehicle.id === id ? updatedVehicle : vehicle
      ));

      toast.success("Vehículo actualizado con éxito");

      setIsLoading(false);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al actualizar vehículo';
      setError(errorMessage);
      toast.error(errorMessage);
      setIsLoading(false);
      return false;
    }
  }, []);

  const deleteVehicle = useCallback(async (id: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const vehicle = vehicles.find(v => v.id === id);
      
      if (vehicle?.viajesActivos && vehicle.viajesActivos > 0) {
        toast.error("No se puede eliminar un vehículo con viajes activos");
        setIsLoading(false);
        return false;
      }

      await vehiclesApi.deleteVehicle(id);
      setVehicles(prev => prev.filter(vehicle => vehicle.id !== id));

      toast.success("Vehículo eliminado");

      setIsLoading(false);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al eliminar vehículo';
      setError(errorMessage);
      toast.error(errorMessage);
      setIsLoading(false);
      return false;
    }
  }, [vehicles]);

  const getVehicle = useCallback((id: string): Vehicle | undefined => {
    return vehicles.find(vehicle => vehicle.id === id);
  }, [vehicles]);

  return (
    <VehicleContext.Provider value={{
      vehicles,
      isLoading,
      error,
      createVehicle,
      updateVehicle,
      deleteVehicle,
      getVehicle,
      refreshVehicles
    }}>
      {children}
    </VehicleContext.Provider>
  );
};

export const useVehicles = () => {
  const context = useContext(VehicleContext);
  if (context === undefined) {
    throw new Error('useVehicles must be used within a VehicleProvider');
  }
  return context;
};