package com.fourb.studio.product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

@Document("products")
@CompoundIndex(name = "catalog_filter_idx", def = "{'status': 1, 'category': 1, 'price': 1}")
public class ProductDocument {

    @Id
    private String id = UUID.randomUUID().toString();

    @Indexed(unique = true)
    private String sku;

    @Indexed(unique = true)
    private String slug;

    private String name;
    private String category;
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal price;
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal compareAtPrice;
    private ProductStatus status = ProductStatus.ACTIVE;
    private String badge = "";
    private String color = "Default";
    private String description = "";
    private String image = "";
    private List<String> images = new ArrayList<>();
    private List<Variant> variants = new ArrayList<>();
    private Specifications specifications = new Specifications();
    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();
    @Version
    private Long version;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public BigDecimal getCompareAtPrice() { return compareAtPrice; }
    public void setCompareAtPrice(BigDecimal compareAtPrice) { this.compareAtPrice = compareAtPrice; }
    public ProductStatus getStatus() { return status; }
    public void setStatus(ProductStatus status) { this.status = status; }
    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public List<String> getImages() { return images; }
    public void setImages(List<String> images) { this.images = images; }
    public List<Variant> getVariants() { return variants; }
    public void setVariants(List<Variant> variants) { this.variants = variants; }
    public Specifications getSpecifications() { return specifications; }
    public void setSpecifications(Specifications specifications) { this.specifications = specifications; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public static class Variant {
        private String color;
        private String image;
        private List<String> images = new ArrayList<>();
        private List<SizeStock> sizes = new ArrayList<>();

        public String getColor() { return color; }
        public void setColor(String color) { this.color = color; }
        public String getImage() { return image; }
        public void setImage(String image) { this.image = image; }
        public List<String> getImages() { return images; }
        public void setImages(List<String> images) { this.images = images; }
        public List<SizeStock> getSizes() { return sizes; }
        public void setSizes(List<SizeStock> sizes) { this.sizes = sizes; }
    }

    public static class SizeStock {
        private String size;
        private Integer stock;

        public SizeStock() { }

        public SizeStock(String size, Integer stock) {
            this.size = size;
            this.stock = stock;
        }

        public String getSize() { return size; }
        public void setSize(String size) { this.size = size; }
        public Integer getStock() { return stock; }
        public void setStock(Integer stock) { this.stock = stock; }
    }

    public static class Specifications {
        private String fabric = "";
        private Integer gsm;
        private String fit = "";
        private String care = "";

        public String getFabric() { return fabric; }
        public void setFabric(String fabric) { this.fabric = fabric; }
        public Integer getGsm() { return gsm; }
        public void setGsm(Integer gsm) { this.gsm = gsm; }
        public String getFit() { return fit; }
        public void setFit(String fit) { this.fit = fit; }
        public String getCare() { return care; }
        public void setCare(String care) { this.care = care; }
    }
}
