package com.fourb.studio.security;

import com.fourb.studio.customer.CustomerDocument;
import com.fourb.studio.customer.CustomerRepository;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class BootstrapAdmin {

    @Bean
    ApplicationRunner bootstrapAdminRunner(
            CustomerRepository customers,
            PasswordEncoder passwordEncoder,
            @Value("${app.bootstrap-admin.email:}") String configuredEmail,
            @Value("${app.bootstrap-admin.password:}") String configuredPassword) {
        return args -> {
            String email = configuredEmail.trim().toLowerCase();
            if (email.isEmpty() && configuredPassword.isEmpty()) {
                return;
            }
            if (email.isEmpty() || configuredPassword.isEmpty()) {
                throw new IllegalStateException(
                        "Set both APP_BOOTSTRAP_ADMIN_EMAIL and APP_BOOTSTRAP_ADMIN_PASSWORD.");
            }
            if (configuredPassword.length() < 16) {
                throw new IllegalStateException(
                        "The bootstrap administrator password must contain at least 16 characters.");
            }
            if (configuredPassword.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
                throw new IllegalStateException(
                        "The bootstrap administrator password must not exceed 72 UTF-8 bytes.");
            }
            CustomerDocument existing = customers.findByEmail(email).orElse(null);
            if (existing != null) {
                if (!existing.getRoles().contains("ROLE_ADMIN")) {
                    throw new IllegalStateException(
                            "The bootstrap administrator email belongs to a non-admin account.");
                }
                return;
            }

            CustomerDocument administrator = new CustomerDocument();
            administrator.setEmail(email);
            administrator.setFullName("4B Studio Admin");
            administrator.setPasswordHash(passwordEncoder.encode(configuredPassword));
            administrator.setRoles(List.of("ROLE_ADMIN"));
            customers.save(administrator);
        };
    }
}
