const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";
let csrfToken = null;
let csrfTokenRequest = null;
let guestSessionRequest = null;

export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

async function request(path, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const headers = new Headers(options.headers || {});
    const hasBody = options.body !== undefined;

    if (hasBody && typeof options.body !== "string") {
        headers.set("Content-Type", "application/json");
    }
    headers.set("Accept", "application/json");

    if (["POST", "PUT", "PATCH", "DELETE"].includes(method)
            && path !== "/auth/csrf") {
        if (!csrfToken) {
            csrfTokenRequest ??= request("/auth/csrf").then((csrf) => {
                csrfToken = csrf.token;
                return csrfToken;
            }).finally(() => {
                csrfTokenRequest = null;
            });
            await csrfTokenRequest;
        }
        headers.set("X-XSRF-TOKEN", csrfToken);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        method,
        headers,
        credentials: "include",
        body: hasBody && typeof options.body !== "string"
            ? JSON.stringify(options.body)
            : options.body,
    });

    if (response.status === 204) {
        return null;
    }

    const responseText = await response.text();
    const data = responseText ? JSON.parse(responseText) : null;

    if (!response.ok) {
        throw new ApiError(
            data?.message || `Request failed with status ${response.status}.`,
            response.status,
        );
    }

    return data;
}

const requestOrderList = async ({ search = "", status = "All" } = {}) => {
    const query = new URLSearchParams({ page: "0", size: "100" });

    if (search.trim()) query.set("search", search.trim());
    if (status !== "All") query.set("status", status);

    return request(`/admin/orders?${query.toString()}`);
};

export const api = {
    session: {
        initializeGuest: () => {
            guestSessionRequest ??= request("/cart");
            return guestSessionRequest;
        },
    },
    auth: {
        current: () => request("/auth/me"),
        login: (credentials) => request("/auth/login", {
            method: "POST",
            body: credentials,
        }),
        adminLogin: (credentials) => request("/admin/auth/login", {
            method: "POST",
            body: credentials,
        }),
        register: (details) => request("/auth/register", {
            method: "POST",
            body: details,
        }),
        logout: () => request("/auth/logout", { method: "POST" }),
    },
    products: {
        list: () => request("/products"),
        adminList: () => request("/admin/products"),
        create: (product) => request("/admin/products", {
            method: "POST",
            body: product,
        }),
        update: (id, product) => request(`/admin/products/${encodeURIComponent(id)}`, {
            method: "PUT",
            body: product,
        }),
        remove: (id) => request(`/admin/products/${encodeURIComponent(id)}`, {
            method: "DELETE",
        }),
    },
    cart: {
        get: () => request("/cart"),
        add: (item) => request("/cart/items", {
            method: "POST",
            body: item,
        }),
        update: (itemId, quantity) => request(`/cart/items/${encodeURIComponent(itemId)}`, {
            method: "PUT",
            body: { quantity },
        }),
        remove: (itemId) => request(`/cart/items/${encodeURIComponent(itemId)}`, {
            method: "DELETE",
        }),
    },
    wishlist: {
        get: () => request("/wishlist"),
        add: (productId) => request(`/wishlist/items/${encodeURIComponent(productId)}`, {
            method: "POST",
        }),
        remove: (productId) => request(`/wishlist/items/${encodeURIComponent(productId)}`, {
            method: "DELETE",
        }),
    },
    addresses: {
        list: () => request("/me/addresses"),
        create: (address) => request("/me/addresses", {
            method: "POST",
            body: address,
        }),
        update: (id, address) => request(`/me/addresses/${encodeURIComponent(id)}`, {
            method: "PUT",
            body: address,
        }),
        remove: (id) => request(`/me/addresses/${encodeURIComponent(id)}`, {
            method: "DELETE",
        }),
        setDefault: (id) => request(`/me/addresses/${encodeURIComponent(id)}/default`, {
            method: "PUT",
        }),
    },
    orders: {
        checkout: (details) => request("/orders", {
            method: "POST",
            body: details,
        }),
        customerList: () => request("/me/orders"),
        cancel: (id) => request(`/me/orders/${encodeURIComponent(id)}/cancel`, {
            method: "PATCH",
        }),
        adminList: requestOrderList,
        dashboard: () => request("/admin/dashboard"),
        updateStatus: (id, status) => request(
            `/admin/orders/${encodeURIComponent(id)}/status`,
            { method: "PATCH", body: { status } },
        ),
    },
};

export function toStorefrontOrder(order) {
    const address = order.deliveryAddress || {};

    return {
        ...order,
        orderId: order.orderNumber,
        customer: {
            ...address,
            name: order.customerName,
            fullName: order.customerName,
            email: order.customerEmail,
            address: address.addressLine,
        },
        items: (order.items || []).map((item) => ({
            ...item,
            id: item.productId,
            name: item.productName,
            selectedColor: item.color,
            images: item.image ? [item.image] : [],
            price: item.unitPrice,
        })),
    };
}
