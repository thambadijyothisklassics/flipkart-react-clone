import { lazy, Suspense, useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import CategoryMenu from "./components/CategoryMenu";
import Footer from "./components/Footer";

import Home, {
  CategoryLandingPage,
} from "./pages/Home";

import Login from "./pages/Login";

/* ==========================================
   LAZY LOADING PAGES
========================================== */

const Products = lazy(() => import("./pages/Products"));

const ProductDetails = lazy(
  () => import("./pages/ProductDetails")
);

const Cart = lazy(() => import("./pages/Cart"));

const Checkout = lazy(() => import("./pages/Checkout"));

const Register = lazy(() => import("./pages/Register"));

const Wishlist = lazy(() => import("./pages/Wishlist"));

const Profile = lazy(() => import("./pages/Profile"));

const MyOrders = lazy(() => import("./pages/MyOrders"));

const Notifications = lazy(
  () => import("./pages/Notifications")
);

const Coupons = lazy(() => import("./pages/Coupons"));

const Offers = lazy(() => import("./pages/Offers"));

/* ==========================================
   GLOBAL MANUAL BANNER DRAGGING
========================================== */

function useGlobalHorizontalScroll() {
  useEffect(() => {
    let activeSlider: HTMLElement | null = null;

    let startX = 0;
    let startY = 0;
    let startScrollLeft = 0;

    let isDragging = false;
    let suppressClick = false;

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
          const style = window.getComputedStyle(element);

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

    function handleMouseDown(event: MouseEvent) {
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

    function handleMouseMove(event: MouseEvent) {
      if (!activeSlider) return;

      if (event.buttons !== 1) {
        handleMouseUp();
        return;
      }

      const distanceX = event.clientX - startX;
      const distanceY = event.clientY - startY;

      if (!isDragging) {
        if (
          Math.abs(distanceY) > 6 &&
          Math.abs(distanceY) > Math.abs(distanceX)
        ) {
          handleMouseUp();
          return;
        }

        if (Math.abs(distanceX) < 6) {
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

    function handleMouseUp() {
      if (activeSlider) {
        activeSlider.classList.remove(
          "fk-global-dragging"
        );
      }

      activeSlider = null;
      isDragging = false;
    }

    function handleClick(event: MouseEvent) {
      if (suppressClick && event.detail !== 0) {
        event.preventDefault();
        event.stopPropagation();

        suppressClick = false;
      }
    }

    function handleDragStart(event: DragEvent) {
      if (findSlider(event.target)) {
        event.preventDefault();
      }
    }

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

    return () => {
      handleMouseUp();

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
   SCROLL TO TOP
========================================== */

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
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
   FOOTER PAGE TYPES
========================================== */

interface FooterPageSection {
  title: string;
  content: string;
  bullets?: string[];
  afterContent?: string;
}

interface FooterPageData {
  title: string;
  description?: string;
  sections: FooterPageSection[];
}

/* ==========================================
   ALL FOOTER INFORMATION PAGES
========================================== */

const footerPages: Record<string, FooterPageData> = {

  /* ========================================
     ABOUT US
  ======================================== */

  "/about": {
    title: "About Us",

    sections: [
      {
        title: "Who We Are",

        content:
          "Flipkart Clone is an independent educational e-commerce project built using React and TypeScript. The platform demonstrates a convenient online shopping experience.",
      },
      {
        title: "Our Vision",

        content:
          "Our vision is to demonstrate a simple, convenient and user-friendly online shopping platform.",
      },
      {
        title: "Shopping Experience",

        content:
          "Customers can explore products across different categories, compare available products, manage their shopping cart and complete the demonstration checkout process.",
      },
      {
        title: "Product Categories",

        content:
          "Explore a wide range of product categories.",

        bullets: [
          "Mobiles and accessories",
          "Electronics",
          "Fashion",
          "Home and furniture",
          "Beauty and personal care",
          "Books, toys and more",
        ],
      },
      {
        title: "About This Project",

        content:
          "This website is developed for educational purposes and is not affiliated with Flipkart.",
      },
    ],
  },

  /* ========================================
     CONTACT US
  ======================================== */

  "/contact": {
    title: "Contact Us",

    sections: [
      {
        title: "How can we help you?",

        content:
          "Visit the Help Center for information about shopping, payments, delivery, cancellations and returns.",
      },
      {
        title: "Order Related Queries",

        content:
          "Visit the My Orders section of your account to view your available order information.",
      },
      {
        title: "Payment Related Queries",

        content:
          "Visit the Payments page to learn about the payment options demonstrated on this website.",
      },
      {
        title: "Customer Support",

        content:
          "This educational project does not operate an official customer support service.",
      },
    ],
  },

  /* ========================================
     CAREERS
  ======================================== */

  "/careers": {
    title: "Careers",

    sections: [
      {
        title: "Explore Career Opportunities",

        content:
          "Discover the different roles involved in building and managing an e-commerce platform.",
      },
      {
        title: "Technology and Innovation",

        content:
          "E-commerce platforms require expertise in software development, design, product management and operations.",

        bullets: [
          "Frontend Development",
          "Backend Development",
          "UI/UX Design",
          "Software Testing",
          "Product Management",
          "Business Operations",
        ],
      },
      {
        title: "Employment Information",

        content:
          "This educational project does not currently offer employment opportunities.",
      },
    ],
  },

  /* ========================================
     FLIPKART STORIES
  ======================================== */

  "/stories": {
    title: "Flipkart Stories",

    sections: [
      {
        title: "Shopping Stories",

        content:
          "Explore stories about online shopping, customer experiences and digital commerce.",
      },
      {
        title: "Technology and Innovation",

        content:
          "Modern e-commerce platforms use technology to connect customers with products and improve the shopping experience.",
      },
      {
        title: "Latest Updates",

        content:
          "News and announcements for this demonstration website will appear here.",
      },
    ],
  },

  /* ========================================
     PRESS
  ======================================== */

  "/press": {
    title: "Press",

    sections: [
      {
        title: "News and Announcements",

        content:
          "Project announcements and updates will be available here.",
      },
      {
        title: "Media Information",

        content:
          "This website is an independent educational demonstration of an e-commerce platform.",
      },
    ],
  },

  /* ========================================
     CORPORATE INFORMATION
  ======================================== */

  "/corporate-information": {
    title: "Corporate Information",

    sections: [
      {
        title: "Website Information",

        content:
          "This website is an independent educational e-commerce demonstration and is not affiliated with Flipkart.",
      },
      {
        title: "Business Information",

        content:
          "The website demonstrates product browsing, shopping cart management, customer accounts and checkout workflows.",
      },
      {
        title: "Corporate Details",

        content:
          "Company names and branding are used for design reference and educational demonstration only.",
      },
    ],
  },

  /* ========================================
     PAYMENTS
  ======================================== */

  "/payments": {
    title: "Payments",

    sections: [
      {
        title: "How do I pay for a purchase?",

        content:
          "The demonstration checkout interface includes multiple payment options. Available methods are displayed during checkout.",

        bullets: [
          "Credit Card",
          "Debit Card",
          "UPI",
          "Net Banking",
          "Cash on Delivery",
        ],
      },
      {
        title: "Are there any hidden charges?",

        content:
          "The order summary should display the product price, applicable discounts, delivery charges and final payable amount before order confirmation.",
      },
      {
        title: "What is Cash on Delivery?",

        content:
          "Cash on Delivery is a payment method in which customers pay for eligible orders when they are delivered. This website demonstrates the selection of this payment option.",
      },
      {
        title: "How do I pay using a credit or debit card?",

        content:
          "Select the appropriate payment method during checkout. A production website requires a verified and secure payment gateway to process card payments.",
      },
      {
        title: "How do I pay using UPI?",

        content:
          "UPI allows customers to make payments through supported payment applications. Real UPI transactions are not enabled in this educational project.",
      },
      {
        title: "Is it safe to use my payment details?",

        content:
          "Do not enter real credit card details, debit card details, UPI credentials or banking passwords into this demonstration website.",
      },
      {
        title: "What happens if my payment fails?",

        content:
          "In a production shopping platform, customers should verify their payment status before attempting another transaction.",
      },
    ],
  },

  /* ========================================
     SHIPPING
  ======================================== */

  "/shipping": {
    title: "Shipping",

    sections: [
      {
        title:
          "Why does the delivery date not correspond to the delivery timeline of X-Y business days?",

        content:
          "It is possible that the Seller or our delivery partners have a holiday between the day you placed your order and the date of delivery, which is based on the timelines shown on the product page. In this case, we add a day to the estimated date. Some delivery partners and Sellers do not work on Sundays and this is factored in to the delivery dates.",
      },
      {
        title: "What is the estimated delivery time?",

        content:
          "Sellers generally procure and ship the items within the time specified on the product page. Business days exclude public holidays and Sundays.\n\nEstimated delivery time depends on the following factors:",

        bullets: [
          "The Seller offering the product",
          "Product's availability with the Seller",
          "The destination to which you want the order shipped to and location of the Seller.",
        ],
      },
      {
        title:
          "Why does the estimated delivery time vary for each seller?",

        content:
          "You have probably noticed varying estimated delivery times for sellers of the product you are interested in. Delivery times are influenced by product availability, geographic location of the Seller, your shipping destination and the delivery partner's time-to-deliver in your location.\n\nPlease enter your default pin code on the product page (you don't have to enter it every single time) to know more accurate delivery times on the product page itself.",
      },
      {
        title: "Seller does not/cannot ship to my area. Why?",

        content:
          "Please enter your pincode on the product page (you don't have to enter it every single time) to know whether the product can be delivered to your location.\n\nIf you haven't provided your pincode until the checkout stage, the pincode in your shipping address will be used to check for serviceability.\n\nWhether your location can be serviced or not depends on",

        bullets: [
          "Whether the Seller ships to your location",
          "Legal restrictions, if any, in shipping particular products to your location",
          "The availability of reliable delivery partners in your location",
        ],
      },
      {
        title:
          "Why is the Cash on Delivery option not offered in my location?",

        content:
          "Cash on Delivery availability may depend on the delivery partner, product category, order value and delivery location.",
      },
      {
        title: "What are the delivery charges?",

        content:
          "Delivery charges may vary depending on the product, seller, order value and shipping destination.\n\nAny applicable delivery charges should be displayed in the order summary before completing a purchase.",
      },
      {
        title: "How can I track my order?",

        content:
          "Visit the My Orders section of your account to view available order details.",
      },
      {
        title: "What happens if my order is delayed?",

        content:
          "Delivery delays may occur due to weather conditions, public holidays, transportation issues or product availability.",
      },
      {
        title: "Can I change my delivery address?",

        content:
          "You can manage your delivery address before placing an order. Address changes after confirmation depend on the order status and available delivery options.",
      },
      {
        title: "International Shipping",

        content:
          "Actual domestic and international shipping services are not enabled in this educational demonstration.",
      },
    ],
  },

  /* ========================================
     CANCELLATION AND RETURNS
  ======================================== */

  "/returns": {
    title: "Cancellation & Returns",

    sections: [
      {
        title: "How do I cancel an order?",

        content:
          "Visit the My Orders section of your account and select the order you want to manage. Available cancellation options depend on the implemented order functionality.",
      },
      {
        title: "Can I cancel an order after it is shipped?",

        content:
          "Cancellation eligibility in a production marketplace depends on the order status, seller policy and delivery progress.",
      },
      {
        title: "How do I return a product?",

        content:
          "Product return workflows generally require customers to select an order, provide a return reason and submit a return request.",
      },
      {
        title: "What are the conditions for returning a product?",

        content:
          "Return eligibility generally depends on the product category and applicable seller policy.",

        bullets: [
          "Product condition",
          "Original packaging",
          "Applicable return period",
          "Product accessories and documentation",
          "Seller return policy",
        ],
      },
      {
        title: "When will I receive my refund?",

        content:
          "Refund processing times depend on the payment method and applicable return policy. Real refunds are not processed by this educational website.",
      },
      {
        title: "Can I exchange a product?",

        content:
          "Product exchange availability depends on the product category, seller policy and replacement stock.",
      },
    ],
  },

  /* ========================================
     FAQ
  ======================================== */

  "/faq": {
    title: "Frequently Asked Questions",

    sections: [
      {
        title: "How do I create an account?",

        content:
          "Open the registration page and complete the available account registration form.",
      },
      {
        title: "How do I place an order?",

        content:
          "Select a product, add it to your shopping cart and proceed to checkout.",

        bullets: [
          "Choose a product",
          "Add the product to your cart",
          "Review your shopping cart",
          "Enter demonstration delivery details",
          "Select a payment option",
          "Complete the demonstration order",
        ],
      },
      {
        title: "How do I track my orders?",

        content:
          "Open the My Orders page from your account to view available order information.",
      },
      {
        title: "How do I save products?",

        content:
          "Use the wishlist option on supported product cards to save your favourite products.",
      },
      {
        title: "How do I update my profile?",

        content:
          "Visit the My Account section to view and update available profile information.",
      },
      {
        title: "How do I apply a coupon?",

        content:
          "Visit the My Coupons page to explore available demonstration coupons.",
      },
      {
        title: "Can I make a real purchase?",

        content:
          "This website is an educational demonstration. Real payment processing and product fulfilment are not enabled.",
      },
    ],
  },

  /* ========================================
     TERMS OF USE
  ======================================== */

  "/terms": {
    title: "Terms Of Use",

    sections: [
      {
        title: "Introduction",

        content:
          "This website is intended for educational purposes and demonstrates the functionality of an online shopping platform.",
      },
      {
        title: "Website Usage",

        content:
          "Users should use this demonstration responsibly and avoid submitting confidential or sensitive information.",
      },
      {
        title: "User Account",

        content:
          "Account registration and profile management are provided for demonstrating the customer account experience.",
      },
      {
        title: "Product Information",

        content:
          "Product descriptions, images, prices and offers may be illustrative and should not be treated as real commercial offers.",
      },
      {
        title: "Payments and Transactions",

        content:
          "Real financial transactions are not enabled in this educational demonstration.",
      },
      {
        title: "Intellectual Property",

        content:
          "Third-party names and branding belong to their respective owners. This website is not affiliated with Flipkart.",
      },
    ],
  },

  /* ========================================
     SECURITY
  ======================================== */

  "/security": {
    title: "Security",

    sections: [
      {
        title: "Safe Online Shopping",

        content:
          "Online shopping platforms should protect customer accounts, personal information and payment transactions.",
      },
      {
        title: "Account Security",

        content:
          "Follow these general account safety practices.",

        bullets: [
          "Use strong and unique passwords.",
          "Never share passwords or OTPs.",
          "Avoid suspicious links.",
          "Use trusted devices.",
          "Keep your browser updated.",
        ],
      },
      {
        title: "Payment Security",

        content:
          "Never submit real card details or banking credentials to an unverified payment interface.",
      },
      {
        title: "Secure Transactions",

        content:
          "Production e-commerce platforms require secure connections, verified payment gateways and appropriate data protection controls.",
      },
    ],
  },

  /* ========================================
     PRIVACY
  ======================================== */

  "/privacy": {
    title: "Privacy Policy",

    sections: [
      {
        title: "Introduction",

        content:
          "This page provides general privacy information for this educational e-commerce demonstration.",
      },
      {
        title: "Personal Information",

        content:
          "Avoid entering sensitive personal information into this website.",

        bullets: [
          "Real financial information",
          "Bank account details",
          "Government identification numbers",
          "Confidential documents",
          "Sensitive personal information",
        ],
      },
      {
        title: "Account Information",

        content:
          "The account interface demonstrates registration, login and profile management.",
      },
      {
        title: "Browser Storage",

        content:
          "Some demonstration features may use browser storage to maintain shopping cart or account interface state.",
      },
      {
        title: "Data Protection",

        content:
          "A complete privacy policy and appropriate security controls must be established before this project is used as a production shopping website.",
      },
    ],
  },

  /* ========================================
     SITEMAP
  ======================================== */

  "/sitemap": {
    title: "Sitemap",

    sections: [
      {
        title: "Website Navigation",

        content:
          "Explore all major shopping, account and information pages using the links below.",
      },
    ],
  },

  /* ========================================
     GRIEVANCE REDRESSAL
  ======================================== */

  "/grievance": {
    title: "Grievance Redressal",

    sections: [
      {
        title: "Customer Assistance",

        content:
          "Customer support helps users understand order information, payment options and shopping policies.",
      },
      {
        title: "Order Related Concerns",

        content:
          "Visit My Orders to view available order information and implemented order actions.",
      },
      {
        title: "Customer Feedback",

        content:
          "A production shopping platform should provide an appropriate process for receiving and resolving customer complaints.",
      },
      {
        title: "Support Information",

        content:
          "This educational demonstration does not currently operate a dedicated grievance redressal team.",
      },
    ],
  },

  /* ========================================
     EPR COMPLIANCE
  ======================================== */

  "/epr-compliance": {
    title: "EPR Compliance",

    sections: [
      {
        title: "Extended Producer Responsibility",

        content:
          "Extended Producer Responsibility encourages responsible management of products and packaging at the end of their useful life.",
      },
      {
        title: "Electronic Waste Management",

        content:
          "Responsible disposal and recycling help reduce electronic waste and protect the environment.",
      },
      {
        title: "Responsible Disposal",

        content:
          "Customers should use authorised recycling facilities for electronic waste.",

        bullets: [
          "Avoid disposing of electronics with general household waste.",
          "Use authorised collection centres.",
          "Follow applicable recycling guidelines.",
          "Remove personal data from electronic devices before disposal.",
        ],
      },
      {
        title: "Compliance Information",

        content:
          "This educational project does not claim official EPR registration or certification.",
      },
    ],
  },

  /* ========================================
     FOOD SAFETY
  ======================================== */

  "/food-safety": {
    title: "FSSAI Food Safety Connect App",

    sections: [
      {
        title: "Food Safety",

        content:
          "Food safety information helps consumers make informed purchasing decisions.",
      },
      {
        title: "What should customers check?",

        content:
          "Customers should review relevant product information before purchasing food products.",

        bullets: [
          "Manufacturing date",
          "Expiry date",
          "Product ingredients",
          "Packaging condition",
          "Applicable food safety information",
        ],
      },
      {
        title: "Consumer Awareness",

        content:
          "Visit the official FSSAI website for food safety information and reporting options.",
      },
      {
        title: "Important Information",

        content:
          "This page provides educational information and is not an official FSSAI service.",
      },
    ],
  },

  /* ========================================
     DARK PATTERN CERTIFICATION
  ======================================== */

  "/dark-pattern-certification": {
    title: "Dark Pattern Self-Audit Certification",

    sections: [
      {
        title: "Transparent Shopping Experience",

        content:
          "Shopping interfaces should provide clear prices, transparent choices and accurate product information.",
      },
      {
        title: "Fair Shopping Practices",

        content:
          "Responsible shopping interface design should avoid misleading customers.",

        bullets: [
          "Clear product prices",
          "Transparent delivery charges",
          "Accurate discount information",
          "Clear cancellation options",
          "No misleading urgency messages",
          "No unwanted products added to the cart",
        ],
      },
      {
        title: "Certification Information",

        content:
          "This educational demonstration does not claim to hold an official self-audit certification.",
      },
    ],
  },

  /* ========================================
     BECOME A SELLER
  ======================================== */

  "/seller": {
    title: "Become a Seller",

    sections: [
      {
        title: "Start Your Selling Journey",

        content:
          "An online marketplace allows sellers to list products and reach customers across different locations.",
      },
      {
        title: "How does online selling work?",

        content:
          "A typical marketplace seller workflow includes the following steps.",

        bullets: [
          "Create a seller account",
          "Complete business verification",
          "Add product listings",
          "Manage inventory",
          "Receive customer orders",
          "Manage shipping and payments",
        ],
      },
      {
        title: "Seller Registration",

        content:
          "Seller registration and product management are not yet enabled in this demonstration.",
      },
      {
        title: "Manage Your Business",

        content:
          "Future seller features may include inventory management, product listings, business reports and order management.",
      },
    ],
  },

  /* ========================================
     ADVERTISE
  ======================================== */

  "/advertise": {
    title: "Advertise",

    sections: [
      {
        title: "Promote Your Products",

        content:
          "Product advertising can help businesses improve product visibility and reach relevant customers.",
      },
      {
        title: "Advertising Options",

        content:
          "Online marketplaces may provide several advertising formats.",

        bullets: [
          "Sponsored Products",
          "Homepage Banners",
          "Category Advertisements",
          "Promotional Campaigns",
          "Featured Product Listings",
        ],
      },
      {
        title: "Campaign Management",

        content:
          "Advertising campaign creation, billing and reporting are not yet available in this educational demonstration.",
      },
    ],
  },

  /* ========================================
     GIFT CARDS
  ======================================== */

  "/gift-cards": {
    title: "Gift Cards",

    sections: [
      {
        title: "What are Gift Cards?",

        content:
          "Digital gift cards are prepaid vouchers that can be used for eligible purchases on supported shopping platforms.",
      },
      {
        title: "How do Gift Cards work?",

        content:
          "A typical gift card experience allows customers to select an amount, purchase a voucher and share it with a recipient.",
      },
      {
        title: "How do I redeem a Gift Card?",

        content:
          "Gift card redemption generally requires entering a valid voucher code during checkout.",
      },
      {
        title: "Gift Card Availability",

        content:
          "Gift card purchases and redemption are not enabled in this educational demonstration.",
      },
    ],
  },

  /* ========================================
     HELP CENTER
  ======================================== */

  "/help-center": {
    title: "Help Center",

    sections: [
      {
        title: "What can we help you with?",

        content:
          "Find information about your shopping experience, orders, payments, shipping and account management.",
      },
      {
        title: "Orders and Delivery",

        content:
          "Visit My Orders to view available order information.",
      },
      {
        title: "Payments and Returns",

        content:
          "Explore payment information and cancellation details using the support links below.",
      },
      {
        title: "Account Management",

        content:
          "Visit your account page to manage available profile information, wishlist and shopping preferences.",
      },
    ],
  },
};

/* ==========================================
   QUICK NAVIGATION LINKS
========================================== */

const quickLinks = [
  { label: "Home", path: "/" },

  { label: "Explore Products", path: "/products" },

  { label: "My Orders", path: "/orders" },

  { label: "My Account", path: "/profile" },

  { label: "Shopping Cart", path: "/cart" },

  { label: "My Wishlist", path: "/wishlist" },

  { label: "Notifications", path: "/notifications" },

  { label: "My Coupons", path: "/coupons" },

  { label: "Special Offers", path: "/offers" },

  { label: "Payments", path: "/payments" },

  { label: "Shipping", path: "/shipping" },

  {
    label: "Cancellation & Returns",
    path: "/returns",
  },

  { label: "FAQ", path: "/faq" },

  { label: "Gift Cards", path: "/gift-cards" },

  { label: "Help Center", path: "/help-center" },
];

/* ==========================================
   FOOTER CATEGORY NAVIGATION
========================================== */

const policyCategories = [
  {
    label: "Electronics",
    path: "/category/electronics",
    items: [
      "Mobiles",
      "Laptops",
      "Tablets",
      "Cameras",
      "Headphones",
      "Computer Accessories",
    ],
  },
  {
    label: "TVs & Appliances",
    path: "/category/appliances",
    items: [
      "Televisions",
      "Washing Machines",
      "Refrigerators",
      "Air Conditioners",
      "Kitchen Appliances",
    ],
  },
  {
    label: "Men",
    path: "/category/fashion",
    items: [
      "Men's Clothing",
      "Men's Footwear",
      "Watches",
      "Accessories",
    ],
  },
  {
    label: "Women",
    path: "/category/fashion",
    items: [
      "Women's Clothing",
      "Women's Footwear",
      "Jewellery",
      "Handbags",
    ],
  },
  {
    label: "Baby & Kids",
    path: "/category/toys",
    items: [
      "Kids Clothing",
      "Toys",
      "Baby Care",
      "School Supplies",
    ],
  },
  {
    label: "Home & Furniture",
    path: "/category/home",
    items: [
      "Furniture",
      "Home Decor",
      "Kitchen & Dining",
      "Home Furnishing",
    ],
  },
  {
    label: "Sports, Books & More",
    path: "/products",
    items: [
      "Sports",
      "Books",
      "Fitness",
      "Stationery",
      "Music",
    ],
  },
  {
    label: "Flights",
    path: "https://www.cleartrip.com/",
    items: [],
  },
  {
    label: "Offer Zone",
    path: "/offers",
    items: [],
  },
];

/* ==========================================
   CUSTOM CHEVRON ICON
========================================== */

function SmallChevron() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 4.5L6 7.5L9 4.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ==========================================
   POLICY PAGE CATEGORY MENU
========================================== */

function PolicyCategoryMenu() {
  return (
    <nav
      className="fk-policy-category-nav"
      aria-label="Product categories"
    >
      <div className="fk-policy-category-inner">

        {policyCategories.map((category) => (
          <div
            className="fk-policy-category-item"
            key={category.label}
          >

            {category.path.startsWith("https://") ? (
              <a
                className="fk-policy-category-link"
                href={category.path}
                target="_blank"
                rel="noopener noreferrer"
              >
                {category.label}
              </a>
            ) : (
              <Link
                className="fk-policy-category-link"
                to={category.path}
              >
                {category.label}

                {category.items.length > 0 && (
                  <SmallChevron />
                )}
              </Link>
            )}

            {category.items.length > 0 && (
              <div className="fk-policy-category-dropdown">

                {category.items.map((item) => (
                  <Link
                    key={item}
                    to={`/search?q=${encodeURIComponent(item)}`}
                  >
                    {item}
                  </Link>
                ))}

              </div>
            )}

          </div>
        ))}

      </div>
    </nav>
  );
}

/* ==========================================
   REUSABLE INFORMATION LINKS
========================================== */

function InformationLinks({
  links,
}: {
  links: { label: string; path: string }[];
}) {
  return (
    <ul className="fk-policy-links">
      {links.map((item) => (
        <li key={item.path}>
          <Link to={item.path}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ==========================================
   COMMON FOOTER INFORMATION PAGE
========================================== */

function FooterInformationPage() {
  const { pathname } = useLocation();

  const normalizedPath =
    pathname.replace(/\/+$/, "") || "/";

  const page = footerPages[normalizedPath];

  if (!page) {
    return <NotFoundPage />;
  }

  return (
    <main className="fk-policy-page">

      <article className="fk-policy-container">

        <h1 className="fk-policy-title">
          {page.title}
        </h1>

        {page.description && (
          <p className="fk-policy-description">
            {page.description}
          </p>
        )}

        {/* DYNAMIC PAGE CONTENT */}

        {page.sections.map((section, index) => (
          <section
            className="fk-policy-section"
            key={`${normalizedPath}-${index}`}
          >

            <h2>{section.title}</h2>

            {section.content
              .split("\n\n")
              .filter((paragraph) => paragraph.trim())
              .map((paragraph, paragraphIndex, paragraphs) => (
                <p
                  key={paragraphIndex}
                  className={
                    section.bullets &&
                    paragraphIndex === paragraphs.length - 1
                      ? "fk-policy-list-intro"
                      : undefined
                  }
                >
                  {paragraph}
                </p>
              ))}

            {section.bullets &&
              section.bullets.length > 0 && (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}

            {section.afterContent && (
              <p>{section.afterContent}</p>
            )}

          </section>
        ))}

        {/* SITEMAP LINKS */}

        {normalizedPath === "/sitemap" && (
          <>

            <section className="fk-policy-section">

              <h2>Shopping and Account</h2>

              <InformationLinks links={quickLinks} />

            </section>

            <section className="fk-policy-section">

              <h2>Information and Support</h2>

              <InformationLinks
                links={Object.entries(footerPages)
                  .filter(
                    ([path]) =>
                      path !== "/sitemap" &&
                      !quickLinks.some(
                        (item) => item.path === path
                      )
                  )
                  .map(([path, data]) => ({
                    label: data.title,
                    path,
                  }))}
              />

            </section>

          </>
        )}

        {/* CONTACT AND HELP CENTER LINKS */}

        {(normalizedPath === "/contact" ||
          normalizedPath === "/help-center") && (
          <section className="fk-policy-section">

            <h2>Useful Links</h2>

            <InformationLinks
              links={[
                {
                  label: "My Orders",
                  path: "/orders",
                },
                {
                  label: "My Account",
                  path: "/profile",
                },
                {
                  label: "Payments",
                  path: "/payments",
                },
                {
                  label: "Shipping",
                  path: "/shipping",
                },
                {
                  label: "Cancellation & Returns",
                  path: "/returns",
                },
                {
                  label: "Frequently Asked Questions",
                  path: "/faq",
                },
              ]}
            />

          </section>
        )}

        {/* SHIPPING AND RETURNS SUPPORT */}

        {(normalizedPath === "/shipping" ||
          normalizedPath === "/returns") && (
          <section className="fk-policy-section">

            <h2>Manage your orders</h2>

            <p>
              Visit your{" "}
              <Link to="/orders">
                My Orders
              </Link>
              {" "}page to view available order information.
            </p>

            <p>
              For further information, visit the{" "}
              <Link to="/help-center">
                Help Center
              </Link>
              .
            </p>

          </section>
        )}

        {/* FOOD SAFETY WEBSITE */}

        {normalizedPath === "/food-safety" && (
          <section className="fk-policy-section">

            <h2>Official Food Safety Information</h2>

            <p>
              Visit the{" "}
              <a
                href="https://www.fssai.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
              >
                official FSSAI website
              </a>
              {" "}for more information.
            </p>

          </section>
        )}

        <p className="fk-policy-demo-note">
          Independent educational demonstration.
          Not affiliated with Flipkart.
        </p>

      </article>

    </main>
  );
}

/* ==========================================
   404 PAGE
========================================== */

function NotFoundPage() {
  return (
    <main className="fk-not-found-page">

      <div className="fk-not-found-content">

        <h1>404</h1>

        <h2>Page Not Found</h2>

        <p>
          Sorry, the page you are looking for
          is not available.
        </p>

        <Link
          to="/"
          className="fk-not-found-button"
        >
          Go to Homepage
        </Link>

      </div>

    </main>
  );
}

/* ==========================================
   MAIN APPLICATION LAYOUT
========================================== */

function AppLayout() {
  const { pathname } = useLocation();

  useGlobalHorizontalScroll();

  const normalizedPath =
    pathname.replace(/\/+$/, "") || "/";

  const isFooterInformationPage =
    Object.prototype.hasOwnProperty.call(
      footerPages,
      normalizedPath
    );

  const showCategoryMenu =
    normalizedPath === "/" ||
    normalizedPath === "/products" ||
    normalizedPath === "/search" ||
    normalizedPath.startsWith("/category/");

  return (
    <>

      <ScrollToTop />

      {/* MAIN NAVBAR */}

      {!isFooterInformationPage && (
        <Navbar />
      )}

      {/* EXISTING SHOPPING CATEGORY MENU */}

      {!isFooterInformationPage &&
        showCategoryMenu && (
          <CategoryMenu />
        )}

      {/* FLIPKART INFORMATION PAGE CATEGORY MENU */}

      {isFooterInformationPage && (
        <PolicyCategoryMenu />
      )}

      {/* APPLICATION ROUTES */}

      <Suspense fallback={<PageLoading />}>

        <Routes>

          {/* HOMEPAGE */}

          <Route
            path="/"
            element={<Home />}
          />

          {/* PRODUCT LISTING */}

          <Route
            path="/products"
            element={<Products />}
          />

          {/* SEARCH RESULTS */}

          <Route
            path="/search"
            element={<Products />}
          />

          {/* CATEGORY LANDING PAGE */}

          <Route
            path="/category/:category"
            element={<CategoryLandingPage />}
          />

          {/* PRODUCT DETAILS */}

          <Route
            path="/product/:id"
            element={<ProductDetails />}
          />

          {/* LOGIN */}

          <Route
            path="/login"
            element={<Login />}
          />

          {/* REGISTER */}

          <Route
            path="/register"
            element={<Register />}
          />

          {/* CART */}

          <Route
            path="/cart"
            element={<Cart />}
          />

          {/* CHECKOUT */}

          <Route
            path="/checkout"
            element={<Checkout />}
          />

          {/* WISHLIST */}

          <Route
            path="/wishlist"
            element={<Wishlist />}
          />

          {/* PROFILE */}

          <Route
            path="/profile"
            element={<Profile />}
          />

          {/* MY ORDERS */}

          <Route
            path="/orders"
            element={<MyOrders />}
          />

          {/* NOTIFICATIONS */}

          <Route
            path="/notifications"
            element={<Notifications />}
          />

          {/* COUPONS */}

          <Route
            path="/coupons"
            element={<Coupons />}
          />

          {/* OFFERS */}

          <Route
            path="/offers"
            element={<Offers />}
          />

          {/* ALL FOOTER INFORMATION PAGES */}

          {Object.keys(footerPages).map((path) => (
            <Route
              key={path}
              path={path}
              element={<FooterInformationPage />}
            />
          ))}

          {/* 404 PAGE */}

          <Route
            path="*"
            element={<NotFoundPage />}
          />

        </Routes>

      </Suspense>

      {/* GLOBAL FOOTER */}

      <Footer />

    </>
  );
}

/* ==========================================
   ROOT APPLICATION
========================================== */

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}