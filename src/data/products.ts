
import jacketImage from "../assets/spotlight-jacket.png";
import sportyImage from "../assets/popular-sporty.png";
import whiteShoesImage from "../assets/popular-white-shoes.png";
import trendingShoesImage from "../assets/popular-trending.png";
import earbudsImage from "../assets/popular-earbuds.png";
import droneImage from "../assets/spotlight-drone.png";
import trolleyImage from "../assets/spotlight-trolley.png";

const innerwearImageFiles = import.meta.glob<string>(
  "../assets/**/spotlight-innerwear.{png,jpg,jpeg,webp}",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

const innerwearImage =
  Object.values(innerwearImageFiles)[0] ||
  "https://placehold.co/400x400/fff4e8/333333?text=Innerwear";

import sandalsImage from "../assets/viewed-sandals.png";

// ========================================
// PRODUCT INTERFACE
// ========================================

export interface Product {
  id: number;
  name: string;
  title: string;
  brand?: string;
  category: string;
  subcategory?: string;
  price: number;
  originalPrice: number;
  discount: string;
  image: string;
  images?: string[];
  rating: number;
  reviewCount?: number;
  description?: string;
  stock?: number;
  sizes?: string[];
  color?: string;
  fabric?: string;
  sleeve?: string;
  gender?: string;
  occasion?: string;
  pattern?: string;
  hooded?: string;
  type?: string;
  reversible?: string;
  pack?: string;
  countryOfOrigin?: string;
  offer?: string;
}

// ========================================
// PRODUCT CREATION HELPER
// ========================================

function createProduct(
  id: number,
  name: string,
  brand: string,
  category: string,
  subcategory: string,
  price: number,
  originalPrice: number,
  rating: number,
  image?: string,
  extra: Partial<Product> = {}
): Product {

  const productImage =
    image ||
    `https://placehold.co/400x400/f5f5f5/333333?text=${encodeURIComponent(name)}`;

  const discount = originalPrice > 0
    ? Math.max(
        0,
        Math.round(
          ((originalPrice - price) /
            originalPrice) * 100
        )
      )
    : 0;

  return {
    id,
    name,
    title: name,
    brand,
    category,
    subcategory,
    price,
    originalPrice,
    discount: `${discount}% off`,
    image: productImage,
    images: [productImage],
    rating,
    reviewCount: 100 + id * 17,
    stock: 10 + (id % 30),
    description: `${name} from ${brand}. Explore this product in our ${category} collection.`,
    ...extra,
  };
}

// ========================================
// ORIGINAL PRODUCTS
// KEEP EXISTING PRODUCT IDS
// ========================================

const originalProducts: Product[] = [

  createProduct(
    1, "Apple iPhone 15", "Apple",
    "Mobiles", "Smartphones",
    59999, 79900, 4.5
  ),

  createProduct(
    2, "Samsung Smart TV", "Samsung",
    "Electronics", "Televisions",
    28999, 39999, 4.4
  ),

  createProduct(
    3, "HP Laptop", "HP",
    "Electronics", "Laptops",
    45999, 59999, 4.3
  ),

  createProduct(
    4, "Wireless Headphones", "Audio Collection",
    "Electronics", "Headphones",
    1499, 2999, 4.2
  ),

  createProduct(
    5, "Men's Running Shoes", "Sports Collection",
    "Fashion", "Shoes",
    999, 1999, 4.1, sportyImage,
    {
      sizes: ["6", "7", "8", "9", "10"],
      gender: "Men",
      occasion: "Sports",
    }
  ),

  createProduct(
    6, "Smart Watch", "Smart Collection",
    "Electronics", "Smart Watches",
    1999, 4999, 4.3
  ),

];

// ========================================
// CATALOG ROW TYPE
// ========================================

type CatalogRow = [
  name: string,
  brand: string,
  subcategory: string,
  price: number,
  originalPrice: number,
  rating: number,
  image?: string,
  extra?: Partial<Product>
];

// ========================================
// CATEGORY PRODUCT GENERATOR
// ========================================

let nextId = 7;

function createCategory(
  category: string,
  rows: CatalogRow[]
): Product[] {

  return rows.map(
    ([
      name,
      brand,
      subcategory,
      price,
      originalPrice,
      rating,
      image,
      extra,
    ]) =>
      createProduct(
        nextId++,
        name,
        brand,
        category,
        subcategory,
        price,
        originalPrice,
        rating,
        image,
        extra
      )
  );
}

// ========================================
// MOBILES
// ========================================

const mobiles = createCategory("Mobiles", [

  ["Samsung Galaxy S24", "Samsung", "Smartphones", 54999, 74999, 4.5],

  ["Apple iPhone 14", "Apple", "Smartphones", 49999, 69900, 4.6],

  ["OnePlus Nord Smartphone", "OnePlus", "Smartphones", 24999, 29999, 4.4],

  ["Realme 5G Smartphone", "Realme", "Smartphones", 14999, 19999, 4.2],

  ["Redmi Note Smartphone", "Redmi", "Smartphones", 16999, 22999, 4.3],

  ["Vivo 5G Smartphone", "Vivo", "Smartphones", 18999, 24999, 4.2],

  ["OPPO Smartphone", "OPPO", "Smartphones", 17999, 22999, 4.1],

  ["Motorola 5G Smartphone", "Motorola", "Smartphones", 15999, 21999, 4.3],

  ["Nothing Smartphone", "Nothing", "Smartphones", 23999, 29999, 4.4],

]);

// ========================================
// ELECTRONICS
// ========================================

const electronics = createCategory("Electronics", [

  ["Dell Inspiron Laptop", "Dell", "Laptops", 48999, 64999, 4.3],

  ["Lenovo IdeaPad Laptop", "Lenovo", "Laptops", 38999, 49999, 4.2],

  ["ASUS Gaming Laptop", "ASUS", "Laptops", 65999, 84999, 4.5],

  ["Wireless Bluetooth Earbuds", "Audio Collection", "Earbuds", 999, 2999, 4.2, earbudsImage],

  ["boAt Bluetooth Speaker", "boAt", "Speakers", 1499, 3999, 4.3],

  ["JBL Wireless Headphones", "JBL", "Headphones", 2999, 5999, 4.4],

  ["Wireless Keyboard", "Logitech", "Computer Accessories", 1299, 2499, 4.2],

  ["Wireless Mouse", "Logitech", "Computer Accessories", 699, 1299, 4.3],

  ["Camera Drone", "Tech Collection", "Drone", 4999, 9999, 4.1, droneImage],

  ["Fitness Smart Watch", "Noise", "Smart Watches", 1499, 4999, 4.2],

  ["Computer Monitor", "LG", "Monitors", 8999, 12999, 4.4],

]);

// ========================================
// JACKET ATTRIBUTES
// ========================================

const jacketAttributes: Partial<Product> = {
  sizes: ["S", "M", "L", "XL", "XXL"],
  gender: "Men",
  sleeve: "Full Sleeve",
  occasion: "Casual",
  reversible: "No",
  pack: "1",
};

// ========================================
// FASHION
// ========================================

const fashion = createCategory("Fashion", [

  [
    "Men's Solid Winter Jacket",
    "Fashion Collection",
    "Jackets",
    999, 2999, 4.3,
    jacketImage,
    {
      ...jacketAttributes,
      color: "Black",
      fabric: "Polyester",
      pattern: "Solid",
      hooded: "No",
      type: "Winter Jacket",
    }
  ],

  [
    "Men's Hooded Puffer Jacket",
    "Urban Collection",
    "Jackets",
    1299, 3999, 4.4,
    undefined,
    {
      ...jacketAttributes,
      color: "Blue",
      fabric: "Polyester",
      pattern: "Solid",
      hooded: "Yes",
      type: "Puffer Jacket",
    }
  ],

  [
    "Men's Casual Denim Jacket",
    "Denim Collection",
    "Jackets",
    1499, 3499, 4.2,
    undefined,
    {
      ...jacketAttributes,
      color: "Blue",
      fabric: "Denim",
      pattern: "Solid",
      hooded: "No",
      type: "Denim Jacket",
    }
  ],

  [
    "Men's Bomber Jacket",
    "Urban Collection",
    "Jackets",
    799, 2499, 4.1,
    undefined,
    {
      ...jacketAttributes,
      color: "Green",
      fabric: "Nylon",
      pattern: "Solid",
      hooded: "No",
      type: "Bomber Jacket",
    }
  ],

  [
    "Men's Full Sleeve Sports Jacket",
    "Sports Collection",
    "Jackets",
    899, 1999, 4.2,
    undefined,
    {
      ...jacketAttributes,
      color: "Grey",
      fabric: "Polyester",
      pattern: "Printed",
      hooded: "Yes",
      type: "Sports Jacket",
      occasion: "Sports",
    }
  ],

  ["Men's Cotton T-Shirt", "Fashion Collection", "T-Shirts", 399, 999, 4.1],

  ["Men's Casual Shirt", "Urban Collection", "Shirts", 599, 1499, 4.2],

  ["Men's Formal Shirt", "Classic Collection", "Shirts", 799, 1999, 4.3],

  ["Men's Slim Fit Jeans", "Denim Collection", "Jeans", 999, 2499, 4.2],

  ["Men's Track Pants", "Sports Collection", "Track Pants", 499, 1299, 4.1],

  ["Men's Sweatshirt", "Urban Collection", "Sweatshirts", 699, 1999, 4.3],

  ["Men's Winter Sweater", "Winter Collection", "Sweaters", 899, 2499, 4.2],

  ["Men's White Casual Shoes", "Footwear Collection", "Shoes", 799, 1999, 4.3, whiteShoesImage],

  ["Trending Casual Sneakers", "Footwear Collection", "Shoes", 1199, 2999, 4.4, trendingShoesImage],

  ["Men's Casual Sandals", "Footwear Collection", "Sandals", 499, 1299, 4.1, sandalsImage],

  ["Men's Cotton Innerwear", "Comfort Collection", "Innerwear", 399, 999, 4.2, innerwearImage],

  ["Women's Cotton Kurti", "Ethnic Collection", "Kurtis", 599, 1499, 4.3],

  ["Women's Printed Saree", "Ethnic Collection", "Sarees", 899, 2499, 4.4],

  ["Travel Trolley Bag", "Travel Collection", "Trolley Bags", 1999, 4999, 4.3, trolleyImage],

]);

// ========================================
// BEAUTY
// ========================================

const beauty = createCategory("Beauty", [

  ["Vitamin C Face Serum", "Beauty Collection", "Skin Care", 399, 799, 4.3],

  ["Daily Face Wash", "Beauty Collection", "Face Wash", 199, 399, 4.2],

  ["SPF 50 Sunscreen", "Skin Collection", "Sunscreen", 349, 699, 4.4],

  ["Hair Care Shampoo", "Care Collection", "Hair Care", 299, 599, 4.2],

  ["Makeup Essentials Kit", "Beauty Collection", "Makeup", 799, 1999, 4.3],

]);

// ========================================
// HOME
// ========================================

const home = createCategory("Home", [

  ["Double Bed Cotton Bedsheet", "Home Collection", "Bedsheets", 599, 1499, 4.3],

  ["Premium Window Curtains", "Home Collection", "Curtains", 699, 1599, 4.2],

  ["Non Stick Cookware Set", "Kitchen Collection", "Cookware", 1499, 2999, 4.4],

  ["Ceramic Dinner Set", "Kitchen Collection", "Dinner Sets", 1299, 2499, 4.3],

  ["Decorative Table Lamp", "Home Collection", "Table Lamps", 799, 1799, 4.2],

]);

// ========================================
// APPLIANCES
// ========================================

const appliances = createCategory("Appliances", [

  ["LG Smart LED TV", "LG", "Televisions", 32999, 44999, 4.5],

  ["Samsung Refrigerator", "Samsung", "Refrigerators", 22999, 29999, 4.4],

  ["LG Washing Machine", "LG", "Washing Machines", 18999, 25999, 4.3],

  ["Voltas Air Conditioner", "Voltas", "Air Conditioners", 32999, 45999, 4.3],

  ["Philips Air Fryer", "Philips", "Air Fryers", 6999, 9999, 4.4],

  ["Prestige Mixer Grinder", "Prestige", "Mixer Grinders", 2499, 3999, 4.2],

  ["Samsung Microwave Oven", "Samsung", "Microwave Ovens", 8999, 12999, 4.3],

  ["Induction Cooktop", "Prestige", "Induction Cooktops", 1999, 3499, 4.2],

  ["Electric Water Kettle", "Kitchen Collection", "Kitchen Appliances", 799, 1499, 4.3],

  ["Portable Air Cooler", "Cooling Collection", "Air Coolers", 5999, 8999, 4.1],

]);

// ========================================
// TOYS
// ========================================

const toys = createCategory("Toys", [

  ["Remote Control Racing Car", "Toy Collection", "Remote Control Cars", 799, 1999, 4.2],

  ["Soft Teddy Bear", "Toy Collection", "Soft Toys", 499, 999, 4.4],

  ["Kids Educational Puzzle", "Learning Collection", "Educational Toys", 399, 799, 4.3],

  ["Family Board Game", "Game Collection", "Board Games", 599, 1199, 4.2],

  ["Baby Care Essentials Kit", "Baby Collection", "Baby Care", 699, 1499, 4.3],

]);

// ========================================
// GROCERY
// ========================================

const grocery = createCategory("Grocery", [

  ["Premium Basmati Rice 5kg", "Grocery Collection", "Rice", 599, 899, 4.4],

  ["Mixed Dry Fruits 500g", "Food Collection", "Dry Fruits", 499, 799, 4.3],

  ["Sunflower Cooking Oil 1L", "Grocery Collection", "Cooking Oil", 149, 199, 4.2],

  ["Organic Toor Dal 1kg", "Grocery Collection", "Pulses", 189, 249, 4.3],

  ["Healthy Snacks Combo", "Food Collection", "Snacks", 299, 499, 4.2],

]);

// ========================================
// AUTO ACCESSORIES
// ========================================

const auto = createCategory("Auto", [

  ["Full Face Bike Helmet", "Auto Collection", "Helmets", 1299, 2499, 4.3],

  ["Car Cleaning Kit", "Auto Collection", "Car Cleaning", 599, 1299, 4.2],

  ["Car Mobile Holder", "Auto Collection", "Car Accessories", 399, 899, 4.1],

  ["Bike Riding Gloves", "Riding Collection", "Bike Accessories", 499, 999, 4.2],

  ["Car Seat Cover Set", "Auto Collection", "Car Accessories", 1999, 3999, 4.3],

]);

// ========================================
// SPORTS & FITNESS
// ========================================

const sports = createCategory("Sports", [

  ["Cricket Bat", "Sports Collection", "Cricket", 999, 1999, 4.3],

  ["Training Football", "Sports Collection", "Football", 599, 1299, 4.2],

  ["Badminton Racket Set", "Sports Collection", "Badminton", 799, 1499, 4.3],

  ["Fitness Dumbbells Set", "Fitness Collection", "Dumbbells", 1499, 2999, 4.4],

  ["Anti Slip Yoga Mat", "Fitness Collection", "Yoga Mats", 499, 999, 4.2],

]);

// ========================================
// FURNITURE
// ========================================

const furniture = createCategory("Furniture", [

  ["Three Seater Fabric Sofa", "Furniture Collection", "Sofas", 15999, 24999, 4.3],

  ["Ergonomic Office Chair", "Furniture Collection", "Chairs", 4999, 8999, 4.4],

  ["Wooden Study Table", "Furniture Collection", "Study Tables", 3999, 6999, 4.2],

  ["Queen Size Mattress", "Comfort Collection", "Mattresses", 7999, 12999, 4.3],

  ["Modern Coffee Table", "Furniture Collection", "Coffee Tables", 2999, 5999, 4.2],

]);

// ========================================
// BOOKS
// ========================================

const books = createCategory("Books", [

  ["Mathematics Practice Book", "Learning Collection", "School Books", 299, 499, 4.4],

  ["Competitive Exam Guide", "Learning Collection", "Competitive Exam Books", 599, 999, 4.3],

  ["English Grammar Book", "Learning Collection", "School Books", 249, 399, 4.2],

  ["Fiction Novel Collection", "Reading Collection", "Novels", 399, 699, 4.4],

  ["Premium Notebook Set", "Stationery Collection", "Notebooks", 199, 399, 4.3],

]);

// ========================================
// TWO WHEELERS
// ========================================

const twoWheelers = createCategory("Two Wheelers", [

  ["Electric Scooter", "Mobility Collection", "Electric Scooters", 69999, 89999, 4.2],

  ["City Commuter Bike", "Mobility Collection", "Bikes", 79999, 99999, 4.3],

  ["Mountain Bicycle", "Cycling Collection", "Bicycles", 7999, 12999, 4.4],

  ["Kids Bicycle", "Cycling Collection", "Bicycles", 3999, 6999, 4.2],

  ["Urban Electric Bicycle", "Mobility Collection", "Bicycles", 29999, 39999, 4.3],

]);

// ========================================
// EXPORT COMPLETE PRODUCT CATALOG
// ========================================

export const products: Product[] = [
  ...originalProducts,
  ...mobiles,
  ...electronics,
  ...fashion,
  ...beauty,
  ...home,
  ...appliances,
  ...toys,
  ...grocery,
  ...auto,
  ...sports,
  ...furniture,
  ...books,
  ...twoWheelers,
];
