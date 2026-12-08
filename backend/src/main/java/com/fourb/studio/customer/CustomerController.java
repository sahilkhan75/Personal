package com.fourb.studio.customer;

import com.fourb.studio.customer.CustomerDtos.AddressRequest;
import com.fourb.studio.customer.CustomerDtos.ProfileResponse;
import com.fourb.studio.customer.CustomerDtos.ProfileUpdateRequest;
import com.fourb.studio.security.CustomerPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public ProfileResponse profile(@AuthenticationPrincipal CustomerPrincipal principal) {
        return customerService.profile(principal);
    }

    @PatchMapping
    public ProfileResponse updateProfile(
            @AuthenticationPrincipal CustomerPrincipal principal,
            @Valid @RequestBody ProfileUpdateRequest request) {
        return customerService.updateProfile(principal, request);
    }

    @GetMapping("/addresses")
    public List<Address> addresses(@AuthenticationPrincipal CustomerPrincipal principal) {
        return customerService.addresses(principal);
    }

    @PostMapping("/addresses")
    @ResponseStatus(HttpStatus.CREATED)
    public Address addAddress(
            @AuthenticationPrincipal CustomerPrincipal principal,
            @Valid @RequestBody AddressRequest request) {
        return customerService.addAddress(principal, request);
    }

    @PutMapping("/addresses/{addressId}")
    public Address updateAddress(
            @AuthenticationPrincipal CustomerPrincipal principal,
            @PathVariable String addressId,
            @Valid @RequestBody AddressRequest request) {
        return customerService.updateAddress(principal, addressId, request);
    }

    @DeleteMapping("/addresses/{addressId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAddress(
            @AuthenticationPrincipal CustomerPrincipal principal,
            @PathVariable String addressId) {
        customerService.deleteAddress(principal, addressId);
    }

    @PutMapping("/addresses/{addressId}/default")
    public Address setDefaultAddress(
            @AuthenticationPrincipal CustomerPrincipal principal,
            @PathVariable String addressId) {
        return customerService.setDefaultAddress(principal, addressId);
    }
}
