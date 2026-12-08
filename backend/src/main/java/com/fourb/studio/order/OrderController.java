package com.fourb.studio.order;

import com.fourb.studio.order.OrderDtos.CheckoutRequest;
import com.fourb.studio.order.OrderDtos.OrderResponse;
import com.fourb.studio.security.CustomerPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse checkout(
            @AuthenticationPrincipal CustomerPrincipal principal,
            HttpServletRequest request,
            @Valid @RequestBody CheckoutRequest input) {
        return orderService.checkout(principal, request, input);
    }

    @GetMapping("/me/orders")
    public List<OrderResponse> customerOrders(
            @AuthenticationPrincipal CustomerPrincipal principal) {
        return orderService.customerOrders(principal);
    }

    @PatchMapping("/me/orders/{idOrNumber}/cancel")
    public OrderResponse cancelCustomerOrder(
            @AuthenticationPrincipal CustomerPrincipal principal,
            @PathVariable String idOrNumber) {
        return orderService.cancelCustomerOrder(principal, idOrNumber);
    }

    @GetMapping("/me/orders/{idOrNumber}")
    public OrderResponse customerOrder(
            @AuthenticationPrincipal CustomerPrincipal principal,
            @PathVariable String idOrNumber) {
        return orderService.customerOrder(principal, idOrNumber);
    }
}
