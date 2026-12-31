import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { type Request, type Response } from 'express';
import { configureApp } from './app.config';
import { AppModule } from './app.module';

const server = express();
let initPromise: Promise<void> | null = null;

async function createServer() {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server), {
    logger: ['error', 'warn', 'log'],
  });
  configureApp(app);
  await app.init();
}

export default async function handler(req: Request, res: Response) {
  try {
    if (!initPromise) {
      initPromise = createServer().catch((err) => {
        initPromise = null;
        throw err;
      });
    }
    await initPromise;
    server(req, res);
  } catch (err) {
    console.error('Oshunno serverless boot error:', err);
    if (!res.headersSent) {
      res.status(500).json({
        error: 'Server initialization failed',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }
}

