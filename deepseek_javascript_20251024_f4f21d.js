const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ 
    status: '🚀 Wizebot AI Server работает!',
    endpoint: 'Используйте /chat?message=ваш_вопрос',
    provider: 'Deepseek API'
  });
});

app.get('/chat', async (req, res) => {
  try {
    const userMessage = req.query.message;
    
    if (!userMessage) {
      return res.json({ 
        response: "Привет! Задайте вопрос AI помощнику! 🤖" 
      });
    }

    console.log('📨 Вопрос:', userMessage);
    const aiResponse = await getDeepseekResponse(userMessage);
    const shortResponse = aiResponse.slice(0, 200);
    
    console.log('🤖 Ответ:', shortResponse);
    res.json({ response: shortResponse });
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    res.json({ 
      response: "AI временно недоступен! Попробуйте позже. 🔧" 
    });
  }
});

async function getDeepseekResponse(message) {
  const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
  
  const response = await axios.post(
    'https://api.deepseek.com/chat/completions',
    {
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "Ты ассистент в Twitch чате. Отвечай очень кратко (1 предложение), весело и по делу. Максимум 15-20 слов."
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 50,
      temperature: 0.8
    },
    {
      headers: {
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 8000
    }
  );
  
  return response.data.choices[0].message.content;
}

app.listen(PORT, () => {
  console.log(`✅ Сервер запущен на порту ${PORT}`);
});