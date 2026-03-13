import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { connectDB } from './config/db';
import { connectRedis } from './config/redis';
import routes from './routes/index';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { setupWebSocket } from './websocket/index';

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

setupWebSocket(server);

async function start() {
  await connectDB();
  await connectRedis();

  server.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

start().catch(console.error);

export { app };
