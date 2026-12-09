
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  readDemoUsers,
  saveDemoUser,
  loginDemoUser,
  getSafeRedirect,
  LoginIllustration,
} from "./Login";

import type { DemoUser } from "./Login";

import Footer from "../components/Footer";

/* ==========================================
   REGISTRATION PAGE
========================================== */

export default function Register() {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const redirect = getSafeRedirect(
    searchParams.get("redirect")
  );

  const [name, setName] = useState("");

  const [mobile, setMobile] = useState("");

  const [email, setEmail] = useState("");

  const [accepted, setAccepted] =
    useState(false);

  const [error, setError] = useState("");

  const [policy, setPolicy] =
    useState<"terms" | "privacy" | null>(
      null
    );

  /* ==========================================
     FORM VALIDATION
  ========================================== */

  const validName =
    name.trim().length >= 2;

  const validMobile =
    /^[6-9]\d{9}$/.test(mobile);

  const validEmail =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email.trim()
    );

  const isValid =
    validName &&
    validMobile &&
    validEmail &&
    accepted;

  const loginLink =
    `/login?redirect=${encodeURIComponent(redirect)}`;

  /* ==========================================
     REGISTER USER
  ========================================== */

  function handleRegister(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (!isValid) {
      setError(
        "Please enter valid details and accept the terms."
      );

      return;
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    const existingUsers = readDemoUsers();

    const existingUser = existingUsers.find(
      (user) =>
        user.email.toLowerCase() ===
          normalizedEmail ||
        user.mobile
          .replace(/\D/g, "")
          .slice(-10) === mobile
    );

    if (existingUser) {
      setError(
        "An account already exists with this phone number or email. Please log in."
      );

      return;
    }

    const newUser: DemoUser = {
      id: crypto.randomUUID(),

      name: name.trim(),

      email: normalizedEmail,

      mobile: mobile,

      createdAt: new Date().toISOString(),
    };

    try {
      saveDemoUser(newUser);

      loginDemoUser(newUser);

      navigate(redirect, {
        replace: true,
      });
    } catch {
      setError(
        "Unable to create your account. Please try again."
      );
    }
  }

  return (
    <div className="fk-new-login-page fk-new-register-page">

      <main className="fk-new-login-main">

        <section className="fk-new-login-card fk-new-register-card">

          {/* =================================
              LEFT BLUE PANEL
          ================================= */}

          <aside className="fk-new-login-left">

            <div>

              <h1>
                Looks like you're new here!
              </h1>

              <p>
                Sign up to get started with
                your shopping journey, exclusive
                offers and rewards.
              </p>

            </div>

            <LoginIllustration />

          </aside>

          {/* =================================
              RIGHT REGISTRATION FORM
          ================================= */}

          <div className="fk-new-login-right fk-new-register-right">

            <form
              className="fk-new-login-form fk-new-register-form"
              onSubmit={handleRegister}
            >

              <div className="fk-new-login-heading">

                <h2>
                  Create your account
                </h2>

                <p>
                  Enter your details to continue
                </p>

              </div>

              {/* FULL NAME */}

              <fieldset className="fk-new-login-field">

                <legend>

                  <label htmlFor="register-name">
                    Full Name
                  </label>

                </legend>

                <div className="fk-new-login-input-row">

                  <input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    maxLength={80}
                    onChange={(event) => {
                      setName(event.target.value);
                      setError("");
                    }}
                    required
                  />

                </div>

              </fieldset>

              {/* PHONE NUMBER */}

              <fieldset className="fk-new-login-field">

                <legend>

                  <label htmlFor="register-mobile">
                    Phone Number
                  </label>

                </legend>

                <div className="fk-new-login-input-row">

                  <span className="fk-new-login-country">

                    +91

                    <span className="fk-new-login-country-arrow" />

                  </span>

                  <input
                    id="register-mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={mobile}
                    onChange={(event) => {
                      setMobile(
                        event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10)
                      );

                      setError("");
                    }}
                    required
                  />

                </div>

              </fieldset>

              {/* EMAIL ADDRESS */}

              <fieldset className="fk-new-login-field">

                <legend>

                  <label htmlFor="register-email">
                    Email-ID
                  </label>

                </legend>

                <div className="fk-new-login-input-row">

                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    maxLength={150}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    required
                  />

                </div>

              </fieldset>

              {/* ERROR MESSAGE */}

              {error && (
                <div
                  className="fk-new-login-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {/* TERMS AND CONDITIONS */}

              <div className="fk-new-register-consent">

                <input
                  id="register-consent"
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) => {
                    setAccepted(event.target.checked);
                    setError("");
                  }}
                  required
                />

                <div>

                  <label htmlFor="register-consent">
                    I confirm that I am above
                    18 years of age and agree to
                    the website's
                  </label>

                  {" "}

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

                  .

                </div>

              </div>

              {/* CONTINUE BUTTON */}

              <button
                type="submit"
                className="fk-new-login-continue fk-new-register-continue"
                disabled={!isValid}
              >
                Continue
              </button>

              {/* EXISTING USER LOGIN */}

              <Link
                to={loginLink}
                className="fk-new-register-existing"
              >
                Existing User? Log in
              </Link>

              <p className="fk-new-login-demo">
                Demo registration — no OTP verification.
              </p>

            </form>

          </div>

        </section>

      </main>

      {/* SAME WEBSITE FOOTER */}

      <Footer />

      {/* POLICY MODAL */}

      {policy && (
        <div
          className="fk-new-login-modal-overlay"
          onClick={() => setPolicy(null)}
        >

          <section
            className="fk-new-login-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="register-policy-title"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <h2 id="register-policy-title">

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
