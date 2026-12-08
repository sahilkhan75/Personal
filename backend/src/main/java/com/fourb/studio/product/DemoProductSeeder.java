package com.fourb.studio.product;

import com.fourb.studio.product.ProductDocument.SizeStock;
import com.fourb.studio.product.ProductDocument.Specifications;
import com.fourb.studio.product.ProductDocument.Variant;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("local")
public class DemoProductSeeder {

    private static final List<String> SIZES = List.of("S", "M", "L", "XL", "XXL");

    @Bean
    ApplicationRunner seedDemoProducts(ProductRepository products) {
        return args -> {
            if (products.count() > 0) {
                return;
            }
            products.saveAll(List.of(
                    product("4B-TEE-001", "the-essential-tee", "THE ESSENTIAL TEE",
                            "T-Shirts", "1299", "NEW ARRIVAL", "Washed Black",
                            "An everyday essential with a relaxed silhouette. Designed for effortless styling and a clean streetwear look.",
                            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85",
                            "Oversized"),
                    product("4B-HOOD-001", "after-hours-hoodie", "AFTER HOURS HOODIE",
                            "Hoodies", "2499", "NEW ARRIVAL", "Charcoal",
                            "A relaxed hoodie concept built around comfort, understated details and after-hours streetwear.",
                            "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85",
                            "Relaxed"),
                    product("4B-SWT-001", "the-daily-sweat", "THE DAILY SWEAT",
                            "Sweatshirts", "1999", "COMING SOON", "Stone",
                            "A versatile sweatshirt concept with a minimal look for everyday layering.",
                            "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85",
                            "Relaxed"),
                    product("4B-TEE-002", "identity-oversized-tee", "IDENTITY OVERSIZED TEE",
                            "T-Shirts", "1499", "NEW ARRIVAL", "Off White",
                            "A clean oversized tee concept made for simple, expressive everyday outfits.",
                            "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85",
                            "Oversized")));
        };
    }

    private ProductDocument product(
            String sku,
            String slug,
            String name,
            String category,
            String price,
            String badge,
            String color,
            String description,
            String image,
            String fit) {
        ProductDocument product = new ProductDocument();
        product.setSku(sku);
        product.setSlug(slug);
        product.setName(name);
        product.setCategory(category);
        product.setPrice(new BigDecimal(price));
        product.setStatus(ProductStatus.ACTIVE);
        product.setBadge(badge);
        product.setColor(color);
        product.setDescription(description);
        product.setImage(image);
        product.setImages(List.of(image));

        Variant variant = new Variant();
        variant.setColor(color);
        variant.setImage(image);
        variant.setImages(List.of(image));
        variant.setSizes(SIZES.stream().map(size -> new SizeStock(size, 10)).toList());
        product.setVariants(new ArrayList<>(List.of(variant)));

        Specifications specifications = new Specifications();
        specifications.setFit(fit);
        product.setSpecifications(specifications);
        product.setCreatedAt(Instant.now());
        product.setUpdatedAt(Instant.now());
        return product;
    }
}
