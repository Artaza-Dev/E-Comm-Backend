import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import routes from './routes/index.js';
import { stripeWebhook } from './controllers/order.js';

const app = express();

/* ============================================================
   STRIPE WEBHOOK MUST BE FIRST BEFORE ANY BODY PARSER
   ============================================================ */
app.post(
  '/v1/api/webhook',
  express.raw({ type: 'application/json' }),  // RAW BODY REQUIRED
  stripeWebhook
);

/* ============================================================
   OTHER GLOBAL MIDDLEWARE
   ============================================================ */
const corsOptions = {
  origin: ['*'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};
app.use(cors(corsOptions));

/*  Body parsers SHOULD COME AFTER WEBHOOK ROUTE  */
app.use(bodyParser.json({ limit: '30mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '30mb' }));

app.set('view engine', 'ejs');

/* ============================================================
   STATIC FILES
   ============================================================ */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, 'public')));
app.set('views', path.join(__dirname, 'views'));

/* ============================================================
   API ROUTES
   ============================================================ */
app.use('/v1/api', routes);

app.get('/success', (req, res) => {
  res.render('index');
});

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    db: {
      status: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    },
  });
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* ============================================================
   MONGODB + SERVER
   ============================================================ */
const CONNECTION_URL = process.env.CONNECTION_URL;
const PORT = process.env.PORT || 6060;   // Make sure this matches your CLI

mongoose
  .set('strictQuery', true)
  .connect(CONNECTION_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ MongoDB Connection Error:', error.message);
  });
