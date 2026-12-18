import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  ShoppingBag,
  Tag,
  Truck,
  CheckCircle,
  Trash2,
  ChevronRight,
} from "lucide-react";

const initialNotifications = [
  {
    id: 1,
    type: "offers",
    title: "Exclusive offers for you",
    message: "Explore exciting deals on your favourite products.",
    time: "Sample notification",
    read: false,
    link: "/offers",
  },
  {
    id: 2,
    type: "orders",
    title: "Your shopping orders",
    message: "View your latest order information in My Orders.",
    time: "Sample notification",
    read: false,
    link: "/orders",
  },
  {
    id: 3,
    type: "delivery",
    title: "Delivery updates",
    message: "Check available delivery information for your orders.",
    time: "Sample notification",
    read: true,
    link: "/orders",
  },
];

export default function Notifications() {
  const [notifications, setNotifications] = useState(
    initialNotifications
  );

  const [filter, setFilter] = useState("all");

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const filteredNotifications = notifications.filter(
    (item) =>
      filter === "all" ||
      (filter === "unread" && !item.read) ||
      item.type === filter
  );

  function markAllRead() {
    setNotifications((previous) =>
      previous.map((item) => ({
        ...item,
        read: true,
      }))
    );
  }

  function markRead(id: number) {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, read: true }
          : item
      )
    );
  }

  function removeNotification(id: number) {
    setNotifications((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function getIcon(type: string) {
    switch (type) {
      case "orders":
        return <ShoppingBag size={24} />;
      case "offers":
        return <Tag size={24} />;
      case "delivery":
        return <Truck size={24} />;
      default:
        return <Bell size={24} />;
    }
  }

  return (
    <main className="fk-extra-page">
      <div className="fk-extra-container">
        <div className="fk-extra-breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <span>Notifications</span>
        </div>

        <section className="fk-extra-panel">
          <div className="fk-extra-heading">
            <div>
              <h1>Notifications</h1>
              <p>
                Stay updated with orders and offers.
              </p>
            </div>

            <button
              className="fk-extra-text-button"
              onClick={markAllRead}
            >
              <CheckCircle size={17} />
              Mark all as read
            </button>
          </div>

          <div className="fk-extra-tabs">
            {[
              { label: "All", value: "all" },
              {
                label: `Unread (${unreadCount})`,
                value: "unread",
              },
              { label: "Orders", value: "orders" },
              { label: "Offers", value: "offers" },
              { label: "Delivery", value: "delivery" },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                className={
                  filter === tab.value ? "active" : ""
                }
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="fk-notification-list">
            {filteredNotifications.length === 0 ? (
              <div className="fk-extra-empty">
                <Bell size={52} />
                <h2>No notifications</h2>
                <p>You are all caught up!</p>
              </div>
            ) : (
              filteredNotifications.map((item) => (
                <article
                  key={item.id}
                  className={`fk-notification-item ${
                    !item.read ? "unread" : ""
                  }`}
                >
                  <div className="fk-notification-icon">
                    {getIcon(item.type)}
                  </div>

                  <Link
                    to={item.link}
                    className="fk-notification-content"
                    onClick={() => markRead(item.id)}
                  >
                    <h3>{item.title}</h3>
                    <p>{item.message}</p>
                    <small>{item.time}</small>
                  </Link>

                  {!item.read && (
                    <span className="fk-unread-dot" />
                  )}

                  <button
                    className="fk-extra-icon-button"
                    aria-label="Delete notification"
                    onClick={() =>
                      removeNotification(item.id)
                    }
                  >
                    <Trash2 size={18} />
                  </button>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}