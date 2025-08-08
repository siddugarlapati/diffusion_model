import { initializeDatabase } from './dbService.js';
import { initializeRedis } from './redisService.js';
import { initializeOpenAI } from './openaiService.js';
import { initializeElasticsearch } from './elasticsearchService.js';
import { initializeTextbooks } from './dbService.js';
import { initializeHunyuan3D } from './hunyuan3DService.js';

/**
 * Service Initialization
 * Handles startup of all services and dependencies
 */

export const initializeServices = async () => {
  console.log('🚀 Initializing Backend Loomy Services...');
  
  try {
    // Initialize core services
    await initializeDatabase();
    await initializeRedis();
    await initializeOpenAI();
    await initializeElasticsearch();
    
    // Initialize textbooks for scalability
    console.log('📚 Initializing textbooks...');
    await initializeTextbooks();
    
    // Initialize Hunyuan3D-2 for realistic 3D generation
    console.log('🎯 Initializing Hunyuan3D-2...');
    const hunyuanAvailable = await initializeHunyuan3D();
    
    if (hunyuanAvailable) {
      console.log('✅ Hunyuan3D-2 initialized successfully');
    } else {
      console.log('⚠️ Hunyuan3D-2 not available, using enhanced demo mode');
    }
    
    console.log('✅ All services initialized successfully!');
  } catch (error) {
    console.error('❌ Service initialization failed:', error);
    throw error;
  }
};
