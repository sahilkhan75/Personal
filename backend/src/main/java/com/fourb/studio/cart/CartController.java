package com.fourb.studio.cart;

import com.fourb.studio.cart.CartDtos.AddItemRequest;
import com.fourb.studio.cart.CartDtos.CartResponse;
import com.fourb.studio.cart.CartDtos.UpdateQuantityRequest;
import com.fourb.studio.security.CustomerPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartResponse view(
            @AuthenticationPrincipal CustomerPrincipal principal,
            HttpServletRequest request) {
        return cartService.view(principal, request);
    }

    @PostMapping("/items")
    @ResponseStatus(HttpStatus.OK)
    public CartResponse add(
            @AuthenticationPrincipal CustomerPrincipal principal,
            HttpServletRequest servletRequest,
            @Valid @RequestBody AddItemRequest request) {
        return cartService.add(principal, servletRequest, request);
    }

    @PutMapping("/items/{itemId}")
    public CartResponse updateQuantity(
            @AuthenticationPrincipal CustomerPrincipal principal,
            HttpServletRequest request,
            @PathVariable String itemId,
            @Valid @RequestBody UpdateQuantityRequest quantity) {
        return cartService.updateQuantity(principal, request, itemId, quantity.quantity());
    }

    @DeleteMapping("/items/{itemId}")
    public CartResponse remove(
            @AuthenticationPrincipal CustomerPrincipal principal,
            HttpServletRequest request,
            @PathVariable String itemId) {
        return cartService.remove(principal, request, itemId);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clear(
            @AuthenticationPrincipal CustomerPrincipal principal,
            HttpServletRequest request) {
        cartService.clear(principal, request);
    }
}
