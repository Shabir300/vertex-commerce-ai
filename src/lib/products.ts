import { Product, SearchFilters, SearchResult } from '@/types/product';
import fs from 'fs';
import path from 'path';

let productsCache: Product[] | null = null;

export function loadProducts(): Product[] {
  if (productsCache) {
    return productsCache;
  }

  try {
    const filePath = path.join(process.cwd(), 'src', 'app', 'products.jsonl');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    const products: Product[] = fileContent
      .trim()
      .split('\n')
      .map(line => {
        const product = JSON.parse(line);
        // Add discount calculation
        const discount = product.priceInfo.originalPrice > product.priceInfo.price
          ? Math.round(((product.priceInfo.originalPrice - product.priceInfo.price) / product.priceInfo.originalPrice) * 100)
          : 0;
        
        return {
          ...product,
          discount
        };
      });

    productsCache = products;
    return products;
  } catch (error) {
    console.error('Error loading products:', error);
    return [];
  }
}

export function getProductById(id: string): Product | undefined {
  const products = loadProducts();
  return products.find(product => product.id === id);
}

export function searchProducts(filters: SearchFilters): SearchResult {
  let products = loadProducts();

  // Filter by query (basic text search)
  if (filters.query) {
    const query = filters.query.toLowerCase();
    products = products.filter(product =>
      product.title.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.brands.some(brand => brand.toLowerCase().includes(query)) ||
      product.categories.some(category => category.toLowerCase().includes(query))
    );
  }

  // Filter by categories
  if (filters.categories && filters.categories.length > 0) {
    products = products.filter(product =>
      product.categories.some(category =>
        filters.categories!.some(filterCategory =>
          category.toLowerCase().includes(filterCategory.toLowerCase())
        )
      )
    );
  }

  // Filter by brands
  if (filters.brands && filters.brands.length > 0) {
    products = products.filter(product =>
      product.brands.some(brand =>
        filters.brands!.includes(brand)
      )
    );
  }

  // Filter by price range
  if (filters.minPrice !== undefined) {
    products = products.filter(product => product.priceInfo.price >= filters.minPrice!);
  }
  
  if (filters.maxPrice !== undefined) {
    products = products.filter(product => product.priceInfo.price <= filters.maxPrice!);
  }

  // Sort products
  if (filters.sortBy) {
    products.sort((a, b) => {
      switch (filters.sortBy) {
        case 'price-asc':
          return a.priceInfo.price - b.priceInfo.price;
        case 'price-desc':
          return b.priceInfo.price - a.priceInfo.price;
        case 'title':
          return a.title.localeCompare(b.title);
        case 'relevance':
        default:
          return 0; // Keep original order for relevance
      }
    });
  }

  // Generate facets for filtering UI
  const allProducts = loadProducts();
  const facets = {
    categories: generateCategoryFacets(allProducts),
    brands: generateBrandFacets(allProducts),
    priceRanges: generatePriceRangeFacets(allProducts)
  };

  return {
    products,
    totalCount: products.length,
    facets
  };
}

function generateCategoryFacets(products: Product[]): { [key: string]: number } {
  const facets: { [key: string]: number } = {};
  
  products.forEach(product => {
    product.categories.forEach(category => {
      // Extract main category (before first >)
      const mainCategory = category.split(' > ')[0];
      facets[mainCategory] = (facets[mainCategory] || 0) + 1;
    });
  });

  return facets;
}

function generateBrandFacets(products: Product[]): { [key: string]: number } {
  const facets: { [key: string]: number } = {};
  
  products.forEach(product => {
    product.brands.forEach(brand => {
      facets[brand] = (facets[brand] || 0) + 1;
    });
  });

  return facets;
}

function generatePriceRangeFacets(products: Product[]): { [key: string]: number } {
  const facets: { [key: string]: number } = {
    '$0 - $25': 0,
    '$25 - $50': 0,
    '$50 - $100': 0,
    '$100 - $200': 0,
    '$200+': 0
  };

  products.forEach(product => {
    const price = product.priceInfo.price;
    if (price < 25) {
      facets['$0 - $25']++;
    } else if (price < 50) {
      facets['$25 - $50']++;
    } else if (price < 100) {
      facets['$50 - $100']++;
    } else if (price < 200) {
      facets['$100 - $200']++;
    } else {
      facets['$200+']++;
    }
  });

  return facets;
}

export function getRecommendations(productId: string, limit: number = 4): Product[] {
  const products = loadProducts();
  const currentProduct = getProductById(productId);
  
  if (!currentProduct) {
    return products.slice(0, limit);
  }

  // Simple recommendation based on same category and brand
  const recommendations = products
    .filter(product => 
      product.id !== productId && (
        product.brands.some(brand => currentProduct.brands.includes(brand)) ||
        product.categories.some(category => 
          currentProduct.categories.some(currentCategory => 
            category.split(' > ')[0] === currentCategory.split(' > ')[0]
          )
        )
      )
    )
    .slice(0, limit);

  // Fill remaining spots with random products if not enough recommendations
  if (recommendations.length < limit) {
    const remainingProducts = products
      .filter(product => 
        product.id !== productId && 
        !recommendations.find(rec => rec.id === product.id)
      )
      .slice(0, limit - recommendations.length);
    
    recommendations.push(...remainingProducts);
  }

  return recommendations;
}