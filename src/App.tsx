
import { lazy, Suspense, useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

/* Common components */

import Navbar from "./components/Navbar";
import CategoryMenu from "./components/CategoryMenu";
import Footer from "./components/Footer";

/* Homepage and category pages */

import Home, {
  CategoryLandingPage,
} from "./pages/Home";

import Login from "./pages/Login";

/* Lazy loading pages */

const Products = lazy(
  () => import("./pages/Products")
);

const ProductDetails = lazy(
  () => import("./pages/ProductDetails")
);

const Cart = lazy(
  () => import("./pages/Cart")
);

const Checkout = lazy(
  () => import("./pages/Checkout")
);

const Register = lazy(
  () => import("./pages/Register")
);

const Wishlist = lazy(
  () => import("./pages/Wishlist")
);

const Profile = lazy(
  () => import("./pages/Profile")
);

const MyOrders = lazy(
  () => import("./pages/MyOrders")
);

/* ==========================================
   GLOBAL HORIZONTAL SCROLLING
   ALL WEBSITE PAGES
========================================== */

function useGlobalHorizontalScroll() {

  useEffect(() => {

    let activeSlider: HTMLElement | null = null;

    let startX = 0;

    let startY = 0;

    let startScrollLeft = 0;

    let isDragging = false;

    let suppressClick = false;

    /* Find scrollable banner or product row */

    function findSlider(
      target: EventTarget | null
    ): HTMLElement | null {

      if (!(target instanceof Element)) {
        return null;
      }

      let element: Element | null = target;

      while (
        element &&
        element !== document.body &&
        element !== document.documentElement
      ) {

        if (element instanceof HTMLElement) {

          const style =
            window.getComputedStyle(element);

          const canScroll =
            element.scrollWidth >
              element.clientWidth + 5 &&
            (
              style.overflowX === "auto" ||
              style.overflowX === "scroll"
            );

          if (canScroll) {
            return element;
          }

        }

        element = element.parentElement;

      }

      return null;

    }

    /* ======================================
       MOUSE WHEEL MOVEMENT
    ====================================== */

    function handleWheel(event: WheelEvent) {

      // Preserve browser zoom

      if (event.ctrlKey) return;

      if (
        event.target instanceof Element &&
        event.target.closest(
          "input, textarea, select, [contenteditable='true']"
        )
      ) {
        return;
      }

      const slider = findSlider(event.target);

      if (!slider) return;

      const multiplier =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? slider.clientWidth
            : 1;

      const delta =
        (
          Math.abs(event.deltaX) >
          Math.abs(event.deltaY)
            ? event.deltaX
            : event.deltaY
        ) * multiplier;

      const maxScroll =
        slider.scrollWidth -
        slider.clientWidth;

      const nextScroll = Math.max(
        0,
        Math.min(
          maxScroll,
          slider.scrollLeft + delta
        )
      );

      // Allow normal page scrolling
      // when the slider reaches its edge

      if (
        Math.abs(
          nextScroll - slider.scrollLeft
        ) < 0.5
      ) {
        return;
      }

      event.preventDefault();

      event.stopPropagation();

      slider.scrollLeft = nextScroll;

    }

    /* ======================================
       MOUSE DRAG START
    ====================================== */

    function handleMouseDown(
      event: MouseEvent
    ) {

      suppressClick = false;

      if (event.button !== 0) return;

      if (
        event.target instanceof Element &&
        event.target.closest(
          "button, input, select, textarea, [contenteditable='true']"
        )
      ) {
        return;
      }

      const slider = findSlider(event.target);

      if (!slider) return;

      activeSlider = slider;

      startX = event.clientX;

      startY = event.clientY;

      startScrollLeft = slider.scrollLeft;

      isDragging = false;

    }

    /* ======================================
       MOVE BANNERS LEFT AND RIGHT
    ====================================== */

    function handleMouseMove(
      event: MouseEvent
    ) {

      if (!activeSlider) return;

      if (event.buttons !== 1) {

        handleMouseUp();

        return;

      }

      const distanceX =
        event.clientX - startX;

      const distanceY =
        event.clientY - startY;

      if (!isDragging) {

        if (Math.abs(distanceX) < 6) {
          return;
        }

        if (
          Math.abs(distanceY) >
          Math.abs(distanceX)
        ) {

          handleMouseUp();

          return;

        }

      }

      isDragging = true;

      suppressClick = true;

      activeSlider.classList.add(
        "fk-global-dragging"
      );

      event.preventDefault();

      activeSlider.scrollLeft =
        startScrollLeft - distanceX;

    }

    /* ======================================
       STOP MOUSE DRAGGING
    ====================================== */

    function handleMouseUp() {

      if (activeSlider) {

        activeSlider.classList.remove(
          "fk-global-dragging"
        );

      }

      activeSlider = null;

      isDragging = false;

    }

    /* Prevent accidental product navigation
       while dragging */

    function handleClick(event: MouseEvent) {

      if (suppressClick && event.detail !== 0) {

        event.preventDefault();

        event.stopPropagation();

        suppressClick = false;

      }

    }

    /* Prevent browser image dragging */

    function handleDragStart(
      event: DragEvent
    ) {

      if (findSlider(event.target)) {

        event.preventDefault();

      }

    }

    /* ======================================
       GLOBAL EVENT LISTENERS
    ====================================== */

    document.addEventListener(
      "wheel",
      handleWheel,
      {
        passive: false,
        capture: true,
      }
    );

    document.addEventListener(
      "mousedown",
      handleMouseDown
    );

    document.addEventListener(
      "mousemove",
      handleMouseMove
    );

    document.addEventListener(
      "mouseup",
      handleMouseUp
    );

    document.addEventListener(
      "click",
      handleClick,
      true
    );

    document.addEventListener(
      "dragstart",
      handleDragStart
    );

    window.addEventListener(
      "blur",
      handleMouseUp
    );

    /* Cleanup event listeners */

    return () => {

      handleMouseUp();

      document.removeEventListener(
        "wheel",
        handleWheel,
        true
      );

      document.removeEventListener(
        "mousedown",
        handleMouseDown
      );

      document.removeEventListener(
        "mousemove",
        handleMouseMove
      );

      document.removeEventListener(
        "mouseup",
        handleMouseUp
      );

      document.removeEventListener(
        "click",
        handleClick,
        true
      );

      document.removeEventListener(
        "dragstart",
        handleDragStart
      );

      window.removeEventListener(
        "blur",
        handleMouseUp
      );

    };

  }, []);

}

/* ==========================================
   LOADING SCREEN
========================================== */

function PageLoading() {

  return (

    <div className="fk-int-page-loading">

      <div className="fk-int-loading-spinner" />

      <p>Loading...</p>

    </div>

  );

}

/* ==========================================
   COMMON WEBSITE LAYOUT
========================================== */

function WebsiteLayout() {

  const location = useLocation();

  const pathname = location.pathname;

  const showCategoryMenu =
    pathname === "/" ||
    pathname === "/products" ||
    pathname === "/search" ||
    pathname.startsWith("/category/");

  return (

    <div className="fk-global-website">

      {/* COMMON NAVBAR */}

      <div className="fk-global-sticky-header">

        <Navbar />

        {showCategoryMenu && (

          <CategoryMenu />

        )}

      </div>

      {/* DYNAMIC PAGE CONTENT */}

      <div className="fk-global-page-content">

        <Suspense fallback={<PageLoading />}>

          <Routes>

            {/* Homepage */}

            <Route
              path="/"
              element={<Home />}
            />

            {/* All category landing pages */}

            <Route
              path="/category/:category"
              element={
                <CategoryLandingPage />
              }
            />

            {/* Category product listing */}

            <Route
              path="/category/:category/products"
              element={<Products />}
            />

            {/* All products */}

            <Route
              path="/products"
              element={<Products />}
            />

            {/* Search */}

            <Route
              path="/search"
              element={<Products />}
            />

            {/* Product details */}

            <Route
              path="/product/:id"
              element={<ProductDetails />}
            />

            {/* Login */}

            <Route
              path="/login"
              element={<Login />}
            />

            {/* Registration */}

            <Route
              path="/register"
              element={<Register />}
            />

            {/* Cart */}

            <Route
              path="/cart"
              element={<Cart />}
            />

            {/* Checkout */}

            <Route
              path="/checkout"
              element={<Checkout />}
            />

            {/* Wishlist */}

            <Route
              path="/wishlist"
              element={<Wishlist />}
            />

            {/* Profile */}

            <Route
              path="/profile"
              element={<Profile />}
            />

            {/* My Orders */}

            <Route
              path="/orders"
              element={<MyOrders />}
            />

            {/* Page not found */}

            <Route
              path="*"
              element={

                <div className="fk-int-empty">

                  <h1>404</h1>

                  <h2>Page not found</h2>

                  <Link to="/">
                    Back to Homepage
                  </Link>

                </div>

              }
            />

          </Routes>

        </Suspense>

      </div>

      {/* COMMON FOOTER - ALL PAGES */}

      <div className="fk-global-footer">

        <Footer />

      </div>

    </div>

  );

}

/* ==========================================
   MAIN APPLICATION
========================================== */

export default function App() {

  /* Enable global horizontal movement */

  useGlobalHorizontalScroll();

  return (

    <BrowserRouter>

      <WebsiteLayout />

    </BrowserRouter>

  );

}
