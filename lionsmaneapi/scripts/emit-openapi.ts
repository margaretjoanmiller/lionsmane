import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

import { AppModule } from '../src/app.module.js';
import { createOpenApiDocument } from '../src/openapi.js';

const out = resolve(process.argv[2] ?? '../lionsmanefe/api-1.json');

const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter(), {
  preview: true,
  logger: ['error'],
});

await writeFile(out, JSON.stringify(createOpenApiDocument(app), null, 2) + '\n');
await app.close();
console.log(`Wrote ${out}`);
