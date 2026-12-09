
import { useMemo, useState } from "react";

import {
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  X,
  Package,
  
} from "lucide-react";

import ProductCard from "../components/ProductCard";
import { products } from "../data/products";

// ========================================
// PRODUCT TYPES
// ========================================

type Product = (typeof products)[number];

type SelectedFilters = Record<string, string[]>;

// ========================================
// NORMALIZE TEXT
// ========================================

function normalize(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[\s_-]+/g, " ");
}

// ========================================
// PRODUCT INFORMATION
// ========================================

function getProductInfo(product: Product) {

  const data =
    product as unknown as Record<string, unknown>;

  return {
    name: String(data.name ?? data.title ?? ""),
    category: String(data.category ?? ""),
    subcategory: String(data.subcategory ?? ""),
    brand: String(data.brand ?? ""),
    price: Number(data.price ?? 0),

    originalPrice: Number(
      data.originalPrice ??
      data.oldPrice ??
      data.mrp ??
      data.price ??
      0
    ),

    description: String(data.description ?? ""),
    rating: Number(data.rating ?? 0),

    sizes: Array.isArray(data.sizes)
      ? data.sizes.map(String)
      : data.size
        ? [String(data.size)]
        : [],

    color: String(data.color ?? ""),
    fabric: String(data.fabric ?? ""),
    sleeve: String(data.sleeve ?? ""),
    gender: String(data.gender ?? ""),
    occasion: String(data.occasion ?? ""),
    pattern: String(data.pattern ?? ""),
    hooded: String(data.hooded ?? ""),
    type: String(data.type ?? ""),
    reversible: String(data.reversible ?? ""),
    pack: String(data.pack ?? ""),
    country: String(data.countryOfOrigin ?? ""),
    offer: String(data.offer ?? ""),
  };
}

// ========================================
// DISCOUNT CALCULATION
// ========================================

function getDiscount(product: Product) {

  const info = getProductInfo(product);

  if (
    info.originalPrice <= 0 ||
    info.originalPrice <= info.price
  ) {
    return 0;
  }

  return Math.round(
    ((info.originalPrice - info.price) /
      info.originalPrice) * 100
  );
}

// ========================================
// CURRENCY FORMAT
// ========================================

function formatPrice(value: number) {
  return `â‚¹${value.toLocaleString("en-IN")}`;
}

// ========================================
// FILTER GROUPS
// ========================================

const attributeGroups = [
  "BRAND",
  "SUBCATEGORY",
  "GENDER",
  "SIZE",
  "COLOR",
  "FABRIC",
  "SLEEVE",
  "OCCASION",
  "PATTERN",
  "HOODED",
  "TYPE",
  "REVERSIBLE",
  "PACK OF",
  "COUNTRY OF ORIGIN",
  "OFFERS",
];

// ========================================
// PRODUCT FILTER VALUES
// ========================================

function getFilterValues(
  product: Product,
  group: string
): string[] {

  const info = getProductInfo(product);

  switch (group) {

    case "BRAND":
      return [info.brand];

    case "SUBCATEGORY":
      return [info.subcategory];

    case "SIZE":
      return info.sizes;

    case "COLOR":
      return [info.color];

    case "FABRIC":
      return [info.fabric];

    case "SLEEVE":
      return [info.sleeve];

    case "GENDER":
      return [info.gender];

    case "OCCASION":
      return [info.occasion];

    case "PATTERN":
      return [info.pattern];

    case "HOODED":
      return [info.hooded];

    case "TYPE":
      return [info.type];

    case "REVERSIBLE":
      return [info.reversible];

    case "PACK OF":
      return [info.pack];

    case "COUNTRY OF ORIGIN":
      return [info.country];

    case "OFFERS":
      return [info.offer];

    default:
      return [];
  }
}

// ========================================
// CATEGORY ALIASES
// ========================================

const categoryAliases: Record<string, string[]> = {
  "home and furniture": ["home", "furniture"],
  "home & furniture": ["home", "furniture"],
  "toys baby and kids": ["toys"],
  "toys, baby & kids": ["toys"],
  "baby & kids": ["toys"],
  "food and grocery": ["grocery"],
  "auto accessories": ["auto"],
  "sports & fitness": ["sports"],
  "sports and fitness": ["sports"],
  "2 wheelers": ["two wheelers"],
  "tvs & appliances": ["appliances"],
  "men": ["fashion"],
  "women": ["fashion"],
};

// ========================================
// CATEGORY MATCHING
// ========================================

function matchesCategory(
  product: Product,
  category: string
) {

  const info = getProductInfo(product);

  const value = normalize(category);

  if (
    !value ||
    value === "all" ||
    value === "for you" ||
    value === "offers"
  ) {
    return true;
  }

  if (value === "jackets") {
    return /jacket/i.test(
      `${info.name} ${info.subcategory}`
    );
  }

  const aliases =
    categoryAliases[value] || [value];

  return (
    aliases.includes(normalize(info.category)) ||
    aliases.includes(normalize(info.subcategory))
  );
}

// ========================================
// SEARCH MATCHING
// ========================================

function matchesSearch(
  product: Product,
  query: string
) {

  if (!query.trim()) return true;

  const info = getProductInfo(product);

  const searchableText = normalize(
    `${info.name}
     ${info.brand}
     ${info.category}
     ${info.subcategory}
     ${info.description}
     ${info.gender}
     ${info.color}
     ${info.fabric}
     ${info.type}
     ${info.sizes.join(" ")}`
  );

  const words = normalize(query)
    .split(" ")
    .filter(Boolean);

  return words.every((word) => {

    if (searchableText.includes(word)) {
      return true;
    }

    // Support simple singular/plural searches.
    if (word.length > 3 && word.endsWith("s")) {
      return searchableText.includes(
        word.slice(0, -1)
      );
    }

    return false;
  });
}

// ========================================
// SORTING OPTIONS
// ========================================

const sortingOptions = [
  ["default", "Popularity"],
  ["low", "Price: Low to High"],
  ["high", "Price: High to Low"],
  ["rating", "Customer Rating"],
  ["discount", "Highest Discount"],
  ["name", "Name: A to Z"],
  ["newest", "Newest First"],
];

// ========================================
// MAIN PRODUCT LISTING
// ========================================

// ========================================
// MAIN PRODUCT LISTING
// ========================================

function ProductListing({
  category,
  query,
  isSale,
}: {
  category: string;
  query: string;
  isSale: boolean;
}) {

  // MODULE 21 - BRAND FILTERING

  const [brandSearchParams] = useSearchParams();

  const selectedBrandFromUrl =
    brandSearchParams.get("brand")?.trim() || "";



  // ========================================
  // FILTER STATES
  // ========================================

  const [sort, setSort] = useState("default");

  const [minPrice, setMinPrice] = useState(0);

  const [maxPrice, setMaxPrice] = useState(0);

  const [minRating, setMinRating] = useState(0);

  const [minDiscount, setMinDiscount] =
    useState(0);

  const [showFilters, setShowFilters] =
    useState(false);

  const [brandSearch, setBrandSearch] =
    useState("");

  const [selectedFilters, setSelectedFilters] =
    useState<SelectedFilters>({});

  const [openFilters, setOpenFilters] =
    useState<string[]>([
      "PRICE",
      "BRAND",
      "CUSTOMER RATINGS",
      "DISCOUNT",
    ]);

  // ========================================
  // JACKET PAGE DETECTION
  // ========================================

  const isJacketsPage =
    /jacket/i.test(category) ||
    /jacket/i.test(query);

  
// ========================================
// BASE PRODUCT CATALOG
// ========================================

const baseProducts = useMemo(() => {

  return products.filter((product) => {

    // MODULE 21 - EXACT BRAND FILTERING

    if (
      selectedBrandFromUrl &&
      String(product.brand || "")
        .trim()
        .toLowerCase() !==
        selectedBrandFromUrl.toLowerCase()
    ) {
      return false;
    }

    // EXISTING CATEGORY, SEARCH AND SALE FILTERS

    return (
      matchesCategory(product, category) &&
      matchesSearch(product, query) &&
      (!isSale || getDiscount(product) >= 30)
    );

  });

}, [
  category,
  query,
  isSale,
  selectedBrandFromUrl,
]);


  // ========================================
  // AVAILABLE CATEGORIES
  // ========================================

  const categories = useMemo(() => {

    return Array.from(
      new Set(
        products
          .map((product) =>
            getProductInfo(product).category
          )
          .filter(Boolean)
      )
    ).sort();

  }, []);

  // ========================================
  // DYNAMIC PRICE LIMIT
  // ========================================

  const priceLimit = Math.max(
    1000,
    Math.ceil(
      Math.max(
        0,
        ...baseProducts.map(
          (product) =>
            getProductInfo(product).price
        )
      ) / 100
    ) * 100
  );

  const priceOptions = Array.from(
    new Set([
      0,
      200,
      500,
      1000,
      1500,
      2000,
      5000,
      10000,
      25000,
      50000,
      100000,
      priceLimit,
      minPrice,
      maxPrice,
    ])
  )
    .filter((price) => price <= priceLimit)
    .sort((a, b) => a - b);

  // ========================================
  // DYNAMIC FILTER OPTIONS
  // ========================================

  const availableOptions = useMemo(() => {

    const result: Record<string, string[]> = {};

    attributeGroups.forEach((group) => {

      result[group] = Array.from(
        new Set(
          baseProducts.flatMap((product) =>
            getFilterValues(product, group)
          )
        )
      )
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));

    });

    return result;

  }, [baseProducts]);

  const visibleGroups = [
    "PRICE",
    "BRAND",
    "CUSTOMER RATINGS",
    "DISCOUNT",
    ...attributeGroups.filter(
      (group) => group !== "BRAND"
    ),
  ].filter((group) => {

    return (
      group === "PRICE" ||
      group === "CUSTOMER RATINGS" ||
      group === "DISCOUNT" ||
      (availableOptions[group]?.length || 0) > 0
    );

  });

  // ========================================
  // TOGGLE FILTER GROUP
  // ========================================

  function toggleFilterGroup(group: string) {

    setOpenFilters((previous) =>
      previous.includes(group)
        ? previous.filter(
            (item) => item !== group
          )
        : [...previous, group]
    );
  }

  // ========================================
  // TOGGLE FILTER OPTION
  // ========================================

  function toggleOption(
    group: string,
    option: string
  ) {

    setSelectedFilters((previous) => {

      const current = previous[group] || [];

      const updated = current.includes(option)
        ? current.filter(
            (item) => item !== option
          )
        : [...current, option];

      return {
        ...previous,
        [group]: updated,
      };

    });
  }

  // ========================================
  // CLEAR ALL FILTERS
  // ========================================

  function clearFilters() {

    setSelectedFilters({});
    setMinPrice(0);
    setMaxPrice(0);
    setMinRating(0);
    setMinDiscount(0);
    setBrandSearch("");
    setSort("default");
  }

  // ========================================
  // FILTER PRODUCTS
  // ========================================

  const filteredProducts = useMemo(() => {

    const result = baseProducts.filter(
      (product) => {

        const info = getProductInfo(product);

        const matchesPrice =
          info.price >= minPrice &&
          (
            maxPrice === 0 ||
            info.price <= maxPrice
          );

        const matchesRating =
          info.rating >= minRating;

        const matchesDiscount =
          getDiscount(product) >= minDiscount;

        const matchesAttributes =
          Object.entries(selectedFilters).every(
            ([group, options]) => {

              if (options.length === 0) {
                return true;
              }

              const values =
                getFilterValues(product, group);

              return values.some((value) =>
                options.includes(value)
              );

            }
          );

        return (
          matchesPrice &&
          matchesRating &&
          matchesDiscount &&
          matchesAttributes
        );

      }
    );

    // PRICE LOW TO HIGH

    if (sort === "low") {

      result.sort(
        (a, b) =>
          getProductInfo(a).price -
          getProductInfo(b).price
      );

    }

    // PRICE HIGH TO LOW

    if (sort === "high") {

      result.sort(
        (a, b) =>
          getProductInfo(b).price -
          getProductInfo(a).price
      );

    }

    // CUSTOMER RATING

    if (sort === "rating") {

      result.sort(
        (a, b) =>
          getProductInfo(b).rating -
          getProductInfo(a).rating
      );

    }

    // HIGHEST DISCOUNT

    if (sort === "discount") {

      result.sort(
        (a, b) =>
          getDiscount(b) - getDiscount(a)
      );

    }

    // PRODUCT NAME

    if (sort === "name") {

      result.sort((a, b) =>
        getProductInfo(a).name.localeCompare(
          getProductInfo(b).name
        )
      );

    }

    // NEWEST CATALOG ENTRIES

    if (sort === "newest") {

      result.sort(
        (a, b) =>
          Number(b.id) - Number(a.id)
      );

    }

    return result;

  }, [
    baseProducts,
    minPrice,
    maxPrice,
    minRating,
    minDiscount,
    selectedFilters,
    sort,
  ]);

  // ========================================
  // ACTIVE FILTER CHIPS
  // ========================================

  const activeFilters = Object.entries(
    selectedFilters
  ).flatMap(([group, options]) =>
    options.map((option) => ({
      group,
      option,
    }))
  );

  const filterCount =
    activeFilters.length +
    Number(minPrice > 0) +
    Number(maxPrice > 0) +
    Number(minRating > 0) +
    Number(minDiscount > 0);

  // ========================================
  // DYNAMIC PRICE HISTOGRAM
  // ========================================

  const histogram = useMemo(() => {

    const bins = Array(12).fill(0) as number[];

    baseProducts.forEach((product) => {

      const price = getProductInfo(product).price;

      const index = Math.min(
        11,
        Math.max(
          0,
          Math.floor((price / priceLimit) * 12)
        )
      );

      bins[index] += 1;

    });

    const highest = Math.max(1, ...bins);

    return bins.map((count) =>
      (count / highest) * 100
    );

  }, [baseProducts, priceLimit]);

  // ========================================
  // DYNAMIC PAGE TITLE
  // ========================================

  const heading = isJacketsPage
    ? isSale
      ? "Men's Jackets - Sale Offers"
      : query
        ? `Search results for "${query}"`
        : "Men's Jackets"
    : isSale && !query && !category
      ? "Top Sale Deals"
      : query
        ? `Search results for "${query}"`
        : category && normalize(category) !== "offers"
          ? category
              .replace(/-/g, " ")
              .replace(/\b\w/g, (letter) =>
                letter.toUpperCase()
              )
          : isSale
            ? "Top Sale Deals"
            : "All Products";

  const saleQuery = isSale
    ? "?offer=sale"
    : "";

  // ========================================
  // PAGE UI
  // ========================================

  return (

    <main className="fk-advanced-products">

     {/* CATEGORY NAVIGATION */}



      {/* MOBILE FILTER TOOLBAR */}

      <div className="fk-advanced-mobile-toolbar">

        <button
          type="button"
          onClick={() => setShowFilters(true)}
          aria-expanded={showFilters}
          aria-controls="advanced-filter-sidebar"
        >

          <SlidersHorizontal size={18} />

          Filters

          {filterCount > 0 && (

            <span className="fk-filter-count">
              {filterCount}
            </span>

          )}

        </button>

        <select
          value={sort}
          onChange={(event) =>
            setSort(event.target.value)
          }
          aria-label="Sort products"
        >

          {sortingOptions.map(([value, label]) => (

            <option key={value} value={value}>
              {label}
            </option>

          ))}

        </select>

      </div>

      {/* MOBILE FILTER OVERLAY */}

      {showFilters && (

        <button
          type="button"
          className="fk-advanced-overlay"
          onClick={() => setShowFilters(false)}
          aria-label="Close filters"
        />

      )}

      <div className="fk-advanced-layout">

        {/* =====================================
            FILTER SIDEBAR
        ===================================== */}

        <aside
          id="advanced-filter-sidebar"
          className={`fk-advanced-sidebar ${
            showFilters
              ? "fk-advanced-sidebar-open"
              : ""
          }`}
        >

          <div className="fk-advanced-filter-header">

            <h2>Filters</h2>

            <button
              type="button"
              onClick={clearFilters}
            >
              CLEAR ALL
            </button>

            <button
              type="button"
              className="fk-advanced-close"
              onClick={() => setShowFilters(false)}
              aria-label="Close filters"
            >

              <X size={21} />

            </button>

          </div>

          {/* CATEGORY FILTER */}

          <div className="fk-advanced-filter-group">

            <h3>CATEGORIES</h3>

            <div className="fk-advanced-category-list">

              <Link
                to="/products"
                className={
                  !category && !isSale
                    ? "active"
                    : ""
                }
              >
                All Products
              </Link>

              <Link
                to="/products?offer=sale"
                className={isSale ? "active" : ""}
              >
                Sale Offers
              </Link>

              {categories.map((item) => (

                <Link
                  key={item}
                  to={`/category/${encodeURIComponent(
                    normalize(item).replace(/ /g, "-")
                  )}${saleQuery}`}
                  className={
                    normalize(category) === normalize(item)
                      ? "active"
                      : ""
                  }
                >
                  {item}
                </Link>

              ))}

              <Link
                to={`/category/jackets${saleQuery}`}
                className={
                  isJacketsPage ? "active" : ""
                }
              >
                Men's Jackets
              </Link>

            </div>

          </div>

          {/* ACTIVE SALE FILTER */}

          {isSale && (

            <div className="fk-advanced-filter-group">

              <h3>SALE OFFERS</h3>

              <p className="fk-advanced-sale-label">
                âœ“ 30% or more
              </p>

              <Link
                className="fk-remove-sale"
                to={
                  category &&
                  normalize(category) !== "offers"
                    ? `/category/${encodeURIComponent(category)}${
                        query
                          ? `?q=${encodeURIComponent(query)}`
                          : ""
                      }`
                    : query
                      ? `/search?q=${encodeURIComponent(query)}`
                      : "/products"
                }
              >
                Remove Sale Filter
              </Link>

            </div>

          )}

          {/* DYNAMIC FILTER GROUPS */}

          {visibleGroups.map((group) => (

            <div
              className="fk-advanced-filter-group"
              key={group}
            >

              <button
                type="button"
                className="fk-advanced-filter-toggle"
                onClick={() =>
                  toggleFilterGroup(group)
                }
                aria-expanded={
                  openFilters.includes(group)
                }
              >

                <span>{group}</span>

                <ChevronDown
                  size={15}
                  className={
                    openFilters.includes(group)
                      ? "rotated"
                      : ""
                  }
                />

              </button>

              {openFilters.includes(group) && (

                <div className="fk-advanced-filter-options">

                  {/* PRICE FILTER */}

                  {group === "PRICE" ? (

                    <>

                      <div
                        className="fk-advanced-histogram"
                        aria-hidden="true"
                      >

                        {histogram.map((height, index) => (

                          <span
                            key={index}
                            style={{
                              height: `${Math.max(3, height)}%`,
                            }}
                          />

                        ))}

                      </div>

                      <input
                        className="fk-advanced-price-range"
                        type="range"
                        min={0}
                        max={priceLimit}
                        step={100}
                        value={maxPrice || priceLimit}
                        aria-label="Maximum product price"
                        onChange={(event) => {

                          const value = Number(
                            event.target.value
                          );

                          setMaxPrice(
                            value === priceLimit
                              ? 0
                              : Math.max(1, value)
                          );

                          if (minPrice > value) {
                            setMinPrice(value);
                          }

                        }}
                      />

                      <div className="fk-advanced-price-selects">

                        <select
                          value={minPrice}
                          aria-label="Minimum price"
                          onChange={(event) => {

                            const value = Number(
                              event.target.value
                            );

                            setMinPrice(value);

                            if (
                              maxPrice > 0 &&
                              value > maxPrice
                            ) {
                              setMaxPrice(value);
                            }

                          }}
                        >

                          {priceOptions.map((value) => (

                            <option
                              key={value}
                              value={value}
                            >

                              {value === 0
                                ? "Min"
                                : formatPrice(value)}

                            </option>

                          ))}

                        </select>

                        <span>to</span>

                        <select
                          value={maxPrice}
                          aria-label="Maximum price"
                          onChange={(event) => {

                            const value = Number(
                              event.target.value
                            );

                            setMaxPrice(value);

                            if (
                              value > 0 &&
                              minPrice > value
                            ) {
                              setMinPrice(value);
                            }

                          }}
                        >

                          {priceOptions.map((value) => (

                            <option
                              key={value}
                              value={value}
                            >

                              {value === 0
                                ? "Max"
                                : formatPrice(value)}

                            </option>

                          ))}

                        </select>

                      </div>

                      <p className="fk-advanced-price-text">

                        {formatPrice(minPrice)}

                        {" - "}

                        {formatPrice(maxPrice || priceLimit)}

                      </p>

                    </>

                  ) : group === "CUSTOMER RATINGS" ? (

                    <>

                      {[4, 3, 2, 1].map((rating) => (

                        <label key={rating}>

                          <input
                            type="checkbox"
                            checked={minRating === rating}
                            onChange={() =>
                              setMinRating(
                                minRating === rating
                                  ? 0
                                  : rating
                              )
                            }
                          />

                          <span>
                            {rating}â˜… & above
                          </span>

                        </label>

                      ))}

                    </>

                  ) : group === "DISCOUNT" ? (

                    <>

                      {[70, 60, 50, 40, 30, 20, 10].map(
                        (discount) => (

                          <label key={discount}>

                            <input
                              type="checkbox"
                              checked={
                                minDiscount === discount
                              }
                              onChange={() =>
                                setMinDiscount(
                                  minDiscount === discount
                                    ? 0
                                    : discount
                                )
                              }
                            />

                            <span>
                              {discount}% or more
                            </span>

                          </label>

                        )
                      )}

                    </>

                  ) : (

                    <>

                      {/* SEARCH BRANDS */}

                      {group === "BRAND" && (

                        <div className="fk-advanced-brand-search">

                          <Search size={15} />

                          <input
                            type="text"
                            placeholder="Search Brand"
                            value={brandSearch}
                            aria-label="Search brands"
                            onChange={(event) =>
                              setBrandSearch(
                                event.target.value
                              )
                            }
                          />

                        </div>

                      )}

                      {/* ATTRIBUTE OPTIONS */}

                      <div className="fk-advanced-option-list">

                        {(availableOptions[group] || [])
                          .filter((option) =>
                            group !== "BRAND" ||
                            normalize(option).includes(
                              normalize(brandSearch)
                            )
                          )
                          .map((option) => (

                            <label key={option}>

                              <input
                                type="checkbox"
                                checked={
                                  selectedFilters[group]
                                    ?.includes(option) ?? false
                                }
                                onChange={() =>
                                  toggleOption(group, option)
                                }
                              />

                              <span>{option}</span>

                              <small>

                                {baseProducts.filter(
                                  (product) =>
                                    getFilterValues(
                                      product,
                                      group
                                    ).includes(option)
                                ).length}

                              </small>

                            </label>

                          ))}

                      </div>

                    </>

                  )}

                </div>

              )}

            </div>

          ))}

          {/* MOBILE APPLY FILTERS */}

          <div className="fk-advanced-mobile-apply">

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear All
            </button>

            <button
              type="button"
              onClick={() => setShowFilters(false)}
            >

              Show {filteredProducts.length} Products

            </button>

          </div>

        </aside>

        {/* =====================================
            RIGHT PRODUCT LISTING
        ===================================== */}

        <section className="fk-advanced-results">

          {/* BREADCRUMB */}

          <div className="fk-advanced-breadcrumb">

            <Link to="/">Home</Link>

            <span>â€º</span>

            <Link to="/products">Products</Link>

            {isJacketsPage && (

              <>

                <span>â€º</span>

                <Link to="/category/fashion">
                  Fashion
                </Link>

              </>

            )}

            <span>â€º</span>

            <span>{heading}</span>

          </div>

          {/* PRODUCT TITLE */}

          <div className="fk-advanced-heading">

            <h1>{heading}</h1>

            <span>

              (Showing {filteredProducts.length} of{" "}
              {baseProducts.length} products)

            </span>

          </div>

          {/* ACTIVE FILTER CHIPS */}

          {filterCount > 0 && (

            <div className="fk-advanced-chips">

              {activeFilters.map(({ group, option }) => (

                <button
                  key={`${group}-${option}`}
                  type="button"
                  onClick={() =>
                    toggleOption(group, option)
                  }
                >

                  <span>{option}</span>

                  <X size={13} />

                </button>

              ))}

              {minPrice > 0 && (

                <button
                  type="button"
                  onClick={() => setMinPrice(0)}
                >

                  Min: {formatPrice(minPrice)}

                  <X size={13} />

                </button>

              )}

              {maxPrice > 0 && (

                <button
                  type="button"
                  onClick={() => setMaxPrice(0)}
                >

                  Max: {formatPrice(maxPrice)}

                  <X size={13} />

                </button>

              )}

              {minRating > 0 && (

                <button
                  type="button"
                  onClick={() => setMinRating(0)}
                >

                  {minRating}â˜… & above

                  <X size={13} />

                </button>

              )}

              {minDiscount > 0 && (

                <button
                  type="button"
                  onClick={() => setMinDiscount(0)}
                >

                  {minDiscount}% or more

                  <X size={13} />

                </button>

              )}

              <button
                type="button"
                className="fk-advanced-clear-chip"
                onClick={clearFilters}
              >
                Clear All
              </button>

            </div>

          )}

          {/* DESKTOP SORTING */}

          <div className="fk-advanced-sort">

            <strong>Sort By</strong>

            {sortingOptions.map(([value, label]) => (

              <button
                key={value}
                type="button"
                className={
                  sort === value ? "active" : ""
                }
                aria-pressed={sort === value}
                onClick={() => setSort(value)}
              >

                {label}

              </button>

            ))}

          </div>

          {/* PRODUCT GRID */}

          {filteredProducts.length > 0 ? (

            <div className="fk-advanced-product-grid">

              {filteredProducts.map((product) => (

                <ProductCard
                  key={product.id}
                  product={product}
                />

              ))}

            </div>

          ) : (

            <div className="fk-advanced-empty">

              <Package
                size={75}
                strokeWidth={1.3}
              />

              <h2>No products found</h2>

              <p>

                {baseProducts.length === 0
                  ? "No products are available for this category or search."
                  : "Try changing your selected filters."}

              </p>

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

              <Link to="/products">
                View All Products
              </Link>

            </div>

          )}

        </section>

      </div>

    </main>

  );
}


// ========================================
// DEFAULT PRODUCTS PAGE
// ========================================
export default function Products() {

  const { category = "" } = useParams();

  const [searchParams] = useSearchParams();

  const selectedBrandFromUrl =
    searchParams.get("brand")?.trim() || "";

  const query =
    searchParams.get("q") || "";

  const isSale =
    searchParams.get("offer") === "sale" ||
    normalize(category) === "offers";

  return (
    <ProductListing
      key={`${category}-${query}-${isSale}-${selectedBrandFromUrl}`}
      category={category}
      query={query}
      isSale={isSale}
    />
  );
}