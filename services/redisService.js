import Redis from 'redis';

let redisClient = null;

/**
 * Redis Service for Caching
 * Handles caching of summaries, models, and other frequently accessed data
 */

// Demo in-memory cache for testing
const demoCache = new Map();

/**
 * Initialize Redis connection
 */
export const initializeRedis = async () => {
  console.log('🔴 Initializing demo Redis (in-memory)...');
  return Promise.resolve();
};

/**
 * Set cache value
 * @param {string} key - Cache key
 * @param {any} value - Value to cache
 * @param {number} ttl - Time to live in seconds
 */
export const setCache = async (key, value, ttl = 3600) => {
  demoCache.set(key, {
    value,
    expiresAt: Date.now() + (ttl * 1000)
  });
  return true;
};

/**
 * Get cache value
 * @param {string} key - Cache key
 * @returns {any} Cached value or null
 */
export const getCache = async (key) => {
  const item = demoCache.get(key);
  if (!item) return null;
  
  if (item.expiresAt < Date.now()) {
    demoCache.delete(key);
    return null;
  }
  
  return item.value;
};

/**
 * Delete cache value
 * @param {string} key - Cache key
 */
export const deleteCache = async (key) => {
  return demoCache.delete(key);
};

/**
 * Cache summary with educational context
 * @param {string} summaryId - Summary ID
 * @param {object} summaryData - Summary data
 * @param {number} grade - Grade level
 * @param {string} subject - Subject
 */
export const cacheSummary = async (summaryId, summaryData, grade, subject) => {
  const key = `summary:${grade}:${subject}:${summaryId}`;
  await setCache(key, summaryData, 7200); // 2 hours TTL
};

/**
 * Get cached summary
 * @param {string} summaryId - Summary ID
 * @param {number} grade - Grade level
 * @param {string} subject - Subject
 * @returns {object} Cached summary or null
 */
export const getCachedSummary = async (summaryId, grade, subject) => {
  const key = `summary:${grade}:${subject}:${summaryId}`;
  return await getCache(key);
};

/**
 * Cache 3D model data
 * @param {string} modelId - Model ID
 * @param {object} modelData - Model data
 */
export const cacheModel = async (modelId, modelData) => {
  const key = `model:${modelId}`;
  await setCache(key, modelData, 3600); // 1 hour TTL
};

/**
 * Get cached model
 * @param {string} modelId - Model ID
 * @returns {object} Cached model or null
 */
export const getCachedModel = async (modelId) => {
  const key = `model:${modelId}`;
  return await getCache(key);
};

/**
 * Cache NLP results
 * @param {string} nlpId - NLP result ID
 * @param {object} nlpData - NLP data
 */
export const cacheNLPResults = async (nlpId, nlpData) => {
  const key = `nlp:${nlpId}`;
  await setCache(key, nlpData, 1800); // 30 minutes TTL
};

/**
 * Get cached NLP results
 * @param {string} nlpId - NLP result ID
 * @returns {object} Cached NLP results or null
 */
export const getCachedNLPResults = async (nlpId) => {
  const key = `nlp:${nlpId}`;
  return await getCache(key);
};

/**
 * Clear all cache
 */
export const clearAllCache = async () => {
  try {
    if (!redisClient) {
      throw new Error('Redis client not initialized');
    }
    
    await redisClient.flushAll();
    console.log('✅ All cache cleared');
    
  } catch (error) {
    console.error('Redis clear error:', error);
    throw error;
  }
};

/**
 * Clear cache (demo)
 */
export const clearCache = async () => {
  demoCache.clear();
  return true;
};

/**
 * Get cache statistics
 * @returns {object} Cache statistics
 */
export const getCacheStats = async () => {
  return {
    size: demoCache.size,
    keys: Array.from(demoCache.keys())
  };
};
