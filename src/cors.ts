import { INestApplication } from '@nestjs/common';
import cors from 'cors';
import * as env from 'env-var';

export function addCorsPolicy(app: INestApplication) {
  const allowedOrigins = env
    .get('ALLOWED_ORIGINS')
    .required()
    .asArray(',')
    .map((o) => o.trim());
  const corsOptions = {
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
  };
  app.use(cors(corsOptions));
}
