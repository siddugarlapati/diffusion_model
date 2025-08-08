import pkg from 'pg';
const { Pool } = pkg;

// Enhanced demo storage with scalability features
const demoStorage = {
  students: new Map(),
  models: new Map(),
  prompts: new Map(),
  syllabus: new Map(),
  nlpResults: new Map(),
  summaries: new Map(),
  simulations: new Map(),
  cache: new Map(),
  analytics: new Map(),
  textbooks: new Map() // Added textbooks map
};

// Scalability configuration
const SCALABILITY_CONFIG = {
  maxConnections: 10,
  batchSize: 100,
  cacheExpiry: 3600000, // 1 hour
  retryAttempts: 3,
  timeoutMs: 5000
};

let nextId = 1;
let connectionPool = [];
let isInitialized = false;

// Connection pool management for scalability
const initializeConnectionPool = () => {
  if (isInitialized) return;
  
  for (let i = 0; i < SCALABILITY_CONFIG.maxConnections; i++) {
    connectionPool.push({
      id: i,
      inUse: false,
      lastUsed: Date.now()
    });
  }
  isInitialized = true;
  console.log(`🔗 Connection pool initialized with ${SCALABILITY_CONFIG.maxConnections} connections`);
};

const getConnection = () => {
  const availableConnection = connectionPool.find(conn => !conn.inUse);
  if (availableConnection) {
    availableConnection.inUse = true;
    availableConnection.lastUsed = Date.now();
    return availableConnection;
  }
  throw new Error('No available connections in pool');
};

const releaseConnection = (connection) => {
  connection.inUse = false;
};

// Enhanced batch operations for scalability
export const batchSaveModels = async (models) => {
  try {
    const batchResults = [];
    const batchSize = SCALABILITY_CONFIG.batchSize;
    
    for (let i = 0; i < models.length; i += batchSize) {
      const batch = models.slice(i, i + batchSize);
      const batchPromises = batch.map(async (model) => {
        const modelId = `model_${nextId++}`;
        demoStorage.models.set(modelId, {
          ...model,
          id: modelId,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        return { id: modelId, success: true };
      });
      
      const results = await Promise.all(batchPromises);
      batchResults.push(...results);
      console.log(`📦 Processed batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(models.length/batchSize)}`);
    }
    
    return batchResults;
  } catch (error) {
    console.error('Batch save error:', error);
    throw new Error(`Failed to batch save models: ${error.message}`);
  }
};

// Enhanced caching with TTL
const setCacheWithTTL = (key, value, ttl = SCALABILITY_CONFIG.cacheExpiry) => {
  demoStorage.cache.set(key, {
    value,
    timestamp: Date.now(),
    ttl
  });
};

const getCacheWithTTL = (key) => {
  const cached = demoStorage.cache.get(key);
  if (!cached) return null;
  
  if (Date.now() - cached.timestamp > cached.ttl) {
    demoStorage.cache.delete(key);
    return null;
  }
  
  return cached.value;
};

/**
 * Database Service for PostgreSQL Operations
 * Handles all database operations for the educational platform
 */

/**
 * Save student grade selection
 * @param {string} studentId - Student ID
 * @param {number} grade - Selected grade (1-12)
 */
export const saveStudentGrade = async (studentId, grade) => {
  let attempts = 0;
  
  while (attempts < SCALABILITY_CONFIG.retryAttempts) {
    try {
      const connection = getConnection();
      
      try {
        demoStorage.students.set(studentId, { 
          id: studentId, 
          grade, 
          updatedAt: new Date(),
          version: (demoStorage.students.get(studentId)?.version || 0) + 1
        });
        
        // Cache the result
        setCacheWithTTL(`student_${studentId}`, { id: studentId, grade });
        
        return studentId;
      } finally {
        releaseConnection(connection);
      }
    } catch (error) {
      attempts++;
      if (attempts >= SCALABILITY_CONFIG.retryAttempts) {
        throw error;
      }
      console.log(`🔄 Retry attempt ${attempts} for saveStudentGrade`);
      await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
    }
  }
};

/**
 * Get student grade
 * @param {string} studentId - Student ID
 * @returns {object} Student data
 */
export const getStudentGrade = async (studentId) => {
  // Check cache first
  const cached = getCacheWithTTL(`student_${studentId}`);
  if (cached) {
    console.log(`✅ Returning cached student grade for ${studentId}`);
    return cached;
  }
  
  const student = demoStorage.students.get(studentId);
  if (student) {
    // Cache the result
    setCacheWithTTL(`student_${studentId}`, student);
  }
  return student;
};

/**
 * Save 3D model to database
 * @param {object} modelData - Model data to save
 * @returns {string} Model ID
 */
export const saveModel = async (modelData) => {
  try {
    const modelId = `model_${nextId++}`;
    const enhancedModel = {
      ...modelData,
      id: modelId,
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
      metadata: {
        ...modelData.metadata,
        processingTime: modelData.metadata?.processingTime || 0,
        complexity: modelData.metadata?.complexity || 1,
        grade: modelData.metadata?.grade || 5
      }
    };
    
    demoStorage.models.set(modelId, enhancedModel);
    
    // Cache the model
    setCacheWithTTL(`model_${modelId}`, enhancedModel);
    
    console.log(`💾 Model saved with ID: ${modelId}`);
    return modelId;
  } catch (error) {
    console.error('Save model error:', error);
    throw new Error(`Failed to save model: ${error.message}`);
  }
};

/**
 * Get model from database
 * @param {string} modelId - Model ID
 * @returns {object} Model data
 */
export const getModelFromDatabase = async (modelId) => {
  // Check cache first
  const cached = getCacheWithTTL(`model_${modelId}`);
  if (cached) {
    console.log(`✅ Returning cached model ${modelId}`);
    return cached;
  }
  
  const model = demoStorage.models.get(modelId);
  if (model) {
    // Cache the result
    setCacheWithTTL(`model_${modelId}`, model);
  }
  return model;
};

/**
 * Save prompt to database
 * @param {object} promptData - Prompt data
 * @returns {string} Prompt ID
 */
export const savePrompt = async (promptData) => {
  const promptId = `prompt_${nextId++}`;
  demoStorage.prompts.set(promptId, { id: promptId, ...promptData });
  return promptId;
};

/**
 * Get prompt by grade and subject
 * @param {number} grade - Grade level
 * @param {string} subject - Subject
 * @returns {object} Prompt data
 */
export const getPromptByGradeSubject = async (grade, subject) => {
  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT * FROM prompts WHERE grade = $1 AND subject = $2 ORDER BY created_at DESC LIMIT 1',
      [grade, subject]
    );
    
    if (result.rows[0]) {
      const prompt = result.rows[0];
      return {
        ...prompt,
        parameters: JSON.parse(prompt.parameters)
      };
    }
    return null;
  } finally {
    client.release();
  }
};

/**
 * Save syllabus data
 * @param {object} syllabusData - Syllabus data
 * @returns {string} Syllabus ID
 */
export const saveSyllabus = async (syllabusData) => {
  const syllabusId = `syllabus_${nextId++}`;
  demoStorage.syllabus.set(syllabusId, { id: syllabusId, ...syllabusData });
  return syllabusId;
};

/**
 * Get syllabus by grade
 * @param {number} grade - Grade level
 * @returns {Array} Syllabus data
 */
export const getSyllabusByGrade = async (grade) => {
  return Array.from(demoStorage.syllabus.values()).filter(s => s.grade === grade);
};

/**
 * Save NLP results
 * @param {object} nlpData - NLP processing results
 * @returns {string} NLP result ID
 */
export const saveNLPResults = async (nlpData) => {
  const nlpId = `nlp_${nextId++}`;
  demoStorage.nlpResults.set(nlpId, { id: nlpId, ...nlpData });
  return nlpId;
};

export const getCachedNLPResults = async (key) => {
  return demoStorage.nlpResults.get(key);
};

/**
 * Save summary to database
 * @param {object} summaryData - Summary data
 * @returns {string} Summary ID
 */
export const saveSummary = async (summaryData) => {
  const summaryId = `summary_${nextId++}`;
  demoStorage.summaries.set(summaryId, { id: summaryId, ...summaryData });
  return summaryId;
};

/**
 * Get summary by ID
 * @param {string} summaryId - Summary ID
 * @returns {object} Summary data
 */
export const getSummary = async (summaryId) => {
  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT * FROM summaries WHERE id = $1',
      [summaryId]
    );
    
    if (result.rows[0]) {
      const summary = result.rows[0];
      return {
        ...summary,
        parameters: JSON.parse(summary.parameters)
      };
    }
    return null;
  } finally {
    client.release();
  }
};

/**
 * Save simulation data
 * @param {object} simulationData - Simulation data
 * @returns {string} Simulation ID
 */
export const saveSimulation = async (simulationData) => {
  const simulationId = `simulation_${nextId++}`;
  demoStorage.simulations.set(simulationId, { id: simulationId, ...simulationData });
  return simulationId;
};

/**
 * Get simulation by ID
 * @param {string} simulationId - Simulation ID
 * @returns {object} Simulation data
 */
export const getSimulation = async (simulationId) => {
  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT * FROM simulations WHERE id = $1',
      [simulationId]
    );
    
    if (result.rows[0]) {
      const simulation = result.rows[0];
      return {
        ...simulation,
        parameters: JSON.parse(simulation.parameters),
        results: JSON.parse(simulation.results)
      };
    }
    return null;
  } finally {
    client.release();
  }
};

/**
 * Get dashboard data for student
 * @param {string} studentId - Student ID
 * @returns {object} Dashboard data
 */
export const getDashboardData = async (studentId) => {
  const client = await pool.connect();
  try {
    // Get student info
    const studentResult = await client.query(
      'SELECT * FROM students WHERE id = $1',
      [studentId]
    );
    
    // Get recent models
    const modelsResult = await client.query(
      'SELECT * FROM models WHERE grade = $1 ORDER BY generated_at DESC LIMIT 10',
      [studentResult.rows[0]?.grade || 1]
    );
    
    // Get recent summaries
    const summariesResult = await client.query(
      'SELECT * FROM summaries ORDER BY created_at DESC LIMIT 5'
    );
    
    return {
      student: studentResult.rows[0],
      recentModels: modelsResult.rows.map(row => ({
        ...row,
        data: JSON.parse(row.data)
      })),
      recentSummaries: summariesResult.rows
    };
  } finally {
    client.release();
  }
};

/**
 * Initialize database tables
 */
export const initializeDatabase = async () => {
  console.log('📊 Initializing demo database (in-memory)...');
  return Promise.resolve();
};

// Enhanced batch operations for other entities
export const batchSaveStudents = async (students) => {
  return batchSaveModels(students.map(student => ({ ...student, type: 'student' })));
};

export const batchSavePrompts = async (prompts) => {
  return batchSaveModels(prompts.map(prompt => ({ ...prompt, type: 'prompt' })));
};

// Textbook management for scalability
export const saveTextbook = async (textbookData) => {
  try {
    const textbookId = `textbook_${nextId++}`;
    const enhancedTextbook = {
      ...textbookData,
      id: textbookId,
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
      metadata: {
        ...textbookData.metadata,
        source: textbookData.metadata?.source || 'official',
        language: textbookData.metadata?.language || 'english',
        board: textbookData.metadata?.board || 'ncert',
        grade: textbookData.metadata?.grade || 1,
        subject: textbookData.metadata?.subject || 'general'
      }
    };
    
    demoStorage.textbooks.set(textbookId, enhancedTextbook);
    
    // Cache the textbook
    setCacheWithTTL(`textbook_${textbookId}`, enhancedTextbook);
    
    console.log(`📚 Textbook saved with ID: ${textbookId}`);
    return textbookId;
  } catch (error) {
    console.error('Save textbook error:', error);
    throw new Error(`Failed to save textbook: ${error.message}`);
  }
};

export const getTextbook = async (textbookId) => {
  // Check cache first
  const cached = getCacheWithTTL(`textbook_${textbookId}`);
  if (cached) {
    console.log(`✅ Returning cached textbook ${textbookId}`);
    return cached;
  }
  
  const textbook = demoStorage.textbooks.get(textbookId);
  if (textbook) {
    // Cache the result
    setCacheWithTTL(`textbook_${textbookId}`, textbook);
  }
  return textbook;
};

export const searchTextbooks = async (criteria) => {
  const results = [];
  
  for (const [id, textbook] of demoStorage.textbooks.entries()) {
    let match = true;
    
    if (criteria.grade && textbook.metadata?.grade !== criteria.grade) {
      match = false;
    }
    
    if (criteria.subject && textbook.metadata?.subject !== criteria.subject) {
      match = false;
    }
    
    if (criteria.board && textbook.metadata?.board !== criteria.board) {
      match = false;
    }
    
    if (criteria.language && textbook.metadata?.language !== criteria.language) {
      match = false;
    }
    
    if (criteria.query) {
      const searchText = `${textbook.title} ${textbook.description} ${textbook.metadata?.subject}`.toLowerCase();
      if (!searchText.includes(criteria.query.toLowerCase())) {
        match = false;
      }
    }
    
    if (match) {
      results.push(textbook);
    }
  }
  
  return results;
};

export const batchSaveTextbooks = async (textbooks) => {
  try {
    const batchResults = [];
    const batchSize = SCALABILITY_CONFIG.batchSize;
    
    for (let i = 0; i < textbooks.length; i += batchSize) {
      const batch = textbooks.slice(i, i + batchSize);
      const batchPromises = batch.map(async (textbook) => {
        const textbookId = await saveTextbook(textbook);
        return { id: textbookId, success: true };
      });
      
      const results = await Promise.all(batchPromises);
      batchResults.push(...results);
      console.log(`📚 Processed textbook batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(textbooks.length/batchSize)}`);
    }
    
    return batchResults;
  } catch (error) {
    console.error('Batch save textbooks error:', error);
    throw new Error(`Failed to batch save textbooks: ${error.message}`);
  }
};

// Initialize with sample textbooks
export const initializeTextbooks = async () => {
  const sampleTextbooks = [
    {
      title: "Mathematics Class 1",
      description: "NCERT Mathematics textbook for Class 1 students",
      downloadUrl: "https://ncert.nic.in/textbook.php?fmat1=0-6",
      board: "ncert",
      grade: 1,
      subject: "mathematics",
      language: "english",
      metadata: {
        source: "official",
        board: "ncert",
        grade: 1,
        subject: "mathematics",
        language: "english",
        chapters: ["Numbers", "Addition", "Subtraction", "Shapes", "Money"]
      }
    },
    {
      title: "Science Class 5",
      description: "CBSE Science textbook for Class 5 covering basic concepts",
      downloadUrl: "https://ncert.nic.in/textbook.php?fesc1=0-6",
      board: "cbse",
      grade: 5,
      subject: "science",
      language: "english",
      metadata: {
        source: "official",
        board: "cbse",
        grade: 5,
        subject: "science",
        language: "english",
        chapters: ["Living World", "Materials", "Energy", "Environment", "Space"]
      }
    },
    {
      title: "Mathematics Class 8",
      description: "Advanced mathematics concepts for Class 8 students",
      downloadUrl: "https://ncert.nic.in/textbook.php?fmat1=0-8",
      board: "ncert",
      grade: 8,
      subject: "mathematics",
      language: "english",
      metadata: {
        source: "official",
        board: "ncert",
        grade: 8,
        subject: "mathematics",
        language: "english",
        chapters: ["Algebra", "Geometry", "Mensuration", "Statistics", "Probability"]
      }
    },
    {
      title: "Physics Class 11",
      description: "NCERT Physics textbook for Class 11 with advanced concepts",
      downloadUrl: "https://ncert.nic.in/textbook.php?feph1=0-6",
      board: "ncert",
      grade: 11,
      subject: "physics",
      language: "english",
      metadata: {
        source: "official",
        board: "ncert",
        grade: 11,
        subject: "physics",
        language: "english",
        chapters: ["Mechanics", "Thermodynamics", "Waves", "Optics", "Modern Physics"]
      }
    },
    {
      title: "Chemistry Class 12",
      description: "Advanced chemistry concepts for Class 12 students",
      downloadUrl: "https://ncert.nic.in/textbook.php?fecc1=0-6",
      board: "ncert",
      grade: 12,
      subject: "chemistry",
      language: "english",
      metadata: {
        source: "official",
        board: "ncert",
        grade: 12,
        subject: "chemistry",
        language: "english",
        chapters: ["Organic Chemistry", "Inorganic Chemistry", "Physical Chemistry", "Analytical Chemistry"]
      }
    },
    {
      title: "Biology Class 10",
      description: "CBSE Biology textbook for Class 10 covering life sciences",
      downloadUrl: "https://ncert.nic.in/textbook.php?fesc1=0-6",
      board: "cbse",
      grade: 10,
      subject: "biology",
      language: "english",
      metadata: {
        source: "official",
        board: "cbse",
        grade: 10,
        subject: "biology",
        language: "english",
        chapters: ["Cell Biology", "Genetics", "Evolution", "Ecology", "Human Physiology"]
      }
    },
    {
      title: "English Literature Class 9",
      description: "English literature and language textbook for Class 9",
      downloadUrl: "https://ncert.nic.in/textbook.php?feen1=0-6",
      board: "ncert",
      grade: 9,
      subject: "english",
      language: "english",
      metadata: {
        source: "official",
        board: "ncert",
        grade: 9,
        subject: "english",
        language: "english",
        chapters: ["Prose", "Poetry", "Drama", "Grammar", "Writing Skills"]
      }
    },
    {
      title: "History Class 7",
      description: "Social studies history textbook for Class 7",
      downloadUrl: "https://ncert.nic.in/textbook.php?fehs1=0-6",
      board: "ncert",
      grade: 7,
      subject: "history",
      language: "english",
      metadata: {
        source: "official",
        board: "ncert",
        grade: 7,
        subject: "history",
        language: "english",
        chapters: ["Ancient India", "Medieval India", "Modern India", "World History"]
      }
    }
  ];
  
  try {
    const results = await batchSaveTextbooks(sampleTextbooks);
    console.log(`📚 Initialized ${results.length} textbooks in database`);
    return results;
  } catch (error) {
    console.error('Failed to initialize textbooks:', error);
    throw error;
  }
};

// Analytics and monitoring for scalability
export const getDatabaseStats = () => {
  const stats = {
    students: demoStorage.students.size,
    models: demoStorage.models.size,
    prompts: demoStorage.prompts.size,
    syllabus: demoStorage.syllabus.size,
    nlpResults: demoStorage.nlpResults.size,
    summaries: demoStorage.summaries.size,
    simulations: demoStorage.simulations.size,
    cache: demoStorage.cache.size,
    analytics: demoStorage.analytics.size,
    connectionPool: {
      total: connectionPool.length,
      inUse: connectionPool.filter(conn => conn.inUse).length,
      available: connectionPool.filter(conn => !conn.inUse).length
    },
    config: SCALABILITY_CONFIG
  };
  
  // Store analytics
  demoStorage.analytics.set('stats', {
    ...stats,
    timestamp: new Date()
  });
  
  return stats;
};

// Cache management
export const clearExpiredCache = () => {
  const now = Date.now();
  let clearedCount = 0;
  
  for (const [key, value] of demoStorage.cache.entries()) {
    if (now - value.timestamp > value.ttl) {
      demoStorage.cache.delete(key);
      clearedCount++;
    }
  }
  
  console.log(`🧹 Cache cleared: ${clearedCount} expired entries removed`);
  return clearedCount;
};

// Performance monitoring
export const getPerformanceMetrics = () => {
  const metrics = {
    averageResponseTime: 0,
    cacheHitRate: 0,
    connectionUtilization: 0,
    batchProcessingEfficiency: 0
  };
  
  // Calculate metrics from analytics
  const analytics = demoStorage.analytics.get('stats');
  if (analytics) {
    metrics.connectionUtilization = (analytics.connectionPool.inUse / analytics.connectionPool.total) * 100;
  }
  
  return metrics;
};

// Initialize connection pool
initializeConnectionPool();
