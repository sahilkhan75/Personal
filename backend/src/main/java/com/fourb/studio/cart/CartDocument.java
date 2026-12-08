package com.fourb.studio.cart;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

@Document("carts")
@CompoundIndex(name = "cart_owner_unique", def = "{'ownerType': 1, 'ownerId': 1}", unique = true)
public class CartDocument {

    @Id
    private String id = UUID.randomUUID().toString();
    private String ownerType;
    private String ownerId;
    private List<Line> items = new ArrayList<>();
    private Instant updatedAt = Instant.now();
    @Version
    private Long version;

    public String getId() { return id; }
    public String getOwnerType() { return ownerType; }
    public void setOwnerType(String ownerType) { this.ownerType = ownerType; }
    public String getOwnerId() { return ownerId; }
    public void setOwnerId(String ownerId) { this.ownerId = ownerId; }
    public List<Line> getItems() { return items; }
    public void setItems(List<Line> items) { this.items = items; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void touch() { updatedAt = Instant.now(); }

    public static class Line {
        private String id = UUID.randomUUID().toString();
        private String productId;
        private String productName;
        private String category;
        private String sku;
        private String selectedColor;
        private String size;
        private String image;
        private List<String> images = new ArrayList<>();
        @Field(targetType = FieldType.DECIMAL128)
        private BigDecimal price = BigDecimal.ZERO;
        private int quantity;

        public String getId() { return id; }
        public String getProductId() { return productId; }
        public void setProductId(String productId) { this.productId = productId; }
        public String getProductName() { return productName; }
        public void setProductName(String productName) { this.productName = productName; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getSku() { return sku; }
        public void setSku(String sku) { this.sku = sku; }
        public String getSelectedColor() { return selectedColor; }
        public void setSelectedColor(String selectedColor) { this.selectedColor = selectedColor; }
        public String getSize() { return size; }
        public void setSize(String size) { this.size = size; }
        public String getImage() { return image; }
        public void setImage(String image) { this.image = image; }
        public List<String> getImages() { return images; }
        public void setImages(List<String> images) { this.images = images; }
        public BigDecimal getPrice() { return price; }
        public void setPrice(BigDecimal price) { this.price = price; }
        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }
    }
}
