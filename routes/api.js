import express from 'express';
import * as gradeController from '../controllers/gradeController.js';
import * as promptController from '../controllers/promptController.js';
import * as deepLearningController from '../controllers/deepLearningController.js';
import * as syllabusController from '../controllers/syllabusController.js';
import * as nlpController from '../controllers/nlpController.js';
import * as model3DController from '../controllers/model3DController.js';
import * as displayController from '../controllers/displayController.js';
import * as summarizeController from '../controllers/summarizeController.js';
import * as whatIfController from '../controllers/whatIfController.js';
import * as simulationController from '../controllers/simulationController.js';
import * as dashboardController from '../controllers/dashboardController.js';
import * as pointEController from '../controllers/pointEController.js';
import * as textbookController from '../controllers/textbookController.js';
import * as hunyuan3DController from '../controllers/hunyuan3DController.js';

const router = express.Router();

// Student and Grade Management
router.post('/select-grade', gradeController.selectGrade);
router.get('/student/:studentId/grade', gradeController.getStudentGrade);

// Prompt Management
router.get('/prompt', promptController.getPrompt);
router.post('/prompt/generate', promptController.generatePrompt);

// Deep Learning Pipeline
router.post('/deep-learning-batch', deepLearningController.processBatch);
router.get('/deep-learning/status/:batchId', deepLearningController.getBatchStatus);

// Syllabus Processing
router.post('/parse-syllabus', syllabusController.parseSyllabus);
router.get('/syllabus/:grade', syllabusController.getSyllabusByGrade);

// NLP Pipeline
router.post('/nlp-pipeline', nlpController.runNlpPipeline);
router.get('/nlp/concepts/:topic', nlpController.getConceptsByTopic);

// 3D Model Generation (Point-E Integration)
router.post('/generate-3d-link', model3DController.generate3DLink);
router.post('/point-e/generate', pointEController.generatePointCloud);
router.post('/point-e/text-to-3d', pointEController.textToPointCloud);
router.post('/point-e/pointcloud-to-mesh', pointEController.pointCloudToMesh);
router.get('/point-e/models/:modelId', pointEController.getModel);
router.get('/point-e/models/:modelId/export/ply', pointEController.exportModelToPLY);

// Hunyuan3D-2 Advanced 3D Model Generation
router.post('/hunyuan3d/generate', hunyuan3DController.generateRealistic3DModel);
router.post('/hunyuan3d/generate-advanced', hunyuan3DController.generateAdvanced3DModelWithParams);
router.get('/hunyuan3d/models/:modelId', hunyuan3DController.getHunyuanModel);
router.get('/hunyuan3d/models/:modelId/export/:format', hunyuan3DController.exportHunyuanModel);
router.get('/hunyuan3d/status', hunyuan3DController.getHunyuanStatusController);
router.post('/hunyuan3d/batch-generate', hunyuan3DController.batchGenerate3DModels);

// Display Options
router.get('/display-options', displayController.getDisplayOptions);
router.post('/display-options/update', displayController.updateDisplayOptions);

// Summarization (GPT-4 + Redis)
router.post('/summarize', summarizeController.summarize);
router.get('/summarize/:summaryId', summarizeController.getSummary);

// What-If Scenarios
router.post('/what-if-scenario', whatIfController.whatIfScenario);
router.post('/what-if/parameters', whatIfController.updateParameters);

// Physics Simulation
router.post('/update-simulation', simulationController.updateSimulation);
router.get('/simulation/:simulationId', simulationController.getSimulation);

// Dashboard
router.get('/dashboard', dashboardController.getDashboard);
router.get('/dashboard/:studentId', dashboardController.getStudentDashboard);

// Textbook Management
router.get('/textbooks', textbookController.getAllTextbooks);
router.get('/textbooks/:textbookId', textbookController.getTextbookById);
router.post('/textbooks/search', textbookController.searchTextbooksAdvanced);
router.post('/textbooks', textbookController.addTextbook);
router.post('/textbooks/batch', textbookController.addTextbooksBatch);
router.post('/textbooks/initialize', textbookController.initializeSampleTextbooks);
router.get('/textbooks/grade/:grade', textbookController.getTextbooksByGrade);
router.get('/textbooks/subject/:subject', textbookController.getTextbooksBySubject);
router.get('/textbooks/board/:board', textbookController.getTextbooksByBoard);

// Health and Status
router.get('/status', (req, res) => {
  res.json({
    status: 'OK',
    services: {
      pointE: 'Ready',
      hunyuan3D: 'Available',
      openai: 'Connected',
      redis: 'Connected',
      database: 'Connected',
      textbooks: 'Available'
    }
  });
});

export default router;
