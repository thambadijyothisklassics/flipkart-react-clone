import {
  getCurrentUser,
  logoutDemoUser,
} from "../pages/Login";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
  KeyboardEvent,
} from "react";

import {
  Search,
  CircleUserRound,
  ShoppingCart,
  ChevronDown,
  ChevronRight,
  MapPin,
  Plane,
  Menu,
  X,
  Package,
  Heart,
  Bell,
  Headphones,
  Store,
  History,
  TrendingUp,
  ArrowUpLeft,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { products } from "../data/products";

import "../styles/navbar.css";

// ========================================
// SEARCH CONFIGURATION
// ========================================

const RECENT_SEARCH_KEY = "flipkartRecentSearches";

const popularSearches = [
  "Mobiles",
  "Electronics",
  "Laptop",
  "Shoes",
  "Headphones",
  "Smart Watch",
];

function normalize(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[\s_-]+/g, " ");
}

function getRecentSearches(): string[] {
  try {
    const saved = JSON.parse(
      localStorage.getItem(RECENT_SEARCH_KEY) || "[]"
    );

    return Array.isArray(saved)
      ? saved
          .filter(
            (item): item is string =>
              typeof item === "string"
          )
          .slice(0, 6)
      : [];
  } catch {
    return [];
  }
}

// ========================================
// MAIN NAVBAR
// ========================================

// ========================================
// MODULE 24 - DYNAMIC CART COUNT
// ========================================

const NAVBAR_CART_KEY = "flipkart-cart";

function getNavbarCartCount(): number {

  try {

    const storedCart = localStorage.getItem(
      NAVBAR_CART_KEY
    );

    if (!storedCart) {
      return 0;
    }

    const cartItems = JSON.parse(storedCart);

    if (!Array.isArray(cartItems)) {
      return 0;
    }

    return cartItems.reduce((total, item) => {

      const quantity = Number(item?.quantity);

      if (
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        return total;
      }

      return total + Math.floor(quantity);

    }, 0);

  } catch {

    return 0;

  }

}

export default function Navbar() {

  // ========================================
  // DYNAMIC CART COUNT STATE
  // ========================================

  const [cartCount, setCartCount] =
    useState<number>(getNavbarCartCount);

  // ========================================
  // AUTOMATIC CART COUNT UPDATES
  // ========================================

  useEffect(() => {

    function updateCartCount() {

      setCartCount(getNavbarCartCount());

    }

    function handleStorage(event: StorageEvent) {

      if (
        event.key === NAVBAR_CART_KEY ||
        event.key === null
      ) {

        updateCartCount();

      }

    }

    updateCartCount();

    window.addEventListener(
      "cart-updated",
      updateCartCount
    );

    window.addEventListener(
      "storage",
      handleStorage
    );

    window.addEventListener(
      "focus",
      updateCartCount
    );

    return () => {

      window.removeEventListener(
        "cart-updated",
        updateCartCount
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );

      window.removeEventListener(
        "focus",
        updateCartCount
      );

    };

  }, []);

  const navigate = useNavigate();

  const searchRef = useRef<HTMLDivElement>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  // AUTHENTICATION

  const [currentUser, setCurrentUser] =
    useState(getCurrentUser);

  // SEARCH STATES

  const [search, setSearch] = useState("");

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [activeSuggestion, setActiveSuggestion] =
    useState(-1);

  const [recentSearches, setRecentSearches] =
    useState<string[]>(getRecentSearches);

  // NAVIGATION STATES

  const [dropdown, setDropdown] = useState("");

  const [mobileOpen, setMobileOpen] =
    useState(false);

  // LOCATION STATES

  const [locationOpen, setLocationOpen] =
    useState(false);

  const [pincode, setPincode] = useState("");

  const [location, setLocation] = useState(
    () => localStorage.getItem("deliveryLocation") || ""
  );

  const [locationError, setLocationError] =
    useState("");

  // ========================================
  // AUTHENTICATION SYNCHRONIZATION
  // ========================================

  useEffect(() => {
    function syncAuth() {
      setCurrentUser(getCurrentUser());
    }

    window.addEventListener(
      "auth-updated",
      syncAuth
    );

    window.addEventListener(
      "storage",
      syncAuth
    );

    window.addEventListener(
      "focus",
      syncAuth
    );

    return () => {
      window.removeEventListener(
        "auth-updated",
        syncAuth
      );

      window.removeEventListener(
        "storage",
        syncAuth
      );

      window.removeEventListener(
        "focus",
        syncAuth
      );
    };
  }, []);

  // ========================================
  // LOGOUT
  // ========================================

  function handleLogout() {
    logoutDemoUser();

    setCurrentUser(null);

    setDropdown("");

    setMobileOpen(false);

    setSearchOpen(false);

    navigate("/login");
  }

  // ========================================
  // DYNAMIC SEARCH SUGGESTIONS
  // ========================================

  const suggestions = useMemo(() => {
    const query = normalize(search);

    if (!query) {
      return Array.from(
        new Set([
          ...recentSearches,
          ...popularSearches,
        ])
      ).slice(0, 8);
    }

    const matchingProducts = products
      .filter((product) => {
        const searchableText = normalize(
          `${product.name} ${product.title} ${product.category}`
        );

        return searchableText.includes(query);
      })
      .map((product) => product.name);

    const matchingCategories = products
      .map((product) => product.category)
      .filter((category) =>
        normalize(category).includes(query)
      );

    return Array.from(
      new Set([
        ...matchingProducts,
        ...matchingCategories,
      ])
    ).slice(0, 8);
  }, [search, recentSearches]);

  // ========================================
  // CLOSE DROPDOWNS
  // ========================================

  useEffect(() => {
    function handleEscape(
      event: globalThis.KeyboardEvent
    ) {
      if (event.key === "Escape") {
        setDropdown("");
        setLocationOpen(false);
        setMobileOpen(false);
        setSearchOpen(false);
        setActiveSuggestion(-1);
      }
    }

    function handleOutsideClick(
      event: MouseEvent
    ) {
      if (
        searchRef.current &&
        !searchRef.current.contains(
          event.target as Node
        )
      ) {
        setSearchOpen(false);
        setActiveSuggestion(-1);
      }
    }

    window.addEventListener(
      "keydown",
      handleEscape
    );

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );

      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // ========================================
  // RECENT SEARCHES
  // ========================================

  function saveRecentSearch(value: string) {
    const updated = [
      value,
      ...recentSearches.filter(
        (item) =>
          normalize(item) !== normalize(value)
      ),
    ].slice(0, 6);

    setRecentSearches(updated);

    localStorage.setItem(
      RECENT_SEARCH_KEY,
      JSON.stringify(updated)
    );
  }

  function clearRecentSearches() {
    setRecentSearches([]);

    localStorage.removeItem(
      RECENT_SEARCH_KEY
    );

    setActiveSuggestion(-1);
  }

  // ========================================
  // SUBMIT SEARCH
  // ========================================

  function submitSearch(value: string) {
    const keyword = value.trim();

    if (!keyword) return;

    saveRecentSearch(keyword);

    setSearch(keyword);

    setSearchOpen(false);

    setActiveSuggestion(-1);

    setDropdown("");

    setMobileOpen(false);

    inputRef.current?.blur();

    navigate(
      `/search?q=${encodeURIComponent(keyword)}`
    );
  }

  function handleSearch(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      searchOpen &&
      activeSuggestion >= 0 &&
      suggestions[activeSuggestion]
    ) {
      submitSearch(
        suggestions[activeSuggestion]
      );

      return;
    }

    submitSearch(search);
  }

  // ========================================
  // KEYBOARD NAVIGATION
  // ========================================

  function handleSearchKeyDown(
    event: KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      setSearchOpen(true);

      if (suggestions.length > 0) {
        setActiveSuggestion(
          (previous) =>
            (previous + 1) % suggestions.length
        );
      }
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setSearchOpen(true);

      if (suggestions.length > 0) {
        setActiveSuggestion((previous) =>
          previous <= 0
            ? suggestions.length - 1
            : previous - 1
        );
      }
    }

    if (
      event.key === "Escape" ||
      event.key === "Tab"
    ) {
      setSearchOpen(false);
      setActiveSuggestion(-1);
    }
  }

  // ========================================
  // CLEAR SEARCH
  // ========================================

  function clearSearch() {
    setSearch("");

    setActiveSuggestion(-1);

    setSearchOpen(true);

    inputRef.current?.focus();
  }

  // ========================================
  // DELIVERY LOCATION
  // ========================================

  function saveLocation() {
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      setLocationError(
        "Please enter a valid 6-digit PIN code."
      );

      return;
    }

    localStorage.setItem(
      "deliveryLocation",
      pincode
    );

    setLocation(pincode);

    setLocationOpen(false);

    setLocationError("");
  }

  // ========================================
  // NAVBAR DROPDOWNS
  // ========================================

  function toggleDropdown(name: string) {
    setSearchOpen(false);

    setDropdown((current) =>
      current === name ? "" : name
    );
  }

  // ========================================
  // NAVBAR UI
  // ========================================

  return (
    <>
      <header className="fk-navbar">
        <div className="fk-navbar-container">

          {/* TOP ROW */}

          <div className="fk-top-row">

            {/* BRAND TABS */}

            <div className="fk-brand-tabs">
              <Link
                to="/"
                className="fk-brand-tab active"
                onClick={() => {
                  setSearch("");
                  setSearchOpen(false);
                  setDropdown("");
                  setMobileOpen(false);
                }}
              >
                <span className="fk-brand-symbol">
                  f
                </span>

                <span>Flipkart</span>
              </Link>

              <Link
                to="/travel"
                className="fk-brand-tab travel"
              >
                <Plane size={25} />

                <span>Travel</span>
              </Link>
            </div>

            {/* DELIVERY LOCATION */}

            <button
              type="button"
              className="fk-location-button"
              onClick={() => {
                setPincode(location);
                setLocationError("");
                setLocationOpen(true);
                setSearchOpen(false);
                setDropdown("");
              }}
            >
              <MapPin size={23} />

              <span className="fk-location-text">
                <small>
                  {location
                    ? `Deliver to ${location}`
                    : "Location not set"}
                </small>

                <strong>
                  Select delivery location
                </strong>
              </span>

              <ChevronRight size={17} />
            </button>

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              className="fk-mobile-toggle"
              onClick={() =>
                setMobileOpen((previous) => !previous)
              }
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X /> : <Menu />}
            </button>
          </div>

          {/* MAIN ROW */}

          <div className="fk-main-row">

            {/* SEARCH WRAPPER */}

            <div
              ref={searchRef}
              className="fk-search-wrapper"
            >
              <form
                className={`fk-search ${
                  searchOpen
                    ? "fk-search-active"
                    : ""
                }`}
                onSubmit={handleSearch}
                role="search"
              >
                <button
                  type="submit"
                  aria-label="Search"
                  className="fk-search-submit"
                >
                  <Search size={23} />
                </button>

                <input
                  ref={inputRef}
                  type="text"
                  value={search}
                  autoComplete="off"
                  placeholder="Search for Products, Brands and More"
                  aria-label="Search products"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={searchOpen}
                  aria-controls={
                    searchOpen
                      ? "fk-search-suggestions"
                      : undefined
                  }
                  aria-activedescendant={
                    searchOpen &&
                    activeSuggestion >= 0 &&
                    suggestions[activeSuggestion]
                      ? `fk-search-option-${activeSuggestion}`
                      : undefined
                  }
                  onFocus={() => {
                    setSearchOpen(true);
                    setDropdown("");
                  }}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSearchOpen(true);
                    setActiveSuggestion(-1);
                  }}
                  onKeyDown={handleSearchKeyDown}
                />

                {search && (
                  <button
                    type="button"
                    className="fk-search-clear"
                    aria-label="Clear search"
                    onClick={clearSearch}
                  >
                    <X size={19} />
                  </button>
                )}
              </form>

              {/* SEARCH SUGGESTIONS */}

              {searchOpen && (
                <div className="fk-search-dropdown">

                  <div className="fk-search-dropdown-heading">
                    <span>
                      {search.trim()
                        ? "Search Suggestions"
                        : recentSearches.length > 0
                        ? "Recent Searches"
                        : "Popular Searches"}
                    </span>

                    {!search.trim() &&
                      recentSearches.length > 0 && (
                        <button
                          type="button"
                          onClick={clearRecentSearches}
                        >
                          Clear
                        </button>
                      )}
                  </div>

                  <div
                    id="fk-search-suggestions"
                    role="listbox"
                    aria-label="Search suggestions"
                    className="fk-search-suggestion-list"
                  >
                    {suggestions.map(
                      (item, index) => {
                        const isRecent =
                          !search.trim() &&
                          recentSearches.includes(item);

                        return (
                          <div
                            key={item}
                            id={`fk-search-option-${index}`}
                            role="option"
                            aria-selected={
                              activeSuggestion === index
                            }
                            className={`fk-search-suggestion ${
                              activeSuggestion === index
                                ? "fk-suggestion-active"
                                : ""
                            }`}
                            onMouseEnter={() =>
                              setActiveSuggestion(index)
                            }
                            onMouseDown={(event) =>
                              event.preventDefault()
                            }
                            onClick={() =>
                              submitSearch(item)
                            }
                          >
                            <span className="fk-suggestion-icon">
                              {isRecent ? (
                                <History size={18} />
                              ) : search.trim() ? (
                                <Search size={18} />
                              ) : (
                                <TrendingUp size={18} />
                              )}
                            </span>

                            <span className="fk-suggestion-text">
                              {item}
                            </span>

                            <ArrowUpLeft
                              size={17}
                              className="fk-suggestion-arrow"
                            />
                          </div>
                        );
                      }
                    )}
                  </div>

                  {/* NO RESULTS */}

                  {suggestions.length === 0 && (
                    <div className="fk-search-no-results">
                      <Search size={24} />

                      <p>
                        No matching suggestions
                      </p>

                      <small>
                        Press Enter to search for
                        "{search}"
                      </small>
                    </div>
                  )}

                  {/* SEARCH ALL RESULTS */}

                  {search.trim() && (
                    <button
                      type="button"
                      className="fk-search-all-results"
                      onClick={() =>
                        submitSearch(search)
                      }
                    >
                      <Search size={17} />

                      <span>
                        Search for "{search}"
                      </span>

                      <ChevronRight size={17} />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT NAVBAR ACTIONS */}

            <div className="fk-actions">

              {/* LOGIN DROPDOWN */}

              <div className="fk-dropdown-wrapper">
                <button
                  type="button"
                  className="fk-action-button"
                  onClick={() =>
                    toggleDropdown("login")
                  }
                  aria-expanded={
                    dropdown === "login"
                  }
                >
                  <CircleUserRound size={24} />

                  <span>
                    {currentUser
                      ? currentUser.name.split(" ")[0]
                      : "Login"}
                  </span>

                  <ChevronDown size={15} />
                </button>

                {dropdown === "login" && (
                  <div className="fk-dropdown fk29-login-dropdown">

                    {currentUser ? (
                      <div className="fk-dropdown-heading">
                        <span>
                          Hello, {currentUser.name}
                        </span>
                      </div>
                    ) : (
                      <div className="fk-dropdown-heading">
                        <span>
                          New customer?
                        </span>

                        <Link
                          to="/register"
                          onClick={() =>
                            setDropdown("")
                          }
                        >
                          Sign Up
                        </Link>
                      </div>
                    )}

                    {!currentUser && (
                      <Link
                        to="/login"
                        onClick={() =>
                          setDropdown("")
                        }
                      >
                        <CircleUserRound size={18} />

                        Login
                      </Link>
                    )}

                    <Link
                      to="/profile"
                      onClick={() =>
                        setDropdown("")
                      }
                    >
                      <CircleUserRound size={18} />

                      My Profile
                    </Link>

                    <Link
                      to="/orders"
                      onClick={() =>
                        setDropdown("")
                      }
                    >
                      <Package size={18} />

                      Orders
                    </Link>

                    <Link
                      to="/wishlist"
                      onClick={() =>
                        setDropdown("")
                      }
                    >
                      <Heart size={18} />

                      Wishlist
                    </Link>

                    <Link
  to="/cart"
  className="fk24-cart-link"
  aria-label={`Cart, ${cartCount} items`}
>

  <span className="fk24-cart-icon-wrapper">

    <ShoppingCart size={24} />

    {cartCount > 0 && (

      <span className="fk24-cart-count">
        {cartCount > 99 ? "99+" : cartCount}
      </span>

    )}

  </span>

  <span>Cart</span>

</Link>

                    {currentUser && (
                      <button
                        type="button"
                        className="fk-auth-navbar-logout"
                        onClick={handleLogout}
                      >
                        Logout
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* MORE DROPDOWN */}

              <div className="fk-dropdown-wrapper">
                <button
                  type="button"
                  className="fk-action-button"
                  onClick={() =>
                    toggleDropdown("more")
                  }
                  aria-expanded={
                    dropdown === "more"
                  }
                >
                  <span>More</span>

                  <ChevronDown size={15} />
                </button>

                {dropdown === "more" && (
                  <div className="fk-dropdown fk29-more-dropdown">
                    <Link
                      to="/notifications"
                      onClick={() =>
                        setDropdown("")
                      }
                    >
                      <Bell size={18} />

                      Notifications
                    </Link>

                    <Link
                      to="/support"
                      onClick={() =>
                        setDropdown("")
                      }
                    >
                      <Headphones size={18} />

                      Customer Support
                    </Link>

                    <Link
                      to="/seller"
                      onClick={() =>
                        setDropdown("")
                      }
                    >
                      <Store size={18} />

                      Become a Seller
                    </Link>
                  </div>
                )}
              </div>

              {/* CART */}

              <Link
                to="/cart"
                className="fk-action-button"
                onClick={() => {
                  setSearchOpen(false);
                  setDropdown("");
                  setMobileOpen(false);
                }}
              >
                <ShoppingCart size={25} />

                <span>Cart</span>
              </Link>
            </div>
          </div>

          {/* MOBILE NAVIGATION */}

          {mobileOpen && (
            <div className="fk-mobile-menu">

              {currentUser ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() =>
                      setMobileOpen(false)
                    }
                  >
                    <CircleUserRound size={19} />

                    {currentUser.name}
                  </Link>

                  <button
                    type="button"
                    className="fk-auth-navbar-logout"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() =>
                      setMobileOpen(false)
                    }
                  >
                    <CircleUserRound size={19} />

                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() =>
                      setMobileOpen(false)
                    }
                  >
                    Sign Up
                  </Link>
                </>
              )}

              <Link
                to="/orders"
                onClick={() =>
                  setMobileOpen(false)
                }
              >
                <Package size={19} />

                My Orders
              </Link>

              <Link
                to="/wishlist"
                onClick={() =>
                  setMobileOpen(false)
                }
              >
                <Heart size={19} />

                Wishlist
              </Link>

              <Link
                to="/cart"
                onClick={() =>
                  setMobileOpen(false)
                }
              >
                <ShoppingCart size={19} />

                My Cart
              </Link>

              <Link
                to="/notifications"
                onClick={() =>
                  setMobileOpen(false)
                }
              >
                <Bell size={19} />

                Notifications
              </Link>

              <Link
                to="/support"
                onClick={() =>
                  setMobileOpen(false)
                }
              >
                <Headphones size={19} />

                Customer Support
              </Link>

              <Link
                to="/seller"
                onClick={() =>
                  setMobileOpen(false)
                }
              >
                <Store size={19} />

                Become a Seller
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* DELIVERY LOCATION MODAL */}

      {locationOpen && (
        <div
          className="fk-modal-overlay"
          onClick={() =>
            setLocationOpen(false)
          }
        >
          <div
            className="fk-location-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Select delivery location"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <button
              type="button"
              className="fk-modal-close"
              onClick={() =>
                setLocationOpen(false)
              }
              aria-label="Close"
            >
              <X size={23} />
            </button>

            <MapPin
              size={36}
              color="#2874f0"
            />

            <h2>
              Select delivery location
            </h2>

            <p>
              Enter your PIN code to set your
              preferred location.
            </p>

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter PIN code"
              aria-label="Delivery PIN code"
              value={pincode}
              onChange={(event) => {
                setPincode(
                  event.target.value.replace(
                    /\D/g,
                    ""
                  )
                );

                setLocationError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  saveLocation();
                }
              }}
            />

            {locationError && (
              <p className="fk-error">
                {locationError}
              </p>
            )}

            <button
              type="button"
              className="fk-primary-button"
              onClick={saveLocation}
            >
              Save Location
            </button>
          </div>
        </div>
      )}
    </>
  );
}