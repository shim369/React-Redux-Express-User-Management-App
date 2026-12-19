import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config';
import { errorHandler, notFound } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimit';
import { serveFrontend } from './middleware/frontend';
import userRoutes from './routes/userRoutes';

const app = express();

app.set('trust proxy', config.TRUST_PROXY);
app.use(helmet());
app.use(cors({ origin: config.CORS_ORIGIN, credentials: true }));
app.use('/api', apiLimiter);
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use('/api/users', userRoutes);
app.use('/api', notFound);
if (config.FRONTEND_DIR) app.use(serveFrontend(config.FRONTEND_DIR));
app.use(notFound);
app.use(errorHandler);

export default app;
