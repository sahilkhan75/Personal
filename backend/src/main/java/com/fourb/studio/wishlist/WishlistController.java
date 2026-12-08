package com.fourb.studio.wishlist;

import com.fourb.studio.product.ProductDtos.ProductResponse;
import com.fourb.studio.security.CustomerPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<ProductResponse> get(
            @AuthenticationPrincipal CustomerPrincipal principal,
            HttpServletRequest request) {
        return wishlistService.get(principal, request);
    }

    @PostMapping("/items/{productId}")
    public List<ProductResponse> add(
            @AuthenticationPrincipal CustomerPrincipal principal,
            HttpServletRequest request,
            @PathVariable String productId) {
        return wishlistService.add(principal, request, productId);
    }

    @DeleteMapping("/items/{productId}")
    public List<ProductResponse> remove(
            @AuthenticationPrincipal CustomerPrincipal principal,
            HttpServletRequest request,
            @PathVariable String productId) {
        return wishlistService.remove(principal, request, productId);
    }
}
