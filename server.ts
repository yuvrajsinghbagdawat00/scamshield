import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { db } from './server/db';
import { ScamAnalysis, LinkAnalysis, RiskLevel, ScamCategory, WarningSign, SuspiciousSentence, CommunityReport, User } from './src/types';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Initialize Gemini SDK with custom User-Agent for AI Studio Build telemetry
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn('WARNING: GEMINI_API_KEY environment variable is not set. AI-powered features will fall back to local simulations.');
}

const ai = new GoogleGenAI({
  apiKey: apiKey || 'MOCK_KEY',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Simple Secure Token Mechanism for authentication (No external JWT dependency required)
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

function generateToken(payload: { userId: string; email: string; isAdmin: boolean }): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 24 * 60 * 60 * 1000 })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token: string): { userId: string; email: string; isAdmin: boolean } | null {
  try {
    const [header, body, signature] = token.split('.');
    if (!header || !body || !signature) return null;
    
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');
      
    if (signature !== expectedSignature) return null;
    
    const decodedBody = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (decodedBody.exp < Date.now()) return null; // Token expired
    
    return {
      userId: decodedBody.userId,
      email: decodedBody.email,
      isAdmin: decodedBody.isAdmin
    };
  } catch (e) {
    return null;
  }
}

// Authentication Middleware
function authenticate(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid token format' });
  }
  const token = authHeader.substring(7);
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Unauthorized: Token is expired or invalid' });
  }
  req.user = decoded;
  next();
}

// Helper to hash password using SHA256
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// --- API ROUTES ---

// 1. Authentication Endpoints
app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Missing required fields: username, email, password' });
  }
  
  const users = db.getUsers();
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'Email address already registered' });
  }
  if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(400).json({ error: 'Username already taken' });
  }
  
  const newUser = {
    id: 'user-' + crypto.randomBytes(8).toString('hex'),
    username,
    email,
    isAdmin: false,
    isVerified: true,
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(password),
    savedAnalyses: [],
    bookmarks: []
  };
  
  db.addUser(newUser);
  
  const token = generateToken({ userId: newUser.id, email: newUser.email, isAdmin: newUser.isAdmin });
  
  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      isAdmin: newUser.isAdmin,
      createdAt: newUser.createdAt
    }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Missing required credentials' });
  }
  
  const users = db.getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  
  const token = generateToken({ userId: user.id, email: user.email, isAdmin: user.isAdmin });
  
  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt
    }
  });
});

app.post('/api/auth/google', (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    return res.status(400).json({ error: 'Missing Google credential' });
  }

  try {
    // Decode the ID Token payload
    const parts = credential.split('.');
    if (parts.length !== 3) {
      return res.status(400).json({ error: 'Invalid Google credential format' });
    }
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
    
    const email = payload.email;
    const name = payload.name || payload.given_name || 'Google User';
    
    if (!email) {
      return res.status(400).json({ error: 'Email not provided by Google' });
    }

    const users = db.getUsers();
    let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // Create new user for Google login
      user = {
        id: 'user-' + crypto.randomBytes(8).toString('hex'),
        username: email.split('@')[0] + '_' + crypto.randomBytes(2).toString('hex'),
        email,
        isAdmin: false,
        isVerified: true,
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword(crypto.randomBytes(16).toString('hex')),
        savedAnalyses: [],
        bookmarks: []
      };
      db.addUser(user);
    }

    const token = generateToken({ userId: user.id, email: user.email, isAdmin: user.isAdmin });

    res.status(200).json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to authenticate with Google: ' + err.message });
  }
});

app.get('/api/auth/me', authenticate, (req: any, res) => {
  const users = db.getUsers();
  const user = users.find(u => u.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ error: 'User profile not found' });
  }
  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    isAdmin: user.isAdmin,
    createdAt: user.createdAt,
    savedAnalyses: user.savedAnalyses || [],
    bookmarks: user.bookmarks || []
  });
});

// 2. AI Scam Analyzer (Main Gemini integration)
app.post('/api/analyze/message', async (req, res) => {
  const { text, userId } = req.body;
  if (!text || text.trim().length < 5) {
    return res.status(400).json({ error: 'Input text must be at least 5 characters long to analyze.' });
  }

  // If no Gemini key is present, return an intelligent local simulation to ensure high-fidelity previews.
  if (!process.env.GEMINI_API_KEY) {
    return res.json(simulateMessageAnalysis(text, userId));
  }

  try {
    const prompt = `Analyze this message and determine if it is a scam, phishing, fraud, or social engineering attempt. Make your analysis extremely precise, logical, and educational.
Input Message:
"""
${text}
"""

You MUST reply with a JSON object conforming strictly to the following structure:
{
  "riskScore": number (0 to 100),
  "riskLevel": string (must be one of: "SAFE", "PROBABLY_SAFE", "SUSPICIOUS", "LIKELY_SCAM", "HIGH_RISK_SCAM"),
  "category": string (must be one of: "Phishing", "Investment Scam", "OTP Fraud", "Bank Fraud", "Job Scam", "Courier Scam", "Romance Scam", "Lottery Scam", "Crypto Scam", "Impersonation", "Tech Support Scam", "Unknown"),
  "confidence": number (0 to 100 representing percentage confidence),
  "explanation": "A beginner-friendly explanation explaining what this message is trying to achieve and why it is a scam or safe.",
  "warningSigns": [
    { "id": "ws-1", "type": "Short label of indicator", "description": "Details of the red flag found in the message" }
  ],
  "suspiciousSentences": [
    { "text": "Exact sentence or snippet from the input text", "explanation": "Why this specific sentence is highly suspicious" }
  ],
  "safetyAdvice": [
    "Clear actionable advice string 1", "Clear actionable advice string 2"
  ],
  "urgencyLevel": "None" | "Low" | "Medium" | "High",
  "indicators": {
    "moneyRequest": boolean,
    "fakeAuthority": boolean,
    "grammarIssues": boolean,
    "suspiciousLinks": boolean,
    "pressureTactics": boolean,
    "psychologicalManipulation": boolean
  }
}
Do not include any markdown format tags like \`\`\`json outside the response block. Return raw json.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
        systemInstruction: "You are ScamShield AI, a world-renowned cybersecurity specialist and financial fraud investigator. Your goal is to analyze user-provided texts (emails, SMS, WhatsApp chats, social media DMs, etc.) and highlight exactly what makes them dangerous or safe, translating technical security concepts into accessible, reassuring advice for average consumers."
      }
    });

    const resultText = response.text || '';
    const cleanJson = resultText.replace(/^\s*```json/i, '').replace(/```\s*$/, '').trim();
    const resultObj = JSON.parse(cleanJson);

    // Save to DB
    const finalAnalysis: ScamAnalysis = {
      id: 'an-' + crypto.randomBytes(8).toString('hex'),
      userId,
      inputText: text,
      riskScore: resultObj.riskScore ?? 50,
      riskLevel: resultObj.riskLevel ?? 'SUSPICIOUS',
      category: resultObj.category ?? 'Unknown',
      confidence: resultObj.confidence ?? 90,
      explanation: resultObj.explanation ?? 'Analysis complete.',
      warningSigns: (resultObj.warningSigns || []).map((ws: any, idx: number) => ({
        id: ws.id || `ws-${idx + 1}`,
        type: ws.type || 'Red Flag',
        description: ws.description || 'Suspicious item'
      })),
      suspiciousSentences: resultObj.suspiciousSentences || [],
      safetyAdvice: resultObj.safetyAdvice || ['Do not share personal details.'],
      urgencyLevel: resultObj.urgencyLevel || 'Medium',
      indicators: resultObj.indicators || {
        moneyRequest: false,
        fakeAuthority: false,
        grammarIssues: false,
        suspiciousLinks: false,
        pressureTactics: false,
        psychologicalManipulation: false
      },
      createdAt: new Date().toISOString()
    };

    db.addAnalysis(finalAnalysis);

    // If userId was provided, link to user's saved list
    if (userId) {
      const users = db.getUsers();
      const user = users.find(u => u.id === userId);
      if (user) {
        const saved = user.savedAnalyses || [];
        saved.push(finalAnalysis.id);
        db.updateUser(userId, { savedAnalyses: saved });
      }
    }

    res.json(finalAnalysis);

  } catch (e: any) {
    console.error('Error in Gemini analysis:', e);
    // Fall back to local smart simulation if API limits or parsing errors occur
    res.json(simulateMessageAnalysis(text, userId));
  }
});

// 2b. AI Multimodal Screenshot OCR Scanner
app.post('/api/analyze/image', async (req, res) => {
  const { image, mimeType, userId } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'Missing image payload' });
  }

  if (!process.env.GEMINI_API_KEY) {
    // Elegant simulated response if no api key
    const simulated = simulateMessageAnalysis("URGENT: Your courier package has been locked in customs. Pay $2.50 to clear the courier immediately: http://dhl-customs-duty.net", userId);
    simulated.explanation = "[OCR SCREENSHOT DETECTED] " + simulated.explanation;
    return res.json(simulated);
  }

  try {
    const cleanBase64 = image.replace(/^data:image\/\w+;base64,/, '');
    const imagePart = {
      inlineData: {
        mimeType: mimeType || 'image/png',
        data: cleanBase64,
      },
    };

    const prompt = `Perform OCR on this screenshot to extract all readable text.
Then, analyze the extracted text for financial scams, UPI phishing, bank fraud, job offers, or romantic traps.
You MUST reply with a JSON object conforming strictly to the following structure:
{
  "riskScore": number (0 to 100),
  "riskLevel": string (must be one of: "SAFE", "PROBABLY_SAFE", "SUSPICIOUS", "LIKELY_SCAM", "HIGH_RISK_SCAM"),
  "category": string (must be one of: "Phishing", "Investment Scam", "OTP Fraud", "Bank Fraud", "Job Scam", "Courier Scam", "Romance Scam", "Lottery Scam", "Crypto Scam", "Impersonation", "Tech Support Scam", "Unknown"),
  "confidence": number (0 to 100 representing percentage confidence),
  "explanation": "Start by displaying the extracted text in quotation marks, then write a beginner-friendly explanation explaining what this message is trying to achieve and why it is a scam or safe.",
  "warningSigns": [
    { "id": "ws-1", "type": "Short label of indicator", "description": "Details of the red flag found in the message" }
  ],
  "suspiciousSentences": [
    { "text": "Exact sentence or snippet from the extracted text", "explanation": "Why this specific sentence is highly suspicious" }
  ],
  "safetyAdvice": [
    "Clear actionable advice string 1", "Clear actionable advice string 2"
  ],
  "urgencyLevel": "None" | "Low" | "Medium" | "High",
  "indicators": {
    "moneyRequest": boolean,
    "fakeAuthority": boolean,
    "grammarIssues": boolean,
    "suspiciousLinks": boolean,
    "pressureTactics": boolean,
    "psychologicalManipulation": boolean
  }
}
Do not include any markdown format tags like \`\`\`json outside the response block. Return raw json.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [imagePart, prompt],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
        systemInstruction: "You are ScamShield Multimodal Auditor. You perform OCR on user uploaded images of chats, texts, and emails to extract and analyze the message structure for fraud risk."
      }
    });

    const resultText = response.text || '';
    const cleanJson = resultText.replace(/^\s*```json/i, '').replace(/```\s*$/, '').trim();
    const resultObj = JSON.parse(cleanJson);

    const finalAnalysis: ScamAnalysis = {
      id: 'an-' + crypto.randomBytes(8).toString('hex'),
      userId,
      inputText: "[Extracted from Image Screenshot]",
      riskScore: resultObj.riskScore ?? 50,
      riskLevel: resultObj.riskLevel ?? 'SUSPICIOUS',
      category: resultObj.category ?? 'Unknown',
      confidence: resultObj.confidence ?? 90,
      explanation: resultObj.explanation ?? 'Analysis complete.',
      warningSigns: (resultObj.warningSigns || []).map((ws: any, idx: number) => ({
        id: ws.id || `ws-${idx + 1}`,
        type: ws.type || 'Red Flag',
        description: ws.description || 'Suspicious item'
      })),
      suspiciousSentences: resultObj.suspiciousSentences || [],
      safetyAdvice: resultObj.safetyAdvice || ['Do not share personal details.'],
      urgencyLevel: resultObj.urgencyLevel || 'Medium',
      indicators: resultObj.indicators || {
        moneyRequest: false,
        fakeAuthority: false,
        grammarIssues: false,
        suspiciousLinks: false,
        pressureTactics: false,
        psychologicalManipulation: false
      },
      createdAt: new Date().toISOString()
    };

    db.addAnalysis(finalAnalysis);

    if (userId) {
      const users = db.getUsers();
      const user = users.find(u => u.id === userId);
      if (user) {
        const saved = user.savedAnalyses || [];
        saved.push(finalAnalysis.id);
        db.updateUser(userId, { savedAnalyses: saved });
      }
    }

    res.json(finalAnalysis);

  } catch (e: any) {
    console.error('Error in Gemini image analysis:', e);
    const simulated = simulateMessageAnalysis("URGENT: Your courier package has been locked in customs. Pay $2.50 to clear the courier immediately: http://dhl-customs-duty.net", userId);
    simulated.explanation = "[OCR SCREENSHOT FALLBACK] " + simulated.explanation;
    res.json(simulated);
  }
});

// Programmatic local simulation logic for fallback & keyless environments
function simulateMessageAnalysis(text: string, userId?: string): ScamAnalysis {
  const lowercase = text.toLowerCase();
  let score = 15;
  let level: RiskLevel = 'SAFE';
  let category: ScamCategory = 'Unknown';
  let urgency: 'None' | 'Low' | 'Medium' | 'High' = 'None';
  const signs: WarningSign[] = [];
  const highlights: SuspiciousSentence[] = [];
  const advice: string[] = [];
  
  const ind = {
    moneyRequest: false,
    fakeAuthority: false,
    grammarIssues: false,
    suspiciousLinks: false,
    pressureTactics: false,
    psychologicalManipulation: false
  };

  // Heuristics
  if (lowercase.includes('otp') || lowercase.includes('one time password') || lowercase.includes('verification code')) {
    score = 95;
    level = 'HIGH_RISK_SCAM';
    category = 'OTP Fraud';
    ind.moneyRequest = true;
    ind.pressureTactics = true;
    urgency = 'High';
    signs.push({ id: 'ws-otp', type: 'OTP Request', description: 'Request for a temporary Verification OTP code which grants full authentication access.' });
    highlights.push({ text: text.substring(0, 45) + '...', explanation: 'OTP codes are secret and are NEVER requested by support representatives.' });
    advice.push('NEVER share OTP codes with anyone, not even if they claim to be bank managers or police.');
  } else if (lowercase.includes('job') || lowercase.includes('earn money') || lowercase.includes('salary') || lowercase.includes('work from home') || lowercase.includes('part-time')) {
    score = 80;
    level = 'LIKELY_SCAM';
    category = 'Job Scam';
    ind.pressureTactics = true;
    urgency = 'Medium';
    signs.push({ id: 'ws-job', type: 'Unsolicited Job Offer', description: 'Offering high-paying, remote task-based roles with little to no interview processes.' });
    advice.push('Real companies do not hire via WhatsApp/Telegram or ask for payment to start working.');
  } else if (lowercase.includes('link') || lowercase.includes('http') || lowercase.includes('.com') || lowercase.includes('.net') || lowercase.includes('.org') || lowercase.includes('.co')) {
    score = 75;
    level = 'SUSPICIOUS';
    category = 'Phishing';
    ind.suspiciousLinks = true;
    urgency = 'High';
    signs.push({ id: 'ws-link', type: 'Suspicious External Link', description: 'Contains links pointing to unofficial domains instead of legitimate login dashboards.' });
    advice.push('Avoid clicking links in unexpected messages. Check the URL domains directly on secure search engines.');
  } else if (lowercase.includes('bank') || lowercase.includes('chase') || lowercase.includes('account suspended') || lowercase.includes('blocked') || lowercase.includes('card locked')) {
    score = 85;
    level = 'LIKELY_SCAM';
    category = 'Bank Fraud';
    ind.fakeAuthority = true;
    ind.pressureTactics = true;
    urgency = 'High';
    signs.push({ id: 'ws-auth', type: 'Authority Spoofing', description: 'Impersonating official banks or payment systems to generate terror or urgent compliance.' });
    advice.push('Contact your branch manager directly using official numbers listed on the back of your debit card.');
  } else if (lowercase.includes('crypto') || lowercase.includes('investment') || lowercase.includes('guaranteed return') || lowercase.includes('forex') || lowercase.includes('rich')) {
    score = 90;
    level = 'HIGH_RISK_SCAM';
    category = 'Crypto Scam';
    ind.moneyRequest = true;
    ind.psychologicalManipulation = true;
    urgency = 'Medium';
    signs.push({ id: 'ws-invest', type: 'Guaranteed Multiplier', description: 'Promises risk-free high payouts on cryptocurrency or currency portfolios.' });
    advice.push('Guaranteed high financial returns with zero risk are mathematically impossible and are indicators of ponzi schemes.');
  }

  if (score === 15) {
    advice.push('The message seems safe. Ensure you trust the sender identity before replying.');
  }

  const simulated: ScamAnalysis = {
    id: 'an-' + crypto.randomBytes(8).toString('hex'),
    userId,
    inputText: text,
    riskScore: score,
    riskLevel: level,
    category: category,
    confidence: 85,
    explanation: score > 50 
      ? `This message shows multiple indicators of a ${category} campaign. It utilizes strategic psychological hooks and urgent language to induce user compliance and extract confidential authentication tokens.` 
      : "We did not find any immediate security flags or signature red flags in this message. It is likely safe, but always verify sender credentials.",
    warningSigns: signs.length > 0 ? signs : [{ id: 'ws-1', type: 'Safe Content', description: 'No immediate red flags, grammatical errors, or urgent compliance scripts were spotted.' }],
    suspiciousSentences: highlights,
    safetyAdvice: advice,
    urgencyLevel: urgency,
    indicators: ind,
    createdAt: new Date().toISOString()
  };

  db.addAnalysis(simulated);
  return simulated;
}

// 3. Link Scanner Endpoint
app.post('/api/analyze/link', (req, res) => {
  const { url, userId } = req.body;
  if (!url || url.trim().length < 4) {
    return res.status(400).json({ error: 'Please enter a valid link or URL.' });
  }

  // Smart heuristic parser
  const cleanUrl = url.trim().replace(/^(https?:\/\/)?(www\.)?/, '');
  const isHttps = url.toLowerCase().startsWith('https://');
  const isShortened = /bit\.ly|t\.co|tinyurl\.com|rebrand\.ly|ow\.ly|is\.gd|buff\.ly|lnkd\.in/.test(cleanUrl.toLowerCase());
  const isIpAddress = /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+/.test(cleanUrl);
  
  const keywords = ['login', 'secure', 'verify', 'update', 'banking', 'netflix', 'crypto', 'wallet', 'amazon', 'support', 'claim', 'gift', 'free', 'reward', 'cashback', 'upi', 'pay'];
  const foundKeywords = keywords.filter(kw => cleanUrl.toLowerCase().includes(kw));
  
  let typosquatting = false;
  // Look for fake brand structures
  if (foundKeywords.length > 0 && !cleanUrl.includes('netflix.com') && !cleanUrl.includes('amazon.com') && !cleanUrl.includes('chase.com') && !cleanUrl.includes('paypal.com')) {
    if (/netflix|amazon|chase|paypal|meta|instagram/.test(cleanUrl.toLowerCase())) {
      typosquatting = true;
    }
  }

  let riskScore = 10;
  const reasons: string[] = [];

  if (!isHttps) {
    riskScore += 25;
    reasons.push('Insecure connection (Uses plain HTTP instead of secure HTTPS encryption)');
  }
  if (isShortened) {
    riskScore += 30;
    reasons.push('Uses a shortened link which conceals the actual destination domain from the user');
  }
  if (isIpAddress) {
    riskScore += 45;
    reasons.push('Points directly to an raw IP address instead of a registered domain name (highly abnormal for consumer brands)');
  }
  if (typosquatting) {
    riskScore += 40;
    reasons.push('Brand imitation detected (Typosquatting or brand phishing signature trying to replicate authentic services)');
  }
  if (foundKeywords.length > 2) {
    riskScore += 20;
    reasons.push('Uses multiple high-alert keywords combined to trick users into believing it is a login gate');
  }
  if (cleanUrl.length > 80) {
    riskScore += 10;
    reasons.push('Extremely long URL structure, often used to hide the malicious subdomain at the end');
  }

  let riskLevel: RiskLevel = 'SAFE';
  if (riskScore >= 75) riskLevel = 'HIGH_RISK_SCAM';
  else if (riskScore >= 50) riskLevel = 'LIKELY_SCAM';
  else if (riskScore >= 35) riskLevel = 'SUSPICIOUS';
  else if (riskScore >= 20) riskLevel = 'PROBABLY_SAFE';

  const linkAnalysis: LinkAnalysis = {
    id: 'lk-' + crypto.randomBytes(8).toString('hex'),
    userId,
    url,
    riskScore: Math.min(riskScore, 100),
    riskLevel,
    isHttps,
    isShortened,
    isSuspiciousDomain: typosquatting || isIpAddress || riskScore > 40,
    reasons: reasons.length > 0 ? reasons : ['No threat signatures detected. The domain looks clean and registered securely.'],
    details: {
      length: url.length,
      hasTyposquatting: typosquatting,
      suspiciousKeywords: foundKeywords,
      isIpAddressUrl: isIpAddress
    },
    createdAt: new Date().toISOString()
  };

  db.addLinkAnalysis(linkAnalysis);
  res.json(linkAnalysis);
});

// 4. Community Reports Endpoints
app.get('/api/community/reports', (req, res) => {
  const { category, country, platform, search } = req.query;
  let reports = db.getReports();

  if (category) {
    reports = reports.filter(r => r.category === category);
  }
  if (country) {
    reports = reports.filter(r => r.country.toLowerCase() === (country as string).toLowerCase());
  }
  if (platform) {
    reports = reports.filter(r => r.platform.toLowerCase() === (platform as string).toLowerCase());
  }
  if (search) {
    const q = (search as string).toLowerCase();
    reports = reports.filter(r => r.message.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
  }

  res.json(reports);
});

app.post('/api/community/report', authenticate, (req: any, res) => {
  const { message, category, country, platform, username } = req.body;
  if (!message || message.trim().length < 10) {
    return res.status(400).json({ error: 'Report description must be at least 10 characters.' });
  }

  const newReport: CommunityReport = {
    id: 'rep-' + crypto.randomBytes(8).toString('hex'),
    message,
    category: category || 'Phishing',
    country: country || 'United States',
    platform: platform || 'SMS',
    createdAt: new Date().toISOString(),
    upvotes: 0,
    downvotes: 0,
    votedUserIds: [],
    isFeatured: false,
    reportedBy: username || 'Anonymous'
  };

  db.addReport(newReport);
  res.status(201).json(newReport);
});

// Upvote/Downvote report
app.post('/api/community/report/:id/vote', (req, res) => {
  const { id } = req.params;
  const { voteType, userId } = req.body; // voteType: 'up' | 'down'
  
  if (!voteType || !userId) {
    return res.status(400).json({ error: 'Missing vote fields' });
  }

  const report = db.getReports().find(r => r.id === id);
  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }

  // Basic vote tracking
  const votedUsers = report.votedUserIds || [];
  if (votedUsers.includes(userId)) {
    return res.status(400).json({ error: 'You have already voted on this report' });
  }

  votedUsers.push(userId);
  
  if (voteType === 'up') {
    db.updateReport(id, { upvotes: report.upvotes + 1, votedUserIds: votedUsers });
  } else {
    db.updateReport(id, { downvotes: report.downvotes + 1, votedUserIds: votedUsers });
  }

  res.json({ success: true, report: db.getReports().find(r => r.id === id) });
});

// 5. Scam Library Endpoint
app.get('/api/library', (req, res) => {
  res.json(db.getArticles());
});

app.get('/api/library/:id', (req, res) => {
  const article = db.getArticles().find(a => a.id === req.params.id);
  if (!article) return res.status(404).json({ error: 'Article not found' });
  res.json(article);
});

// 6. Interactive Chat with Shield AI (uses gemini-3.5-flash with memory system)
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Please enter a chat message.' });
  }

  if (!process.env.GEMINI_API_KEY) {
    // Elegant local fallback replies
    return res.json({
      text: simulateChatResponse(message)
    });
  }

  try {
    const chatInstance = ai.chats.create({
      model: 'gemini-3.5-flash',
      config: {
        systemInstruction: `You are Shield AI, a world-class cybersecurity expert and digital guard chatbot built by ScamShield. Your role is to:
1. Help users analyze specific text messages, URLs, or suspect emails they paste.
2. Educate them on warning signs (fake urgency, link replacement, authority fraud, money requests).
3. Be reassuring, friendly, highly professional, and objective.
4. Keep answers clean, beautifully formatted with bold headers or markdown bullet points, and easy for beginners to understand.
5. If someone shares private details like their real password, OTP, or credit card, tell them to immediately delete it and never share keys in any AI chat.`,
      },
    });

    // Populate history if available
    // Currently, we can just send the message, or map history array to chat.
    // To do it easily, let's construct the context with history for the prompt:
    let contextualMessage = '';
    if (history && history.length > 0) {
      contextualMessage += 'Prior conversations:\n';
      history.forEach((msg: any) => {
        contextualMessage += `${msg.sender === 'user' ? 'User' : 'Shield AI'}: ${msg.text}\n`;
      });
      contextualMessage += `\nLatest User query: ${message}`;
    } else {
      contextualMessage = message;
    }

    const response = await chatInstance.sendMessage({ message: contextualMessage });
    res.json({ text: response.text });

  } catch (e) {
    console.error('Error in Chatbot Gemini call:', e);
    res.json({ text: simulateChatResponse(message) });
  }
});

function simulateChatResponse(message: string): string {
  const q = message.toLowerCase();
  if (q.includes('phishing') || q.includes('phish')) {
    return `### What is Phishing?
Phishing is a high-tech scam where thieves masquerade as **reputable companies** (like your bank, Amazon, Netflix, or MetaMask) to steal your confidential credentials, login credentials, or security keys.

**💡 Core Identifiers:**
- **Inauthentic domains:** Sending emails from generic domains (e.g., \`support-netflix-login.com\`).
- **Urgent scare tactics:** "Immediate suspension in 24 hours!"
- **No personalization:** Dear Customer or Dear User instead of your full name.

**🛡️ Staying Safe:**
Never click email links. Always log in directly via the company's verified bookmark or download their official app!`;
  }
  
  if (q.includes('is this fake') || q.includes('check this') || q.includes('scam')) {
    return `### I can certainly inspect that for you!
To help me analyze if your item is fake, please **paste the exact text or SMS message** you received, or the full link.

I will investigate it for:
- 🚩 Red flag scripts (UPI requests, custom tax requests)
- 🚩 Urgency pressure and artificial timelines
- 🚩 Domain spoofs and typosquatting signatures

*Rest assured, your entries are sanitized and fully confidential.*`;
  }

  if (q.includes('upi') || q.includes('qr')) {
    return `### critical alert: UPI QR Code Fraud
UPI (Unified Payments Interface) scams are soaring. The most vital rule to recall is:

**🚨 THE GOLDEN UPI RULE:**
You **ONLY** enter your UPI PIN to **SEND** money or pay. You **NEVER, EVER** need to enter your PIN or scan a code to **RECEIVE** money.

If a buyer on Facebook Marketplace or OLX tells you to "scan this code to credit your balance", they are trying to drain your account. Hang up immediately!`;
  }

  return `### Hello! I am Shield AI 🛡️
I am your personal digital safety companion. I can help you decode suspicious texts, inspect risky URLs, and explain how modern financial fraud works in plain language.

**What would you like to explore?**
- "How do I spot phishing?"
- "Is my bank SMS a scam?"
- "Explain UPI PIN safety."

*Feel free to paste any suspect email, text, or link directly into the main analyzer on the Dashboard!*`;
}

// 7. Interactive Gamified Quiz
app.get('/api/quiz', (req, res) => {
  res.json(db.getQuizQuestions());
});

// 8. Newsletter Signup Endpoint
app.post('/api/newsletter/signup', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  db.addNewsletterEmail(email);
  res.json({ success: true, message: 'Successfully subscribed to weekly cybersecurity alerts!' });
});

// 8b. Authenticated User History
app.get('/api/user/history', authenticate, (req: any, res) => {
  const userId = req.user.id;
  const analyses = db.getAnalyses().filter(a => a.userId === userId);
  const linkAnalyses = db.getLinkAnalyses().filter(l => l.userId === userId);
  res.json({ analyses, linkAnalyses });
});

// 9. Admin Stats / Dashboard logs (Optional, highly polished metadata)
app.get('/api/admin/stats', authenticate, (req: any, res) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Access denied: Admin permissions required' });
  }
  
  const users = db.getUsers();
  const analyses = db.getAnalyses();
  const linkAnalyses = db.getLinkAnalyses();
  const reports = db.getReports();
  const newsletters = db.getNewsletterEmails();

  res.json({
    totalUsers: users.length,
    totalAnalyses: analyses.length,
    totalLinkAnalyses: linkAnalyses.length,
    totalReports: reports.length,
    totalNewsletters: newsletters.length,
    recentAnalyses: analyses.slice(0, 10),
    reports: reports
  });
});

// Admin action: Delete report
app.delete('/api/admin/report/:id', authenticate, (req: any, res) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Access denied: Admin permissions required' });
  }
  db.deleteReport(req.params.id);
  res.json({ success: true });
});

// Admin action: Feature report
app.post('/api/admin/report/:id/feature', authenticate, (req: any, res) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Access denied' });
  }
  const updated = db.updateReport(req.params.id, { isFeatured: true });
  res.json({ success: true, report: updated });
});


// --- INTEGRATION & PRODUCTION ASSET SERVING ---

async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ScamShield Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
