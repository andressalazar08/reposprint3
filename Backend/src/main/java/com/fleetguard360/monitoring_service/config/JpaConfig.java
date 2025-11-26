package com.fleetguard360.monitoring_service.config;

import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@Configuration
@EntityScan(basePackages = "com.fleetguard360.monitoring_service.model")
@EnableJpaRepositories(basePackages = "com.fleetguard360.monitoring_service.repository")
public class JpaConfig {
    // Configuración explícita para asegurar que Spring encuentre todas las entidades y repositorios
}
