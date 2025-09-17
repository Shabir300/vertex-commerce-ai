// Google Cloud Configuration
export const GOOGLE_CLOUD_CONFIG = {
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || '',
  location: process.env.GOOGLE_CLOUD_LOCATION || 'global',
  
  // Vertex AI Search for Retail
  retail: {
    catalogId: process.env.VERTEX_AI_CATALOG_ID || 'default_catalog',
    branchId: process.env.VERTEX_AI_BRANCH_ID || 'default_branch',
    servingConfigId: process.env.VERTEX_AI_SERVING_CONFIG_ID || 'default_serving_config',
  },
  
  // Authentication
  credentials: {
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
  },
};

// Validate required environment variables
export function validateGoogleCloudConfig() {
  const requiredVars = [
    'GOOGLE_CLOUD_PROJECT_ID',
    'VERTEX_AI_CATALOG_ID',
    'GOOGLE_APPLICATION_CREDENTIALS',
  ];
  
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.warn(`Missing Google Cloud environment variables: ${missingVars.join(', ')}`);
    return false;
  }
  
  return true;
}