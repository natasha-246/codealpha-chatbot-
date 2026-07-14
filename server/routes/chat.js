import express from 'express';
import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Chat Completion API
router.post('/complete', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid messages format' 
      });
    }

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: messages,
      temperature: 0.7,
      max_tokens: 2000,
    });

    const responseMessage = completion.choices[0].message.content;

    res.json({
      success: true,
      message: responseMessage,
    });
  } catch (error) {
    console.error('Groq chat completion error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get response from AI',
    });
  }
});

// Image Generation (Not supported by Groq)
router.post('/generate-image', async (req, res) => {
  res.status(501).json({
    success: false,
    error: 'Image generation not available with Groq.',
  });
});

export default router;