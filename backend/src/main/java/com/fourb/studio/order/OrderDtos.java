package com.fourb.studio.order;

import com.fourb.studio.customer.Address;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {
    }

    public record CheckoutAddress(
            @NotBlank @Size(max = 100) String fullName,
            @NotBlank @Pattern(regexp = "^[6-9][0-9]{9}$") String phone,
            @NotBlank @Pattern(regexp = "^[0-9]{6}$") String pincode,
            @NotBlank @Size(max = 200) String addressLine,
            @Size(max = 100) String landmark,
            @NotBlank @Size(max = 80) String city,
            @NotBlank @Size(max = 80) String state,
            @Pattern(regexp = "^$|^(Home|Work|Other)$") String addressType) {

        public Address toAddress(String id) {
            return new Address(id, fullName.trim(), phone.trim(), pincode.trim(),
                    addressLine.trim(), landmark == null ? "" : landmark.trim(),
                    city.trim(), state.trim(),
                    addressType == null || addressType.isBlank() ? "Home" : addressType);
        }
    }

    public record CheckoutRequest(
            @Size(max = 80) String addressId,
            @Valid CheckoutAddress deliveryAddress,
            @Email @Size(max = 254) String email) {
    }

    public record OrderLineResponse(
            String productId,
            String sku,
            String productName,
            String color,
            String size,
            String image,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal) {

        static OrderLineResponse from(OrderDocument.Line line) {
            return new OrderLineResponse(line.getProductId(), line.getSku(),
                    line.getProductName(), line.getColor(), line.getSize(),
                    line.getImage(), line.getUnitPrice(), line.getQuantity(),
                    line.getLineTotal());
        }
    }

    public record OrderResponse(
            String id,
            String orderNumber,
            String customerName,
            String customerEmail,
            Address deliveryAddress,
            List<OrderLineResponse> items,
            BigDecimal subtotal,
            BigDecimal shipping,
            BigDecimal total,
            String status,
            Instant createdAt) {

        public static OrderResponse from(OrderDocument order) {
            return new OrderResponse(order.getId(), order.getOrderNumber(),
                    order.getCustomerName(), order.getCustomerEmail(),
                    order.getDeliveryAddress(),
                    order.getItems().stream().map(OrderLineResponse::from).toList(),
                    order.getSubtotal(), order.getShipping(), order.getTotal(),
                    displayStatus(order.getStatus()), order.getCreatedAt());
        }

        private static String displayStatus(OrderStatus status) {
            return switch (status) {
                case PROCESSING -> "Processing";
                case SHIPPED -> "Shipped";
                case DELIVERED -> "Delivered";
                case CANCELLED -> "Cancelled";
            };
        }
    }

    public record StatusUpdateRequest(@NotBlank String status) {
    }

    public record DashboardResponse(
            long totalOrders,
            long processingOrders,
            long shippedOrders,
            long deliveredOrders,
            long cancelledOrders,
            BigDecimal totalSales) {
    }
}
