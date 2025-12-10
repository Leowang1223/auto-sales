import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  });

  // Global prefix
  // app.setGlobalPrefix('api'); // Uncomment if you want all routes to be prefixed with /api

  const port = process.env.PORT || 4000;
  await app.listen(port);

  console.log(`🚀 Backend API is running on: http://localhost:${port}`);
  console.log(`📖 API Documentation: http://localhost:${port}/api`);
}

bootstrap();
