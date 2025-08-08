import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { generatePointCloudFromText } from '../services/pointEService.js';
import { saveModel, getModelFromDatabase } from '../services/dbService.js';

/**
 * Generate 3D point cloud from text description using Point-E
 * Based on: https://github.com/openai/point-e
 */
export const textToPointCloud = async (req, res) => {
  try {
    const { text, grade, subject, topic } = req.body;
    
    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'Text description is required'
      });
    }

    console.log(`🎯 Generating 3D model for: "${text}" (Grade: ${grade}, Subject: ${subject})`);

    // Generate educational context prompt
    const educationalPrompt = `Educational 3D model for ${grade}th grade ${subject}: ${text}. 
    This should be a clear, educational 3D representation suitable for students.`;

    // Generate point cloud using Point-E
    const pointCloudData = await generatePointCloudFromText(educationalPrompt);
    
    // Save to database
    const modelId = await saveModel({
      type: 'point_cloud',
      text: text,
      grade: grade,
      subject: subject,
      topic: topic,
      data: pointCloudData,
      generatedAt: new Date()
    });

    res.json({
      success: true,
      modelId: modelId,
      message: '3D point cloud generated successfully',
      data: {
        pointCount: pointCloudData.points?.length || 0,
        boundingBox: pointCloudData.boundingBox,
        format: 'point_cloud'
      }
    });

  } catch (error) {
    console.error('Point-E generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate 3D model',
      details: error.message
    });
  }
};

/**
 * Convert point cloud to mesh for better visualization
 */
export const pointCloudToMesh = async (req, res) => {
  try {
    const { modelId, meshQuality = 'medium' } = req.body;
    
    if (!modelId) {
      return res.status(400).json({
        success: false,
        error: 'Model ID is required'
      });
    }

    // Get point cloud from database
    const pointCloudModel = await getModelFromDatabase(modelId);
    
    if (!pointCloudModel || pointCloudModel.type !== 'point_cloud') {
      return res.status(404).json({
        success: false,
        error: 'Point cloud model not found'
      });
    }

    console.log(`🔄 Converting point cloud to mesh (Quality: ${meshQuality})`);

    // Convert to mesh using Point-E
    const meshData = await convertPointCloudToMesh(pointCloudModel.data, meshQuality);
    
    // Save mesh to database
    const meshModelId = await saveModel({
      type: 'mesh',
      originalModelId: modelId,
      quality: meshQuality,
      data: meshData,
      generatedAt: new Date()
    });

    res.json({
      success: true,
      modelId: meshModelId,
      originalModelId: modelId,
      message: 'Mesh generated successfully',
      data: {
        vertexCount: meshData.vertices?.length || 0,
        faceCount: meshData.faces?.length || 0,
        format: 'mesh',
        quality: meshQuality
      }
    });

  } catch (error) {
    console.error('Mesh conversion error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to convert to mesh',
      details: error.message
    });
  }
};

/**
 * Generate point cloud (legacy endpoint)
 */
export const generatePointCloud = async (req, res) => {
  try {
    const { prompt, parameters = {} } = req.body;
    
    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Prompt is required'
      });
    }

    console.log(`🎯 Generating point cloud for: "${prompt}"`);

    const pointCloudData = await generatePointCloudFromText(prompt, parameters);
    
    const modelId = await saveModel({
      type: 'point_cloud',
      prompt: prompt,
      parameters: parameters,
      data: pointCloudData,
      generatedAt: new Date()
    });

    res.json({
      success: true,
      modelId: modelId,
      message: 'Point cloud generated successfully',
      data: {
        pointCount: pointCloudData.points?.length || 0,
        boundingBox: pointCloudData.boundingBox
      }
    });

  } catch (error) {
    console.error('Point cloud generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate point cloud',
      details: error.message
    });
  }
};

/**
 * Get 3D model by ID
 */
export const getModel = async (req, res) => {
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
      model: {
        id: model.id,
        type: model.type,
        text: model.text,
        grade: model.grade,
        subject: model.subject,
        topic: model.topic,
        generatedAt: model.generatedAt,
        data: model.data
      }
    });

  } catch (error) {
    console.error('Get model error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve model',
      details: error.message
    });
  }
};

/**
 * Export 3D model to PLY format for visualization
 */
export const exportModelToPLY = async (req, res) => {
  try {
    const { modelId } = req.params;
    
    const model = await getModelFromDatabase(modelId);
    
    if (!model) {
      return res.status(404).json({
        success: false,
        error: 'Model not found'
      });
    }

    console.log(`📤 Exporting model ${modelId} to PLY format`);

    // Convert point cloud to PLY format
    const plyContent = convertToPLYFormat(model.data);
    
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="model_${modelId}.ply"`);
    res.send(plyContent);

  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export model',
      details: error.message
    });
  }
};

/**
 * Convert point cloud data to PLY format
 */
const convertToPLYFormat = (pointCloudData) => {
  const { points, boundingBox } = pointCloudData;
  
  let ply = 'ply\n';
  ply += 'format ascii 1.0\n';
  ply += `element vertex ${points.length}\n`;
  ply += 'property float x\n';
  ply += 'property float y\n';
  ply += 'property float z\n';
  ply += 'end_header\n';
  
  points.forEach(point => {
    ply += `${point.x} ${point.y} ${point.z}\n`;
  });
  
  return ply;
};
