# 🚀 Smart Communication Hub

A modern real-time chat application with AI-powered insights, built with Next.js, Node.js, Socket.io, and PostgreSQL.


## 📌 Overview

Smart Communication Hub is a full-stack real-time messaging platform that combines instant communication with AI-powered conversation analysis. The application provides sentiment analysis, conversation summaries, and key topic extraction to enhance user communication experience.

## ✨ Features

- 🔐 **Secure Authentication** - JWT-based auth with encrypted passwords
- 💬 **Real-time Messaging** - Instant messaging using Socket.io
- 🤖 **AI-Powered Insights** - Sentiment analysis and conversation summaries
- 📱 **Responsive Design** - Mobile-first approach with Tailwind CSS
- 🎨 **Modern UI** - Clean interface inspired by Slack/Linear/Notion
- 🔄 **Live Updates** - Real-time message delivery and status updates
- 📊 **Conversation Analytics** - Track sentiment and key topics
- 🌐 **RESTful API** - Well-structured backend API

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js + Express.js
- **Database:** PostgreSQL with Prisma ORM
- **Real-time:** Socket.io
- **Authentication:** JWT + bcrypt
- **Validation:** Express middleware

### Frontend  
- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** Radix UI + shadcn/ui
- **State Management:** Zustand
- **HTTP Client:** Axios
- **Real-time:** Socket.io-client

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **PostgreSQL** (v14 or higher)
- **npm** or **yarn**
- **Git**

## 🚀 Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/smart-communication.git
cd Smart Communication

# Navigate to backend directory
cd Backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# Required variables:
# PORT=5000
# DATABASE_URL="postgresql://username:password@localhost:5432/smart_chat"
# JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
# NODE_ENV=development

# Setup database with Prisma
npx prisma generate
npx prisma db push

# (Optional) Seed database with sample data
npx prisma db seed

# Start backend server
npm run dev


# Open new terminal
cd frontend

# Install dependencies
npm install

# Create .env.local file
cp .env.example .env.local

# Edit .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000
# NEXT_PUBLIC_SOCKET_URL=http://localhost:5000

# Start frontend development server
npm run dev

🔌 API Endpoints
Authentication
POST /api/auth/register - Register new user
POST /api/auth/login - User login
POST /api/auth/logout - User logout
GET /api/auth/me - Get current user
Users
GET /api/users - Get all users (protected)
GET /api/users/:id - Get user by ID (protected)
Messages
GET /api/messages/conversations - Get user conversations
GET /api/messages/:userId - Get messages with specific user
POST /api/messages/send - Send a message
Insights
GET /api/insights/:conversationId - Get conversation insights
POST /api/insights/refresh - Generate/refresh insights
🤖 AI Integration
Where AI is Used
1. Conversation Insights Generation (Backend/src/controllers/insightController.js)
The AI analyzes conversations to provide:

Sentiment Analysis - Determines if conversation tone is positive, negative, or neutral
Conversation Summary - Creates concise summaries of long conversations
Key Topics Extraction - Identifies main discussion topics

. Real-time Sentiment Indicators
The frontend displays AI-generated sentiment as color-coded badges:

🟢 Green - Positive conversations
🔴 Red - Negative/tense conversations
⚫ Gray - Neutral conversations
3. Smart Message Suggestions (Planned Feature)
AI can suggest responses based on:

Conversation context
User communication patterns
Sentiment improvement strategies
Why AI is Used
Enhanced Communication Understanding

Helps users quickly grasp conversation tone
Identifies potential miscommunications
Provides objective conversation analysis
Time-Saving Summaries

Quickly review long conversation threads
Extract action items and decisions
Track conversation progress over time
Improved User Experience

Visual sentiment indicators for quick assessment
Data-driven insights for better communication
Proactive conflict detection and resolution
Business Intelligence

Track team communication health
Identify trending topics
Measure conversation effectiveness
AI Implementation Details
JavaScript

// Mock AI implementation (can be replaced with OpenAI/Claude API)
const analyzeSentiment = (messages) => {
  // Sentiment analysis algorithm
  const positiveWords = ['great', 'excellent', 'happy', 'thanks'];
  const negativeWords = ['problem', 'issue', 'difficult', 'sorry'];
  
  // Calculate sentiment score
  let score = 0;
  messages.forEach(msg => {
    positiveWords.forEach(word => {
      if (msg.content.toLowerCase().includes(word)) score++;
    });
    negativeWords.forEach(word => {
      if (msg.content.toLowerCase().includes(word)) score--;
    });
  });
  
  return score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral';
};
Future AI Enhancements
🔮 Predictive Text - AI-powered message completion
🌐 Multi-language Support - Real-time translation
📈 Advanced Analytics - Communication pattern analysis
🤝 Meeting Summaries - Automatic action item extraction
🎯 Smart Notifications - AI-prioritized message aler