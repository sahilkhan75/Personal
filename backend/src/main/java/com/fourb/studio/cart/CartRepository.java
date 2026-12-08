package com.fourb.studio.cart;

import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CartRepository extends MongoRepository<CartDocument, String> {

    Optional<CartDocument> findByOwnerTypeAndOwnerId(String ownerType, String ownerId);

    void deleteByOwnerTypeAndOwnerId(String ownerType, String ownerId);
}
