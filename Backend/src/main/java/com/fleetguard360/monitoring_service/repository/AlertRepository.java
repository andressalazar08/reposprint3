package com.fleetguard360.monitoring_service.repository;

import com.fleetguard360.monitoring_service.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    
    /**
     * Obtiene todas las alertas de un vehículo específico
     */
    List<Alert> findByVehicleIdOrderByCreatedAtDesc(Long vehicleId);
    
    /**
     * Obtiene alertas no resueltas
     */
    List<Alert> findByResolvedFalseOrderByCreatedAtDesc();
    
    /**
     * Obtiene alertas no reconocidas
     */
    List<Alert> findByAcknowledgedFalseOrderByCreatedAtDesc();
    
    /**
     * Obtiene alertas por tipo
     */
    List<Alert> findByTypeOrderByCreatedAtDesc(Alert.AlertType type);
    
    /**
     * Obtiene alertas por severidad
     */
    List<Alert> findBySeverityOrderByCreatedAtDesc(Alert.AlertSeverity severity);
    
    /**
     * Obtiene alertas críticas no resueltas
     */
    @Query("SELECT a FROM Alert a WHERE a.severity = com.fleetguard360.monitoring_service.model.Alert$AlertSeverity.CRITICAL AND a.resolved = false ORDER BY a.createdAt DESC")
    List<Alert> findCriticalUnresolvedAlerts();
    
    /**
     * Obtiene alertas recientes (últimas 24 horas)
     */
    @Query("SELECT a FROM Alert a WHERE a.createdAt >= :since ORDER BY a.createdAt DESC")
    List<Alert> findRecentAlerts(LocalDateTime since);
    
    /**
     * Cuenta alertas no resueltas de un vehículo
     */
    long countByVehicleIdAndResolvedFalse(Long vehicleId);
}
