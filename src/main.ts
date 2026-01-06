import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
  }));

  // Enable CORS
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3002'], // Allow frontend ports
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  console.log(`
╔════════════════════════════════════════╗
║   👥 USERS SERVICE RUNNING            ║
║   Port: ${port}                           
║   Environment: ${process.env.NODE_ENV || 'development'}
    MongoDB: ${process.env.MONGO_URI ? '✅ Connected' : '❌ Not configured'}
╚════════════════════════════════════════╝
  `);
}
bootstrap();
