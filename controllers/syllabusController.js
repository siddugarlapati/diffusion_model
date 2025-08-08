import { saveSyllabus, getSyllabusByGrade as getSyllabusByGradeFromDB } from '../services/dbService.js';

/**
 * Syllabus Controller
 * Handles syllabus parsing and management
 */

/**
 * Parse syllabus content
 * @route POST /api/parse-syllabus
 */
export const parseSyllabus = async (req, res) => {
  try {
    const { content, grade, subject, topic } = req.body;
    
    if (!content || !grade || !subject) {
      return res.status(400).json({
        success: false,
        error: 'Content, grade, and subject are required'
      });
    }
    
    console.log(`📚 Parsing syllabus for ${grade}th grade ${subject}: ${topic}`);
    
    // Parse syllabus content
    const parsedData = parseSyllabusContent(content, grade, subject, topic);
    
    // Save to database
    const syllabusId = await saveSyllabus({
      grade: parseInt(grade),
      subject,
      topic,
      content,
      parsedData
    });
    
    res.json({
      success: true,
      message: 'Syllabus parsed successfully',
      data: {
        syllabusId,
        grade: parseInt(grade),
        subject,
        topic,
        parsedData,
        generatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('Syllabus parsing error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to parse syllabus',
      details: error.message
    });
  }
};

/**
 * Get syllabus by grade
 * @route GET /api/syllabus/:grade
 */
export const getSyllabusByGrade = async (req, res) => {
  try {
    const { grade } = req.params;
    
    if (!grade) {
      return res.status(400).json({
        success: false,
        error: 'Grade is required'
      });
    }
    
    console.log(`📚 Getting syllabus for grade: ${grade}`);
    
    const syllabus = await getSyllabusByGradeFromDB(parseInt(grade));
    
    res.json({
      success: true,
      data: {
        grade: parseInt(grade),
        syllabus: syllabus,
        totalSubjects: syllabus.length,
        generatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('Get syllabus error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get syllabus',
      details: error.message
    });
  }
};

/**
 * Parse syllabus content
 * @param {string} content - Syllabus content
 * @param {number} grade - Grade level
 * @param {string} subject - Subject
 * @param {string} topic - Topic
 * @returns {object} Parsed syllabus data
 */
const parseSyllabusContent = (content, grade, subject, topic) => {
  // Simple parsing logic - in a real implementation, this would be more sophisticated
  const lines = content.split('\n').filter(line => line.trim());
  
  const sections = [];
  let currentSection = null;
  
  for (const line of lines) {
    if (line.match(/^[A-Z][A-Z\s]+$/)) {
      // This looks like a section header
      if (currentSection) {
        sections.push(currentSection);
      }
      currentSection = {
        title: line.trim(),
        content: [],
        objectives: [],
        keywords: []
      };
    } else if (currentSection) {
      currentSection.content.push(line.trim());
      
      // Extract potential objectives (lines starting with numbers or bullets)
      if (line.match(/^[\d\-•]\s/)) {
        currentSection.objectives.push(line.trim());
      }
      
      // Extract keywords (words in ALL CAPS or with special formatting)
      const keywords = line.match(/[A-Z]{2,}/g) || [];
      currentSection.keywords.push(...keywords);
    }
  }
  
  if (currentSection) {
    sections.push(currentSection);
  }
  
  return {
    sections,
    totalSections: sections.length,
    totalObjectives: sections.reduce((sum, section) => sum + section.objectives.length, 0),
    totalKeywords: sections.reduce((sum, section) => sum + section.keywords.length, 0),
    grade,
    subject,
    topic,
    parsedAt: new Date()
  };
};
