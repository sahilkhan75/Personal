package com.fourb.studio.wishlist;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("wishlists")
@CompoundIndex(name = "wishlist_owner_unique", def = "{'ownerType': 1, 'ownerId': 1}", unique = true)
public class WishlistDocument {

    @Id
    private String id = UUID.randomUUID().toString();
    private String ownerType;
    private String ownerId;
    private List<String> productIds = new ArrayList<>();
    private Instant updatedAt = Instant.now();
    @Version
    private Long version;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOwnerType() { return ownerType; }
    public void setOwnerType(String ownerType) { this.ownerType = ownerType; }
    public String getOwnerId() { return ownerId; }
    public void setOwnerId(String ownerId) { this.ownerId = ownerId; }
    public List<String> getProductIds() { return productIds; }
    public void setProductIds(List<String> productIds) { this.productIds = productIds; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void touch() { updatedAt = Instant.now(); }
}
