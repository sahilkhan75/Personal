package com.fourb.studio.product;

import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ProductRepository extends MongoRepository<ProductDocument, String> {

    List<ProductDocument> findByStatus(ProductStatus status);

    List<ProductDocument> findByStatusAndCategoryIgnoreCase(
            ProductStatus status,
            String category);

    List<ProductDocument> findByStatusNot(ProductStatus status);

    List<ProductDocument> findByStatusNotAndCategoryIgnoreCase(
            ProductStatus status,
            String category);

    Optional<ProductDocument> findBySlugAndStatus(String slug, ProductStatus status);

    Optional<ProductDocument> findBySlugAndStatusNot(String slug, ProductStatus status);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, String id);
}
