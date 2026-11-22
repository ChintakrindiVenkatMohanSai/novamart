
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { CartProvider } from "./context/CartContext.jsx";

// Main pages
import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import CategoryProducts from "./pages/CategoryProducts.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";

// Collection pages
import Shoes from "./pages/shoes.jsx";
import Shirts from "./pages/shirts.jsx";
import Pants from "./pages/pants.jsx";
import Electronics from "./pages/electronics.jsx";

// Shopping pages
import Cart from "./pages/Cart.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Checkout from "./pages/Checkout.jsx";
import Profile from "./pages/Profile.jsx";
import Orders from "./pages/Orders.jsx";

function App() {
  return (
    <CartProvider>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}
      >
        <Routes>
          {/* Main pages */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />

          {/* Product categories */}
          <Route
            path="/category/:category"
            element={<CategoryProducts />}
          />

          {/* Dedicated collections */}
          <Route path="/shoes" element={<Shoes />} />
          <Route path="/shirts" element={<Shirts />} />
          <Route path="/pants" element={<Pants />} />
          <Route path="/electronics" element={<Electronics />} />

          {/* Product details */}
          <Route
            path="/product/:id"
            element={<ProductDetails />}
          />

          {/* Shopping pages */}
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />

          {/* User account pages */}
         {/* User account pages */}
           <Route path="/login" element={<Login />} />
           <Route path="/register" element={<Register />} />
           <Route path="/account" element={<Profile />} />
           <Route path="/profile" element={<Profile />} />
           <Route path="/orders" element={<Orders />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
