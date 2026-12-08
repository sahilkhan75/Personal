package com.fourb.studio.customer;

import com.fourb.studio.security.CustomerPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomerDetailsService implements UserDetailsService {

    private final CustomerRepository customers;

    public CustomerDetailsService(CustomerRepository customers) {
        this.customers = customers;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return customers.findByEmail(username.trim().toLowerCase())
                .map(customer -> new CustomerPrincipal(
                        customer.getId(),
                        customer.getEmail(),
                        customer.getPasswordHash(),
                        customer.getRoles()))
                .orElseThrow(() -> new UsernameNotFoundException("Invalid email or password."));
    }
}
