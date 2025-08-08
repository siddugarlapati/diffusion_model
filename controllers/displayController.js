/**
 * Display Controller
 * Handles display options and preferences for educational content
 */

/**
 * Get display options
 * @route GET /api/display-options
 */
export const getDisplayOptions = async (req, res) => {
  try {
    const { studentId, grade, subject } = req.query;
    
    console.log(`🎨 Getting display options for student: ${studentId}`);
    
    // Default display options based on grade level
    const defaultOptions = {
      summarize: {
        enabled: true,
        maxLength: grade <= 5 ? 200 : grade <= 8 ? 300 : 500,
        includeExamples: grade <= 8,
        useSimpleLanguage: grade <= 5
      },
      explainWith3D: {
        enabled: true,
        modelQuality: grade <= 5 ? 'low' : grade <= 8 ? 'medium' : 'high',
        enableVoiceover: true,
        enableInteractivity: true,
        autoRotate: grade <= 5
      },
      whatIfScenario: {
        enabled: grade >= 6,
        complexity: grade <= 8 ? 'simple' : 'advanced',
        enablePhysics: grade >= 7,
        enableRealTimeUpdates: grade >= 8
      },
      accessibility: {
        highContrast: false,
        largeText: grade <= 3,
        screenReader: false,
        keyboardNavigation: true
      },
      preferences: {
        theme: 'default',
        language: 'en',
        autoSave: true
      }
    };
    
    res.json({
      success: true,
      data: {
        studentId,
        grade,
        subject,
        options: defaultOptions,
        generatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('Get display options error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get display options',
      details: error.message
    });
  }
};

/**
 * Update display options
 * @route POST /api/display-options/update
 */
export const updateDisplayOptions = async (req, res) => {
  try {
    const { studentId, options } = req.body;
    
    if (!studentId || !options) {
      return res.status(400).json({
        success: false,
        error: 'Student ID and options are required'
      });
    }
    
    console.log(`⚙️ Updating display options for student: ${studentId}`);
    
    // Validate options
    const validatedOptions = validateDisplayOptions(options);
    
    // In a real implementation, you would save these to the database
    // For now, we'll just return the validated options
    
    res.json({
      success: true,
      message: 'Display options updated successfully',
      data: {
        studentId,
        options: validatedOptions,
        updatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('Update display options error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update display options',
      details: error.message
    });
  }
};

/**
 * Validate display options
 * @param {object} options - Display options to validate
 * @returns {object} Validated options
 */
const validateDisplayOptions = (options) => {
  const validated = {};
  
  // Validate summarize options
  if (options.summarize) {
    validated.summarize = {
      enabled: Boolean(options.summarize.enabled),
      maxLength: Math.max(100, Math.min(1000, options.summarize.maxLength || 300)),
      includeExamples: Boolean(options.summarize.includeExamples),
      useSimpleLanguage: Boolean(options.summarize.useSimpleLanguage)
    };
  }
  
  // Validate 3D options
  if (options.explainWith3D) {
    validated.explainWith3D = {
      enabled: Boolean(options.explainWith3D.enabled),
      modelQuality: ['low', 'medium', 'high'].includes(options.explainWith3D.modelQuality) 
        ? options.explainWith3D.modelQuality 
        : 'medium',
      enableVoiceover: Boolean(options.explainWith3D.enableVoiceover),
      enableInteractivity: Boolean(options.explainWith3D.enableInteractivity),
      autoRotate: Boolean(options.explainWith3D.autoRotate)
    };
  }
  
  // Validate what-if scenario options
  if (options.whatIfScenario) {
    validated.whatIfScenario = {
      enabled: Boolean(options.whatIfScenario.enabled),
      complexity: ['simple', 'advanced'].includes(options.whatIfScenario.complexity)
        ? options.whatIfScenario.complexity
        : 'simple',
      enablePhysics: Boolean(options.whatIfScenario.enablePhysics),
      enableRealTimeUpdates: Boolean(options.whatIfScenario.enableRealTimeUpdates)
    };
  }
  
  // Validate accessibility options
  if (options.accessibility) {
    validated.accessibility = {
      highContrast: Boolean(options.accessibility.highContrast),
      largeText: Boolean(options.accessibility.largeText),
      screenReader: Boolean(options.accessibility.screenReader),
      keyboardNavigation: Boolean(options.accessibility.keyboardNavigation)
    };
  }
  
  // Validate preferences
  if (options.preferences) {
    validated.preferences = {
      theme: ['default', 'dark', 'light'].includes(options.preferences.theme)
        ? options.preferences.theme
        : 'default',
      language: options.preferences.language || 'en',
      autoSave: Boolean(options.preferences.autoSave)
    };
  }
  
  return validated;
};
