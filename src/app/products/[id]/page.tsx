"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { ShoppingCart } from "@/components/ShoppingCart";
import { ProductGrid } from "@/components/ProductGrid";
import { Product } from "@/types/product";
import { useCartStore } from "@/lib/store";
import {
  ShoppingCart as CartIcon,
  Heart,
  ArrowLeft,
  Star,
  Shield,
  Truck,
  RefreshCw,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    if (params.id) {
      fetchProduct(params.id as string);
      fetchRecommendations(params.id as string);
    }
  }, [params.id]);

  const fetchProduct = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}`);
      if (!response.ok) {
        throw new Error("Product not found");
      }
      const data = await response.json();
      setProduct(data);
    } catch (error) {
      console.error("Failed to fetch product:", error);
      toast.error("Product not found");
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}/recommendations`);
      const data = await response.json();
      setRecommendations(data);
    } catch (error) {
      console.error("Failed to fetch recommendations:", error);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      addToCart(product);
      toast.success("Added to cart!");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-6 h-6 bg-gray-200 rounded" />
              <div className="w-32 h-4 bg-gray-200 rounded" />
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="aspect-square bg-gray-200 rounded-lg" />
              <div className="space-y-6">
                <div className="w-3/4 h-8 bg-gray-200 rounded" />
                <div className="w-1/2 h-6 bg-gray-200 rounded" />
                <div className="w-full h-4 bg-gray-200 rounded" />
                <div className="w-full h-4 bg-gray-200 rounded" />
                <div className="w-3/4 h-4 bg-gray-200 rounded" />
                <div className="w-32 h-12 bg-gray-200 rounded" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-8">
          <Link
            href="/"
            className="flex items-center gap-2 hover:text-blue-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </Link>
          <span>/</span>
          <span>{product.categories[0]?.split(" > ")[0]}</span>
          <span>/</span>
          <span className="text-gray-800">{product.title}</span>
        </div>

        {/* Product Details */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={
                  product.images[selectedImage]?.uri ||
                  "/placeholder-product.jpg"
                }
                alt={product.title}
                className="object-cover"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  img.src = "/placeholder-product.jpg";
                }}
              />

              {/* Discount Badge */}
              {product.discount && product.discount > 0 && (
                <div className="absolute top-4 left-4 bg-red-500 text-white text-lg font-bold px-3 py-1 rounded">
                  -{product.discount}% OFF
                </div>
              )}
            </div>

            {/* Image Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden border-2 ${
                      selectedImage === index
                        ? "border-blue-500"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={image.uri || "/placeholder-product.jpg"}
                      alt={`${product.title} ${index + 1}`}
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Title and Brand */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                {product.brands.map((brand, index) => (
                  <span
                    key={index}
                    className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded"
                  >
                    {brand}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {product.title}
              </h1>

              {/* Rating placeholder */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-5 h-5 text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">(127 reviews)</span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-gray-800">
                ${product.priceInfo.price}
              </span>
              {product.priceInfo.originalPrice > product.priceInfo.price && (
                <span className="text-xl text-gray-500 line-through">
                  ${product.priceInfo.originalPrice}
                </span>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-gray-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">
                Categories
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.categories.map((category, index) => (
                  <span
                    key={index}
                    className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full"
                  >
                    {category}
                  </span>
                ))}
              </div>
            </div>

            {/* Add to Cart */}
            <div className="space-y-4">
              <button
                onClick={handleAddToCart}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <CartIcon className="w-5 h-5" />
                Add to Cart - ${product.priceInfo.price}
              </button>

              <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                <Heart className="w-5 h-5" />
                Add to Wishlist
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-600">Free Shipping</span>
              </div>
              <div className="flex items-center gap-3">
                <RefreshCw className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-gray-600">30-Day Returns</span>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-purple-600" />
                <span className="text-sm text-gray-600">1 Year Warranty</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="w-5 h-5 text-yellow-500" />
                <span className="text-sm text-gray-600">Highly Rated</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Recommended for You
            </h2>
            <ProductGrid products={recommendations} />
          </div>
        )}
      </main>

      <ShoppingCart />
    </div>
  );
}
