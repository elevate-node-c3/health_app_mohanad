import { TypeOrmModule } from '@nestjs/typeorm';
import { Users } from '../../database/models/users.model.js';
import { Doctor } from '../../database/models/doctor.model.js';
import { revokeToken } from '../../database/models/revokeToken.model.js';
import { Clinic } from '../../database/models/clinic.model.js';
import { consultants } from '../../database/models/consultants.model.js';
import { Rating } from '../../database/models/rating.model.js';
import { Articles } from '../../database/models/articles.model.js';
import { ConfigModule, ConfigService } from '@nestjs/config';

export const typeormFactory = () =>
  TypeOrmModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      type: config.get<'postgres'>('DATABASE_TYPE') as any,
      username: config.get<string>('USER_NAME'),
      host: config.get<string>('DATABASE_HOST'),
      password: config.get<string>('DATABASE_PASSWORD'),
      port: Number(config.get<string>('DATABASE_PORT')),
      database: config.get<string>('DATABASE_NAME'),
      entities: [
        Users,
        Doctor,
        revokeToken,
        Clinic,
        consultants,
        Rating,
        Articles,
      ],
      logging: ['error'],
      synchronize: true,
    }),
  });
