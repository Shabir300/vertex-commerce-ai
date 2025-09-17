'use client';

import { SearchFilters } from '@/types/product';
import { ChevronDown, ChevronUp, Filter, X } from 'lucide-react';
import { useState } from 'react';

interface FilterSidebarProps {
  facets: {
    categories: { [key: string]: number };
    brands: { [key: string]: number };
    priceRanges: { [key: string]: number };
  };
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
}

export function FilterSidebar({ facets, filters, onFiltersChange }: FilterSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    brands: true,
    price: true,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    const currentCategories = filters.categories || [];
    const newCategories = checked
      ? [...currentCategories, category]
      : currentCategories.filter(c => c !== category);
    
    onFiltersChange({
      ...filters,
      categories: newCategories.length > 0 ? newCategories : undefined
    });
  };

  const handleBrandChange = (brand: string, checked: boolean) => {
    const currentBrands = filters.brands || [];
    const newBrands = checked
      ? [...currentBrands, brand]
      : currentBrands.filter(b => b !== brand);
    
    onFiltersChange({
      ...filters,
      brands: newBrands.length > 0 ? newBrands : undefined
    });
  };

  const handlePriceRangeChange = (range: string, checked: boolean) => {
    let minPrice: number | undefined;
    let maxPrice: number | undefined;

    if (checked) {
      switch (range) {
        case '$0 - $25':
          minPrice = 0;
          maxPrice = 25;
          break;
        case '$25 - $50':
          minPrice = 25;
          maxPrice = 50;
          break;
        case '$50 - $100':
          minPrice = 50;
          maxPrice = 100;
          break;
        case '$100 - $200':
          minPrice = 100;
          maxPrice = 200;
          break;
        case '$200+':
          minPrice = 200;
          maxPrice = undefined;
          break;
      }
    }

    onFiltersChange({
      ...filters,
      minPrice,
      maxPrice
    });
  };

  const clearAllFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = !!(
    filters.categories?.length ||
    filters.brands?.length ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined
  );

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Clear All Filters */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-800">Filters</span>
          <button
            onClick={clearAllFilters}
            className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            Clear All
          </button>
        </div>
      )}

      {/* Categories */}
      <div>
        <button
          onClick={() => toggleSection('categories')}
          className="flex items-center justify-between w-full text-left font-medium text-gray-800 mb-3"
        >
          Categories
          {expandedSections.categories ? 
            <ChevronUp className="w-4 h-4" /> : 
            <ChevronDown className="w-4 h-4" />
          }
        </button>
        {expandedSections.categories && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {Object.entries(facets.categories)
              .sort(([, a], [, b]) => b - a)
              .map(([category, count]) => (
              <label key={category} className="flex items-center text-sm">
                <input
                  type="checkbox"
                  checked={filters.categories?.includes(category) || false}
                  onChange={(e) => handleCategoryChange(category, e.target.checked)}
                  className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="flex-1">{category}</span>
                <span className="text-gray-400">({count})</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Brands */}
      <div>
        <button
          onClick={() => toggleSection('brands')}
          className="flex items-center justify-between w-full text-left font-medium text-gray-800 mb-3"
        >
          Brands
          {expandedSections.brands ? 
            <ChevronUp className="w-4 h-4" /> : 
            <ChevronDown className="w-4 h-4" />
          }
        </button>
        {expandedSections.brands && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {Object.entries(facets.brands)
              .sort(([, a], [, b]) => b - a)
              .map(([brand, count]) => (
              <label key={brand} className="flex items-center text-sm">
                <input
                  type="checkbox"
                  checked={filters.brands?.includes(brand) || false}
                  onChange={(e) => handleBrandChange(brand, e.target.checked)}
                  className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="flex-1">{brand}</span>
                <span className="text-gray-400">({count})</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price Range */}
      <div>
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full text-left font-medium text-gray-800 mb-3"
        >
          Price Range
          {expandedSections.price ? 
            <ChevronUp className="w-4 h-4" /> : 
            <ChevronDown className="w-4 h-4" />
          }
        </button>
        {expandedSections.price && (
          <div className="space-y-2">
            {Object.entries(facets.priceRanges).map(([range, count]) => {
              let isChecked = false;
              
              if (range === '$0 - $25') {
                isChecked = filters.minPrice === 0 && filters.maxPrice === 25;
              } else if (range === '$25 - $50') {
                isChecked = filters.minPrice === 25 && filters.maxPrice === 50;
              } else if (range === '$50 - $100') {
                isChecked = filters.minPrice === 50 && filters.maxPrice === 100;
              } else if (range === '$100 - $200') {
                isChecked = filters.minPrice === 100 && filters.maxPrice === 200;
              } else if (range === '$200+') {
                isChecked = filters.minPrice === 200 && filters.maxPrice === undefined;
              }

              return (
                <label key={range} className="flex items-center text-sm">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={isChecked}
                    onChange={(e) => handlePriceRangeChange(range, e.target.checked)}
                    className="mr-2 border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="flex-1">{range}</span>
                  <span className="text-gray-400">({count})</span>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Filter Button */}
      <div className="lg:hidden">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          <Filter className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {(filters.categories?.length || 0) + (filters.brands?.length || 0) + (filters.minPrice !== undefined ? 1 : 0)}
            </span>
          )}
        </button>

        {/* Mobile Filter Overlay */}
        {isOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setIsOpen(false)} />
            <div className="fixed right-0 top-0 h-full w-80 bg-white shadow-lg overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold">Filters</h2>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <FilterContent />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Filter Sidebar */}
      <div className="hidden lg:block w-64 bg-white border border-gray-200 rounded-lg p-6">
        <FilterContent />
      </div>
    </>
  );
}