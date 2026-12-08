package com.fourb.studio.order;

import com.fourb.studio.order.OrderDtos.DashboardResponse;
import com.fourb.studio.order.OrderDtos.OrderResponse;
import com.fourb.studio.order.OrderDtos.StatusUpdateRequest;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import org.bson.Document;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminOrderController {

    private final OrderService orderService;
    private final OrderRepository orders;
    private final MongoTemplate mongoTemplate;

    public AdminOrderController(
            OrderService orderService,
            OrderRepository orders,
            MongoTemplate mongoTemplate) {
        this.orderService = orderService;
        this.orders = orders;
        this.mongoTemplate = mongoTemplate;
    }

    @GetMapping("/orders")
    public Page<OrderResponse> orders(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw com.fourb.studio.common.ApiException.badRequest(
                    "Page must be non-negative and size must be between 1 and 100.");
        }
        OrderStatus parsedStatus = parseStatus(status);
        return orderService.adminOrders(search, parsedStatus,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @PatchMapping("/orders/{idOrNumber}/status")
    public OrderResponse updateStatus(
            @PathVariable String idOrNumber,
            @Valid @RequestBody StatusUpdateRequest request) {
        return orderService.updateStatus(idOrNumber, parseStatus(request.status()));
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard() {
        Aggregation aggregation = Aggregation.newAggregation(
                Aggregation.group().sum("total").as("sales"));
        AggregationResults<Document> result = mongoTemplate.aggregate(
                aggregation, "orders", Document.class);
        Document summary = result.getUniqueMappedResult();
        BigDecimal totalSales = summary == null || summary.get("sales") == null
                ? BigDecimal.ZERO
                : new BigDecimal(summary.get("sales").toString());
        return new DashboardResponse(
                orders.count(),
                orders.countByStatus(OrderStatus.PROCESSING),
                orders.countByStatus(OrderStatus.SHIPPED),
                orders.countByStatus(OrderStatus.DELIVERED),
                orders.countByStatus(OrderStatus.CANCELLED),
                totalSales);
    }

    private OrderStatus parseStatus(String status) {
        if (status == null || status.isBlank() || status.equalsIgnoreCase("all")) {
            return null;
        }
        try {
            return OrderStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw com.fourb.studio.common.ApiException.badRequest("Unsupported order status.");
        }
    }
}
