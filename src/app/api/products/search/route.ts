import { vertexAISearch } from '@/lib/vertex-ai-search';
import { SearchFilters } from '@/types/product';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  const filters: SearchFilters = {
    query: searchParams.get('query') || undefined,
    categories: searchParams.getAll('categories').filter(Boolean),
    brands: searchParams.getAll('brands').filter(Boolean),
    minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
    sortBy: (searchParams.get('sortBy') as SearchFilters['sortBy']) || undefined,
  };

  try {
    const result = await vertexAISearch.searchProducts(filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Failed to search products' },
      { status: 500 }
    );
  }
}