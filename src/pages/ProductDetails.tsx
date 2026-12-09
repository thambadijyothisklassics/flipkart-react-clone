
import { useEffect, useRef, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  Heart,
  ShoppingCart,
  Truck,
  Package,
  Star,
  MapPin,
  Tag,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ZoomIn,
  X,
  Store,
  CreditCard,
  ArrowDown,
} from "lucide-react";

import { products } from "../data/products";
import ProductCard from "../components/ProductCard";

type Product = (typeof products)[number];

/* ==========================================
   STORAGE CONFIGURATION
========================================== */

const CART_KEY = "flipkart-cart";
const WISHLIST_KEY = "flipkart-wishlist";
const BUY_NOW_KEY = "flipkart-buy-now";
const RECENTLY_VIEWED_KEY = "flipkart-recently-viewed";

interface SavedProduct {
  id: string | number;
  name: string;
  image: string;
  price: number;
  originalPrice: number;
  brand: string;
  quantity: number;
  size?: string;
  color?: string;
}

function readItems(key: string): SavedProduct[] {
  try {
    const data = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function readPincode() {
  try {
    return localStorage.getItem("deliveryLocation") || "";
  } catch {
    return "";
  }
}

function formatPrice(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

/* ==========================================
   RECENTLY VIEWED PRODUCTS
========================================== */

function saveRecentlyViewed(productId: string | number) {
  try {
    const stored = JSON.parse(
      localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]"
    );

    const history: string[] = Array.isArray(stored)
      ? stored
          .filter(
            (item) =>
              typeof item === "string" ||
              typeof item === "number"
          )
          .map(String)
      : [];

    const currentId = String(productId);

    const updated = [
      currentId,
      ...new Set(
        history.filter((id) => id !== currentId)
      ),
    ].slice(0, 20);

    localStorage.setItem(
      RECENTLY_VIEWED_KEY,
      JSON.stringify(updated)
    );

    window.dispatchEvent(
      new Event("recently-viewed-updated")
    );
  } catch (error) {
    console.warn("Unable to save product history.", error);
  }
}

/* ==========================================
   PRODUCT IMAGE COMPONENT
========================================== */

function ProductImage({
  src,
  alt,
  eager = false,
}: {
  src: string;
  alt: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="fkpd-new-image-fallback">
        <Package size={55} strokeWidth={1.2} />
        <span>Image unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

/* ==========================================
   REUSABLE ACCORDION
========================================== */

function DetailAccordion({
  title,
  subtitle,
  children,
  defaultOpen = false,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="fkpd-new-accordion">
      <button
        type="button"
        className="fkpd-new-accordion-heading"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
      >
        <div>
          <h3>{title}</h3>

          {subtitle && <small>{subtitle}</small>}
        </div>

        <span
          className={`fkpd-new-chevron ${
            open ? "open" : ""
          }`}
        >
          <ChevronDown size={17} />
        </span>
      </button>

      {open && (
        <div className="fkpd-new-accordion-content">
          {children}
        </div>
      )}
    </section>
  );
}

/* ==========================================
   MAIN PRODUCT DETAILS COMPONENT
========================================== */

function ProductDetailsContent({
  product,
}: {
  product: Product;
}) {
  const navigate = useNavigate();

  const similarRef = useRef<HTMLDivElement>(null);

  const data =
    product as unknown as Record<string, unknown>;

  const name = String(
    data.name ?? data.title ?? "Product"
  );

  const brand = String(data.brand ?? "");

  const category = String(
    data.category ?? "Products"
  );

  const subcategory = String(
    data.subcategory ?? ""
  );

  const price = Number(data.price ?? 0);

  const originalPrice = Math.max(
    price,
    Number(data.originalPrice ?? data.mrp ?? price)
  );

  const discount =
    originalPrice > 0
      ? Math.round(
          ((originalPrice - price) / originalPrice) * 100
        )
      : 0;

  const rating = Number(data.rating ?? 0);

  const reviewCount = Number(
    data.reviewCount ?? 0
  );

  const stock =
    typeof data.stock === "number"
      ? data.stock
      : undefined;

  const outOfStock =
    typeof stock === "number" && stock <= 0;

  const description = String(
    data.description ??
      "Detailed product information will be available soon."
  );

  const seller = String(data.seller ?? "");

  const offer = String(data.offer ?? "");

  /* ========================================
     DYNAMIC PRODUCT IMAGES
  ======================================== */

  const images = Array.from(
    new Set(
      [
        String(data.image ?? data.imageUrl ?? ""),
        ...(Array.isArray(data.images)
          ? data.images.filter(
              (image): image is string =>
                typeof image === "string"
            )
          : []),
      ].filter(Boolean)
    )
  );

  const sizes = Array.from(
    new Set(
      Array.isArray(data.sizes)
        ? data.sizes.map(String).filter(Boolean)
        : data.size
          ? [String(data.size)]
          : []
    )
  );

  const colors = Array.from(
    new Set(
      [
        ...(Array.isArray(data.colors)
          ? data.colors.map(String)
          : []),
        String(data.color ?? ""),
      ].filter(Boolean)
    )
  );

  /* ========================================
     COMPONENT STATES
  ======================================== */

  const [activeImage, setActiveImage] = useState(0);

  const [zoomOpen, setZoomOpen] = useState(false);

  const [selectedSize, setSelectedSize] = useState("");

  const [selectedColor, setSelectedColor] = useState(
    colors[0] || ""
  );

  const [wishlist, setWishlist] = useState<
    SavedProduct[]
  >(() => readItems(WISHLIST_KEY));

  const [pincode, setPincode] = useState(readPincode);

  const [deliveryMessage, setDeliveryMessage] =
    useState("");

  const [message, setMessage] = useState("");

  const [sizeError, setSizeError] = useState(false);

  const [sizeChartOpen, setSizeChartOpen] =
    useState(false);

  const currentImage =
    images[activeImage] || images[0] || "";

  const isWishlisted = wishlist.some(
    (item) => String(item.id) === String(product.id)
  );

  /* ========================================
     PRODUCT HISTORY AND SCROLL
  ======================================== */

  useEffect(() => {
    saveRecentlyViewed(product.id);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [product.id]);

  /* ========================================
     WISHLIST SYNCHRONIZATION
  ======================================== */

  useEffect(() => {
    function syncWishlist() {
      setWishlist(readItems(WISHLIST_KEY));
    }

    window.addEventListener(
      "wishlist-updated",
      syncWishlist
    );

    window.addEventListener("storage", syncWishlist);
    window.addEventListener("focus", syncWishlist);

    return () => {
      window.removeEventListener(
        "wishlist-updated",
        syncWishlist
      );

      window.removeEventListener(
        "storage",
        syncWishlist
      );

      window.removeEventListener(
        "focus",
        syncWishlist
      );
    };
  }, []);

  /* ========================================
     MODAL KEYBOARD FUNCTIONALITY
  ======================================== */

  useEffect(() => {
    if (!zoomOpen && !sizeChartOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setZoomOpen(false);
        setSizeChartOpen(false);
      }

      if (zoomOpen && event.key === "ArrowRight") {
        setActiveImage((previous) =>
          (previous + 1) % Math.max(images.length, 1)
        );
      }

      if (zoomOpen && event.key === "ArrowLeft") {
        setActiveImage((previous) =>
          (previous - 1 + Math.max(images.length, 1)) %
          Math.max(images.length, 1)
        );
      }
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [zoomOpen, sizeChartOpen, images.length]);

  /* ========================================
     NOTIFICATION TIMER
  ======================================== */

  useEffect(() => {
    if (!message) return;

    const timer = window.setTimeout(
      () => setMessage(""),
      3500
    );

    return () => window.clearTimeout(timer);
  }, [message]);

  /* ========================================
     CREATE SAVED PRODUCT
  ======================================== */

  function createSavedProduct(): SavedProduct {
    return {
      id: product.id,
      name,
      image: images[0] || "",
      price,
      originalPrice,
      brand,
      quantity: 1,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
    };
  }

  /* ========================================
     ADD TO CART AND BUY NOW
  ======================================== */

  function addToCart(buyNow = false) {
    if (outOfStock) {
      setMessage("This product is out of stock.");
      return;
    }

    if (sizes.length > 0 && !selectedSize) {
      setSizeError(true);
      setMessage("Please select a size.");

      document
        .getElementById("fk-product-size-section")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

      return;
    }

    try {
      const savedProduct = createSavedProduct();

      // BUY NOW

      if (buyNow) {
        sessionStorage.setItem(
          BUY_NOW_KEY,
          JSON.stringify({
            ...savedProduct,
            quantity: 1,
          })
        );

        navigate("/checkout?mode=buy-now");
        return;
      }

      // ADD TO CART

      const cart = readItems(CART_KEY);

      const existing = cart.find(
        (item) =>
          String(item.id) === String(product.id)
      );

      if (
        existing &&
        (
          (existing.size || "") !==
            (savedProduct.size || "") ||
          (existing.color || "") !==
            (savedProduct.color || "")
        )
      ) {
        setMessage(
          "Another variant is already in your cart. Remove it before adding this variant."
        );

        return;
      }

      if (
        typeof stock === "number" &&
        (existing?.quantity || 0) >= stock
      ) {
        setMessage("Maximum available stock reached.");
        return;
      }

      const updatedCart = existing
        ? cart.map((item) =>
            String(item.id) === String(product.id)
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                }
              : item
          )
        : [...cart, savedProduct];

      localStorage.setItem(
        CART_KEY,
        JSON.stringify(updatedCart)
      );

      window.dispatchEvent(
        new Event("cart-updated")
      );

      navigate("/cart");
    } catch {
      setMessage(
        "Unable to process your request. Please try again."
      );
    }
  }

  /* ========================================
     WISHLIST
  ======================================== */

  function toggleWishlist() {
    try {
      const currentWishlist = readItems(WISHLIST_KEY);

      const exists = currentWishlist.some(
        (item) =>
          String(item.id) === String(product.id)
      );

      const updated = exists
        ? currentWishlist.filter(
            (item) =>
              String(item.id) !== String(product.id)
          )
        : [...currentWishlist, createSavedProduct()];

      localStorage.setItem(
        WISHLIST_KEY,
        JSON.stringify(updated)
      );

      setWishlist(updated);

      window.dispatchEvent(
        new Event("wishlist-updated")
      );

      setMessage(
        exists
          ? "Removed from wishlist."
          : "Added to wishlist."
      );
    } catch {
      setMessage("Unable to update wishlist.");
    }
  }

  /* ========================================
     DELIVERY LOCATION
  ======================================== */

  function checkDelivery() {
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      setDeliveryMessage(
        "Please enter a valid 6-digit PIN code."
      );
      return;
    }

    try {
      localStorage.setItem(
        "deliveryLocation",
        pincode
      );

      setDeliveryMessage(
        `PIN code ${pincode} saved. Delivery availability requires the delivery API.`
      );
    } catch {
      setDeliveryMessage(
        "Unable to save your PIN code."
      );
    }
  }

  /* ========================================
     PRODUCT SPECIFICATIONS
  ======================================== */

  const specifications = [
    ["Brand", brand],
    ["Product Name", name],
    ["Category", category],
    ["Subcategory", subcategory],
    ["Color", selectedColor],
    ["Fabric", String(data.fabric ?? "")],
    ["Pattern", String(data.pattern ?? "")],
    ["Type", String(data.type ?? "")],
    ["Sleeve", String(data.sleeve ?? "")],
    ["Ideal For", String(data.gender ?? "")],
    ["Occasion", String(data.occasion ?? "")],
    ["Hooded", String(data.hooded ?? "")],
    ["Reversible", String(data.reversible ?? "")],
    ["Pack Of", String(data.pack ?? "")],
    ["Country of Origin", String(data.countryOfOrigin ?? "")],
    ["Model", String(data.model ?? "")],
    ["Material", String(data.material ?? "")],
    ["RAM", String(data.ram ?? "")],
    ["Storage", String(data.storage ?? "")],
    ["Battery", String(data.battery ?? "")],
    ["Display", String(data.display ?? "")],
    ["Warranty", String(data.warranty ?? "")],
    ["Available Sizes", sizes.join(", ")],
  ].filter(([, value]) => Boolean(value));

  const highlights = specifications
    .filter(
      ([label]) =>
        ![
          "Brand",
          "Product Name",
          "Category",
          "Subcategory",
        ].includes(label)
    )
    .slice(0, 6);

  /* ========================================
     CATEGORY ROUTES
  ======================================== */

  const categoryAliases: Record<string, string> = {
    "food and grocery": "grocery",
    "food & grocery": "grocery",
    "toys, baby & kids": "toys",
    "auto accessories": "auto",
    "sports & fitness": "sports",
    "2 wheelers": "two-wheelers",
  };

  const categorySlug =
    categoryAliases[category.toLowerCase()] ||
    category.toLowerCase().replace(/\s+/g, "-");

  /* ========================================
     SIMILAR PRODUCTS
  ======================================== */

  const similarProducts = products
    .filter(
      (item) =>
        String(item.id) !== String(product.id) &&
        item.category.toLowerCase() ===
          category.toLowerCase()
    )
    .sort((a, b) => {
      const first =
        a as unknown as Record<string, unknown>;

      const second =
        b as unknown as Record<string, unknown>;

      const firstMatch =
        String(first.subcategory ?? "") === subcategory
          ? 1
          : 0;

      const secondMatch =
        String(second.subcategory ?? "") === subcategory
          ? 1
          : 0;

      return secondMatch - firstMatch;
    })
    .slice(0, 12);

  function scrollSimilar(direction: number) {
    const slider = similarRef.current;

    if (!slider) return;

    slider.scrollBy({
      left: slider.clientWidth * 0.75 * direction,
      behavior: "smooth",
    });
  }

  /* ========================================
     PRODUCT DETAILS PAGE UI
  ======================================== */

  return (
    <main className="fkpd-new-page">

      <div className="fkpd-new-container">

        {/* BREADCRUMB */}

        <nav
          className="fkpd-new-breadcrumb"
          aria-label="Breadcrumb"
        >
          <Link to="/">Home</Link>

          <ChevronRight size={12} />

          <Link to="/products">Products</Link>

          <ChevronRight size={12} />

          <Link to={`/category/${categorySlug}`}>
            {category}
          </Link>

          {subcategory && (
            <>
              <ChevronRight size={12} />

              <Link
                to={`/search?q=${encodeURIComponent(
                  subcategory
                )}`}
              >
                {subcategory}
              </Link>
            </>
          )}

          <ChevronRight size={12} />

          <span>{name}</span>
        </nav>

        {/* MAIN TWO COLUMN LAYOUT */}

        <div className="fkpd-new-layout">

          {/* LEFT SIDE PRODUCT IMAGES */}

          <section
            className="fkpd-new-gallery"
            aria-label="Product images"
          >
            <div
              className={`fkpd-new-image-grid ${
                images.length <= 1
                  ? "single-image"
                  : ""
              }`}
            >
              {images.length > 0 ? (
                images.map((image, index) => (
                  <div
                    className="fkpd-new-image-tile"
                    key={`${image}-${index}`}
                  >
                    <button
                      type="button"
                      className="fkpd-new-image-button"
                      onClick={() => {
                        setActiveImage(index);
                        setZoomOpen(true);
                      }}
                      aria-label={`Enlarge image ${index + 1}`}
                    >
                      <ProductImage
                        src={image}
                        alt={`${name} - View ${index + 1}`}
                        eager={index < 2}
                      />

                      <span className="fkpd-new-zoom-icon">
                        <ZoomIn size={19} />
                      </span>
                    </button>

                    {index === 0 && (
                      <button
                        type="button"
                        className={`fkpd-new-heart ${
                          isWishlisted ? "active" : ""
                        }`}
                        onClick={toggleWishlist}
                        aria-pressed={isWishlisted}
                        aria-label={
                          isWishlisted
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                      >
                        <Heart
                          size={23}
                          fill={
                            isWishlisted
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="fkpd-new-image-tile">
                  <ProductImage src="" alt={name} />

                  <button
                    type="button"
                    className={`fkpd-new-heart ${
                      isWishlisted ? "active" : ""
                    }`}
                    onClick={toggleWishlist}
                    aria-label="Toggle wishlist"
                    aria-pressed={isWishlisted}
                  >
                    <Heart
                      size={23}
                      fill={
                        isWishlisted
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* RIGHT SIDE PRODUCT INFORMATION */}

          <section className="fkpd-new-information">

            {/* COLOR SELECTION */}

            {colors.length > 0 && (
              <div className="fkpd-new-selection">
                <h3>
                  Selected Color:{" "}
                  <span>{selectedColor}</span>
                </h3>

                <div className="fkpd-new-color-options">
                  {colors.map((color) => (
                    <button
                      type="button"
                      key={color}
                      className={
                        selectedColor === color
                          ? "active"
                          : ""
                      }
                      aria-pressed={
                        selectedColor === color
                      }
                      onClick={() =>
                        setSelectedColor(color)
                      }
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SIZE SELECTION */}

            {sizes.length > 0 && (
              <div
                className="fkpd-new-selection"
                id="fk-product-size-section"
              >
                <div className="fkpd-new-size-heading">
                  <h3>Select Size</h3>

                  <button
                    type="button"
                    className="fkpd-new-text-link"
                    onClick={() => setSizeChartOpen(true)}
                  >
                    Size Chart
                  </button>
                </div>

                <div className="fkpd-new-size-options">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={
                        selectedSize === size
                          ? "active"
                          : ""
                      }
                      aria-pressed={selectedSize === size}
                      onClick={() => {
                        setSelectedSize(size);
                        setSizeError(false);
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                {sizeError && (
                  <p className="fkpd-new-error">
                    Please select your size.
                  </p>
                )}
              </div>
            )}

            {/* PRODUCT NAME */}

            <div className="fkpd-new-title-section">
              {brand && (
                <p className="fkpd-new-brand">{brand}</p>
              )}

              <h1>{name}</h1>

              <div className="fkpd-new-rating-line">
                {rating > 0 && (
                  <span className="fkpd-new-rating">
                    {rating.toFixed(1)}
                    <Star size={13} fill="currentColor" />
                  </span>
                )}

                {reviewCount > 0 && (
                  <span className="fkpd-new-rating-count">
                    {reviewCount.toLocaleString("en-IN")}
                    {" "}demo reviews
                  </span>
                )}
              </div>

              {/* PRICE */}

              <div className="fkpd-new-price">
                {discount > 0 && (
                  <>
                    <span className="fkpd-new-discount">
                      <ArrowDown size={20} />
                      {discount}%
                    </span>

                    <del>
                      {formatPrice(originalPrice)}
                    </del>
                  </>
                )}

                <strong>{formatPrice(price)}</strong>
              </div>

              {outOfStock && (
                <p className="fkpd-new-error">
                  Currently out of stock
                </p>
              )}

              {typeof stock === "number" &&
                stock > 0 &&
                stock <= 5 && (
                  <p className="fkpd-new-error">
                    Only {stock} left in demo inventory
                  </p>
                )}
            </div>

            {/* BLUE OFFER PANEL */}

            {(discount > 0 || offer) && (
              <section className="fkpd-new-offers">
                <div className="fkpd-new-offer-header">
                  <Tag size={17} />

                  <strong>
                    Available offers for maximum savings
                  </strong>
                </div>

                <div className="fkpd-new-offer-body">
                  <h3>Buy at {formatPrice(price)}</h3>

                  <div className="fkpd-new-offer-cards">
                    {discount > 0 && (
                      <div className="fkpd-new-offer-card">
                        <Tag size={19} />

                        <div>
                          <small>Special Price</small>

                          <strong>
                            Save{" "}
                            {formatPrice(
                              originalPrice - price
                            )}
                          </strong>

                          <p>Included in selling price</p>
                        </div>
                      </div>
                    )}

                    {offer && (
                      <div className="fkpd-new-offer-card">
                        <CreditCard size={19} />

                        <div>
                          <small>Product Offer</small>
                          <p>{offer}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* DELIVERY DETAILS */}

            <DetailAccordion
              title="Delivery details"
              defaultOpen
            >
              <div className="fkpd-new-delivery-box">
                <div className="fkpd-new-delivery-row">
                  <span className="fkpd-new-delivery-icon">
                    <MapPin size={18} />
                  </span>

                  <div>
                    <strong>
                      Select delivery location
                    </strong>

                    <form
                      className="fkpd-new-pin-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        checkDelivery();
                      }}
                    >
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter PIN code"
                        aria-label="Delivery PIN code"
                        value={pincode}
                        onChange={(event) => {
                          setPincode(
                            event.target.value
                              .replace(/\D/g, "")
                              .slice(0, 6)
                          );

                          setDeliveryMessage("");
                        }}
                      />

                      <button type="submit">
                        Check
                      </button>
                    </form>
                  </div>
                </div>

                {deliveryMessage && (
                  <p
                    className="fkpd-new-delivery-message"
                    role="status"
                  >
                    {deliveryMessage}
                  </p>
                )}

                <div className="fkpd-new-delivery-row">
                  <span className="fkpd-new-delivery-icon">
                    <Truck size={18} />
                  </span>

                  <div>
                    <strong>Delivery availability</strong>

                    <small>
                      Delivery date will be confirmed
                      when the delivery service is connected.
                    </small>
                  </div>
                </div>

                <div className="fkpd-new-delivery-row">
                  <span className="fkpd-new-delivery-icon">
                    <Store size={18} />
                  </span>

                  <div>
                    <strong>
                      {seller
                        ? `Sold by ${seller}`
                        : "Seller information"}
                    </strong>

                    {!seller && (
                      <small>
                        Seller details not available yet
                      </small>
                    )}
                  </div>
                </div>
              </div>
            </DetailAccordion>

            {/* PRODUCT SERVICE INFORMATION */}

            <div className="fkpd-new-service-box">
              <ShieldCheck size={20} />

              <span>
                Review your order details before payment
              </span>
            </div>

            <div className="fkpd-new-service-tags">
              {Boolean(data.returnPolicy) && (
                <span>
                  <Package size={16} />
                  {String(data.returnPolicy)}
                </span>
              )}

              {Boolean(data.warranty) && (
                <span>
                  <ShieldCheck size={16} />
                  {String(data.warranty)}
                </span>
              )}

              {data.cashOnDelivery === true && (
                <span>
                  <CreditCard size={16} />
                  Cash on Delivery
                </span>
              )}
            </div>

            {/* PRODUCT HIGHLIGHTS */}

            <DetailAccordion
              title="Product highlights"
              defaultOpen
            >
              <div className="fkpd-new-highlights">
                {(highlights.length > 0
                  ? highlights
                  : specifications.slice(0, 4)
                ).map(([label, value]) => (
                  <div
                    key={label}
                    className="fkpd-new-highlight"
                  >
                    <small>{label}</small>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </DetailAccordion>

            {/* ALL PRODUCT DETAILS */}

            <DetailAccordion
              title="All details"
              subtitle="Features, description and more"
            >
              <div className="fkpd-new-description">
                <h4>Product Description</h4>
                <p>{description}</p>
              </div>

              <div className="fkpd-new-specifications">
                <h4>Specifications</h4>

                {specifications.map(([label, value]) => (
                  <div
                    className="fkpd-new-spec-row"
                    key={label}
                  >
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </DetailAccordion>

            {/* RATINGS AND REVIEWS */}

            <DetailAccordion
              title="Ratings and reviews"
              defaultOpen
            >
              {rating > 0 ? (
                <>
                  <div className="fkpd-new-review-summary">
                    <strong>{rating.toFixed(1)}</strong>

                    <Star size={23} fill="currentColor" />

                    <span>
                      {rating >= 4
                        ? "Very Good"
                        : rating >= 3
                          ? "Good"
                          : "Catalog rating"}
                    </span>
                  </div>

                  <p className="fkpd-new-review-count">
                    {reviewCount > 0
                      ? `Based on ${reviewCount.toLocaleString(
                          "en-IN"
                        )} demo reviews`
                      : "Catalog rating"}
                  </p>

                  <div className="fkpd-new-review-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={21}
                        fill={
                          star <= Math.round(rating)
                            ? "currentColor"
                            : "none"
                        }
                      />
                    ))}
                  </div>
                </>
              ) : (
                <p>No ratings available.</p>
              )}

              <div className="fkpd-new-review-empty">
                <p>
                  Customer reviews and review photos
                  will appear when connected to the backend.
                </p>
              </div>
            </DetailAccordion>

            {/* QUESTIONS AND ANSWERS */}

            <DetailAccordion
              title="Questions and Answers"
              subtitle="Product information"
            >
              <p className="fkpd-new-muted">
                Customer questions and answers are not
                connected to the backend yet.
              </p>
            </DetailAccordion>

            {/* PURCHASE BUTTONS */}

            <div className="fkpd-new-actions">
              <button
                type="button"
                className="fkpd-new-cart-button"
                onClick={() => addToCart(false)}
                disabled={outOfStock}
              >
                <ShoppingCart size={19} />
                Add to cart
              </button>

              <button
                type="button"
                className="fkpd-new-buy-button"
                onClick={() => addToCart(true)}
                disabled={outOfStock}
              >
                {outOfStock
                  ? "Out of stock"
                  : `Buy at ${formatPrice(price)}`}
              </button>
            </div>

          </section>
        </div>

        {/* SIMILAR PRODUCTS */}

        {similarProducts.length > 0 && (
          <section className="fkpd-new-similar">
            <div className="fkpd-new-similar-heading">
              <h2>Similar Products</h2>

              <Link to={`/category/${categorySlug}`}>
                View All
                <ChevronRight size={17} />
              </Link>
            </div>

            <div className="fkpd-new-similar-wrapper">
              <div
                className="fkpd-new-similar-slider"
                ref={similarRef}
              >
                {similarProducts.map((item) => (
                  <div
                    className="fkpd-new-similar-item"
                    key={item.id}
                  >
                    <ProductCard product={item} />
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="fkpd-new-slider-arrow left"
                onClick={() => scrollSimilar(-1)}
                aria-label="Previous products"
              >
                <ChevronLeft size={24} />
              </button>

              <button
                type="button"
                className="fkpd-new-slider-arrow right"
                onClick={() => scrollSimilar(1)}
                aria-label="Next products"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </section>
        )}

        {/* SHOPPING INFORMATION BANNERS */}

        <section className="fkpd-new-bottom-banners">
          <Link to="/products?offer=sale">
            <Tag size={30} />

            <div>
              <strong>Explore more offers</strong>
              <span>Shop the latest deals</span>
            </div>

            <ChevronRight size={20} />
          </Link>

          <Link to="/wishlist">
            <Heart size={30} />

            <div>
              <strong>Your favourite products</strong>
              <span>Explore your wishlist</span>
            </div>

            <ChevronRight size={20} />
          </Link>

          <Link to="/orders">
            <Package size={30} />

            <div>
              <strong>Manage your orders</strong>
              <span>View your order history</span>
            </div>

            <ChevronRight size={20} />
          </Link>
        </section>

      </div>

      {/* PRODUCT IMAGE ZOOM MODAL */}

      {zoomOpen && (
        <div
          className="fkpd-new-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product image"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            className="fkpd-new-modal-close"
            onClick={() => setZoomOpen(false)}
            aria-label="Close image"
            autoFocus
          >
            <X size={28} />
          </button>

          <div
            className="fkpd-new-zoom-content"
            onClick={(event) => event.stopPropagation()}
          >
            <ProductImage
              src={currentImage}
              alt={name}
              eager
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="fkpd-new-zoom-arrow previous"
                  aria-label="Previous image"
                  onClick={() =>
                    setActiveImage(
                      (previous) =>
                        (previous - 1 + images.length) %
                        images.length
                    )
                  }
                >
                  <ChevronLeft size={28} />
                </button>

                <button
                  type="button"
                  className="fkpd-new-zoom-arrow next"
                  aria-label="Next image"
                  onClick={() =>
                    setActiveImage(
                      (previous) =>
                        (previous + 1) % images.length
                    )
                  }
                >
                  <ChevronRight size={28} />
                </button>
              </>
            )}

            <div className="fkpd-new-zoom-count">
              {activeImage + 1} / {images.length}
            </div>
          </div>
        </div>
      )}

      {/* SIZE CHART MODAL */}

      {sizeChartOpen && (
        <div
          className="fkpd-new-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Product size chart"
          onClick={() => setSizeChartOpen(false)}
        >
          <div
            className="fkpd-new-size-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="fkpd-new-size-modal-heading">
              <h2>Size Chart</h2>

              <button
                type="button"
                onClick={() => setSizeChartOpen(false)}
                aria-label="Close size chart"
                autoFocus
              >
                <X size={23} />
              </button>
            </div>

            <p>Available sizes for {name}</p>

            <div className="fkpd-new-size-options">
              {sizes.map((size) => (
                <button
                  type="button"
                  key={size}
                  className={
                    selectedSize === size
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setSelectedSize(size);
                    setSizeError(false);
                    setSizeChartOpen(false);
                  }}
                >
                  {size}
                </button>
              ))}
            </div>

            <p className="fkpd-new-muted">
              Exact size measurements will be provided
              when the seller's size chart is available.
            </p>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}

      {message && (
        <div
          className="fkpd-new-toast"
          role="status"
        >
          <span>{message}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss notification"
          >
            <X size={19} />
          </button>
        </div>
      )}

    </main>
  );
}

/* ==========================================
   DEFAULT PRODUCT DETAILS PAGE
========================================== */

export default function ProductDetails() {
  const { id } = useParams();

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  if (!product) {
    return (
      <main className="fkpd-new-not-found">
        <Package size={80} strokeWidth={1.2} />

        <h2>Product not found</h2>

        <p>The selected product is unavailable.</p>

        <Link to="/products">
          View Products
        </Link>
      </main>
    );
  }

  return (
    <ProductDetailsContent
      key={product.id}
      product={product}
    />
  );
}
