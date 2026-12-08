package com.fourb.studio.security;

import com.fourb.studio.cart.CartService;
import com.fourb.studio.common.ApiException;
import com.fourb.studio.customer.CustomerDocument;
import com.fourb.studio.customer.CustomerDtos.LoginRequest;
import com.fourb.studio.customer.CustomerDtos.ProfileResponse;
import com.fourb.studio.customer.CustomerDtos.RegisterRequest;
import com.fourb.studio.customer.CustomerRepository;
import com.fourb.studio.wishlist.WishlistService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import java.nio.charset.StandardCharsets;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final CustomerRepository customers;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final SessionAuthenticationStrategy sessionAuthenticationStrategy;
    private final SecurityContextRepository securityContextRepository;
    private final CartService cartService;
    private final WishlistService wishlistService;
    private final SecurityContextLogoutHandler logoutHandler = new SecurityContextLogoutHandler();

    public AuthService(
            CustomerRepository customers,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            SessionAuthenticationStrategy sessionAuthenticationStrategy,
            SecurityContextRepository securityContextRepository,
            CartService cartService,
            WishlistService wishlistService) {
        this.customers = customers;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.sessionAuthenticationStrategy = sessionAuthenticationStrategy;
        this.securityContextRepository = securityContextRepository;
        this.cartService = cartService;
        this.wishlistService = wishlistService;
    }

    public AuthDtos.AuthResponse register(
            RegisterRequest request,
            HttpServletRequest servletRequest,
            HttpServletResponse servletResponse) {
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw ApiException.badRequest("Password must not exceed 72 UTF-8 bytes.");
        }
        String email = request.email().trim().toLowerCase();
        if (customers.existsByEmail(email)) {
            throw ApiException.conflict("An account with this email already exists.");
        }

        CustomerDocument customer = new CustomerDocument();
        customer.setEmail(email);
        customer.setFullName(request.name().trim());
        customer.setPhone(request.phone().trim());
        customer.setPasswordHash(passwordEncoder.encode(request.password()));
        customer.setRoles(List.of("ROLE_CUSTOMER"));
        customer = customers.save(customer);

        Authentication authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(email, request.password()));
        establishSession(authentication, servletRequest, servletResponse, customer.getId());
        return new AuthDtos.AuthResponse(ProfileResponse.from(customer), true);
    }

    public AuthDtos.AuthResponse login(
            LoginRequest request,
            HttpServletRequest servletRequest,
            HttpServletResponse servletResponse) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(
                            request.email().trim().toLowerCase(), request.password()));
        } catch (org.springframework.security.core.AuthenticationException exception) {
            throw ApiException.unauthorized("Invalid email or password.");
        }

        CustomerPrincipal principal = (CustomerPrincipal) authentication.getPrincipal();
        CustomerDocument customer = customers.findById(principal.id())
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password."));
        establishSession(authentication, servletRequest, servletResponse, customer.getId());
        return new AuthDtos.AuthResponse(ProfileResponse.from(customer), true);
    }

    public void logout(
            Authentication authentication,
            HttpServletRequest request,
            HttpServletResponse response) {
        logoutHandler.logout(request, response, authentication);
    }

    public AuthDtos.AuthResponse currentUser(CustomerPrincipal principal) {
        CustomerDocument customer = customers.findById(principal.id())
                .orElseThrow(() -> ApiException.notFound("Customer account was not found."));
        return new AuthDtos.AuthResponse(ProfileResponse.from(customer), true);
    }

    private void establishSession(
            Authentication authentication,
            HttpServletRequest request,
            HttpServletResponse response,
            String customerId) {
        String guestSessionId = request.getSession(true).getId();
        sessionAuthenticationStrategy.onAuthentication(authentication, request, response);
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);
        cartService.mergeGuestCart(guestSessionId, customerId);
        wishlistService.mergeGuestWishlist(guestSessionId, customerId);
    }
}
