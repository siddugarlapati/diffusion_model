import { generateSummary } from '../services/openaiService.js';
import { saveSummary, getSummary as getSummaryFromDB } from '../services/dbService.js';
import { cacheSummary, getCachedSummary } from '../services/redisService.js';

/**
 * Summarize Controller
 * Handles educational content summarization using GPT-4 and Redis caching
 */

/**
 * Generate educational summary
 * @route POST /api/summarize
 */
export const summarize = async (req, res) => {
  try {
    const { content, grade, subject, topic, nlpResultId } = req.body;
    
    if (!content) {
      return res.status(400).json({
        success: false,
        error: 'Content is required for summarization'
      });
    }
    
    console.log(`📝 Generating summary for ${grade}th grade ${subject}: ${topic}`);
    
    // Check cache first
    const cacheKey = `${grade}:${subject}:${topic}`;
    const cachedSummary = await getCachedSummary(cacheKey, grade, subject);
    
    if (cachedSummary) {
      console.log('✅ Returning cached summary');
      return res.json({
        success: true,
        message: 'Summary retrieved from cache',
        data: {
          ...cachedSummary,
          cached: true
        }
      });
    }
    
    // Generate educational context prompt
    const educationalPrompt = `Create an educational summary for a ${grade}th grade student studying ${subject}. 
    Topic: ${topic}
    
    Content to summarize:
    ${content}
    
    Please provide a clear, engaging summary that:
    1. Uses age-appropriate language
    2. Highlights key concepts
    3. Includes examples when helpful
    4. Is structured for easy understanding
    5. Encourages further learning`;
    
    // Generate summary using GPT-4
    const summaryData = await generateSummary(educationalPrompt, {
      model: 'gpt-4',
      max_tokens: 500,
      temperature: 0.7
    });
    
    // Save to database
    const summaryId = await saveSummary({
      nlpResultId,
      content: summaryData.content,
      modelUsed: 'gpt-4',
      parameters: summaryData.parameters
    });
    
    // Cache the summary
    const summaryToCache = {
      id: summaryId,
      content: summaryData.content,
      grade,
      subject,
      topic,
      modelUsed: 'gpt-4',
      generatedAt: new Date()
    };
    
    await cacheSummary(summaryId, summaryToCache, grade, subject);
    
    res.json({
      success: true,
      message: 'Summary generated successfully',
      data: {
        summaryId,
        content: summaryData.content,
        grade,
        subject,
        topic,
        modelUsed: 'gpt-4',
        cached: false,
        generatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('Summarization error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate summary',
      details: error.message
    });
  }
};

/**
 * Get summary by ID
 * @route GET /api/summarize/:summaryId
 */
export const getSummary = async (req, res) => {
  try {
    const { summaryId } = req.params;
    
    if (!summaryId) {
      return res.status(400).json({
        success: false,
        error: 'Summary ID is required'
      });
    }
    
    // Try cache first
    const cachedSummary = await getCachedSummary(summaryId, null, null);
    
    if (cachedSummary) {
      return res.json({
        success: true,
        message: 'Summary retrieved from cache',
        data: {
          ...cachedSummary,
          cached: true
        }
      });
    }
    
    // Get from database
    const summary = await getSummaryFromDB(summaryId);
    
    if (!summary) {
      return res.status(404).json({
        success: false,
        error: 'Summary not found'
      });
    }
    
    res.json({
      success: true,
      data: {
        ...summary,
        cached: false
      }
    });
    
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve summary',
      details: error.message
    });
  }
};
