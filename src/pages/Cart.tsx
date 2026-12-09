
import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  ShoppingBag,
  MapPin,
  ShieldCheck,
  Package,
  X,
  Truck,
  Bookmark,
  Trash2,
  Zap,
} from "lucide-react";

import { products } from "../data/products";
import { getCurrentUser } from "./Login";

/* ==========================================
   CART INTERFACE
========================================== */

interface CartItem {
  id: string | number;
  name: string;
  image: string;
  price: number;
  originalPrice: number;
  brand?: string;
  quantity: number;
  size?: string;
  color?: string;
}

const CART_KEY = "flipkart-cart";
const SAVED_KEY = "flipkart-saved-for-later";

/* ==========================================
   STORAGE HELPERS
========================================== */

function readItems(key: string): CartItem[] {
  try {
    const data = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

    if (!Array.isArray(data)) return [];

    return data.filter(
      (item) =>
        item &&
        item.id != null &&
        typeof item.price === "number" &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

function readPincode() {
  try {
    return localStorage.getItem(
      "deliveryLocation"
    ) || "";
  } catch {
    return "";
  }
}

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

function getOriginalPrice(item: CartItem) {
  return Math.max(
    item.price,
    Number(item.originalPrice) || item.price
  );
}

function getDiscount(item: CartItem) {
  const original = getOriginalPrice(item);

  return original > 0
    ? Math.round(
        ((original - item.price) / original) * 100
      )
    : 0;
}

function getStock(item: CartItem) {
  const product = products.find(
    (p) => String(p.id) === String(item.id)
  );

  const data = product as unknown as
    Record<string, unknown> | undefined;

  return typeof data?.stock === "number" &&
    Number.isFinite(data.stock)
    ? Math.max(0, Math.floor(data.stock))
    : 10;
}

function sameVariant(a: CartItem, b: CartItem) {
  return (
    String(a.id) === String(b.id) &&
    (a.size || "") === (b.size || "") &&
    (a.color || "") === (b.color || "")
  );
}

function getProductRating(item: CartItem) {
  const product = products.find(
    (p) => String(p.id) === String(item.id)
  );

  return product?.rating;
}

/* ==========================================
   PRODUCT IMAGE
========================================== */

function CartImage({ item }: { item: CartItem }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [item.image]);

  return (
    <Link
      to={`/product/${item.id}`}
      className="fk-cart-product-image"
    >
      {item.image && !failed ? (
        <img
          src={item.image}
          alt={item.name}
          onError={() => setFailed(true)}
        />
      ) : (
        <Package size={45} strokeWidth={1.3} />
      )}
    </Link>
  );
}

/* ==========================================
   MAIN CART COMPONENT
========================================== */

export default function Cart() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState<CartItem[]>(
    () => readItems(CART_KEY)
  );

  const [savedItems, setSavedItems] = useState<CartItem[]>(
    () => readItems(SAVED_KEY)
  );

  const [currentUser, setCurrentUser] =
    useState(getCurrentUser);

  const [pincode, setPincode] =
    useState(readPincode);

  const [newPincode, setNewPincode] =
    useState("");

  const [locationOpen, setLocationOpen] =
    useState(false);

  const [locationError, setLocationError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [removeItem, setRemoveItem] =
    useState<CartItem | null>(null);

  /* ========================================
     SYNCHRONIZE CART AND NAVBAR
  ======================================== */

  useEffect(() => {
    function syncCart() {
      setCartItems(readItems(CART_KEY));
      setSavedItems(readItems(SAVED_KEY));
      setPincode(readPincode());
      setCurrentUser(getCurrentUser());
    }

    window.addEventListener("cart-updated", syncCart);
    window.addEventListener("auth-updated", syncCart);
    window.addEventListener("storage", syncCart);
    window.addEventListener("focus", syncCart);

    return () => {
      window.removeEventListener("cart-updated", syncCart);
      window.removeEventListener("auth-updated", syncCart);
      window.removeEventListener("storage", syncCart);
      window.removeEventListener("focus", syncCart);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!message) return;

    const timer = window.setTimeout(
      () => setMessage(""),
      3000
    );

    return () => window.clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLocationOpen(false);
        setRemoveItem(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  /* ========================================
     UPDATE CART
  ======================================== */

  function updateCart(items: CartItem[]) {
    try {
      localStorage.setItem(
        CART_KEY,
        JSON.stringify(items)
      );

      setCartItems(items);

      window.dispatchEvent(
        new Event("cart-updated")
      );

      return true;
    } catch {
      setMessage("Unable to update your cart.");
      return false;
    }
  }

  /* ========================================
     UPDATE CART AND SAVED ITEMS
  ======================================== */

  function updateBoth(
    nextCart: CartItem[],
    nextSaved: CartItem[]
  ) {
    const previousCart = readItems(CART_KEY);
    const previousSaved = readItems(SAVED_KEY);

    try {
      localStorage.setItem(
        SAVED_KEY,
        JSON.stringify(nextSaved)
      );

      localStorage.setItem(
        CART_KEY,
        JSON.stringify(nextCart)
      );

      setCartItems(nextCart);
      setSavedItems(nextSaved);

      window.dispatchEvent(
        new Event("cart-updated")
      );

      return true;
    } catch {
      try {
        localStorage.setItem(
          CART_KEY,
          JSON.stringify(previousCart)
        );

        localStorage.setItem(
          SAVED_KEY,
          JSON.stringify(previousSaved)
        );
      } catch {
        // Storage may be unavailable.
      }

      setMessage("Unable to update saved products.");
      return false;
    }
  }

  /* ========================================
     CHANGE QUANTITY
  ======================================== */

  function changeQuantity(
    item: CartItem,
    quantity: number
  ) {
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > getStock(item)
    ) {
      setMessage("Invalid product quantity.");
      return;
    }

    const updated = readItems(CART_KEY).map(
      (product) =>
        sameVariant(product, item)
          ? { ...product, quantity }
          : product
    );

    updateCart(updated);
  }

  /* ========================================
     REMOVE PRODUCT
  ======================================== */

  function confirmRemove() {
    if (!removeItem) return;

    const updated = readItems(CART_KEY).filter(
      (item) => !sameVariant(item, removeItem)
    );

    if (updateCart(updated)) {
      setRemoveItem(null);
      setMessage("Product removed from cart.");
    }
  }

  /* ========================================
     SAVE FOR LATER
  ======================================== */

  function saveForLater(item: CartItem) {
    const currentCart = readItems(CART_KEY);
    const currentSaved = readItems(SAVED_KEY);

    const current = currentCart.find(
      (p) => sameVariant(p, item)
    );

    if (!current) return;

    const existing = currentSaved.find(
      (p) => sameVariant(p, current)
    );

    const updatedSaved = existing
      ? currentSaved.map((p) =>
          sameVariant(p, current)
            ? {
                ...p,
                quantity: p.quantity + current.quantity,
              }
            : p
        )
      : [...currentSaved, current];

    const updatedCart = currentCart.filter(
      (p) => !sameVariant(p, current)
    );

    if (updateBoth(updatedCart, updatedSaved)) {
      setMessage("Product saved for later.");
    }
  }

  /* ========================================
     MOVE SAVED PRODUCT TO CART
  ======================================== */

  function moveToCart(item: CartItem) {
    const currentCart = readItems(CART_KEY);
    const currentSaved = readItems(SAVED_KEY);

    const saved = currentSaved.find(
      (p) => sameVariant(p, item)
    );

    if (!saved) return;

    const existing = currentCart.find(
      (p) => String(p.id) === String(saved.id)
    );

    if (existing && !sameVariant(existing, saved)) {
      setMessage(
        "Remove the other variant before adding this product."
      );
      return;
    }

    const quantity =
      (existing?.quantity || 0) + saved.quantity;

    if (quantity > getStock(saved)) {
      setMessage(
        "Requested quantity exceeds available stock."
      );
      return;
    }

    const updatedCart = existing
      ? currentCart.map((p) =>
          sameVariant(p, saved)
            ? { ...p, quantity }
            : p
        )
      : [...currentCart, saved];

    const updatedSaved = currentSaved.filter(
      (p) => !sameVariant(p, saved)
    );

    if (updateBoth(updatedCart, updatedSaved)) {
      setMessage("Product moved to cart.");
    }
  }

  function removeSaved(item: CartItem) {
    const updated = readItems(SAVED_KEY).filter(
      (p) => !sameVariant(p, item)
    );

    if (updateBoth(readItems(CART_KEY), updated)) {
      setMessage("Saved product removed.");
    }
  }

  /* ========================================
     DELIVERY LOCATION
  ======================================== */

  function saveLocation() {
    if (!/^[1-9]\d{5}$/.test(newPincode)) {
      setLocationError(
        "Please enter a valid 6-digit PIN code."
      );
      return;
    }

    try {
      localStorage.setItem(
        "deliveryLocation",
        newPincode
      );

      setPincode(newPincode);
      setLocationOpen(false);
      setLocationError("");

      setMessage("Delivery PIN code updated.");
    } catch {
      setLocationError(
        "Unable to save delivery location."
      );
    }
  }

  /* ========================================
     PRICE CALCULATIONS
  ======================================== */

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const originalTotal = cartItems.reduce(
    (total, item) =>
      total + getOriginalPrice(item) * item.quantity,
    0
  );

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  const totalDiscount = originalTotal - totalPrice;

  const hasStockIssue = cartItems.some(
    (item) => item.quantity > getStock(item)
  );

  /* ========================================
     RECOMMENDED PRODUCTS
  ======================================== */

  const recommendedProducts = products
    .filter(
      (product) =>
        !cartItems.some(
          (item) =>
            String(item.id) === String(product.id)
        )
    )
    .slice(0, 10);

  /* ========================================
     PLACE ORDER
  ======================================== */

  function placeOrder() {
    if (cartItems.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    if (hasStockIssue) {
      setMessage(
        "Please update unavailable product quantities."
      );
      return;
    }

    navigate("/checkout");
  }

  /* ========================================
     CART PAGE DESIGN
  ======================================== */

  return (
    <main className="fk-cart-page fk-cart-v2">

      <div className="fk-cart-container">

        <div
          className={`fk-cart-layout ${
            cartItems.length === 0
              ? "fk-cart-empty-layout"
              : ""
          }`}
        >

          {/* LEFT SIDE */}

          <div className="fk-cart-left">

            {/* LOGIN AND LOCATION */}

            {cartItems.length > 0 && (

              <section className="fk-cart-location">

                {currentUser ? (

                  <span className="fk-cart-login-link">
                    Deliver to: {currentUser.name}
                  </span>

                ) : (

                  <Link
                    to="/login?redirect=%2Fcart"
                    className="fk-cart-login-link"
                  >
                    Login to Proceed
                  </Link>

                )}

                <button
                  type="button"
                  className="fk-cart-location-button"
                  onClick={() => {
                    setNewPincode(pincode);
                    setLocationError("");
                    setLocationOpen(true);
                  }}
                >
                  {pincode
                    ? `PIN: ${pincode}`
                    : "No location added"}
                </button>

              </section>

            )}

            {/* CART PRODUCTS */}

            {cartItems.length > 0 ? (

              <section className="fk-cart-items">

                {cartItems.map((item) => (

                  <article
                    className="fk-cart-item"
                    key={`${item.id}-${item.size || ""}-${item.color || ""}`}
                  >

                    <div className="fk-cart-item-main">

                      {/* IMAGE AND QUANTITY */}

                      <div className="fk-cart-image-column">

                        <CartImage item={item} />

                        <div className="fk-cart-select-quantity">

                          <span>Qty:</span>

                          <select
                            aria-label={`Quantity for ${item.name}`}
                            value={item.quantity}
                            onChange={(event) =>
                              changeQuantity(
                                item,
                                Number(event.target.value)
                              )
                            }
                          >
                            {Array.from(
                              {
                                length: Math.max(
                                  item.quantity,
                                  Math.min(getStock(item), 10)
                                ),
                              },
                              (_, index) => index + 1
                            ).map((quantity) => (

                              <option
                                key={quantity}
                                value={quantity}
                                disabled={
                                  quantity > getStock(item)
                                }
                              >
                                {quantity}
                              </option>

                            ))}
                          </select>

                        </div>

                      </div>

                      {/* PRODUCT INFORMATION */}

                      <div className="fk-cart-item-info">

                        <Link
                          to={`/product/${item.id}`}
                          className="fk-cart-product-name"
                        >
                          {item.name}
                        </Link>

                        {item.brand && (
                          <p className="fk-cart-brand">
                            {item.brand}
                          </p>
                        )}

                        <div className="fk-cart-variants">

                          {item.size && (
                            <span>Size: {item.size}</span>
                          )}

                          {item.color && (
                            <span>Color: {item.color}</span>
                          )}

                        </div>

                        {/* DYNAMIC RATING */}

                        {typeof getProductRating(item) ===
                          "number" && (

                          <div className="fk-cart-rating">

                            <span>
                              ★ {getProductRating(item)}
                            </span>

                          </div>

                        )}

                        {/* PRICE AND DISCOUNT */}

                        <div className="fk-cart-item-price">

                          {getDiscount(item) > 0 && (

                            <>
                              <span className="fk-cart-discount">
                                ↓{getDiscount(item)}%
                              </span>

                              <del>
                                {formatPrice(
                                  getOriginalPrice(item)
                                )}
                              </del>
                            </>

                          )}

                          <strong>
                            {formatPrice(item.price)}
                          </strong>

                        </div>

                        {item.quantity > 1 && (

                          <p className="fk-cart-item-total">
                            Item total:{" "}
                            {formatPrice(
                              item.price * item.quantity
                            )}
                          </p>

                        )}

                        {item.quantity > getStock(item) && (

                          <p className="fk-cart-error">
                            {getStock(item) === 0
                              ? "Currently out of stock"
                              : `Only ${getStock(item)} available`}
                          </p>

                        )}

                      </div>

                    </div>

                    {/* DELIVERY */}

                    <div className="fk-cart-delivery">

                      <Truck size={15} />

                      <span>
                        Delivery details at checkout
                      </span>

                    </div>

                    {/* PRODUCT ACTIONS */}

                    <div className="fk-cart-item-actions">

                      <button
                        type="button"
                        className="fk-cart-text-button"
                        onClick={() => saveForLater(item)}
                      >
                        <Bookmark size={14} />
                        Save for later
                      </button>

                      <button
                        type="button"
                        className="fk-cart-text-button"
                        onClick={() => setRemoveItem(item)}
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>

                      <Link
                        to={`/product/${item.id}`}
                        className="fk-cart-text-button"
                      >
                        <Zap size={14} />
                        Buy this now
                      </Link>

                    </div>

                  </article>

                ))}

              </section>

            ) : (

              /* EMPTY CART */

              <section className="fk-cart-empty">

                <ShoppingBag
                  size={85}
                  strokeWidth={1.2}
                />

                <h2>Your cart is empty!</h2>

                <p>
                  Add items to your cart and start shopping.
                </p>

                <Link to="/products">
                  Shop Now
                </Link>

              </section>

            )}

            {/* RECOMMENDED PRODUCTS */}

            {cartItems.length > 0 &&
              recommendedProducts.length > 0 && (

              <section className="fk-cart-recommendations">

                <h2>Items you may have missed</h2>

                <div
  className="fk-cart-recommendation-track"
  onWheel={(event) => {
    const slider = event.currentTarget;

    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      slider.scrollLeft += event.deltaY;
    }
  }}
>

                  {recommendedProducts.map((product) => {

                    const discount =
                      product.originalPrice > product.price
                        ? Math.round(
                            (
                              (product.originalPrice -
                                product.price) /
                              product.originalPrice
                            ) * 100
                          )
                        : 0;

                    return (

                      <article
                        className="fk-cart-recommendation-card"
                        key={product.id}
                      >

                        <Link
                          to={`/product/${product.id}`}
                          className="fk-cart-recommendation-image"
                        >

                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                          />

                        </Link>

                        <Link
                          to={`/product/${product.id}`}
                          className="fk-cart-recommendation-name"
                          title={product.name}
                        >
                          {product.name}
                        </Link>

                        <div className="fk-cart-recommendation-price">

                          <strong>
                            {formatPrice(product.price)}
                          </strong>

                          {discount > 0 && (
                            <del>
                              {formatPrice(
                                product.originalPrice
                              )}
                            </del>
                          )}

                        </div>

                        {discount > 0 && (
                          <span className="fk-cart-recommendation-discount">
                            {discount}% off
                          </span>
                        )}

                        <Link
                          to={`/product/${product.id}`}
                          className="fk-cart-recommendation-button"
                        >
                          View Product
                        </Link>

                      </article>

                    );
                  })}

                </div>

              </section>

            )}

            {/* SAVED FOR LATER */}

            {savedItems.length > 0 && (

              <section className="fk-cart-saved">

                <div className="fk-cart-saved-heading">

                  <Bookmark size={20} />

                  <h2>
                    Saved For Later ({savedItems.length})
                  </h2>

                </div>

                {savedItems.map((item) => (

                  <article
                    className="fk-cart-item"
                    key={`saved-${item.id}-${item.size || ""}-${item.color || ""}`}
                  >

                    <div className="fk-cart-item-main">

                      <div className="fk-cart-image-column">
                        <CartImage item={item} />
                      </div>

                      <div className="fk-cart-item-info">

                        <Link
                          to={`/product/${item.id}`}
                          className="fk-cart-product-name"
                        >
                          {item.name}
                        </Link>

                        <div className="fk-cart-variants">

                          {item.size && (
                            <span>Size: {item.size}</span>
                          )}

                          {item.color && (
                            <span>Color: {item.color}</span>
                          )}

                          <span>
                            Quantity: {item.quantity}
                          </span>

                        </div>

                        <div className="fk-cart-item-price">

                          {getDiscount(item) > 0 && (
                            <del>
                              {formatPrice(
                                getOriginalPrice(item)
                              )}
                            </del>
                          )}

                          <strong>
                            {formatPrice(item.price)}
                          </strong>

                          {getDiscount(item) > 0 && (
                            <span>
                              {getDiscount(item)}% off
                            </span>
                          )}

                        </div>

                      </div>

                    </div>

                    <div className="fk-cart-saved-actions">

                      <button
                        type="button"
                        onClick={() => moveToCart(item)}
                      >
                        Move to Cart
                      </button>

                      <button
                        type="button"
                        onClick={() => removeSaved(item)}
                      >
                        Remove
                      </button>

                    </div>

                  </article>

                ))}

              </section>

            )}

          </div>

          {/* RIGHT SIDE PRICE DETAILS */}

          {cartItems.length > 0 && (

            <aside className="fk-cart-right">

              <section className="fk-cart-summary">

                <h2>Price Details</h2>

                <div className="fk-cart-summary-content">

                  <div className="fk-cart-summary-row">

                    <span>
                      Price ({totalQuantity}{" "}
                      {totalQuantity === 1
                        ? "item"
                        : "items"})
                    </span>

                    <strong>
                      {formatPrice(originalTotal)}
                    </strong>

                  </div>

                  <div className="fk-cart-summary-row">

                    <span>Discount</span>

                    <strong className="fk-cart-green">
                      −{formatPrice(totalDiscount)}
                    </strong>

                  </div>

                  <div className="fk-cart-summary-row">

                    <span>Delivery Charges</span>

                    <strong className="fk-cart-pending">
                      At checkout
                    </strong>

                  </div>

                  <div className="fk-cart-summary-total">

                    <span>Total Amount</span>

                    <strong>
                      {formatPrice(totalPrice)}
                    </strong>

                  </div>

                  {totalDiscount > 0 && (

                    <p className="fk-cart-savings">

                      You'll save{" "}

                      <strong>
                        {formatPrice(totalDiscount)}
                      </strong>

                      {" "}on this order!

                    </p>

                  )}

                </div>

              </section>

              {/* SECURITY MESSAGE */}

              <div className="fk-cart-security">

                <ShieldCheck
                  size={30}
                  strokeWidth={1.6}
                />

                <p>
                  Review your order details before
                  proceeding to payment.
                </p>

              </div>

              {/* PLACE ORDER */}

              <div className="fk-cart-right-order">

                <div className="fk-cart-order-price">

                  {originalTotal > totalPrice && (
                    <del>
                      {formatPrice(originalTotal)}
                    </del>
                  )}

                  <strong>
                    {formatPrice(totalPrice)}
                  </strong>

                </div>

                <button
                  type="button"
                  onClick={placeOrder}
                  disabled={hasStockIssue}
                >
                  Place Order
                </button>

              </div>

            </aside>

          )}

        </div>

      </div>

      {/* DELIVERY LOCATION MODAL */}

      {locationOpen && (

        <div
          className="fk-cart-modal-overlay"
          onClick={() => setLocationOpen(false)}
        >

          <section
            className="fk-cart-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-location-title"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              type="button"
              className="fk-cart-modal-close"
              onClick={() => setLocationOpen(false)}
              aria-label="Close"
            >
              <X size={22} />
            </button>

            <MapPin
              size={35}
              className="fk-cart-modal-icon"
            />

            <h2 id="cart-location-title">
              Select Delivery Location
            </h2>

            <p>
              Enter your delivery PIN code.
            </p>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                saveLocation();
              }}
            >

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit PIN code"
                aria-label="Delivery PIN code"
                autoFocus
                value={newPincode}
                onChange={(event) => {
                  setNewPincode(
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 6)
                  );

                  setLocationError("");
                }}
              />

              {locationError && (
                <p className="fk-cart-error">
                  {locationError}
                </p>
              )}

              <button
                type="submit"
                className="fk-cart-primary-button"
              >
                SAVE LOCATION
              </button>

            </form>

          </section>

        </div>

      )}

      {/* REMOVE CONFIRMATION MODAL */}

      {removeItem && (

        <div
          className="fk-cart-modal-overlay"
          onClick={() => setRemoveItem(null)}
        >

          <section
            className="fk-cart-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-remove-title"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              type="button"
              className="fk-cart-modal-close"
              onClick={() => setRemoveItem(null)}
              aria-label="Close"
            >
              <X size={22} />
            </button>

            <h2 id="cart-remove-title">
              Remove Item
            </h2>

            <p>
              Are you sure you want to remove{" "}
              <strong>{removeItem.name}</strong>
              {" "}from your cart?
            </p>

            <div className="fk-cart-modal-actions">

              <button
                type="button"
                className="fk-cart-cancel-button"
                onClick={() => setRemoveItem(null)}
              >
                CANCEL
              </button>

              <button
                type="button"
                className="fk-cart-primary-button"
                onClick={confirmRemove}
              >
                REMOVE
              </button>

            </div>

          </section>

        </div>

      )}

      {/* NOTIFICATION */}

      {message && (

        <div
          className="fk-cart-toast"
          role="status"
        >

          <span>{message}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss notification"
          >
            <X size={18} />
          </button>

        </div>

      )}

    </main>
  );
}
