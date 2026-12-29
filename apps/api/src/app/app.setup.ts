import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { API_GLOBAL_PREFIX } from '@strive/api-interfaces';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix(API_GLOBAL_PREFIX);
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
}
