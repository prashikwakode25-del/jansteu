import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithResilience(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  try {
    return await ai.models.generateContent({
      model: PRIMARY_MODEL,
      ...params,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const isTransient =
      msg.includes('503') ||
      msg.includes('UNAVAILABLE') ||
      msg.includes('high demand') ||
      msg.includes('429');
    if (!isTransient) throw err;
    await new Promise((r) => setTimeout(r, 600));
    return await ai.models.generateContent({
      model: FALLBACK_MODEL,
      ...params,
    });
  }
}

function getLangName(lang: string): string {
  if (lang === 'hi') return 'Hindi (Devanagari script)';
  if (lang === 'mr') return 'Marathi (Devanagari script)';
  return 'English';
}

const PUNE_WARDS = [
  { name: 'Shivajinagar', lat: 18.5308, lng: 73.8475 },
  { name: 'Kothrud', lat: 18.5074, lng: 73.8077 },
  { name: 'Hinjewadi', lat: 18.5913, lng: 73.7389 },
  { name: 'Hadapsar', lat: 18.5089, lng: 73.9259 },
  { name: 'Viman Nagar', lat: 18.5679, lng: 73.9143 },
];

function nearestPuneWard(lat: number, lng: number, formattedAddress = ''): string {
  const lower = formattedAddress.toLowerCase();
  for (const w of PUNE_WARDS) {
    if (lower.includes(w.name.toLowerCase())) return w.name;
  }
  let best = PUNE_WARDS[0].name;
  let bestDist = Infinity;
  for (const w of PUNE_WARDS) {
    const d = Math.hypot(lat - w.lat, lng - w.lng);
    if (d < bestDist) {
      bestDist = d;
      best = w.name;
    }
  }
  return best;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'jansetu-api' });
  });

  // 1. Gemini Image Analysis for Civic Issue
  app.post('/api/gemini/analyze-issue', async (req, res) => {
    try {
      const { imageBase64, mimeType, language = 'en' } = req.body ?? {};
      if (!imageBase64 || typeof imageBase64 !== 'string') {
        return res.status(400).json({ error: 'imageBase64 is required.' });
      }
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
      }

      const cleanBase64 = imageBase64.includes(',')
        ? imageBase64.split(',')[1]
        : imageBase64;
      const safeMime =
        typeof mimeType === 'string' && mimeType.startsWith('image/')
          ? mimeType
          : 'image/jpeg';

      const response = await generateWithResilience(ai, {
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMime,
                data: cleanBase64,
              },
            },
            {
              text: `Analyze this civic infrastructure or public cleanliness photo from Pune, India. Classify it strictly into one of the allowed issue_type values ("Pothole", "Garbage", "Broken Streetlight", "Water Leak", "Drainage", "Illegal Dumping"), severity ("low", "medium", "high"), responsible_department ("Roads", "Sanitation", "Electricity", "Water Supply", "Drainage"), and write a concise 1-2 sentence short_description in ${getLangName(language)}.`,
            },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              issue_type: {
                type: Type.STRING,
                enum: [
                  'Pothole',
                  'Garbage',
                  'Broken Streetlight',
                  'Water Leak',
                  'Drainage',
                  'Illegal Dumping',
                ],
              },
              severity: {
                type: Type.STRING,
                enum: ['low', 'medium', 'high'],
              },
              short_description: {
                type: Type.STRING,
                description: 'Concise 1-2 sentence factual description of the visible civic issue.',
              },
              responsible_department: {
                type: Type.STRING,
                enum: ['Roads', 'Sanitation', 'Electricity', 'Water Supply', 'Drainage'],
              },
            },
            required: [
              'issue_type',
              'severity',
              'short_description',
              'responsible_department',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to analyze image.';
      console.error('Gemini analyze-issue error:', message);
      return res.status(500).json({ error: message });
    }
  });

  // 2. Gemini Formal Complaint Letter Generator + Voice Input Merger
  app.post('/api/gemini/draft-letter', async (req, res) => {
    try {
      const {
        issueType,
        severity,
        shortDescription,
        department,
        address,
        ward,
        userName,
        language = 'en',
        voiceTranscript,
        currentLetter,
      } = req.body ?? {};

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
      }

      const today = new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      const prompt = voiceTranscript
        ? `Update and polish the existing civic complaint letter below in ${getLangName(language)}, seamlessly merging the citizen's spoken note into the letter body while keeping formal municipal tone, date (${today}), location (${address}, Ward: ${ward}), department (${department}, Pune Municipal Corporation), and signature (${userName || 'Concerned Citizen'}).\n\nExisting Letter:\n${currentLetter || ''}\n\nCitizen Voice Note:\n${voiceTranscript}\n\nReturn ONLY the final letter text without markdown fences.`
        : `Write a clear, respectful, formal municipal complaint letter in ${getLangName(language)} addressed to the Head of the ${department} Department, Pune Municipal Corporation (${ward} Ward Office).\n\nDetails to include:\n- Date: ${today}\n- Issue Type: ${issueType} (Severity: ${severity})\n- Location: ${address}\n- Description: ${shortDescription}\n- Citizen Name: ${userName || 'Concerned Citizen'}\n\nKeep it concise (120-180 words), polite, actionable, and ready to submit. Return ONLY the letter text.`;

      const response = await generateWithResilience(ai, {
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      return res.json({ letter: (response.text ?? '').trim() });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to draft complaint letter.';
      console.error('Gemini draft-letter error:', message);
      return res.status(500).json({ error: message });
    }
  });

  // 3. Gemini 7-Day Escalation Reminder Generator
  app.post('/api/gemini/escalate-letter', async (req, res) => {
    try {
      const {
        reportId,
        issueType,
        address,
        ward,
        department,
        daysPending,
        userName,
        language = 'en',
      } = req.body ?? {};

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
      }

      const prompt = `Draft a firm, formal escalation reminder letter in ${getLangName(language)} addressed to the Municipal Commissioner & Additional Commissioner, Pune Municipal Corporation (PMC).\n\nContext:\n- Original Report ID: ${reportId}\n- Issue: ${issueType}\n- Department: ${department}\n- Ward & Location: ${ward}, ${address}\n- Days Unresolved in 'Reported' state: ${daysPending} days\n- Submitted by: ${userName || 'Citizen'}\n\nRequest immediate supervisory intervention and inspection within 48 hours. Return ONLY the escalation letter text.`;

      const response = await generateWithResilience(ai, {
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      return res.json({ letter: (response.text ?? '').trim() });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to draft escalation letter.';
      console.error('Gemini escalate-letter error:', message);
      return res.status(500).json({ error: message });
    }
  });

  // 4. Server-side Reverse Geocoding Proxy (prevents CORS issues per GMP CF1)
  app.get('/api/maps/reverse-geocode', async (req, res) => {
    try {
      const lat = Number(req.query.lat);
      const lng = Number(req.query.lng);
      if (Number.isNaN(lat) || Number.isNaN(lng)) {
        return res.status(400).json({ error: 'Valid lat and lng query params required.' });
      }

      const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
      if (!mapsKey) {
        const ward = nearestPuneWard(lat, lng);
        return res.json({
          address: `${ward}, Pune, Maharashtra (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          ward,
          quotaExceeded: false,
        });
      }

      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${encodeURIComponent(
        `${lat},${lng}`
      )}&key=${encodeURIComponent(mapsKey)}`;
      const geoRes = await fetch(url);
      const geoData = (await geoRes.json()) as {
        status?: string;
        error_message?: string;
        results?: Array<{ formatted_address?: string }>;
      };

      if (
        geoRes.status === 429 ||
        geoData.status === 'OVER_QUERY_LIMIT' ||
        geoData.status === 'RESOURCE_EXHAUSTED'
      ) {
        const ward = nearestPuneWard(lat, lng);
        return res.status(429).json({
          error: geoData.error_message || 'Google Maps Geocoding quota reached.',
          quotaExceeded: true,
          address: `${ward}, Pune, Maharashtra`,
          ward,
        });
      }

      const formattedAddress =
        geoData.results?.[0]?.formatted_address ||
        `${nearestPuneWard(lat, lng)}, Pune, Maharashtra`;
      const ward = nearestPuneWard(lat, lng, formattedAddress);

      return res.json({
        address: formattedAddress,
        ward,
        quotaExceeded: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Reverse geocoding failed.';
      console.error('Reverse geocode error:', message);
      return res.status(500).json({ error: message });
    }
  });

  // Mount Vite dev middleware or serve static dist
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JanSetu server running on http://localhost:${PORT}`);
  });
}

createApp();
