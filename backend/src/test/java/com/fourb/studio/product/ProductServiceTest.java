package com.fourb.studio.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fourb.studio.common.ApiException;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository products;

    private ProductService service;

    @BeforeEach
    void setUp() {
        service = new ProductService(products);
    }

    @Test
    void browseFiltersAndSortsPublicProducts() {
        when(products.findByStatusNot(ProductStatus.DRAFT)).thenReturn(List.of(
                product("tee", "T-Shirts", "1299"),
                product("hoodie", "Hoodies", "2499"),
                product("sweat", "Sweatshirts", "1999")));

        var result = service.browse(
                null, new BigDecimal("1000"), new BigDecimal("2000"), "price-low");

        assertThat(result).extracting("id").containsExactly("tee", "sweat");
        verify(products).findByStatusNot(ProductStatus.DRAFT);
    }

    @Test
    void browseRejectsReversedPriceRange() {
        assertThatThrownBy(() -> service.browse(
                null, new BigDecimal("2000"), new BigDecimal("1000"), "featured"))
                .isInstanceOf(ApiException.class)
                .hasMessage("Minimum price cannot exceed maximum price.");
    }

    private ProductDocument product(String id, String category, String price) {
        ProductDocument product = new ProductDocument();
        product.setId(id);
        product.setSku("SKU-" + id);
        product.setSlug(id);
        product.setName(id);
        product.setCategory(category);
        product.setPrice(new BigDecimal(price));
        product.setStatus(ProductStatus.ACTIVE);
        product.setCreatedAt(Instant.parse("2026-01-01T00:00:00Z"));
        return product;
    }
}
