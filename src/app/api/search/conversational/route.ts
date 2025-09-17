import { vertexAISearch } from '@/lib/vertex-ai-search';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { query, conversationId } = await request.json();

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const result = await vertexAISearch.conversationalSearch(query, conversationId);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Conversational search error:', error);
    return NextResponse.json(
      { error: 'Failed to process conversational search' },
      { status: 500 }
    );
  }
}