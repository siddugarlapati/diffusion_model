import { generatePointCloudFromText } from '../services/pointEService.js';
import { saveModel } from '../services/dbService.js';

/**
 * 3D Model Controller
 * Handles 3D model generation and link creation
 */

/**
 * Generate 3D model link
 * @route POST /api/generate-3d-link
 */
export const generate3DLink = async (req, res) => {
  try {
    const { text, grade, subject, topic, modelType = 'point_cloud' } = req.body;
    
    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'Text description is required for 3D model generation'
      });
    }
    
    console.log(`🎯 Generating 3D model link for: "${text}" (Grade: ${grade}, Subject: ${subject})`);
    
    // Generate educational context prompt
    const educationalPrompt = `Educational 3D model for ${grade}th grade ${subject}: ${text}. 
    This should be a clear, educational 3D representation suitable for students.`;
    
    // Generate 3D model using Point-E
    const modelData = await generatePointCloudFromText(educationalPrompt, {
      modelSize: grade <= 5 ? 'small' : grade <= 8 ? 'base' : 'large',
      numPoints: grade <= 5 ? 1024 : grade <= 8 ? 2048 : 4096,
      guidanceScale: 3.0,
      numSteps: 64
    });
    
    // Save to database
    const modelId = await saveModel({
      type: modelType,
      text: text,
      grade: grade,
      subject: subject,
      topic: topic,
      data: modelData,
      generatedAt: new Date()
    });
    
    // Generate model URL/link
    const modelUrl = `${process.env.API_BASE_URL || 'http://localhost:3000'}/api/point-e/models/${modelId}`;
    
    res.json({
      success: true,
      message: '3D model link generated successfully',
      data: {
        modelId: modelId,
        modelUrl: modelUrl,
        modelType: modelType,
        text: text,
        grade: grade,
        subject: subject,
        topic: topic,
        pointCount: modelData.points?.length || 0,
        boundingBox: modelData.boundingBox,
        generatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('3D model link generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate 3D model link',
      details: error.message
    });
  }
};
