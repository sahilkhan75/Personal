package com.fourb.studio.cart;

import com.fourb.studio.cart.CartDocument.Line;
import com.fourb.studio.cart.CartDtos.AddItemRequest;
import com.fourb.studio.cart.CartDtos.CartResponse;
import com.fourb.studio.cart.CartDtos.ItemResponse;
import com.fourb.studio.common.ApiException;
import com.fourb.studio.product.ProductDocument;
import com.fourb.studio.product.ProductDocument.SizeStock;
import com.fourb.studio.product.ProductDocument.Variant;
import com.fourb.studio.product.ProductRepository;
import com.fourb.studio.product.ProductStatus;
import com.fourb.studio.security.CustomerPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CartService {

    private final CartRepository carts;
    private final ProductRepository products;

    public CartService(CartRepository carts, ProductRepository products) {
        this.carts = carts;
        this.products = products;
    }

    public CartResponse view(CustomerPrincipal principal, HttpServletRequest request) {
        CartDocument cart = getOrCreate(principal, request);
        Map<String, ProductDocument> productById = new HashMap<>();
        products.findAllById(cart.getItems().stream().map(Line::getProductId).distinct().toList())
                .forEach(product -> productById.put(product.getId(), product));
        List<ItemResponse> responseItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        int bagCount = 0;

        for (Line line : cart.getItems()) {
            ProductDocument product = productById.get(line.getProductId());
            boolean available = product != null && purchasable(product)
                    && findSizeStock(product, line.getSelectedColor(), line.getSize())
                            .map(stock -> stock.getStock() != null && stock.getStock() > 0)
                            .orElse(false);
            BigDecimal currentPrice = product == null ? line.getPrice() : product.getPrice();
            ItemResponse item = new ItemResponse(
                    line.getId(),
                    line.getProductId(),
                    product == null ? line.getSku() : product.getSku(),
                    product == null ? line.getProductName() : product.getName(),
                    product == null ? line.getCategory() : product.getCategory(),
                    currentPrice,
                    line.getSelectedColor(),
                    line.getSelectedColor(),
                    line.getSize(),
                    product == null ? line.getImage() : imageFor(product, line.getSelectedColor()),
                    product == null ? List.copyOf(line.getImages()) : imagesFor(product, line.getSelectedColor()),
                    line.getQuantity(),
                    available);
            responseItems.add(item);
            subtotal = subtotal.add(currentPrice.multiply(BigDecimal.valueOf(line.getQuantity())));
            bagCount += line.getQuantity();
        }
        return new CartResponse(List.copyOf(responseItems), bagCount, subtotal);
    }

    public CartResponse add(
            CustomerPrincipal principal,
            HttpServletRequest request,
            AddItemRequest input) {
        ProductDocument product = products.findById(input.productId())
                .orElseThrow(() -> ApiException.notFound("Product was not found."));
        if (!purchasable(product)) {
            throw ApiException.conflict("This product is not available for purchase.");
        }
        Variant variant = findVariant(product, input.color())
                .orElseThrow(() -> ApiException.badRequest("Selected colour is not available."));
        SizeStock sizeStock = findSizeStock(product, variant.getColor(), input.size())
                .orElseThrow(() -> ApiException.badRequest("Selected size is not available."));
        checkStock(sizeStock, input.quantity());

        CartDocument cart = getOrCreate(principal, request);
        Line existing = cart.getItems().stream()
                .filter(line -> sameVariant(line, product.getId(), variant.getColor(), input.size()))
                .findFirst()
                .orElse(null);
        int quantity = input.quantity() + (existing == null ? 0 : existing.getQuantity());
        checkStock(sizeStock, quantity);
        if (quantity > 99) {
            throw ApiException.badRequest("A maximum of 99 units may be ordered per cart line.");
        }

        if (existing == null) {
            if (cart.getItems().size() >= 100) {
                throw ApiException.conflict("A bag can contain up to 100 product options.");
            }
            Line line = new Line();
            line.setProductId(product.getId());
            line.setProductName(product.getName());
            line.setCategory(product.getCategory());
            line.setSku(product.getSku());
            line.setSelectedColor(variant.getColor());
            line.setSize(input.size());
            line.setImage(variant.getImage());
            line.setImages(List.copyOf(variant.getImages()));
            line.setPrice(product.getPrice());
            line.setQuantity(input.quantity());
            cart.getItems().add(line);
        } else {
            existing.setQuantity(quantity);
        }

        cart.touch();
        carts.save(cart);
        return view(principal, request);
    }

    public CartResponse updateQuantity(
            CustomerPrincipal principal,
            HttpServletRequest request,
            String itemId,
            int quantity) {
        if (quantity < 1 || quantity > 99) {
            throw ApiException.badRequest("Quantity must be between 1 and 99.");
        }
        CartDocument cart = getOrCreate(principal, request);
        Line line = requireLine(cart, itemId);
        ProductDocument product = products.findById(line.getProductId())
                .orElseThrow(() -> ApiException.conflict("This product is no longer available."));
        SizeStock stock = findSizeStock(product, line.getSelectedColor(), line.getSize())
                .orElseThrow(() -> ApiException.conflict("The selected product option is no longer available."));
        checkStock(stock, quantity);
        line.setQuantity(quantity);
        cart.touch();
        carts.save(cart);
        return view(principal, request);
    }

    public CartResponse remove(
            CustomerPrincipal principal,
            HttpServletRequest request,
            String itemId) {
        CartDocument cart = getOrCreate(principal, request);
        boolean removed = cart.getItems().removeIf(item -> item.getId().equals(itemId));
        if (!removed) {
            throw ApiException.notFound("Cart item was not found.");
        }
        cart.touch();
        carts.save(cart);
        return view(principal, request);
    }

    public void clear(CustomerPrincipal principal, HttpServletRequest request) {
        Owner owner = owner(principal, request);
        carts.deleteByOwnerTypeAndOwnerId(owner.type(), owner.id());
    }

    public CartDocument checkoutCart(CustomerPrincipal principal, HttpServletRequest request) {
        Owner owner = owner(principal, request);
        return carts.findByOwnerTypeAndOwnerId(owner.type(), owner.id())
                .filter(cart -> !cart.getItems().isEmpty())
                .orElseThrow(() -> ApiException.badRequest("Your bag is empty."));
    }

    public void mergeGuestCart(String guestSessionId, String customerId) {
        if (guestSessionId == null || guestSessionId.isBlank()) {
            return;
        }
        CartDocument guest = carts.findByOwnerTypeAndOwnerId("GUEST", guestSessionId).orElse(null);
        if (guest == null) {
            return;
        }

        CartDocument customer = carts.findByOwnerTypeAndOwnerId("CUSTOMER", customerId)
                .orElseGet(() -> newCart("CUSTOMER", customerId));
        for (Line guestLine : guest.getItems()) {
            Line existing = customer.getItems().stream()
                    .filter(line -> sameVariant(line, guestLine.getProductId(),
                            guestLine.getSelectedColor(), guestLine.getSize()))
                    .findFirst().orElse(null);
            if (existing == null) {
                customer.getItems().add(guestLine);
            } else {
                existing.setQuantity(Math.min(99, existing.getQuantity() + guestLine.getQuantity()));
            }
        }
        customer.touch();
        carts.save(customer);
        carts.delete(guest);
    }

    private CartDocument getOrCreate(CustomerPrincipal principal, HttpServletRequest request) {
        Owner owner = owner(principal, request);
        return carts.findByOwnerTypeAndOwnerId(owner.type(), owner.id())
                .orElseGet(() -> carts.save(newCart(owner.type(), owner.id())));
    }

    private Owner owner(CustomerPrincipal principal, HttpServletRequest request) {
        if (principal != null) {
            return new Owner("CUSTOMER", principal.id());
        }
        return new Owner("GUEST", request.getSession(true).getId());
    }

    private CartDocument newCart(String type, String id) {
        CartDocument cart = new CartDocument();
        cart.setOwnerType(type);
        cart.setOwnerId(id);
        return cart;
    }

    private Line requireLine(CartDocument cart, String id) {
        return cart.getItems().stream().filter(item -> item.getId().equals(id)).findFirst()
                .orElseThrow(() -> ApiException.notFound("Cart item was not found."));
    }

    private boolean sameVariant(Line line, String productId, String color, String size) {
        return line.getProductId().equals(productId)
                && line.getSelectedColor().equalsIgnoreCase(color)
                && line.getSize().equalsIgnoreCase(size);
    }

    private boolean purchasable(ProductDocument product) {
        return product.getStatus() == ProductStatus.ACTIVE
                && !"COMING SOON".equalsIgnoreCase(product.getBadge());
    }

    private java.util.Optional<Variant> findVariant(ProductDocument product, String color) {
        return product.getVariants().stream()
                .filter(variant -> variant.getColor().equalsIgnoreCase(color))
                .findFirst();
    }

    private java.util.Optional<SizeStock> findSizeStock(
            ProductDocument product,
            String color,
            String size) {
        return findVariant(product, color)
                .flatMap(variant -> variant.getSizes().stream()
                        .filter(item -> item.getSize().equalsIgnoreCase(size))
                        .findFirst());
    }

    private void checkStock(SizeStock stock, int requestedQuantity) {
        if (stock.getStock() == null) {
            throw ApiException.conflict("Inventory is not configured for the selected size.");
        }
        if (requestedQuantity > stock.getStock()) {
            throw ApiException.conflict("Not enough stock is available for the selected size.");
        }
    }

    private String imageFor(ProductDocument product, String color) {
        return findVariant(product, color).map(Variant::getImage).orElse(product.getImage());
    }

    private List<String> imagesFor(ProductDocument product, String color) {
        return findVariant(product, color).map(variant -> List.copyOf(variant.getImages()))
                .orElseGet(() -> List.copyOf(product.getImages()));
    }

    private record Owner(String type, String id) { }
}
