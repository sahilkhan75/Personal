package com.fourb.studio.cart;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public final class CartDtos {

    private CartDtos() {
    }

    public record AddItemRequest(
            @NotBlank String productId,
            @NotBlank @Pattern(regexp = "^(S|M|L|XL|XXL)$") String size,
            @NotBlank @Size(max = 80) String color,
            @Min(1) int quantity) {
    }

    public record UpdateQuantityRequest(@Min(1) int quantity) {
    }

    public record ItemResponse(
            String id,
            String productId,
            String sku,
            String name,
            String category,
            BigDecimal price,
            String color,
            String selectedColor,
            String size,
            String image,
            List<String> images,
            int quantity,
            boolean available) {
    }

    public record CartResponse(List<ItemResponse> cartItems, int bagCount, BigDecimal subtotal) {
    }
}
