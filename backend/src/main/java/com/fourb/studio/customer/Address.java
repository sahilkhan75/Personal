package com.fourb.studio.customer;

import java.util.UUID;

public record Address(
        String id,
        String fullName,
        String phone,
        String pincode,
        String addressLine,
        String landmark,
        String city,
        String state,
        String addressType) {

    public Address {
        id = id == null || id.isBlank() ? UUID.randomUUID().toString() : id;
        addressType = addressType == null || addressType.isBlank() ? "Home" : addressType;
    }
}
