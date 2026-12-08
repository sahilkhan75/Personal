package com.fourb.studio.security;

import com.fourb.studio.customer.CustomerDtos.LoginRequest;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/auth")
public class AdminAuthController {

    private final AuthService authService;

    public AdminAuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public AuthDtos.AuthResponse login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest,
            HttpServletResponse servletResponse) {
        AuthDtos.AuthResponse response = authService.login(request, servletRequest, servletResponse);
        if (!response.user().roles().contains("ROLE_ADMIN")) {
            authService.logout(
                    org.springframework.security.core.context.SecurityContextHolder.getContext()
                            .getAuthentication(),
                    servletRequest,
                    servletResponse);
            throw com.fourb.studio.common.ApiException.forbidden(
                    "This account does not have administrator access.");
        }
        return response;
    }
}
