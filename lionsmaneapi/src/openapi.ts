import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerDocumentOptions, SwaggerModule } from '@nestjs/swagger';
import { createSchema } from 'zod-openapi';

const config = new DocumentBuilder()
  .setTitle('lionsmane')
  .setDescription('The lionsmane RSS reader API description')
  .setVersion('1.0')
  .setOpenAPIVersion('3.1.0')
  .addTag('lionsmane')
  .addGlobalResponse({
    status: 500,
    description: 'Internal server error',
  })
  .addGlobalResponse({
    status: 401,
    description: 'Unauthorized error',
  })
  .build();

const documentOptions: SwaggerDocumentOptions = {
  standardSchemaConverter: (schema, { schemaType }) => {
    const converted = createSchema(schema as never, {
      io: schemaType,
      openapiVersion: '3.1.0',
    });
    return { schema: converted.schema, components: converted.components };
  },
};

/** Single source of truth for the OpenAPI document, shared by the server and `pnpm openapi:emit`. */
export function createOpenApiDocument(app: INestApplication) {
  return SwaggerModule.createDocument(app, config, documentOptions);
}
