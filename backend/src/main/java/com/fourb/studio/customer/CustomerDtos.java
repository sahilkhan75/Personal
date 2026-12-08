package com.fourb.studio.customer;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class CustomerDtos {

    private CustomerDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 100) String name,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Pattern(regexp = "^[6-9][0-9]{9}$") String phone,
            @NotBlank @Size(min = 12, max = 72) String password) {
    }

    public record LoginRequest(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(max = 72) String password) {
    }

    public record ProfileUpdateRequest(
            @Size(min = 2, max = 100) String name,
            @Pattern(regexp = "^$|^[6-9][0-9]{9}$") String phone) {
    }

    public record AddressRequest(
            @NotBlank @Size(max = 100) String fullName,
            @NotBlank @Pattern(regexp = "^[6-9][0-9]{9}$") String phone,
            @NotBlank @Pattern(regexp = "^[0-9]{6}$") String pincode,
            @NotBlank @Size(max = 200) String addressLine,
            @Size(max = 100) String landmark,
            @NotBlank @Size(max = 80) String city,
            @NotBlank @Size(max = 80) String state,
            @NotBlank @Pattern(regexp = "^(Home|Work|Other)$") String addressType) {

        public Address toAddress(String id) {
            return new Address(id, fullName.trim(), phone.trim(), pincode.trim(),
                    addressLine.trim(), landmark == null ? "" : landmark.trim(),
                    city.trim(), state.trim(), addressType);
        }
    }

    public record ProfileResponse(
            String id,
            String name,
            String email,
            String phone,
            List<String> roles,
            String defaultAddressId,
            Instant createdAt) {

        public static ProfileResponse from(CustomerDocument customer) {
            return new ProfileResponse(customer.getId(), customer.getFullName(),
                    customer.getEmail(), customer.getPhone(), customer.getRoles(),
                    customer.getDefaultAddressId(),
                    customer.getCreatedAt());
        }
    }
}
