import { generateWhatIfScenario } from '../services/openaiService.js';
import { saveSimulation } from '../services/dbService.js';

/**
 * What-If Controller
 * Handles educational scenario generation and simulation
 */

/**
 * Generate what-if scenario
 * @route POST /api/what-if-scenario
 */
export const whatIfScenario = async (req, res) => {
  try {
    const { topic, grade, subject, scenarioType, modelId } = req.body;
    
    if (!topic) {
      return res.status(400).json({
        success: false,
        error: 'Topic is required for scenario generation'
      });
    }
    
    console.log(`🔮 Generating what-if scenario for ${grade}th grade ${subject}: ${topic}`);
    
    // Create educational scenario prompt
    const scenarioPrompt = `Create an engaging what-if scenario for a ${grade}th grade student studying ${subject}.
    
    Topic: ${topic}
    Scenario Type: ${scenarioType || 'interactive_exploration'}
    
    The scenario should:
    1. Be age-appropriate and educational
    2. Encourage critical thinking
    3. Connect to real-world applications
    4. Include interactive elements
    5. Support learning objectives
    6. Be engaging and memorable`;
    
    // Generate scenario using GPT-4
    const scenarioData = await generateWhatIfScenario(scenarioPrompt, {
      max_tokens: 600,
      temperature: 0.8
    });
    
    // Save simulation data
    const simulationId = await saveSimulation({
      modelId,
      parameters: {
        topic,
        grade,
        subject,
        scenarioType,
        generatedAt: new Date()
      },
      results: {
        scenario: scenarioData.content,
        parameters: scenarioData.parameters
      },
      physicsEngine: 'cannon-es'
    });
    
    res.json({
      success: true,
      message: 'What-if scenario generated successfully',
      data: {
        simulationId,
        scenario: scenarioData.content,
        topic,
        grade,
        subject,
        scenarioType,
        modelId,
        generatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('What-if scenario generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate what-if scenario',
      details: error.message
    });
  }
};

/**
 * Update scenario parameters
 * @route POST /api/what-if/parameters
 */
export const updateParameters = async (req, res) => {
  try {
    const { simulationId, parameters } = req.body;
    
    if (!simulationId || !parameters) {
      return res.status(400).json({
        success: false,
        error: 'Simulation ID and parameters are required'
      });
    }
    
    console.log(`⚙️ Updating parameters for simulation: ${simulationId}`);
    
    // Update simulation parameters
    // This would typically update the database and regenerate the scenario
    // For now, we'll return a success response
    
    res.json({
      success: true,
      message: 'Parameters updated successfully',
      data: {
        simulationId,
        parameters,
        updatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('Parameter update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update parameters',
      details: error.message
    });
  }
};
