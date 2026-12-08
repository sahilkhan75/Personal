package com.fourb.studio.security;

import com.fourb.studio.customer.CustomerDtos.ProfileResponse;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record AuthResponse(ProfileResponse user, boolean isAuthenticated) {
    }

    public record CsrfResponse(String headerName, String token) {
    }
}
