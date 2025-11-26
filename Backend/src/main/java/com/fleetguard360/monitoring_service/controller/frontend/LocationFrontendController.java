package com.fleetguard360.monitoring_service.controller.frontend;

import com.fleetguard360.monitoring_service.dto.response.frontend.LocationResponseFrontend;
import com.fleetguard360.monitoring_service.model.VehicleLocation;
import com.fleetguard360.monitoring_service.repository.VehicleLocationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Controlador para endpoints de ubicaciones (Frontend)
 */
@RestController
@RequestMapping("/api/frontend/locations")
public class LocationFrontendController {
    
    private static final Logger logger = LoggerFactory.getLogger(LocationFrontendController.class);
    
    @Autowired
    private VehicleLocationRepository locationRepository;
    
    /**
     * Obtiene las ubicaciones actuales (última por cada vehículo)
     * GET /api/frontend/locations/current
     */
    @GetMapping("/current")
    public ResponseEntity<List<LocationResponseFrontend>> getCurrentLocations() {
        logger.info("Fetching current locations for all vehicles");
        
        try {
            List<VehicleLocation> locations = locationRepository.findLatestLocationPerVehicle();
            
            List<LocationResponseFrontend> response = locations.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
            
            logger.info("Found {} current locations", response.size());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error fetching current locations", e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Obtiene el historial completo de ubicaciones
     * GET /api/frontend/locations/history
     */
    @GetMapping("/history")
    public ResponseEntity<List<LocationResponseFrontend>> getLocationHistory(
            @RequestParam(required = false) Long vehicleId,
            @RequestParam(required = false) Integer hours) {
        
        logger.info("Fetching location history - vehicleId: {}, hours: {}", vehicleId, hours);
        
        try {
            List<VehicleLocation> locations;
            
            if (vehicleId != null && hours != null) {
                // Ubicaciones de un vehículo en las últimas X horas
                LocalDateTime since = LocalDateTime.now().minusHours(hours);
                locations = locationRepository.findByVehicleIdAndTimestampBetweenOrderByTimestampDesc(
                    vehicleId, since, LocalDateTime.now());
                    
            } else if (vehicleId != null) {
                // Todas las ubicaciones de un vehículo
                locations = locationRepository.findByVehicleIdOrderByTimestampDesc(vehicleId);
                
            } else if (hours != null) {
                // Todas las ubicaciones recientes
                LocalDateTime since = LocalDateTime.now().minusHours(hours);
                locations = locationRepository.findRecentLocations(since);
                
            } else {
                // Todas las ubicaciones (limitado a las últimas 1000 para no sobrecargar)
                locations = locationRepository.findAll().stream()
                    .sorted((l1, l2) -> l2.getTimestamp().compareTo(l1.getTimestamp()))
                    .limit(1000)
                    .collect(Collectors.toList());
            }
            
            List<LocationResponseFrontend> response = locations.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
            
            logger.info("Found {} location records", response.size());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error fetching location history", e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Obtiene ubicaciones de un vehículo específico
     * GET /api/frontend/locations/vehicle/{vehicleId}
     */
    @GetMapping("/vehicle/{vehicleId}")
    public ResponseEntity<List<LocationResponseFrontend>> getVehicleLocations(
            @PathVariable Long vehicleId,
            @RequestParam(required = false, defaultValue = "24") Integer hours) {
        
        logger.info("Fetching locations for vehicle {} in last {} hours", vehicleId, hours);
        
        try {
            LocalDateTime since = LocalDateTime.now().minusHours(hours);
            List<VehicleLocation> locations = locationRepository
                .findByVehicleIdAndTimestampBetweenOrderByTimestampDesc(
                    vehicleId, since, LocalDateTime.now());
            
            List<LocationResponseFrontend> response = locations.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
            
            logger.info("Found {} locations for vehicle {}", response.size(), vehicleId);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error fetching vehicle locations", e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Convierte VehicleLocation entity a DTO
     */
    private LocationResponseFrontend convertToDTO(VehicleLocation location) {
        LocationResponseFrontend dto = new LocationResponseFrontend();
        dto.setId(String.valueOf(location.getId()));
        dto.setVehicleId(String.valueOf(location.getVehicle().getId()));
        dto.setLatitude(location.getLatitude());
        dto.setLongitude(location.getLongitude());
        dto.setSpeed(location.getSpeed());
        dto.setDirection(location.getDirection() != null ? String.valueOf(location.getDirection()) : "0");
        dto.setTimestamp(location.getTimestamp());
        return dto;
    }
}
