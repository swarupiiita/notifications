import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import fs from 'fs';
import path from 'path';
import { Express } from 'express';

export function setupSwagger(app: Express): void {
  const swaggerPath = path.join(__dirname, '../openapi/openapi.yaml');
  const swaggerFile = fs.readFileSync(swaggerPath, 'utf8');
  const swaggerDocument = YAML.parse(swaggerFile);

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Alert Management API Docs',
  }));

  console.log('Swagger documentation available at /docs');
}
