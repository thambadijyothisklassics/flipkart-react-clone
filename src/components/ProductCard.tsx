
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Star, Package } from "lucide-react";

import type { Product } from "../data/products";

// ========================================
// WISHLIST DATA TYPE
// ========================================

interface WishlistItem {
  id: number | string;
  name: string;
  image: string;
  price: number;
  originalPrice: number;
  brand: string;
  quantity: number;
}

const WISHLIST_KEY = "flipkart-wishlist";

// ========================================
// READ EXISTING WISHLIST
// ========================================

function readWishlist(): WishlistItem[] {
  try {
    const data = JSON.parse(
      localStorage.getItem(WISHLIST_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ========================================
// PRODUCT CARD COMPONENT
// ========================================

export default function ProductCard({
  product,
}: {
  product: Product;
}) {

  const [isWishlisted, setIsWishlisted] =
    useState(false);

  const [imageFailed, setImageFailed] =
    useState(false);

  const [message, setMessage] =
    useState("");

  // ========================================
  // DISCOUNT CALCULATION
  // ========================================

  const discount =
    product.originalPrice > 0
      ? Math.max(
          0,
          Math.round(
            ((product.originalPrice - product.price) /
              product.originalPrice) * 100
          )
        )
      : 0;

  // ========================================
  // SYNC WISHLIST
  // ========================================

  useEffect(() => {

    function syncWishlist() {
      const wishlist = readWishlist();

      setIsWishlisted(
        wishlist.some(
          (item) =>
            String(item.id) === String(product.id)
        )
      );
    }

    syncWishlist();

    window.addEventListener(
      "wishlist-updated",
      syncWishlist
    );

    window.addEventListener(
      "storage",
      syncWishlist
    );

    window.addEventListener(
      "focus",
      syncWishlist
    );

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

  }, [product.id]);

  useEffect(() => {
    setImageFailed(false);
  }, [product.image]);

  useEffect(() => {

    if (!message) return;

    const timer = window.setTimeout(
      () => setMessage(""),
      2200
    );

    return () => window.clearTimeout(timer);

  }, [message]);

  // ========================================
  // ADD OR REMOVE WISHLIST
  // ========================================

  function toggleWishlist() {

    try {

      const wishlist = readWishlist();

      const exists = wishlist.some(
        (item) =>
          String(item.id) === String(product.id)
      );

      const updatedWishlist = exists

        ? wishlist.filter(
            (item) =>
              String(item.id) !== String(product.id)
          )

        : [
            ...wishlist,
            {
              id: product.id,
              name: product.name,
              image: product.image,
              price: product.price,
              originalPrice: product.originalPrice,
              brand: product.brand || "",
              quantity: 1,
            },
          ];

      localStorage.setItem(
        WISHLIST_KEY,
        JSON.stringify(updatedWishlist)
      );

      setIsWishlisted(!exists);

      setMessage(
        exists
          ? "Removed from wishlist"
          : "Added to wishlist"
      );

      window.dispatchEvent(
        new Event("wishlist-updated")
      );

    } catch {

      setMessage("Unable to update wishlist");

    }
  }

  // ========================================
  // PRODUCT CARD UI
  // ========================================

  return (

    <article className="product-card fk-premium-product-card">

      {/* PRODUCT WISHLIST */}

      <button
        type="button"
        className={`fk-product-heart ${
          isWishlisted
            ? "fk-product-heart-active"
            : ""
        }`}
        onClick={toggleWishlist}
        aria-label={
          isWishlisted
            ? `Remove ${product.name} from wishlist`
            : `Add ${product.name} to wishlist`
        }
        aria-pressed={isWishlisted}
      >

        <Heart
          size={21}
          fill={
            isWishlisted
              ? "currentColor"
              : "none"
          }
        />

      </button>

      {/* PRODUCT DEAL LABEL */}

      {discount >= 50 && (

        <span className="fk-product-deal-label">
          Top Deal
        </span>

      )}

      {/* PRODUCT DETAILS LINK */}

      <Link
        to={`/product/${product.id}`}
        className="fk-premium-product-link"
      >

        {/* PRODUCT IMAGE */}

        <div className="fk-premium-product-image">

          {!imageFailed && product.image ? (

            <img
              src={product.image}
              alt={product.name}
             loading="lazy"
             decoding="async"
              onError={() => setImageFailed(true)}
            />

          ) : (

            <div className="fk-product-image-fallback">

              <Package size={48} strokeWidth={1.3} />

              <span>{product.name}</span>

            </div>

          )}

        </div>

        {/* PRODUCT INFORMATION */}

        <div className="fk-premium-product-info">

          {product.brand && (

            <p className="fk-product-brand">
              {product.brand}
            </p>

          )}

          <h3 title={product.name}>
            {product.name}
          </h3>

          {/* PRODUCT RATING */}

          <div className="fk-product-rating-row">

            <span className="fk-product-rating">

              {product.rating.toFixed(1)}

              <Star
                size={11}
                fill="currentColor"
              />

            </span>

            {typeof product.reviewCount === "number" && (

              <span className="fk-product-review-count">

                ({product.reviewCount.toLocaleString("en-IN")})

              </span>

            )}

          </div>

          {/* PRODUCT PRICE */}

          <div className="fk-premium-product-price">

            <strong>

              ₹{product.price.toLocaleString("en-IN")}

            </strong>

            {discount > 0 && (

              <>

                <del>

                  ₹{product.originalPrice.toLocaleString("en-IN")}

                </del>

                <span>

                  {discount}% off

                </span>

              </>

            )}

          </div>

          {/* AVAILABLE SIZES */}

          {product.sizes &&
            product.sizes.length > 0 && (

              <p className="fk-product-sizes">

                Size: {product.sizes.join(", ")}

              </p>

            )}

          {/* SALE OFFER */}

          {discount >= 50 && (

            <p className="fk-product-offer-text">

              Top Discount of the Sale

            </p>

          )}

          {/* STOCK STATUS */}

          {product.stock === 0 && (

            <p className="fk-product-out-of-stock">

              Out of Stock

            </p>

          )}

          {/* VIEW PRODUCT */}

          <span className="fk-product-view-btn">

            View Product

          </span>

        </div>

      </Link>

      {/* WISHLIST MESSAGE */}

      {message && (

        <div
          className="fk-product-toast"
          role="status"
        >

          {message}

        </div>

      )}

    </article>

  );
}
