import { Link } from "react-router-dom";

import {
  ShoppingBag,
  Star,
  Gift,
  CircleHelp,
} from "lucide-react";

/* ==========================================
   FOOTER LINKS
========================================== */

const aboutLinks = [
  { label: "Contact Us", path: "/contact" },
  { label: "About Us", path: "/about" },
  { label: "Careers", path: "/careers" },
  { label: "Flipkart Stories", path: "/stories" },
  { label: "Press", path: "/press" },
  {
    label: "Corporate Information",
    path: "/corporate-information",
  },
];

const groupLinks = [
  {
    label: "Myntra",
    path: "https://www.myntra.com/",
  },
  {
    label: "Cleartrip",
    path: "https://www.cleartrip.com/",
  },
  {
    label: "Shopsy",
    path: "https://www.shopsy.in/",
  },
];

const helpLinks = [
  { label: "Payments", path: "/payments" },
  { label: "Shipping", path: "/shipping" },
  {
    label: "Cancellation & Returns",
    path: "/returns",
  },
  { label: "FAQ", path: "/faq" },
];

const policyLinks = [
  {
    label: "Cancellation & Returns",
    path: "/returns",
  },
  { label: "Terms Of Use", path: "/terms" },
  { label: "Security", path: "/security" },
  { label: "Privacy", path: "/privacy" },
  { label: "Sitemap", path: "/sitemap" },
  {
    label: "Grievance Redressal",
    path: "/grievance",
  },
  {
    label: "EPR Compliance",
    path: "/epr-compliance",
  },
  {
    label: "FSSAI Food Safety Connect App",
    path: "/food-safety",
  },
  {
    label: "Dark Pattern Self-Audit Certification",
    path: "/dark-pattern-certification",
  },
];

/* ==========================================
   FOOTER COLUMN COMPONENT
========================================== */

interface FooterLink {
  label: string;
  path: string;
}

interface FooterColumnProps {
  title: string;
  links: FooterLink[];
}

function FooterColumn({
  title,
  links,
}: FooterColumnProps) {
  return (
    <div className="fk26-footer-column">
      <h3>{title}</h3>

      <div className="fk26-footer-links">
        {links.map((item) =>
          item.path.startsWith("https://") ? (
            <a
              key={item.label}
              href={item.path}
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.label}
            </a>
          ) : (
            <Link
              key={item.label}
              to={item.path}
              onClick={() => window.scrollTo(0, 0)}
            >
              {item.label}
            </Link>
          )
        )}
      </div>
    </div>
  );
}

/* ==========================================
   FACEBOOK SVG ICON
========================================== */

function FacebookIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />

      <path d="M13.5 22V13.5H16L16.5 10H13.5V8.5C13.5 7.4 14 7 15 7H17V4H14.5C11.5 4 10 6 10 9V10H7.5V13.5H10V22" />
    </svg>
  );
}

/* ==========================================
   X / TWITTER SVG ICON
========================================== */

function TwitterIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.9 2H22L15.2 9.8L23.2 22H16.9L12 14.5L5.4 22H2.2L10.5 12.5L2.8 2H9.3L13.7 8.8L18.9 2ZM17.8 20H19.5L8.3 4H6.5L17.8 20Z" />
    </svg>
  );
}

/* ==========================================
   YOUTUBE SVG ICON
========================================== */

function YoutubeIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="5"
        width="20"
        height="14"
        rx="4"
      />

      <path
        d="M10 9L15 12L10 15V9Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/* ==========================================
   INSTAGRAM SVG ICON
========================================== */

function InstagramIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
      />

      <circle
        cx="12"
        cy="12"
        r="4"
      />

      <circle
        cx="17.5"
        cy="6.5"
        r="1"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/* ==========================================
   PAYMENT METHODS
========================================== */

function PaymentMethods() {
  return (
    <div
      className="fk26-payment-methods"
      aria-label="Illustrative payment methods"
    >
      <span className="fk26-payment-card fk26-visa">
        VISA
      </span>

      <span
        className="fk26-payment-card"
        title="Mastercard"
      >
        <span className="fk26-mastercard">
          <i />
          <i />
        </span>
      </span>

      <span
        className="fk26-payment-card"
        title="Maestro"
      >
        <span className="fk26-maestro">
          <i />
          <i />
        </span>
      </span>

      <span className="fk26-payment-card fk26-amex">
        AMERICAN
        <br />
        EXPRESS
      </span>

      <span className="fk26-payment-card fk26-diners">
        ◐
      </span>

      <span className="fk26-payment-card fk26-discover">
        DISCOVER
      </span>

      <span className="fk26-payment-card fk26-rupay">
        RuPay
      </span>

      <span className="fk26-payment-card fk26-payment-small">
        NET
        <br />
        BANKING
      </span>

      <span className="fk26-payment-card fk26-payment-small">
        CASH ON
        <br />
        DELIVERY
      </span>

      <span className="fk26-payment-card fk26-payment-small">
        EASY EMI
        <br />
        OPTIONS
      </span>
    </div>
  );
}

/* ==========================================
   COMPANY ADDRESS
========================================== */

function CompanyAddress() {
  return (
    <>
      Flipkart Internet Private Limited,
      <br />
      Buildings Alyssa, Begonia &amp;
      <br />
      Clove Embassy Tech Village,
      <br />
      Outer Ring Road, Devarabeesanahalli Village,
      <br />
      Bengaluru, 560103,
      <br />
      Karnataka, India
    </>
  );
}

/* ==========================================
   SOCIAL MEDIA LINKS
========================================== */

function SocialLinks() {
  return (
    <div className="fk26-footer-social">
      <h3>Social</h3>

      <div className="fk26-social-icons">
        <a
          href="https://www.facebook.com/flipkart/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
          title="Facebook"
        >
          <FacebookIcon />
        </a>

        <a
          href="https://x.com/Flipkart"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="X"
          title="X"
        >
          <TwitterIcon />
        </a>

        <a
          href="https://www.youtube.com/flipkart"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="YouTube"
          title="YouTube"
        >
          <YoutubeIcon />
        </a>

        <a
          href="https://www.instagram.com/flipkart/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          title="Instagram"
        >
          <InstagramIcon />
        </a>
      </div>
    </div>
  );
}

/* ==========================================
   MAIN FOOTER COMPONENT
========================================== */

export default function Footer() {
  return (
    <footer className="fk26-footer">

      {/* ==================================
          MAIN FOOTER SECTION
      ================================== */}

      <div className="fk26-footer-main">

        {/* ABOUT */}

        <FooterColumn
          title="ABOUT"
          links={aboutLinks}
        />

        {/* GROUP COMPANIES */}

        <FooterColumn
          title="GROUP COMPANIES"
          links={groupLinks}
        />

        {/* HELP */}

        <FooterColumn
          title="HELP"
          links={helpLinks}
        />

        {/* CONSUMER POLICY */}

        <FooterColumn
          title="CONSUMER POLICY"
          links={policyLinks}
        />

        {/* MAIL ADDRESS */}

        <div className="fk26-footer-column fk26-footer-mail">
          <h3>Mail Us:</h3>

          <address className="fk26-footer-address">
            <CompanyAddress />
          </address>

          <SocialLinks />
        </div>

        {/* REGISTERED OFFICE ADDRESS */}

        <div className="fk26-footer-column fk26-footer-office">
          <h3>Registered Office Address:</h3>

          <address className="fk26-footer-address">
            <CompanyAddress />

            <br />

            CIN : U51109KA2012PTC066107

            <br />

            Telephone:{" "}

            <a href="tel:04445614700">
              044-45614700
            </a>

            {" / "}

            <a href="tel:04467415800">
              044-67415800
            </a>
          </address>
        </div>

      </div>

      {/* ==================================
          FOOTER BOTTOM SECTION
      ================================== */}

      <div className="fk26-footer-bottom">

        {/* BECOME A SELLER */}

        <Link
          to="/seller"
          className="fk26-footer-bottom-link"
          onClick={() => window.scrollTo(0, 0)}
        >
          <ShoppingBag size={17} />

          <span>Become a Seller</span>
        </Link>

        {/* ADVERTISE */}

        <Link
          to="/advertise"
          className="fk26-footer-bottom-link"
          onClick={() => window.scrollTo(0, 0)}
        >
          <Star size={17} />

          <span>Advertise</span>
        </Link>

        {/* GIFT CARDS */}

        <Link
          to="/gift-cards"
          className="fk26-footer-bottom-link"
          onClick={() => window.scrollTo(0, 0)}
        >
          <Gift size={17} />

          <span>Gift Cards</span>
        </Link>

        {/* HELP CENTER */}

        <Link
          to="/help-center"
          className="fk26-footer-bottom-link"
          onClick={() => window.scrollTo(0, 0)}
        >
          <CircleHelp size={17} />

          <span>Help Center</span>
        </Link>

        {/* COPYRIGHT */}

        <div className="fk26-footer-copyright">
          © 2007-{new Date().getFullYear()} Flipkart Clone
        </div>

        {/* PAYMENT METHODS */}

        <PaymentMethods />

      </div>

      {/* EDUCATIONAL PROJECT DISCLAIMER */}

      <div className="fk26-footer-disclaimer">
        Independent educational clone. Not affiliated
        with Flipkart. Company details are displayed
        for design reference only.
      </div>

    </footer>
  );
}