import { TypeOrmModule } from '@nestjs/typeorm';
import { Users } from '../../database/models/users.model.js';
import { Doctor } from '../../database/models/doctor.model.js';
import { revokeToken } from '../../database/models/revokeToken.model.js';
import { Clinic } from '../../database/models/clinic.model.js';
import { consultants } from '../../database/models/consultants.model.js';
import { Rating } from '../../database/models/rating.model.js';
import { Articles } from '../../database/models/articles.model.js';
import { Appointment } from '../../database/models/appointments.model.js';
import { Favorites } from '../../database/models/favorites.model.js';
import { Notifications } from '../../database/models/notifications.model.js';
import { PaymentCard } from '../../database/models/paymentCard.model.js';
import { Schedule } from '../../database/models/schedule.model.js';
import { Search } from '../../database/models/search.model.js';
import { Specialty } from '../../database/models/specialty.model.js';
import { Transactions } from '../../database/models/transactions.model.js';
import { Prescribtion } from '../../database/models/prescribtion.model.js';
import { Question } from '../../database/models/question.model.js';
import { Chat } from '../../database/models/chat.model.js';
import { Messages } from '../../database/models/messages.model.js';
import { Responses } from '../../database/models/responses.model.js';
import { PendingTransaction } from '../../database/models/pendingTransactions.model.js';
import { ConfigModule, ConfigService } from '@nestjs/config';

export const typeormFactory = () =>
  TypeOrmModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      type: config.get<string>('DATABASE_TYPE') as any,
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
        Appointment,
        Favorites,
        Notifications,
        PaymentCard,
        Schedule,
        Search,
        Specialty,
        Transactions,
        Prescribtion,
        Question,
        Chat,
        Messages,
        Responses,
        PendingTransaction,
      ],
      logging: ['error'],
      synchronize: true,
    }),
  });
