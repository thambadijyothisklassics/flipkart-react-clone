
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import {
  ShoppingBag,
  ShoppingCart,
  ShieldCheck,
  MapPin,
  UserRound,
  Package,
  CreditCard,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Truck,
  Zap,
  Minus,
  Plus,
  Tag,
  AlertCircle,
} from "lucide-react";

import { products } from "../data/products";

import {
  getCurrentUser,
  logoutDemoUser,
} from "./Login";

import {
  AddressManager,
  getSavedAddresses,
  formatAddress,
} from "./Profile";

import type { SavedAddress } from "./Profile";

import { createOrderFromPayment } from "./MyOrders";

import type {
  OrderItem,
  OrderPayment,
} from "./MyOrders";

/* ==========================================
   STORAGE KEYS
========================================== */

const CART_KEY = "flipkart-cart";
const BUY_NOW_KEY = "flipkart-buy-now";
const PAYMENT_KEY = "flipkart-demo-payment";

type PaymentMethod = OrderPayment["method"];

/* ==========================================
   DEMO COUPONS
========================================== */

const COUPONS = [
  {
    code: "SAVE10",
    percentage: 10,
    minimum: 0,
    maximum: 500,
  },
  {
    code: "WELCOME20",
    percentage: 20,
    minimum: 1000,
    maximum: 500,
  },
  {
    code: "FLAT100",
    percentage: 0,
    minimum: 999,
    maximum: 100,
  },
];

type Coupon = (typeof COUPONS)[number];

/* ==========================================
   PAYMENT METHODS
========================================== */

const PAYMENT_METHODS: {
  id: PaymentMethod;
  name: string;
  providers: string[];
}[] = [
  {
    id: "upi",
    name: "UPI",
    providers: [
      "PhonePe",
      "Google Pay",
      "Paytm",
      "BHIM UPI",
    ],
  },
  {
    id: "card",
    name: "Credit / Debit Card",
    providers: [
      "Visa",
      "Mastercard",
      "RuPay",
    ],
  },
  {
    id: "netbanking",
    name: "Net Banking",
    providers: [
      "State Bank of India",
      "HDFC Bank",
      "ICICI Bank",
      "Axis Bank",
    ],
  },
  {
    id: "cod",
    name: "Cash on Delivery",
    providers: ["Cash on Delivery"],
  },
];

/* ==========================================
   HELPER FUNCTIONS
========================================== */

function formatPrice(value: number) {
  return `₹${value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function roundPrice(value: number) {
  return Math.round(value * 100) / 100;
}

function getOriginalPrice(item: OrderItem) {
  return Math.max(
    item.price,
    Number(item.originalPrice) || item.price
  );
}

function getStock(id: string | number) {
  const product = products.find(
    (entry) => String(entry.id) === String(id)
  );

  if (!product) return 0;

  const data = product as unknown as Record<string, unknown>;

  return typeof data.stock === "number"
    ? data.stock
    : 10;
}

function sameVariant(
  first: OrderItem,
  second: OrderItem
) {
  return (
    String(first.id) === String(second.id) &&
    (first.size || "") === (second.size || "") &&
    (first.color || "") === (second.color || "")
  );
}

/* ==========================================
   READ CHECKOUT PRODUCTS
========================================== */

function readCheckoutItems(
  isBuyNow: boolean
): OrderItem[] {
  try {
    const raw = isBuyNow
      ? sessionStorage.getItem(BUY_NOW_KEY)
      : localStorage.getItem(CART_KEY);

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    const source = isBuyNow
      ? [parsed]
      : parsed;

    if (!Array.isArray(source)) return [];

    const result: OrderItem[] = [];

    for (const item of source) {
      if (!item || item.id == null) return [];

      const product = products.find(
        (entry) =>
          String(entry.id) === String(item.id)
      );

      if (!product) return [];

      const data =
        product as unknown as Record<string, unknown>;

      const quantity = isBuyNow
        ? 1
        : Number(item.quantity);

      const price = Number(data.price);

      if (
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        return [];
      }

      result.push({
        id: product.id,

        name: String(
          data.name || data.title || item.name
        ),

        image: String(
          data.image || item.image || ""
        ),

        price,

        originalPrice:
          Number(data.originalPrice) || price,

        brand: String(
          data.brand || item.brand || ""
        ),

        quantity,

        size:
          typeof item.size === "string"
            ? item.size
            : undefined,

        color:
          typeof item.color === "string"
            ? item.color
            : undefined,
      });
    }

    return result;
  } catch {
    return [];
  }
}

/* ==========================================
   PRODUCT IMAGE
========================================== */

function CheckoutImage({
  item,
}: {
  item: OrderItem;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <Link
      to={`/product/${item.id}`}
      className="fk-co11-product-image"
    >
      {item.image && !failed ? (
        <img
          src={item.image}
          alt={item.name}
          onError={() => setFailed(true)}
        />
      ) : (
        <Package size={36} />
      )}
    </Link>
  );
}

/* ==========================================
   CHECKOUT CONTENT
========================================== */

function CheckoutContent({
  isBuyNow,
}: {
  isBuyNow: boolean;
}) {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] =
    useState(getCurrentUser);

  const [items, setItems] = useState<OrderItem[]>(
    () => readCheckoutItems(isBuyNow)
  );

  const [activeStep, setActiveStep] =
    useState(getCurrentUser() ? 2 : 1);

  const [selectedAddress, setSelectedAddress] =
    useState<SavedAddress | null>(null);

  const [message, setMessage] = useState("");

  const [couponInput, setCouponInput] =
    useState("");

  const [appliedCoupon, setAppliedCoupon] =
    useState<Coupon | null>(null);

  const [couponMessage, setCouponMessage] =
    useState("");

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("upi");

  const [provider, setProvider] =
    useState("PhonePe");

  const [paymentResult, setPaymentResult] =
    useState<OrderPayment | null>(null);

  const [paymentMessage, setPaymentMessage] =
    useState("");

  const [confirming, setConfirming] =
    useState(false);

  const checkoutPath = isBuyNow
    ? "/checkout?mode=buy-now"
    : "/checkout";

  const loginPath =
    `/login?redirect=${encodeURIComponent(checkoutPath)}`;

  const registerPath =
    `/register?redirect=${encodeURIComponent(checkoutPath)}`;

  const userId = currentUser?.id;

  /* ========================================
     SYNCHRONIZE CUSTOMER LOGIN
  ======================================== */

  useEffect(() => {
    function syncUser() {
      setCurrentUser(getCurrentUser());
    }

    window.addEventListener(
      "auth-updated",
      syncUser
    );

    window.addEventListener(
      "storage",
      syncUser
    );

    window.addEventListener(
      "focus",
      syncUser
    );

    return () => {
      window.removeEventListener(
        "auth-updated",
        syncUser
      );

      window.removeEventListener(
        "storage",
        syncUser
      );

      window.removeEventListener(
        "focus",
        syncUser
      );
    };
  }, []);

  useEffect(() => {
    setSelectedAddress(null);
    setActiveStep(userId ? 2 : 1);
    setPaymentResult(null);
    setMessage("");
  }, [userId]);

  /* ========================================
     SYNCHRONIZE CART
  ======================================== */

  useEffect(() => {
    function syncItems() {
      setItems(readCheckoutItems(isBuyNow));
    }

    window.addEventListener(
      "cart-updated",
      syncItems
    );

    window.addEventListener(
      "storage",
      syncItems
    );

    window.addEventListener(
      "focus",
      syncItems
    );

    return () => {
      window.removeEventListener(
        "cart-updated",
        syncItems
      );

      window.removeEventListener(
        "storage",
        syncItems
      );

      window.removeEventListener(
        "focus",
        syncItems
      );
    };
  }, [isBuyNow]);

  /* ========================================
     SYNCHRONIZE SAVED ADDRESS
  ======================================== */

  useEffect(() => {
    function syncAddress() {
      if (!userId || !selectedAddress) return;

      const updated = getSavedAddresses(userId).find(
        (address) =>
          address.id === selectedAddress.id
      );

      if (!updated) {
        setSelectedAddress(null);
        setActiveStep(2);
        setPaymentResult(null);
        return;
      }

      if (
        JSON.stringify(updated) !==
        JSON.stringify(selectedAddress)
      ) {
        setSelectedAddress(updated);
        setPaymentResult(null);
      }
    }

    window.addEventListener(
      "addresses-updated",
      syncAddress
    );

    window.addEventListener(
      "storage",
      syncAddress
    );

    return () => {
      window.removeEventListener(
        "addresses-updated",
        syncAddress
      );

      window.removeEventListener(
        "storage",
        syncAddress
      );
    };
  }, [userId, selectedAddress]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* ========================================
     PRICE CALCULATIONS
  ======================================== */

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const originalTotal = items.reduce(
    (total, item) =>
      total +
      getOriginalPrice(item) * item.quantity,
    0
  );

  const subtotal = roundPrice(
    items.reduce(
      (total, item) =>
        total + item.price * item.quantity,
      0
    )
  );

  const productDiscount = roundPrice(
    originalTotal - subtotal
  );

  const deliveryCharge =
    subtotal === 0 || subtotal >= 499
      ? 0
      : 40;

  const couponEligible =
    appliedCoupon !== null &&
    subtotal >= appliedCoupon.minimum;

  const couponDiscount =
    appliedCoupon && couponEligible
      ? roundPrice(
          Math.min(
            subtotal,
            appliedCoupon.maximum,
            appliedCoupon.percentage > 0
              ? subtotal *
                appliedCoupon.percentage / 100
              : appliedCoupon.maximum
          )
        )
      : 0;

  const finalAmount = roundPrice(
    subtotal - couponDiscount + deliveryCharge
  );

  const totalSavings = roundPrice(
    productDiscount + couponDiscount
  );

  const hasStockIssue = items.some(
    (item) => {
      const quantity = items
        .filter(
          (entry) =>
            String(entry.id) === String(item.id)
        )
        .reduce(
          (total, entry) =>
            total + entry.quantity,
          0
        );

      return quantity > getStock(item.id);
    }
  );

  const checkoutSignature = JSON.stringify({
    userId,
    items,
    selectedAddress,
    couponCode: couponEligible
      ? appliedCoupon?.code
      : "",
    couponDiscount,
    deliveryCharge,
    finalAmount,
    isBuyNow,
  });

  useEffect(() => {
    setPaymentResult(null);
    setPaymentMessage("");

    try {
      sessionStorage.removeItem(PAYMENT_KEY);
    } catch {
      // Browser storage unavailable.
    }
  }, [checkoutSignature]);

  /* ========================================
     SELECT DELIVERY ADDRESS
  ======================================== */

  function selectDeliveryAddress(
    address: SavedAddress
  ) {
    const user = getCurrentUser();

    if (!user || address.userId !== user.id) {
      setMessage(
        "Please login and select a valid address."
      );
      return;
    }

    setSelectedAddress(address);
    setActiveStep(3);
    setMessage("");

    try {
      localStorage.setItem(
        "deliveryLocation",
        address.pincode
      );
    } catch {
      // Address remains selected.
    }
  }

  /* ========================================
     UPDATE PRODUCT QUANTITY
  ======================================== */

  function updateQuantity(
    item: OrderItem,
    change: number
  ) {
    if (isBuyNow) return;

    try {
      const cart = readCheckoutItems(false);

      const existing = cart.find(
        (entry) => sameVariant(entry, item)
      );

      if (!existing) {
        setMessage(
          "This product is no longer in your cart."
        );
        return;
      }

      const nextQuantity =
        existing.quantity + change;

      if (nextQuantity < 1) return;

      const combinedQuantity = cart
        .filter(
          (entry) =>
            String(entry.id) === String(item.id)
        )
        .reduce(
          (total, entry) =>
            total + entry.quantity,
          0
        );

      if (
        combinedQuantity + change >
        getStock(item.id)
      ) {
        setMessage(
          "Maximum available stock reached."
        );
        return;
      }

      const updated = cart.map((entry) =>
        sameVariant(entry, item)
          ? {
              ...entry,
              quantity: nextQuantity,
            }
          : entry
      );

      localStorage.setItem(
        CART_KEY,
        JSON.stringify(updated)
      );

      setItems(updated);
      setMessage("");
      setPaymentResult(null);

      window.dispatchEvent(
        new Event("cart-updated")
      );
    } catch {
      setMessage(
        "Unable to update product quantity."
      );
    }
  }

  /* ========================================
     APPLY COUPON
  ======================================== */

  function applyCoupon() {
    const code =
      couponInput.trim().toUpperCase();

    const coupon = COUPONS.find(
      (entry) => entry.code === code
    );

    if (!coupon) {
      setCouponMessage(
        "Invalid coupon code."
      );
      return;
    }

    if (subtotal < coupon.minimum) {
      setCouponMessage(
        `Minimum purchase of ${formatPrice(
          coupon.minimum
        )} required.`
      );
      return;
    }

    setAppliedCoupon(coupon);
    setCouponInput(code);
    setCouponMessage(
      `${code} applied successfully.`
    );
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMessage("");
  }

  /* ========================================
     VALIDATE CHECKOUT
  ======================================== */

  function validateCheckout() {
    const user = getCurrentUser();

    if (!user || user.id !== currentUser?.id) {
      setMessage("Please login to continue.");
      setActiveStep(1);
      return false;
    }

    if (
      !selectedAddress ||
      selectedAddress.userId !== user.id
    ) {
      setMessage(
        "Please select a delivery address."
      );
      setActiveStep(2);
      return false;
    }

    const savedAddress =
      getSavedAddresses(user.id).find(
        (address) =>
          address.id === selectedAddress.id
      );

    if (
      !savedAddress ||
      JSON.stringify(savedAddress) !==
        JSON.stringify(selectedAddress)
    ) {
      setMessage(
        "Your address has changed. Select it again."
      );
      setActiveStep(2);
      return false;
    }

    const latestItems =
      readCheckoutItems(isBuyNow);

    if (
      items.length === 0 ||
      JSON.stringify(latestItems) !==
        JSON.stringify(items)
    ) {
      setItems(latestItems);
      setMessage(
        "Your cart has changed. Review your order."
      );
      setActiveStep(3);
      return false;
    }

    if (hasStockIssue) {
      setMessage(
        "Please review product availability."
      );
      setActiveStep(3);
      return false;
    }

    if (appliedCoupon && !couponEligible) {
      setMessage(
        "Your coupon is no longer eligible. Remove it or update your order."
      );
      setActiveStep(3);
      return false;
    }

    setMessage("");
    return true;
  }

  /* ========================================
     CONTINUE TO PAYMENT
  ======================================== */

  function continueToPayment() {
    if (!validateCheckout()) return;

    setPaymentResult(null);
    setPaymentMessage("");
    setActiveStep(4);
  }

  /* ========================================
     SELECT PAYMENT METHOD
  ======================================== */

  function selectPaymentMethod(
    method: PaymentMethod
  ) {
    const selected = PAYMENT_METHODS.find(
      (entry) => entry.id === method
    );

    setPaymentMethod(method);

    setProvider(
      selected?.providers[0] || ""
    );

    setPaymentResult(null);
    setPaymentMessage("");
  }

  /* ========================================
     SIMULATE PAYMENT
  ======================================== */

  function simulatePayment(success: boolean) {
    setPaymentMessage("");
    setPaymentResult(null);

    try {
      sessionStorage.removeItem(PAYMENT_KEY);
    } catch {
      setPaymentMessage(
        "Browser storage is unavailable."
      );
      return;
    }

    if (!validateCheckout()) return;

    if (!currentUser || !selectedAddress) return;

    if (!success) {
      setPaymentMessage(
        "Demo payment failed. Please try again."
      );
      return;
    }

    const validProvider = PAYMENT_METHODS
      .find(
        (entry) => entry.id === paymentMethod
      )
      ?.providers.includes(provider);

    if (!validProvider) {
      setPaymentMessage(
        "Please select a payment provider."
      );
      return;
    }

    try {
      const result: OrderPayment = {
        transactionId:
          `DEMO-${crypto.randomUUID()}`,

        method: paymentMethod,

        provider,

        amount: finalAmount,

        status:
          paymentMethod === "cod"
            ? "cod-pending"
            : "paid-demo",

        createdAt: new Date().toISOString(),

        userId: currentUser.id,

        addressId: String(
          selectedAddress.id
        ),

        checkoutMode: isBuyNow
          ? "buy-now"
          : "cart",

        items: items.map((item) => ({
          ...item,
        })),

        couponCode:
          couponEligible
            ? appliedCoupon?.code || ""
            : "",

        couponDiscount,

        deliveryCharge,
      };

      sessionStorage.setItem(
        PAYMENT_KEY,
        JSON.stringify(result)
      );

      setPaymentResult(result);
    } catch {
      setPaymentMessage(
        "Unable to save demo payment."
      );
    }
  }

  /* ========================================
     MODULE 14 - CONFIRM ORDER
  ======================================== */

  function confirmOrder() {
    if (
      confirming ||
      !paymentResult ||
      !selectedAddress
    ) {
      return;
    }

    if (!validateCheckout()) return;

    if (
      paymentResult.amount !== finalAmount ||
      paymentResult.couponDiscount !==
        couponDiscount ||
      paymentResult.deliveryCharge !==
        deliveryCharge ||
      paymentResult.couponCode !==
        (couponEligible
          ? appliedCoupon?.code || ""
          : "") ||
      paymentResult.checkoutMode !==
        (isBuyNow ? "buy-now" : "cart") ||
      JSON.stringify(paymentResult.items) !==
        JSON.stringify(items)
    ) {
      setPaymentResult(null);
      setPaymentMessage(
        "Your order has changed. Please repeat the demo payment."
      );
      return;
    }

    setConfirming(true);
    setPaymentMessage("");

    try {
      const order = createOrderFromPayment(
        paymentResult,
        selectedAddress
      );

      navigate(
        `/orders?confirmed=${encodeURIComponent(
          order.id
        )}`,
        { replace: true }
      );
    } catch (error) {
      setPaymentMessage(
        error instanceof Error
          ? error.message
          : "Unable to confirm your order."
      );
    } finally {
      setConfirming(false);
    }
  }

  /* ========================================
     RETURN TO ORDER SUMMARY
  ======================================== */

  function backToSummary() {
    setPaymentResult(null);
    setPaymentMessage("");
    setActiveStep(3);

    try {
      sessionStorage.removeItem(PAYMENT_KEY);
    } catch {
      // Browser storage unavailable.
    }
  }

  /* ========================================
     CHANGE CUSTOMER ACCOUNT
  ======================================== */

  function changeAccount() {
    logoutDemoUser();
    navigate(loginPath);
  }

  /* ========================================
     CANCEL CHECKOUT
  ======================================== */

  function cancelCheckout() {
    try {
      sessionStorage.removeItem(PAYMENT_KEY);

      if (isBuyNow) {
        sessionStorage.removeItem(BUY_NOW_KEY);
      }
    } catch {
      // Continue navigation.
    }

    if (isBuyNow) {
      navigate(
        items[0]
          ? `/product/${items[0].id}`
          : "/products"
      );
    } else {
      navigate("/cart");
    }
  }

  /* ========================================
     EMPTY CHECKOUT
  ======================================== */

  if (items.length === 0) {
    return (
      <main className="fk-co11-page">

        <div className="fk-co11-empty">

          <ShoppingBag size={65} />

          <h2>No Products to Checkout</h2>

          <p>
            Please select a product to continue.
          </p>

          <Link
            to="/products"
            className="fk-order-primary"
          >
            CONTINUE SHOPPING
          </Link>

        </div>

      </main>
    );
  }

  /* ========================================
     MAIN CHECKOUT PAGE
  ======================================== */

  return (
    <main className="fk-co11-page">

      <div className="fk-co11-container">

        {/* BREADCRUMB */}

        <div className="fk-co11-breadcrumb">

          <Link to="/">Home</Link>

          <ChevronRight size={14} />

          <Link to="/cart">Cart</Link>

          <ChevronRight size={14} />

          <span>Checkout</span>

        </div>

        {/* PAGE HEADING */}

        <div className="fk-co11-heading">

          <div>

            <h1>Secure Checkout</h1>

            <p>
              Complete your order in a few steps.
            </p>

          </div>

          <span className="fk-co11-mode">

            {isBuyNow ? (
              <Zap size={17} />
            ) : (
              <ShoppingCart size={17} />
            )}

            {isBuyNow
              ? "Direct Purchase"
              : "Cart Checkout"}

          </span>

        </div>

        <div className="fk-co11-layout">

          {/* LEFT SIDE */}

          <div className="fk-co11-left">

            {/* ==============================
                STEP 1 - CUSTOMER DETAILS
            ============================== */}

            <section className="fk-co11-step">

              <div
                className={`fk-co11-step-header ${
                  activeStep === 1
                    ? "active"
                    : ""
                }`}
              >

                <span className="fk-co11-step-number">
                  1
                </span>

                <UserRound size={19} />

                <h3>CUSTOMER DETAILS</h3>

                {currentUser && (
                  <CheckCircle2 size={19} />
                )}

                {currentUser && (

                  <button
                    type="button"
                    className="fk-co11-change"
                    onClick={changeAccount}
                  >
                    CHANGE
                  </button>

                )}

              </div>

              <div className="fk-co11-step-body">

                {currentUser ? (

                  <div className="fk-co11-customer">

                    <strong>
                      {currentUser.name}
                    </strong>

                    <p>
                      +91 {currentUser.mobile}
                    </p>

                    <p>{currentUser.email}</p>

                    <span>
                      Demo account active
                    </span>

                    {activeStep === 1 && (

                      <button
                        type="button"
                        className="fk-order-primary"
                        onClick={() =>
                          setActiveStep(2)
                        }
                      >
                        CONTINUE
                      </button>

                    )}

                  </div>

                ) : (

                  <div className="fk-co11-login-required">

                    <p>
                      Login or register to continue
                      your purchase.
                    </p>

                    <Link
                      to={loginPath}
                      className="fk-order-primary"
                    >
                      LOGIN
                    </Link>

                    <Link
                      to={registerPath}
                      className="fk-order-outline"
                    >
                      REGISTER
                    </Link>

                  </div>

                )}

              </div>

            </section>

            {/* ==============================
                STEP 2 - DELIVERY ADDRESS
            ============================== */}

            <section className="fk-co11-step">

              <div
                className={`fk-co11-step-header ${
                  activeStep === 2
                    ? "active"
                    : ""
                }`}
              >

                <span className="fk-co11-step-number">
                  2
                </span>

                <MapPin size={19} />

                <h3>DELIVERY ADDRESS</h3>

                {selectedAddress && (
                  <CheckCircle2 size={19} />
                )}

                {selectedAddress &&
                  activeStep > 2 && (

                    <button
                      type="button"
                      className="fk-co11-change"
                      onClick={() => {
                        setActiveStep(2);
                        setPaymentResult(null);
                      }}
                    >
                      CHANGE
                    </button>

                  )}

              </div>

              {currentUser &&
                activeStep === 2 && (

                  <div className="fk-co11-step-body">

                    <AddressManager
                      key={currentUser.id}
                      user={currentUser}
                      checkout
                      selectedId={
                        selectedAddress?.id
                      }
                      onSelect={
                        selectDeliveryAddress
                      }
                    />

                  </div>

                )}

              {selectedAddress &&
                activeStep > 2 && (

                  <div className="fk-co11-selected-address">

                    <strong>
                      {selectedAddress.name}
                    </strong>

                    <span>
                      {selectedAddress.addressType}
                    </span>

                    <p>
                      {formatAddress(
                        selectedAddress
                      )}
                    </p>

                    <p>
                      Mobile: +91{" "}
                      {selectedAddress.mobile}
                    </p>

                  </div>

                )}

            </section>

            {/* ==============================
                STEP 3 - ORDER SUMMARY
            ============================== */}

            <section className="fk-co11-step">

              <div
                className={`fk-co11-step-header ${
                  activeStep === 3
                    ? "active"
                    : ""
                }`}
              >

                <span className="fk-co11-step-number">
                  3
                </span>

                <Package size={19} />

                <h3>ORDER SUMMARY</h3>

                {activeStep > 3 && (
                  <CheckCircle2 size={19} />
                )}

                {activeStep > 3 && (

                  <button
                    type="button"
                    className="fk-co11-change"
                    onClick={backToSummary}
                  >
                    CHANGE
                  </button>

                )}

              </div>

              <div className="fk-co11-products">

                {items.map((item, index) => {

                  const discount = Math.round(
                    (
                      (
                        getOriginalPrice(item) -
                        item.price
                      ) /
                      (getOriginalPrice(item) || 1)
                    ) * 100
                  );

                  return (

                    <article
                      className="fk-co11-product"
                      key={`${item.id}-${item.size}-${item.color}-${index}`}
                    >

                      <CheckoutImage item={item} />

                      <div className="fk-co11-product-info">

                        <small>{item.brand}</small>

                        <Link
                          to={`/product/${item.id}`}
                        >
                          {item.name}
                        </Link>

                        <div className="fk-co11-variants">

                          {item.size && (
                            <span>
                              Size: {item.size}
                            </span>
                          )}

                          {item.color && (
                            <span>
                              Color: {item.color}
                            </span>
                          )}

                          <span>
                            Qty: {item.quantity}
                          </span>

                        </div>

                        <div className="fk-co11-prices">

                          <strong>
                            {formatPrice(item.price)}
                          </strong>

                          {getOriginalPrice(item) >
                            item.price && (

                              <del>
                                {formatPrice(
                                  getOriginalPrice(item)
                                )}
                              </del>

                            )}

                          {discount > 0 && (
                            <span>
                              {discount}% off
                            </span>
                          )}

                        </div>

                        {!isBuyNow &&
                          activeStep === 3 && (

                            <div className="fk-co-fixed-quantity">

                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={
                                  item.quantity <= 1
                                }
                                onClick={() =>
                                  updateQuantity(
                                    item,
                                    -1
                                  )
                                }
                              >
                                <Minus size={15} />
                              </button>

                              <span>
                                {item.quantity}
                              </span>

                              <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={
                                  item.quantity >=
                                  getStock(item.id)
                                }
                                onClick={() =>
                                  updateQuantity(
                                    item,
                                    1
                                  )
                                }
                              >
                                <Plus size={15} />
                              </button>

                            </div>

                          )}

                        <div className="fk-co11-delivery">

                          <Truck size={15} />

                          <span>
                            Demo delivery
                          </span>

                        </div>

                      </div>

                      <strong className="fk-co11-item-total">

                        {formatPrice(
                          item.price *
                          item.quantity
                        )}

                      </strong>

                    </article>

                  );
                })}

              </div>

              {activeStep === 3 &&
                currentUser &&
                selectedAddress && (

                  <div className="fk-co11-continue-row">

                    <span>
                      Total: {formatPrice(finalAmount)}
                    </span>

                    <button
                      type="button"
                      className="fk-co-fixed-orange"
                      disabled={hasStockIssue}
                      onClick={continueToPayment}
                    >
                      CONTINUE TO PAYMENT
                    </button>

                  </div>

                )}

              {hasStockIssue && (

                <div className="fk-co11-error">

                  Some products exceed available
                  demo stock.

                </div>

              )}

            </section>

            {/* ==============================
                STEP 4 - PAYMENT OPTIONS
            ============================== */}

            <section className="fk-co11-step">

              <div
                className={`fk-co11-step-header ${
                  activeStep === 4
                    ? "active"
                    : ""
                }`}
              >

                <span className="fk-co11-step-number">
                  4
                </span>

                <CreditCard size={19} />

                <h3>PAYMENT OPTIONS</h3>

              </div>

              {activeStep === 4 &&
                currentUser &&
                selectedAddress && (

                  <div className="fk-co-fixed-payment">

                    {paymentResult ? (

                      /* PAYMENT SUCCESS */

                      <div className="fk-pay-success">

                        <div className="fk-pay-success-icon">

                          <CheckCircle2 size={55} />

                        </div>

                        <span className="fk-pay-demo-badge">
                          DEMO TRANSACTION
                        </span>

                        <h2>

                          {paymentResult.method === "cod"
                            ? "Cash on Delivery Selected"
                            : "Demo Payment Successful"}

                        </h2>

                        <p>
                          Confirm your order to
                          complete checkout.
                        </p>

                        <div className="fk-pay-success-amount">

                          <small>
                            {paymentResult.method === "cod"
                              ? "Amount Due at Delivery"
                              : "Simulated Payment Amount"}
                          </small>

                          <strong>
                            {formatPrice(
                              paymentResult.amount
                            )}
                          </strong>

                        </div>

                        <div className="fk-pay-receipt">

                          <div>

                            <span>
                              Transaction Reference
                            </span>

                            <strong className="fk-pay-reference">
                              {paymentResult.transactionId}
                            </strong>

                          </div>

                          <div>

                            <span>Payment Method</span>

                            <strong>

                              {
                                PAYMENT_METHODS.find(
                                  (entry) =>
                                    entry.id ===
                                    paymentResult.method
                                )?.name
                              }

                            </strong>

                          </div>

                          <div>

                            <span>Provider</span>

                            <strong>
                              {paymentResult.provider}
                            </strong>

                          </div>

                          <div>

                            <span>Payment Status</span>

                            <strong>

                              {paymentResult.method === "cod"
                                ? "Pending at Delivery"
                                : "Paid (Demo)"}

                            </strong>

                          </div>

                          {paymentResult.couponCode && (

                            <div>

                              <span>Coupon</span>

                              <strong>
                                {paymentResult.couponCode}
                              </strong>

                            </div>

                          )}

                        </div>

                        <div className="fk-pay-information">

                          <ShieldCheck size={20} />

                          <p>
                            This is a demo transaction.
                            No real money has been charged.
                          </p>

                        </div>

                        <div className="fk-pay-confirm-actions">

                          <button
                            type="button"
                            className="fk-co-fixed-orange"
                            disabled={confirming}
                            onClick={confirmOrder}
                          >

                            <CheckCircle2 size={19} />

                            {confirming
                              ? "CONFIRMING..."
                              : "CONFIRM ORDER"}

                          </button>

                          <button
                            type="button"
                            className="fk-order-outline"
                            onClick={backToSummary}
                          >

                            <ArrowLeft size={17} />

                            BACK TO ORDER SUMMARY

                          </button>

                        </div>

                      </div>

                    ) : (

                      /* PAYMENT SELECTION */

                      <div className="fk-co-fixed-methods">

                        <div className="fk-co-fixed-demo">

                          <ShieldCheck size={20} />

                          <p>
                            Demo payment only. Do not
                            enter real card numbers,
                            UPI PINs or bank credentials.
                          </p>

                        </div>

                        {PAYMENT_METHODS.map((method) => (

                          <div
                            key={method.id}
                            className={`fk-co-fixed-method ${
                              paymentMethod === method.id
                                ? "selected"
                                : ""
                            }`}
                          >

                            <label>

                              <input
                                type="radio"
                                name="payment-method"
                                checked={
                                  paymentMethod ===
                                  method.id
                                }
                                onChange={() =>
                                  selectPaymentMethod(
                                    method.id
                                  )
                                }
                              />

                              <strong>
                                {method.name}
                              </strong>

                            </label>

                            {paymentMethod ===
                              method.id && (

                                <div className="fk-co-fixed-providers">

                                  {method.id !== "cod" && (

                                    <>

                                      <p>
                                        Select demo provider
                                      </p>

                                      {method.providers.map(
                                        (entry) => (

                                          <label key={entry}>

                                            <input
                                              type="radio"
                                              name="payment-provider"
                                              checked={
                                                provider === entry
                                              }
                                              onChange={() =>
                                                setProvider(entry)
                                              }
                                            />

                                            {entry}

                                          </label>

                                        )
                                      )}

                                    </>

                                  )}

                                  {method.id === "cod" && (

                                    <p>
                                      Pay at delivery
                                      in this demo scenario.
                                    </p>

                                  )}

                                  <button
                                    type="button"
                                    className="fk-co-fixed-orange"
                                    onClick={() =>
                                      simulatePayment(true)
                                    }
                                  >

                                    {method.id === "cod"
                                      ? "CONTINUE WITH COD"
                                      : `SIMULATE PAYMENT ${formatPrice(
                                          finalAmount
                                        )}`}

                                  </button>

                                  {method.id !== "cod" && (

                                    <button
                                      type="button"
                                      className="fk-order-outline"
                                      onClick={() =>
                                        simulatePayment(false)
                                      }
                                    >
                                      SIMULATE FAILED PAYMENT
                                    </button>

                                  )}

                                </div>

                              )}

                          </div>

                        ))}

                        <button
                          type="button"
                          className="fk-order-outline"
                          onClick={backToSummary}
                        >

                          <ArrowLeft size={17} />

                          BACK TO ORDER SUMMARY

                        </button>

                      </div>

                    )}

                    {paymentMessage && (

                      <div
                        className="fk-co11-error"
                        role="alert"
                      >

                        <AlertCircle size={18} />

                        {paymentMessage}

                      </div>

                    )}

                  </div>

                )}

            </section>

            {/* GENERAL ERROR MESSAGE */}

            {message && (

              <div
                className="fk-co11-error"
                role="alert"
              >

                <AlertCircle size={18} />

                {message}

              </div>

            )}

            <button
              type="button"
              className="fk-co11-back"
              onClick={cancelCheckout}
            >

              <ArrowLeft size={17} />

              {isBuyNow
                ? "Back to Product"
                : "Back to Cart"}

            </button>

          </div>

          {/* ================================
              RIGHT SIDE - PRICE DETAILS
          ================================ */}

          <aside className="fk-co11-right">

            {/* COUPON SECTION */}

            <div className="fk-co-fixed-coupon">

              <h3>

                <Tag size={18} />

                APPLY COUPON

              </h3>

              <div className="fk-co-fixed-coupon-input">

                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponInput}
                  disabled={activeStep === 4}
                  onChange={(event) =>
                    setCouponInput(
                      event.target.value.toUpperCase()
                    )
                  }
                />

                <button
                  type="button"
                  disabled={activeStep === 4}
                  onClick={applyCoupon}
                >
                  APPLY
                </button>

              </div>

              {couponMessage && (

                <p className="fk-co-fixed-coupon-message">
                  {couponMessage}
                </p>

              )}

              {appliedCoupon && (

                <div className="fk-co-fixed-applied">

                  <span>

                    {appliedCoupon.code}

                    {couponEligible
                      ? ` — Saved ${formatPrice(
                          couponDiscount
                        )}`
                      : " — Minimum purchase not met"}

                  </span>

                  <button
                    type="button"
                    disabled={activeStep === 4}
                    onClick={removeCoupon}
                  >
                    REMOVE
                  </button>

                </div>

              )}

              <div className="fk-co-fixed-coupon-hints">

                <small>Available demo coupons</small>

                {COUPONS.map((coupon) => (

                  <button
                    key={coupon.code}
                    type="button"
                    disabled={activeStep === 4}
                    onClick={() =>
                      setCouponInput(coupon.code)
                    }
                  >
                    {coupon.code}
                  </button>

                ))}

              </div>

            </div>

            {/* PRICE SUMMARY */}

            <div className="fk-co11-summary">

              <h3>PRICE DETAILS</h3>

              <div className="fk-co-fixed-price-rows">

                <div>

                  <span>
                    Price ({totalQuantity} items)
                  </span>

                  <strong>
                    {formatPrice(originalTotal)}
                  </strong>

                </div>

                <div>

                  <span>Discount</span>

                  <strong className="fk-order-green">
                    - {formatPrice(productDiscount)}
                  </strong>

                </div>

                <div>

                  <span>Coupon Discount</span>

                  <strong className="fk-order-green">
                    - {formatPrice(couponDiscount)}
                  </strong>

                </div>

                <div>

                  <span>Delivery Charges</span>

                  <strong>

                    {deliveryCharge === 0
                      ? "FREE"
                      : formatPrice(deliveryCharge)}

                  </strong>

                </div>

                <div className="fk-co-fixed-total">

                  <span>Total Amount</span>

                  <strong>
                    {formatPrice(finalAmount)}
                  </strong>

                </div>

                {totalSavings > 0 && (

                  <p className="fk-order-green">

                    You will save{" "}

                    {formatPrice(totalSavings)}

                    {" "}on this order.

                  </p>

                )}

              </div>

            </div>

            <div className="fk-co11-security">

              <ShieldCheck size={23} />

              <p>
                Demo checkout. No real payments
                or shipments are initiated.
              </p>

            </div>

            {isBuyNow && (

              <div className="fk-co11-direct-note">

                <Zap size={18} />

                <p>
                  Buy Now will not remove your
                  existing shopping cart products.
                </p>

              </div>

            )}

          </aside>

        </div>

      </div>

    </main>
  );
}

/* ==========================================
   DEFAULT EXPORT
========================================== */

export default function Checkout() {
  const [searchParams] = useSearchParams();

  const isBuyNow =
    searchParams.get("mode") === "buy-now";

  return (
    <CheckoutContent
      key={isBuyNow ? "buy-now" : "cart"}
      isBuyNow={isBuyNow}
    />
  );
}
