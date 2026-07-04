import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter';

describe('Opportunities (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/opportunities renvoie une enveloppe paginée', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/opportunities?pageSize=2')
      .expect(200);

    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('meta');
    expect(res.body.meta.pageSize).toBe(2);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/opportunities/pipeline-summary renvoie les indicateurs', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/opportunities/pipeline-summary')
      .expect(200);

    expect(res.body).toHaveProperty('weightedValue');
    expect(res.body).toHaveProperty('byStage');
    expect(res.body.byStage).toHaveLength(6);
  });

  it('POST /api/opportunities invalide -> 400 avec messages', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/opportunities')
      .send({ title: '', amount: -1, expectedCloseDate: 'x', clientId: 'x' })
      .expect(400);

    expect(res.body.statusCode).toBe(400);
    expect(Array.isArray(res.body.message)).toBe(true);
  });
});
