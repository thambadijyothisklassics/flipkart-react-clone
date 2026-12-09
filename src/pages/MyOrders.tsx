
import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  Truck,
  CheckCircle2,
  Circle,
  MapPin,
  CreditCard,
  ChevronRight,
  Printer,
  X,
  Clock,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import { products } from "../data/products";

import { getCurrentUser } from "./Login";

import {
  getSavedAddresses,
  formatAddress,
} from "./Profile";

import type { SavedAddress } from "./Profile";

/* ==========================================
   STORAGE KEYS
========================================== */

const ORDERS_KEY = "flipkart-orders";
const CART_KEY = "flipkart-cart";
const BUY_NOW_KEY = "flipkart-buy-now";
const PAYMENT_KEY = "flipkart-demo-payment";

/* ==========================================
   ORDER INTERFACES
========================================== */

export interface OrderItem {
  id: string | number;
  name: string;
  image: string;
  price: number;
  originalPrice: number;
  brand?: string;
  quantity: number;
  size?: string;
  color?: string;
}

export interface OrderPayment {
  transactionId: string;
  method: "upi" | "card" | "netbanking" | "cod";
  provider: string;
  amount: number;
  status: "paid-demo" | "cod-pending";
  createdAt: string;
  userId: string;
  addressId: string;
  checkoutMode: "cart" | "buy-now";
  items: OrderItem[];
  couponCode: string;
  couponDiscount: number;
  deliveryCharge: number;
}

export type OrderStatus =
  | "Confirmed"
  | "Packed"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export interface Order {
  id: string;
  userId: string;
  createdAt: string;
  items: OrderItem[];
  address: SavedAddress;
  payment: OrderPayment;
  subtotal: number;
  originalTotal: number;
  discount: number;
  couponCode: string;
  couponDiscount: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  estimatedDelivery: string;
  cancelledAt?: string;
  checkoutMode: "cart" | "buy-now";
}

/* ==========================================
   DEMO TRACKING CONFIGURATION
========================================== */

const TRACKING_STEPS: {
  status: OrderStatus;
  description: string;
  hours: number;
}[] = [
  {
    status: "Confirmed",
    description:
      "Your order has been placed successfully.",
    hours: 0,
  },
  {
    status: "Packed",
    description:
      "Your products are ready for shipping.",
    hours: 12,
  },
  {
    status: "Shipped",
    description:
      "Your package is on its way.",
    hours: 24,
  },
  {
    status: "Out for Delivery",
    description:
      "Your package is scheduled for delivery.",
    hours: 72,
  },
  {
    status: "Delivered",
    description:
      "Your order has completed the demo delivery.",
    hours: 96,
  },
];

const PAYMENT_LABELS: Record<
  OrderPayment["method"],
  string
> = {
  upi: "UPI",
  card: "Credit / Debit Card",
  netbanking: "Net Banking",
  cod: "Cash on Delivery",
};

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

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function addHours(value: string, hours: number) {
  return new Date(
    new Date(value).getTime() +
      hours * 60 * 60 * 1000
  ).toISOString();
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

function getStock(id: string | number) {
  const product = products.find(
    (entry) => String(entry.id) === String(id)
  );

  if (!product) return 0;

  return typeof product.stock === "number"
    ? product.stock
    : 10;
}

/* ==========================================
   ORDER STORAGE
========================================== */

function readArray(key: string): unknown[] {
  const raw = localStorage.getItem(key);

  if (!raw) return [];

  const data: unknown = JSON.parse(raw);

  if (!Array.isArray(data)) {
    throw new Error(
      `Invalid saved data in ${key}.`
    );
  }

  return data;
}

function isOrder(value: unknown): value is Order {
  if (!value || typeof value !== "object") {
    return false;
  }

  const order = value as Partial<Order>;

  return (
    typeof order.id === "string" &&
    typeof order.userId === "string" &&
    typeof order.createdAt === "string" &&
    Number.isFinite(
      new Date(order.createdAt).getTime()
    ) &&
    Array.isArray(order.items) &&
    !!order.address &&
    !!order.payment &&
    typeof order.totalAmount === "number"
  );
}

export function readOrders(): Order[] {
  try {
    return readArray(ORDERS_KEY).filter(isOrder);
  } catch {
    return [];
  }
}

export function getUserOrders(userId: string) {
  return readOrders()
    .filter((order) => order.userId === userId)
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
    );
}

function writeOrders(orders: unknown[]) {
  localStorage.setItem(
    ORDERS_KEY,
    JSON.stringify(orders)
  );

  window.dispatchEvent(
    new Event("orders-updated")
  );
}

/* ==========================================
   DEMO PAYMENT VERIFICATION
========================================== */

function verifyDemoPayment(
  payment: OrderPayment
) {
  const raw = sessionStorage.getItem(
    PAYMENT_KEY
  );

  if (!raw) {
    throw new Error(
      "Demo payment session was not found."
    );
  }

  const savedPayment: OrderPayment =
    JSON.parse(raw);

  if (
    JSON.stringify(savedPayment) !==
    JSON.stringify(payment)
  ) {
    throw new Error(
      "Demo payment details do not match."
    );
  }

  if (
    !payment.transactionId.startsWith("DEMO-")
  ) {
    throw new Error(
      "Invalid demo transaction reference."
    );
  }

  if (
    !["upi", "card", "netbanking", "cod"]
      .includes(payment.method)
  ) {
    throw new Error("Invalid payment method.");
  }

  if (
    payment.method === "cod"
      ? payment.status !== "cod-pending"
      : payment.status !== "paid-demo"
  ) {
    throw new Error(
      "Payment has not been completed."
    );
  }

  if (
    !["cart", "buy-now"]
      .includes(payment.checkoutMode)
  ) {
    throw new Error("Invalid checkout mode.");
  }

  if (
    !Array.isArray(payment.items) ||
    payment.items.length === 0
  ) {
    throw new Error("No products in this order.");
  }
}

/* ==========================================
   VALIDATE PURCHASED PRODUCTS
========================================== */

function validateOrderItems(items: OrderItem[]) {
  for (const item of items) {
    const product = products.find(
      (entry) =>
        String(entry.id) === String(item.id)
    );

    if (!product) {
      throw new Error(
        `${item.name} is no longer available.`
      );
    }

    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.price !== product.price ||
      !Number.isFinite(item.price) ||
      item.price < 0
    ) {
      throw new Error(
        "Product details have changed. Review your order."
      );
    }

    const totalQuantity = items
      .filter(
        (entry) =>
          String(entry.id) === String(item.id)
      )
      .reduce(
        (total, entry) =>
          total + entry.quantity,
        0
      );

    if (totalQuantity > getStock(item.id)) {
      throw new Error(
        `Insufficient demo stock for ${item.name}.`
      );
    }
  }
}

/* ==========================================
   REMOVE PURCHASED CART ITEMS
========================================== */

function removePurchasedItems(
  cart: OrderItem[],
  purchasedItems: OrderItem[]
) {
  let updated = [...cart];

  for (const purchased of purchasedItems) {
    const existing = updated.find(
      (item) => sameVariant(item, purchased)
    );

    if (
      !existing ||
      existing.quantity < purchased.quantity
    ) {
      throw new Error(
        "Your cart has changed. Review your order."
      );
    }

    updated = updated
      .map((item) =>
        sameVariant(item, purchased)
          ? {
              ...item,
              quantity:
                item.quantity -
                purchased.quantity,
            }
          : item
      )
      .filter((item) => item.quantity > 0);
  }

  return updated;
}

/* ==========================================
   MODULE 14 - CREATE ORDER FROM PAYMENT

   Used by your existing Checkout.tsx
========================================== */

export function createOrderFromPayment(
  payment: OrderPayment,
  address: SavedAddress
): Order {
  const user = getCurrentUser();

  if (!user || user.id !== payment.userId) {
    throw new Error(
      "Please login to confirm your order."
    );
  }

  const previousOrders = readArray(ORDERS_KEY);

  // Prevent duplicate order creation.

  const existingOrder = previousOrders
    .filter(isOrder)
    .find(
      (order) =>
        order.userId === user.id &&
        order.payment.transactionId ===
          payment.transactionId
    );

  if (existingOrder) {
    return existingOrder;
  }

  verifyDemoPayment(payment);

  const savedAddress = getSavedAddresses(
    user.id
  ).find(
    (entry) =>
      String(entry.id) === payment.addressId
  );

  if (
    !savedAddress ||
    address.userId !== user.id ||
    JSON.stringify(savedAddress) !==
      JSON.stringify(address)
  ) {
    throw new Error(
      "Please select a valid delivery address."
    );
  }

  validateOrderItems(payment.items);

  const subtotal = roundPrice(
    payment.items.reduce(
      (total, item) =>
        total + item.price * item.quantity,
      0
    )
  );

  const originalTotal = roundPrice(
    payment.items.reduce(
      (total, item) =>
        total +
        Math.max(
          item.price,
          Number(item.originalPrice) ||
            item.price
        ) *
          item.quantity,
      0
    )
  );

  /* Validate Module 12 demo coupon rules. */

  let expectedCouponDiscount = 0;

  switch (payment.couponCode) {
    case "":
      break;

    case "SAVE10":
      expectedCouponDiscount = Math.min(
        500,
        subtotal * 0.1
      );
      break;

    case "WELCOME20":
      if (subtotal < 1000) {
        throw new Error(
          "WELCOME20 minimum purchase not met."
        );
      }

      expectedCouponDiscount = Math.min(
        500,
        subtotal * 0.2
      );
      break;

    case "FLAT100":
      if (subtotal < 999) {
        throw new Error(
          "FLAT100 minimum purchase not met."
        );
      }

      expectedCouponDiscount = 100;
      break;

    default:
      throw new Error("Invalid coupon code.");
  }

  expectedCouponDiscount = roundPrice(
    Math.min(
      subtotal,
      expectedCouponDiscount
    )
  );

  const expectedDeliveryCharge =
    subtotal === 0 || subtotal >= 499
      ? 0
      : 40;

  const totalAmount = roundPrice(
    subtotal -
      expectedCouponDiscount +
      expectedDeliveryCharge
  );

  if (
    payment.couponDiscount !==
      expectedCouponDiscount ||
    payment.deliveryCharge !==
      expectedDeliveryCharge ||
    payment.amount !== totalAmount
  ) {
    throw new Error(
      "Order amount does not match demo payment."
    );
  }

  const oldOrdersRaw =
    localStorage.getItem(ORDERS_KEY);

  const oldCartRaw =
    localStorage.getItem(CART_KEY);

  const oldBuyNowRaw =
    sessionStorage.getItem(BUY_NOW_KEY);

  let updatedCart: OrderItem[] | null = null;

  if (payment.checkoutMode === "cart") {
    const cart = readArray(
      CART_KEY
    ) as OrderItem[];

    updatedCart = removePurchasedItems(
      cart,
      payment.items
    );
  } else {
    if (!oldBuyNowRaw) {
      throw new Error(
        "Buy Now session has expired."
      );
    }

    const buyNowItem: OrderItem =
      JSON.parse(oldBuyNowRaw);

    if (
      payment.items.length !== 1 ||
      payment.items[0].quantity !== 1 ||
      !sameVariant(
        buyNowItem,
        payment.items[0]
      )
    ) {
      throw new Error(
        "Buy Now product has changed."
      );
    }
  }

  const createdAt =
    new Date().toISOString();

  const order: Order = {
    id: `FK-${crypto.randomUUID().toUpperCase()}`,

    userId: user.id,

    createdAt,

    items: payment.items.map(
      (item) => ({ ...item })
    ),

    address: { ...savedAddress },

    payment: {
      ...payment,
      items: payment.items.map(
        (item) => ({ ...item })
      ),
    },

    subtotal,

    originalTotal,

    discount: roundPrice(
      originalTotal - subtotal
    ),

    couponCode: payment.couponCode,

    couponDiscount:
      payment.couponDiscount,

    deliveryCharge:
      payment.deliveryCharge,

    totalAmount,

    status: "Confirmed",

    estimatedDelivery: addHours(
      createdAt,
      96
    ),

    checkoutMode:
      payment.checkoutMode,
  };

  /* Save order and update checkout storage. */

  try {
    localStorage.setItem(
      ORDERS_KEY,
      JSON.stringify([
        order,
        ...previousOrders,
      ])
    );

    if (updatedCart !== null) {
      localStorage.setItem(
        CART_KEY,
        JSON.stringify(updatedCart)
      );
    } else {
      // Buy Now does not clear normal cart.

      sessionStorage.removeItem(
        BUY_NOW_KEY
      );
    }

    sessionStorage.removeItem(
      PAYMENT_KEY
    );
  } catch {
    // Attempt to restore previous data.

    try {
      if (oldOrdersRaw === null) {
        localStorage.removeItem(ORDERS_KEY);
      } else {
        localStorage.setItem(
          ORDERS_KEY,
          oldOrdersRaw
        );
      }

      if (oldCartRaw === null) {
        localStorage.removeItem(CART_KEY);
      } else {
        localStorage.setItem(
          CART_KEY,
          oldCartRaw
        );
      }

      if (oldBuyNowRaw !== null) {
        sessionStorage.setItem(
          BUY_NOW_KEY,
          oldBuyNowRaw
        );
      }
    } catch {
      // Browser storage may be unavailable.
    }

    throw new Error(
      "Unable to save your order. Please try again."
    );
  }

  window.dispatchEvent(
    new Event("orders-updated")
  );

  window.dispatchEvent(
    new Event("cart-updated")
  );

  return order;
}

/* ==========================================
   MODULE 15 - TRACKING STATUS
========================================== */

function getTrackingStatus(
  order: Order,
  now: number = Date.now()
): OrderStatus {
  if (order.status === "Cancelled") {
    return "Cancelled";
  }

  const elapsedHours =
    (now -
      new Date(order.createdAt).getTime()) /
    (60 * 60 * 1000);

  let status: OrderStatus = "Confirmed";

  for (const step of TRACKING_STEPS) {
    if (elapsedHours >= step.hours) {
      status = step.status;
    }
  }

  const savedIndex = TRACKING_STEPS.findIndex(
    (step) => step.status === order.status
  );

  const calculatedIndex =
    TRACKING_STEPS.findIndex(
      (step) => step.status === status
    );

  if (savedIndex > calculatedIndex) {
    return order.status;
  }

  return status;
}

function canCancelOrder(order: Order) {
  const status = getTrackingStatus(order);

  return (
    status === "Confirmed" ||
    status === "Packed"
  );
}

/* ==========================================
   CANCEL ORDER
========================================== */

function cancelOrder(orderId: string) {
  const user = getCurrentUser();

  if (!user) {
    throw new Error(
      "Please login to continue."
    );
  }

  const allOrders = readArray(ORDERS_KEY);

  const order = allOrders
    .filter(isOrder)
    .find(
      (entry) =>
        entry.id === orderId &&
        entry.userId === user.id
    );

  if (!order) {
    throw new Error("Order not found.");
  }

  if (!canCancelOrder(order)) {
    throw new Error(
      "This order can no longer be cancelled."
    );
  }

  const updatedOrders = allOrders.map(
    (entry) => {
      if (
        isOrder(entry) &&
        entry.id === orderId &&
        entry.userId === user.id
      ) {
        return {
          ...entry,
          status: "Cancelled",
          cancelledAt:
            new Date().toISOString(),
        };
      }

      return entry;
    }
  );

  writeOrders(updatedOrders);
}

/* ==========================================
   BUY AGAIN
========================================== */

function addOrderToCart(order: Order) {
  const user = getCurrentUser();

  if (!user || user.id !== order.userId) {
    throw new Error(
      "Please login to continue."
    );
  }

  const cart = readArray(
    CART_KEY
  ) as OrderItem[];

  const updated = cart.map(
    (item) => ({ ...item })
  );

  for (const item of order.items) {
    const product = products.find(
      (entry) =>
        String(entry.id) === String(item.id)
    );

    if (!product) {
      throw new Error(
        `${item.name} is no longer available.`
      );
    }

    if (
      product.sizes?.length &&
      !product.sizes.includes(item.size || "")
    ) {
      throw new Error(
        `Please select a new size for ${item.name}.`
      );
    }

    if (
      product.color &&
      item.color !== product.color
    ) {
      throw new Error(
        `Please select an available color for ${item.name}.`
      );
    }

    const existing = updated.find(
      (entry) => sameVariant(entry, item)
    );

    const conflictingVariant = updated.some(
      (entry) =>
        String(entry.id) === String(item.id) &&
        !sameVariant(entry, item)
    );

    if (conflictingVariant) {
      throw new Error(
        `Another variant of ${item.name} is already in your cart.`
      );
    }

    const currentQuantity = updated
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
      currentQuantity + item.quantity >
      getStock(item.id)
    ) {
      throw new Error(
        `Insufficient stock for ${item.name}.`
      );
    }

    if (existing) {
      existing.quantity += item.quantity;

      existing.price = product.price;

      existing.originalPrice =
        product.originalPrice;
    } else {
      updated.push({
        ...item,
        name: product.name,
        image: product.image,
        brand: product.brand || "",
        price: product.price,
        originalPrice:
          product.originalPrice,
      });
    }
  }

  localStorage.setItem(
    CART_KEY,
    JSON.stringify(updated)
  );

  window.dispatchEvent(
    new Event("cart-updated")
  );
}

/* ==========================================
   PRINTABLE DEMO INVOICE
========================================== */

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function printInvoice(order: Order) {
  const user = getCurrentUser();

  if (!user || user.id !== order.userId) {
    throw new Error(
      "You cannot access this invoice."
    );
  }

  const invoiceWindow = window.open(
    "",
    "_blank",
    "width=900,height=750"
  );

  if (!invoiceWindow) {
    throw new Error(
      "Please allow popups to print your invoice."
    );
  }

  invoiceWindow.opener = null;

  const rows = order.items
    .map(
      (item) => `
        <tr>
          <td>
            ${escapeHtml(item.name)}
            ${
              item.size
                ? `<br>Size: ${escapeHtml(item.size)}`
                : ""
            }
          </td>
          <td>${escapeHtml(item.quantity)}</td>
          <td>${escapeHtml(formatPrice(item.price))}</td>
          <td>
            ${escapeHtml(
              formatPrice(
                item.price * item.quantity
              )
            )}
          </td>
        </tr>
      `
    )
    .join("");

  const status = getTrackingStatus(order);

  invoiceWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Demo Order Invoice</title>
        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            color: #222;
            padding: 35px;
            font-size: 13px;
          }

          h1 {
            color: #2874f0;
            margin-bottom: 5px;
          }

          h2 {
            font-size: 18px;
          }

          .note {
            color: #777;
            line-height: 1.7;
          }

          .details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 25px;
            padding: 20px 0;
            border-bottom: 1px solid #ddd;
          }

          p {
            line-height: 1.6;
            overflow-wrap: anywhere;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 25px;
          }

          th, td {
            padding: 12px;
            border: 1px solid #ddd;
            text-align: left;
          }

          th {
            background: #f1f3f6;
          }

          .totals {
            margin: 25px 0 25px auto;
            max-width: 350px;
          }

          .totals p {
            display: flex;
            justify-content: space-between;
            gap: 20px;
          }

          .grand-total {
            font-size: 18px;
            font-weight: bold;
            border-top: 2px solid #222;
            padding-top: 15px;
          }

          button {
            padding: 12px 22px;
            background: #2874f0;
            color: white;
            border: none;
            cursor: pointer;
          }

          @media print {
            button {
              display: none;
            }

            body {
              padding: 0;
            }
          }
        </style>
      </head>

      <body>

        <h1>Flipkart Clone</h1>

        <h2>DEMO ORDER INVOICE</h2>

        <p class="note">
          Demonstration receipt only.
          Not a valid tax invoice.
        </p>

        <div class="details">

          <div>
            <strong>Order Information</strong>

            <p>
              Order ID:
              ${escapeHtml(order.id)}
            </p>

            <p>
              Date:
              ${escapeHtml(formatDate(order.createdAt))}
            </p>

            <p>
              Status:
              ${escapeHtml(status)}
            </p>
          </div>

          <div>
            <strong>Delivery Address</strong>

            <p>
              ${escapeHtml(order.address.name)}
            </p>

            <p>
              ${escapeHtml(formatAddress(order.address))}
            </p>

            <p>
              Mobile:
              ${escapeHtml(order.address.mobile)}
            </p>
          </div>

        </div>

        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>
            ${rows}
          </tbody>
        </table>

        <div class="totals">

          <p>
            <span>Subtotal</span>
            <strong>
              ${escapeHtml(formatPrice(order.subtotal))}
            </strong>
          </p>

          <p>
            <span>Coupon Discount</span>
            <strong>
              -${escapeHtml(formatPrice(order.couponDiscount))}
            </strong>
          </p>

          <p>
            <span>Delivery Charge</span>
            <strong>
              ${escapeHtml(formatPrice(order.deliveryCharge))}
            </strong>
          </p>

          <p class="grand-total">
            <span>Order Total</span>
            <strong>
              ${escapeHtml(formatPrice(order.totalAmount))}
            </strong>
          </p>

        </div>

        <p>
          Payment:
          ${escapeHtml(
            PAYMENT_LABELS[order.payment.method]
          )}
        </p>

        <p>
          Reference:
          ${escapeHtml(order.payment.transactionId)}
        </p>

        <p class="note">
          No real payment, tax collection,
          shipment or refund has been initiated.
        </p>

        <button id="print-button">
          Print / Save as PDF
        </button>

      </body>
    </html>
  `);

  invoiceWindow.document.close();

  invoiceWindow.document
    .getElementById("print-button")
    ?.addEventListener("click", () => {
      invoiceWindow.print();
    });
}

/* ==========================================
   PRODUCT IMAGE COMPONENT
========================================== */

function OrderProductImage({
  item,
}: {
  item: OrderItem;
}) {
  const [failed, setFailed] =
    useState(false);

  return (
    <Link
      to={`/product/${item.id}`}
      className="fk-m15-product-image"
    >
      {item.image && !failed ? (
        <img
          src={item.image}
          alt={item.name}
          onError={() => setFailed(true)}
        />
      ) : (
        <Package size={38} />
      )}
    </Link>
  );
}

/* ==========================================
   TRACKING TIMELINE COMPONENT
========================================== */

function TrackingTimeline({
  order,
  now,
}: {
  order: Order;
  now: number;
}) {
  const status = getTrackingStatus(
    order,
    now
  );

  if (status === "Cancelled") {
    return (
      <div className="fk-m15-cancelled">
        <X size={32} />

        <div>
          <h3>Order Cancelled</h3>

          <p>
            {order.cancelledAt
              ? formatDate(order.cancelledAt)
              : "This order was cancelled."}
          </p>

          <small>
            No real refund is required for
            this demo order.
          </small>
        </div>
      </div>
    );
  }

  const currentIndex =
    TRACKING_STEPS.findIndex(
      (step) => step.status === status
    );

  return (
    <div className="fk-m15-tracking">

      <div className="fk-m15-tracking-heading">

        <Truck size={22} />

        <h3>Delivery Status</h3>

      </div>

      <div className="fk-m15-progress">

        <div className="fk-m15-progress-track">

          <div
            className="fk-m15-progress-fill"
            style={{
              width: `${
                (currentIndex / 4) * 100
              }%`,
            }}
          />

        </div>

        {TRACKING_STEPS.map(
          (step, index) => (

            <div
              key={step.status}
              className={`fk-m15-progress-step ${
                index <= currentIndex
                  ? "completed"
                  : ""
              }`}
            >

              <div className="fk-m15-progress-dot">

                {index <= currentIndex ? (
                  <CheckCircle2 size={21} />
                ) : (
                  <Circle size={19} />
                )}

              </div>

              <span>{step.status}</span>

            </div>

          )
        )}

      </div>

      <div className="fk-m15-timeline">

        {TRACKING_STEPS.map(
          (step, index) => {

            const completed =
              index <= currentIndex;

            const active =
              index === currentIndex;

            return (

              <div
                key={step.status}
                className={`fk-m15-timeline-item ${
                  completed ? "completed" : ""
                } ${active ? "current" : ""}`}
              >

                <div className="fk-m15-timeline-icon">

                  {completed ? (
                    <CheckCircle2 size={23} />
                  ) : (
                    <Circle size={21} />
                  )}

                </div>

                <div className="fk-m15-timeline-content">

                  <strong>{step.status}</strong>

                  <p>
                    {completed
                      ? step.description
                      : "Pending"}
                  </p>

                  {completed && (

                    <small>
                      Demo milestone:{" "}
                      {formatDate(
                        addHours(
                          order.createdAt,
                          step.hours
                        )
                      )}
                    </small>

                  )}

                </div>

                {active && (

                  <span className="fk-m15-current-label">
                    Current
                  </span>

                )}

              </div>

            );
          }
        )}

      </div>

      <div className="fk-m15-tracking-note">

        <Clock size={17} />

        <span>
          Tracking is simulated based on
          the order creation time.
        </span>

      </div>

    </div>
  );
}

/* ==========================================
   ORDER CARD COMPONENT
========================================== */

function OrderCard({
  order,
  now,
  expanded,
  onToggle,
  onCancel,
  onBuyAgain,
  onInvoice,
}: {
  order: Order;
  now: number;
  expanded: boolean;
  onToggle: () => void;
  onCancel: () => void;
  onBuyAgain: () => void;
  onInvoice: () => void;
}) {
  const status = getTrackingStatus(
    order,
    now
  );

  const statusClass =
    status.toLowerCase().replace(/\s+/g, "-");

  const deliveryDate =
    order.estimatedDelivery ||
    addHours(order.createdAt, 96);

  return (

    <article className="fk-m15-order-card">

      {/* ORDER HEADER */}

      <div className="fk-m15-order-header">

        <div>

          <small>ORDER ID</small>

          <strong className="fk-m15-order-id">
            {order.id}
          </strong>

          <p>
            Placed on{" "}
            {formatDate(order.createdAt)}
          </p>

        </div>

        <span
          className={`fk-m15-status ${statusClass}`}
        >
          {status}
        </span>

      </div>

      {/* ORDER PRODUCTS */}

      <div className="fk-m15-products">

        {order.items.map((item, index) => (

          <div
            key={`${item.id}-${index}`}
            className="fk-m15-product"
          >

            <OrderProductImage item={item} />

            <div className="fk-m15-product-info">

              {item.brand && (
                <small>{item.brand}</small>
              )}

              <Link to={`/product/${item.id}`}>

                {item.name}

              </Link>

              <div className="fk-m15-variants">

                <span>
                  Quantity: {item.quantity}
                </span>

                {item.size && (
                  <span>Size: {item.size}</span>
                )}

                {item.color && (
                  <span>Color: {item.color}</span>
                )}

              </div>

              <strong>
                {formatPrice(
                  item.price * item.quantity
                )}
              </strong>

            </div>

            <div className="fk-m15-delivery">

              {status === "Cancelled" ? (

                <>

                  <X size={20} />

                  <strong>Cancelled</strong>

                </>

              ) : (

                <>

                  <Truck size={22} />

                  <small>
                    {status === "Delivered"
                      ? "Demo delivery completed"
                      : "Estimated demo delivery"}
                  </small>

                  <strong>
                    {formatDate(deliveryDate)}
                  </strong>

                </>

              )}

            </div>

          </div>

        ))}

      </div>

      {/* ORDER TOTAL */}

      <div className="fk-m15-order-total">

        <div>

          <small>Order Total</small>

          <strong>
            {formatPrice(order.totalAmount)}
          </strong>

        </div>

        <span>

          {PAYMENT_LABELS[order.payment.method]}

          {" · "}

          {status === "Cancelled"
            ? "Cancelled"
            : order.payment.method === "cod"
              ? "COD (Demo)"
              : "Paid (Demo)"}

        </span>

      </div>

      {/* ORDER ACTIONS */}

      <div className="fk-m15-actions">

        <button
          type="button"
          className="fk-m15-primary"
          aria-expanded={expanded}
          onClick={onToggle}
        >

          <Truck size={17} />

          {expanded
            ? "Hide Order Details"
            : "Track Order"}

        </button>

        <button
          type="button"
          className="fk-m15-outline"
          onClick={onBuyAgain}
        >

          <ShoppingCart size={17} />

          Buy Again

        </button>

        <button
          type="button"
          className="fk-m15-outline"
          onClick={onInvoice}
        >

          <Printer size={17} />

          Invoice

        </button>

        {canCancelOrder(order) && (

          <button
            type="button"
            className="fk-m15-danger"
            onClick={onCancel}
          >

            Cancel Order

          </button>

        )}

      </div>

      {/* EXPANDED ORDER DETAILS */}

      {expanded && (

        <div className="fk-m15-expanded">

          <TrackingTimeline
            order={order}
            now={now}
          />

          <div className="fk-m15-details-grid">

            {/* DELIVERY ADDRESS */}

            <div className="fk-m15-detail-box">

              <h3>

                <MapPin size={20} />

                Delivery Address

              </h3>

              <strong>
                {order.address.name}
              </strong>

              <span className="fk-m15-address-type">
                {order.address.addressType}
              </span>

              <p>
                {formatAddress(order.address)}
              </p>

              <p>
                Mobile: +91{" "}
                {order.address.mobile}
              </p>

            </div>

            {/* PAYMENT DETAILS */}

            <div className="fk-m15-detail-box">

              <h3>

                <CreditCard size={20} />

                Payment Details

              </h3>

              <p>
                Method:{" "}
                {
                  PAYMENT_LABELS[
                    order.payment.method
                  ]
                }
              </p>

              <p>
                Provider:{" "}
                {order.payment.provider}
              </p>

              <p>
                Transaction:{" "}
                {order.payment.transactionId}
              </p>

              <p>

                Status:{" "}

                <strong>

                  {status === "Cancelled"
                    ? "Cancelled (Demo)"
                    : order.payment.method === "cod"
                      ? "Cash on Delivery (Demo)"
                      : "Paid (Demo)"}

                </strong>

              </p>

            </div>

          </div>

          {/* PRICE BREAKDOWN */}

          <div className="fk-m15-price-box">

            <h3>Price Details</h3>

            <div>

              <span>Original Price</span>

              <strong>
                {formatPrice(order.originalTotal)}
              </strong>

            </div>

            <div>

              <span>Product Discount</span>

              <strong className="fk-m15-green">
                -{formatPrice(order.discount)}
              </strong>

            </div>

            <div>

              <span>

                Coupon Discount

                {order.couponCode
                  ? ` (${order.couponCode})`
                  : ""}

              </span>

              <strong className="fk-m15-green">
                -{formatPrice(order.couponDiscount)}
              </strong>

            </div>

            <div>

              <span>Delivery Charges</span>

              <strong>

                {order.deliveryCharge === 0
                  ? "FREE"
                  : formatPrice(
                      order.deliveryCharge
                    )}

              </strong>

            </div>

            <div className="fk-m15-grand-total">

              <span>Total Amount</span>

              <strong>
                {formatPrice(order.totalAmount)}
              </strong>

            </div>

          </div>

        </div>

      )}

    </article>

  );
}

/* ==========================================
   MAIN MY ORDERS PAGE
========================================== */

export default function MyOrders() {
  const navigate = useNavigate();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [currentUser, setCurrentUser] =
    useState(getCurrentUser);

  const [orders, setOrders] =
    useState<Order[]>([]);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All Orders");

  const [dateFilter, setDateFilter] =
    useState("all");

  const [expandedId, setExpandedId] =
    useState<string | null>(
      searchParams.get("confirmed")
    );

  const [cancelId, setCancelId] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [now, setNow] =
    useState(Date.now());

  const userId = currentUser?.id;

  const confirmedId =
    searchParams.get("confirmed");

  /* ========================================
     SYNCHRONIZE LOGIN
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

  /* ========================================
     SYNCHRONIZE ORDERS
  ======================================== */

  useEffect(() => {
    function syncOrders() {
      setOrders(
        userId
          ? getUserOrders(userId)
          : []
      );
    }

    syncOrders();

    window.addEventListener(
      "orders-updated",
      syncOrders
    );

    window.addEventListener(
      "storage",
      syncOrders
    );

    window.addEventListener(
      "focus",
      syncOrders
    );

    return () => {
      window.removeEventListener(
        "orders-updated",
        syncOrders
      );

      window.removeEventListener(
        "storage",
        syncOrders
      );

      window.removeEventListener(
        "focus",
        syncOrders
      );
    };
  }, [userId]);

  /* ========================================
     UPDATE DEMO TRACKING CLOCK
  ======================================== */

  useEffect(() => {
    const timer = window.setInterval(
      () => setNow(Date.now()),
      30000
    );

    return () =>
      window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setCancelId(null);
    setExpandedId(null);
    setMessage("");
    setError("");
  }, [userId]);

  useEffect(() => {
    if (confirmedId) {
      setExpandedId(confirmedId);
    }
  }, [confirmedId, userId]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* ========================================
     CLOSE CANCEL DIALOG WITH ESCAPE
  ======================================== */

  useEffect(() => {
    if (!cancelId) return;

    function handleKeyDown(
      event: KeyboardEvent
    ) {
      if (event.key === "Escape") {
        setCancelId(null);
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
  }, [cancelId]);

  /* ========================================
     FILTER ORDERS
  ======================================== */

  const userOrders = orders.filter(
    (order) => order.userId === userId
  );

  const filteredOrders = userOrders.filter(
    (order) => {

      const status = getTrackingStatus(
        order,
        now
      );

      const query =
        search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        order.id.toLowerCase().includes(query) ||
        order.items.some(
          (item) =>
            item.name
              .toLowerCase()
              .includes(query)
        );

      const matchesStatus =
        statusFilter === "All Orders" ||
        status === statusFilter;

      const ageDays =
        (now -
          new Date(order.createdAt).getTime()) /
        (24 * 60 * 60 * 1000);

      const matchesDate =
        dateFilter === "all" ||
        ageDays <= Number(dateFilter);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDate
      );
    }
  );

  const confirmedOrder = userOrders.find(
    (order) =>
      order.id === confirmedId &&
      order.status !== "Cancelled"
  );

  const activeOrders = userOrders.filter(
    (order) =>
      !["Delivered", "Cancelled"].includes(
        getTrackingStatus(order, now)
      )
  ).length;

  const deliveredOrders = userOrders.filter(
    (order) =>
      getTrackingStatus(order, now) ===
      "Delivered"
  ).length;

  /* ========================================
     HANDLE CANCEL ORDER
  ======================================== */

  function handleCancel() {
    if (!cancelId) return;

    setError("");
    setMessage("");

    try {
      cancelOrder(cancelId);

      setMessage(
        "Your demo order has been cancelled."
      );

      setCancelId(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to cancel your order."
      );

      setCancelId(null);
    }
  }

  /* ========================================
     HANDLE BUY AGAIN
  ======================================== */

  function handleBuyAgain(order: Order) {
    setError("");
    setMessage("");

    try {
      addOrderToCart(order);

      navigate("/cart");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to add products to cart."
      );
    }
  }

  /* ========================================
     HANDLE INVOICE
  ======================================== */

  function handleInvoice(order: Order) {
    setError("");

    try {
      printInvoice(order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open invoice."
      );
    }
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("All Orders");
    setDateFilter("all");
  }

  /* ========================================
     LOGIN REQUIRED
  ======================================== */

  if (!currentUser) {
    return (

      <main className="fk-m15-page">

        <div className="fk-m15-empty">

          <div className="fk-m15-empty-icon">
            <ShoppingBag size={55} />
          </div>

          <h2>Login to View Your Orders</h2>

          <p>
            Sign in to track your purchases
            and view your order history.
          </p>

          <Link
            to="/login?redirect=%2Forders"
            className="fk-m15-primary"
          >
            LOGIN NOW
          </Link>

        </div>

      </main>

    );
  }

  /* ========================================
     MAIN PAGE UI
  ======================================== */

  return (

    <main className="fk-m15-page">

      <div className="fk-m15-container">

        {/* BREADCRUMB */}

        <div className="fk-m15-breadcrumb">

          <Link to="/">Home</Link>

          <ChevronRight size={14} />

          <Link to="/profile">
            My Account
          </Link>

          <ChevronRight size={14} />

          <span>My Orders</span>

        </div>

        {/* ORDER CONFIRMATION */}

        {confirmedOrder && (

          <section className="fk-m15-confirmation">

            <button
              type="button"
              className="fk-m15-close-confirmation"
              aria-label="Dismiss confirmation"
              onClick={() => {
                const updated =
                  new URLSearchParams(
                    searchParams
                  );

                updated.delete("confirmed");

                setSearchParams(updated, {
                  replace: true,
                });
              }}
            >
              <X size={21} />
            </button>

            <div className="fk-m15-confirmation-icon">

              <CheckCircle2 size={48} />

            </div>

            <div>

              <span>ORDER CONFIRMED</span>

              <h2>
                Thank you,{" "}
                {currentUser.name}!
              </h2>

              <p>
                Your demo order has been
                placed successfully.
              </p>

              <small>
                Order ID: {confirmedOrder.id}
              </small>

            </div>

            <Link
              to="/products"
              className="fk-m15-primary"
            >

              Continue Shopping

              <ArrowRight size={17} />

            </Link>

          </section>

        )}

        {/* PAGE HEADING */}

        <div className="fk-m15-heading">

          <div>

            <span>MY ACCOUNT</span>

            <h1>My Orders</h1>

            <p>
              Manage, track and review
              your purchases.
            </p>

          </div>

          <Link
            to="/products"
            className="fk-m15-outline"
          >

            <ShoppingBag size={18} />

            Continue Shopping

          </Link>

        </div>

        {/* ORDER STATISTICS */}

        <div className="fk-m15-stats">

          <div className="fk-m15-stat-card">

            <div className="fk-m15-stat-icon">
              <Package size={25} />
            </div>

            <div>
              <small>Total Orders</small>
              <strong>
                {userOrders.length}
              </strong>
            </div>

          </div>

          <div className="fk-m15-stat-card">

            <div className="fk-m15-stat-icon orange">
              <Truck size={25} />
            </div>

            <div>
              <small>Active Orders</small>
              <strong>{activeOrders}</strong>
            </div>

          </div>

          <div className="fk-m15-stat-card">

            <div className="fk-m15-stat-icon green">
              <CheckCircle2 size={25} />
            </div>

            <div>
              <small>Delivered</small>
              <strong>
                {deliveredOrders}
              </strong>
            </div>

          </div>

        </div>

        {/* NOTIFICATIONS */}

        {message && (

          <div
            className="fk-m15-message success"
            role="status"
          >

            <CheckCircle2 size={20} />

            {message}

            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setMessage("")}
            >
              <X size={17} />
            </button>

          </div>

        )}

        {error && (

          <div
            className="fk-m15-message error"
            role="alert"
          >

            <AlertCircle size={20} />

            {error}

            <button
              type="button"
              aria-label="Dismiss error"
              onClick={() => setError("")}
            >
              <X size={17} />
            </button>

          </div>

        )}

        {/* MAIN LAYOUT */}

        <div className="fk-m15-layout">

          {/* FILTER SIDEBAR */}

          <aside className="fk-m15-sidebar">

            <div className="fk-m15-filter-heading">

              <h3>Filters</h3>

              <button
                type="button"
                onClick={resetFilters}
              >
                CLEAR ALL
              </button>

            </div>

            <div className="fk-m15-filter-group">

              <h4>ORDER STATUS</h4>

              {[
                "All Orders",
                "Confirmed",
                "Packed",
                "Shipped",
                "Out for Delivery",
                "Delivered",
                "Cancelled",
              ].map((status) => (

                <label key={status}>

                  <input
                    type="radio"
                    name="order-status"
                    checked={
                      statusFilter === status
                    }
                    onChange={() =>
                      setStatusFilter(status)
                    }
                  />

                  {status}

                </label>

              ))}

            </div>

            <div className="fk-m15-filter-group">

              <h4>ORDER TIME</h4>

              {[
                {
                  value: "all",
                  label: "All Time",
                },
                {
                  value: "30",
                  label: "Last 30 Days",
                },
                {
                  value: "90",
                  label: "Last 3 Months",
                },
                {
                  value: "365",
                  label: "Last Year",
                },
              ].map((option) => (

                <label key={option.value}>

                  <input
                    type="radio"
                    name="order-time"
                    checked={
                      dateFilter === option.value
                    }
                    onChange={() =>
                      setDateFilter(option.value)
                    }
                  />

                  {option.label}

                </label>

              ))}

            </div>

            <div className="fk-m15-sidebar-note">

              <ShieldCheck size={23} />

              <p>
                This is a frontend demo.
                Orders are saved in your
                browser.
              </p>

            </div>

          </aside>

          {/* ORDER LIST */}

          <section className="fk-m15-order-list">

            <div className="fk-m15-search">

              <Search size={21} />

              <input
                type="search"
                placeholder="Search by order ID or product name"
                aria-label="Search orders"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

              {search && (

                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                >
                  <X size={19} />
                </button>

              )}

            </div>

            <div className="fk-m15-result-count">

              Showing {filteredOrders.length}{" "}

              of {userOrders.length} orders

            </div>

            {filteredOrders.length > 0 ? (

              filteredOrders.map((order) => (

                <OrderCard
                  key={order.id}
                  order={order}
                  now={now}
                  expanded={
                    expandedId === order.id
                  }
                  onToggle={() =>
                    setExpandedId(
                      expandedId === order.id
                        ? null
                        : order.id
                    )
                  }
                  onCancel={() =>
                    setCancelId(order.id)
                  }
                  onBuyAgain={() =>
                    handleBuyAgain(order)
                  }
                  onInvoice={() =>
                    handleInvoice(order)
                  }
                />

              ))

            ) : (

              <div className="fk-m15-empty">

                <div className="fk-m15-empty-icon">

                  <Package size={55} />

                </div>

                <h2>

                  {userOrders.length === 0
                    ? "No Orders Yet"
                    : "No Matching Orders"}

                </h2>

                <p>

                  {userOrders.length === 0
                    ? "Your purchased products will appear here."
                    : "Try changing your search or filters."}

                </p>

                {userOrders.length === 0 ? (

                  <Link
                    to="/products"
                    className="fk-m15-primary"
                  >
                    START SHOPPING
                  </Link>

                ) : (

                  <button
                    type="button"
                    className="fk-m15-primary"
                    onClick={resetFilters}
                  >
                    RESET FILTERS
                  </button>

                )}

              </div>

            )}

          </section>

        </div>

      </div>

      {/* CANCEL ORDER CONFIRMATION */}

      {cancelId && (

        <div
          className="fk-m15-modal-overlay"
          onClick={() => setCancelId(null)}
        >

          <div
            className="fk-m15-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="fk-m15-modal-icon">

              <AlertCircle size={35} />

            </div>

            <h2 id="cancel-order-title">
              Cancel Order?
            </h2>

            <p>
              Are you sure you want to cancel
              this demo order?
            </p>

            <p>
              This action cannot be undone.
              You can purchase the products
              again using Buy Again.
            </p>

            <div className="fk-m15-modal-actions">

              <button
                type="button"
                className="fk-m15-outline"
                autoFocus
                onClick={() =>
                  setCancelId(null)
                }
              >
                KEEP ORDER
              </button>

              <button
                type="button"
                className="fk-m15-cancel-button"
                onClick={handleCancel}
              >
                CANCEL ORDER
              </button>

            </div>

          </div>

        </div>

      )}

    </main>

  );
}
