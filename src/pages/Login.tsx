
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import Footer from "../components/Footer";

/* ==========================================
   USER INTERFACE
========================================== */

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  createdAt: string;
}

const USERS_KEY = "flipkart-demo-users";

const SESSION_KEY = "flipkart-demo-session";

/* ==========================================
   EXISTING AUTHENTICATION FUNCTIONS
========================================== */

export function readDemoUsers(): DemoUser[] {
  try {
    const data = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function getCurrentUser(): DemoUser | null {
  try {
    const id = sessionStorage.getItem(SESSION_KEY);

    if (!id) return null;

    return (
      readDemoUsers().find(
        (user) => user.id === id
      ) || null
    );
  } catch {
    return null;
  }
}

export function saveDemoUser(user: DemoUser) {
  localStorage.setItem(
    USERS_KEY,
    JSON.stringify([
      ...readDemoUsers(),
      user,
    ])
  );
}

export function loginDemoUser(user: DemoUser) {
  sessionStorage.setItem(
    SESSION_KEY,
    user.id
  );

  window.dispatchEvent(
    new Event("auth-updated")
  );
}

export function logoutDemoUser() {
  sessionStorage.removeItem(SESSION_KEY);

  window.dispatchEvent(
    new Event("auth-updated")
  );
}

export function getSafeRedirect(
  redirect: string | null
) {
  const allowed = [
    "/",
    "/profile",
    "/cart",
    "/wishlist",
    "/orders",
    "/checkout",
    "/checkout?mode=buy-now",
  ];

  return redirect && allowed.includes(redirect)
    ? redirect
    : "/";
}

/* ==========================================
   LOGIN ILLUSTRATION
========================================== */

export function LoginIllustration() {
  return (
    <svg
      className="fk-new-login-artwork"
      viewBox="0 0 280 190"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Background */}

      <circle
        cx="140"
        cy="115"
        r="88"
        fill="#1761cf"
      />

      {/* Sun */}

      <circle
        cx="174"
        cy="32"
        r="15"
        fill="#ffe000"
      />

      {/* Cloud */}

      <path
        d="M166 57
           C151 57 151 40 164 40
           C169 25 188 26 192 41
           C211 37 218 57 202 57 Z"
        fill="#1258a8"
      />

      {/* Bottom platform */}

      <rect
        x="7"
        y="173"
        width="266"
        height="8"
        fill="#1258a8"
      />

      {/* Shopping bags */}

      <rect
        x="35"
        y="95"
        width="30"
        height="78"
        fill="#222222"
      />

      <rect
        x="22"
        y="120"
        width="58"
        height="53"
        fill="#ff4249"
      />

      <path
        d="M35 158
           C25 148 43 143 43 154
           C51 143 63 151 53 159
           L44 168 Z"
        fill="#ffffff"
      />

      <rect
        x="203"
        y="128"
        width="55"
        height="45"
        fill="#ffe000"
      />

      <text
        x="222"
        y="166"
        fontSize="38"
        fontWeight="bold"
        fontStyle="italic"
        fill="#1761cf"
      >
        f
      </text>

      {/* Laptop */}

      <rect
        x="76"
        y="80"
        width="128"
        height="86"
        rx="6"
        fill="#303030"
      />

      <rect
        x="82"
        y="86"
        width="116"
        height="74"
        rx="2"
        fill="#eeeeee"
      />

      {/* User icon */}

      <circle
        cx="140"
        cy="114"
        r="9"
        fill="#b9b9b9"
      />

      <path
        d="M122 143
           V138
           C122 122 158 122 158 138
           V143 Z"
        fill="#b9b9b9"
      />

      {/* Laptop base */}

      <rect
        x="58"
        y="165"
        width="164"
        height="8"
        rx="3"
        fill="#ffffff"
      />

      <rect
        x="125"
        y="165"
        width="30"
        height="4"
        rx="2"
        fill="#cccccc"
      />
    </svg>
  );
}

/* ==========================================
   MAIN LOGIN PAGE
========================================== */

export default function Login() {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const redirect = getSafeRedirect(
    searchParams.get("redirect")
  );

  const [loginMode, setLoginMode] =
    useState<"phone" | "email">("phone");

  const [identifier, setIdentifier] =
    useState("");

  const [error, setError] =
    useState("");

  const [policy, setPolicy] =
    useState<"terms" | "privacy" | null>(null);

  const isValid =
    loginMode === "phone"
      ? /^[6-9]\d{9}$/.test(identifier)
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          identifier.trim()
        );

  const registerLink =
    `/register?redirect=${encodeURIComponent(redirect)}`;

  /* Switch phone and email login */

  function switchLoginMode() {
    setLoginMode((previous) =>
      previous === "phone"
        ? "email"
        : "phone"
    );

    setIdentifier("");
    setError("");
  }

  /* Existing demo login functionality */

  function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (!isValid) {
      setError(
        loginMode === "phone"
          ? "Please enter a valid mobile number."
          : "Please enter a valid email address."
      );

      return;
    }

    const value =
      identifier.trim().toLowerCase();

    const user = readDemoUsers().find(
      (item) =>
        loginMode === "phone"
          ? item.mobile
              .replace(/\D/g, "")
              .slice(-10) === value
          : item.email.toLowerCase() === value
    );

    if (!user) {
      setError(
        "Account not found. Please create an account first."
      );

      return;
    }

    try {
      loginDemoUser(user);

      navigate(redirect, {
        replace: true,
      });
    } catch {
      setError(
        "Unable to log in. Please try again."
      );
    }
  }

  return (
    <div className="fk-new-login-page">

      <main className="fk-new-login-main">

        <section className="fk-new-login-card">

          {/* LEFT BLUE PANEL */}

          <aside className="fk-new-login-left">

            <div>
              <h1>Login</h1>

              <p>
                Login to access your orders,
                exclusive offers, rewards
                and recommendations
              </p>
            </div>

            <LoginIllustration />

          </aside>

          {/* RIGHT LOGIN FORM */}

          <div className="fk-new-login-right">

            <form
              className="fk-new-login-form"
              onSubmit={handleLogin}
            >

              <div className="fk-new-login-heading">

                <h2>
                  Log in for the best experience
                </h2>

                <p>
                  {loginMode === "phone"
                    ? "Enter your phone number to continue"
                    : "Enter your email address to continue"}
                </p>

              </div>

              {/* INPUT FIELD */}

              <fieldset
                className={`fk-new-login-field ${
                  error ? "has-error" : ""
                }`}
              >

                <legend>
                  <label htmlFor="fk-login-identifier">
                    {loginMode === "phone"
                      ? "Phone Number"
                      : "Email-ID"}
                  </label>
                </legend>

                <div className="fk-new-login-input-row">

                  {loginMode === "phone" && (
                    <span className="fk-new-login-country">
                      +91
                      <span className="fk-new-login-country-arrow" />
                    </span>
                  )}

                  <input
                    id="fk-login-identifier"
                    type={
                      loginMode === "phone"
                        ? "tel"
                        : "email"
                    }
                    inputMode={
                      loginMode === "phone"
                        ? "numeric"
                        : "email"
                    }
                    autoComplete={
                      loginMode === "phone"
                        ? "tel-national"
                        : "email"
                    }
                    maxLength={
                      loginMode === "phone"
                        ? 10
                        : 150
                    }
                    value={identifier}
                    onChange={(event) => {
                      setError("");

                      setIdentifier(
                        loginMode === "phone"
                          ? event.target.value
                              .replace(/\D/g, "")
                              .slice(0, 10)
                          : event.target.value
                      );
                    }}
                    aria-invalid={Boolean(error)}
                    required
                  />

                </div>

              </fieldset>

              {/* EMAIL / PHONE SWITCH */}

              <div className="fk-new-login-switch">

                <button
                  type="button"
                  onClick={switchLoginMode}
                >
                  {loginMode === "phone"
                    ? "Use Email-ID"
                    : "Use Phone Number"}
                </button>

              </div>

              {/* ERROR MESSAGE */}

              {error && (
                <div
                  className="fk-new-login-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {/* TERMS AND PRIVACY */}

              <p className="fk-new-login-terms">

                By continuing, you confirm that
                you are above 18 years of age,
                and you agree to the website's{" "}

                <button
                  type="button"
                  onClick={() => setPolicy("terms")}
                >
                  Terms of Use
                </button>

                {" "}and{" "}

                <button
                  type="button"
                  onClick={() => setPolicy("privacy")}
                >
                  Privacy Policy
                </button>

              </p>

              {/* CONTINUE BUTTON */}

              <button
                className="fk-new-login-continue"
                type="submit"
                disabled={!isValid}
              >
                Continue
              </button>

              {/* REGISTER LINK */}

              <div className="fk-new-login-register">

                <Link to={registerLink}>
                  New to Flipkart? Create an account
                </Link>

              </div>

              <p className="fk-new-login-demo">
                Demo login — no OTP verification.
              </p>

            </form>

          </div>

        </section>

      </main>

      {/* EXISTING WEBSITE FOOTER */}

      <Footer />

      {/* DEMO POLICY NOTICE */}

      {policy && (
        <div
          className="fk-new-login-modal-overlay"
          onClick={() => setPolicy(null)}
        >
          <section
            className="fk-new-login-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fk-login-policy-title"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <h2 id="fk-login-policy-title">
              {policy === "terms"
                ? "Terms of Use"
                : "Privacy Policy"}
            </h2>

            <p>
              This is a demonstration shopping
              website. Production terms, privacy
              policies and secure authentication
              must be configured before launch.
            </p>

            <button
              type="button"
              onClick={() => setPolicy(null)}
              autoFocus
            >
              Close
            </button>

          </section>
        </div>
      )}

    </div>
  );
}
