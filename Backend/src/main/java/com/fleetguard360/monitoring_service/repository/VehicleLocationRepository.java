package com.fleetguard360.monitoring_service.repository;

import com.fleetguard360.monitoring_service.model.VehicleLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VehicleLocationRepository extends JpaRepository<VehicleLocation, Long> {
    
    /**
     * Obtiene la última ubicación de un vehículo específico
     */
    Optional<VehicleLocation> findFirstByVehicleIdOrderByTimestampDesc(Long vehicleId);
    
    /**
     * Obtiene todas las ubicaciones de un vehículo ordenadas por timestamp
     */
    List<VehicleLocation> findByVehicleIdOrderByTimestampDesc(Long vehicleId);
    
    /**
     * Obtiene las últimas ubicaciones de cada vehículo
     */
    @Query("SELECT vl FROM VehicleLocation vl WHERE vl.id IN " +
           "(SELECT MAX(vl2.id) FROM VehicleLocation vl2 GROUP BY vl2.vehicle.id)")
    List<VehicleLocation> findLatestLocationPerVehicle();
    
    /**
     * Obtiene ubicaciones en un rango de fechas para un vehículo
     */
    List<VehicleLocation> findByVehicleIdAndTimestampBetweenOrderByTimestampDesc(
        Long vehicleId, LocalDateTime start, LocalDateTime end);
    
    /**
     * Obtiene todas las ubicaciones recientes (últimas 24 horas)
     */
    @Query("SELECT vl FROM VehicleLocation vl WHERE vl.timestamp >= :since ORDER BY vl.timestamp DESC")
    List<VehicleLocation> findRecentLocations(LocalDateTime since);
    
    /**
     * Cuenta las ubicaciones de un vehículo
     */
    long countByVehicleId(Long vehicleId);
}
