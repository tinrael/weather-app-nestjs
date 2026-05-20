import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import { json } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.enableCors({ origin: 'http://localhost:3001', credentials: true });
  app.use(cookieParser());
  app.use(json({ limit: '10mb' }));
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
