
import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

const CartContext = createContext();

export function CartProvider({ children }) {

  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("novamart-cart") || "[]"
      );

      if (!Array.isArray(savedCart)) return [];

      return savedCart.map((item) => {
        const productId = item._id || item.id;

        return {
          ...item,
          id: productId ? String(productId) : "",
          _id: productId ? String(productId) : ""
        };
      }).filter((item) => item.id);

    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "novamart-cart",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  // Add product to cart
  const addToCart = (product, quantity = 1, size = null) => {

    const productId = product._id || product.id;

    if (!productId) {
      alert("Product ID is missing. Please refresh the products page.");
      return;
    }

    const normalizedProduct = {
      ...product,
      id: String(productId),
      _id: String(productId)
    };

    setCartItems((currentItems) => {

      const existingItem = currentItems.find(
        (item) =>
          String(item.id) === String(productId) &&
          item.size === size
      );

      if (existingItem) {
        return currentItems.map((item) =>
          String(item.id) === String(productId) &&
          item.size === size
            ? {
                ...item,
                quantity: item.quantity + quantity
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          ...normalizedProduct,
          quantity,
          size
        }
      ];
    });
  };

  // Remove product
  const removeFromCart = (id, size = null) => {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) =>
          !(
            String(item.id) === String(id) &&
            item.size === size
          )
      )
    );
  };

  // Update quantity
  const updateQuantity = (id, size, quantity) => {

    const safeQuantity = Math.max(
      1,
      Number(quantity) || 1
    );

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        String(item.id) === String(id) &&
        item.size === size
          ? {
              ...item,
              quantity: safeQuantity
            }
          : item
      )
    );
  };

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Cart count
  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  // Cart total
  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {

  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
