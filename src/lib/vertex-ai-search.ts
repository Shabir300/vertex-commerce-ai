import { ProductServiceClient } from '@google-cloud/retail';
import { GOOGLE_CLOUD_CONFIG, validateGoogleCloudConfig } from './google-cloud-config';
import { Product, SearchFilters } from '@/types/product';

interface VertexAISearchResult {
  products: Product[];
  totalCount: number;
  facets: {
    categories: { [key: string]: number };
    brands: { [key: string]: number };
    priceRanges: { [key: string]: number };
  };
  conversationalResponse?: string;
}

class VertexAISearchService {
  private client: ProductServiceClient | null = null;
  private isConfigured = false;

  constructor() {
    this.initializeClient();
  }

  private initializeClient() {
    if (!validateGoogleCloudConfig()) {
      console.warn('Vertex AI Search not configured - using fallback search');
      return;
    }

    try {
      this.client = new ProductServiceClient({
        projectId: GOOGLE_CLOUD_CONFIG.projectId,
        keyFilename: GOOGLE_CLOUD_CONFIG.credentials.keyFilename,
      });
      this.isConfigured = true;
      console.log('Vertex AI Search client initialized');
    } catch (error) {
      console.error('Failed to initialize Vertex AI Search client:', error);
    }
  }

  async searchProducts(filters: SearchFilters): Promise<VertexAISearchResult> {
    if (!this.isConfigured || !this.client) {
      // Fallback to local search if Vertex AI is not configured
      return this.fallbackSearch(filters);
    }

    try {
      const request = {
        placement: `projects/${GOOGLE_CLOUD_CONFIG.projectId}/locations/${GOOGLE_CLOUD_CONFIG.location}/catalogs/${GOOGLE_CLOUD_CONFIG.retail.catalogId}/servingConfigs/${GOOGLE_CLOUD_CONFIG.retail.servingConfigId}`,
        visitorId: 'anonymous-user', // In production, use actual user ID
        userInfo: {
          userId: 'anonymous-user',
          userAgent: 'ecommerce-app',
        },
        query: filters.query || '',
        pageSize: 50,
        filter: this.buildFilters(filters),
        orderBy: this.buildOrderBy(filters.sortBy),
        facetSpecs: [
          { facetKey: { key: 'categories' } },
          { facetKey: { key: 'brands' } },
          { facetKey: { key: 'price.originalPrice' } },
        ],
      };

      const [response] = await this.client.search(request);
      
      return this.transformVertexAIResponse(response);
    } catch (error) {
      console.error('Vertex AI Search error:', error);
      return this.fallbackSearch(filters);
    }
  }

  async getRecommendations(productId: string, limit: number = 4): Promise<Product[]> {
    if (!this.isConfigured || !this.client) {
      return this.fallbackRecommendations(productId, limit);
    }

    try {
      // Use Vertex AI recommendations API
      const request = {
        placement: `projects/${GOOGLE_CLOUD_CONFIG.projectId}/locations/${GOOGLE_CLOUD_CONFIG.location}/catalogs/${GOOGLE_CLOUD_CONFIG.retail.catalogId}/servingConfigs/${GOOGLE_CLOUD_CONFIG.retail.servingConfigId}`,
        userEvent: {
          eventType: 'detail-page-view',
          visitorId: 'anonymous-user',
          productDetails: [{
            product: {
              id: productId,
            },
          }],
        },
        pageSize: limit,
      };

      // Note: This would use the predict method for recommendations
      // For now, falling back to local recommendations
      return this.fallbackRecommendations(productId, limit);
    } catch (error) {
      console.error('Vertex AI Recommendations error:', error);
      return this.fallbackRecommendations(productId, limit);
    }
  }

  async conversationalSearch(query: string, conversationId?: string): Promise<{
    products: Product[];
    conversationalResponse: string;
    conversationId: string;
  }> {
    if (!this.isConfigured) {
      return {
        products: [],
        conversationalResponse: `I understand you're looking for "${query}". Let me help you find the best products!`,
        conversationId: 'fallback-conversation'
      };
    }

    try {
      // Use Vertex AI conversational search
      const searchResult = await this.searchProducts({ query });
      
      return {
        products: searchResult.products,
        conversationalResponse: this.generateConversationalResponse(query, searchResult),
        conversationId: conversationId || `conv-${Date.now()}`
      };
    } catch (error) {
      console.error('Conversational search error:', error);
      return {
        products: [],
        conversationalResponse: 'I apologize, but I encountered an error while searching. Please try again.',
        conversationId: 'error-conversation'
      };
    }
  }

  private buildFilters(filters: SearchFilters): string {
    const conditions: string[] = [];

    if (filters.categories && filters.categories.length > 0) {
      const categoryFilter = filters.categories
        .map(cat => `categories: ANY("${cat}")`)
        .join(' OR ');
      conditions.push(`(${categoryFilter})`);
    }

    if (filters.brands && filters.brands.length > 0) {
      const brandFilter = filters.brands
        .map(brand => `brands: ANY("${brand}")`)
        .join(' OR ');
      conditions.push(`(${brandFilter})`);
    }

    if (filters.minPrice !== undefined) {
      conditions.push(`priceInfo.price >= ${filters.minPrice}`);
    }

    if (filters.maxPrice !== undefined) {
      conditions.push(`priceInfo.price <= ${filters.maxPrice}`);
    }

    return conditions.join(' AND ');
  }

  private buildOrderBy(sortBy?: SearchFilters['sortBy']): string {
    switch (sortBy) {
      case 'price-asc':
        return 'priceInfo.price';
      case 'price-desc':
        return 'priceInfo.price desc';
      case 'title':
        return 'title';
      default:
        return ''; // Default relevance ordering
    }
  }

  private transformVertexAIResponse(response: any): VertexAISearchResult {
    // Transform Vertex AI response to our format
    const products: Product[] = (response.results || []).map((result: any) => ({
      id: result.product?.id || '',
      title: result.product?.title || '',
      description: result.product?.description || '',
      categories: result.product?.categories || [],
      priceInfo: {
        currencyCode: result.product?.priceInfo?.currencyCode || 'USD',
        originalPrice: result.product?.priceInfo?.originalPrice || 0,
        price: result.product?.priceInfo?.price || 0,
      },
      images: result.product?.images || [],
      uri: result.product?.uri || '',
      brands: result.product?.brands || [],
    }));

    // Transform facets
    const facets = {
      categories: {},
      brands: {},
      priceRanges: {},
    };

    if (response.facets) {
      response.facets.forEach((facet: any) => {
        if (facet.key === 'categories') {
          facets.categories = this.transformFacetValues(facet.values);
        } else if (facet.key === 'brands') {
          facets.brands = this.transformFacetValues(facet.values);
        }
      });
    }

    return {
      products,
      totalCount: response.totalSize || products.length,
      facets,
    };
  }

  private transformFacetValues(values: any[]): { [key: string]: number } {
    const result: { [key: string]: number } = {};
    values?.forEach(value => {
      result[value.value] = value.count;
    });
    return result;
  }

  private generateConversationalResponse(query: string, result: VertexAISearchResult): string {
    const productCount = result.totalCount;
    
    if (productCount === 0) {
      return `I couldn't find any products matching "${query}". Would you like to try a different search term or browse our categories?`;
    }
    
    if (productCount === 1) {
      return `I found exactly what you're looking for! Here's the perfect product matching "${query}".`;
    }
    
    return `Great! I found ${productCount} products for "${query}". I've sorted them by relevance to help you find exactly what you need.`;
  }

  // Fallback methods for when Vertex AI is not configured
  private async fallbackSearch(filters: SearchFilters): Promise<VertexAISearchResult> {
    const { searchProducts } = await import('./products');
    const result = searchProducts(filters);
    
    return {
      ...result,
      conversationalResponse: filters.query 
        ? `Found ${result.totalCount} products for "${filters.query}"`
        : undefined
    };
  }

  private async fallbackRecommendations(productId: string, limit: number): Promise<Product[]> {
    const { getRecommendations } = await import('./products');
    return getRecommendations(productId, limit);
  }
}

// Export singleton instance
export const vertexAISearch = new VertexAISearchService();