package com.fourb.studio.product;

import com.fourb.studio.common.ApiException;
import com.fourb.studio.product.ProductDocument.SizeStock;
import com.fourb.studio.product.ProductDocument.Specifications;
import com.fourb.studio.product.ProductDocument.Variant;
import com.fourb.studio.product.ProductDtos.ProductRequest;
import com.fourb.studio.product.ProductDtos.ProductResponse;
import com.fourb.studio.product.ProductDtos.SizeStockRequest;
import com.fourb.studio.product.ProductDtos.VariantRequest;
import java.math.BigDecimal;
import java.net.URI;
import java.net.URISyntaxException;
import java.text.Normalizer;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class ProductService {

    private static final List<String> SIZES = List.of("S", "M", "L", "XL", "XXL");
    private final ProductRepository products;

    public ProductService(ProductRepository products) {
        this.products = products;
    }

    public List<ProductResponse> browse(
            String category,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String sort) {
        if (minPrice != null && minPrice.signum() < 0
                || maxPrice != null && maxPrice.signum() < 0) {
            throw ApiException.badRequest("Price filters cannot be negative.");
        }
        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw ApiException.badRequest("Minimum price cannot exceed maximum price.");
        }

        List<ProductDocument> result = category == null || category.isBlank()
                ? products.findByStatusNot(ProductStatus.DRAFT)
                : products.findByStatusNotAndCategoryIgnoreCase(ProductStatus.DRAFT, category.trim());

        Comparator<ProductDocument> comparator = switch (sort == null ? "featured" : sort) {
            case "price-low" -> Comparator.comparing(ProductDocument::getPrice);
            case "price-high" -> Comparator.comparing(ProductDocument::getPrice).reversed();
            case "name" -> Comparator.comparing(ProductDocument::getName, String.CASE_INSENSITIVE_ORDER);
            case "featured" -> Comparator.comparing(ProductDocument::getCreatedAt).reversed();
            default -> throw ApiException.badRequest("Unsupported sort option.");
        };

        return result.stream()
                .filter(product -> minPrice == null || product.getPrice().compareTo(minPrice) >= 0)
                .filter(product -> maxPrice == null || product.getPrice().compareTo(maxPrice) <= 0)
                .sorted(comparator)
                .map(ProductResponse::from)
                .toList();
    }

    public ProductResponse getPublicProduct(String idOrSlug) {
        ProductDocument product = products.findById(idOrSlug)
                .or(() -> products.findBySlugAndStatusNot(idOrSlug, ProductStatus.DRAFT))
                .filter(item -> item.getStatus() != ProductStatus.DRAFT)
                .orElseThrow(() -> ApiException.notFound("Product was not found."));
        return ProductResponse.from(product);
    }

    public List<ProductResponse> allForAdmin() {
        return products.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream().map(ProductResponse::from).toList();
    }

    public ProductResponse create(ProductRequest request) {
        ProductDocument product = new ProductDocument();
        apply(product, request);
        product.setId(UUID.randomUUID().toString());
        product.setSku("4B-" + UUID.randomUUID().toString()
                .replace("-", "").substring(0, 10).toUpperCase(Locale.ROOT));
        product.setSlug(uniqueSlug(request.name(), null));
        product.setCreatedAt(Instant.now());
        product.setUpdatedAt(Instant.now());
        return ProductResponse.from(products.save(product));
    }

    public ProductResponse update(String id, ProductRequest request) {
        ProductDocument product = products.findById(id)
                .orElseThrow(() -> ApiException.notFound("Product was not found."));
        apply(product, request);
        product.setSlug(uniqueSlug(request.name(), product.getId()));
        product.setUpdatedAt(Instant.now());
        return ProductResponse.from(products.save(product));
    }

    public void delete(String id) {
        ProductDocument product = products.findById(id)
                .orElseThrow(() -> ApiException.notFound("Product was not found."));
        products.delete(product);
    }

    public ProductDocument requireProduct(String id) {
        return products.findById(id)
                .orElseThrow(() -> ApiException.notFound("Product was not found."));
    }

    private void apply(ProductDocument product, ProductRequest request) {
        if (request.compareAtPrice() != null
                && request.compareAtPrice().compareTo(request.price()) <= 0) {
            throw ApiException.badRequest("Compare-at price must be greater than the product price.");
        }
        product.setName(request.name().trim());
        product.setCategory(request.category().trim());
        product.setPrice(request.price());
        product.setCompareAtPrice(request.compareAtPrice());
        product.setBadge(request.badge() == null ? "" : request.badge().trim());
        product.setStatus(resolveStatus(request.status(), product.getBadge()));
        product.setDescription(request.description() == null ? "" : request.description().trim());
        product.setColor(request.color().trim());

        List<String> images = request.images() == null || request.images().isEmpty()
                ? List.of(request.image().trim())
                : request.images().stream().map(String::trim).distinct().toList();
        if (!images.contains(request.image().trim())) {
            images = new ArrayList<>(images);
            images.addFirst(request.image().trim());
        }
        product.setImage(request.image().trim());
        product.setImages(images);
        images.forEach(this::validateImageUrl);

        List<Variant> variants = request.variants() == null || request.variants().isEmpty()
                ? List.of(defaultVariant(request, images))
                : request.variants().stream().map(this::mapVariant).toList();
        Set<String> colors = new HashSet<>();
        for (Variant variant : variants) {
            if (!colors.add(variant.getColor().toLowerCase(Locale.ROOT))) {
                throw ApiException.badRequest("Product variants must use distinct colour names.");
            }
        }
        product.setVariants(variants);
        product.setColor(variants.getFirst().getColor());
        product.setImage(variants.getFirst().getImage());
        product.setImages(variants.getFirst().getImages());

        Specifications specifications = new Specifications();
        if (request.specifications() != null) {
            specifications.setFabric(nullToEmpty(request.specifications().fabric()));
            specifications.setGsm(request.specifications().gsm());
            specifications.setFit(nullToEmpty(request.specifications().fit()));
            specifications.setCare(nullToEmpty(request.specifications().care()));
        }
        product.setSpecifications(specifications);
    }

    private Variant defaultVariant(ProductRequest request, List<String> images) {
        Variant variant = new Variant();
        variant.setColor(request.color().trim());
        variant.setImage(request.image().trim());
        variant.setImages(images);
        variant.setSizes(SIZES.stream().map(size -> new SizeStock(size, null)).toList());
        return variant;
    }

    private Variant mapVariant(VariantRequest request) {
        Variant variant = new Variant();
        variant.setColor(request.color().trim());
        List<String> images = request.images() == null ? List.of()
                : request.images().stream().map(String::trim).distinct().toList();
        String image = request.image() == null || request.image().isBlank()
                ? images.stream().findFirst().orElse("")
                : request.image().trim();
        if (!image.isBlank() && !images.contains(image)) {
            List<String> combinedImages = new ArrayList<>();
            combinedImages.add(image);
            combinedImages.addAll(images);
            images = List.copyOf(combinedImages);
        }
        variant.setImage(image);
        variant.setImages(images);
        images.forEach(this::validateImageUrl);

        List<SizeStockRequest> requestedSizes = request.sizes() == null ? List.of() : request.sizes();
        List<SizeStock> sizes = SIZES.stream().map(size -> requestedSizes.stream()
                .filter(item -> item.size().equals(size))
                .findFirst()
                .map(item -> new SizeStock(size, item.stock()))
                .orElseGet(() -> new SizeStock(size, null))).toList();
        if (requestedSizes.stream().map(SizeStockRequest::size).distinct().count()
                != requestedSizes.size()) {
            throw ApiException.badRequest("A variant cannot contain duplicate sizes.");
        }
        variant.setSizes(sizes);
        return variant;
    }

    private ProductStatus resolveStatus(String status, String badge) {
        if (status == null || status.isBlank()) {
            return "COMING SOON".equalsIgnoreCase(badge)
                    ? ProductStatus.COMING_SOON : ProductStatus.ACTIVE;
        }
        try {
            return ProductStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw ApiException.badRequest("Unsupported product status.");
        }
    }

    private String uniqueSlug(String name, String currentId) {
        String base = Normalizer.normalize(name, Normalizer.Form.NFKD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
        String slug = base.isBlank() ? UUID.randomUUID().toString() : base;
        boolean usedByAnotherProduct = currentId == null
                ? products.existsBySlug(slug)
                : products.existsBySlugAndIdNot(slug, currentId);
        return usedByAnotherProduct ? slug + "-" + UUID.randomUUID().toString().substring(0, 8) : slug;
    }

    private String nullToEmpty(String value) {
        return value == null ? "" : value.trim();
    }

    private void validateImageUrl(String value) {
        try {
            URI uri = new URI(value);
            if (!uri.isAbsolute()
                    || uri.getHost() == null
                    || !("http".equalsIgnoreCase(uri.getScheme())
                            || "https".equalsIgnoreCase(uri.getScheme()))) {
                throw ApiException.badRequest("Product images must use an absolute HTTP or HTTPS URL.");
            }
        } catch (URISyntaxException exception) {
            throw ApiException.badRequest("Product image URL is invalid.");
        }
    }
}
