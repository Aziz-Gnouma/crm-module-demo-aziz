import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  app.set('trust proxy', true);
  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  app.enableCors({
    origin: config.get<string>('FRONTEND_ORIGIN', 'http://localhost:3001'),
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('CRM API')
    .setDescription('Suivi commercial : clients et opportunités de vente.')
    .setVersion('1.0')
    .addTag('opportunities', 'CRUD, liste filtrée/paginée, récap pipeline')
    .addTag('clients', 'Entreprises et particuliers')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = config.get<number>('PORT', 3000);
  await app.listen(port);
  console.log(`API prête sur http://localhost:${port}/api`);
  console.log(`Swagger  sur http://localhost:${port}/api/docs`);
}

void bootstrap();
