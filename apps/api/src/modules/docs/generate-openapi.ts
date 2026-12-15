import 'reflect-metadata';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../app.module';
import { configureApp } from '../../main';
import { PrismaService } from '../database/prisma.service';
import { buildOpenApiDocument } from './openapi';

async function generate(): Promise<void> {
  process.env.NODE_ENV ??= 'development';
  process.env.DATABASE_URL ??= 'postgresql://openapi:openapi@127.0.0.1:5432/openapi';
  process.env.COOKIE_SECRET ??= 'openapi-generation-cookie-secret';
  process.env.CRON_SECRET ??= 'openapi-generation-cron-secret';

  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(PrismaService)
    .useValue({
      $connect: async () => undefined,
      $disconnect: async () => undefined,
      $queryRawUnsafe: async () => 1,
    })
    .compile();

  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();

  const document = buildOpenApiDocument(app);
  const outputPath = resolve(__dirname, '../../../../../docs/openapi.json');
  writeFileSync(outputPath, `${JSON.stringify(document, null, 2)}\n`, 'utf8');

  await app.close();
  console.log(`OpenAPI specification generated at ${outputPath} (${Object.keys(document.paths).length} paths).`);
}

void generate();
