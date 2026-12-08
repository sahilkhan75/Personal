import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Pages/Home.jsx";
import ProductDetails from "./Pages/ProductDetails.jsx";
import Bag from "./Pages/Bag.jsx";
import Wishlist from "./Pages/Wishlist.jsx";
import Shop from "./Pages/Shop.jsx";
import Checkout from "./Pages/Checkout.jsx";
import OrderSuccess from "./Pages/OrderSuccess.jsx";
import Login from "./Pages/Login.jsx";
import Signup from "./Pages/Signup.jsx";
import MyAccount from "./Pages/MyAccount.jsx";
import MyOrders from "./Pages/MyOrders.jsx";
import Addresses from "./Pages/Addresses.jsx";

import AdminDashboard from "./Pages/AdminDashboard.jsx";
import AdminProducts from "./Pages/AdminProducts.jsx";
import AdminOrders from "./Pages/AdminOrders.jsx";
import AdminLogin from "./Pages/AdminLogin.jsx";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ApiFeedback from "./components/ApiFeedback.jsx";

import { CartProvider } from "./context/CartContext.jsx";
import { WishlistProvider } from "./context/WishlistContext.jsx";
import { ProductProvider } from "./context/ProductContext.jsx";

import ProtectedAdminRoute from "./components/ProtectedAdminRoute.jsx";
import ProtectedCustomerRoute from "./components/ProtectedCustomerRoute.jsx";

function App() {
  return (
    <ProductProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
            <Navbar />
            <ApiFeedback />

            <Routes>
              {/* Customer Pages */}
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/bag" element={<Bag />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-success" element={<OrderSuccess />} />

              {/* Customer Authentication */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              {/* Protected Customer Pages */}
              <Route element={<ProtectedCustomerRoute />}>
                <Route path="/account" element={<MyAccount />} />
                <Route path="/orders" element={<MyOrders />} />
                <Route path="/addresses" element={<Addresses />} />
              </Route>

              {/* Admin Login - Public */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected Admin Pages */}
              <Route element={<ProtectedAdminRoute />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/products" element={<AdminProducts />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
              </Route>
            </Routes>

            <Footer />
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </ProductProvider>
  );
}

export default App;