import { saveStudentGrade, getStudentGrade as getStudentGradeFromDB } from '../services/dbService.js';

/**
 * Grade Controller
 * Handles student grade selection and retrieval
 */

/**
 * Select grade for student
 * @route POST /api/select-grade
 */
export const selectGrade = async (req, res) => {
  try {
    const { studentId, grade } = req.body;
    
    if (!studentId || !grade) {
      return res.status(400).json({
        success: false,
        error: 'Student ID and grade are required'
      });
    }
    
    if (grade < 1 || grade > 12) {
      return res.status(400).json({
        success: false,
        error: 'Grade must be between 1 and 12'
      });
    }
    
    console.log(`📚 Student ${studentId} selected grade ${grade}`);
    
    await saveStudentGrade(studentId, grade);
    
    res.json({
      success: true,
      message: 'Grade selected successfully',
      data: {
        studentId,
        grade,
        timestamp: new Date()
      }
    });
    
  } catch (error) {
    console.error('Grade selection error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to select grade',
      details: error.message
    });
  }
};

/**
 * Get student grade
 * @route GET /api/student/:studentId/grade
 */
export const getStudentGrade = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    if (!studentId) {
      return res.status(400).json({
        success: false,
        error: 'Student ID is required'
      });
    }
    
    const student = await getStudentGradeFromDB(studentId);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }
    
    res.json({
      success: true,
      data: student
    });
    
  } catch (error) {
    console.error('Get student grade error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get student grade',
      details: error.message
    });
  }
};
