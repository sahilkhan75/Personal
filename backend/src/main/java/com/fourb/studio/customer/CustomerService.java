package com.fourb.studio.customer;

import com.fourb.studio.common.ApiException;
import com.fourb.studio.customer.CustomerDtos.AddressRequest;
import com.fourb.studio.customer.CustomerDtos.ProfileUpdateRequest;
import com.fourb.studio.security.CustomerPrincipal;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class CustomerService {

    private static final int MAX_ADDRESSES = 20;

    private final CustomerRepository customers;

    public CustomerService(CustomerRepository customers) {
        this.customers = customers;
    }

    public CustomerDocument requireCustomer(CustomerPrincipal principal) {
        return customers.findById(principal.id())
                .orElseThrow(() -> ApiException.notFound("Customer account was not found."));
    }

    public CustomerDtos.ProfileResponse profile(CustomerPrincipal principal) {
        return CustomerDtos.ProfileResponse.from(requireCustomer(principal));
    }

    public CustomerDtos.ProfileResponse updateProfile(
            CustomerPrincipal principal,
            ProfileUpdateRequest request) {
        CustomerDocument customer = requireCustomer(principal);
        if (request.name() != null) {
            customer.setFullName(request.name().trim());
        }
        if (request.phone() != null) {
            customer.setPhone(request.phone().trim());
        }
        customer.touch();
        return CustomerDtos.ProfileResponse.from(customers.save(customer));
    }

    public List<Address> addresses(CustomerPrincipal principal) {
        return List.copyOf(requireCustomer(principal).getAddresses());
    }

    public Address addAddress(CustomerPrincipal principal, AddressRequest request) {
        CustomerDocument customer = requireCustomer(principal);
        if (customer.getAddresses().size() >= MAX_ADDRESSES) {
            throw ApiException.conflict("An account can save up to " + MAX_ADDRESSES + " addresses.");
        }
        Address address = request.toAddress(null);
        customer.getAddresses().add(address);
        if (customer.getDefaultAddressId() == null) {
            customer.setDefaultAddressId(address.id());
        }
        customer.touch();
        customers.save(customer);
        return address;
    }

    public Address updateAddress(
            CustomerPrincipal principal,
            String addressId,
            AddressRequest request) {
        CustomerDocument customer = requireCustomer(principal);
        int index = addressIndex(customer, addressId);
        Address address = request.toAddress(addressId);
        customer.getAddresses().set(index, address);
        customer.touch();
        customers.save(customer);
        return address;
    }

    public void deleteAddress(CustomerPrincipal principal, String addressId) {
        CustomerDocument customer = requireCustomer(principal);
        int index = addressIndex(customer, addressId);
        customer.getAddresses().remove(index);
        if (addressId.equals(customer.getDefaultAddressId())) {
            customer.setDefaultAddressId(customer.getAddresses().isEmpty()
                    ? null : customer.getAddresses().getFirst().id());
        }
        customer.touch();
        customers.save(customer);
    }

    public Address setDefaultAddress(CustomerPrincipal principal, String addressId) {
        CustomerDocument customer = requireCustomer(principal);
        Address address = customer.getAddresses().stream()
                .filter(saved -> saved.id().equals(addressId))
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("Address was not found."));
        customer.setDefaultAddressId(addressId);
        customer.touch();
        customers.save(customer);
        return address;
    }

    private int addressIndex(CustomerDocument customer, String addressId) {
        for (int index = 0; index < customer.getAddresses().size(); index++) {
            if (customer.getAddresses().get(index).id().equals(addressId)) {
                return index;
            }
        }
        throw ApiException.notFound("Address was not found.");
    }
}
