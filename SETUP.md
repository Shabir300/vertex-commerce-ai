# ShopAI - AI-Powered E-commerce Store Setup Guide

This guide will help you set up a complete AI-powered e-commerce store using Google Cloud Vertex AI Search for Commerce.

## 📋 Prerequisites

- Node.js 18+ installed
- Google Cloud Platform account
- Basic understanding of React/Next.js

## 🚀 Quick Start (Local Development)

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Open Your Browser**
   Navigate to `http://localhost:3000`

The app will work with basic functionality using local search. For AI features, continue with the Google Cloud setup below.

## ☁️ Google Cloud Platform Setup

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "New Project" or select an existing project
3. Note your Project ID (you'll need this later)

### Step 2: Enable Required APIs

Enable these APIs in your Google Cloud Console:

```bash
# Retail API (for Vertex AI Search for Commerce)
gcloud services enable retail.googleapis.com

# Vision API (for image analysis)
gcloud services enable vision.googleapis.com

# AI Platform API (for recommendations)
gcloud services enable aiplatform.googleapis.com
```

Or enable them through the Console:
1. Go to "APIs & Services" > "Library"
2. Search for and enable:
   - **Retail API**
   - **Vision API** 
   - **AI Platform API**

### Step 3: Create a Service Account

1. Go to "IAM & Admin" > "Service Accounts"
2. Click "Create Service Account"
3. Fill in the details:
   - **Name**: `ecommerce-ai-service`
   - **Description**: `Service account for AI-powered ecommerce app`
4. Click "Create and Continue"
5. Assign these roles:
   - `Retail Admin`
   - `AI Platform User`
   - `Storage Object Viewer`
6. Click "Continue" then "Done"
7. Click on the created service account
8. Go to "Keys" tab > "Add Key" > "Create new key"
9. Choose JSON format and download the key file
10. Save it as `google-cloud-key.json` in your project root

### Step 4: Set Up Vertex AI Search for Commerce

#### Create a Catalog

1. Go to [Vertex AI Search Console](https://cloud.google.com/generative-ai-app-builder/docs/try-enterprise-search)
2. Or navigate to "Retail" in Google Cloud Console
3. Create a new catalog:
   ```bash
   # Using gcloud CLI
   gcloud retail catalogs create \
     --location=global \
     --display-name="Ecommerce Product Catalog"
   ```

#### Import Product Data

1. **Prepare your product data** (already done - we have `products.jsonl`)
2. **Upload to Google Cloud Storage**:
   ```bash
   # Create a bucket
   gsutil mb gs://your-project-id-product-catalog
   
   # Upload the product data
   gsutil cp src/app/products.jsonl gs://your-project-id-product-catalog/
   ```

3. **Import products to Vertex AI**:
   ```bash
   gcloud retail products import \
     --source=gs://your-project-id-product-catalog/products.jsonl \
     --source-format=product-jsonl \
     --catalog=projects/YOUR_PROJECT_ID/locations/global/catalogs/default_catalog/branches/0
   ```

### Step 5: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.local.example .env.local
   ```

2. Update `.env.local` with your values:
   ```env
   GOOGLE_CLOUD_PROJECT_ID=your-actual-project-id
   GOOGLE_CLOUD_LOCATION=global
   GOOGLE_APPLICATION_CREDENTIALS=./google-cloud-key.json
   VERTEX_AI_CATALOG_ID=default_catalog
   VERTEX_AI_BRANCH_ID=0
   VERTEX_AI_SERVING_CONFIG_ID=default_serving_config
   ```

## 🎯 Features Included

### ✅ Currently Implemented

- **Product Catalog**: Browse all 150+ products
- **Search & Filtering**: Search by text, filter by categories, brands, price
- **Shopping Cart**: Add/remove items, manage quantities
- **Product Details**: Individual product pages with recommendations
- **Responsive Design**: Works on desktop and mobile
- **Fallback Search**: Works without AI when not configured

### 🚧 AI Features (Requires Google Cloud Setup)

- **Vertex AI Search**: Enhanced search powered by Google's ML
- **Smart Recommendations**: AI-powered product suggestions
- **Conversational Search**: Natural language queries
- **Browse Functionality**: AI-enhanced category browsing

### 🔮 Vision API Integration (Optional)

To enable image-based search and product recognition:

1. **Enable Vision API** (already covered above)
2. **Add image upload component**:
   ```bash
   npm install react-dropzone
   ```
3. **Configure image analysis endpoint** (API route provided)

## 🏗️ Project Structure

```
src/
├── app/
│   ├── api/                 # API routes
│   │   ├── products/        # Product CRUD operations
│   │   └── search/          # AI search endpoints
│   ├── products/[id]/       # Product detail pages
│   └── page.tsx             # Main catalog page
├── components/              # React components
│   ├── ProductCard.tsx      # Individual product display
│   ├── ProductGrid.tsx      # Product grid layout
│   ├── FilterSidebar.tsx    # Search filters
│   ├── Header.tsx           # Navigation header
│   └── ShoppingCart.tsx     # Cart sidebar
├── lib/
│   ├── products.ts          # Local product utilities
│   ├── vertex-ai-search.ts  # AI search integration
│   ├── google-cloud-config.ts # GCP configuration
│   └── store.ts             # Cart state management
└── types/
    └── product.ts           # TypeScript interfaces
```

## 🧪 Testing the Setup

### Test Local Functionality
```bash
npm run dev
# Visit http://localhost:3000
# Try searching, filtering, adding to cart
```

### Test AI Integration
1. Complete Google Cloud setup above
2. Restart the development server
3. Check browser console for "Vertex AI Search client initialized"
4. Try natural language searches like "blue jeans under $50"

## 🚀 Deployment Options

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
# Upload service account key as environment variable
```

### Google Cloud Run
```bash
# Build container
gcloud builds submit --tag gcr.io/PROJECT_ID/ecommerce-ai

# Deploy
gcloud run deploy --image gcr.io/PROJECT_ID/ecommerce-ai
```

## 🔧 Troubleshooting

### Common Issues

1. **"Vertex AI not configured" warning**
   - Check environment variables in `.env.local`
   - Verify service account key path
   - Ensure APIs are enabled

2. **Search returns no results**
   - Verify product data was imported to Vertex AI
   - Check catalog and branch IDs
   - Try fallback search (should work without AI)

3. **Authentication errors**
   - Verify service account has correct roles
   - Check key file permissions
   - Ensure project ID is correct

### Debug Mode

Add this to see detailed logs:
```env
NODE_ENV=development
DEBUG=1
```

## 📚 Next Steps

### Enhancements to Consider

1. **User Authentication**: Add user accounts and personalization
2. **Payment Integration**: Stripe, PayPal, etc.
3. **Inventory Management**: Stock tracking and management
4. **Reviews & Ratings**: User-generated content
5. **Analytics**: Track user behavior and sales
6. **Mobile App**: React Native version
7. **Admin Dashboard**: Manage products and orders

### Advanced AI Features

1. **Visual Search**: Upload images to find similar products
2. **Voice Search**: Speech-to-text integration
3. **Chatbot**: Full conversational commerce
4. **Personalization**: User-specific recommendations
5. **Trend Analysis**: AI-powered insights

## 🆘 Support

If you encounter issues:

1. Check the [Google Cloud Retail API documentation](https://cloud.google.com/retail/docs)
2. Review [Vertex AI Search guides](https://cloud.google.com/vertex-ai-search/docs)
3. Ensure all prerequisites are met
4. Verify environment variables are correctly set

The application includes comprehensive error handling and will fall back to local search if AI features are not available.

## 📄 License

This project is open source and available under the MIT License.