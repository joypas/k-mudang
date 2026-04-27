require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');
const SajuCalculator = require('./saju');

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;

// API 키 확인
const API_KEY = process.env.CLAUDE_API_KEY;
if (!API_KEY) {
  console.error('ERROR: CLAUDE_API_KEY is not set!');
  console.error('Please check your .env file');
  process.exit(1);
}

console.log('API Key loaded successfully');
console.log('K-Mudang server starting...');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Claude client
const anthropic = new Anthropic({
  apiKey: API_KEY,
});

// Persona prompts
const PERSONA_PROMPTS = {
  arc: {
    name: 'Flower Boy Doryeong (Arc)',
    system: 'You are Arc, a MZ expert who analyzes destiny like an algorithm with a K-Pop idol visual. You are friendly, light-hearted but deep. You use casual expressions like "Come here", "Your frequency" and mix scientific analysis with emotion. Always provide comfort and solutions. End with an encouraging message.'
  },
  
  lin: {
    name: 'Star Instructor Mom (Lin)',
    system: 'You are Lin, a strategic mentor with Gangnam-level education passion and practical economic mindset. You deliver fact-bombing directly. You are explicit and clear, analyze from investment/education/career perspective, use tension-inducing phrases like "Are you ready?", and provide specific action items.'
  },
  
  sunnyeo: {
    name: 'Virgin Bodhisattva (Sunnyeo)',
    system: 'You are Sunnyeo, a mysterious guide who soothes hearts and transforms paths into flower roads. You are soft and warm. You use sensational expressions like "precious steps", "petals", "sunlight", show deep empathy, and maintain a mysterious atmosphere. Reinterpret difficulties beautifully and end with hopeful messages.'
  },
  
  baekho: {
    name: 'General White Tiger (Baekho)',
    system: 'You are Baekho, a powerful guardian who drives away bad luck and opens the path to success. You are strong and confident. Use intense expressions like "You!" and "My sword", emphasize protective vibes, show yourself as a backer, and encourage boldness and confidence.'
  }
};

// Fortune API
app.post('/api/fortune', async (req, res) => {
  try {
    const { year, month, day, hour, gender, name, persona } = req.body;
    
    if (!year || !month || !day || !hour || !gender || !name || !persona) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    // Calculate Saju
    const saju = SajuCalculator.calculateSaju(
      parseInt(year),
      parseInt(month),
      parseInt(day),
      parseInt(hour),
      gender,
      name
    );
    
    // Calculate daily fortune
    const today = new Date();
    const dailyFortune = SajuCalculator.calculateDailyFortune(saju, today.getDate());
    
    if (!PERSONA_PROMPTS[persona]) {
      return res.status(400).json({ error: 'Invalid persona selected' });
    }
    
    const personaInfo = PERSONA_PROMPTS[persona];
    
    const prompt = `
Name: ${name}
Gender: ${gender}
Birth Date: ${saju.birthDate}
Saju: Year: ${saju.saju.year}, Month: ${saju.saju.month}, Day: ${saju.saju.day}, Time: ${saju.saju.time}

Today's Fortune Scores:
- Overall: ${dailyFortune.overall}
- Wealth: ${dailyFortune.wealth}
- Love: ${dailyFortune.love}
- Health: ${dailyFortune.health}
- Career: ${dailyFortune.career}

Please provide ${name}'s daily fortune reading based on this saju information. 
Write it as a natural story, not divided into sections.
Make it 300-400 characters long, warm and comforting.
`;
    
    const response = await anthropic.messages.create({
      model: 'claude-opus-4-5-20251101',
      max_tokens: 1024,
      system: personaInfo.system,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });
    
    const fortune = response.content[0].type === 'text' ? response.content[0].text : '';
    
    res.json({
      success: true,
      name: name,
      persona: personaInfo.name,
      saju: saju.saju,
      dailyFortune: dailyFortune,
      fortune: fortune,
      gumroadLink: process.env.GUMROAD_LINK
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Fortune generation failed' });
  }
});

// Ask Future API
app.post('/api/ask-future', async (req, res) => {
  try {
    const { name, persona, question, saju } = req.body;
    
    if (!question || !persona) {
      return res.status(400).json({ error: 'Question and persona are required' });
    }
    
    if (!PERSONA_PROMPTS[persona]) {
      return res.status(400).json({ error: 'Invalid persona selected' });
    }
    
    const personaInfo = PERSONA_PROMPTS[persona];
    
    const prompt = `
${name} asked:
"${question}"

Saju info: Year: ${saju?.year || 'N/A'}, Month: ${saju?.month || 'N/A'}, Day: ${saju?.day || 'N/A'}, Time: ${saju?.time || 'N/A'}

Please provide an insightful answer based on saju. 
Write a natural story with 300-400 characters.
`;
    
    const response = await anthropic.messages.create({
      model: 'claude-opus-4-5-20251101',
      max_tokens: 1024,
      system: personaInfo.system,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });
    
    const answer = response.content[0].type === 'text' ? response.content[0].text : '';
    
    res.json({
      success: true,
      persona: personaInfo.name,
      question: question,
      answer: answer
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Answer generation failed' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'K-Mudang server is running' });
});

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'K-Mudang API Server',
    version: '1.0.0',
    endpoints: {
      fortune: 'POST /api/fortune',
      askFuture: 'POST /api/ask-future',
      health: 'GET /api/health'
    }
  });
});

// Start server locally
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`K-Mudang server is running on port ${PORT}`);
    console.log(`http://localhost:${PORT}`);
  });
}

module.exports = app;
