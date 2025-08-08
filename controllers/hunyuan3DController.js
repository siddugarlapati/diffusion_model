import { generateAdvanced3DModel, getHunyuanStatus } from '../services/hunyuan3DService.js';
import { generatePointCloudFromText } from '../services/pointEService.js';
import { saveModel, getModelFromDatabase } from '../services/dbService.js';

/**
 * Hunyuan3D-2 Controller
 * Handles advanced 3D model generation using Hunyuan3D-2
 */

/**
 * Generate realistic 3D model using Hunyuan3D-2
 * @route POST /api/hunyuan3d/generate
 */
export const generateRealistic3DModel = async (req, res) => {
  try {
    const { text, grade, subject, topic, quality = 'medium', format = 'obj' } = req.body;
    
    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'Text description is required for 3D model generation'
      });
    }

    console.log(`🎯 Hunyuan3D-2: Generating realistic 3D model for: "${text}" (Grade: ${grade}, Subject: ${subject})`);

    // Generate educational context prompt
    const educationalPrompt = `Educational 3D model for ${grade}th grade ${subject}: ${text}. 
    This should be a clear, realistic 3D representation suitable for students with high-quality geometry and textures.`;

    // Try Hunyuan3D-2 first, fallback to enhanced demo
    let modelData;
    let source = 'hunyuan3d-2';
    
    try {
      modelData = await generateAdvanced3DModel(educationalPrompt, {
        grade,
        subject,
        quality,
        format,
        educationalContext: true
      });
    } catch (hunyuanError) {
      console.log('⚠️ Hunyuan3D-2 failed, falling back to enhanced demo');
      source = 'enhanced-demo-fallback';
      modelData = await generatePointCloudFromText(educationalPrompt, {
        grade,
        subject,
        quality,
        format
      });
    }
    
    // Save to database
    const modelId = await saveModel({
      type: 'realistic_3d',
      text: text,
      grade: grade,
      subject: subject,
      topic: topic,
      data: modelData,
      source: source,
      quality: quality,
      format: format,
      generatedAt: new Date()
    });

    // Generate model URL/link
    const modelUrl = `${process.env.API_BASE_URL || 'http://localhost:3000'}/api/hunyuan3d/models/${modelId}`;
    
    res.json({
      success: true,
      message: 'Realistic 3D model generated successfully',
      data: {
        modelId: modelId,
        modelUrl: modelUrl,
        source: source,
        quality: quality,
        format: format,
        text: text,
        grade: grade,
        subject: subject,
        topic: topic,
        vertexCount: modelData.modelData?.vertexCount || modelData.points?.length || 0,
        faceCount: modelData.modelData?.faceCount || 0,
        boundingBox: modelData.boundingBox,
        generatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Hunyuan3D-2 generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate realistic 3D model',
      details: error.message
    });
  }
};

/**
 * Generate high-quality 3D model with specific parameters
 * @route POST /api/hunyuan3d/generate-advanced
 */
export const generateAdvanced3DModelWithParams = async (req, res) => {
  try {
    const { 
      text, 
      grade, 
      subject, 
      topic, 
      quality = 'high', 
      format = 'obj',
      resolution,
      steps,
      educationalContext = true
    } = req.body;
    
    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'Text description is required'
      });
    }

    console.log(`🎯 Hunyuan3D-2 Advanced: Generating high-quality 3D model for: "${text}"`);

    // Create advanced prompt
    const advancedPrompt = educationalContext 
      ? `Create a highly detailed and realistic 3D model for ${grade}th grade ${subject}: ${text}. 
         This should be an educational model with excellent geometry, textures, and visual clarity suitable for classroom use.`
      : text;

    // Generate with advanced parameters
    const modelData = await generateAdvanced3DModel(advancedPrompt, {
      grade,
      subject,
      quality,
      format,
      educationalContext,
      resolution: resolution || (quality === 'high' ? 1024 : quality === 'medium' ? 512 : 256),
      steps: steps || (quality === 'high' ? 200 : quality === 'medium' ? 100 : 50)
    });
    
    // Save to database
    const modelId = await saveModel({
      type: 'advanced_3d',
      text: text,
      grade: grade,
      subject: subject,
      topic: topic,
      data: modelData,
      source: 'hunyuan3d-2-advanced',
      quality: quality,
      format: format,
      parameters: { resolution, steps },
      generatedAt: new Date()
    });

    res.json({
      success: true,
      message: 'Advanced 3D model generated successfully',
      data: {
        modelId: modelId,
        source: 'hunyuan3d-2-advanced',
        quality: quality,
        format: format,
        parameters: { resolution, steps },
        vertexCount: modelData.modelData?.vertexCount || 0,
        faceCount: modelData.modelData?.faceCount || 0,
        processingTime: modelData.metadata?.processingTime || 0,
        generatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Advanced Hunyuan3D-2 generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate advanced 3D model',
      details: error.message
    });
  }
};

/**
 * Get 3D model by ID
 * @route GET /api/hunyuan3d/models/:modelId
 */
export const getHunyuanModel = async (req, res) => {
  try {
    const { modelId } = req.params;
    const model = await getModelFromDatabase(modelId);
    
    if (!model) {
      return res.status(404).json({
        success: false,
        error: 'Model not found'
      });
    }

    res.json({
      success: true,
      model: model
    });

  } catch (error) {
    console.error('Get Hunyuan3D-2 model error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve model',
      details: error.message
    });
  }
};

/**
 * Export model in specific format
 * @route GET /api/hunyuan3d/models/:modelId/export/:format
 */
export const exportHunyuanModel = async (req, res) => {
  try {
    const { modelId, format } = req.params;
    const model = await getModelFromDatabase(modelId);
    
    if (!model) {
      return res.status(404).json({
        success: false,
        error: 'Model not found'
      });
    }

    // Convert model to requested format
    const exportedData = convertModelToFormat(model.data, format);
    
    res.setHeader('Content-Type', getContentType(format));
    res.setHeader('Content-Disposition', `attachment; filename="model_${modelId}.${format}"`);
    res.send(exportedData);

  } catch (error) {
    console.error('Export Hunyuan3D-2 model error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export model',
      details: error.message
    });
  }
};

/**
 * Get Hunyuan3D-2 status
 * @route GET /api/hunyuan3d/status
 */
export const getHunyuanStatusController = async (req, res) => {
  try {
    const status = getHunyuanStatus();
    
    res.json({
      success: true,
      status: status
    });

  } catch (error) {
    console.error('Get Hunyuan3D-2 status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get status',
      details: error.message
    });
  }
};

/**
 * Batch generate 3D models
 * @route POST /api/hunyuan3d/batch-generate
 */
export const batchGenerate3DModels = async (req, res) => {
  try {
    const { models } = req.body;
    
    if (!Array.isArray(models) || models.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Models array is required'
      });
    }

    console.log(`🎯 Hunyuan3D-2 Batch: Generating ${models.length} 3D models`);

    const results = [];
    
    for (const modelRequest of models) {
      try {
        const { text, grade, subject, topic, quality = 'medium', format = 'obj' } = modelRequest;
        
        const educationalPrompt = `Educational 3D model for ${grade}th grade ${subject}: ${text}. 
        This should be a clear, realistic 3D representation suitable for students.`;

        const modelData = await generateAdvanced3DModel(educationalPrompt, {
          grade,
          subject,
          quality,
          format,
          educationalContext: true
        });
        
        const modelId = await saveModel({
          type: 'batch_3d',
          text: text,
          grade: grade,
          subject: subject,
          topic: topic,
          data: modelData,
          source: 'hunyuan3d-2-batch',
          quality: quality,
          format: format,
          generatedAt: new Date()
        });

        results.push({
          success: true,
          modelId: modelId,
          text: text,
          grade: grade,
          subject: subject
        });

      } catch (error) {
        console.error(`Batch generation error for model: ${modelRequest.text}`, error);
        results.push({
          success: false,
          text: modelRequest.text,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: `Batch generation completed. ${results.filter(r => r.success).length}/${results.length} successful`,
      results: results
    });

  } catch (error) {
    console.error('Batch Hunyuan3D-2 generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to batch generate 3D models',
      details: error.message
    });
  }
};

/**
 * Convert model to specific format
 */
const convertModelToFormat = (modelData, format) => {
  switch (format.toLowerCase()) {
    case 'obj':
      return convertToOBJ(modelData);
    case 'ply':
      return convertToPLY(modelData);
    case 'glb':
      return convertToGLB(modelData);
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
};

/**
 * Convert to OBJ format
 */
const convertToOBJ = (modelData) => {
  let obj = '# Generated by Hunyuan3D-2\n';
  
  if (modelData.vertices) {
    modelData.vertices.forEach(vertex => {
      obj += `v ${vertex.x} ${vertex.y} ${vertex.z}\n`;
    });
  }
  
  if (modelData.faces) {
    modelData.faces.forEach(face => {
      obj += `f ${face.join(' ')}\n`;
    });
  }
  
  return obj;
};

/**
 * Convert to PLY format
 */
const convertToPLY = (modelData) => {
  const vertexCount = modelData.vertices?.length || 0;
  const faceCount = modelData.faces?.length || 0;
  
  let ply = 'ply\n';
  ply += 'format ascii 1.0\n';
  ply += `element vertex ${vertexCount}\n`;
  ply += 'property float x\n';
  ply += 'property float y\n';
  ply += 'property float z\n';
  ply += `element face ${faceCount}\n`;
  ply += 'property list uchar int vertex_indices\n';
  ply += 'end_header\n';
  
  if (modelData.vertices) {
    modelData.vertices.forEach(vertex => {
      ply += `${vertex.x} ${vertex.y} ${vertex.z}\n`;
    });
  }
  
  if (modelData.faces) {
    modelData.faces.forEach(face => {
      ply += `${face.length} ${face.join(' ')}\n`;
    });
  }
  
  return ply;
};

/**
 * Convert to GLB format (simplified)
 */
const convertToGLB = (modelData) => {
  // Simplified GLB conversion - in real implementation, this would use a proper GLB library
  return JSON.stringify({
    format: 'glb',
    vertices: modelData.vertices || [],
    faces: modelData.faces || [],
    metadata: modelData.metadata || {}
  });
};

/**
 * Get content type for format
 */
const getContentType = (format) => {
  switch (format.toLowerCase()) {
    case 'obj':
      return 'text/plain';
    case 'ply':
      return 'text/plain';
    case 'glb':
      return 'model/gltf-binary';
    default:
      return 'application/octet-stream';
  }
};

/**
 * Analyze features for educational insights
 * @route POST /api/hunyuan3d/analyze-features
 */
export const analyzeFeatures = async (req, res) => {
  try {
    const { featureId, analysisType = 'educational', grade, subject } = req.body;
    
    if (!featureId) {
      return res.status(400).json({
        success: false,
        error: 'Feature ID is required for analysis'
      });
    }

    console.log(`🔬 Analyzing features (${analysisType}) for: ${featureId}`);

    // Get features from database
    const features = await getModelFromDatabase(featureId);
    
    if (!features || features.type !== 'model_features') {
      return res.status(404).json({
        success: false,
        error: 'Features not found'
      });
    }

    // Perform analysis
    const analysis = await analyzeModelFeatures(features.data, analysisType, { grade, subject });
    
    // Save analysis to database
    const analysisId = await saveModel({
      type: 'feature_analysis',
      featureId: featureId,
      analysisType: analysisType,
      data: analysis,
      grade: grade,
      subject: subject,
      generatedAt: new Date()
    });

    res.json({
      success: true,
      message: 'Feature analysis completed successfully',
      data: {
        analysisId: analysisId,
        featureId: featureId,
        analysisType: analysisType,
        insights: analysis.insights,
        generatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Feature analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze features',
      details: error.message
    });
  }
};

/**
 * Analyze model features
 * @param {object} features - Extracted features
 * @param {string} analysisType - Type of analysis
 * @param {object} options - Analysis options
 * @returns {object} Analysis results
 */
const analyzeModelFeatures = async (features, analysisType, options = {}) => {
  switch (analysisType) {
    case 'educational':
      return analyzeEducationalValue(features, options);
    case 'complexity':
      return analyzeComplexity(features, options);
    case 'accessibility':
      return analyzeAccessibility(features, options);
    case 'engagement':
      return analyzeEngagement(features, options);
    default:
      throw new Error(`Unsupported analysis type: ${analysisType}`);
  }
};

/**
 * Analyze educational value of features
 */
const analyzeEducationalValue = async (features, options) => {
  const { grade = 5, subject = 'general' } = options;
  
  // Extract relevant metrics for educational analysis
  const metrics = {};
  const insights = [];
  
  // Analyze geometry complexity
  if (features.vertices && features.faces) {
    metrics.vertexCount = features.vertices.length;
    metrics.faceCount = features.faces.length;
    metrics.vertexToFaceRatio = metrics.vertexCount / metrics.faceCount;
    
    // Educational insights based on complexity
    if (metrics.vertexCount < 100) {
      insights.push('The model is very simple, suitable for early elementary grades.');
    } else if (metrics.vertexCount < 500) {
      insights.push('The model has moderate complexity, suitable for upper elementary grades.');
    } else if (metrics.vertexCount < 2000) {
      insights.push('The model has good complexity, suitable for middle school grades.');
    } else {
      insights.push('The model is highly detailed, suitable for high school grades.');
    }
  }
  
  // Analyze semantic features if available
  if (features.semanticFeatures) {
    metrics.semanticRichness = Object.keys(features.semanticFeatures).length;
    
    if (metrics.semanticRichness > 5) {
      insights.push('The model has rich semantic features, providing multiple learning opportunities.');
    }
  }
  
  // Subject-specific analysis
  if (subject.toLowerCase() === 'science') {
    insights.push('This model can be used to demonstrate scientific concepts through visual representation.');
  } else if (subject.toLowerCase() === 'math') {
    insights.push('This model can help visualize mathematical concepts and geometric principles.');
  } else if (subject.toLowerCase() === 'history') {
    insights.push('This model can provide historical context through visual representation.');
  }
  
  // Grade-specific recommendations
  insights.push(`For ${grade}th grade ${subject}, focus on ${getGradeSpecificFocus(grade, subject)}.`);
  
  return {
    metrics,
    insights,
    educationalValue: calculateEducationalValue(metrics, grade, subject),
    recommendedActivities: generateEducationalActivities(features, grade, subject)
  };
};

/**
 * Analyze complexity of features
 */
const analyzeComplexity = async (features, options) => {
  // Implementation for complexity analysis
  // This would analyze the geometric and structural complexity of the model
  
  // For demonstration, we'll return a placeholder
  return {
    metrics: {
      geometricComplexity: calculateGeometricComplexity(features),
      textureComplexity: calculateTextureComplexity(features),
      structuralComplexity: calculateStructuralComplexity(features)
    },
    insights: [
      'The model has moderate geometric complexity.',
      'The texture detail is appropriate for the intended use.',
      'The structural elements are well-balanced.'
    ],
    complexityScore: 0.75
  };
};

/**
 * Analyze accessibility of features
 */
const analyzeAccessibility = async (features, options) => {
  // Implementation for accessibility analysis
  // This would analyze how accessible the model is for different learning needs
  
  // For demonstration, we'll return a placeholder
  return {
    metrics: {
      visualClarity: 0.8,
      cognitiveLoad: 0.6,
      interactivityPotential: 0.7
    },
    insights: [
      'The model has good visual clarity for most students.',
      'Consider simplifying some elements for students with cognitive processing challenges.',
      'The model offers good potential for interactive learning activities.'
    ],
    accessibilityScore: 0.7,
    accommodationSuggestions: [
      'Provide high-contrast viewing options',
      'Include text descriptions of key features',
      'Allow for simplified viewing mode'
    ]
  };
};

/**
 * Analyze engagement potential of features
 */
const analyzeEngagement = async (features, options) => {
  // Implementation for engagement analysis
  // This would analyze how engaging the model would be for students
  
  // For demonstration, we'll return a placeholder
  return {
    metrics: {
      visualAppeal: 0.85,
      interactivityPotential: 0.75,
      noveltyFactor: 0.8
    },
    insights: [
      'The model has high visual appeal that will capture student attention.',
      'Interactive elements can be added to increase engagement.',
      'The unique visual aspects provide a novelty factor that can spark curiosity.'
    ],
    engagementScore: 0.8,
    engagementStrategies: [
      'Incorporate the model into a discovery-based learning activity',
      'Create a challenge where students identify and label key components',
      'Use the model as a starting point for creative extensions'
    ]
  };
};

/**
 * Get grade-specific focus for educational content
 */
const getGradeSpecificFocus = (grade, subject) => {
  const gradeNum = parseInt(grade);
  
  if (gradeNum <= 3) {
    return 'basic identification and simple relationships';
  } else if (gradeNum <= 6) {
    return 'functional relationships and basic principles';
  } else if (gradeNum <= 9) {
    return 'system interactions and theoretical concepts';
  } else {
    return 'complex relationships and advanced applications';
  }
};

/**
 * Calculate educational value score
 */
const calculateEducationalValue = (metrics, grade, subject) => {
  // Simplified calculation for demonstration
  let score = 0.5; // Base score
  
  if (metrics.vertexCount) {
    // Adjust score based on complexity appropriateness for grade
    const gradeNum = parseInt(grade);
    const idealComplexity = gradeNum * 200; // Simple formula for ideal complexity by grade
    const complexityDiff = Math.abs(metrics.vertexCount - idealComplexity) / idealComplexity;
    score += (1 - Math.min(complexityDiff, 1)) * 0.3; // Up to 0.3 points for appropriate complexity
  }
  
  if (metrics.semanticRichness) {
    score += Math.min(metrics.semanticRichness / 10, 0.2); // Up to 0.2 points for semantic richness
  }
  
  return Math.min(score, 1.0); // Cap at 1.0
};

/**
 * Generate educational activities based on features
 */
const generateEducationalActivities = (features, grade, subject) => {
  const gradeNum = parseInt(grade);
  const activities = [];
  
  // Basic identification activity for all grades
  activities.push({
    title: 'Component Identification',
    description: 'Have students identify and label the key components of the 3D model.',
    gradeLevel: 'All grades'
  });
  
  // Grade-specific activities
  if (gradeNum <= 5) {
    activities.push({
      title: 'Shape Exploration',
      description: 'Students explore the basic shapes and patterns in the 3D model.',
      gradeLevel: 'K-5'
    });
  }
  
  if (gradeNum >= 4 && gradeNum <= 8) {
    activities.push({
      title: 'Functional Analysis',
      description: 'Students analyze how different parts of the model work together.',
      gradeLevel: '4-8'
    });
  }
  
  if (gradeNum >= 6) {
    activities.push({
      title: 'Design Challenge',
      description: 'Students propose modifications to the model to improve its function or design.',
      gradeLevel: '6+'
    });
  }
  
  if (gradeNum >= 9) {
    activities.push({
      title: 'Advanced Analysis',
      description: 'Students perform detailed analysis of the model structure and properties.',
      gradeLevel: '9+'
    });
  }
  
  // Subject-specific activities
  if (subject.toLowerCase() === 'science') {
    activities.push({
      title: 'Scientific Inquiry',
      description: 'Students develop hypotheses about the model and design experiments to test them.',
      gradeLevel: gradeNum >= 6 ? '6+' : 'All grades'
    });
  } else if (subject.toLowerCase() === 'math') {
    activities.push({
      title: 'Measurement and Calculation',
      description: 'Students measure dimensions and calculate properties of the 3D model.',
      gradeLevel: gradeNum >= 4 ? '4+' : 'All grades'
    });
  }
  
  return activities;
};

// Helper functions for complexity calculations
const calculateGeometricComplexity = (features) => {
  if (!features.vertices || !features.faces) return 0.5;
  return Math.min(features.vertices.length / 5000, 1.0);
};

const calculateTextureComplexity = (features) => {
  if (!features.textureData) return 0.5;
  return Math.min(Object.keys(features.textureData).length / 10, 1.0);
};

const calculateStructuralComplexity = (features) => {
  if (!features.faces) return 0.5;
  return Math.min(features.faces.length / 5000, 1.0);
};
