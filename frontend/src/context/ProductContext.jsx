
import { createContext, useContext, useEffect, useState } from "react";
import { products as initialProducts } from "../data/products.js";

const ProductContext = createContext(null);
const STORAGE_KEY = "4b-demo-products";

export function ProductProvider({ children }) {
    const [products, setProducts] = useState(() => {
        try {
            const savedProducts = localStorage.getItem(STORAGE_KEY);

            return savedProducts
                ? JSON.parse(savedProducts)
                : initialProducts;
        } catch {
            return initialProducts;
        }
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    }, [products]);

    function addProduct(product) {
        const newProduct = {
            ...product,
            id: String(Date.now()),
            images: product.images?.length
                ? product.images
                : [product.image],
        };

        setProducts((current) => [...current, newProduct]);
    }

    function updateProduct(id, updatedData) {
        setProducts((current) =>
            current.map((product) =>
                String(product.id) === String(id)
                    ? {
                        ...product,
                        ...updatedData,
                        images: updatedData.images?.length
                            ? updatedData.images
                            : [updatedData.image || product.image],
                    }
                    : product
            )
        );
    }

    function deleteProduct(id) {
        setProducts((current) =>
            current.filter(
                (product) => String(product.id) !== String(id)
            )
        );
    }

    return (
        <ProductContext.Provider
            value={{
                products,
                addProduct,
                updateProduct,
                deleteProduct,
            }}
        >
            {children}
        </ProductContext.Provider>
    );
}

export function useProducts() {
    const context = useContext(ProductContext);

    if (!context) {
        throw new Error("useProducts must be used inside ProductProvider");
    }

    return context;
}
