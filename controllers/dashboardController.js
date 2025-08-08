import { getDashboardData } from '../services/dbService.js';

/**
 * Dashboard Controller
 * Handles student dashboard data aggregation
 */

/**
 * Get dashboard data
 * @route GET /api/dashboard
 */
export const getDashboard = async (req, res) => {
  try {
    const { studentId } = req.query;
    
    if (!studentId) {
      return res.status(400).json({
        success: false,
        error: 'Student ID is required'
      });
    }
    
    console.log(`📊 Getting dashboard data for student: ${studentId}`);
    
    const dashboardData = await getDashboardData(studentId);
    
    res.json({
      success: true,
      data: dashboardData
    });
    
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get dashboard data',
      details: error.message
    });
  }
};

/**
 * Get student-specific dashboard
 * @route GET /api/dashboard/:studentId
 */
export const getStudentDashboard = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    if (!studentId) {
      return res.status(400).json({
        success: false,
        error: 'Student ID is required'
      });
    }
    
    console.log(`📊 Getting dashboard for student: ${studentId}`);
    
    const dashboardData = await getDashboardData(studentId);
    
    res.json({
      success: true,
      data: dashboardData
    });
    
  } catch (error) {
    console.error('Student dashboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get student dashboard',
      details: error.message
    });
  }
};
