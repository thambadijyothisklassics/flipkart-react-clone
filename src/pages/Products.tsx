import { useMemo, useState } from "react";

import {
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  Search,
  ChevronDown,
  SlidersHorizontal,
  Package,
  X,
} from "lucide-react";

import ProductCard from "../components/ProductCard";
import { products } from "../data/products";

// ==========================================
// TYPES
// ==========================================

type Product = (typeof products)[number];

type ProductData = Record<string, unknown>;

type SelectedFilters = Record<string, string[]>;

// ==========================================
// HELPERS
// ==========================================

function normalize(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[\s_-]+/g, " ");
}

function normalizeKey(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function getData(value: unknown): ProductData {
  return value &&
    typeof value === "object" &&
    !Array.isArray(value)
    ? (value as ProductData)
    : {};
}

function getTextValues(value: unknown): string[] {
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    const text = String(value).trim();

    return text ? [text] : [];
  }

  if (Array.isArray(value)) {
    return value.flatMap(getTextValues);
  }

  const data = getData(value);

  return getTextValues(
    data.value ??
      data.values ??
      data.text ??
      data.label ??
      ""
  );
}

function numberValue(value: unknown) {
  const result = Number(
    String(value ?? "").replace(/[₹,\s]/g, "")
  );

  return Number.isFinite(result) ? result : 0;
}

function uniqueValues(values: string[]) {
  const result = new Map<string, string>();

  values.forEach((value) => {
    const text = value.trim();
    const key = normalize(text);

    if (text && !result.has(key)) {
      result.set(key, text);
    }
  });

  return Array.from(result.values());
}

function includesValue(
  values: string[],
  value: string
) {
  return values.some(
    (item) => normalize(item) === normalize(value)
  );
}

// ==========================================
// READ PRODUCT SPECIFICATIONS
// ==========================================

function getSpec(
  product: Product,
  aliases: string[]
): string[] {
  const data = getData(product);

  const wanted = new Set(
    aliases.map(normalizeKey)
  );

  function walk(
    value: unknown,
    depth: number
  ): string[] {
    if (
      depth < 0 ||
      !value ||
      typeof value !== "object"
    ) {
      return [];
    }

    if (Array.isArray(value)) {
      return value.flatMap((entry) =>
        walk(entry, depth - 1)
      );
    }

    const record = getData(value);
    const result: string[] = [];

    const title = String(
      record.name ??
        record.key ??
        record.label ??
        record.title ??
        ""
    );

    if (wanted.has(normalizeKey(title))) {
      result.push(
        ...getTextValues(
          record.value ??
            record.values ??
            record.description
        )
      );
    }

    Object.entries(record).forEach(
      ([key, entry]) => {
        if (wanted.has(normalizeKey(key))) {
          result.push(...getTextValues(entry));
        } else if (
          entry &&
          typeof entry === "object"
        ) {
          result.push(
            ...walk(entry, depth - 1)
          );
        }
      }
    );

    return result;
  }

  const direct = Object.entries(data).flatMap(
    ([key, value]) =>
      wanted.has(normalizeKey(key))
        ? getTextValues(value)
        : []
  );

  if (direct.length > 0) {
    return uniqueValues(direct);
  }

  const containers = [
    "specifications",
    "specs",
    "attributes",
    "details",
    "features",
    "highlights",
    "technicalDetails",
    "productDetails",
  ];

  return uniqueValues(
    containers.flatMap((key) =>
      walk(data[key], 5)
    )
  );
}

// ==========================================
// PRODUCT INFORMATION
// ==========================================

function getProductInfo(product: Product) {
  const data = getData(product);

  return {
    name: String(data.name || data.title || ""),

    category: String(data.category || ""),

    subcategory: String(
      data.subcategory ||
        data.subCategory ||
        ""
    ),

    brand: String(
      data.brand ||
        getSpec(product, [
          "brand",
          "manufacturer",
        ])[0] ||
        ""
    ),

    price: numberValue(data.price),

    originalPrice: numberValue(
      data.originalPrice ??
        data.oldPrice ??
        data.mrp ??
        data.price
    ),

    rating: numberValue(data.rating),

    description: String(
      data.description || ""
    ),

    sizes: getTextValues(
      data.sizes ?? data.size
    ),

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

// ==========================================
// DISCOUNT AND PRICE
// ==========================================

function getDiscount(product: Product) {
  const info = getProductInfo(product);

  if (
    info.originalPrice <= 0 ||
    info.originalPrice <= info.price
  ) {
    return 0;
  }

  return Math.round(
    (
      (info.originalPrice - info.price) /
      info.originalPrice
    ) * 100
  );
}

function formatPrice(value: number) {
  return `\u20B9${value.toLocaleString("en-IN")}`;
}

// ==========================================
// MOBILE AND TABLET MATCHING
// ==========================================

const mobileCategories = [
  "mobile",
  "mobiles",
  "mobile phone",
  "mobile phones",
  "smartphone",
  "smartphones",
  "phones",
  "feature phones",
  "mobiles & accessories",
  "mobiles and accessories",
];

const tabletCategories = [
  "tablet",
  "tablets",
  "ipad",
  "ipads",
  "tablet computers",
];

function isAccessory(value: string) {
  return /\b(case|cases|cover|covers|charger|chargers|cable|holder|screen guard|tempered glass|power bank)\b/i.test(
    value
  );
}

function isTabletProduct(product: Product) {
  const info = getProductInfo(product);

  if (
    isAccessory(info.subcategory) ||
    isAccessory(info.name)
  ) {
    return false;
  }

  return (
    tabletCategories.includes(
      normalize(info.category)
    ) ||
    tabletCategories.includes(
      normalize(info.subcategory)
    ) ||
    /\b(tablet|tablets|ipad|galaxy tab|lenovo tab|redmi pad|xiaomi pad|oneplus pad)\b/i.test(
      info.name
    )
  );
}

function isMobileProduct(product: Product) {
  const info = getProductInfo(product);

  if (
    isTabletProduct(product) ||
    isAccessory(info.subcategory) ||
    isAccessory(info.name)
  ) {
    return false;
  }

  return (
    mobileCategories.includes(
      normalize(info.category)
    ) ||
    mobileCategories.includes(
      normalize(info.subcategory)
    ) ||
    /\b(smartphone|mobile phone|iphone|feature phone)\b/i.test(
      info.name
    )
  );
}

// ==========================================
// CATEGORY ALIASES
// ==========================================

const categoryAliases: Record<
  string,
  string[]
> = {
  "home & furniture": [
    "home",
    "furniture",
  ],

  "home and furniture": [
    "home",
    "furniture",
  ],

  "toys, baby & kids": ["toys"],

  "baby & kids": ["toys"],

  "food and grocery": ["grocery"],

  "auto accessories": ["auto"],

  "sports & fitness": ["sports"],

  "sports and fitness": ["sports"],

  "2 wheelers": ["two wheelers"],

  "tvs & appliances": ["appliances"],

  men: ["fashion"],

  women: ["fashion"],
};

// ==========================================
// CATEGORY MATCHING
// ==========================================

function matchesCategory(
  product: Product,
  category: string
) {
  const info = getProductInfo(product);

  const value = normalize(category);

  if (
    !value ||
    ["all", "for you", "offers"].includes(
      value
    )
  ) {
    return true;
  }

  if (mobileCategories.includes(value)) {
    return isMobileProduct(product);
  }

  if (tabletCategories.includes(value)) {
    return isTabletProduct(product);
  }

  if (
    value === "electronics" &&
    isTabletProduct(product)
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
    aliases.includes(
      normalize(info.category)
    ) ||
    aliases.includes(
      normalize(info.subcategory)
    )
  );
}

// ==========================================
// FILTER CONFIGURATION
// ==========================================

const specificationGroups = [
  "RAM",
  "INTERNAL STORAGE",
  "BATTERY",
  "DISPLAY SIZE",
  "PROCESSOR",
  "NETWORK",
  "OPERATING SYSTEM",
  "REAR CAMERA",
  "FRONT CAMERA",
];

const specKeys: Record<string, string[]> = {
  RAM: [
    "ram",
    "ramSize",
    "ramCapacity",
    "ramGB",
  ],

  "INTERNAL STORAGE": [
    "storage",
    "internalStorage",
    "internalMemory",
    "rom",
    "storageCapacity",
    "storageGB",
  ],

  BATTERY: [
    "battery",
    "batteryCapacity",
    "batteryMah",
    "batteryCapacityMah",
  ],

  "DISPLAY SIZE": [
    "display",
    "displaySize",
    "screenSize",
    "screenInches",
  ],

  PROCESSOR: [
    "processor",
    "chipset",
    "processorName",
    "soc",
  ],

  NETWORK: [
    "network",
    "networkType",
    "connectivity",
  ],

  "OPERATING SYSTEM": [
    "os",
    "operatingSystem",
  ],

  "REAR CAMERA": [
    "rearCamera",
    "primaryCamera",
    "backCamera",
  ],

  "FRONT CAMERA": [
    "frontCamera",
    "secondaryCamera",
    "selfieCamera",
  ],
};

const attributeGroups = [
  "BRAND",
  "SUBCATEGORY",
  ...specificationGroups,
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

function getFilterValues(
  product: Product,
  group: string
): string[] {
  const info = getProductInfo(product);

  if (specKeys[group]) {
    let values = getSpec(
      product,
      specKeys[group]
    );

    // Read explicit RAM from the product name.
    if (
      group === "RAM" &&
      values.length === 0
    ) {
      const match = info.name.match(
        /(\d+(?:\.\d+)?)\s*(GB|MB)\s*RAM/i
      );

      if (match) {
        values = [
          `${match[1]} ${match[2]}`,
        ];
      }
    }

    // Read explicit ROM or storage from name.
    if (
      group === "INTERNAL STORAGE" &&
      values.length === 0
    ) {
      const match = info.name.match(
        /(\d+(?:\.\d+)?)\s*(GB|TB)\s*(ROM|Storage)/i
      );

      if (match) {
        values = [
          `${match[1]} ${match[2]}`,
        ];
      }
    }

    if (
      group === "RAM" ||
      group === "INTERNAL STORAGE"
    ) {
      return values.map((value) => {
        const match = value.match(
          /^(\d+(?:\.\d+)?)\s*(GB|MB|TB)?$/i
        );

        return match
          ? `${match[1]} ${(
              match[2] || "GB"
            ).toUpperCase()}`
          : value;
      });
    }

    if (group === "BATTERY") {
      return values.map((value) =>
        /^\d{3,6}$/.test(value)
          ? `${value} mAh`
          : value
      );
    }

    return values;
  }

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

// ==========================================
// SEARCH MATCHING
// ==========================================

function matchesSearch(
  product: Product,
  query: string
) {
  const value = normalize(query);

  if (!value) {
    return true;
  }

  if (tabletCategories.includes(value)) {
    return isTabletProduct(product);
  }

  if (mobileCategories.includes(value)) {
    return isMobileProduct(product);
  }

  const info = getProductInfo(product);

  const searchText = normalize(
    [
      info.name,
      info.category,
      info.subcategory,
      info.brand,
      info.description,
      info.gender,
      info.color,
      info.fabric,
      info.type,

      ...info.sizes,

      ...specificationGroups.flatMap(
        (group) =>
          getFilterValues(product, group)
      ),
    ].join(" ")
  );

  return value
    .split(" ")
    .filter(Boolean)
    .every(
      (word) =>
        searchText.includes(word) ||
        (
          word.length > 3 &&
          word.endsWith("s") &&
          searchText.includes(
            word.slice(0, -1)
          )
        )
    );
}

// ==========================================
// SORT OPTIONS
// ==========================================

const sortingOptions = [
  ["default", "Popularity"],
  ["low", "Price: Low to High"],
  ["high", "Price: High to Low"],
  ["rating", "Customer Rating"],
  ["discount", "Highest Discount"],
  ["name", "Name: A to Z"],
  ["newest", "Newest First"],
];

// ==========================================
// PRODUCT LISTING
// ==========================================

function ProductListing({
  category,
  query,
  isSale,
}: {
  category: string;
  query: string;
  isSale: boolean;
}) {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const urlBrand =
    searchParams.get("brand")?.trim() || "";

  // ========================================
  // STATES
  // ========================================

  const [sort, setSort] =
    useState("default");

  const [minPrice, setMinPrice] =
    useState(0);

  const [maxPrice, setMaxPrice] =
    useState(0);

  const [minRating, setMinRating] =
    useState(0);

  const [minDiscount, setMinDiscount] =
    useState(0);

  const [showFilters, setShowFilters] =
    useState(false);

  const [brandSearch, setBrandSearch] =
    useState("");

  const [selectedFilters, setSelectedFilters] =
    useState<SelectedFilters>({});

  const [expandedOptions, setExpandedOptions] =
    useState<string[]>([]);

  const [openFilters, setOpenFilters] =
    useState<string[]>([
      "BRAND",
      "RAM",
      "INTERNAL STORAGE",
      "PRICE",
      "CUSTOMER RATINGS",
      "DISCOUNT",
    ]);

  // ========================================
  // BASE PRODUCTS
  // ========================================

  const baseProducts = useMemo(() => {
    return products.filter((product) => {
      const info = getProductInfo(product);

      if (
        urlBrand &&
        normalize(info.brand) !==
          normalize(urlBrand)
      ) {
        return false;
      }

      return (
        matchesCategory(
          product,
          category
        ) &&
        matchesSearch(
          product,
          query
        ) &&
        (
          !isSale ||
          getDiscount(product) >= 30
        )
      );
    });
  }, [
    category,
    query,
    isSale,
    urlBrand,
  ]);

  // ========================================
  // PAGE DETECTION
  // ========================================

  const isTabletPage =
    tabletCategories.includes(
      normalize(category)
    ) ||
    tabletCategories.includes(
      normalize(query)
    );

  const isMobilePage =
    !isTabletPage &&
    (
      mobileCategories.includes(
        normalize(category)
      ) ||
      mobileCategories.includes(
        normalize(query)
      ) ||
      (
        baseProducts.length > 0 &&
        baseProducts.every(isMobileProduct)
      )
    );

  const isJacketsPage =
    /jacket/i.test(category) ||
    /jacket/i.test(query);

  const isDevicePage =
    isMobilePage || isTabletPage;

  // ========================================
  // DYNAMIC CATEGORIES
  // ========================================

  const categories = useMemo(() => {
    return uniqueValues(
      products.map(
        (product) =>
          getProductInfo(product).category
      )
    ).sort();
  }, []);

  // ========================================
  // AVAILABLE FILTER OPTIONS
  // ========================================

  const availableOptions = useMemo(() => {
    const result: Record<
      string,
      string[]
    > = {};

    attributeGroups.forEach((group) => {
      result[group] = uniqueValues(
        baseProducts.flatMap(
          (product) =>
            getFilterValues(product, group)
        )
      ).sort((a, b) =>
        a.localeCompare(b, undefined, {
          numeric: true,
        })
      );
    });

    return result;
  }, [baseProducts]);

  const visibleGroups = (
    isDevicePage
      ? [
          "BRAND",
          "RAM",
          "INTERNAL STORAGE",
          "PRICE",
          "BATTERY",
          "DISPLAY SIZE",
          "PROCESSOR",
          "NETWORK",
          "OPERATING SYSTEM",
          "REAR CAMERA",
          "FRONT CAMERA",
          "CUSTOMER RATINGS",
          "DISCOUNT",
          "COLOR",
          "OFFERS",
        ]
      : [
          "PRICE",
          "BRAND",
          "CUSTOMER RATINGS",
          "DISCOUNT",

          ...attributeGroups.filter(
            (group) => group !== "BRAND"
          ),
        ]
  ).filter(
    (group) =>
      [
        "PRICE",
        "CUSTOMER RATINGS",
        "DISCOUNT",
      ].includes(group) ||
      (availableOptions[group]?.length ||
        0) > 0
  );

  // ========================================
  // PRICE LIMIT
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
      2000,
      5000,
      10000,
      15000,
      20000,
      25000,
      30000,
      50000,
      75000,
      100000,
      priceLimit,
      minPrice,
      maxPrice,
    ])
  )
    .filter(
      (price) => price <= priceLimit
    )
    .sort((a, b) => a - b);

  // ========================================
  // FILTER FUNCTIONS
  // ========================================

  function toggleGroup(group: string) {
    setOpenFilters((previous) =>
      previous.includes(group)
        ? previous.filter(
            (item) => item !== group
          )
        : [...previous, group]
    );
  }

  function removeUrlBrand() {
    const next =
      new URLSearchParams(searchParams);

    next.delete("brand");

    setSearchParams(next);
  }

  function toggleOption(
    group: string,
    option: string
  ) {
    if (
      group === "BRAND" &&
      urlBrand &&
      normalize(urlBrand) ===
        normalize(option)
    ) {
      removeUrlBrand();

      return;
    }

    setSelectedFilters((previous) => {
      const current =
        previous[group] || [];

      return {
        ...previous,

        [group]: includesValue(
          current,
          option
        )
          ? current.filter(
              (item) =>
                normalize(item) !==
                normalize(option)
            )
          : [...current, option],
      };
    });
  }

  function clearFilters() {
    setSelectedFilters({});
    setMinPrice(0);
    setMaxPrice(0);
    setMinRating(0);
    setMinDiscount(0);
    setBrandSearch("");
    setExpandedOptions([]);
    setSort("default");

    if (urlBrand) {
      removeUrlBrand();
    }
  }

  // ========================================
  // FILTERED PRODUCTS
  // ========================================

  const filteredProducts = useMemo(() => {
    const result = baseProducts.filter(
      (product) => {
        const info =
          getProductInfo(product);

        const matchesPrice =
          info.price >= minPrice &&
          (
            maxPrice === 0 ||
            info.price <= maxPrice
          );

        const matchesRating =
          info.rating >= minRating;

        const matchesDiscount =
          getDiscount(product) >=
          minDiscount;

        const matchesAttributes =
          Object.entries(
            selectedFilters
          ).every(([group, options]) => {
            if (options.length === 0) {
              return true;
            }

            return getFilterValues(
              product,
              group
            ).some((value) =>
              includesValue(
                options,
                value
              )
            );
          });

        return (
          matchesPrice &&
          matchesRating &&
          matchesDiscount &&
          matchesAttributes
        );
      }
    );

    switch (sort) {
      case "low":
        result.sort(
          (a, b) =>
            getProductInfo(a).price -
            getProductInfo(b).price
        );
        break;

      case "high":
        result.sort(
          (a, b) =>
            getProductInfo(b).price -
            getProductInfo(a).price
        );
        break;

      case "rating":
        result.sort(
          (a, b) =>
            getProductInfo(b).rating -
            getProductInfo(a).rating
        );
        break;

      case "discount":
        result.sort(
          (a, b) =>
            getDiscount(b) -
            getDiscount(a)
        );
        break;

      case "name":
        result.sort((a, b) =>
          getProductInfo(a).name.localeCompare(
            getProductInfo(b).name
          )
        );
        break;

      case "newest":
        result.sort(
          (a, b) =>
            numberValue(b.id) -
            numberValue(a.id)
        );
        break;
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
  // ACTIVE FILTERS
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
    Number(Boolean(urlBrand)) +
    Number(minPrice > 0) +
    Number(maxPrice > 0) +
    Number(minRating > 0) +
    Number(minDiscount > 0);

  // ========================================
  // DYNAMIC HEADING
  // ========================================

  const heading = isTabletPage
    ? "Tablets"
    : isMobilePage
      ? "Mobile Phones"
      : query
        ? `Search results for "${query}"`
        : isJacketsPage
          ? "Men's Jackets"
          : category &&
              normalize(category) !== "offers"
            ? category
                .replace(/-/g, " ")
                .replace(
                  /\b\w/g,
                  (letter) =>
                    letter.toUpperCase()
                )
            : isSale
              ? "Top Sale Deals"
              : "All Products";

  const saleQuery = isSale
    ? "?offer=sale"
    : "";

  const clearSalePath =
    category &&
    normalize(category) !== "offers"
      ? `/category/${encodeURIComponent(
          category
        )}`
      : query
        ? "/search"
        : "/products";

  const clearSaleParams =
    new URLSearchParams(searchParams);

  clearSaleParams.delete("offer");

  const clearSaleLink =
    clearSaleParams.toString()
      ? `${clearSalePath}?${clearSaleParams.toString()}`
      : clearSalePath;

  // ========================================
  // PAGE DESIGN
  // ========================================

  return (
    <main className="catalog-next">

      {/* CATEGORY INTRODUCTION */}

      <section className="catalog-next-intro">

        <div className="catalog-next-breadcrumb">

          <Link to="/">Home</Link>

          <span>&rsaquo;</span>

          <Link to="/products">
            Products
          </Link>

          <span>&rsaquo;</span>

          <span>{heading}</span>

        </div>

        <h1>{heading}</h1>

        {isMobilePage && (
          <p>
            Explore mobile phones across
            different brands and price ranges.
            Compare available RAM, storage,
            battery, camera and display
            specifications.
          </p>
        )}

        {isTabletPage && (
          <p>
            Explore tablets for learning,
            entertainment, productivity and
            everyday use. Compare available
            storage, display and processor
            specifications.
          </p>
        )}

        {isDevicePage &&
          availableOptions.BRAND?.length >
            0 && (

            <div className="catalog-next-brand-links">

              {availableOptions.BRAND
                .slice(0, 8)
                .map((brand) => {

                  const params =
                    new URLSearchParams({
                      brand,
                    });

                  if (isSale) {
                    params.set(
                      "offer",
                      "sale"
                    );
                  }

                  return (
                    <Link
                      key={brand}
                      to={`/${
                        isTabletPage
                          ? "category/tablets"
                          : "category/mobiles"
                      }?${params.toString()}`}
                    >
                      {brand}
                    </Link>
                  );
                })}

            </div>
          )}

      </section>

      {/* MOBILE TOOLBAR */}

      <div className="catalog-next-toolbar">

        <button
          type="button"
          onClick={() =>
            setShowFilters(true)
          }
        >
          <SlidersHorizontal size={18} />

          Filters

          {filterCount > 0 &&
            ` (${filterCount})`}
        </button>

        <select
          value={sort}
          aria-label="Sort products"
          onChange={(event) =>
            setSort(event.target.value)
          }
        >
          {sortingOptions.map(
            ([value, label]) => (
              <option
                key={value}
                value={value}
              >
                {label}
              </option>
            )
          )}
        </select>

      </div>

      {showFilters && (
        <button
          type="button"
          className="catalog-next-overlay"
          aria-label="Close filters"
          onClick={() =>
            setShowFilters(false)
          }
        />
      )}

      <div className="catalog-next-layout">

        {/* =================================
            FILTER SIDEBAR
        ================================= */}

        <aside
          className={`catalog-next-sidebar ${
            showFilters
              ? "catalog-next-sidebar-open"
              : ""
          }`}
        >

          <div className="catalog-next-filter-header">

            <h2>Filters</h2>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear All
            </button>

            <button
              type="button"
              className="catalog-next-close"
              onClick={() =>
                setShowFilters(false)
              }
              aria-label="Close filters"
            >
              <X size={20} />
            </button>

          </div>

          {/* CATEGORIES */}

          <div className="catalog-next-filter-group">

            <h3>Categories</h3>

            <div className="catalog-next-categories">

              <Link to="/products">
                &lsaquo; All Products
              </Link>

              {isDevicePage ? (
                <>

                  <Link to="/category/electronics">
                    &lsaquo; Electronics
                  </Link>

                  <Link
                    className="active"
                    to={`${
                      isTabletPage
                        ? "/category/tablets"
                        : "/category/mobiles"
                    }${saleQuery}`}
                  >
                    {isTabletPage
                      ? "Tablets"
                      : "Mobile Phones"}
                  </Link>

                </>
              ) : (
                <>

                  <Link
                    to="/products?offer=sale"
                    className={
                      isSale ? "active" : ""
                    }
                  >
                    Sale Offers
                  </Link>

                  {categories.map((item) => (
                    <Link
                      key={item}
                      className={
                        normalize(item) ===
                        normalize(category)
                          ? "active"
                          : ""
                      }
                      to={`/category/${encodeURIComponent(
                        normalize(item)
                          .replace(/ /g, "-")
                      )}${saleQuery}`}
                    >
                      {item}
                    </Link>
                  ))}

                  <Link
                    to={`/category/jackets${saleQuery}`}
                  >
                    Men's Jackets
                  </Link>

                </>
              )}

            </div>

          </div>

          {/* SALE FILTER */}

          {isSale && (
            <div className="catalog-next-filter-group">

              <h3>Sale Offers</h3>

              <p>30% or more discount</p>

              <Link
                className="catalog-next-more"
                to={clearSaleLink}
              >
                Remove Sale Filter
              </Link>

            </div>
          )}

          {/* DYNAMIC FILTER GROUPS */}

          {visibleGroups.map((group) => {

            const options = (
              availableOptions[group] || []
            ).filter(
              (option) =>
                group !== "BRAND" ||
                normalize(option).includes(
                  normalize(brandSearch)
                )
            );

            const expanded =
              expandedOptions.includes(group);

            const displayedOptions =
              expanded ||
              (
                group === "BRAND" &&
                brandSearch.trim()
              )
                ? options
                : options.slice(0, 6);

            return (
              <div
                className="catalog-next-filter-group"
                key={group}
              >

                <button
                  type="button"
                  className="catalog-next-filter-toggle"
                  aria-expanded={
                    openFilters.includes(group)
                  }
                  onClick={() =>
                    toggleGroup(group)
                  }
                >

                  <span>{group}</span>

                  <ChevronDown
                    size={16}
                    className={
                      openFilters.includes(group)
                        ? "rotated"
                        : ""
                    }
                  />

                </button>

                {openFilters.includes(
                  group
                ) && (

                  <div className="catalog-next-options">

                    {/* PRICE FILTER */}

                    {group === "PRICE" ? (
                      <>

                        <input
                          className="catalog-next-range"
                          type="range"
                          min={100}
                          max={priceLimit}
                          step={100}
                          value={
                            maxPrice ||
                            priceLimit
                          }
                          aria-label="Maximum price"
                          onChange={(event) => {

                            const value =
                              Number(
                                event.target.value
                              );

                            setMaxPrice(
                              value === priceLimit
                                ? 0
                                : value
                            );

                            if (minPrice > value) {
                              setMinPrice(value);
                            }

                          }}
                        />

                        <div className="catalog-next-price-selects">

                          <select
                            value={minPrice}
                            aria-label="Minimum price"
                            onChange={(event) => {

                              const value =
                                Number(
                                  event.target.value
                                );

                              setMinPrice(value);

                              if (
                                maxPrice > 0 &&
                                value > maxPrice
                              ) {
                                setMaxPrice(
                                  value
                                );
                              }

                            }}
                          >

                            {priceOptions.map(
                              (value) => (
                                <option
                                  key={value}
                                  value={value}
                                >
                                  {value === 0
                                    ? "Min"
                                    : formatPrice(
                                        value
                                      )}
                                </option>
                              )
                            )}

                          </select>

                          <span>to</span>

                          <select
                            value={maxPrice}
                            aria-label="Maximum price"
                            onChange={(event) => {

                              const value =
                                Number(
                                  event.target.value
                                );

                              setMaxPrice(value);

                              if (
                                value > 0 &&
                                minPrice > value
                              ) {
                                setMinPrice(
                                  value
                                );
                              }

                            }}
                          >

                            {priceOptions.map(
                              (value) => (
                                <option
                                  key={value}
                                  value={value}
                                >
                                  {value === 0
                                    ? "Max"
                                    : formatPrice(
                                        value
                                      )}
                                </option>
                              )
                            )}

                          </select>

                        </div>

                        <p>
                          {formatPrice(minPrice)}
                          {" - "}
                          {formatPrice(
                            maxPrice ||
                              priceLimit
                          )}
                        </p>

                      </>

                    ) : group ===
                      "CUSTOMER RATINGS" ? (

                      [4, 3, 2, 1].map(
                        (rating) => (

                          <label key={rating}>

                            <input
                              type="checkbox"
                              checked={
                                minRating ===
                                rating
                              }
                              onChange={() =>
                                setMinRating(
                                  minRating ===
                                    rating
                                    ? 0
                                    : rating
                                )
                              }
                            />

                            <span>
                              {rating}
                              {"\u2605"} & above
                            </span>

                          </label>
                        )
                      )

                    ) : group ===
                      "DISCOUNT" ? (

                      [
                        70,
                        60,
                        50,
                        40,
                        30,
                        20,
                        10,
                      ].map((discount) => (

                        <label key={discount}>

                          <input
                            type="checkbox"
                            checked={
                              minDiscount ===
                              discount
                            }
                            onChange={() =>
                              setMinDiscount(
                                minDiscount ===
                                  discount
                                  ? 0
                                  : discount
                              )
                            }
                          />

                          <span>
                            {discount}% or more
                          </span>

                        </label>
                      ))

                    ) : (
                      <>

                        {/* BRAND SEARCH */}

                        {group === "BRAND" && (

                          <div className="catalog-next-brand-search">

                            <Search size={15} />

                            <input
                              type="text"
                              placeholder="Search Brand"
                              aria-label="Search Brand"
                              value={brandSearch}
                              onChange={(event) =>
                                setBrandSearch(
                                  event.target.value
                                )
                              }
                            />

                          </div>
                        )}

                        {/* FILTER CHECKBOXES */}

                        <div className="catalog-next-option-list">

                          {displayedOptions.map(
                            (option) => (

                              <label key={option}>

                                <input
                                  type="checkbox"
                                  checked={
                                    (
                                      group ===
                                        "BRAND" &&
                                      normalize(
                                        urlBrand
                                      ) ===
                                        normalize(
                                          option
                                        )
                                    ) ||
                                    includesValue(
                                      selectedFilters[
                                        group
                                      ] || [],
                                      option
                                    )
                                  }
                                  onChange={() =>
                                    toggleOption(
                                      group,
                                      option
                                    )
                                  }
                                />

                                <span>
                                  {option}
                                </span>

                                <small>
                                  {
                                    baseProducts.filter(
                                      (product) =>
                                        includesValue(
                                          getFilterValues(
                                            product,
                                            group
                                          ),
                                          option
                                        )
                                    ).length
                                  }
                                </small>

                              </label>
                            )
                          )}

                          {options.length === 0 && (
                            <p>
                              No matching options.
                            </p>
                          )}

                        </div>

                        {options.length > 6 &&
                          !(
                            group === "BRAND" &&
                            brandSearch.trim()
                          ) && (

                            <button
                              type="button"
                              className="catalog-next-more"
                              onClick={() =>
                                setExpandedOptions(
                                  (previous) =>
                                    expanded
                                      ? previous.filter(
                                          (item) =>
                                            item !==
                                            group
                                        )
                                      : [
                                          ...previous,
                                          group,
                                        ]
                                )
                              }
                            >
                              {expanded
                                ? "Show Less"
                                : `${
                                    options.length - 6
                                  } More`}
                            </button>

                          )}

                      </>
                    )}

                  </div>

                )}

              </div>

            );

          })}

          {/* MOBILE APPLY BUTTONS */}

          <div className="catalog-next-mobile-apply">

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear All
            </button>

            <button
              type="button"
              onClick={() =>
                setShowFilters(false)
              }
            >
              Show {filteredProducts.length}
            </button>

          </div>

        </aside>

        {/* =================================
            PRODUCT RESULTS
        ================================= */}

        <section className="catalog-next-results">

          <div className="catalog-next-result-heading">

            <h2>
              {filteredProducts.length} Products
            </h2>

            <span>
              Showing {filteredProducts.length}
              {" of "}
              {baseProducts.length} products
            </span>

          </div>

          {/* ACTIVE FILTER CHIPS */}

          {filterCount > 0 && (

            <div className="catalog-next-chips">

              {urlBrand && (
                <button
                  type="button"
                  onClick={removeUrlBrand}
                >
                  {urlBrand}

                  <X size={13} />
                </button>
              )}

              {activeFilters.map(
                ({ group, option }) => (

                  <button
                    key={`${group}-${option}`}
                    type="button"
                    onClick={() =>
                      toggleOption(
                        group,
                        option
                      )
                    }
                  >
                    {option}

                    <X size={13} />
                  </button>

                )
              )}

              {minPrice > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setMinPrice(0)
                  }
                >
                  Min: {formatPrice(minPrice)}

                  <X size={13} />
                </button>
              )}

              {maxPrice > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setMaxPrice(0)
                  }
                >
                  Max: {formatPrice(maxPrice)}

                  <X size={13} />
                </button>
              )}

              {minRating > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setMinRating(0)
                  }
                >
                  {minRating}
                  {"\u2605"} & above

                  <X size={13} />
                </button>
              )}

              {minDiscount > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setMinDiscount(0)
                  }
                >
                  {minDiscount}% or more

                  <X size={13} />
                </button>
              )}

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear All
              </button>

            </div>

          )}

          {/* SORTING */}

          <div className="catalog-next-sort">

            <strong>Sort By</strong>

            {sortingOptions.map(
              ([value, label]) => (

                <button
                  key={value}
                  type="button"
                  aria-pressed={sort === value}
                  className={
                    sort === value
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setSort(value)
                  }
                >
                  {label}
                </button>

              )
            )}

          </div>

          {/* PRODUCT GRID */}

          {filteredProducts.length > 0 ? (

            <div className="catalog-next-product-grid">

              {filteredProducts.map(
                (product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                )
              )}

            </div>

          ) : (

            <div className="catalog-next-empty">

              <div className="catalog-next-empty-icon">

                <Package
                  size={54}
                  strokeWidth={1.3}
                />

              </div>

              <h2>No products found</h2>

              <p>
                {baseProducts.length === 0
                  ? `No ${heading.toLowerCase()} are currently available in the product catalog.`
                  : "Try changing your selected filters."}
              </p>

              {filterCount > 0 && (

                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>

              )}

              {isTabletPage && (
                <Link to="/category/electronics">
                  Explore Electronics
                </Link>
              )}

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

// ==========================================
// DEFAULT PRODUCTS PAGE
// ==========================================

export default function Products() {
  const { category = "" } =
    useParams();

  const [searchParams] =
    useSearchParams();

  const query =
    searchParams.get("q") || "";

  const brand =
    searchParams.get("brand") || "";

  const isSale =
    searchParams.get("offer") === "sale" ||
    normalize(category) === "offers";

  return (
    <ProductListing
      key={`${category}-${query}-${isSale}-${brand}`}
      category={category}
      query={query}
      isSale={isSale}
    />
  );
}