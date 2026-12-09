

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Link, useParams } from "react-router-dom";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
// Existing components
import HeroBanner from "../components/HeroBanner";
import ProductSection from "../components/ProductSection";

// Existing product data
import { products } from "../data/products";

// Existing images
import sportyShoes from "../assets/popular-sporty.png";
import whiteShoes from "../assets/popular-white-shoes.png";
import trendingShoes from "../assets/popular-trending.png";
import sportsShoes from "../assets/viewed-shoes.png";
import earbuds from "../assets/popular-earbuds.png";
import airbuds from "../assets/viewed-airbuds.png";
import jacket from "../assets/spotlight-jacket.png";
import drone from "../assets/spotlight-drone.png";
import trolley from "../assets/spotlight-trolley.png";
const innerwear =
  "https://placehold.co/400x400/ffffff/333333?text=Innerwear";
import sandals from "../assets/viewed-sandals.png";
import saleBanner from "../assets/sale-live.png";


// ==========================================
// PRODUCT TYPE
// ==========================================

interface OfferItem {
  id: number;
  image: string;
  title: string;
  offer: string;
  link: string;
}

// ==========================================
// SUGGESTED PRODUCTS
// ==========================================

const suggestedProducts: OfferItem[] = products
  .filter(
    (product) =>
      product.category.toLowerCase() === "fashion"
  )
  .slice(0, 12)
  .map((product) => ({
    id: product.id,
    image: product.image,
    title: product.name,
    offer: `\u20B9${product.price.toLocaleString("en-IN")}`,
    link: `/product/${product.id}`,
  }));

// ==========================================
// ON EVERYBODY'S LIST
// ==========================================

const popularProducts: OfferItem[] = [
  {
    id: 1,
    image: sportyShoes,
    title: "Sporty Shoes",
    offer: "Top Deals",
    link: "/search?q=shoes",
  },
  {
    id: 2,
    image: earbuds,
    title: "New Collection",
    offer: "Special Offer",
    link: "/search?q=earbuds",
  },
  {
    id: 3,
    image: trendingShoes,
    title: "Best Deals",
    offer: "Explore Now",
    link: "/search?q=shoes",
  },
  {
    id: 4,
    image: whiteShoes,
    title: "Just Arrived",
    offer: "Shop Now",
    link: "/search?q=shoes",
  },
  {
    id: 5,
    image: airbuds,
    title: "Wireless Earbuds",
    offer: "Top Offers",
    link: "/search?q=earbuds",
  },
  {
    id: 6,
    image: sportsShoes,
    title: "Sports Collection",
    offer: "Best Deals",
    link: "/search?q=shoes",
  },
];

// ==========================================
// WINTER ESSENTIALS
// ==========================================

const winterProducts: OfferItem[] = [
  {
    id: 11,
    image: jacket,
    title: "Men's Jackets",
    offer: "Top Deals",
    link: "/category/jackets",
  },

  ...products
    .filter((product) =>
      /jacket|hoodie|sweatshirt|sweater|tracksuit/i.test(
        product.name
      )
    )
    .slice(0, 7)
    .map((product) => ({
      id: product.id + 1000,
      image: product.image,
      title: product.name,
      offer: product.discount,
      link: `/product/${product.id}`,
    })),
];


// ==========================================
// REUSABLE HORIZONTAL COLLECTION
// ==========================================

interface CollectionProps {
  title: string;
  items: OfferItem[];
  theme?: "white" | "orange" | "blue";
  columns?: number;
  interval?: number;
  viewAll: string;
}

function Collection({
  title,
  items,
  theme = "white",
  columns = 4,
  interval = 4500,
  viewAll,
}: CollectionProps) {
  const [activeIndex, setActiveIndex] =
    useState(0);

  const [hovered, setHovered] =
    useState(false);

  const [focused, setFocused] =
    useState(false);

  const [paused, setPaused] =
    useState(false);

  const [hidden, setHidden] =
    useState(document.hidden);

  useEffect(() => {
    function handleVisibility() {
      setHidden(document.hidden);
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () =>
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
  }, []);

  // Automatic product changes
  useEffect(() => {
    if (
      hovered ||
      focused ||
      paused ||
      hidden ||
      items.length <= columns ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex(
        (previous) =>
          (previous + 1) % items.length
      );
    }, interval);

    return () => window.clearInterval(timer);
  }, [
    hovered,
    focused,
    paused,
    hidden,
    items.length,
    columns,
    interval,
  ]);

  if (!items.length) return null;

  const visibleItems = Array.from(
    {
      length: Math.min(columns, items.length),
    },
    (_, index) =>
      items[
        (activeIndex + index) % items.length
      ]
  );

  return (
    <section
      className={
        `fk17-collection fk17-${theme} ` +
        `fk17-columns-${columns}`
      }
      aria-label={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setFocused(false);
        }
      }}
    >
      {/* Section heading */}

      <div className="fk17-heading">
        <h2>{title}</h2>

        <div className="fk17-actions">

          {items.length > columns && (
            <button
              type="button"
              className="fk17-pause"
              onClick={() =>
                setPaused((previous) => !previous)
              }
              aria-label={
                paused
                  ? `Play ${title}`
                  : `Pause ${title}`
              }
            >
              {paused ? "\u25B6" : "\u2161"}
            </button>
          )}

          <Link
            to={viewAll}
            className="fk17-view-all"
            aria-label={`View all ${title}`}
          >
            <ArrowRight size={16} />
          </Link>

        </div>
      </div>

      {/* Horizontal products */}

      <div className="fk17-product-grid">

        {visibleItems.map((item) => (
          <Link
            key={item.id}
            to={item.link}
            className="fk17-product-card"
          >
            <div className="fk17-product-image">
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                draggable={false}
              />
            </div>

            <div className="fk17-product-info">
              <p title={item.title}>
                {item.title}
              </p>

              <h3>{item.offer}</h3>
            </div>
          </Link>
        ))}

      </div>
    </section>
  );
}

// ==========================================
// FULL WIDTH SALE BANNER
// ==========================================

function SaleBanner() {
  return (
    <section
      className="fk17-sale-banner"
      aria-label="Sale is live"
    >
      <Link to="/products?offer=sale">

        <img
          src={saleBanner}
          alt="Buy Buy 2026 - Sale is live"
          draggable={false}
        />

      </Link>
    </section>
  );
}

// ==========================================
// MAIN HOMEPAGE
// ==========================================

// ==========================================
// SHOPPING SERVICES DATA
// ==========================================



/* ==========================================
   SHOPPING SERVICES - UPDATED CAROUSEL
========================================== */

function ShoppingServices() {

  const servicesRef = useRef<HTMLDivElement>(null);

  const [selectedService, setSelectedService] =
    useState("");

  const [canScrollLeft, setCanScrollLeft] =
    useState(false);

  const [canScrollRight, setCanScrollRight] =
    useState(true);

  /* ========================================
     EXISTING SERVICE DATA
  ======================================== */

  const services = [
    {
      id: 1,
      name: "Credit Card",
      image: "credit-card.png",
      fallback: "💳",
      link: "",
    },
    {
      id: 2,
      name: "Flipkart Plus",
      image: "flipkart-plus.png",
      fallback: "🛍️",
      link: "",
    },
    {
      id: 3,
      name: "Pay Later",
      image: "pay-later.png",
      fallback: "🕒",
      link: "",
    },
    {
      id: 4,
      name: "Loans",
      image: "loans.png",
      fallback: "💰",
      link: "",
    },
    {
      id: 5,
      name: "Travel",
      image: "travel.png",
      fallback: "✈️",
      link: "",
    },
    {
      id: 6,
      name: "Gift Cards",
      image: "gift-cards.png",
      fallback: "🎁",
      link: "",
    },
    {
      id: 7,
      name: "2 Wheelers",
      image: "two-wheelers.png",
      fallback: "🏍️",
      link: "/category/two-wheelers",
    },
    {
      id: 8,
      name: "Sell Phone",
      image: "sell-phone.png",
      fallback: "📱",
      link: "",
    },
    {
      id: 9,
      name: "Software",
      image: "software.png",
      fallback: "💻",
      link: "/search?q=software",
    },
    {
      id: 10,
      name: "SuperCoins",
      image: "supercoins.png",
      fallback: "⚡",
      link: "",
    },
    {
      id: 11,
      name: "For GenZ",
      image: "for-genz.png",
      fallback: "👕",
      link: "/category/fashion",
    },
    {
      id: 12,
      name: "Originals",
      image: "originals.png",
      fallback: "📦",
      link: "/products",
    },
  ];

  /* ========================================
     LOAD EXISTING SERVICE IMAGES
  ======================================== */

  const serviceImages = import.meta.glob<string>(
    "../assets/services/*.{png,jpg,jpeg,webp}",
    {
      eager: true,
      query: "?url",
      import: "default",
    }
  );

  /* ========================================
     UPDATE SCROLL ARROWS
  ======================================== */

  useEffect(() => {

    const slider = servicesRef.current;

    if (!slider) return;

    function updateArrows() {

      if (!slider) return;

      setCanScrollLeft(
        slider.scrollLeft > 5
      );

      setCanScrollRight(
        slider.scrollWidth -
          slider.clientWidth > 5
      );
    }

    updateArrows();

    slider.addEventListener(
      "scroll",
      updateArrows,
      { passive: true }
    );

    const observer = new ResizeObserver(
      updateArrows
    );

    observer.observe(slider);

    return () => {

      slider.removeEventListener(
        "scroll",
        updateArrows
      );

      observer.disconnect();
    };

  }, []);

  /* ========================================
     LEFT AND RIGHT SCROLLING
  ======================================== */

  function scrollServices(
    direction: "left" | "right"
  ) {

    const slider = servicesRef.current;

    if (!slider) return;

    const firstCard =
      slider.querySelector<HTMLElement>(
        ".fk31-service-item"
      );

    const gap =
      parseFloat(
        window.getComputedStyle(slider).columnGap
      ) || 12;

    const scrollAmount = firstCard
      ? (firstCard.offsetWidth + gap) * 3
      : 300;

    const maxScroll =
      slider.scrollWidth - slider.clientWidth;

    if (maxScroll <= 5) return;

    const behavior =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "auto"
        : "smooth";

    if (direction === "right") {

      if (
        slider.scrollLeft >= maxScroll - 5
      ) {

        slider.scrollTo({
          left: 0,
          behavior,
        });

      } else {

        slider.scrollBy({
          left: scrollAmount,
          behavior,
        });
      }

    } else {

      slider.scrollBy({
        left: -scrollAmount,
        behavior,
      });
    }
  }

  /* ========================================
     SERVICE IMAGE AND NAME
  ======================================== */

  function renderService(
    service: (typeof services)[number]
  ) {

    const image =
      serviceImages[
        `../assets/services/${service.image}`
      ];

    return (
      <>
        <div className="fk31-service-artwork">

          <div className="fk31-service-platform" />

          {image ? (

            <img
              src={image}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />

          ) : (

            <span
              className="fk31-service-fallback"
              aria-hidden="true"
            >
              {service.fallback}
            </span>

          )}

        </div>

        <span className="fk31-service-name">
          {service.name}
        </span>

      </>
    );
  }

  /* ========================================
     SHOPPING SERVICES DESIGN
  ======================================== */

  return (

    <section
      className="fk31-shopping-services"
      aria-label="Shopping services"
    >

      <div className="fk31-services-wrapper">

        {/* Scrollable service icons */}

        <div
          className="fk31-services-slider"
          ref={servicesRef}
        >

          {services.map((service) =>

            service.link ? (

              <Link
                key={service.id}
                to={service.link}
                className="fk31-service-item"
                title={service.name}
              >

                {renderService(service)}

              </Link>

            ) : (

              <button
                key={service.id}
                type="button"
                className="fk31-service-item"
                title={service.name}
                onClick={() =>
                  setSelectedService(service.name)
                }
              >

                {renderService(service)}

              </button>

            )

          )}

        </div>

        {/* Previous arrow */}

        {canScrollLeft && (

          <button
            type="button"
            className="fk31-services-prev"
            onClick={() =>
              scrollServices("left")
            }
            aria-label="Previous shopping services"
          >

            <ChevronLeft size={26} />

          </button>

        )}

        {/* Next arrow */}

        {canScrollRight && (

          <button
            type="button"
            className="fk31-services-next"
            onClick={() =>
              scrollServices("right")
            }
            aria-label="Next shopping services"
          >

            <ChevronRight size={26} />

          </button>

        )}

      </div>

      {/* Existing service notification */}

      {selectedService && (

        <div
          className="fk31-service-notice"
          role="status"
        >

          <span>
            {selectedService} will be available
            after backend integration.
          </span>

          <button
            type="button"
            onClick={() =>
              setSelectedService("")
            }
            aria-label="Close message"
          >
            ×
          </button>

        </div>

      )}

    </section>

  );
}


/* ==========================================
   MODULE 20 - TRENDING COLLECTIONS
========================================== */

interface TrendingCollectionItem {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  background: string;
}

/* ==========================================
   COLLECTION DATA
========================================== */

const trendingCollections:
  TrendingCollectionItem[] = [
    {
      id: 1,
      title: "Trending Fashion",
      subtitle: "Explore Collection",
      image: jacket,
      link: "/category/fashion",
      background: "#f5e9dc",
    },
    {
      id: 2,
      title: "Top Electronics",
      subtitle: "Top Deals",
      image: earbuds,
      link: "/category/electronics",
      background: "#e4edff",
    },
    {
      id: 3,
      title: "Trending Footwear",
      subtitle: "Shop Now",
      image: whiteShoes,
      link: "/search?q=shoes",
      background: "#e7f1e3",
    },
    {
      id: 4,
      title: "Travel Essentials",
      subtitle: "Explore Offers",
      image: trolley,
      link: "/search?q=trolley",
      background: "#fff0dc",
    },
    {
      id: 5,
      title: "Latest Gadgets",
      subtitle: "Discover More",
      image: drone,
      link: "/search?q=drone",
      background: "#e9e5ff",
    },
    {
      id: 6,
      title: "Everyday Footwear",
      subtitle: "Explore Styles",
      image: sandals,
      link: "/search?q=sandals",
      background: "#ffe9e5",
    },
    {
      id: 7,
      title: "Fashion Essentials",
      subtitle: "Shop Collection",
      image: innerwear,
      link: "/search?q=innerwear",
      background: "#f8e4ef",
    },
    {
      id: 8,
      title: "Sports Collection",
      subtitle: "Explore Now",
      image: sportyShoes,
      link: "/search?q=shoes",
      background: "#e3eff5",
    },
  ];

/* ==========================================
   TRENDING COLLECTION COMPONENT
========================================== */

function TrendingCollections() {

  const sliderRef =
    useRef<HTMLDivElement>(null);

  const [hovered, setHovered] =
    useState(false);

  const [focused, setFocused] =
    useState(false);

  const [paused, setPaused] =
    useState(false);

  const [pageHidden, setPageHidden] =
    useState(document.hidden);

  /* ========================================
     PAGE VISIBILITY
  ======================================== */

  useEffect(() => {

    function handleVisibility() {
      setPageHidden(document.hidden);
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };

  }, []);

  /* ========================================
     AUTOMATIC SCROLLING
  ======================================== */

  useEffect(() => {

    if (
      hovered ||
      focused ||
      paused ||
      pageHidden ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {

      const slider = sliderRef.current;

      if (!slider) return;

      const firstCard =
        slider.querySelector<HTMLElement>(
          ".fk20-collection-card"
        );

      if (!firstCard) return;

      const gap =
        parseFloat(
          window.getComputedStyle(slider)
            .columnGap
        ) || 12;

      const scrollDistance =
        firstCard.offsetWidth + gap;

      const maxScroll =
        slider.scrollWidth -
        slider.clientWidth;

      if (maxScroll <= 2) return;

      if (
        slider.scrollLeft >= maxScroll - 5
      ) {

        slider.scrollTo({
          left: 0,
          behavior: "smooth",
        });

      } else {

        slider.scrollBy({
          left: scrollDistance,
          behavior: "smooth",
        });

      }

    }, 4500);

    return () => {
      window.clearInterval(timer);
    };

  }, [
    hovered,
    focused,
    paused,
    pageHidden,
  ]);

  /* ========================================
     MANUAL NEXT BUTTON
  ======================================== */

  function nextCollection() {

    const slider = sliderRef.current;

    if (!slider) return;

    const firstCard =
      slider.querySelector<HTMLElement>(
        ".fk20-collection-card"
      );

    if (!firstCard) return;

    const gap =
      parseFloat(
        window.getComputedStyle(slider)
          .columnGap
      ) || 12;

    const maxScroll =
      slider.scrollWidth -
      slider.clientWidth;

    const behavior =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "auto"
        : "smooth";

    if (
      slider.scrollLeft >= maxScroll - 5
    ) {

      slider.scrollTo({
        left: 0,
        behavior,
      });

    } else {

      slider.scrollBy({
        left: firstCard.offsetWidth + gap,
        behavior,
      });

    }
  }

  /* ========================================
     COMPONENT UI
  ======================================== */

  return (
    <section
      className="fk20-trending-section"
      aria-label="Trending collections"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setFocused(false);
        }
      }}
    >

      {/* SECTION HEADER */}

      <div className="fk20-heading">

        <h2>Trending Collections</h2>

        <div className="fk20-actions">

          <button
            type="button"
            className="fk20-pause"
            onClick={() =>
              setPaused(
                (previous) => !previous
              )
            }
            aria-label={
              paused
                ? "Play collections"
                : "Pause collections"
            }
          >
            {paused
              ? "\u25B6"
              : "\u2161"}
          </button>

          <Link
            to="/products"
            className="fk20-view-all"
            aria-label="View all products"
          >
            <ArrowRight size={16} />
          </Link>

        </div>

      </div>

      {/* COLLECTION SLIDER */}

      <div className="fk20-slider-wrapper">

        <div
          className="fk20-slider"
          ref={sliderRef}
        >

          {trendingCollections.map(
            (collection) => (

              <Link
                key={collection.id}
                to={collection.link}
                className="fk20-collection-card"
                style={{
                  background:
                    collection.background,
                }}
              >

                {/* PRODUCT IMAGE */}

                <div className="fk20-image">

                  <img
                    src={collection.image}
                    alt={collection.title}
                    loading="lazy"
                    draggable={false}
                  />

                </div>

                {/* COLLECTION INFORMATION */}

                <div className="fk20-info">

                  <h3>
                    {collection.title}
                  </h3>

                  <p>
                    {collection.subtitle}
                  </p>

                  <span className="fk20-shop-link">

                    Shop Now

                    <ArrowRight size={13} />

                  </span>

                </div>

              </Link>

            )
          )}

        </div>

        {/* NEXT COLLECTION BUTTON */}

        <button
          type="button"
          className="fk20-next-button"
          onClick={nextCollection}
          aria-label="Next collections"
        >
          <ArrowRight size={20} />
        </button>

      </div>

    </section>
  );
}

// ========================================
// PREMIUM SPOTLIGHT CAROUSEL
// ========================================

function PremiumSpotlight() {

  const sliderRef = useRef<HTMLDivElement>(null);

  const [hovered, setHovered] = useState(false);

  const [focused, setFocused] = useState(false);

  const [canScrollLeft, setCanScrollLeft] =
    useState(false);

  const [canScrollRight, setCanScrollRight] =
    useState(true);

  const [pageHidden, setPageHidden] =
    useState(document.hidden);

  const [paused, setPaused] = useState(false);

  const spotlightBanners = [
    {
      id: 1,
      image: earbuds,
      brand: "boAt",
      title: "Best of Audio",
      subtitle: "Explore your favourite audio products",
      offer: "Explore Offers",
      background: "#c71920",
      color: "#ffffff",
      link: "/search?q=earbuds",
    },
    {
      id: 2,
      image: airbuds,
      brand: "Audio Collection",
      title: "Premium Audio",
      subtitle: "Great Sound, Greater Deals",
      offer: "Shop Now",
      background: "#e32932",
      color: "#ffffff",
      link: "/search?q=earbuds",
    },
    {
      id: 3,
      image: drone,
      brand: "Latest Technology",
      title: "Explore New Gadgets",
      subtitle: "Upgrade Your Experience",
      offer: "Explore Deals",
      background: "#c92a30",
      color: "#ffffff",
      link: "/search?q=drone",
    },
    {
      id: 4,
      image: trolley,
      brand: "Travel Essentials",
      title: "Travel in Style",
      subtitle: "Discover premium luggage",
      offer: "Shop Now",
      background: "#e3e5e8",
      color: "#212121",
      link: "/search?q=trolley",
    },
    {
      id: 5,
      image: sandals,
      brand: "Footwear Collection",
      title: "Step Into Comfort",
      subtitle: "Everyday style and comfort",
      offer: "Best Deals",
      background: "#294d38",
      color: "#ffffff",
      link: "/search?q=sandals",
    },
    {
      id: 6,
      image: jacket,
      brand: "Winter Collection",
      title: "Stay Warm in Style",
      subtitle: "Explore winter essentials",
      offer: "Shop Now",
      background: "#23456b",
      color: "#ffffff",
      link: "/category/jackets",
    },
    {
      id: 7,
      image: innerwear,
      brand: "Fashion Collection",
      title: "Everyday Essentials",
      subtitle: "Discover your favourite styles",
      offer: "Explore Now",
      background: "#8b3659",
      color: "#ffffff",
      link: "/search?q=innerwear",
    },
  ];

  // ========================================
  // SCROLL POSITION
  // ========================================

  useEffect(() => {

    const slider = sliderRef.current;

    if (!slider) return;

    function updateArrows() {

      if (!slider) return;

      setCanScrollLeft(slider.scrollLeft > 5);

      setCanScrollRight(
        slider.scrollLeft + slider.clientWidth <
          slider.scrollWidth - 5
      );

    }

    updateArrows();

    slider.addEventListener("scroll", updateArrows);

    const observer = new ResizeObserver(updateArrows);

    observer.observe(slider);

    return () => {

      slider.removeEventListener(
        "scroll",
        updateArrows
      );

      observer.disconnect();

    };

  }, []);

  // ========================================
  // PAGE VISIBILITY
  // ========================================

  useEffect(() => {

    function handleVisibility() {
      setPageHidden(document.hidden);
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );

    };

  }, []);

  // ========================================
  // AUTOMATIC SCROLLING
  // ========================================

  useEffect(() => {

    if (
      hovered ||
      focused ||
      paused ||
      pageHidden ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {

      const slider = sliderRef.current;

      if (!slider) return;

      const card =
        slider.querySelector<HTMLElement>(
          ".fk-spotlight-card"
        );

      if (!card) return;

      const gap =
        parseFloat(
          getComputedStyle(slider).columnGap
        ) || 0;

      const scrollAmount =
        card.offsetWidth + gap;

      const reachedEnd =
        slider.scrollLeft + slider.clientWidth >=
        slider.scrollWidth - 5;

      if (reachedEnd) {

        slider.scrollTo({
          left: 0,
          behavior: "smooth",
        });

      } else {

        slider.scrollBy({
          left: scrollAmount,
          behavior: "smooth",
        });

      }

    }, 4000);

    return () => window.clearInterval(timer);

  }, [hovered, focused, paused, pageHidden]);

  // ========================================
  // MANUAL SCROLLING
  // ========================================

  function scrollSpotlight(
    direction: "left" | "right"
  ) {

    const slider = sliderRef.current;

    if (!slider) return;

    const card =
      slider.querySelector<HTMLElement>(
        ".fk-spotlight-card"
      );

    if (!card) return;

    const gap =
      parseFloat(
        getComputedStyle(slider).columnGap
      ) || 0;

    const distance = card.offsetWidth + gap;

    slider.scrollBy({

      left:
        direction === "left"
          ? -distance
          : distance,

      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "auto"
        : "smooth",

    });

  }

  // ========================================
  // SPOTLIGHT DESIGN
  // ========================================

  return (

    <section
      className="fk-premium-spotlight"
      aria-label="In The Spotlight"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setFocused(false);
        }
      }}
    >

      <div className="fk-spotlight-heading">

        <h2>In The Spotlight</h2>

        <button
          type="button"
          className="fk-spotlight-pause"
          onClick={() => setPaused(!paused)}
          aria-label={
            paused
              ? "Play spotlight carousel"
              : "Pause spotlight carousel"
          }
        >
          {paused ? "â–¶" : "â…¡"}
        </button>

      </div>

      <div className="fk-spotlight-wrapper">

        <div
          className="fk-spotlight-slider"
          ref={sliderRef}
        >

          {spotlightBanners.map((banner) => (

            <Link
              key={banner.id}
              to={banner.link}
              className="fk-spotlight-card"
            >

              <div
                className="fk-spotlight-artwork"
                style={{
                  backgroundColor: banner.background,
                  color: banner.color,
                }}
              >

                <div className="fk-spotlight-pattern" />

                <div className="fk-spotlight-brand">
                  {banner.brand}
                </div>

                <div className="fk-spotlight-copy">

                  <h3>{banner.title}</h3>

                  <p>{banner.subtitle}</p>

                </div>

                <img
                  src={banner.image}
                  alt={banner.title}
                  loading="lazy"
                  draggable={false}
                />

              </div>

              <div className="fk-spotlight-offer">
                {banner.offer}
              </div>

            </Link>

          ))}

        </div>

        {canScrollLeft && (

          <button
            type="button"
            className="fk-spotlight-arrow fk-spotlight-left"
            onClick={() => scrollSpotlight("left")}
            aria-label="Previous spotlight banner"
          >
            <ChevronLeft size={30} />
          </button>

        )}

        {canScrollRight && (

          <button
            type="button"
            className="fk-spotlight-arrow fk-spotlight-right"
            onClick={() => scrollSpotlight("right")}
            aria-label="Next spotlight banner"
          >
            <ChevronRight size={30} />
          </button>

        )}

      </div>

    </section>

  );

}
export default function Home() {
  const electronics = products
    .filter(
      (product) =>
        product.category.toLowerCase() ===
        "electronics"
    )
    .slice(0, 8);

  const topDeals = [...products]
    .filter(
      (product) =>
        product.originalPrice > product.price
    )
    .sort(
      (a, b) =>
        (b.originalPrice - b.price) /
          b.originalPrice -
        (a.originalPrice - a.price) /
          a.originalPrice
    )
    .slice(0, 8);

  return (
    <div className="fk-home fk-home-rebuilt fk17-home">

      <main className="container fk-home-content">

        {/* 1. Existing hero banner */}

        <HeroBanner />

        <div className="fk17-content">

          {/* 2. Suggested For You */}

          <Collection
            title="Suggested For You"
            items={suggestedProducts}
            columns={6}
            theme="white"
            interval={5000}
            viewAll="/category/fashion"
          />

          {/* 3. Orange promotional strip */}

          <Collection
            title="On everybody's list"
            items={popularProducts}
            columns={4}
            theme="orange"
            interval={4000}
            viewAll="/products?offer=sale"
          />

          {/* 4. Full width sale banner */}

          <SaleBanner />

          {/* 5. Blue promotional strip */}

          <Collection
            title="Winter Essentials"
            items={winterProducts}
            columns={4}
            theme="blue"
            interval={4500}
            viewAll="/category/jackets"
          />

{/* 6. Spotlight */}

<PremiumSpotlight />

{/* 7. Shopping Services */}

<ShoppingServices />

{/* 8. Recently Viewed Products */}

{/* MODULE 20 - Trending Collections */}

<TrendingCollections />


{/* 9. Best of Electronics */}

<ProductSection
  title="Best of Electronics"
  items={electronics}
  viewAll="/category/electronics"
/>
          {/* 8. Existing top deals */}

          <ProductSection
            title="Top Deals for You"
            items={topDeals}
            viewAll="/products?offer=sale"
          />

          {/* 9. Recommended products */}

          <ProductSection
            title="Recommended Products"
            items={products.slice(0, 12)}
            viewAll="/products"
          />

        </div>

      </main>
      {/* Existing footer */}

     

    </div>
  );
}

/* ==========================================
   FASHION BANNER SLIDER
========================================== */

const fashionBannerImages = import.meta.glob<string>(
  "../assets/fashion-banner-*.{png,jpg,jpeg,webp}",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

const fashionSlides = [
  {
    id: 1,
    image: "fashion-banner-1.png",
    title: "Jackets & Sweatshirts",
    query: "jackets",
    fallback: jacket,
  },
  {
    id: 2,
    image: "fashion-banner-2.png",
    title: "Kurta Sets & Kurtis",
    query: "kurta",
    fallback: "",
  },
  {
    id: 3,
    image: "fashion-banner-3.png",
    title: "Winter Fashion",
    query: "winter",
    fallback: jacket,
  },
  {
    id: 4,
    image: "fashion-banner-4.png",
    title: "Men's Sneakers",
    query: "shoes",
    fallback: whiteShoes,
  },
  {
    id: 5,
    image: "fashion-banner-5.png",
    title: "Sports Shoes",
    query: "sports shoes",
    fallback: sportsShoes,
  },
];

function FashionBannerSlider() {
  const sliderRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  function getScrollStep() {
    const slider = sliderRef.current;

    if (!slider) return 0;

    const card = slider.firstElementChild as HTMLElement | null;

    if (!card) return 0;

    const gap =
      parseFloat(
        window.getComputedStyle(slider).columnGap
      ) || 0;

    return card.offsetWidth + gap;
  }

  useEffect(() => {
    if (hovered || focused) return;

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) return;

    const timer = window.setInterval(() => {
      const slider = sliderRef.current;

      if (!slider || document.hidden) return;

      const maxScroll =
        slider.scrollWidth - slider.clientWidth;

      if (slider.scrollLeft >= maxScroll - 5) {
        slider.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      } else {
        slider.scrollBy({
          left: getScrollStep(),
          behavior: "smooth",
        });
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, [hovered, focused]);

  function handleScroll() {
    const slider = sliderRef.current;
    const step = getScrollStep();

    if (!slider || !step) return;

    const maxScroll =
      slider.scrollWidth - slider.clientWidth;

    if (slider.scrollLeft >= maxScroll - 5) {
      setActiveIndex(fashionSlides.length - 1);
    } else {
      setActiveIndex(
        Math.round(slider.scrollLeft / step)
      );
    }
  }

  function goToSlide(index: number) {
    const slider = sliderRef.current;

    if (!slider) return;

    slider.scrollTo({
      left: index * getScrollStep(),
      behavior: "smooth",
    });
  }

  return (
    <section
      className="fk-fashion-hero"
      aria-label="Fashion offers"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      <div
        className="fk-fashion-hero-slider"
        ref={sliderRef}
        onScroll={handleScroll}
      >
        {fashionSlides.map((slide) => {
          const image =
            fashionBannerImages[
              `../assets/${slide.image}`
            ];

          return (
            <Link
              key={slide.id}
              to={`/search?q=${encodeURIComponent(
                slide.query
              )}`}
              className="fk-fashion-hero-card"
            >
              {image ? (
                <img
                  src={image}
                  alt={slide.title}
                  loading={
                    slide.id <= 2 ? "eager" : "lazy"
                  }
                  decoding="async"
                  draggable={false}
                />
              ) : (
                <div className="fk-fashion-demo-banner">

                  <div className="fk-fashion-demo-content">

                    <span className="fk-fashion-sale-badge">
                      FASHION SALE
                    </span>

                    <h2>{slide.title}</h2>

                    <p>Explore the latest styles</p>

                    <span className="fk-fashion-shop-button">
                      Shop Now
                    </span>

                  </div>

                  {slide.fallback && (
                    <img
                      src={slide.fallback}
                      alt=""
                      className="fk-fashion-demo-image"
                    />
                  )}

                </div>
              )}
            </Link>
          );
        })}
      </div>

      <div className="fk-fashion-hero-dots">
        {fashionSlides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            className={
              activeIndex === index
                ? "active"
                : ""
            }
            onClick={() => goToSlide(index)}
            aria-label={`Go to banner ${index + 1}`}
            aria-current={activeIndex === index}
          />
        ))}
      </div>
    </section>
  );
}

/* ==========================================
   FASHION PAGE
========================================== */

/* ==========================================
   FASHION CATEGORY IMAGES
========================================== */

const fashionCategoryImages = import.meta.glob<string>(
  "../assets/fashion/*.{png,jpg,jpeg,webp}",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

const fashionCategoryItems = [
  {
    name: "Wedding store",
    image: "wedding.png",
    query: "wedding",
    fallback: "",
  },
  {
    name: "Winter store",
    image: "winter.png",
    query: "winter",
    fallback: jacket,
  },
  {
    name: "Jackets...",
    image: "men-jackets.png",
    query: "jackets",
    fallback: jacket,
  },
  {
    name: "Kurta sets",
    image: "kurta-sets.png",
    query: "kurta",
    fallback: "",
  },
  {
    name: "Shirts,tees",
    image: "shirts.png",
    query: "shirts",
    fallback: "",
  },
  {
    name: "Jackets",
    image: "women-jackets.png",
    query: "women jackets",
    fallback: "",
  },
  {
    name: "Sports shoes",
    image: "sports-shoes.png",
    query: "sports shoes",
    fallback: sportsShoes,
  },
  {
    name: "Casual shoes",
    image: "casual-shoes.png",
    query: "casual shoes",
    fallback: whiteShoes,
  },
  {
    name: "Watches",
    image: "watches.png",
    query: "watch",
    fallback: "",
  },
  {
    name: "Trolley, Bags",
    image: "trolley.png",
    query: "trolley",
    fallback: trolley,
  },
  {
    name: "Kids Clothings",
    image: "kids.png",
    query: "kids clothing",
    fallback: "",
  },
  {
    name: "Jewellery",
    image: "jewellery.png",
    query: "jewellery",
    fallback: "",
  },
  {
    name: "Backpacks",
    image: "backpacks.png",
    query: "backpack",
    fallback: "",
  },
  {
    name: "Sarees",
    image: "sarees.png",
    query: "saree",
    fallback: "",
  },
  {
    name: "Jeans,trousers",
    image: "jeans.png",
    query: "jeans",
    fallback: "",
  },
  {
    name: "Dresses",
    image: "dresses.png",
    query: "dress",
    fallback: "",
  },
  {
    name: "Kurta pajama",
    image: "kurta-pajama.png",
    query: "kurta pajama",
    fallback: "",
  },
  {
    name: "Kurtis",
    image: "kurtis.png",
    query: "kurti",
    fallback: "",
  },
  {
    name: "Athleisure",
    image: "athleisure.png",
    query: "sportswear",
    fallback: "",
  },
  {
    name: "Women shoes",
    image: "women-shoes.png",
    query: "women shoes",
    fallback: "",
  },
  {
    name: "Track pants",
    image: "track-pants.png",
    query: "track pants",
    fallback: "",
  },
  {
    name: "Nightwear",
    image: "nightwear.png",
    query: "nightwear",
    fallback: "",
  },
];

/* ==========================================
   FASHION TWO ROW CATEGORY SECTION
========================================== */

function FashionCategoryGrid() {
  return (
    <section
      className="fk-fashion-category-section"
      aria-label="Shop fashion categories"
    >
      <div className="fk-fashion-two-row-grid">

        {fashionCategoryItems.map((item) => {
          const image =
            fashionCategoryImages[
              `../assets/fashion/${item.image}`
            ] || item.fallback;

          return (
            <Link
              key={item.image}
              to={`/search?q=${encodeURIComponent(
                item.query
              )}`}
              className="fk-fashion-tile"
              title={item.name}
            >
              <div className="fk-fashion-tile-image">

                {image ? (
                  <img
                    src={image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <span className="fk-fashion-tile-placeholder">
                    {item.name}
                  </span>
                )}

              </div>

              <span className="fk-fashion-tile-name">
                {item.name}
              </span>

            </Link>
          );
        })}

      </div>
    </section>
  );
}

/* ==========================================
   SHOPPING FOR OTHERS
========================================== */

const fashionShoppingImages = import.meta.glob<string>(
  "../assets/fashion/shopping-*.png",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

const fashionShoppingItems = [
  {
    id: 1,
    name: "Men",
    image: "shopping-men.png",
    query: "men",
  },
  {
    id: 2,
    name: "Women",
    image: "shopping-women.png",
    query: "women",
  },
  {
    id: 3,
    name: "Kids",
    image: "shopping-kids.png",
    query: "kids",
  },
];

function FashionShoppingForOthers() {
  return (
    <section className="fk-fashion-shopping">

      <h2 className="fk-fashion-shopping-heading">
        Shopping for others?
      </h2>

      <div className="fk-fashion-shopping-grid">

        {fashionShoppingItems.map((item) => {
          const image =
            fashionShoppingImages[
              `../assets/fashion/${item.image}`
            ];

          return (
            <Link
              key={item.id}
              to={`/search?q=${encodeURIComponent(item.query)}`}
              className="fk-fashion-shopping-card"
              aria-label={`Shop ${item.name} fashion`}
            >

              <div className="fk-fashion-shopping-image">

                {image ? (
                  <img
                    src={image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <span>{item.name}</span>
                )}

              </div>

              <h3>{item.name}</h3>

            </Link>
          );
        })}

      </div>

    </section>
  );
}

/* ==========================================
   FASHION DEALS - ALL FOUR SECTIONS
========================================== */

const fashionDealImages = import.meta.glob<string>(
  "../assets/fashion/deals-*.png",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

function getFashionDealImage(name: string) {
  return (
    fashionDealImages[
      `../assets/fashion/${name}.png`
    ] || ""
  );
}

interface FashionDealItem {
  image: string;
  title: string;
  query: string;
}

const fashionTop50Deals: FashionDealItem[] = [
  {
    image: "deals-top-1",
    title: "Jackets",
    query: "jackets",
  },
  {
    image: "deals-top-2",
    title: "Palazzo sets",
    query: "palazzo",
  },
  {
    image: "deals-top-3",
    title: "Flared dresses",
    query: "dresses",
  },
  {
    image: "deals-top-4",
    title: "Jeans",
    query: "jeans",
  },
  {
    image: "deals-fashion-6",
    title: "Sports shoes",
    query: "sports shoes",
  },
];

const fashionClearanceDeals: FashionDealItem[] = [
  {
    image: "deals-clearance-1",
    title: "Kids shoes",
    query: "kids shoes",
  },
  {
    image: "deals-clearance-2",
    title: "Trendy jeans",
    query: "jeans",
  },
  {
    image: "deals-clearance-3",
    title: "Trendy jewellery",
    query: "jewellery",
  },
  {
    image: "deals-clearance-4",
    title: "Sports shoes",
    query: "sports shoes",
  },
  {
    image: "deals-clearance-5",
    title: "Casual shirts",
    query: "shirts",
  },
  {
    image: "deals-clearance-6",
    title: "Resin jewellery",
    query: "jewellery",
  },
];

const fashionPremiumDeals: FashionDealItem[] = [
  {
    image: "deals-fashion-1",
    title: "Sweatshirts",
    query: "sweatshirts",
  },
  {
    image: "deals-fashion-2",
    title: "Ethnic sets",
    query: "ethnic",
  },
  {
    image: "deals-fashion-3",
    title: "Georgette sets",
    query: "kurta",
  },
  {
    image: "deals-fashion-4",
    title: "Casual shoes",
    query: "casual shoes",
  },
  {
    image: "deals-fashion-5",
    title: "Kids shoes",
    query: "kids shoes",
  },
  {
    image: "deals-fashion-6",
    title: "Sports shoes",
    query: "sports shoes",
  },
];

const fashionLowPriceDeals: FashionDealItem[] = [
  {
    image: "deals-low-1",
    title: "Trendy kurtis",
    query: "kurti",
  },
  {
    image: "deals-low-2",
    title: "Trolley bags",
    query: "trolley",
  },
  {
    image: "deals-low-3",
    title: "Sports shoes",
    query: "sports shoes",
  },
  {
    image: "deals-low-4",
    title: "Tops",
    query: "tops",
  },
  {
    image: "deals-low-5",
    title: "Jeans",
    query: "jeans",
  },
  {
    image: "deals-low-6",
    title: "Travel bags",
    query: "bags",
  },
];

/* ==========================================
   REUSABLE FASHION DEALS CAROUSEL
========================================== */

interface FashionDealCarouselProps {
  title?: string;
  items: FashionDealItem[];
  theme: "white" | "blue" | "orange";
  large?: boolean;
}

function FashionDealCarousel({
  title,
  items,
  theme,
  large = false,
}: FashionDealCarouselProps) {
  const sliderRef = useRef<HTMLDivElement>(null);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [canScrollLeft, setCanScrollLeft] =
    useState(false);
  const [canScrollRight, setCanScrollRight] =
    useState(false);

  useEffect(() => {
    const slider = sliderRef.current;

    if (!slider) return;

    function updateArrows() {
      if (!slider) return;

      setCanScrollLeft(slider.scrollLeft > 5);

      setCanScrollRight(
        slider.scrollLeft + slider.clientWidth <
          slider.scrollWidth - 5
      );
    }

    updateArrows();

    slider.addEventListener("scroll", updateArrows);

    const observer = new ResizeObserver(updateArrows);

    observer.observe(slider);

    return () => {
      slider.removeEventListener(
        "scroll",
        updateArrows
      );

      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (hovered || focused) return;

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      const slider = sliderRef.current;

      if (!slider || document.hidden) return;

      const maxScroll =
        slider.scrollWidth - slider.clientWidth;

      if (maxScroll <= 5) return;

      const card =
        slider.firstElementChild as HTMLElement | null;

      if (!card) return;

      const gap =
        parseFloat(
          window.getComputedStyle(slider).columnGap
        ) || 0;

      if (slider.scrollLeft >= maxScroll - 5) {
        slider.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      } else {
        slider.scrollBy({
          left: card.offsetWidth + gap,
          behavior: "smooth",
        });
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, [hovered, focused]);

  function moveSlider(direction: number) {
    const slider = sliderRef.current;

    if (!slider) return;

    const card =
      slider.firstElementChild as HTMLElement | null;

    if (!card) return;

    const gap =
      parseFloat(
        window.getComputedStyle(slider).columnGap
      ) || 0;

    slider.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <section
      className={`fk-fashion-deal-section
        fk-fashion-deal-${theme}
        ${large ? "fk-fashion-deal-large" : ""}`}
      aria-label={title || "Top fashion deals"}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setFocused(false);
        }
      }}
    >

      {title && (
        <div className="fk-fashion-deal-heading">
          <h2>{title}</h2>
        </div>
      )}

      <div className="fk-fashion-deal-wrapper">

        <div
          className="fk-fashion-deal-slider"
          ref={sliderRef}
        >

          {items.map((item) => {
            const image = getFashionDealImage(
              item.image
            );

            return (
              <Link
                key={item.image}
                to={`/search?q=${encodeURIComponent(
                  item.query
                )}`}
                className="fk-fashion-deal-card"
                title={item.title}
                aria-label={`Shop ${item.title}`}
              >

                {image ? (
                  <img
                    src={image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <div className="fk-fashion-deal-fallback">
                    {item.title}
                  </div>
                )}

              </Link>
            );
          })}

        </div>

        {canScrollLeft && (
          <button
            type="button"
            className="fk-fashion-deal-arrow fk-fashion-deal-prev"
            onClick={() => moveSlider(-1)}
            aria-label="Previous offers"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}

        {canScrollRight && (
          <button
            type="button"
            className="fk-fashion-deal-arrow fk-fashion-deal-next"
            onClick={() => moveSlider(1)}
            aria-label="Next offers"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        )}

      </div>

    </section>
  );
}

/* ==========================================
   COMPLETE FASHION DEALS SECTION
========================================== */

function FashionDealsSections() {
  const banner = getFashionDealImage(
    "deals-banner"
  );

  return (
    <div className="fk-fashion-all-deals">

      {/* 1. Top 50% Deals Banner */}

      <Link
        to="/products?offer=sale"
        className="fk-fashion-top-deals-banner"
        aria-label="Explore fashion sale offers"
      >
        {banner ? (
          <img
            src={banner}
            alt="Top 50% Deals"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="fk-fashion-banner-fallback">
            <h2>Top 50% Deals</h2>
            <span>Shop Now →</span>
          </div>
        )}
      </Link>

      {/* 2. Orange product offers */}

      <FashionDealCarousel
        items={fashionTop50Deals}
        theme="white"
        large
      />

      {/* 3. Last time on sale */}

      <FashionDealCarousel
        title="Last time on sale"
        items={fashionClearanceDeals}
        theme="blue"
      />

      {/* 4. Top deals on fashion */}

      <FashionDealCarousel
        title="Top deals on fashion"
        items={fashionPremiumDeals}
        theme="blue"
      />

      {/* 5. Low prices, high style */}

      <FashionDealCarousel
        title="Low prices, high style"
        items={fashionLowPriceDeals}
        theme="orange"
      />

    </div>
  );
}



export function FashionPage() {
  const fashionProducts = products.filter(
    (product) =>
      product.category.toLowerCase() === "fashion"
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="fk-fashion-landing">

      <main className="fk-fashion-main">

        {/* 1. Fashion banner slider */}

        <FashionBannerSlider />

        {/* 2. Fashion category icons */}

        <FashionCategoryGrid />

        {/* 3. Shopping for others */}

        <FashionShoppingForOthers />

        {/* 4. All new fashion deals sections */}

        <FashionDealsSections />

        {/* 5. Existing dynamic products */}

        <ProductSection
          title="Trending Fashion"
          items={fashionProducts.slice(0, 12)}
          viewAll="/search?q=fashion"
        />

      </main>

     
    </div>
  );
}

/* ==========================================
   ALL CATEGORY LANDING PAGES
========================================== */

interface InternalCategoryConfig {
  title: string;
  subtitle: string;
  color: string;
  secondaryColor: string;
  icon: string;
  aliases: string[];
  categories: string[];
  collections: string[];
  brands: string[];
}

/* ==========================================
   CATEGORY CONFIGURATION
========================================== */

const internalCategoryConfig: Record<
  string,
  InternalCategoryConfig
> = {
  mobiles: {
    title: "Mobiles",
    subtitle: "Discover your next smartphone",
    color: "#1745ed",
    secondaryColor: "#6d9aff",
    icon: "📱",
    aliases: ["mobiles", "mobile", "smartphones"],
    categories: [
      "5G Mobiles",
      "Budget Mobiles",
      "Premium Mobiles",
      "Gaming Phones",
      "Camera Phones",
      "Apple",
      "Samsung",
      "realme",
      "Vivo",
      "OPPO",
      "Motorola",
      "Nothing",
    ],
    collections: [
      "Latest Launches",
      "Premium Smartphones",
      "Budget Smartphones",
    ],
    brands: [
      "Apple",
      "Samsung",
      "realme",
      "Vivo",
      "OPPO",
      "Motorola",
    ],
  },

  electronics: {
    title: "Electronics",
    subtitle: "Upgrade your digital lifestyle",
    color: "#123bbd",
    secondaryColor: "#779bff",
    icon: "💻",
    aliases: ["electronics", "electronic"],
    categories: [
      "Laptops",
      "Headphones",
      "Earbuds",
      "Smart Watches",
      "Tablets",
      "Cameras",
      "Gaming",
      "Monitors",
      "Printers",
      "Speakers",
      "Power Banks",
      "Accessories",
    ],
    collections: [
      "Best of Electronics",
      "Gaming Essentials",
      "Work From Home",
    ],
    brands: [
      "HP",
      "Dell",
      "Lenovo",
      "Apple",
      "Sony",
      "boAt",
    ],
  },

  beauty: {
    title: "Beauty",
    subtitle: "Discover your everyday beauty essentials",
    color: "#b72e72",
    secondaryColor: "#f7a6ce",
    icon: "💄",
    aliases: ["beauty", "personal care"],
    categories: [
      "Makeup",
      "Skincare",
      "Haircare",
      "Perfumes",
      "Lipsticks",
      "Face Wash",
      "Sunscreen",
      "Shampoo",
      "Serums",
      "Body Care",
      "Grooming",
      "Beauty Tools",
    ],
    collections: [
      "Everyday Beauty",
      "Skincare Essentials",
      "Premium Beauty",
    ],
    brands: [
      "Lakme",
      "Maybelline",
      "Mamaearth",
      "Nivea",
      "Dove",
      "LOreal",
    ],
  },

  home: {
    title: "Home",
    subtitle: "Make your home beautiful",
    color: "#ac641c",
    secondaryColor: "#f3bf85",
    icon: "🏠",
    aliases: [
      "home",
      "home essentials",
      "home and kitchen",
    ],
    categories: [
      "Bedsheets",
      "Curtains",
      "Kitchen",
      "Cookware",
      "Dinner Sets",
      "Home Decor",
      "Lighting",
      "Wall Clocks",
      "Storage",
      "Cleaning",
      "Bath Essentials",
      "Cushions",
    ],
    collections: [
      "Beautiful Homes",
      "Kitchen Essentials",
      "Home Makeover",
    ],
    brands: [
      "Milton",
      "Prestige",
      "Cello",
      "Borosil",
      "Pigeon",
      "Home Centre",
    ],
  },

  appliances: {
    title: "Appliances",
    subtitle: "Smart appliances for modern homes",
    color: "#0963a9",
    secondaryColor: "#73d3f7",
    icon: "📺",
    aliases: [
      "appliances",
      "home appliances",
    ],
    categories: [
      "Televisions",
      "Refrigerators",
      "Washing Machines",
      "Air Conditioners",
      "Microwave Ovens",
      "Mixer Grinders",
      "Water Purifiers",
      "Fans",
      "Air Coolers",
      "Irons",
      "Geysers",
      "Vacuum Cleaners",
    ],
    collections: [
      "Smart Home Appliances",
      "Kitchen Appliances",
      "Large Appliances",
    ],
    brands: [
      "Samsung",
      "LG",
      "Whirlpool",
      "IFB",
      "Haier",
      "Bosch",
    ],
  },

  toys: {
    title: "Toys, Baby & Kids",
    subtitle: "A world of fun and learning",
    color: "#7850d5",
    secondaryColor: "#c6b0ff",
    icon: "🧸",
    aliases: [
      "toys",
      "baby",
      "kids",
      "toys baby and kids",
    ],
    categories: [
      "Soft Toys",
      "Remote Cars",
      "Building Blocks",
      "Baby Care",
      "Baby Clothing",
      "School Bags",
      "Educational Toys",
      "Board Games",
      "Dolls",
      "Kids Cycles",
      "Baby Strollers",
      "Diapers",
    ],
    collections: [
      "Fun and Learning",
      "Baby Essentials",
      "Kids Favorites",
    ],
    brands: [
      "LEGO",
      "Funskool",
      "Hot Wheels",
      "Barbie",
      "Mee Mee",
      "Pampers",
    ],
  },

  grocery: {
    title: "Food and Grocery",
    subtitle: "Everyday essentials for your family",
    color: "#248744",
    secondaryColor: "#a8dc8d",
    icon: "🛒",
    aliases: [
      "grocery",
      "food",
      "food and grocery",
    ],
    categories: [
      "Rice",
      "Atta",
      "Cooking Oil",
      "Dal and Pulses",
      "Dry Fruits",
      "Snacks",
      "Biscuits",
      "Tea",
      "Coffee",
      "Beverages",
      "Spices",
      "Household Essentials",
    ],
    collections: [
      "Daily Essentials",
      "Healthy Choices",
      "Family Favorites",
    ],
    brands: [
      "Tata",
      "Aashirvaad",
      "Fortune",
      "Amul",
      "Britannia",
      "Nestle",
    ],
  },

  auto: {
    title: "Auto Accessories",
    subtitle: "Everything for your car and bike",
    color: "#354052",
    secondaryColor: "#8c9db5",
    icon: "🚗",
    aliases: [
      "auto",
      "auto accessories",
      "automotive",
    ],
    categories: [
      "Helmets",
      "Car Covers",
      "Bike Covers",
      "Car Chargers",
      "Car Cleaning",
      "Seat Covers",
      "Engine Oil",
      "Car Lights",
      "Bike Accessories",
      "Tyres",
      "Tools",
      "Car Perfumes",
    ],
    collections: [
      "Ride Essentials",
      "Car Care",
      "Bike Accessories",
    ],
    brands: [
      "Steelbird",
      "Vega",
      "Studds",
      "Bosch",
      "Castrol",
      "Motul",
    ],
  },

  sports: {
    title: "Sports & Fitness",
    subtitle: "Stay active. Stay strong.",
    color: "#e16a14",
    secondaryColor: "#ffc17c",
    icon: "🏏",
    aliases: [
      "sports",
      "fitness",
      "sports and fitness",
    ],
    categories: [
      "Cricket",
      "Football",
      "Badminton",
      "Dumbbells",
      "Yoga Mats",
      "Gym Equipment",
      "Cycling",
      "Running",
      "Fitness Bands",
      "Sports Shoes",
      "Tennis",
      "Swimming",
    ],
    collections: [
      "Fitness Essentials",
      "Outdoor Sports",
      "Home Workout",
    ],
    brands: [
      "Puma",
      "Adidas",
      "Nike",
      "Yonex",
      "Cosco",
      "Nivia",
    ],
  },

  furniture: {
    title: "Furniture",
    subtitle: "Comfort and style for every room",
    color: "#81502c",
    secondaryColor: "#dcb78d",
    icon: "🛋️",
    aliases: ["furniture"],
    categories: [
      "Sofas",
      "Beds",
      "Mattresses",
      "Office Chairs",
      "Dining Tables",
      "Wardrobes",
      "Study Tables",
      "TV Units",
      "Bookshelves",
      "Shoe Racks",
      "Coffee Tables",
      "Recliners",
    ],
    collections: [
      "Living Room",
      "Bedroom Essentials",
      "Work From Home",
    ],
    brands: [
      "Wakefit",
      "Sleepyhead",
      "Godrej",
      "Nilkamal",
      "Durian",
      "HomeTown",
    ],
  },

  books: {
    title: "Books",
    subtitle: "Discover your next great read",
    color: "#376b82",
    secondaryColor: "#a1d3df",
    icon: "📚",
    aliases: ["books", "book", "stationery"],
    categories: [
      "Educational Books",
      "Novels",
      "Competitive Exams",
      "Children Books",
      "Science",
      "Mathematics",
      "History",
      "Business",
      "Self Help",
      "Comics",
      "Notebooks",
      "Stationery",
    ],
    collections: [
      "Bestselling Books",
      "Learning Essentials",
      "Books for Everyone",
    ],
    brands: [
      "Penguin",
      "Oxford",
      "Pearson",
      "Arihant",
      "Oswaal",
      "NCERT",
    ],
  },

  "two-wheelers": {
    title: "2 Wheelers",
    subtitle: "Discover your next ride",
    color: "#193e7d",
    secondaryColor: "#75a5ee",
    icon: "🏍️",
    aliases: [
      "two wheelers",
      "2 wheelers",
      "bikes",
      "scooters",
    ],
    categories: [
      "Motorcycles",
      "Scooters",
      "Electric Scooters",
      "Electric Bikes",
      "Sports Bikes",
      "Commuter Bikes",
      "Helmets",
      "Riding Gear",
      "Bike Accessories",
      "Bike Covers",
      "Bike Care",
      "Spare Parts",
    ],
    collections: [
      "Electric Mobility",
      "Everyday Rides",
      "Riding Essentials",
    ],
    brands: [
      "Hero",
      "Honda",
      "TVS",
      "Bajaj",
      "Yamaha",
      "Ather",
    ],
  },
};

/* ==========================================
   DYNAMIC IMAGE LOADING
========================================== */

const internalCategoryImages =
  import.meta.glob<string>(
    "../assets/categories/**/*.{png,jpg,jpeg,webp}",
    {
      eager: true,
      query: "?url",
      import: "default",
    }
  );

function internalNormalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function internalImageSlug(value: string) {
  return internalNormalize(value)
    .replace(/\s+/g, "-");
}

function getInternalCategoryImage(
  category: string,
  name: string
) {
  const base =
    `../assets/categories/${category}/${name}`;

  const extensions = [
    "png",
    "jpg",
    "jpeg",
    "webp",
  ];

  for (const extension of extensions) {
    const image =
      internalCategoryImages[
        `${base}.${extension}`
      ];

    if (image) return image;
  }

  return "";
}

/* ==========================================
   REUSABLE IMAGE COMPONENT
========================================== */

function InternalCategoryImage({
  src,
  alt,
  fallback,
}: {
  src: string;
  alt: string;
  fallback: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <span
        className="fk-int-image-fallback"
        aria-hidden="true"
      >
        {fallback}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

/* ==========================================
   AUTOMATIC CATEGORY BANNER
========================================== */

function InternalCategoryBanner({
  slug,
  config,
}: {
  slug: string;
  config: InternalCategoryConfig;
}) {
  const sliderRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const banners = [
    {
      title: `Explore ${config.title}`,
      subtitle: config.subtitle,
      image: getInternalCategoryImage(
        slug,
        "banner-1"
      ),
    },
    {
      title: "Discover Top Picks",
      subtitle: `Shop your favorite ${config.title.toLowerCase()}`,
      image: getInternalCategoryImage(
        slug,
        "banner-2"
      ),
    },
    {
      title: "Explore New Collections",
      subtitle: "Find something for everyone",
      image: getInternalCategoryImage(
        slug,
        "banner-3"
      ),
    },
    {
      title: "Shop Your Favorites",
      subtitle: "Explore our product collection",
      image: getInternalCategoryImage(
        slug,
        "banner-4"
      ),
    },
  ];

  function moveTo(index: number) {
    const slider = sliderRef.current;

    if (!slider) return;

    const card = slider.children[
      index
    ] as HTMLElement | undefined;

    if (!card) return;

    slider.scrollTo({
      left: card.offsetLeft,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "instant"
        : "smooth",
    });

    setActive(index);
  }

  useEffect(() => {
    if (hovered || focused) return;

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      const slider = sliderRef.current;

      if (!slider || document.hidden) return;

      const firstCard =
        slider.firstElementChild as HTMLElement;

      if (!firstCard) return;

      const maxScroll =
        slider.scrollWidth -
        slider.clientWidth;

      const gap =
        parseFloat(
          getComputedStyle(slider).columnGap
        ) || 0;

      if (slider.scrollLeft >= maxScroll - 5) {
        slider.scrollTo({
          left: 0,
          behavior: "smooth",
        });

        setActive(0);
      } else {
        slider.scrollBy({
          left: firstCard.offsetWidth + gap,
          behavior: "smooth",
        });
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, [hovered, focused]);

  return (
    <section
      className="fk-int-banner-section"
      aria-label={`${config.title} promotions`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setFocused(false);
        }
      }}
    >
      <div
        className="fk-int-banner-slider"
        ref={sliderRef}
        onScroll={() => {
          const slider = sliderRef.current;
          if (!slider) return;

          const first =
            slider.firstElementChild as HTMLElement;

          if (!first) return;

          const gap =
            parseFloat(
              getComputedStyle(slider).columnGap
            ) || 0;

          setActive(
            Math.min(
              banners.length - 1,
              Math.round(
                slider.scrollLeft /
                  (first.offsetWidth + gap)
              )
            )
          );
        }}
      >
        {banners.map((banner, index) => (
          <Link
            key={index}
            to={`/category/${slug}/products`}
            className="fk-int-banner-card"
            style={{
              background: `linear-gradient(
                120deg,
                ${config.color},
                ${config.secondaryColor}
              )`,
            }}
          >
            {banner.image ? (
              <img
                src={banner.image}
                alt={banner.title}
                loading={index < 2 ? "eager" : "lazy"}
                decoding="async"
              />
            ) : (
              <div className="fk-int-banner-content">
                <div>
                  <span className="fk-int-banner-label">
                    SHOP NOW
                  </span>

                  <h2>{banner.title}</h2>

                  <p>{banner.subtitle}</p>

                  <span className="fk-int-banner-button">
                    Explore Now →
                  </span>
                </div>

                <span className="fk-int-banner-icon">
                  {config.icon}
                </span>
              </div>
            )}
          </Link>
        ))}
      </div>

      <div className="fk-int-banner-dots">
        {banners.map((_, index) => (
          <button
            key={index}
            type="button"
            className={
              active === index ? "active" : ""
            }
            aria-label={`Show banner ${index + 1}`}
            onClick={() => moveTo(index)}
          />
        ))}
      </div>
    </section>
  );
}

/* ==========================================
   CATEGORY IMAGE ICONS
========================================== */

function InternalCategoryGrid({
  slug,
  config,
}: {
  slug: string;
  config: InternalCategoryConfig;
}) {
  return (
    <section className="fk-int-category-section">
      <div className="fk-int-category-grid">
        {config.categories.map((name) => (
          <Link
            key={name}
            to={`/category/${slug}/products?q=${encodeURIComponent(name)}`}
            className="fk-int-category-tile"
          >
            <div className="fk-int-category-image">
              <InternalCategoryImage
                src={getInternalCategoryImage(
                  slug,
                  internalImageSlug(name)
                )}
                alt={name}
                fallback={config.icon}
              />
            </div>

            <span>{name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ==========================================
   SHOPPING COLLECTIONS
========================================== */

function InternalShoppingCollections({
  slug,
  config,
}: {
  slug: string;
  config: InternalCategoryConfig;
}) {
  return (
    <section className="fk-int-section">
      <h2 className="fk-int-heading">
        Shop by collection
      </h2>

      <div className="fk-int-collection-grid">
        {config.collections.map(
          (collection, index) => (
            <Link
              key={collection}
              to={`/category/${slug}/products`}
              className="fk-int-collection-card"
            >
              <div
                className="fk-int-collection-image"
                style={{
                  background: `linear-gradient(
                    135deg,
                    ${config.secondaryColor},
                    ${config.color}
                  )`,
                }}
              >
                <InternalCategoryImage
                  src={getInternalCategoryImage(
                    slug,
                    `collection-${index + 1}`
                  )}
                  alt={collection}
                  fallback={config.icon}
                />
              </div>

              <h3>{collection}</h3>
            </Link>
          )
        )}
      </div>
    </section>
  );
}

/* ==========================================
   SHOP BY BRAND
========================================== */

function InternalBrandSection({
  slug,
  config,
}: {
  slug: string;
  config: InternalCategoryConfig;
}) {
  return (
    <section className="fk-int-section">
      <h2 className="fk-int-heading">
        Shop by brand
      </h2>

      <div className="fk-int-brand-grid">
        {config.brands.map((brand) => {
          const image =
            getInternalCategoryImage(
              slug,
              `brand-${internalImageSlug(brand)}`
            );

          return (
            <Link
              key={brand}
              to={`/category/${slug}/products?brand=${encodeURIComponent(brand)}`}
              className="fk-int-brand-card"
            >
              {image ? (
                <img
                  src={image}
                  alt={brand}
                  loading="lazy"
                />
              ) : (
                <strong>{brand}</strong>
              )}

              <span>Explore →</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/* ==========================================
   DYNAMIC PRODUCT DEALS
========================================== */

type InternalProduct =
  (typeof products)[number];

function InternalProductDeals({
  title,
  items,
  slug,
  color,
}: {
  title: string;
  items: InternalProduct[];
  slug: string;
  color: string;
}) {
  const sliderRef = useRef<HTMLDivElement>(null);

  function move(direction: number) {
    const slider = sliderRef.current;

    if (!slider) return;

    slider.scrollBy({
      left: direction * 350,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "instant"
        : "smooth",
    });
  }

  if (items.length === 0) return null;

  return (
    <section
      className="fk-int-deals"
      style={{
        backgroundColor: color,
      }}
    >
      <div className="fk-int-deals-heading">
        <h2>{title}</h2>

        <Link
          to={`/category/${slug}/products`}
        >
          View All →
        </Link>
      </div>

      <div className="fk-int-deals-wrapper">
        <div
          className="fk-int-deals-slider"
          ref={sliderRef}
        >
          {items.map((product) => {
            const discount =
              product.originalPrice > 0
                ? Math.max(
                    0,
                    Math.round(
                      ((product.originalPrice -
                        product.price) /
                        product.originalPrice) *
                        100
                    )
                  )
                : 0;

            return (
              <Link
                key={product.id}
                to={`/product/${product.id}`}
                className="fk-int-deal-card"
              >
                <div className="fk-int-deal-image">
                  <InternalCategoryImage
                    src={product.image}
                    alt={product.name}
                    fallback="🛍️"
                  />
                </div>

                <div className="fk-int-deal-offer">
                  {discount > 0
                    ? `${discount}% Off`
                    : "Explore Now"}
                </div>

                <div className="fk-int-deal-info">
                  <h3>{product.name}</h3>

                  <strong>
                    ₹{product.price.toLocaleString(
                      "en-IN"
                    )}
                  </strong>

                  {product.originalPrice >
                    product.price && (
                    <del>
                      ₹{product.originalPrice.toLocaleString(
                        "en-IN"
                      )}
                    </del>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {items.length > 3 && (
          <>
            <button
              type="button"
              className="fk-int-arrow fk-int-prev"
              onClick={() => move(-1)}
              aria-label="Previous products"
            >
              ‹
            </button>

            <button
              type="button"
              className="fk-int-arrow fk-int-next"
              onClick={() => move(1)}
              aria-label="Next products"
            >
              ›
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/* ==========================================
   COMPLETE CATEGORY PAGE CONTENT
========================================== */

function InternalCategoryContent({
  slug,
  config,
}: {
  slug: string;
  config: InternalCategoryConfig;
}) {
  const categoryProducts = products.filter(
    (product) =>
      config.aliases.some(
        (alias) =>
          internalNormalize(product.category) ===
          internalNormalize(alias)
      )
  );

  const topDeals = [...categoryProducts].sort(
    (a, b) => {
      const discountA =
        a.originalPrice > 0
          ? 1 - a.price / a.originalPrice
          : 0;

      const discountB =
        b.originalPrice > 0
          ? 1 - b.price / b.originalPrice
          : 0;

      return discountB - discountA;
    }
  );

  const trendingProducts = [
    ...categoryProducts,
  ].sort((a, b) => b.rating - a.rating);

  const affordableProducts = [
    ...categoryProducts,
  ].sort((a, b) => a.price - b.price);

  const saleBanner = getInternalCategoryImage(
    slug,
    "sale-banner"
  );

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [slug]);

  return (
    <div className="fk-int-page">
      <main className="fk-int-main">

        {/* 1. Category banner */}

        <InternalCategoryBanner
          slug={slug}
          config={config}
        />

        {/* 2. Category image icons */}

        <InternalCategoryGrid
          slug={slug}
          config={config}
        />

        {/* 3. Shopping collections */}

        <InternalShoppingCollections
          slug={slug}
          config={config}
        />

        {/* 4. Promotional sale banner */}

        <Link
          to={`/category/${slug}/products?offer=sale`}
          className="fk-int-sale-banner"
          style={{
            background: `linear-gradient(
              120deg,
              ${config.color},
              ${config.secondaryColor}
            )`,
          }}
        >
          {saleBanner ? (
            <img
              src={saleBanner}
              alt={`${config.title} sale`}
              loading="lazy"
            />
          ) : (
            <>
              <div>
                <span>EXPLORE OUR COLLECTION</span>

                <h2>
                  Top Deals on {config.title}
                </h2>

                <p>
                  Discover products and offers
                </p>
              </div>

              <span className="fk-int-sale-arrow">
                →
              </span>
            </>
          )}
        </Link>

        {/* 5. Top deals */}

        <InternalProductDeals
          title={`Top deals on ${config.title}`}
          items={topDeals.slice(0, 12)}
          slug={slug}
          color={config.color}
        />

        {/* 6. Shop by brand */}

        <InternalBrandSection
          slug={slug}
          config={config}
        />

        {/* 7. Trending products */}

        <InternalProductDeals
          title="Trending products"
          items={trendingProducts.slice(0, 12)}
          slug={slug}
          color="#1239ec"
        />

        {/* 8. Budget products */}

        <InternalProductDeals
          title="Budget-friendly picks"
          items={affordableProducts.slice(0, 12)}
          slug={slug}
          color="#ff6500"
        />

        {/* 9. Recommended products */}

        {categoryProducts.length > 0 ? (
          <ProductSection
            title={`Recommended ${config.title}`}
            items={categoryProducts.slice(0, 12)}
            viewAll={`/category/${slug}/products`}
          />
        ) : (
          <div className="fk-int-empty">
            <span>{config.icon}</span>

            <h2>
              Explore {config.title}
            </h2>

            <p>
              Products will appear here when
              they are added to the catalog.
            </p>

            <Link to="/products">
              Browse all products
            </Link>
          </div>
        )}

      </main>

     
    </div>
  );
}

/* ==========================================
   MAIN CATEGORY ROUTE COMPONENT
========================================== */

export function CategoryLandingPage() {
  const { category = "" } = useParams();

  const slug = category.toLowerCase();

  if (slug === "fashion") {
    return <FashionPage />;
  }

  const config = internalCategoryConfig[slug];

  if (!config) {
    return (
      <div className="fk-int-empty">
        <h2>Category not found</h2>

        <p>
          Please select another category.
        </p>

        <Link to="/">
          Back to homepage
        </Link>
      </div>
    );
  }

  return (
    <InternalCategoryContent
      key={slug}
      slug={slug}
      config={config}
    />
  );
}
