package com.fourb.studio.order;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fourb.studio.cart.CartDocument;
import com.fourb.studio.cart.CartDocument.Line;
import com.fourb.studio.cart.CartRepository;
import com.fourb.studio.cart.CartService;
import com.fourb.studio.common.ApiException;
import com.fourb.studio.customer.CustomerRepository;
import com.fourb.studio.order.OrderDtos.CheckoutAddress;
import com.fourb.studio.order.OrderDtos.CheckoutRequest;
import com.fourb.studio.product.ProductDocument;
import com.fourb.studio.product.ProductDocument.SizeStock;
import com.fourb.studio.product.ProductDocument.Variant;
import com.fourb.studio.product.ProductRepository;
import com.fourb.studio.product.ProductStatus;
import com.fourb.studio.security.CustomerPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.mongodb.core.MongoTemplate;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock private CartService cartService;
    @Mock private CartRepository carts;
    @Mock private ProductRepository products;
    @Mock private CustomerRepository customers;
    @Mock private OrderRepository orders;
    @Mock private MongoTemplate mongoTemplate;
    @Mock private HttpServletRequest request;

    private OrderService service;
    private CartDocument cart;
    private ProductDocument product;

    @BeforeEach
    void setUp() {
        service = new OrderService(cartService, carts, products, customers, orders, mongoTemplate);
        cart = new CartDocument();
        cart.setOwnerType("GUEST");
        cart.setOwnerId("guest-session");
        Line line = new Line();
        line.setProductId("product-1");
        line.setProductName("Essential Tee");
        line.setSelectedColor("Black");
        line.setSize("M");
        line.setQuantity(2);
        cart.setItems(new ArrayList<>(List.of(line)));

        product = new ProductDocument();
        product.setId("product-1");
        product.setSku("TEE-1");
        product.setName("Essential Tee");
        product.setPrice(new BigDecimal("1299"));
        product.setStatus(ProductStatus.ACTIVE);
        product.setBadge("NEW ARRIVAL");
        Variant variant = new Variant();
        variant.setColor("Black");
        variant.setImage("https://example.com/tee.jpg");
        variant.setImages(List.of("https://example.com/tee.jpg"));
        variant.setSizes(new ArrayList<>(List.of(new SizeStock("M", 5))));
        product.setVariants(new ArrayList<>(List.of(variant)));
    }

    @Test
    void checkoutRejectsStockChangesWithoutCreatingAnOrder() {
        product.getVariants().getFirst().getSizes().getFirst().setStock(1);
        when(cartService.checkoutCart(null, request)).thenReturn(cart);
        when(products.findById("product-1")).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> service.checkout(null, request, checkoutRequest()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Stock changed");

        verify(orders, never()).save(any(OrderDocument.class));
        verify(carts, never()).delete(cart);
    }

    @Test
    void checkoutUsesCurrentPriceAndDecrementsStockAtomically() {
        when(cartService.checkoutCart(null, request)).thenReturn(cart);
        when(products.findById("product-1")).thenReturn(Optional.of(product));
        when(orders.save(any(OrderDocument.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = service.checkout(null, request, checkoutRequest());

        assertThat(response.total()).isEqualByComparingTo("2598");
        assertThat(response.status()).isEqualTo("Processing");
        assertThat(product.getVariants().getFirst().getSizes().getFirst().getStock()).isEqualTo(3);
        verify(products).saveAll(anyCollection());
        verify(carts).delete(cart);
    }

    @Test
    void cancellingProcessingOrderRestoresInventory() {
        product.getVariants().getFirst().getSizes().getFirst().setStock(3);
        OrderDocument order = new OrderDocument();
        order.setOrderNumber("4B-ORDER");
        order.setStatus(OrderStatus.PROCESSING);
        OrderDocument.Line orderLine = new OrderDocument.Line();
        orderLine.setProductId("product-1");
        orderLine.setColor("Black");
        orderLine.setSize("M");
        orderLine.setQuantity(2);
        order.setItems(List.of(orderLine));
        when(orders.findById("order-id")).thenReturn(Optional.of(order));
        when(products.findById("product-1")).thenReturn(Optional.of(product));
        when(orders.save(order)).thenReturn(order);

        var response = service.updateStatus("order-id", OrderStatus.CANCELLED);

        assertThat(response.status()).isEqualTo("Cancelled");
        assertThat(product.getVariants().getFirst().getSizes().getFirst().getStock()).isEqualTo(5);
        verify(products).saveAll(anyCollection());
    }

    @Test
    void customerCanCancelTheirProcessingOrderAndRestoreInventory() {
        product.getVariants().getFirst().getSizes().getFirst().setStock(3);
        OrderDocument order = new OrderDocument();
        order.setOrderNumber("4B-ORDER");
        order.setCustomerId("customer-1");
        order.setStatus(OrderStatus.PROCESSING);
        OrderDocument.Line orderLine = new OrderDocument.Line();
        orderLine.setProductId("product-1");
        orderLine.setColor("Black");
        orderLine.setSize("M");
        orderLine.setQuantity(2);
        order.setItems(List.of(orderLine));
        when(orders.findByIdAndCustomerId("order-id", "customer-1"))
                .thenReturn(Optional.of(order));
        when(products.findById("product-1")).thenReturn(Optional.of(product));
        when(orders.save(order)).thenReturn(order);

        var principal = new CustomerPrincipal(
                "customer-1", "customer@example.com", "hash", List.of("ROLE_CUSTOMER"));
        var response = service.cancelCustomerOrder(principal, "order-id");

        assertThat(response.status()).isEqualTo("Cancelled");
        assertThat(product.getVariants().getFirst().getSizes().getFirst().getStock()).isEqualTo(5);
        verify(products).saveAll(anyCollection());
    }

    @Test
    void customerCannotCancelAnotherCustomersOrder() {
        when(orders.findByIdAndCustomerId("order-id", "customer-1"))
                .thenReturn(Optional.empty());
        when(orders.findByOrderNumberIgnoreCaseAndCustomerId("order-id", "customer-1"))
                .thenReturn(Optional.empty());

        var principal = new CustomerPrincipal(
                "customer-1", "customer@example.com", "hash", List.of("ROLE_CUSTOMER"));

        assertThatThrownBy(() -> service.cancelCustomerOrder(principal, "order-id"))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Order was not found");
        verify(products, never()).saveAll(anyCollection());
    }

    private CheckoutRequest checkoutRequest() {
        return new CheckoutRequest(
                null,
                new CheckoutAddress(
                        "A Customer", "9876543210", "560001",
                        "1 Example Street", "", "Bengaluru", "Karnataka", "Home"),
                "customer@example.com");
    }
}
