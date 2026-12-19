import { randomUUID } from 'node:crypto';

import { RequestContext } from '@mikro-orm/core';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { MikroORM } from '@mikro-orm/postgresql';
import type { ModuleMetadata } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import { inject } from 'vitest';

import config from '../../src/mikro-orm.config.js';
import { TEMPLATE_DB } from './global-setup.js';

async function cloneTemplate() {
  const dbName = `test_${randomUUID().replaceAll('-', '')}`;
  const client = new pg.Client({ ...inject('postgres'), database: 'postgres' });
  await client.connect();
  try {
    await client.query(`create database ${dbName} template ${TEMPLATE_DB}`);
  } finally {
    await client.end();
  }
  return dbName;
}

export async function createTestModule(metadata: ModuleMetadata) {
  const dbName = await cloneTemplate();

  const moduleRef = await Test.createTestingModule({
    ...metadata,
    imports: [
      MikroOrmModule.forRoot({ ...config, ...inject('postgres'), dbName, debug: false }),
      ...(metadata.imports ?? []),
    ],
  }).compile();

  const orm = moduleRef.get(MikroORM);

  return {
    moduleRef,
    orm,
    inRequest: <T>(work: () => Promise<T>): Promise<T> => RequestContext.create(orm.em, work),
    close: () => moduleRef.close(),
  };
}
