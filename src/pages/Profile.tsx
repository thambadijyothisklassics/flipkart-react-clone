
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  UserRound,
  Package,
  Heart,
  ShoppingCart,
  MapPin,
  LogOut,
  ChevronRight,
  Mail,
  Phone,
  Pencil,
  Plus,
  Trash2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import {
  getCurrentUser,
  readDemoUsers,
  logoutDemoUser,
} from "./Login";

import type { DemoUser } from "./Login";

// ==========================================
// ADDRESS TYPES
// ==========================================

export interface SavedAddress {
  id: string;
  userId: string;
  name: string;
  mobile: string;
  alternateMobile: string;
  pincode: string;
  locality: string;
  address: string;
  city: string;
  state: string;
  landmark: string;
  addressType: "Home" | "Work" | "Other";
  isDefault: boolean;
}

type AddressForm = Omit<
  SavedAddress,
  "id" | "userId"
>;

const ADDRESS_KEY = "flipkart-saved-addresses";

const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

// ==========================================
// ADDRESS STORAGE
// ==========================================

function readAllAddresses(): SavedAddress[] {
  try {
    const data = JSON.parse(
      localStorage.getItem(ADDRESS_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function getSavedAddresses(
  userId: string
): SavedAddress[] {
  return readAllAddresses()
    .filter((item) => item.userId === userId)
    .sort(
      (a, b) =>
        Number(b.isDefault) - Number(a.isDefault)
    );
}

function writeUserAddresses(
  userId: string,
  addresses: SavedAddress[]
) {
  const otherAddresses = readAllAddresses().filter(
    (item) => item.userId !== userId
  );

  localStorage.setItem(
    ADDRESS_KEY,
    JSON.stringify([
      ...otherAddresses,
      ...addresses,
    ])
  );

  window.dispatchEvent(
    new Event("addresses-updated")
  );
}

function createEmptyAddress(
  user: DemoUser
): AddressForm {
  return {
    name: user.name,
    mobile: user.mobile,
    alternateMobile: "",
    pincode: "",
    locality: "",
    address: "",
    city: "",
    state: "",
    landmark: "",
    addressType: "Home",
    isDefault: false,
  };
}

export function formatAddress(
  address: SavedAddress
) {
  return [
    address.address,
    address.locality,
    address.landmark,
    address.city,
    address.state,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");
}

// ==========================================
// ADDRESS MANAGER PROPS
// ==========================================

interface AddressManagerProps {
  user: DemoUser;
  checkout?: boolean;
  selectedId?: string;
  onSelect?: (address: SavedAddress) => void;
}

// ==========================================
// REUSABLE ADDRESS MANAGER
// ==========================================

export function AddressManager({
  user,
  checkout = false,
  selectedId,
  onSelect,
}: AddressManagerProps) {
  const [addresses, setAddresses] = useState(
    () => getSavedAddresses(user.id)
  );

  const [formOpen, setFormOpen] = useState(
    () => getSavedAddresses(user.id).length === 0
  );

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [form, setForm] = useState<AddressForm>(
    () => createEmptyAddress(user)
  );

  const [activeId, setActiveId] = useState(
    () =>
      selectedId ||
      getSavedAddresses(user.id)[0]?.id ||
      ""
  );

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  const [message, setMessage] = useState("");

  const [deleteId, setDeleteId] =
    useState<string | null>(null);

  // Synchronize saved addresses
  useEffect(() => {
    function syncAddresses() {
      setAddresses(getSavedAddresses(user.id));
    }

    window.addEventListener(
      "addresses-updated",
      syncAddresses
    );

    window.addEventListener(
      "storage",
      syncAddresses
    );

    return () => {
      window.removeEventListener(
        "addresses-updated",
        syncAddresses
      );

      window.removeEventListener(
        "storage",
        syncAddresses
      );
    };
  }, [user.id]);

  function updateField<K extends keyof AddressForm>(
    field: K,
    value: AddressForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
      general: "",
    }));
  }

  function openNewAddress() {
    setEditingId(null);
    setForm(createEmptyAddress(user));
    setErrors({});
    setMessage("");
    setFormOpen(true);
  }

  function editAddress(address: SavedAddress) {
    setEditingId(address.id);

    setForm({
      name: address.name,
      mobile: address.mobile,
      alternateMobile: address.alternateMobile || "",
      pincode: address.pincode,
      locality: address.locality,
      address: address.address,
      city: address.city,
      state: address.state,
      landmark: address.landmark || "",
      addressType: address.addressType,
      isDefault: address.isDefault,
    });

    setErrors({});
    setMessage("");
    setFormOpen(true);
  }

  function validateAddress() {
    const nextErrors: Record<string, string> = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = "Enter your full name.";
    }

    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      nextErrors.mobile =
        "Enter a valid 10-digit mobile number.";
    }

    if (
      form.alternateMobile &&
      !/^[6-9]\d{9}$/.test(form.alternateMobile)
    ) {
      nextErrors.alternateMobile =
        "Enter a valid alternate mobile number.";
    }

    if (!/^[1-9]\d{5}$/.test(form.pincode)) {
      nextErrors.pincode =
        "Enter a valid 6-digit PIN code.";
    }

    if (!form.locality.trim()) {
      nextErrors.locality = "Enter your locality.";
    }

    if (form.address.trim().length < 5) {
      nextErrors.address =
        "Enter your complete street address.";
    }

    if (!form.city.trim()) {
      nextErrors.city = "Enter your city.";
    }

    if (!INDIAN_STATES.includes(form.state)) {
      nextErrors.state = "Select your state.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  function saveAddress(event: FormEvent) {
    event.preventDefault();

    if (getCurrentUser()?.id !== user.id) {
      setMessage("Please login again.");
      return;
    }

    if (!validateAddress()) return;

    try {
      const existing = getSavedAddresses(user.id);

      const savedAddress: SavedAddress = {
        ...form,
        id: editingId || crypto.randomUUID(),
        userId: user.id,
        name: form.name.trim(),
        locality: form.locality.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        landmark: form.landmark.trim(),
        isDefault:
          existing.length === 0 || form.isDefault,
      };

      let updated = editingId
        ? existing.map((item) =>
            item.id === editingId
              ? savedAddress
              : item
          )
        : [...existing, savedAddress];

      if (savedAddress.isDefault) {
        updated = updated.map((item) => ({
          ...item,
          isDefault: item.id === savedAddress.id,
        }));
      }

      // Always maintain one default address
      if (
        updated.length > 0 &&
        !updated.some((item) => item.isDefault)
      ) {
        updated[0] = {
          ...updated[0],
          isDefault: true,
        };
      }

      writeUserAddresses(user.id, updated);

      setAddresses(getSavedAddresses(user.id));
      setActiveId(savedAddress.id);
      setFormOpen(false);
      setEditingId(null);

      setMessage(
        editingId
          ? "Address updated successfully."
          : "Address added successfully."
      );

      if (checkout && onSelect) {
        const finalAddress = updated.find(
          (item) => item.id === savedAddress.id
        );

        if (finalAddress) {
          onSelect(finalAddress);
        }
      }
    } catch {
      setErrors({
        general: "Unable to save address.",
      });
    }
  }

  function setDefaultAddress(id: string) {
    if (getCurrentUser()?.id !== user.id) return;

    try {
      const updated = getSavedAddresses(user.id)
        .map((item) => ({
          ...item,
          isDefault: item.id === id,
        }));

      writeUserAddresses(user.id, updated);

      setAddresses(getSavedAddresses(user.id));

      setMessage("Default address updated.");
    } catch {
      setMessage("Unable to update default address.");
    }
  }

  function confirmDelete() {
    if (!deleteId) return;

    if (getCurrentUser()?.id !== user.id) return;

    try {
      const updated = getSavedAddresses(user.id)
        .filter((item) => item.id !== deleteId);

      if (
        updated.length > 0 &&
        !updated.some((item) => item.isDefault)
      ) {
        updated[0] = {
          ...updated[0],
          isDefault: true,
        };
      }

      writeUserAddresses(user.id, updated);

      setAddresses(getSavedAddresses(user.id));

      if (activeId === deleteId) {
        setActiveId(updated[0]?.id || "");
      }

      if (editingId === deleteId) {
        setEditingId(null);
        setFormOpen(false);
      }

      setDeleteId(null);

      setMessage("Address deleted successfully.");

      if (updated.length === 0) {
        openNewAddress();
      }
    } catch {
      setMessage("Unable to delete address.");
    }
  }

  function deliverHere(address: SavedAddress) {
    if (getCurrentUser()?.id !== user.id) {
      setMessage("Please login again.");
      return;
    }

    onSelect?.(address);
  }

  return (
    <div className="fk-address-manager">

      {message && (
        <div
          className="fk-address-message"
          role="status"
        >
          {message}
        </div>
      )}

      {/* SAVED ADDRESSES */}

      {addresses.length > 0 && (
        <div className="fk-address-list">

          {addresses.map((item) => (
            <article
              key={item.id}
              className={`fk-address-card ${
                checkout && activeId === item.id
                  ? "selected"
                  : ""
              }`}
            >

              <div className="fk-address-card-top">

                {checkout && (
                  <input
                    type="radio"
                    name="delivery-address"
                    aria-label={`Select ${item.addressType} address`}
                    checked={activeId === item.id}
                    onChange={() => setActiveId(item.id)}
                  />
                )}

                <span className="fk-address-type">
                  {item.addressType.toUpperCase()}
                </span>

                {item.isDefault && (
                  <span className="fk-address-default">
                    <CheckCircle2 size={13} />
                    Default address
                  </span>
                )}

                <button
                  type="button"
                  className="fk-address-edit"
                  onClick={() => editAddress(item)}
                >
                  <Pencil size={15} />
                  Edit
                </button>

              </div>

              <div className="fk-address-person">

                <strong>{item.name}</strong>

                <span>{item.mobile}</span>

              </div>

              <p className="fk-address-description">
                {formatAddress(item)}
              </p>

              {item.alternateMobile && (
                <p className="fk-address-alternate">
                  Alternate: {item.alternateMobile}
                </p>
              )}

              <div className="fk-address-actions">

                {!item.isDefault && (
                  <button
                    type="button"
                    onClick={() =>
                      setDefaultAddress(item.id)
                    }
                  >
                    Set as default
                  </button>
                )}

                <button
                  type="button"
                  className="fk-address-delete"
                  onClick={() => setDeleteId(item.id)}
                >
                  <Trash2 size={15} />
                  Delete
                </button>

              </div>

              {checkout && activeId === item.id && (
                <button
                  type="button"
                  className="fk-address-primary"
                  onClick={() => deliverHere(item)}
                >
                  DELIVER HERE
                </button>
              )}

            </article>
          ))}

        </div>
      )}

      {/* EMPTY ADDRESS */}

      {addresses.length === 0 && !formOpen && (
        <div className="fk-address-empty">

          <MapPin size={45} strokeWidth={1.4} />

          <h3>No saved addresses</h3>

          <p>
            Add a delivery address to get started.
          </p>

        </div>
      )}

      {/* ADD NEW ADDRESS BUTTON */}

      {!formOpen && (
        <button
          type="button"
          className="fk-address-add"
          onClick={openNewAddress}
        >
          <Plus size={20} />
          ADD A NEW ADDRESS
        </button>
      )}

      {/* ADD / EDIT ADDRESS FORM */}

      {formOpen && (
        <form
          className="fk-address-form"
          onSubmit={saveAddress}
          noValidate
        >

          <h3>
            {editingId
              ? "EDIT DELIVERY ADDRESS"
              : "ADD NEW DELIVERY ADDRESS"}
          </h3>

          <div className="fk-address-form-grid">

            <label>

              <span>Full Name *</span>

              <input
                value={form.name}
                placeholder="Enter full name"
                onChange={(event) =>
                  updateField(
                    "name",
                    event.target.value
                  )
                }
              />

              {errors.name && (
                <small>{errors.name}</small>
              )}

            </label>

            <label>

              <span>Mobile Number *</span>

              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.mobile}
                placeholder="10-digit mobile number"
                onChange={(event) =>
                  updateField(
                    "mobile",
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10)
                  )
                }
              />

              {errors.mobile && (
                <small>{errors.mobile}</small>
              )}

            </label>

            <label>

              <span>PIN Code *</span>

              <input
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                placeholder="6-digit PIN code"
                onChange={(event) =>
                  updateField(
                    "pincode",
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 6)
                  )
                }
              />

              {errors.pincode && (
                <small>{errors.pincode}</small>
              )}

            </label>

            <label>

              <span>Locality *</span>

              <input
                value={form.locality}
                placeholder="Area / Colony"
                onChange={(event) =>
                  updateField(
                    "locality",
                    event.target.value
                  )
                }
              />

              {errors.locality && (
                <small>{errors.locality}</small>
              )}

            </label>

            <label className="fk-address-full-width">

              <span>Address *</span>

              <textarea
                rows={3}
                value={form.address}
                placeholder="House number, building and street"
                onChange={(event) =>
                  updateField(
                    "address",
                    event.target.value
                  )
                }
              />

              {errors.address && (
                <small>{errors.address}</small>
              )}

            </label>

            <label>

              <span>City / District *</span>

              <input
                value={form.city}
                placeholder="Enter city"
                onChange={(event) =>
                  updateField(
                    "city",
                    event.target.value
                  )
                }
              />

              {errors.city && (
                <small>{errors.city}</small>
              )}

            </label>

            <label>

              <span>State *</span>

              <select
                value={form.state}
                onChange={(event) =>
                  updateField(
                    "state",
                    event.target.value
                  )
                }
              >

                <option value="">
                  Select State
                </option>

                {INDIAN_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}

              </select>

              {errors.state && (
                <small>{errors.state}</small>
              )}

            </label>

            <label>

              <span>Landmark (Optional)</span>

              <input
                value={form.landmark}
                placeholder="Nearby landmark"
                onChange={(event) =>
                  updateField(
                    "landmark",
                    event.target.value
                  )
                }
              />

            </label>

            <label>

              <span>
                Alternate Mobile (Optional)
              </span>

              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.alternateMobile}
                placeholder="Alternate mobile number"
                onChange={(event) =>
                  updateField(
                    "alternateMobile",
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10)
                  )
                }
              />

              {errors.alternateMobile && (
                <small>
                  {errors.alternateMobile}
                </small>
              )}

            </label>

          </div>

          {/* ADDRESS TYPE */}

          <div className="fk-address-type-section">

            <p>Address Type</p>

            <div className="fk-address-radio-group">

              {(
                ["Home", "Work", "Other"] as const
              ).map((type) => (
                <label key={type}>

                  <input
                    type="radio"
                    name="address-type"
                    checked={form.addressType === type}
                    onChange={() =>
                      updateField("addressType", type)
                    }
                  />

                  {type}

                </label>
              ))}

            </div>

          </div>

          {/* DEFAULT ADDRESS */}

          <label className="fk-address-checkbox">

            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(event) =>
                updateField(
                  "isDefault",
                  event.target.checked
                )
              }
            />

            Make this my default address

          </label>

          {errors.general && (
            <p className="fk-auth-error">
              {errors.general}
            </p>
          )}

          <div className="fk-address-form-buttons">

            <button
              type="submit"
              className="fk-address-primary"
            >
              {checkout
                ? "SAVE AND DELIVER HERE"
                : "SAVE ADDRESS"}
            </button>

            <button
              type="button"
              className="fk-address-cancel"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
                setErrors({});
              }}
            >
              CANCEL
            </button>

          </div>

          <p className="fk-address-demo-note">
            Demo only. PIN code format is validated.
            Actual delivery availability is not verified.
          </p>

        </form>
      )}

      {/* DELETE CONFIRMATION */}

      {deleteId && (
        <div className="fk-address-confirm">

          <div>

            <h3>Delete this address?</h3>

            <p>
              This address will be removed
              from your saved addresses.
            </p>

          </div>

          <div className="fk-address-form-buttons">

            <button
              type="button"
              className="fk-address-danger-button"
              onClick={confirmDelete}
            >
              DELETE
            </button>

            <button
              type="button"
              className="fk-address-cancel"
              onClick={() => setDeleteId(null)}
            >
              CANCEL
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

// ==========================================
// PROFILE CONTENT
// ==========================================

function ProfileContent({
  user,
}: {
  user: DemoUser;
}) {
  const navigate = useNavigate();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const showAddresses =
    searchParams.get("tab") === "addresses";

  const [editing, setEditing] = useState(false);

  const [name, setName] = useState(user.name);

  const [email, setEmail] = useState(user.email);

  const [mobile, setMobile] = useState(user.mobile);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  function saveProfile() {
    setError("");

    if (name.trim().length < 2) {
      setError("Enter a valid name.");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
      )
    ) {
      setError("Enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Enter a valid mobile number.");
      return;
    }

    const users = readDemoUsers();

    const duplicate = users.some(
      (item) =>
        item.id !== user.id &&
        (
          item.email.toLowerCase() ===
            email.trim().toLowerCase() ||
          item.mobile === mobile
        )
    );

    if (duplicate) {
      setError(
        "Email or mobile number is already in use."
      );
      return;
    }

    try {
      const updated = users.map((item) =>
        item.id === user.id
          ? {
              ...item,
              name: name.trim(),
              email: email.trim().toLowerCase(),
              mobile,
            }
          : item
      );

      localStorage.setItem(
        "flipkart-demo-users",
        JSON.stringify(updated)
      );

      window.dispatchEvent(
        new Event("auth-updated")
      );

      setEditing(false);
      setMessage("Profile updated successfully.");
    } catch {
      setError("Unable to update profile.");
    }
  }

  function handleLogout() {
    logoutDemoUser();

    navigate("/login", {
      replace: true,
    });
  }

  const menuItems = [
    {
      title: "My Orders",
      icon: Package,
      link: "/orders",
    },
    {
      title: "My Wishlist",
      icon: Heart,
      link: "/wishlist",
    },
    {
      title: "My Cart",
      icon: ShoppingCart,
      link: "/cart",
    },
  ];

  return (
    <main className="fk-profile-page">

      <div className="fk-profile-container">

        <div className="fk-profile-breadcrumb">

          <Link to="/">Home</Link>

          <ChevronRight size={14} />

          <span>My Account</span>

          {showAddresses && (
            <>
              <ChevronRight size={14} />
              <span>Manage Addresses</span>
            </>
          )}

        </div>

        <div className="fk-profile-layout">

          {/* LEFT SIDEBAR */}

          <aside className="fk-profile-sidebar">

            <div className="fk-profile-welcome">

              <div className="fk-profile-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div>

                <small>Hello,</small>

                <h3>{user.name}</h3>

              </div>

            </div>

            <div className="fk-profile-menu">

              <button
                type="button"
                className={
                  !showAddresses ? "active" : ""
                }
                onClick={() => setSearchParams({})}
              >

                <UserRound size={20} />

                My Profile

              </button>

              <button
                type="button"
                className={
                  showAddresses ? "active" : ""
                }
                onClick={() =>
                  setSearchParams({
                    tab: "addresses",
                  })
                }
              >

                <MapPin size={20} />

                Manage Addresses

              </button>

              {menuItems.map((item) => {

                const Icon = item.icon;

                return (
                  <Link
                    key={item.title}
                    to={item.link}
                  >

                    <Icon size={20} />

                    {item.title}

                    <ChevronRight size={16} />

                  </Link>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
              >

                <LogOut size={20} />

                Logout

              </button>

            </div>

          </aside>

          {/* RIGHT CONTENT */}

          <section className="fk-profile-content">

            {showAddresses ? (

              <>

                <div className="fk-profile-heading">

                  <div>

                    <h1>Manage Addresses</h1>

                    <p>
                      Add, edit and manage your
                      saved delivery addresses.
                    </p>

                  </div>

                </div>

                <AddressManager
                  key={user.id}
                  user={user}
                />

              </>

            ) : (

              <>

                <div className="fk-profile-heading">

                  <div>

                    <h1>Personal Information</h1>

                    <p>
                      Manage your account details.
                    </p>

                  </div>

                  <button
                    type="button"
                    className="fk-profile-edit"
                    onClick={() => {
                      setName(user.name);
                      setEmail(user.email);
                      setMobile(user.mobile);
                      setError("");
                      setMessage("");
                      setEditing(!editing);
                    }}
                  >

                    <Pencil size={16} />

                    {editing
                      ? "Cancel"
                      : "Edit Profile"}

                  </button>

                </div>

                <div className="fk-profile-demo">

                  <ShieldCheck size={20} />

                  Demo account — browser storage only.

                </div>

                {message && (
                  <div className="fk-profile-success">
                    <CheckCircle2 size={18} />
                    {message}
                  </div>
                )}

                <div className="fk-profile-fields">

                  <label>

                    <span>
                      <UserRound size={17} />
                      Full Name
                    </span>

                    <input
                      value={editing ? name : user.name}
                      readOnly={!editing}
                      onChange={(event) =>
                        setName(event.target.value)
                      }
                    />

                  </label>

                  <label>

                    <span>
                      <Mail size={17} />
                      Email Address
                    </span>

                    <input
                      type="email"
                      value={
                        editing ? email : user.email
                      }
                      readOnly={!editing}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                    />

                  </label>

                  <label>

                    <span>
                      <Phone size={17} />
                      Mobile Number
                    </span>

                    <input
                      type="tel"
                      maxLength={10}
                      value={
                        editing ? mobile : user.mobile
                      }
                      readOnly={!editing}
                      onChange={(event) =>
                        setMobile(
                          event.target.value
                            .replace(/\D/g, "")
                            .slice(0, 10)
                        )
                      }
                    />

                  </label>

                </div>

                {error && (
                  <p className="fk-auth-error">
                    {error}
                  </p>
                )}

                {editing && (
                  <button
                    type="button"
                    className="fk-profile-save"
                    onClick={saveProfile}
                  >
                    SAVE CHANGES
                  </button>
                )}

                <div className="fk-profile-address-info">

                  <MapPin size={25} />

                  <div>

                    <h3>Manage Addresses</h3>

                    <p>
                      Save multiple delivery addresses
                      for faster checkout.
                    </p>

                    <Link
                      to="/profile?tab=addresses"
                      className="fk-address-profile-link"
                    >
                      View Saved Addresses
                    </Link>

                  </div>

                </div>

                <div className="fk-profile-quick-links">

                  <h2>Your Account</h2>

                  <div className="fk-profile-link-grid">

                    {menuItems.map((item) => {

                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.title}
                          to={item.link}
                        >

                          <Icon size={28} />

                          <strong>{item.title}</strong>

                        </Link>
                      );
                    })}

                  </div>

                </div>

              </>

            )}

          </section>

        </div>

      </div>

    </main>
  );
}

// ==========================================
// MAIN PROFILE PAGE
// ==========================================

export default function Profile() {
  const [user, setUser] = useState(
    getCurrentUser
  );

  useEffect(() => {
    function syncUser() {
      setUser(getCurrentUser());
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

  if (!user) {
    return (
      <main className="fk-profile-empty">

        <UserRound size={80} strokeWidth={1.2} />

        <h2>Login to view your profile</h2>

        <p>
          Manage your account and saved addresses.
        </p>

        <Link
          to="/login?redirect=%2Fprofile"
          className="fk-profile-login"
        >
          LOGIN
        </Link>

      </main>
    );
  }

  return (
    <ProfileContent
      key={user.id}
      user={user}
    />
  );
}
