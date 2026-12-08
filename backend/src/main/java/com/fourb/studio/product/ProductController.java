package com.fourb.studio.product;

import com.fourb.studio.product.ProductDtos.ProductResponse;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponse> browse(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "featured") String sort) {
        return productService.browse(category, minPrice, maxPrice, sort);
    }

    @GetMapping("/{idOrSlug}")
    public ProductResponse get(@PathVariable String idOrSlug) {
        return productService.getPublicProduct(idOrSlug);
    }
}
