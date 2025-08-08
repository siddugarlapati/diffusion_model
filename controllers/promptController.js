import { savePrompt, getPromptByGradeSubject } from '../services/dbService.js';
import { generateEducationalContent } from '../services/openaiService.js';

/**
 * Prompt Controller
 * Handles educational prompt generation and management
 */

/**
 * Get prompt by grade and subject
 * @route GET /api/prompt
 */
export const getPrompt = async (req, res) => {
  try {
    const { grade, subject } = req.query;
    
    if (!grade || !subject) {
      return res.status(400).json({
        success: false,
        error: 'Grade and subject are required'
      });
    }
    
    console.log(`📝 Getting prompt for grade ${grade}, subject: ${subject}`);
    
    const prompt = await getPromptByGradeSubject(parseInt(grade), subject);
    
    if (!prompt) {
      return res.status(404).json({
        success: false,
        error: 'No prompt found for the specified grade and subject'
      });
    }
    
    res.json({
      success: true,
      data: prompt
    });
    
  } catch (error) {
    console.error('Get prompt error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get prompt',
      details: error.message
    });
  }
};

/**
 * Generate educational prompt
 * @route POST /api/prompt/generate
 */
export const generatePrompt = async (req, res) => {
  try {
    const { grade, subject, topic, learningObjectives } = req.body;
    
    if (!grade || !subject || !topic) {
      return res.status(400).json({
        success: false,
        error: 'Grade, subject, and topic are required'
      });
    }
    
    console.log(`🎯 Generating prompt for grade ${grade}, subject: ${subject}, topic: ${topic}`);
    
    // Create educational context for prompt generation
    const educationalContext = `Create an educational prompt for a ${grade}th grade student studying ${subject}.
    
    Topic: ${topic}
    Learning Objectives: ${learningObjectives || 'General understanding of the topic'}
    
    The prompt should:
    1. Be age-appropriate for ${grade}th grade
    2. Encourage critical thinking
    3. Be engaging and interactive
    4. Connect to real-world applications
    5. Support the learning objectives`;
    
    // Generate prompt using GPT-4
    const promptData = await generateEducationalContent(educationalContext, {
      max_tokens: 300,
      temperature: 0.8
    });
    
    // Save to database
    const promptId = await savePrompt({
      grade: parseInt(grade),
      subject,
      topic,
      content: promptData.content,
      parameters: {
        learningObjectives,
        generatedAt: new Date()
      }
    });
    
    res.json({
      success: true,
      message: 'Educational prompt generated successfully',
      data: {
        promptId,
        content: promptData.content,
        grade: parseInt(grade),
        subject,
        topic,
        learningObjectives,
        generatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('Prompt generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate prompt',
      details: error.message
    });
  }
};
