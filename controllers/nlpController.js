import { extractConcepts, indexEducationalContent } from '../services/elasticsearchService.js';
import { analyzeEducationalConcepts } from '../services/openaiService.js';
import { saveNLPResults, getCachedNLPResults } from '../services/dbService.js';
import { cacheNLPResults } from '../services/redisService.js';

/**
 * NLP Controller
 * Handles natural language processing for educational content
 */

/**
 * Run NLP pipeline on educational content
 * @route POST /api/nlp-pipeline
 */
export const runNlpPipeline = async (req, res) => {
  try {
    const { content, grade, subject, topic, syllabusId } = req.body;
    
    if (!content) {
      return res.status(400).json({
        success: false,
        error: 'Content is required for NLP processing'
      });
    }
    
    console.log(`🔍 Running NLP pipeline for ${grade}th grade ${subject}: ${topic}`);
    
    // Check cache first
    const cacheKey = `${grade}:${subject}:${topic}`;
    const cachedNLP = await getCachedNLPResults(cacheKey);
    
    if (cachedNLP) {
      console.log('✅ Returning cached NLP results');
      return res.json({
        success: true,
        message: 'NLP results retrieved from cache',
        data: {
          ...cachedNLP,
          cached: true
        }
      });
    }
    
    // Extract concepts using Elasticsearch
    const conceptExtraction = await extractConcepts(content);
    
    // Analyze educational concepts using GPT-4
    const conceptAnalysis = await analyzeEducationalConcepts(content, {
      max_tokens: 400,
      temperature: 0.3
    });
    
    // Combine results
    const nlpResults = {
      concepts: conceptExtraction.concepts,
      objectives: conceptAnalysis.analysis.objectives || [],
      keywords: conceptAnalysis.analysis.concepts || [],
      confidenceScores: conceptExtraction.concepts.map(concept => ({
        term: concept.term,
        confidence: concept.frequency / conceptExtraction.totalTerms
      })),
      analysis: conceptAnalysis.analysis,
      statistics: {
        totalTerms: conceptExtraction.totalTerms,
        uniqueConcepts: conceptExtraction.uniqueConcepts,
        difficulty: conceptAnalysis.analysis.difficulty || 'medium'
      }
    };
    
    // Save to database
    const nlpResultId = await saveNLPResults({
      syllabusId,
      concepts: nlpResults.concepts,
      objectives: nlpResults.objectives,
      keywords: nlpResults.keywords,
      confidenceScores: nlpResults.confidenceScores
    });
    
    // Cache the results
    const nlpToCache = {
      id: nlpResultId,
      concepts: nlpResults.concepts,
      objectives: nlpResults.objectives,
      keywords: nlpResults.keywords,
      confidenceScores: nlpResults.confidenceScores,
      statistics: nlpResults.statistics,
      grade,
      subject,
      topic,
      generatedAt: new Date()
    };
    
    await cacheNLPResults(nlpResultId, nlpToCache);
    
    // Index content in Elasticsearch
    await indexEducationalContent({
      grade,
      subject,
      topic,
      content,
      concepts: nlpResults.concepts.map(c => c.term),
      objectives: nlpResults.objectives,
      difficulty: nlpResults.statistics.difficulty
    });
    
    res.json({
      success: true,
      message: 'NLP pipeline completed successfully',
      data: {
        nlpResultId,
        concepts: nlpResults.concepts,
        objectives: nlpResults.objectives,
        keywords: nlpResults.keywords,
        confidenceScores: nlpResults.confidenceScores,
        statistics: nlpResults.statistics,
        grade,
        subject,
        topic,
        cached: false,
        generatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('NLP pipeline error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to run NLP pipeline',
      details: error.message
    });
  }
};

/**
 * Get concepts by topic
 * @route GET /api/nlp/concepts/:topic
 */
export const getConceptsByTopic = async (req, res) => {
  try {
    const { topic } = req.params;
    const { grade, subject } = req.query;
    
    if (!topic) {
      return res.status(400).json({
        success: false,
        error: 'Topic is required'
      });
    }
    
    console.log(`🔍 Getting concepts for topic: ${topic}`);
    
    // Check cache first
    const cacheKey = `concepts:${topic}:${grade}:${subject}`;
    const cachedConcepts = await getCachedNLPResults(cacheKey);
    
    if (cachedConcepts) {
      return res.json({
        success: true,
        message: 'Concepts retrieved from cache',
        data: {
          ...cachedConcepts,
          cached: true
        }
      });
    }
    
    // Analyze topic for concepts
    const conceptAnalysis = await analyzeEducationalConcepts(topic, {
      max_tokens: 300,
      temperature: 0.3
    });
    
    const concepts = {
      topic,
      concepts: conceptAnalysis.analysis.concepts || [],
      objectives: conceptAnalysis.analysis.objectives || [],
      difficulty: conceptAnalysis.analysis.difficulty || 'medium',
      grade,
      subject,
      generatedAt: new Date()
    };
    
    // Cache the concepts
    await cacheNLPResults(cacheKey, concepts);
    
    res.json({
      success: true,
      data: {
        ...concepts,
        cached: false
      }
    });
    
  } catch (error) {
    console.error('Get concepts error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get concepts',
      details: error.message
    });
  }
};
