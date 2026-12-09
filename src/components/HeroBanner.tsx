
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

// ==========================================
// LOAD EXISTING BANNER IMAGES
// ==========================================

const bannerFiles = import.meta.glob<string>(
  "../assets/banner-*.{png,jpg,jpeg,webp}",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

// ==========================================
// BANNER LINKS
// ==========================================

const bannerLinks: Record<number, string> = {
  1: "/search?q=trolley",
  2: "/category/fashion",
  3: "/category/mobiles",
  4: "/category/electronics",
  5: "/category/mobiles",
  6: "/category/mobiles",
  7: "/category/mobiles",
  8: "/category/mobiles",
  9: "/category/fashion",
  10: "/category/electronics",
  11: "/search?q=headphones",
  12: "/category/electronics",
};

// ==========================================
// PREPARE BANNERS
// ==========================================

const banners = Object.entries(bannerFiles)
  .map(([path, image]) => {
    const id = Number(
      path.match(/banner-(\d+)/i)?.[1] || 0
    );

    return {
      id,
      image,
      title: `Shopping offer ${id}`,
      link: bannerLinks[id] || "/products",
    };
  })
  .filter((banner) => banner.id > 0)
  .sort((a, b) => a.id - b.id);

// ==========================================
// MAIN HERO BANNER
// ==========================================

export default function HeroBanner() {
  const sliderRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] =
    useState(0);

  const [positions, setPositions] =
    useState<number[]>([0]);

  const [hovered, setHovered] =
    useState(false);

  const [focused, setFocused] =
    useState(false);

  const [paused, setPaused] =
    useState(false);

  const [pageHidden, setPageHidden] =
    useState(() => document.hidden);

  const [reducedMotion, setReducedMotion] =
    useState(() =>
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    );

  // ========================================
  // CALCULATE BANNER SCROLL POSITIONS
  // ========================================

  useEffect(() => {
    const slider = sliderRef.current;

    if (!slider) return;

    function calculatePositions() {
      if (!slider) return;

      const cards = Array.from(
        slider.querySelectorAll<HTMLElement>(
          ".fk28-hero-card"
        )
      );

      if (!cards.length) return;

      const maxScroll = Math.max(
        0,
        slider.scrollWidth - slider.clientWidth
      );

      const firstOffset = cards[0].offsetLeft;

      const nextPositions = cards.map((card) =>
        Math.min(
          card.offsetLeft - firstOffset,
          maxScroll
        )
      );

      const uniquePositions = [
        ...new Set(
          nextPositions.map((position) =>
            Math.round(position)
          )
        ),
      ];

      setPositions(uniquePositions);

      let closestIndex = 0;

      uniquePositions.forEach((position, index) => {
        if (
          Math.abs(position - slider.scrollLeft) <
          Math.abs(
            uniquePositions[closestIndex] -
              slider.scrollLeft
          )
        ) {
          closestIndex = index;
        }
      });

      setActiveIndex(closestIndex);
    }

    calculatePositions();

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(calculatePositions)
        : null;

    observer?.observe(slider);

    window.addEventListener(
      "resize",
      calculatePositions
    );

    return () => {
      observer?.disconnect();

      window.removeEventListener(
        "resize",
        calculatePositions
      );
    };
  }, []);

  // ========================================
  // BACKGROUND TAB OPTIMIZATION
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
  // REDUCED MOTION SUPPORT
  // ========================================

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    function handleChange() {
      setReducedMotion(media.matches);
    }

    media.addEventListener("change", handleChange);

    return () => {
      media.removeEventListener(
        "change",
        handleChange
      );
    };
  }, []);

  // ========================================
  // UPDATE ACTIVE INDICATOR
  // ========================================

  useEffect(() => {
    const slider = sliderRef.current;

    if (!slider) return;

    let animationFrame = 0;

    function handleScroll() {
      if (animationFrame) return;

      animationFrame =
        window.requestAnimationFrame(() => {
          animationFrame = 0;

          if (!slider) return;

          let closestIndex = 0;

          positions.forEach((position, index) => {
            if (
              Math.abs(
                position - slider.scrollLeft
              ) <
              Math.abs(
                positions[closestIndex] -
                  slider.scrollLeft
              )
            ) {
              closestIndex = index;
            }
          });

          setActiveIndex(closestIndex);
        });
    }

    slider.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      slider.removeEventListener(
        "scroll",
        handleScroll
      );

      if (animationFrame) {
        window.cancelAnimationFrame(
          animationFrame
        );
      }
    };
  }, [positions]);

  // ========================================
  // AUTOMATIC BANNER SCROLLING
  // ========================================

  useEffect(() => {
    if (
      positions.length <= 1 ||
      hovered ||
      focused ||
      paused ||
      pageHidden ||
      reducedMotion
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      const slider = sliderRef.current;

      if (!slider) return;

      let closestIndex = 0;

      positions.forEach((position, index) => {
        if (
          Math.abs(position - slider.scrollLeft) <
          Math.abs(
            positions[closestIndex] -
              slider.scrollLeft
          )
        ) {
          closestIndex = index;
        }
      });

      const nextIndex =
        (closestIndex + 1) % positions.length;

      slider.scrollTo({
        left: positions[nextIndex],
        behavior:
          nextIndex === 0 ? "auto" : "smooth",
      });
    }, 4000);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    positions,
    hovered,
    focused,
    paused,
    pageHidden,
    reducedMotion,
  ]);

  // ========================================
  // MANUAL INDICATOR NAVIGATION
  // ========================================

  function goToBanner(index: number) {
    sliderRef.current?.scrollTo({
      left: positions[index],
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  if (!banners.length) {
    return null;
  }

  // ========================================
  // HERO BANNER DESIGN
  // ========================================

  return (
    <section
      className="fk28-hero"
      aria-label="Shopping offers"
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
      {/* Banner Slider */}

      <div
        className="fk28-hero-slider"
        ref={sliderRef}
      >
        {banners.map((banner, index) => (
          <Link
            key={banner.id}
            to={banner.link}
            className="fk28-hero-card"
          >
            <img
              src={banner.image}
              alt={banner.title}
              loading={
                index < 3 ? "eager" : "lazy"
              }
              fetchPriority={
                index === 0 ? "high" : "auto"
              }
              decoding="async"
              draggable={false}
            />
          </Link>
        ))}
      </div>

      {/* Bottom Indicators */}

      {positions.length > 1 && (
        <div className="fk28-hero-controls">

          <div className="fk28-hero-dots">

            {positions.map((position, index) => (
              <button
                key={position}
                type="button"
                className={
                  `fk28-hero-dot ${
                    activeIndex === index
                      ? "active"
                      : ""
                  }`
                }
                onClick={() => goToBanner(index)}
                aria-label={`Show banner group ${index + 1}`}
                aria-current={
                  activeIndex === index
                    ? "true"
                    : undefined
                }
              />
            ))}

          </div>

          {!reducedMotion && (
            <button
              type="button"
              className="fk28-hero-pause"
              onClick={() =>
                setPaused((previous) => !previous)
              }
              aria-label={
                paused
                  ? "Play slideshow"
                  : "Pause slideshow"
              }
            >
              {paused ? "▶" : "Ⅱ"}
            </button>
          )}

        </div>
      )}

    </section>
  );
}
