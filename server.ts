import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoint for Gemini fasting assistant
  app.post('/api/gemini/fasting-advice', async (req, res) => {
    try {
      const { prompt, category } = req.body;
      
      let systemInstruction = `أنت مساعد إسلامي ذكي وخبير في فقه الصيام والصحة الغذائية الرمضانية ومواعيد الصيام المستحب والواجب. أجب بلغة عربية فصحى مبسطة، دقيقة، تشجيعية، ومرتبة.`;
      
      if (category === 'recipe') {
        systemInstruction += ` قدم وصفة صحية ومفيدة للسحور أو الإفطار غنية بالطاقة والترطيب ومناسبة للصيام مع فوائدها الصحية.`;
      } else if (category === 'fatwa') {
        systemInstruction += ` أجب بناءً على الأدعية والأحاديث النبوية الصحيحة والفقه الإسلامي المعتدل (الأحكام المتعلقة بالصيام الواجب والمستحب، المبيحات والمبطلات باختصار).`;
      } else if (category === 'motivation') {
        systemInstruction += ` قدم عبارات تحفيزية إيمانية جميلة تحث على صيام التطوع (كالإثنين والخميس والأيام البيض) وفضل الصائمين.`;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt || 'ما هي أفضل الأطعمة للسحور لتقليل العطش والجوع؟',
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low'
        },
        store: false,
      });

      res.json({ result: interaction.output_text || 'عذراً، لم أتمكن من جلب الإجابة حالياً.' });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: error.message || 'حدث خطأ في الاتصال بالمساعد الذكي.' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
