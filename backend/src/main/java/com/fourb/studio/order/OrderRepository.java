package com.fourb.studio.order;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface OrderRepository extends MongoRepository<OrderDocument, String> {

    List<OrderDocument> findByCustomerIdOrderByCreatedAtDesc(String customerId);

    Optional<OrderDocument> findByIdAndCustomerId(String id, String customerId);

    Optional<OrderDocument> findByOrderNumberIgnoreCaseAndCustomerId(
            String orderNumber,
            String customerId);

    Optional<OrderDocument> findByOrderNumberIgnoreCase(String orderNumber);

    long countByStatus(OrderStatus status);
}
