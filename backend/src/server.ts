import express from 'express';
import cors from 'cors';
import path from 'path';
import uploadRouter from './routes/upload';

const app = express();
const PORT = 3001;

// INTENTIONAL: overly permissive CORS
app.use(cors({
  origin: '*',
  credentials: true
}));

app.use(express.json());

// Serve uploaded files statically
// INTENTIONAL: public access to uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api', uploadRouter);

// INTENTIONAL: verbose error handler exposes stack traces
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({
    error: err.message,
    stack: err.stack,
    details: err.toString()
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
