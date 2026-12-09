
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

/* ==========================================
   CATEGORY DATA
========================================== */

const categories = [
  { name: "For You", slug: "", icon: "bag" },
  { name: "Fashion", slug: "fashion", icon: "shirt" },
  { name: "Mobiles", slug: "mobiles", icon: "mobile" },
  { name: "Electronics", slug: "electronics", icon: "laptop" },
  { name: "Beauty", slug: "beauty", icon: "beauty" },
  { name: "Home", slug: "home", icon: "lamp" },
  { name: "Appliances", slug: "appliances", icon: "tv" },
  { name: "Toys, Baby & Kids", slug: "toys", icon: "toy" },
  { name: "Food and Grocery", slug: "grocery", icon: "grocery" },
  { name: "Auto Accessories", slug: "auto", icon: "helmet" },
  { name: "Sports & Fitness", slug: "sports", icon: "sports" },
  { name: "Furniture", slug: "furniture", icon: "sofa" },
  { name: "Books", slug: "books", icon: "book" },
  { name: "2 Wheelers", slug: "two-wheelers", icon: "bike" },
];

/* ==========================================
   CUSTOM CATEGORY SVG ICONS
========================================== */

function CategoryIcon({ name }: { name: string }) {
  const yellow = "#FFE629";
  const white = "#FFFFFF";

  function renderIcon() {
    switch (name) {
      case "bag":
        return (
          <>
            <path
              d="M10 9H30Q34 9 35 14L37 35Q37 40 32 40H8Q3 40 4 35L6 14Q7 9 10 9Z"
              fill={white}
            />
            <path
              d="M12 16Q20 23 28 16Q28 27 20 27Q12 27 12 16Z"
              fill={yellow}
            />
          </>
        );

      case "shirt":
        return (
          <>
            <path
              d="M15 5L7 8L2 20L10 24L13 18V39H31V18L34 24L42 20L37 8L29 5Q22 17 15 5Z"
              fill={white}
            />
            <path d="M13 34H31V39H13Z" fill={yellow} />
          </>
        );

      case "mobile":
        return (
          <>
            <rect
              x="13" y="4" width="18" height="36"
              rx="4" fill={white}
            />
            <path d="M14 33H30V36Q30 39 27 39H17Q14 39 14 36Z" fill={yellow} stroke="none" />
            <path d="M19 8H25M20 36H24" />
          </>
        );

      case "laptop":
        return (
          <>
            <rect
              x="5" y="5" width="34" height="28"
              rx="2" fill={white}
            />
            <path
              d="M2 33H42V36Q42 40 38 40H6Q2 40 2 36Z"
              fill={yellow}
            />
            <path d="M17 36H27" />
          </>
        );

      case "beauty":
        return (
          <>
            <path d="M18 4L25 9V20H18Z" fill={yellow} />
            <rect x="15" y="19" width="14" height="7" rx="2" fill={white} />
            <rect x="14" y="25" width="16" height="15" rx="3" fill={white} />
          </>
        );

      case "lamp":
        return (
          <>
            <path d="M16 5H28L34 24H10Z" fill={white} />
            <path d="M16 5H28L30 11H14Z" fill={yellow} />
            <path d="M22 24V40M13 40H31" />
          </>
        );

      case "tv":
        return (
          <>
            <rect x="3" y="7" width="38" height="27" rx="1" fill={white} />
            <path d="M4 29H40V33H4Z" fill={yellow} stroke="none" />
            <path d="M22 34V38M22 38L10 41M22 38L34 41" />
          </>
        );

      case "toy":
        return (
          <>
            <circle cx="11" cy="10" r="6" fill={white} />
            <circle cx="33" cy="10" r="6" fill={white} />
            <ellipse cx="22" cy="28" rx="12" ry="13" fill={white} />
            <circle cx="22" cy="16" r="12" fill={white} />
            <circle cx="9" cy="28" r="5" fill={white} />
            <circle cx="35" cy="28" r="5" fill={white} />
            <circle cx="13" cy="37" r="5" fill={white} />
            <circle cx="31" cy="37" r="5" fill={white} />
            <ellipse cx="22" cy="28" rx="6" ry="7" fill={yellow} />
            <circle cx="18" cy="15" r="1" fill="#333" />
            <circle cx="26" cy="15" r="1" fill="#333" />
            <path d="M20 20Q22 23 24 20" />
          </>
        );

      case "grocery":
        return (
          <>
            <rect x="14" y="3" width="16" height="6" rx="2" fill={white} />
            <rect x="10" y="12" width="24" height="28" rx="7" fill={white} />
            <path d="M10 22H34V32H10Z" fill={yellow} />
          </>
        );

      case "helmet":
        return (
          <>
            <path
              d="M5 32L7 17Q10 5 24 5Q40 5 41 22V39Z"
              fill={white}
            />
            <path
              d="M21 15H40V30L21 25Z"
              fill={yellow}
            />
            <path d="M29 15V27M35 15V29" />
            <path d="M7 32L40 39" />
          </>
        );

      case "sports":
        return (
          <>
            <circle cx="9" cy="34" r="7" fill={yellow} />
            <path d="M4 30Q10 30 13 38" />
            <path
              d="M12 29L27 11L35 18L20 36Q16 39 12 35Z"
              fill={white}
            />
            <path d="M28 12L36 3L40 7L33 16Z" fill={white} />
          </>
        );

      case "sofa":
        return (
          <>
            <path
              d="M11 26V13Q11 8 16 8H28Q33 8 33 13V26"
              fill={white}
            />
            <path
              d="M6 20Q2 20 3 26L6 35H38L41 26Q42 20 38 20Q34 20 34 26V28H10V26Q10 20 6 20Z"
              fill={yellow}
            />
            <path d="M10 35V40M34 35V40" />
          </>
        );

      case "book":
        return (
          <>
            <rect x="8" y="3" width="28" height="37" rx="3" fill={white} />
            <path d="M8 6Q8 3 12 3H15V33H8Z" fill={yellow} />
            <path d="M15 3V33M9 33H36M20 9H29M20 14H25" />
          </>
        );

      case "bike":
        return (
          <>
            <circle cx="10" cy="34" r="7" fill={white} />
            <circle cx="35" cy="34" r="7" fill={white} />
            <circle cx="10" cy="34" r="3" fill={yellow} />
            <circle cx="35" cy="34" r="3" fill={yellow} />
            <path
              d="M6 26L10 17H20L18 30H28L30 16L36 14L39 27L33 32H16L13 26Z"
              fill={white}
            />
            <path d="M8 17H21V13H10Z" fill={yellow} />
            <path d="M30 16L28 7H35M29 7L27 4" />
          </>
        );

      default:
        return null;
    }
  }

  return (
    <svg
      viewBox="0 0 44 44"
      width="36"
      height="36"
      fill="none"
      stroke="#333333"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {renderIcon()}
    </svg>
  );
}

/* ==========================================
   CATEGORY MENU
========================================== */

export default function CategoryMenu() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      const position = window.scrollY;

      setIsScrolled((previous) => {
        if (position > 160) return true;
        if (position < 30) return false;
        return previous;
      });
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <nav
      className={`fk-click-category ${
        isScrolled
          ? "fk-category-compact"
          : "fk-category-expanded"
      }`}
      aria-label="Shopping categories"
    >
      <div className="fk-click-category-inner">
        {categories.map((category) => (
          <NavLink
            key={category.name}
            to={
              category.slug
                ? `/category/${category.slug}`
                : "/"
            }
            end={!category.slug}
            title={category.name}
            className={({ isActive }) =>
              `fk-click-category-item ${
                isActive ? "active" : ""
              }`
            }
            onClick={() => {
              window.scrollTo({
                top: 0,
                behavior: "instant",
              });

              setIsScrolled(false);
            }}
          >
            <div className="fk-click-category-icon">
              <CategoryIcon name={category.icon} />
            </div>

            <span className="fk-click-category-name">
              {category.name}
            </span>

            <span className="fk-click-category-line" />
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
