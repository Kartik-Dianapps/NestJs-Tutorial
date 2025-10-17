// database.module.ts
import { Global, Module } from '@nestjs/common';
import { Pool } from 'pg';
import { DatabaseService } from './database.service';
import { ConfigService } from '@nestjs/config';

const databasePoolFactory = async (configService: ConfigService) => {
  console.log('DB_HOST:', configService.get('DB_HOST'));
  console.log('DB_PORT:', configService.get('DB_PORT'));
  console.log('DB_USER:', configService.get('DB_USER'));
  console.log('DB_NAME:', configService.get('DB_NAME'));
  console.log(
    'DB_PASSWORD:',
    configService.get('DB_PASSWORD') ? '*****' : undefined,
  );

  return new Pool({
    user: configService.get('DB_USER'),
    host: configService.get('DB_HOST'),
    database: configService.get('DB_NAME'),
    password: configService.get('DB_PASSWORD'),
    port: Number(configService.get('DB_PORT')),
  });
};

@Global()
@Module({
  providers: [
    {
      provide: 'DATABASE_POOL',
      inject: [ConfigService],
      useFactory: databasePoolFactory,
    },
    DatabaseService,
  ],
  exports: ['DATABASE_POOL', DatabaseService],
})
export class DatabaseModule {}
