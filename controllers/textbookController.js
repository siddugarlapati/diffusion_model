import { saveTextbook, getTextbook, searchTextbooks, batchSaveTextbooks, initializeTextbooks } from '../services/dbService.js';

/**
 * Get all textbooks with optional filtering
 */
export const getAllTextbooks = async (req, res) => {
  try {
    const { grade, subject, board, language, query } = req.query;
    
    const criteria = {};
    if (grade) criteria.grade = parseInt(grade);
    if (subject) criteria.subject = subject;
    if (board) criteria.board = board;
    if (language) criteria.language = language;
    if (query) criteria.query = query;
    
    const textbooks = await searchTextbooks(criteria);
    
    res.json({
      success: true,
      count: textbooks.length,
      textbooks: textbooks
    });
  } catch (error) {
    console.error('Get textbooks error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve textbooks',
      details: error.message
    });
  }
};

/**
 * Get a specific textbook by ID
 */
export const getTextbookById = async (req, res) => {
  try {
    const { textbookId } = req.params;
    const textbook = await getTextbook(textbookId);
    
    if (!textbook) {
      return res.status(404).json({
        success: false,
        error: 'Textbook not found'
      });
    }
    
    res.json({
      success: true,
      textbook: textbook
    });
  } catch (error) {
    console.error('Get textbook error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve textbook',
      details: error.message
    });
  }
};

/**
 * Search textbooks with advanced filtering
 */
export const searchTextbooksAdvanced = async (req, res) => {
  try {
    const { grade, subject, board, language, query, page = 1, limit = 10 } = req.body;
    
    const criteria = {};
    if (grade) criteria.grade = parseInt(grade);
    if (subject) criteria.subject = subject;
    if (board) criteria.board = board;
    if (language) criteria.language = language;
    if (query) criteria.query = query;
    
    const allTextbooks = await searchTextbooks(criteria);
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const textbooks = allTextbooks.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      count: allTextbooks.length,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(allTextbooks.length / limit),
      textbooks: textbooks
    });
  } catch (error) {
    console.error('Search textbooks error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search textbooks',
      details: error.message
    });
  }
};

/**
 * Add a new textbook
 */
export const addTextbook = async (req, res) => {
  try {
    const textbookData = req.body;
    
    // Validate required fields
    if (!textbookData.title || !textbookData.subject || !textbookData.grade) {
      return res.status(400).json({
        success: false,
        error: 'Title, subject, and grade are required'
      });
    }
    
    const textbookId = await saveTextbook(textbookData);
    
    res.status(201).json({
      success: true,
      message: 'Textbook added successfully',
      textbookId: textbookId
    });
  } catch (error) {
    console.error('Add textbook error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add textbook',
      details: error.message
    });
  }
};

/**
 * Add multiple textbooks in batch
 */
export const addTextbooksBatch = async (req, res) => {
  try {
    const { textbooks } = req.body;
    
    if (!Array.isArray(textbooks) || textbooks.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Textbooks array is required'
      });
    }
    
    const results = await batchSaveTextbooks(textbooks);
    
    res.status(201).json({
      success: true,
      message: `${results.length} textbooks added successfully`,
      results: results
    });
  } catch (error) {
    console.error('Add textbooks batch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add textbooks',
      details: error.message
    });
  }
};

/**
 * Initialize sample textbooks
 */
export const initializeSampleTextbooks = async (req, res) => {
  try {
    const results = await initializeTextbooks();
    
    res.json({
      success: true,
      message: 'Sample textbooks initialized successfully',
      count: results.length,
      results: results
    });
  } catch (error) {
    console.error('Initialize textbooks error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to initialize textbooks',
      details: error.message
    });
  }
};

/**
 * Get textbooks by grade
 */
export const getTextbooksByGrade = async (req, res) => {
  try {
    const { grade } = req.params;
    const textbooks = await searchTextbooks({ grade: parseInt(grade) });
    
    res.json({
      success: true,
      grade: parseInt(grade),
      count: textbooks.length,
      textbooks: textbooks
    });
  } catch (error) {
    console.error('Get textbooks by grade error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve textbooks by grade',
      details: error.message
    });
  }
};

/**
 * Get textbooks by subject
 */
export const getTextbooksBySubject = async (req, res) => {
  try {
    const { subject } = req.params;
    const textbooks = await searchTextbooks({ subject: subject });
    
    res.json({
      success: true,
      subject: subject,
      count: textbooks.length,
      textbooks: textbooks
    });
  } catch (error) {
    console.error('Get textbooks by subject error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve textbooks by subject',
      details: error.message
    });
  }
};

/**
 * Get textbooks by board
 */
export const getTextbooksByBoard = async (req, res) => {
  try {
    const { board } = req.params;
    const textbooks = await searchTextbooks({ board: board });
    
    res.json({
      success: true,
      board: board,
      count: textbooks.length,
      textbooks: textbooks
    });
  } catch (error) {
    console.error('Get textbooks by board error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve textbooks by board',
      details: error.message
    });
  }
};
