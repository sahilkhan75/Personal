package com.fourb.studio.order;

import com.fourb.studio.cart.CartDocument;
import com.fourb.studio.cart.CartDocument.Line;
import com.fourb.studio.cart.CartRepository;
import com.fourb.studio.cart.CartService;
import com.fourb.studio.common.ApiException;
import com.fourb.studio.customer.Address;
import com.fourb.studio.customer.CustomerDocument;
import com.fourb.studio.customer.CustomerRepository;
import com.fourb.studio.order.OrderDtos.CheckoutAddress;
import com.fourb.studio.order.OrderDtos.CheckoutRequest;
import com.fourb.studio.order.OrderDtos.OrderResponse;
import com.fourb.studio.product.ProductDocument;
import com.fourb.studio.product.ProductDocument.SizeStock;
import com.fourb.studio.product.ProductDocument.Variant;
import com.fourb.studio.product.ProductRepository;
import com.fourb.studio.product.ProductStatus;
import com.fourb.studio.security.CustomerPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import java.util.regex.Pattern;

@Service
public class OrderService {

    private static final DateTimeFormatter ORDER_DATE =
            DateTimeFormatter.ofPattern("yyyyMMdd").withZone(ZoneOffset.UTC);

    private final CartService cartService;
    private final CartRepository carts;
    private final ProductRepository products;
    private final CustomerRepository customers;
    private final OrderRepository orders;
    private final MongoTemplate mongoTemplate;

    public OrderService(
            CartService cartService,
            CartRepository carts,
            ProductRepository products,
            CustomerRepository customers,
            OrderRepository orders,
            MongoTemplate mongoTemplate) {
        this.cartService = cartService;
        this.carts = carts;
        this.products = products;
        this.customers = customers;
        this.orders = orders;
        this.mongoTemplate = mongoTemplate;
    }

    @Transactional
    public OrderResponse checkout(
            CustomerPrincipal principal,
            HttpServletRequest request,
            CheckoutRequest input) {
        CartDocument cart = cartService.checkoutCart(principal, request);
        CustomerDocument customer = principal == null ? null : customers.findById(principal.id())
                .orElseThrow(() -> ApiException.notFound("Customer account was not found."));
        Address address = resolveAddress(customer, input);
        String email = customer == null
                ? normalizeEmail(input.email())
                : (input.email() == null || input.email().isBlank()
                        ? customer.getEmail() : normalizeEmail(input.email()));

        Map<String, ProductDocument> productUpdates = new HashMap<>();
        OrderDocument order = new OrderDocument();
        order.setCustomerId(customer == null ? null : customer.getId());
        order.setCustomerName(address.fullName());
        order.setCustomerEmail(email);
        order.setDeliveryAddress(address);

        BigDecimal subtotal = BigDecimal.ZERO;
        for (Line cartLine : cart.getItems()) {
            ProductDocument product = productUpdates.computeIfAbsent(
                    cartLine.getProductId(),
                    id -> products.findById(id)
                            .orElseThrow(() -> ApiException.conflict(
                                    "A product in your bag is no longer available.")));

            if (product.getStatus() != ProductStatus.ACTIVE
                    || "COMING SOON".equalsIgnoreCase(product.getBadge())) {
                throw ApiException.conflict(product.getName() + " is not available for purchase.");
            }

            Variant variant = product.getVariants().stream()
                    .filter(item -> item.getColor().equalsIgnoreCase(cartLine.getSelectedColor()))
                    .findFirst()
                    .orElseThrow(() -> ApiException.conflict(
                            "A selected product colour is no longer available."));
            SizeStock sizeStock = variant.getSizes().stream()
                    .filter(item -> item.getSize().equalsIgnoreCase(cartLine.getSize()))
                    .findFirst()
                    .orElseThrow(() -> ApiException.conflict(
                            "A selected product size is no longer available."));

            if (sizeStock.getStock() == null) {
                throw ApiException.conflict(
                        "Inventory is not configured for " + product.getName() + ".");
            }
            if (sizeStock.getStock() < cartLine.getQuantity()) {
                throw ApiException.conflict(
                        "Stock changed for " + product.getName() + ". Update your bag and try again.");
            }
            sizeStock.setStock(sizeStock.getStock() - cartLine.getQuantity());

            OrderDocument.Line orderLine = new OrderDocument.Line();
            orderLine.setProductId(product.getId());
            orderLine.setSku(product.getSku());
            orderLine.setProductName(product.getName());
            orderLine.setColor(variant.getColor());
            orderLine.setSize(sizeStock.getSize());
            orderLine.setImage(variant.getImage());
            orderLine.setUnitPrice(product.getPrice());
            orderLine.setQuantity(cartLine.getQuantity());
            orderLine.setLineTotal(product.getPrice()
                    .multiply(BigDecimal.valueOf(cartLine.getQuantity())));
            order.getItems().add(orderLine);
            subtotal = subtotal.add(orderLine.getLineTotal());
        }

        try {
            products.saveAll(productUpdates.values());
        } catch (OptimisticLockingFailureException exception) {
            throw ApiException.conflict(
                    "Inventory changed while placing your order. Please try again.");
        }

        BigDecimal shipping = BigDecimal.ZERO;
        order.setOrderNumber("4B-" + ORDER_DATE.format(Instant.now()) + "-"
                + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        order.setSubtotal(subtotal);
        order.setShipping(shipping);
        order.setTotal(subtotal.add(shipping));
        order.setStatus(OrderStatus.PROCESSING);
        order.setCreatedAt(Instant.now());
        order.touch();
        OrderDocument savedOrder = orders.save(order);
        carts.delete(cart);
        return OrderResponse.from(savedOrder);
    }

    public List<OrderResponse> customerOrders(CustomerPrincipal principal) {
        return orders.findByCustomerIdOrderByCreatedAtDesc(principal.id())
                .stream().map(OrderResponse::from).toList();
    }

    public OrderResponse customerOrder(CustomerPrincipal principal, String idOrNumber) {
        OrderDocument order = orders.findByIdAndCustomerId(idOrNumber, principal.id())
                .or(() -> orders.findByOrderNumberIgnoreCaseAndCustomerId(idOrNumber, principal.id()))
                .orElseThrow(() -> ApiException.notFound("Order was not found."));
        return OrderResponse.from(order);
    }

    @Transactional
    public OrderResponse cancelCustomerOrder(CustomerPrincipal principal, String idOrNumber) {
        OrderDocument order = orders.findByIdAndCustomerId(idOrNumber, principal.id())
                .or(() -> orders.findByOrderNumberIgnoreCaseAndCustomerId(
                        idOrNumber, principal.id()))
                .orElseThrow(() -> ApiException.notFound("Order was not found."));
        if (order.getStatus() != OrderStatus.PROCESSING) {
            throw ApiException.conflict("Only processing orders can be cancelled.");
        }
        restoreInventory(order);
        order.setStatus(OrderStatus.CANCELLED);
        order.touch();
        return OrderResponse.from(orders.save(order));
    }

    public org.springframework.data.domain.Page<OrderResponse> adminOrders(
            String search,
            OrderStatus status,
            org.springframework.data.domain.Pageable pageable) {
        Query query = new Query();
        List<Criteria> filters = new java.util.ArrayList<>();
        if (status != null) {
            filters.add(Criteria.where("status").is(status));
        }
        if (search != null && !search.isBlank()) {
            String safeSearch = Pattern.quote(search.trim());
            filters.add(new Criteria().orOperator(
                    Criteria.where("orderNumber").regex(safeSearch, "i"),
                    Criteria.where("customerName").regex(safeSearch, "i"),
                    Criteria.where("customerEmail").regex(safeSearch, "i"),
                    Criteria.where("deliveryAddress.phone").regex(safeSearch, "i")));
        }
        if (!filters.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(filters));
        }
        long total = mongoTemplate.count(query, OrderDocument.class);
        query.with(pageable);
        List<OrderResponse> content = mongoTemplate.find(query, OrderDocument.class)
                .stream().map(OrderResponse::from).toList();
        return new org.springframework.data.domain.PageImpl<>(content, pageable, total);
    }

    @Transactional
    public OrderResponse updateStatus(String id, OrderStatus requestedStatus) {
        OrderDocument order = orders.findById(id)
                .or(() -> orders.findByOrderNumberIgnoreCase(id))
                .orElseThrow(() -> ApiException.notFound("Order was not found."));

        boolean validTransition = switch (order.getStatus()) {
            case PROCESSING -> requestedStatus == OrderStatus.SHIPPED
                    || requestedStatus == OrderStatus.CANCELLED;
            case SHIPPED -> requestedStatus == OrderStatus.DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
        if (!validTransition) {
            throw ApiException.conflict("This order status transition is not allowed.");
        }
        if (requestedStatus == OrderStatus.CANCELLED) {
            restoreInventory(order);
        }
        order.setStatus(requestedStatus);
        order.touch();
        return OrderResponse.from(orders.save(order));
    }

    private void restoreInventory(OrderDocument order) {
        Map<String, ProductDocument> updates = new HashMap<>();
        Set<String> missingProducts = new HashSet<>();
        for (OrderDocument.Line line : order.getItems()) {
            String productId = line.getProductId();
            if (!updates.containsKey(productId) && !missingProducts.contains(productId)) {
                products.findById(productId).ifPresentOrElse(
                        product -> updates.put(productId, product),
                        () -> missingProducts.add(productId));
            }
            ProductDocument product = updates.get(productId);
            if (product == null) {
                continue;
            }
            product.getVariants().stream()
                    .filter(variant -> variant.getColor().equalsIgnoreCase(line.getColor()))
                    .findFirst()
                    .flatMap(variant -> variant.getSizes().stream()
                            .filter(size -> size.getSize().equalsIgnoreCase(line.getSize()))
                            .findFirst())
                    .ifPresent(size -> {
                        if (size.getStock() != null) {
                            try {
                                size.setStock(Math.addExact(size.getStock(), line.getQuantity()));
                            } catch (ArithmeticException exception) {
                                throw ApiException.conflict(
                                        "Inventory could not be restored; contact an administrator.");
                            }
                        }
                    });
        }
        if (!updates.isEmpty()) {
            products.saveAll(updates.values());
        }
    }

    private Address resolveAddress(CustomerDocument customer, CheckoutRequest input) {
        if (customer != null && input.addressId() != null && !input.addressId().isBlank()) {
            return customer.getAddresses().stream()
                    .filter(address -> address.id().equals(input.addressId()))
                    .findFirst()
                    .orElseThrow(() -> ApiException.badRequest(
                            "The selected delivery address does not belong to this account."));
        }
        CheckoutAddress requestedAddress = input.deliveryAddress();
        if (requestedAddress == null) {
            throw ApiException.badRequest("Provide a saved address or a new delivery address.");
        }
        Address address = requestedAddress.toAddress(null);
        if (customer != null) {
            if (customer.getAddresses().size() >= 20) {
                throw ApiException.conflict("Your address book is full; select a saved address.");
            }
            customer.getAddresses().add(address);
            if (customer.getDefaultAddressId() == null) {
                customer.setDefaultAddressId(address.id());
            }
            customer.touch();
            customers.save(customer);
        }
        return address;
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            throw ApiException.badRequest("A valid email is required for guest checkout.");
        }
        return email.trim().toLowerCase(Locale.ROOT);
    }

}
