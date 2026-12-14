import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ExpressAdapter } from '@nestjs/platform-express';
import * as express from 'express';
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { AppModule } from './src/app.module';
import * as serviceAccount from './firebase-serviceAccountKey.json';

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as object)
});

const expressServer = express();
const createFunction = async (expressInstance): Promise<void> => {
  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressInstance),
  );
  app.enableCors({
    origin: [
      'https://the-iron-wheel.web.app',
      'https://the-iron-wheel.firebaseapp.com',
      'http://localhost:4200',
      'http://127.0.0.1:4200',
    ],
  });
  app.useGlobalPipes(new ValidationPipe());
  await app.init();
};

createFunction(expressServer);

functions.setGlobalOptions({
  region: 'europe-central2'
});

// Nest handles CORS, including when the Functions emulator enables its default.
export const api = functions.https.onRequest({ cors: false }, (request, response) => {
  expressServer(request, response);
});
