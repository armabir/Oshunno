import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { type Request, type Response } from 'express';
import { configureApp } from '../src/app.config';
import { AppModule } from '../src/app.module';

const server = express();
let initPromise: Promise<void> | null = null;

async function createServer() {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
  configureApp(app);
  await app.init();
}

export default async function handler(req: Request, res: Response) {
  if (!initPromise) {
    initPromise = createServer().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  server(req, res);
}

