import { getSimulation as getSimulationFromDB, saveSimulation } from '../services/dbService.js';

/**
 * Simulation Controller
 * Handles physics-based simulations and real-time updates
 */

/**
 * Update simulation parameters
 * @route POST /api/update-simulation
 */
export const updateSimulation = async (req, res) => {
  try {
    const { simulationId, parameters, physicsUpdate } = req.body;
    
    if (!simulationId) {
      return res.status(400).json({
        success: false,
        error: 'Simulation ID is required'
      });
    }
    
    console.log(`⚡ Updating simulation: ${simulationId}`);
    
    // Get current simulation
    const currentSimulation = await getSimulationFromDB(simulationId);
    
    if (!currentSimulation) {
      return res.status(404).json({
        success: false,
        error: 'Simulation not found'
      });
    }
    
    // Update simulation with new parameters
    const updatedParameters = {
      ...currentSimulation.parameters,
      ...parameters,
      updatedAt: new Date()
    };
    
    // Calculate new physics results based on parameters
    const physicsResults = calculatePhysicsResults(updatedParameters, physicsUpdate);
    
    // Save updated simulation
    const updatedSimulationId = await saveSimulation({
      modelId: currentSimulation.model_id,
      parameters: updatedParameters,
      results: {
        ...currentSimulation.results,
        physicsResults,
        lastUpdate: new Date()
      },
      physicsEngine: 'cannon-es'
    });
    
    res.json({
      success: true,
      message: 'Simulation updated successfully',
      data: {
        simulationId: updatedSimulationId,
        parameters: updatedParameters,
        physicsResults,
        updatedAt: new Date()
      }
    });
    
  } catch (error) {
    console.error('Simulation update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update simulation',
      details: error.message
    });
  }
};

/**
 * Get simulation by ID
 * @route GET /api/simulation/:simulationId
 */
export const getSimulation = async (req, res) => {
  try {
    const { simulationId } = req.params;
    
    if (!simulationId) {
      return res.status(400).json({
        success: false,
        error: 'Simulation ID is required'
      });
    }
    
    console.log(`📊 Getting simulation: ${simulationId}`);
    
    const simulation = await getSimulationFromDB(simulationId);
    
    if (!simulation) {
      return res.status(404).json({
        success: false,
        error: 'Simulation not found'
      });
    }
    
    res.json({
      success: true,
      data: simulation
    });
    
  } catch (error) {
    console.error('Get simulation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get simulation',
      details: error.message
    });
  }
};

/**
 * Calculate physics results based on parameters
 * @param {object} parameters - Simulation parameters
 * @param {object} physicsUpdate - Physics update data
 * @returns {object} Physics calculation results
 */
const calculatePhysicsResults = (parameters, physicsUpdate) => {
  // This is a simplified physics calculation
  // In a real implementation, this would use Cannon.js or similar physics engine
  
  const { gravity = 9.81, mass = 1, velocity = 0, height = 10 } = parameters;
  
  // Simple physics calculations
  const kineticEnergy = 0.5 * mass * Math.pow(velocity, 2);
  const potentialEnergy = mass * gravity * height;
  const totalEnergy = kineticEnergy + potentialEnergy;
  
  // Calculate time to fall (simplified)
  const timeToFall = Math.sqrt((2 * height) / gravity);
  
  // Calculate impact velocity
  const impactVelocity = Math.sqrt(2 * gravity * height);
  
  return {
    kineticEnergy: kineticEnergy.toFixed(2),
    potentialEnergy: potentialEnergy.toFixed(2),
    totalEnergy: totalEnergy.toFixed(2),
    timeToFall: timeToFall.toFixed(2),
    impactVelocity: impactVelocity.toFixed(2),
    gravity,
    mass,
    height,
    velocity,
    calculatedAt: new Date()
  };
};
