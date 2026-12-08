package com.fourb.studio.product;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class ProductDtos {

    private ProductDtos() {
    }

    public record ProductRequest(
            @NotBlank @Size(max = 160) String name,
            @NotBlank @Size(max = 80) String category,
            @NotNull @DecimalMin(value = "0.01") BigDecimal price,
            @DecimalMin(value = "0.00") BigDecimal compareAtPrice,
            @Size(max = 40) String status,
            @Size(max = 40) String badge,
            @NotBlank @Size(max = 80) String color,
            @Size(max = 4000) String description,
            @NotBlank @Size(max = 1000) String image,
            @Size(max = 10) List<@NotBlank @Size(max = 1000) String> images,
            @Size(max = 20) List<@Valid VariantRequest> variants,
            @Valid SpecificationsRequest specifications) {
    }

    public record VariantRequest(
            @NotBlank @Size(max = 80) String color,
            @Size(max = 1000) String image,
            @Size(max = 10) List<@NotBlank @Size(max = 1000) String> images,
            @Size(max = 5) List<@Valid SizeStockRequest> sizes) {
    }

    public record SizeStockRequest(
            @NotBlank @Pattern(regexp = "^(S|M|L|XL|XXL)$") String size,
            @jakarta.validation.constraints.Min(0) Integer stock) {
    }

    public record SpecificationsRequest(
            @Size(max = 120) String fabric,
            @jakarta.validation.constraints.Min(1) @jakarta.validation.constraints.Max(2000) Integer gsm,
            @Size(max = 80) String fit,
            @Size(max = 500) String care) {
    }

    public record SizeStockResponse(String size, Integer stock) {
    }

    public record VariantResponse(
            String color,
            String image,
            List<String> images,
            List<SizeStockResponse> sizes) {
    }

    public record SpecificationsResponse(String fabric, Integer gsm, String fit, String care) {
    }

    public record ProductResponse(
            String id,
            String sku,
            String slug,
            String name,
            String category,
            BigDecimal price,
            BigDecimal compareAtPrice,
            String status,
            String badge,
            String color,
            String description,
            String image,
            List<String> images,
            List<VariantResponse> variants,
            SpecificationsResponse specifications,
            Instant createdAt,
            Instant updatedAt) {

        public static ProductResponse from(ProductDocument product) {
            List<VariantResponse> variants = product.getVariants().stream()
                    .map(variant -> new VariantResponse(
                            variant.getColor(),
                            variant.getImage(),
                            List.copyOf(variant.getImages()),
                            variant.getSizes().stream()
                                    .map(stock -> new SizeStockResponse(stock.getSize(), stock.getStock()))
                                    .toList()))
                    .toList();
            ProductDocument.Specifications specifications = product.getSpecifications();
            return new ProductResponse(
                    product.getId(), product.getSku(), product.getSlug(),
                    product.getName(), product.getCategory(), product.getPrice(),
                    product.getCompareAtPrice(), product.getStatus().name(),
                    product.getBadge(), product.getColor(), product.getDescription(),
                    product.getImage(), List.copyOf(product.getImages()), variants,
                    new SpecificationsResponse(
                            specifications.getFabric(), specifications.getGsm(),
                            specifications.getFit(), specifications.getCare()),
                    product.getCreatedAt(), product.getUpdatedAt());
        }
    }
}
