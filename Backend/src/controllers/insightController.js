const { generateInsights } = require('../services/aiService');
const prisma = require('../config/database');

/**
 *  @method  GET
 *  @route   /api/insights/:conversationId
 *  @desc    Retrieve AI-generated insights for a specific conversation
 *  @access  Private
 */
const getInsights = async (req, res) => {
  try {
    const { conversationId } = req.params;
    
    // Check if insights exist
    let insight = await prisma.insight.findUnique({
      where: { conversationId }
    });
    
    // Generate if not exists
    if (!insight) {
      insight = await generateInsights(conversationId);
    }
    
    res.json(insight);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 *  @method  POST
 *  @route   /api/insights/refresh
 *  @desc    Regenerate and update AI insights for a specific conversation
 *  @access  Private
 */
const refreshInsights = async (req, res) => {
  try {
    const { conversationId } = req.body;
    
    const insight = await generateInsights(conversationId);
    
    res.json({ message: 'Insights refreshed', insight });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getInsights, refreshInsights };