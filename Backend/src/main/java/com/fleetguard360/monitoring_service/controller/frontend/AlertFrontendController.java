package com.fleetguard360.monitoring_service.controller.frontend;

import com.fleetguard360.monitoring_service.dto.response.frontend.AlertResponseFrontend;
import com.fleetguard360.monitoring_service.model.Alert;
import com.fleetguard360.monitoring_service.repository.AlertRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Controlador para endpoints de alertas (Frontend)
 */
@RestController
@RequestMapping("/api/frontend/alerts")
public class AlertFrontendController {
    
    private static final Logger logger = LoggerFactory.getLogger(AlertFrontendController.class);
    
    @Autowired
    private AlertRepository alertRepository;
    
    /**
     * Obtiene todas las alertas
     * GET /api/frontend/alerts
     */
    @GetMapping
    public ResponseEntity<List<AlertResponseFrontend>> getAllAlerts(
            @RequestParam(required = false) Boolean resolved,
            @RequestParam(required = false) Boolean acknowledged,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Integer hours) {
        
        logger.info("Fetching alerts - resolved: {}, acknowledged: {}, severity: {}, type: {}, hours: {}", 
                   resolved, acknowledged, severity, type, hours);
        
        try {
            List<Alert> alerts;
            
            if (hours != null) {
                // Alertas recientes
                LocalDateTime since = LocalDateTime.now().minusHours(hours);
                alerts = alertRepository.findRecentAlerts(since);
                
            } else if (resolved != null && resolved == false) {
                // Alertas no resueltas
                alerts = alertRepository.findByResolvedFalseOrderByCreatedAtDesc();
                
            } else if (acknowledged != null && acknowledged == false) {
                // Alertas no reconocidas
                alerts = alertRepository.findByAcknowledgedFalseOrderByCreatedAtDesc();
                
            } else if (severity != null) {
                // Alertas por severidad
                try {
                    Alert.AlertSeverity sev = Alert.AlertSeverity.valueOf(severity.toUpperCase());
                    alerts = alertRepository.findBySeverityOrderByCreatedAtDesc(sev);
                } catch (IllegalArgumentException e) {
                    logger.warn("Invalid severity: {}", severity);
                    alerts = alertRepository.findAll();
                }
                
            } else if (type != null) {
                // Alertas por tipo
                try {
                    Alert.AlertType alertType = Alert.AlertType.valueOf(type.toUpperCase());
                    alerts = alertRepository.findByTypeOrderByCreatedAtDesc(alertType);
                } catch (IllegalArgumentException e) {
                    logger.warn("Invalid type: {}", type);
                    alerts = alertRepository.findAll();
                }
                
            } else {
                // Todas las alertas
                alerts = alertRepository.findAll().stream()
                    .sorted((a1, a2) -> a2.getCreatedAt().compareTo(a1.getCreatedAt()))
                    .collect(Collectors.toList());
            }
            
            List<AlertResponseFrontend> response = alerts.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
            
            logger.info("Found {} alerts", response.size());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error fetching alerts", e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Obtiene alertas de un vehículo específico
     * GET /api/frontend/alerts/vehicle/{vehicleId}
     */
    @GetMapping("/vehicle/{vehicleId}")
    public ResponseEntity<List<AlertResponseFrontend>> getVehicleAlerts(@PathVariable Long vehicleId) {
        logger.info("Fetching alerts for vehicle {}", vehicleId);
        
        try {
            List<Alert> alerts = alertRepository.findByVehicleIdOrderByCreatedAtDesc(vehicleId);
            
            List<AlertResponseFrontend> response = alerts.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
            
            logger.info("Found {} alerts for vehicle {}", response.size(), vehicleId);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error fetching vehicle alerts", e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Obtiene alertas críticas no resueltas
     * GET /api/frontend/alerts/critical
     */
    @GetMapping("/critical")
    public ResponseEntity<List<AlertResponseFrontend>> getCriticalAlerts() {
        logger.info("Fetching critical unresolved alerts");
        
        try {
            List<Alert> alerts = alertRepository.findCriticalUnresolvedAlerts();
            
            List<AlertResponseFrontend> response = alerts.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
            
            logger.info("Found {} critical alerts", response.size());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error fetching critical alerts", e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Convierte Alert entity a DTO
     */
    private AlertResponseFrontend convertToDTO(Alert alert) {
        AlertResponseFrontend dto = new AlertResponseFrontend();
        dto.setId(String.valueOf(alert.getId()));
        dto.setVehicleId(String.valueOf(alert.getVehicle().getId()));
        dto.setLicensePlate(alert.getVehicle().getLicensePlate());
        dto.setType(alert.getType().name());
        dto.setSeverity(alert.getSeverity().name());
        dto.setTitle(alert.getTitle());
        dto.setDescription(alert.getDescription());
        dto.setLatitude(alert.getLatitude());
        dto.setLongitude(alert.getLongitude());
        dto.setAcknowledged(alert.getAcknowledged());
        
        if (alert.getAcknowledgedBy() != null) {
            dto.setAcknowledgedBy(alert.getAcknowledgedBy().getUsername());
        }
        
        dto.setAcknowledgedAt(alert.getAcknowledgedAt());
        dto.setResolved(alert.getResolved());
        dto.setResolvedAt(alert.getResolvedAt());
        dto.setCreatedAt(alert.getCreatedAt());
        
        return dto;
    }
}
