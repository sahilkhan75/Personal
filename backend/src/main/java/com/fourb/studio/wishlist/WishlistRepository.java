package com.fourb.studio.wishlist;

import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface WishlistRepository extends MongoRepository<WishlistDocument, String> {

    Optional<WishlistDocument> findByOwnerTypeAndOwnerId(String ownerType, String ownerId);
}
