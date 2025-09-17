"use client";

import { Product } from "@/types/product";
import { ShoppingCart, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/lib/store";
import toast from "react-hot-toast";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addToCart);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    toast.success("Added to cart!");
  };

  return (
    <Link href={`/products/${product.id}`} className="group">
      <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform group-hover:scale-105 group-hover:shadow-lg">
        {/* Product Image */}
        <div className="relative aspect-square bg-gray-100">
          <img
            src={product?.images[0]?.uri || "/placeholder-product.svg"}
            alt={product.title}
            className="object-cover"
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              img.src = "/placeholder-product.svg";
            }}
          />

          {/* Discount Badge */}
          {product.discount && product.discount > 0 && (
            <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              -{product.discount}%
            </div>
          )}

          {/* Wishlist Button */}
          <button className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
            <Heart className="w-4 h-4 text-gray-600 hover:text-red-500" />
          </button>
        </div>

        {/* Product Info */}
        <div className="p-4">
          <div className="flex flex-wrap gap-1 mb-2">
            {product.categories.map((category, index) => (
              <span
                key={index}
                className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded"
              >
                {category.split(" > ")[0]}
              </span>
            ))}
          </div>

          <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2 group-hover:text-blue-600">
            {product.title}
          </h3>

          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {product.description}
          </p>

          {/* Brand */}
          <div className="text-xs text-gray-500 mb-2">
            {product.brands.join(", ")}
          </div>

          {/* Price and Actions */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-gray-800">
                  ${product.priceInfo.price}
                </span>
                {product.priceInfo.originalPrice > product.priceInfo.price && (
                  <span className="text-sm text-gray-500 line-through">
                    ${product.priceInfo.originalPrice}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
