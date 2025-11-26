package com.fleetguard360.monitoring_service.dto.response.frontend;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * DTO para ubicación GPS del vehículo (Frontend)
 */
public class LocationResponseFrontend {
    
    private String id;
    private String vehicleId;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private BigDecimal speed;
    private String direction;
    private LocalDateTime timestamp;
    
    // Constructor vacío
    public LocationResponseFrontend() {}
    
    // Constructor completo
    public LocationResponseFrontend(String id, String vehicleId, BigDecimal latitude, 
                                    BigDecimal longitude, BigDecimal speed, 
                                    String direction, LocalDateTime timestamp) {
        this.id = id;
        this.vehicleId = vehicleId;
        this.latitude = latitude;
        this.longitude = longitude;
        this.speed = speed;
        this.direction = direction;
        this.timestamp = timestamp;
    }
    
    // Getters y Setters
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public String getVehicleId() {
        return vehicleId;
    }
    
    public void setVehicleId(String vehicleId) {
        this.vehicleId = vehicleId;
    }
    
    public BigDecimal getLatitude() {
        return latitude;
    }
    
    public void setLatitude(BigDecimal latitude) {
        this.latitude = latitude;
    }
    
    public BigDecimal getLongitude() {
        return longitude;
    }
    
    public void setLongitude(BigDecimal longitude) {
        this.longitude = longitude;
    }
    
    public BigDecimal getSpeed() {
        return speed;
    }
    
    public void setSpeed(BigDecimal speed) {
        this.speed = speed;
    }
    
    public String getDirection() {
        return direction;
    }
    
    public void setDirection(String direction) {
        this.direction = direction;
    }
    
    public LocalDateTime getTimestamp() {
        return timestamp;
    }
    
    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}
