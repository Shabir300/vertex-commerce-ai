'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { ShoppingCart } from '@/components/ShoppingCart';
import { ProductGrid } from '@/components/ProductGrid';
import { FilterSidebar } from '@/components/FilterSidebar';
import { SearchFilters, SearchResult } from '@/types/product';
import { ChevronDown } from 'lucide-react';

export default function Home() {
  const [searchResult, setSearchResult] = useState<SearchResult>({
    products: [],
    totalCount: 0,
    facets: { categories: {}, brands: {}, priceRanges: {} }
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [sortBy, setSortBy] = useState<SearchFilters['sortBy']>('relevance');

  const fetchProducts = async (searchFilters: SearchFilters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (searchFilters.query) params.append('query', searchFilters.query);
      if (searchFilters.categories) {
        searchFilters.categories.forEach(cat => params.append('categories', cat));
      }
      if (searchFilters.brands) {
        searchFilters.brands.forEach(brand => params.append('brands', brand));
      }
      if (searchFilters.minPrice !== undefined) params.append('minPrice', searchFilters.minPrice.toString());
      if (searchFilters.maxPrice !== undefined) params.append('maxPrice', searchFilters.maxPrice.toString());
      if (searchFilters.sortBy) params.append('sortBy', searchFilters.sortBy);

      const response = await fetch(`/api/products/search?${params}`);
      const data = await response.json();
      setSearchResult(data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(filters);
  }, [filters]);

  const handleSearch = (query: string) => {
    setFilters({ ...filters, query: query || undefined });
  };

  const handleFiltersChange = (newFilters: SearchFilters) => {
    setFilters({ ...newFilters, sortBy: sortBy });
  };

  const handleSortChange = (newSortBy: SearchFilters['sortBy']) => {
    setSortBy(newSortBy);
    setFilters({ ...filters, sortBy: newSortBy });
  };

  return (
    <div className="min-h-screen">
      <Header onSearch={handleSearch} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Discover Amazing Products
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Shop with AI-powered search, personalized recommendations, and smart browsing
          </p>
          
          {/* Featured Categories */}
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {['Electronics', 'Apparel', 'Home & Garden', 'Sports & Outdoors', 'Books'].map((category) => (
              <button
                key={category}
                onClick={() => handleFiltersChange({ categories: [category] })}
                className="px-6 py-3 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors font-medium"
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Search Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-semibold text-gray-800">
              {filters.query ? `Search Results for "${filters.query}"` : 'All Products'}
            </h2>
            <span className="text-gray-500">({searchResult.totalCount} items)</span>
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as SearchFilters['sortBy'])}
              className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="relevance">Sort by Relevance</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="title">Alphabetical</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <div className="flex-shrink-0">
            <FilterSidebar 
              facets={searchResult.facets}
              filters={filters}
              onFiltersChange={handleFiltersChange}
            />
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            <ProductGrid products={searchResult.products} loading={loading} />
          </div>
        </div>
      </main>

      <ShoppingCart />
    </div>
  );
}
