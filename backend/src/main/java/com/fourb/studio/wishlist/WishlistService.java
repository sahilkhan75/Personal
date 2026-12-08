package com.fourb.studio.wishlist;

import com.fourb.studio.common.ApiException;
import com.fourb.studio.product.ProductDtos.ProductResponse;
import com.fourb.studio.product.ProductRepository;
import com.fourb.studio.security.CustomerPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class WishlistService {

    private static final int MAX_ITEMS = 500;
    private final WishlistRepository wishlists;
    private final ProductRepository products;

    public WishlistService(WishlistRepository wishlists, ProductRepository products) {
        this.wishlists = wishlists;
        this.products = products;
    }

    public List<ProductResponse> get(CustomerPrincipal principal, HttpServletRequest request) {
        WishlistDocument wishlist = getOrCreate(principal, request);
        Map<String, com.fourb.studio.product.ProductDocument> productsById =
                products.findAllById(wishlist.getProductIds()).stream()
                        .collect(Collectors.toMap(
                                com.fourb.studio.product.ProductDocument::getId,
                                Function.identity()));
        return wishlist.getProductIds().stream()
                .map(productsById::get)
                .filter(java.util.Objects::nonNull)
                .map(ProductResponse::from)
                .toList();
    }

    public List<ProductResponse> add(
            CustomerPrincipal principal,
            HttpServletRequest request,
            String productId) {
        if (!products.existsById(productId)) {
            throw ApiException.notFound("Product was not found.");
        }
        WishlistDocument wishlist = getOrCreate(principal, request);
        if (!wishlist.getProductIds().contains(productId)) {
            if (wishlist.getProductIds().size() >= MAX_ITEMS) {
                throw ApiException.conflict("A wishlist can contain up to " + MAX_ITEMS + " products.");
            }
            wishlist.getProductIds().add(productId);
            wishlist.touch();
            wishlists.save(wishlist);
        }
        return get(principal, request);
    }

    public List<ProductResponse> remove(
            CustomerPrincipal principal,
            HttpServletRequest request,
            String productId) {
        WishlistDocument wishlist = getOrCreate(principal, request);
        wishlist.getProductIds().removeIf(id -> id.equals(productId));
        wishlist.touch();
        wishlists.save(wishlist);
        return get(principal, request);
    }

    public void mergeGuestWishlist(String guestSessionId, String customerId) {
        if (guestSessionId == null || guestSessionId.isBlank()) {
            return;
        }
        WishlistDocument guest = wishlists.findByOwnerTypeAndOwnerId("GUEST", guestSessionId)
                .orElse(null);
        if (guest == null) {
            return;
        }
        WishlistDocument customer = wishlists.findByOwnerTypeAndOwnerId("CUSTOMER", customerId)
                .orElseGet(() -> newWishlist("CUSTOMER", customerId));
        HashSet<String> availableIds = products.findAllById(guest.getProductIds()).stream()
                .map(com.fourb.studio.product.ProductDocument::getId)
                .collect(Collectors.toCollection(HashSet::new));
        for (String productId : guest.getProductIds()) {
            if (customer.getProductIds().size() >= MAX_ITEMS) {
                break;
            }
            if (availableIds.contains(productId) && !customer.getProductIds().contains(productId)) {
                customer.getProductIds().add(productId);
            }
        }
        customer.touch();
        wishlists.save(customer);
        wishlists.delete(guest);
    }

    private WishlistDocument getOrCreate(
            CustomerPrincipal principal,
            HttpServletRequest request) {
        String ownerType = principal == null ? "GUEST" : "CUSTOMER";
        String ownerId = principal == null ? request.getSession(true).getId() : principal.id();
        return wishlists.findByOwnerTypeAndOwnerId(ownerType, ownerId)
                .orElseGet(() -> wishlists.save(newWishlist(ownerType, ownerId)));
    }

    private WishlistDocument newWishlist(String ownerType, String ownerId) {
        WishlistDocument wishlist = new WishlistDocument();
        wishlist.setId(UUID.randomUUID().toString());
        wishlist.setOwnerType(ownerType);
        wishlist.setOwnerId(ownerId);
        wishlist.setProductIds(new ArrayList<>());
        return wishlist;
    }
}
