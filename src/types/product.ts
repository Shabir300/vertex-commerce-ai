export interface Product {
  id: string;
  title: string;
  description: string;
  categories: string[];
  priceInfo: {
    currencyCode: string;
    originalPrice: number;
    price: number;
  };
  images: {
    uri: string;
  }[];
  uri: string;
  brands: string[];
  discount?: number;
}

export interface SearchFilters {
  query?: string;
  categories?: string[];
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price-asc' | 'price-desc' | 'title' | 'relevance';
}

export interface SearchResult {
  products: Product[];
  totalCount: number;
  facets: {
    categories: { [key: string]: number };
    brands: { [key: string]: number };
    priceRanges: { [key: string]: number };
  };
}