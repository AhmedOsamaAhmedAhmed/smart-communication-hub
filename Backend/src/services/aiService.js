const prisma = require('../config/database');

// Mock AI implementation
const generateMockInsight = (messages) => {
  const text = messages.map(m => m.text).join(' ');
  
  // Simple sentiment analysis
  const positiveWords = ['good', 'great', 'excellent', 'happy', 'love', 'thanks'];
  const negativeWords = ['bad', 'terrible', 'hate', 'angry', 'sad', 'problem'];
  
  let positiveCount = 0;
  let negativeCount = 0;
  
  positiveWords.forEach(word => {
    if (text.toLowerCase().includes(word)) positiveCount++;
  });
  
  negativeWords.forEach(word => {
    if (text.toLowerCase().includes(word)) negativeCount++;
  });
  
  let sentiment = 'neutral';
  if (positiveCount > negativeCount) sentiment = 'positive';
  if (negativeCount > positiveCount) sentiment = 'negative';
  
  const summary = `Conversation with ${messages.length} messages. Key topics discussed.`;
  
  return { summary, sentiment };
};

// Optional: Real OpenAI integration
const generateOpenAIInsight = async (messages) => {
  // Requires: npm install openai
  // const OpenAI = require('openai');
  // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  
  // const conversation = messages.map(m => 
  //   `${m.sender.name}: ${m.text}`
  // ).join('\n');
  
  // const response = await openai.chat.completions.create({
  //   model: "gpt-3.5-turbo",
  //   messages: [{
  //     role: "user",
  //     content: `Summarize this conversation and determine sentiment (positive/negative/neutral):\n\n${conversation}`
  //   }],
  //   max_tokens: 150
  // });
  
  // return { summary: response.choices[0].message.content, sentiment: 'neutral' };
  
  throw new Error('OpenAI integration not configured');
};

const generateInsights = async (conversationId, useOpenAI = false) => {
  try {
    // Fetch messages
    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: { sender: true },
      orderBy: { timestamp: 'asc' }
    });
    
    if (messages.length === 0) {
      throw new Error('No messages found for this conversation');
    }
    
    // Generate insights
    const { summary, sentiment } = useOpenAI 
      ? await generateOpenAIInsight(messages)
      : generateMockInsight(messages);
    
    // Save insights
    const insight = await prisma.insight.upsert({
      where: { conversationId },
      update: { summary, sentiment },
      create: { conversationId, summary, sentiment }
    });
    
    return insight;
  } catch (error) {
    throw error;
  }
};

module.exports = { generateInsights };