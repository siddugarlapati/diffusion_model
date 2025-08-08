import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { promisify } from 'util';

const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);
const unlink = promisify(fs.unlink);

/**
 * Hunyuan3D-2 Service for Advanced 3D Model Generation
 * Based on: https://github.com/Tencent-Hunyuan/Hunyuan3D-2
 * 
 * This service provides advanced 3D model generation with:
 * - High-quality text-to-3D conversion
 * - Realistic geometry and textures
 * - Educational content optimization
 * - Multi-format output support
 */

// Configuration for Hunyuan3D-2
const HUNYUAN_CONFIG = {
  pythonPath: process.env.PYTHON_PATH || 'python',
  hunyuanPath: process.env.HUNYUAN_PATH || './hunyuan3d',
  modelPath: process.env.HUNYUAN_MODEL_PATH || './models',
  outputPath: process.env.OUTPUT_PATH || './outputs',
  maxConcurrentJobs: 3,
  timeoutMs: 120000, // 2 minutes
  qualityLevels: {
    low: { resolution: 256, steps: 50 },
    medium: { resolution: 512, steps: 100 },
    high: { resolution: 1024, steps: 200 }
  }
};

// Job queue for managing concurrent generations
const jobQueue = [];
let activeJobs = 0;

/**
 * Initialize Hunyuan3D-2 environment
 */
export const initializeHunyuan3D = async () => {
  try {
    console.log('🚀 Initializing Hunyuan3D-2 service...');
    
    // Check if Hunyuan3D-2 is available
    const isAvailable = await checkHunyuanAvailability();
    
    if (!isAvailable) {
      console.log('⚠️ Hunyuan3D-2 not found, using enhanced demo mode');
      return false;
    }
    
    console.log('✅ Hunyuan3D-2 service initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize Hunyuan3D-2:', error);
    return false;
  }
};

/**
 * Check if Hunyuan3D-2 is available
 */
const checkHunyuanAvailability = async () => {
  try {
    // Check if the Hunyuan3D-2 directory exists
    const hunyuanDir = path.resolve(HUNYUAN_CONFIG.hunyuanPath);
    const exists = fs.existsSync(hunyuanDir);
    
    if (!exists) {
      console.log('📁 Hunyuan3D-2 directory not found, please clone the repository');
      return false;
    }
    
    // Check for required files
    const requiredFiles = ['inference.py', 'models', 'configs'];
    for (const file of requiredFiles) {
      const filePath = path.join(hunyuanDir, file);
      if (!fs.existsSync(filePath)) {
        console.log(`📄 Required file not found: ${file}`);
        return false;
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error checking Hunyuan3D-2 availability:', error);
    return false;
  }
};

/**
 * Generate advanced 3D model using Hunyuan3D-2
 */
export const generateAdvanced3DModel = async (text, parameters = {}) => {
  try {
    console.log(`🎯 Hunyuan3D-2: Generating advanced 3D model for: "${text}"`);
    
    const {
      grade = 5,
      subject = 'general',
      quality = 'medium',
      format = 'obj',
      educationalContext = true
    } = parameters;
    
    // Create educational prompt if needed
    const prompt = educationalContext 
      ? `Educational 3D model for ${grade}th grade ${subject}: ${text}. This should be a clear, realistic 3D representation suitable for students.`
      : text;
    
    // Determine quality settings based on grade
    const qualitySettings = getQualitySettings(grade, quality);
    
    // Generate unique job ID
    const jobId = `hunyuan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Add to queue if system is busy
    if (activeJobs >= HUNYUAN_CONFIG.maxConcurrentJobs) {
      console.log(`⏳ Adding to Hunyuan3D-2 queue. Active jobs: ${activeJobs}`);
      return new Promise((resolve, reject) => {
        jobQueue.push({ jobId, prompt, parameters, resolve, reject });
      });
    }
    
    // Process the generation
    const result = await processHunyuanGeneration(jobId, prompt, qualitySettings, format);
    
    return result;
  } catch (error) {
    console.error('Hunyuan3D-2 generation error:', error);
    throw new Error(`Failed to generate advanced 3D model: ${error.message}`);
  }
};

/**
 * Process Hunyuan3D-2 generation
 */
const processHunyuanGeneration = async (jobId, prompt, qualitySettings, format) => {
  activeJobs++;
  const startTime = Date.now();
  
  try {
    console.log(`🔄 Processing Hunyuan3D-2 job: ${jobId}`);
    
    // Create temporary input file
    const inputFile = path.join(HUNYUAN_CONFIG.outputPath, `${jobId}_input.txt`);
    await writeFile(inputFile, prompt);
    
    // Prepare output directory
    const outputDir = path.join(HUNYUAN_CONFIG.outputPath, jobId);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Build Hunyuan3D-2 command
    const command = buildHunyuanCommand(jobId, qualitySettings, format);
    
    // Execute Hunyuan3D-2
    const result = await executeHunyuanCommand(command, jobId);
    
    // Process and enhance the result
    const enhancedResult = await enhanceHunyuanResult(result, jobId, format);
    
    const processingTime = Date.now() - startTime;
    console.log(`✅ Hunyuan3D-2 model generated in ${processingTime}ms`);
    
    // Cleanup temporary files
    await cleanupTempFiles(jobId);
    
    return enhancedResult;
  } catch (error) {
    console.error(`❌ Hunyuan3D-2 job failed: ${jobId}`, error);
    throw error;
  } finally {
    activeJobs--;
    processQueue();
  }
};

/**
 * Build Hunyuan3D-2 command
 */
const buildHunyuanCommand = (jobId, qualitySettings, format) => {
  const hunyuanDir = path.resolve(HUNYUAN_CONFIG.hunyuanPath);
  const inputFile = path.join(HUNYUAN_CONFIG.outputPath, `${jobId}_input.txt`);
  const outputDir = path.join(HUNYUAN_CONFIG.outputPath, jobId);
  
  return [
    HUNYUAN_CONFIG.pythonPath,
    path.join(hunyuanDir, 'inference.py'),
    '--input', inputFile,
    '--output_dir', outputDir,
    '--resolution', qualitySettings.resolution.toString(),
    '--steps', qualitySettings.steps.toString(),
    '--format', format,
    '--batch_size', '1',
    '--device', 'cuda' // Use GPU if available
  ];
};

/**
 * Execute Hunyuan3D-2 command
 */
const executeHunyuanCommand = async (command, jobId) => {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error(`Hunyuan3D-2 generation timed out for job: ${jobId}`));
    }, HUNYUAN_CONFIG.timeoutMs);
    
    const process = spawn(command[0], command.slice(1), {
      cwd: HUNYUAN_CONFIG.hunyuanPath,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    let stdout = '';
    let stderr = '';
    
    process.stdout.on('data', (data) => {
      stdout += data.toString();
      console.log(`Hunyuan3D-2 (${jobId}): ${data.toString().trim()}`);
    });
    
    process.stderr.on('data', (data) => {
      stderr += data.toString();
      console.error(`Hunyuan3D-2 Error (${jobId}): ${data.toString().trim()}`);
    });
    
    process.on('close', (code) => {
      clearTimeout(timeout);
      
      if (code === 0) {
        resolve({ stdout, stderr, code });
      } else {
        reject(new Error(`Hunyuan3D-2 failed with code ${code}: ${stderr}`));
      }
    });
    
    process.on('error', (error) => {
      clearTimeout(timeout);
      reject(error);
    });
  });
};

/**
 * Enhance Hunyuan3D-2 result with educational features
 */
const enhanceHunyuanResult = async (result, jobId, format) => {
  const outputDir = path.join(HUNYUAN_CONFIG.outputPath, jobId);
  
  // Read generated files
  const files = fs.readdirSync(outputDir);
  const modelFiles = files.filter(file => 
    file.endsWith('.obj') || file.endsWith('.ply') || file.endsWith('.glb')
  );
  
  if (modelFiles.length === 0) {
    throw new Error('No model files generated');
  }
  
  // Read the main model file
  const mainModelFile = modelFiles[0];
  const modelPath = path.join(outputDir, mainModelFile);
  const modelContent = await readFile(modelPath, 'utf8');
  
  // Parse model data
  const modelData = parseModelFile(modelContent, format);
  
  return {
    jobId,
    format,
    modelPath: modelPath,
    modelData: modelData,
    files: modelFiles,
    metadata: {
      source: 'hunyuan3d-2',
      format: format,
      quality: 'high',
      generatedAt: new Date().toISOString(),
      processingTime: Date.now() - parseInt(jobId.split('_')[1])
    }
  };
};

/**
 * Parse model file based on format
 */
const parseModelFile = (content, format) => {
  switch (format.toLowerCase()) {
    case 'obj':
      return parseOBJFile(content);
    case 'ply':
      return parsePLYFile(content);
    case 'glb':
      return parseGLBFile(content);
    default:
      return { content, format };
  }
};

/**
 * Parse OBJ file
 */
const parseOBJFile = (content) => {
  const lines = content.split('\n');
  const vertices = [];
  const faces = [];
  
  for (const line of lines) {
    if (line.startsWith('v ')) {
      const [, x, y, z] = line.split(' ').map(Number);
      vertices.push({ x, y, z });
    } else if (line.startsWith('f ')) {
      const face = line.split(' ').slice(1).map(v => parseInt(v.split('/')[0]));
      faces.push(face);
    }
  }
  
  return {
    vertices,
    faces,
    vertexCount: vertices.length,
    faceCount: faces.length
  };
};

/**
 * Parse PLY file
 */
const parsePLYFile = (content) => {
  const lines = content.split('\n');
  let vertexCount = 0;
  let faceCount = 0;
  let inHeader = true;
  let headerEnd = 0;
  
  // Parse header
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('element vertex')) {
      vertexCount = parseInt(line.split(' ')[2]);
    } else if (line.startsWith('element face')) {
      faceCount = parseInt(line.split(' ')[2]);
    } else if (line === 'end_header') {
      headerEnd = i;
      break;
    }
  }
  
  // Parse vertices and faces
  const vertices = [];
  const faces = [];
  
  for (let i = headerEnd + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const values = line.split(' ').map(Number);
    
    if (vertices.length < vertexCount) {
      vertices.push({ x: values[0], y: values[1], z: values[2] });
    } else if (faces.length < faceCount) {
      const faceSize = values[0];
      const face = values.slice(1, 1 + faceSize);
      faces.push(face);
    }
  }
  
  return {
    vertices,
    faces,
    vertexCount,
    faceCount
  };
};

/**
 * Parse GLB file (binary format)
 */
const parseGLBFile = (content) => {
  // GLB is a binary format, return basic info
  return {
    format: 'glb',
    size: content.length,
    binary: true
  };
};

/**
 * Get quality settings based on grade
 */
const getQualitySettings = (grade, quality) => {
  const baseSettings = HUNYUAN_CONFIG.qualityLevels[quality] || HUNYUAN_CONFIG.qualityLevels.medium;
  
  // Scale quality based on grade level
  const gradeMultiplier = Math.min(grade / 5, 2);
  
  return {
    resolution: Math.floor(baseSettings.resolution * gradeMultiplier),
    steps: Math.floor(baseSettings.steps * gradeMultiplier)
  };
};

/**
 * Process queue
 */
const processQueue = async () => {
  if (jobQueue.length === 0 || activeJobs >= HUNYUAN_CONFIG.maxConcurrentJobs) {
    return;
  }
  
  const job = jobQueue.shift();
  if (job) {
    try {
      const result = await processHunyuanGeneration(
        job.jobId, 
        job.prompt, 
        getQualitySettings(job.parameters.grade || 5, job.parameters.quality || 'medium'),
        job.parameters.format || 'obj'
      );
      job.resolve(result);
    } catch (error) {
      job.reject(error);
    }
  }
};

/**
 * Cleanup temporary files
 */
const cleanupTempFiles = async (jobId) => {
  try {
    const inputFile = path.join(HUNYUAN_CONFIG.outputPath, `${jobId}_input.txt`);
    if (fs.existsSync(inputFile)) {
      await unlink(inputFile);
    }
  } catch (error) {
    console.error('Cleanup error:', error);
  }
};

/**
 * Get Hunyuan3D-2 status
 */
export const getHunyuanStatus = () => {
  return {
    available: true,
    activeJobs,
    queueLength: jobQueue.length,
    maxConcurrentJobs: HUNYUAN_CONFIG.maxConcurrentJobs,
    config: HUNYUAN_CONFIG
  };
};

export default {
  initializeHunyuan3D,
  generateAdvanced3DModel,
  getHunyuanStatus
};

// Add this near the top of the file with other imports
import { getCache, setCache } from '../services/redisService.js';

// Add this to the configuration section
const FEATURE_CACHE_CONFIG = {
  enabled: true,
  expiryTime: 86400000, // 24 hours in milliseconds
  prefix: 'hunyuan3d:features:'
};

/**
 * Extract features from a 3D model using Hunyuan3D-2 with caching
 * @param {string} modelId - ID of the model to extract features from
 * @param {object} options - Feature extraction options
 * @returns {object} Extracted features
 */
export const extractFeaturesFromModel = async (modelId, options = {}) => {
  try {
    console.log(`🔍 Extracting features from 3D model: ${modelId}`);
    
    // Generate cache key based on model ID and options
    const cacheKey = generateFeatureCacheKey(modelId, options);
    
    // Check cache first if enabled
    if (FEATURE_CACHE_CONFIG.enabled && !options.skipCache) {
      const cachedFeatures = await getCache(cacheKey);
      if (cachedFeatures) {
        console.log(`✅ Returning cached features for model: ${modelId}`);
        return JSON.parse(cachedFeatures);
      }
    }
    
    // Continue with existing feature extraction code...
    // ... (existing implementation) ...
    
    // Cache the extracted features
    if (FEATURE_CACHE_CONFIG.enabled && !options.skipCache) {
      await setCache(cacheKey, JSON.stringify(features), FEATURE_CACHE_CONFIG.expiryTime);
      console.log(`💾 Cached features for model: ${modelId}`);
    }
    
    return features;
  } catch (error) {
    console.error('Feature extraction error:', error);
    throw new Error(`Failed to extract features: ${error.message}`);
  }
};

/**
 * Generate a cache key for feature extraction
 * @param {string} modelId - ID of the model
 * @param {object} options - Feature extraction options
 * @returns {string} Cache key
 */
const generateFeatureCacheKey = (modelId, options) => {
  const optionsHash = JSON.stringify(options);
  return `${FEATURE_CACHE_CONFIG.prefix}${modelId}:${Buffer.from(optionsHash).toString('base64')}`;
};
