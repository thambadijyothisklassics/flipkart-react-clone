
import { useRef } from "react";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import ProductCard from "./ProductCard";
import { products } from "../data/products";

type Product = (typeof products)[number];

interface ProductSectionProps {
  title: string;
  items: Product[];
  viewAll?: string;
}

export default function ProductSection({
  title,
  items,
  viewAll = "/products",
}: ProductSectionProps) {

  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollProducts(direction: "left" | "right") {

    if (!scrollRef.current) return;

    const scrollAmount = 500;

    scrollRef.current.scrollBy({
      left:
        direction === "left"
          ? -scrollAmount
          : scrollAmount,
      behavior: "smooth",
    });
  }

  if (items.length === 0) return null;

  return (
    <section className="product-section fk-product-section">

      {/* SECTION HEADER */}

      <div className="fk-section-heading">

        <h2>{title}</h2>

        <Link
          to={viewAll}
          className="fk-view-all"
          aria-label={`View all ${title}`}
        >
          <ChevronRight size={22} />
        </Link>

      </div>

      {/* PRODUCT SLIDER */}

      <div className="fk-product-slider">

        <button
          type="button"
          className="fk-product-arrow fk-product-prev"
          onClick={() => scrollProducts("left")}
          aria-label="Previous products"
        >
          <ChevronLeft size={24} />
        </button>

        <div
          className="product-grid fk-product-track"
          ref={scrollRef}
        >

          {items.map((product) => (
            <div
              className="fk-product-item"
              key={product.id}
            >
              <ProductCard product={product} />
            </div>
          ))}

        </div>

        <button
          type="button"
          className="fk-product-arrow fk-product-next"
          onClick={() => scrollProducts("right")}
          aria-label="Next products"
        >
          <ChevronRight size={24} />
        </button>

      </div>

    </section>
  );
}
