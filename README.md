# 🛍️ ShopAI - AI-Powered E-commerce Store

A modern, full-stack e-commerce application built with **Next.js 15**, **React 19**, and **Google Cloud Vertex AI Search for Commerce**. Features intelligent product search, AI-powered recommendations, and a responsive shopping experience.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=flat-square&logo=tailwind-css)
![Google Cloud](https://img.shields.io/badge/Google_Cloud-Vertex_AI-4285F4?style=flat-square&logo=google-cloud)

## ✨ Features

### 🎯 Core E-commerce Functionality
- **Product Catalog**: Browse 150+ products across multiple categories
- **Advanced Search**: Text-based search with smart filtering
- **Category Filtering**: Filter by categories, brands, and price ranges
- **Shopping Cart**: Add, remove, and manage product quantities
- **Product Details**: Comprehensive product pages with recommendations
- **Responsive Design**: Optimized for desktop and mobile devices

### 🤖 AI-Powered Features (with Google Cloud)
- **Vertex AI Search**: Enhanced search powered by Google's machine learning
- **Smart Recommendations**: Personalized product suggestions
- **Conversational Search**: Natural language query processing
- **Browse Intelligence**: AI-enhanced category and brand browsing
- **Visual Search**: Image-based product discovery (Vision API integration)

### 🎨 User Experience
- **Modern UI**: Clean, professional interface with Tailwind CSS
- **Fast Performance**: Optimized with Next.js 15 and Turbopack
- **Real-time Updates**: Instant cart updates and search results
- **Toast Notifications**: User feedback for all actions
- **Loading States**: Smooth loading indicators and skeleton screens

## 🚀 Quick Start

### Local Development (Basic Features)

```bash
# Clone the repository
git clone <your-repo-url>
cd example-ecommerce

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

The app works immediately with local search functionality. For AI features, continue with the Google Cloud setup.

### With AI Features (Requires Google Cloud)

1. **Set up Google Cloud Project** (see [SETUP.md](./SETUP.md) for detailed instructions)
2. **Configure environment variables**:
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your Google Cloud credentials
   ```
3. **Import product data to Vertex AI**:
   ```bash
   npm run import-products
   ```
4. **Restart development server**:
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
src/
├── app/
│   ├── api/                    # API routes
│   │   ├── products/           # Product CRUD and search
│   │   └── search/            # AI search endpoints
│   ├── products/[id]/         # Dynamic product pages
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Home page
├── components/                # React components
│   ├── ProductCard.tsx        # Product display card
│   ├── ProductGrid.tsx        # Product grid layout
│   ├── FilterSidebar.tsx      # Search and filter controls
│   ├── Header.tsx             # Navigation header
│   ├── SearchBar.tsx          # Search input
│   └── ShoppingCart.tsx       # Shopping cart sidebar
├── lib/                       # Utility libraries
│   ├── products.ts            # Local product utilities
│   ├── vertex-ai-search.ts    # AI search integration
│   ├── google-cloud-config.ts # Google Cloud configuration
│   └── store.ts               # Zustand state management
├── types/
│   └── product.ts             # TypeScript interfaces
└── data/
    └── products.jsonl         # Product catalog data
```

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 with App Router
- **UI Library**: React 19
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Image Handling**: Next.js Image Optimization

### Backend & AI
- **API Routes**: Next.js API Routes
- **Search Engine**: Google Cloud Vertex AI Search for Commerce
- **Recommendations**: Vertex AI Recommendations API  
- **Image Analysis**: Google Cloud Vision API
- **Database**: JSONL file (easily replaceable with any database)

### Development
- **Language**: TypeScript
- **Package Manager**: npm
- **Linting**: ESLint
- **Build Tool**: Turbopack

## 📊 Product Data

The application includes 150 sample products across these categories:
- Electronics (laptops, smartphones, headphones, gaming)
- Apparel (men's, women's, children's clothing and shoes)
- Home & Garden (kitchen, decor, tools, lighting)
- Sports & Outdoors (fitness, camping, team sports)
- Books (fiction, textbooks, travel guides, children's)
- Beauty & Personal Care (skincare, hair care, fragrance)

Each product includes:
- Detailed descriptions and multiple categories
- Original and sale pricing with discount calculations
- Brand information and product images
- Structured data optimized for AI search

## 🔧 Configuration

### Environment Variables

Create `.env.local` from the example:

```env
# Google Cloud Configuration
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_LOCATION=global
GOOGLE_APPLICATION_CREDENTIALS=./path-to-service-account.json

# Vertex AI Search Configuration  
VERTEX_AI_CATALOG_ID=default_catalog
VERTEX_AI_BRANCH_ID=0
VERTEX_AI_SERVING_CONFIG_ID=default_serving_config

# Optional Features
ENABLE_CONVERSATIONAL_SEARCH=true
ENABLE_VISION_API=true
```

### Google Cloud Setup

For detailed setup instructions, see [SETUP.md](./SETUP.md). Key steps:

1. Create Google Cloud Project
2. Enable Retail API, Vision API, and AI Platform API
3. Create service account with appropriate roles
4. Import product catalog to Vertex AI
5. Configure serving configurations

## 🧪 Testing

### Manual Testing Checklist

- [ ] Product catalog loads and displays correctly
- [ ] Search functionality works (try "blue jeans", "electronics under $100")
- [ ] Category and brand filtering works
- [ ] Price range filtering works
- [ ] Sort options work (price, alphabetical, relevance)
- [ ] Product detail pages load with recommendations
- [ ] Shopping cart add/remove/update functions
- [ ] Cart persists across page refreshes
- [ ] Responsive design works on mobile
- [ ] Loading states display properly

### AI Features Testing (requires Google Cloud setup)

- [ ] Advanced search with natural language queries
- [ ] Personalized recommendations improve over time
- [ ] Conversational search provides helpful responses
- [ ] Visual search works with product images

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Configure environment variables in Vercel dashboard
```

### Google Cloud Run

```bash
# Build and deploy
gcloud run deploy shopai \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Docker

```bash
# Build image
docker build -t shopai .

# Run container
docker run -p 3000:3000 shopai
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support & Troubleshooting

### Common Issues

**"Vertex AI not configured"** - Check environment variables and ensure Google Cloud setup is complete.

**Products not loading** - Verify the products.jsonl file is in the correct location and properly formatted.

**Search not working** - The app includes fallback search that works without AI. For AI features, ensure Vertex AI setup is complete.

**Cart not persisting** - Check browser local storage permissions and ensure JavaScript is enabled.

### Getting Help

1. Check the [SETUP.md](./SETUP.md) for detailed configuration instructions
2. Review [Google Cloud documentation](https://cloud.google.com/vertex-ai-search/docs)
3. Open an issue for bugs or feature requests

## 🎯 Roadmap

### Planned Features

- [ ] User authentication and accounts
- [ ] Payment processing integration
- [ ] Order management system
- [ ] Product reviews and ratings
- [ ] Inventory management
- [ ] Admin dashboard
- [ ] Email notifications
- [ ] Multi-language support
- [ ] Progressive Web App (PWA)
- [ ] Mobile app with React Native

### AI Enhancements

- [ ] Voice search integration
- [ ] Chatbot for customer service
- [ ] Advanced personalization
- [ ] Trend analysis and insights
- [ ] Automated product tagging
- [ ] Dynamic pricing suggestions

---

Built with ❤️ using Next.js, React, and Google Cloud AI
