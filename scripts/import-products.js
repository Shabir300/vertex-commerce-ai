const { ProductServiceClient } = require('@google-cloud/retail');
const fs = require('fs');
const path = require('path');

// Configuration
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT_ID || 'your-project-id';
const LOCATION = 'global';
const CATALOG_ID = 'default_catalog';
const BRANCH_ID = '0';

async function importProductsToVertexAI() {
  try {
    console.log('🚀 Starting product import to Vertex AI Search for Commerce...');
    
    // Initialize the client
    const productServiceClient = new ProductServiceClient();
    
    // Read and parse the products.jsonl file
    const productsPath = path.join(__dirname, 'src', 'app', 'products.jsonl');
    const productsData = fs.readFileSync(productsPath, 'utf-8');
    
    const products = productsData
      .trim()
      .split('\n')
      .map(line => {
        const product = JSON.parse(line);
        
        // Transform to Vertex AI format
        return {
          id: product.id,
          type: 'PRIMARY',
          primaryProductId: product.id,
          title: product.title,
          description: product.description,
          categories: product.categories,
          brands: product.brands,
          priceInfo: {
            currencyCode: product.priceInfo.currencyCode,
            price: product.priceInfo.price,
            originalPrice: product.priceInfo.originalPrice,
          },
          images: product.images.map(img => ({
            uri: img.uri,
            height: '400',
            width: '400'
          })),
          uri: product.uri,
          availability: 'IN_STOCK',
          attributes: {
            // Add custom attributes for better search
            discount: {
              numbers: product.priceInfo.originalPrice > product.priceInfo.price 
                ? [Math.round(((product.priceInfo.originalPrice - product.priceInfo.price) / product.priceInfo.originalPrice) * 100)]
                : [0]
            }
          }
        };
      });

    console.log(`📦 Parsed ${products.length} products from JSONL file`);

    // Create import request
    const parent = `projects/${PROJECT_ID}/locations/${LOCATION}/catalogs/${CATALOG_ID}/branches/${BRANCH_ID}`;
    
    // Import products in batches
    const batchSize = 100; // Vertex AI recommends batches of 100
    
    for (let i = 0; i < products.length; i += batchSize) {
      const batch = products.slice(i, i + batchSize);
      
      console.log(`📤 Importing batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(products.length/batchSize)} (${batch.length} products)`);
      
      const request = {
        parent,
        inputConfig: {
          productInlineSource: {
            products: batch
          }
        }
      };

      try {
        const [operation] = await productServiceClient.importProducts(request);
        console.log(`   ✅ Batch import initiated: ${operation.name}`);
        
        // Wait for operation to complete
        const [response] = await operation.promise();
        console.log(`   ✅ Batch import completed successfully`);
        
      } catch (batchError) {
        console.error(`   ❌ Error importing batch:`, batchError);
      }
      
      // Small delay between batches
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('🎉 Product import completed!');
    console.log(`\n📋 Next steps:`);
    console.log(`1. Wait 5-10 minutes for indexing to complete`);
    console.log(`2. Update your .env.local with these values:`);
    console.log(`   GOOGLE_CLOUD_PROJECT_ID=${PROJECT_ID}`);
    console.log(`   VERTEX_AI_CATALOG_ID=${CATALOG_ID}`);
    console.log(`   VERTEX_AI_BRANCH_ID=${BRANCH_ID}`);
    console.log(`3. Restart your development server: npm run dev`);
    
  } catch (error) {
    console.error('❌ Import failed:', error);
    console.log(`\n🔧 Troubleshooting:`);
    console.log(`1. Ensure GOOGLE_CLOUD_PROJECT_ID is set correctly`);
    console.log(`2. Verify GOOGLE_APPLICATION_CREDENTIALS points to your service account key`);
    console.log(`3. Check that the Retail API is enabled in your GCP project`);
    console.log(`4. Ensure your service account has 'Retail Admin' role`);
  }
}

// Run the import
if (require.main === module) {
  importProductsToVertexAI();
}

module.exports = { importProductsToVertexAI };