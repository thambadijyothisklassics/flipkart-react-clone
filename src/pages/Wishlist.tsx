
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Heart,
  Trash2,
  ShoppingCart,
  Package,
} from "lucide-react";

interface WishlistItem {
  id: string | number;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  brand?: string;
  quantity: number;
}

function readItems(key: string): WishlistItem[] {
  try {
    const data = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default function Wishlist() {

  const [items, setItems] = useState<WishlistItem[]>(
    () => readItems("flipkart-wishlist")
  );

  const [message, setMessage] = useState("");

  function removeItem(id: string | number) {
    try {
      const updated = items.filter(
        (item) => String(item.id) !== String(id)
      );

      localStorage.setItem(
        "flipkart-wishlist",
        JSON.stringify(updated)
      );

      setItems(updated);
      setMessage("Product removed from wishlist.");

    } catch {
      setMessage("Unable to remove product.");
    }
  }

  function addToCart(product: WishlistItem) {
    try {
      const cart = readItems("flipkart-cart");

      const exists = cart.some(
        (item) =>
          String(item.id) === String(product.id)
      );

      const updated = exists
        ? cart.map((item) =>
            String(item.id) === String(product.id)
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                }
              : item
          )
        : [...cart, { ...product, quantity: 1 }];

      localStorage.setItem(
        "flipkart-cart",
        JSON.stringify(updated)
      );

      window.dispatchEvent(new Event("cart-updated"));

      setMessage(`${product.name} added to cart.`);

    } catch {
      setMessage("Unable to add product to cart.");
    }
  }

  return (
    <main className="fk-standard-page">

      <section className="fk-white-panel">

        <div className="fk-panel-heading">
          <h1>My Wishlist ({items.length})</h1>

          <Link to="/cart" className="fk-text-link">
            View Cart
          </Link>
        </div>

        {message && (
          <p className="fk-notice" role="status">
            {message}
          </p>
        )}

        {items.length === 0 ? (

          <div className="fk-empty-state">

            <Heart size={75} strokeWidth={1.3} />

            <h2>Your wishlist is empty!</h2>

            <p>
              Save your favourite products here.
            </p>

            <Link to="/products" className="fk-btn-blue">
              Explore Products
            </Link>

          </div>

        ) : (

          items.map((item) => (

            <article
              key={item.id}
              className="fk-saved-product"
            >

              <Link to={`/product/${item.id}`}>
                {item.image ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <Package size={70} />
                )}
              </Link>

              <div className="fk-saved-info">

                <Link to={`/product/${item.id}`}>
                  <h3>{item.name}</h3>
                </Link>

                {item.brand && (
                  <p className="fk-muted">
                    {item.brand}
                  </p>
                )}

                <div className="fk-saved-price">

                  <strong>
                    ₹{item.price.toLocaleString("en-IN")}
                  </strong>

                  {item.originalPrice &&
                    item.originalPrice > item.price && (
                      <del>
                        ₹{item.originalPrice.toLocaleString("en-IN")}
                      </del>
                    )}

                </div>

                <button
                  type="button"
                  className="fk-btn-blue"
                  onClick={() => addToCart(item)}
                >
                  <ShoppingCart size={17} />
                  ADD TO CART
                </button>

              </div>

              <button
                type="button"
                className="fk-remove-button"
                onClick={() => removeItem(item.id)}
                aria-label={`Remove ${item.name}`}
              >
                <Trash2 size={21} />
              </button>

            </article>

          ))

        )}

      </section>

    </main>
  );
}
