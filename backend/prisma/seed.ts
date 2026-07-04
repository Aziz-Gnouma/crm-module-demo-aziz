import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  ClientType,
  PipelineStage,
  PrismaClient,
} from '../generated/prisma/client';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL manquant : copiez .env.example en .env.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n: number): Date => new Date(Date.now() + n * DAY);

async function main(): Promise<void> {
  await prisma.opportunity.deleteMany();
  await prisma.client.deleteMany();

  const acme = await prisma.client.create({
    data: {
      type: ClientType.COMPANY,
      companyName: 'Acme SAS',
      siret: '12345678900011',
      industry: 'Industrie',
      email: 'contact@acme.example',
      phone: '+33123456789',
    },
  });

  const globex = await prisma.client.create({
    data: {
      type: ClientType.COMPANY,
      companyName: 'Globex SARL',
      siret: '98765432100022',
      industry: 'Logiciel',
      email: 'hello@globex.example',
    },
  });

  const marie = await prisma.client.create({
    data: {
      type: ClientType.INDIVIDUAL,
      firstName: 'Marie',
      lastName: 'Durand',
      email: 'marie.durand@example.com',
      phone: '+33600000001',
    },
  });

  const paul = await prisma.client.create({
    data: {
      type: ClientType.INDIVIDUAL,
      firstName: 'Paul',
      lastName: 'Martin',
      email: 'paul.martin@example.com',
    },
  });

  await prisma.opportunity.createMany({
    data: [
      {
        title: 'Renouvellement licence Acme',
        amount: '12000.00',
        stage: PipelineStage.NEGOTIATION,
        expectedCloseDate: daysFromNow(20),
        clientId: acme.id,
      },
      {
        title: 'Onboarding Globex',
        amount: '4500.00',
        stage: PipelineStage.PROPOSAL,
        expectedCloseDate: daysFromNow(40),
        clientId: globex.id,
      },
      {
        title: 'Découverte besoin Marie',
        amount: '1500.00',
        stage: PipelineStage.QUALIFIED,
        expectedCloseDate: daysFromNow(15),
        clientId: marie.id,
      },
      {
        title: 'Nouveau lead Paul',
        amount: '800.00',
        stage: PipelineStage.NEW,
        expectedCloseDate: daysFromNow(60),
        clientId: paul.id,
      },
      {
        title: 'Extension Acme (en retard)',
        amount: '9000.00',
        stage: PipelineStage.PROPOSAL,
        expectedCloseDate: daysFromNow(-5),
        clientId: acme.id,
      },
      {
        title: 'Contrat signé Globex',
        amount: '20000.00',
        stage: PipelineStage.WON,
        expectedCloseDate: daysFromNow(-10),
        clientId: globex.id,
      },
      {
        title: 'Deal perdu Marie',
        amount: '3000.00',
        stage: PipelineStage.LOST,
        expectedCloseDate: daysFromNow(-30),
        clientId: marie.id,
      },
      {
        title: 'Relance Paul (stagnante)',
        amount: '2500.00',
        stage: PipelineStage.QUALIFIED,
        expectedCloseDate: daysFromNow(25),
        clientId: paul.id,
      },
    ],
  });

  await prisma.$executeRaw`
    UPDATE "Opportunity"
    SET "updatedAt" = NOW() - INTERVAL '45 days'
    WHERE "title" = 'Relance Paul (stagnante)'
  `;

  const clients = await prisma.client.count();
  const opportunities = await prisma.opportunity.count();
  console.log(`Seed terminé : ${clients} clients, ${opportunities} opportunités.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
