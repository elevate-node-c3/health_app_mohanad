# Database Models

This guide describes the TypeORM entities currently registered by `src/common/factories/tyoeorm.factory.ts`. It documents implemented columns and relation decorators, including known mismatches between relation sides. It is a code-level schema reference, not a proposal for an idealized schema.

The database type is selected through configuration. Entities use UUIDs, enums, dates, and PostgreSQL-style `varchar[]` columns. The TypeORM factory currently enables `synchronize: true`, so entity changes may be applied directly to the configured database at startup.

## Entity Catalog

| Entity          | Model file               | Purpose                                                 |
| --------------- | ------------------------ | ------------------------------------------------------- |
| `Users`         | `users.model.ts`         | User accounts and user-owned records                    |
| `Doctor`        | `doctor.model.ts`        | Doctor profile and ratings/favorites/clinic links       |
| `Clinic`        | `clinic.model.ts`        | Clinic details and consultant assignments               |
| `consultants`   | `consultants.model.ts`   | Doctor-clinic assignment and schedules                  |
| `Schedule`      | `schedule.model.ts`      | Consultant availability and appointments                |
| `Appointment`   | `appointments.model.ts`  | Booked appointment data                                 |
| `Transactions`  | `transactions.model.ts`  | Payment transaction data                                |
| `Prescribtion`  | `prescribtion.model.ts`  | Prescription URL and doctor/user/appointment references |
| `Question`      | `question.model.ts`      | User question with specialty and demographic details    |
| `Specialty`     | `specialty.model.ts`     | Specialty catalog                                       |
| `Rating`        | `rating.model.ts`        | User rating and review for a doctor                     |
| `Favorites`     | `favorites.model.ts`     | User's saved doctors                                    |
| `Search`        | `search.model.ts`        | User search history                                     |
| `revokeToken`   | `revokeToken.model.ts`   | Revoked token records                                   |
| `PaymentCard`   | `paymentCard.model.ts`   | Stored payment-provider card references                 |
| `Notifications` | `notifications.model.ts` | User notifications                                      |
| `Articles`      | `articles.model.ts`      | Published article content                               |

All models use `@Entity()` without an explicit table name, so table naming follows TypeORM's configured/default naming strategy.

## Entity Fields

Types below are TypeScript types followed by the declared TypeORM column type. Relation properties are listed separately from scalar columns.

### `Users` (`users.model.ts`)

| Field                               | Type / column                                | Notes                |
| ----------------------------------- | -------------------------------------------- | -------------------- |
| `id`                                | `string` / generated UUID                    | Primary key          |
| `firstName`, `lastName`, `password` | `string` / nullable `varchar`                | Account fields       |
| `email`, `phone`                    | `string` / nullable unique `varchar`         | Unique when non-null |
| `role`                              | `userTypes` / nullable enum                  | Defaults to `user`   |
| `gender`                            | `userGenderType` / nullable enum             | Defaults to `male`   |
| `active`                            | `boolean` / nullable boolean                 | Defaults to `true`   |
| `timestamp`                         | `Date` / create-date column                  | Generated on insert  |
| `credentials`                       | `Date` / nullable `date`                     |                      |
| `fcm`                               | `string \| null` / nullable unique `varchar` | Push token           |

One-to-many relations: `PaymentCard`, `Favorites`, `Notifications`, `Transactions`, `Search`, `revokeToken`, and `Rating`. `Question` and `Prescribtion` each declare a many-to-one relation to `Users`, but `Users` has no inverse collection for either.

### `Doctor` (`doctor.model.ts`)

| Field                                                            | Type / column                         | Notes                                   |
| ---------------------------------------------------------------- | ------------------------------------- | --------------------------------------- |
| `id`                                                             | `string` / generated UUID             | Primary key                             |
| `name`, `photo`, `title`, `area`, `university`, `subSpecialties` | `string` / `varchar`                  |                                         |
| `specialty`                                                      | `doctorSpecialtyType` / nullable enum | Scalar enum, not a `Specialty` relation |
| `verified`                                                       | `boolean` / boolean                   | Defaults to `false`                     |
| `years_of_experience`, `number_of_patients`                      | `number` / `int`                      |                                         |
| `defaultClinicId`                                                | `string \| null` / nullable UUID      | Join column for `default_clinic`        |
| `defaultConsultantId`                                            | `string \| null` / nullable UUID      | Scalar reference; no relation decorator |
| `avg_rating`                                                     | `number` / `decimal(3,2)`             |                                         |
| `gender`                                                         | `userGenderEnum` / enum               | Defaults to `male`                      |

Relations: many-to-one `default_clinic` to `Clinic`; one-to-many `consultants`, `Rating`, and `Favorites`.

### `Clinic` (`clinic.model.ts`)

| Field                                                        | Type / column                    | Notes                    |
| ------------------------------------------------------------ | -------------------------------- | ------------------------ |
| `id`                                                         | `string` / generated UUID        | Primary key              |
| `name`, `government`, `city`, `location`, `consultation_fee` | `string` / `varchar`             | Fee is stored as text    |
| `schedule`                                                   | `clinicSchedule[]` / `varchar[]` | Declared default is `{}` |
| `clinicType`                                                 | `clinicType` / enum              | Defaults to `clinic`     |
| `active`                                                     | `boolean` / boolean              |                          |

One-to-many relation: `consultants`.

### `consultants` (`consultants.model.ts`)

| Field                  | Type / column             | Notes                                  |
| ---------------------- | ------------------------- | -------------------------------------- |
| `id`                   | `string` / generated UUID | Primary key                            |
| `doctorId`, `clinicId` | `string` / UUID           | Join columns for `doctor` and `clinic` |
| `active`               | `boolean` / boolean       | Defaults to `true`                     |
| `fee`                  | `number` / `decimal`      |                                        |

Relations: many-to-one `Doctor` and `Clinic`; one-to-many `Schedule`.

### `Schedule` (`schedule.model.ts`)

| Field                  | Type / column                           | Notes                                  |
| ---------------------- | --------------------------------------- | -------------------------------------- |
| `id`                   | `string` / generated UUID               | Primary key                            |
| `consultantId`         | `string` / `varchar`                    | Join column for `consultant`           |
| `hour`                 | `Date` / `date`                         |                                        |
| `period`               | `schedulePeriodEnum` / enum declaration | Uses `type: String` with the enum      |
| `clinicId`, `doctorId` | `string` / `varchar`                    | Scalar IDs without relation decorators |

Relations: many-to-one `consultants`; one-to-many `Appointment`.

### `Appointment` (`appointments.model.ts`)

| Field             | Type / column                   | Notes                                                  |
| ----------------- | ------------------------------- | ------------------------------------------------------ |
| `id`              | `string` / generated UUID       | Primary key                                            |
| `UserId`          | `string` / UUID                 | Scalar user ID; no relation decorator                  |
| `date`            | `Date` / `date`                 |                                                        |
| `scheduleId`      | `string` / `varchar`            | Join column for `schedule`                             |
| `status`          | `appointmentStatusEnum` / enum  | Defaults to `pending`                                  |
| `doctorId`        | `string` / UUID                 | Scalar doctor ID; no relation decorator                |
| `transactionId`   | `string` / relation join column | Owning side of the one-to-one `transaction` relation   |
| `presecribtionId` | `string` / relation join column | Declared for `presecribtion`; see mapping caveat below |

Relations: many-to-one `Schedule`; one-to-one `Transactions` via `transaction`. The `schedule` property is typed as `Schedule[]` despite being many-to-one.

### `Transactions` (`transactions.model.ts`)

| Field                                           | Type / column                    | Notes                                                            |
| ----------------------------------------------- | -------------------------------- | ---------------------------------------------------------------- |
| `id`                                            | `string` / generated UUID        | Primary key                                                      |
| `userId`, `doctorId`, `cardId`, `transactionId` | `string` / UUID                  | Only `userId` has a relation decorator                           |
| `amount`, `status`                              | `string` / `varchar`             | `status` defaults to `pending`                                   |
| `appointmentID`                                 | `string \| null` / nullable UUID | Scalar column, separate from the `appointment` relation metadata |
| `date`                                          | `Date` / `date`                  |                                                                  |

Relations: many-to-one `Users`; one-to-one inverse relation to `Appointment`. `cardId` does not declare a relation to `PaymentCard`.

### `Prescribtion` (`prescribtion.model.ts`)

| Field                                 | Type / column             | Notes                                        |
| ------------------------------------- | ------------------------- | -------------------------------------------- |
| `id`                                  | `string` / generated UUID | Primary key                                  |
| `doctorId`, `userId`, `appointmentId` | `string` / UUID           | Join columns for the relations below         |
| `presecribtion_url`                   | `string` / `varchar`      | Field spelling matches the current interface |

Relations: many-to-one `Doctor`, `Users`, and `Appointment`.

### `Question` (`question.model.ts`)

| Field                         | Type / column             | Notes                                        |
| ----------------------------- | ------------------------- | -------------------------------------------- |
| `id`                          | `string` / generated UUID | Primary key                                  |
| `specialityId`, `userId`      | `string` / UUID           | Join columns for `speciality` and `user`     |
| `concern`, `medical_symptons` | `string` / `text`         | Field spelling matches the current interface |
| `gender`                      | `userGenderEnum` / enum   |                                              |
| `age`                         | `number` / `int`          |                                              |

Relations: many-to-one `Specialty` and `Users`.

### `Specialty` (`specialty.model.ts`)

| Field            | Type / column             | Notes       |
| ---------------- | ------------------------- | ----------- |
| `id`             | `string` / generated UUID | Primary key |
| `specialty_name` | `string` / `varchar`      |             |

The model declares a one-to-many `doctors` relation. Its inverse property currently points to `Doctor.specialty`, which is an enum column rather than a relation; see mapping caveats.

### `Rating` (`rating.model.ts`)

| Field                | Type / column             | Notes                                |
| -------------------- | ------------------------- | ------------------------------------ |
| `id`                 | `string` / generated UUID | Primary key                          |
| `userId`, `doctorId` | `string` / UUID           | Join columns for `user` and `doctor` |
| `rating`             | `number` / `int`          |                                      |
| `review`             | `string` / `varchar`      |                                      |

Relations: many-to-one `Users` and `Doctor`.

### `Favorites` (`favorites.model.ts`)

| Field                | Type / column             | Notes                                |
| -------------------- | ------------------------- | ------------------------------------ |
| `id`                 | `string` / generated UUID | Primary key                          |
| `deletedAt`          | `Date` / `date`           |                                      |
| `userId`, `doctorId` | `string` / UUID           | Join columns for `user` and `doctor` |

Relations: many-to-one `Users` and `Doctor`.

### `Search` (`search.model.ts`)

| Field       | Type / column             | Notes                  |
| ----------- | ------------------------- | ---------------------- |
| `id`        | `string` / generated UUID | Primary key            |
| `query`     | `string` / `varchar`      |                        |
| `timestamp` | `Date` / `date`           |                        |
| `userId`    | `string` / UUID           | Join column for `user` |

Relation: many-to-one `Users`.

### `revokeToken` (`revokeToken.model.ts`)

| Field       | Type / column             | Notes                  |
| ----------- | ------------------------- | ---------------------- |
| `id`        | `string` / generated UUID | Primary key            |
| `userId`    | `string` / UUID           | Join column for `user` |
| `token`     | `string` / `varchar`      |                        |
| `expiresIn` | `Date` / `date`           |                        |

Relation: many-to-one `Users`. No `onDelete: 'CASCADE'` option is declared in this model.

### `PaymentCard` (`paymentCard.model.ts`)

| Field                                                                                                | Type / column                              | Notes                  |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------ | ---------------------- |
| `id`                                                                                                 | `string` / generated UUID                  | Primary key            |
| `brand`, `expMonth`, `expYear`, `last4`, `provider`, `providerCustomerId`, `providerPaymentMethodId` | `string` / `varchar`                       | Provider/card metadata |
| `cardholderName`                                                                                     | `string \| undefined` / nullable `varchar` | Optional               |
| `createdAt`, `updatedAt`                                                                             | `Date` / `date`                            |                        |
| `userId`                                                                                             | `string` / UUID                            | Join column for `user` |

Relation: many-to-one `Users`.

### `Notifications` (`notifications.model.ts`)

| Field       | Type / column             | Notes                  |
| ----------- | ------------------------- | ---------------------- |
| `id`        | `string` / generated UUID | Primary key            |
| `title`     | `string` / `varchar`      |                        |
| `content`   | `string` / `text`         |                        |
| `userId`    | `string` / UUID           | Join column for `user` |
| `timestamp` | `Date` / `date`           |                        |

Relation: many-to-one `Users`.

### `Articles` (`articles.model.ts`)

| Field              | Type / column             | Notes       |
| ------------------ | ------------------------- | ----------- |
| `id`               | `string` / generated UUID | Primary key |
| `title`, `content` | `string` / `varchar`      |             |
| `publishDate`      | `Date` / `date`           |             |
| `published`        | `boolean` / `boolean`     |             |

No relations are declared.

## Relationship Summary

```mermaid
erDiagram
    Users ||--o{ PaymentCard : owns
    Users ||--o{ Favorites : saves
    Users ||--o{ Notifications : receives
    Users ||--o{ Transactions : makes
    Users ||--o{ Search : performs
    Users ||--o{ revokeToken : has
    Users ||--o{ Rating : writes
    Users ||--o{ Question : asks
    Users ||--o{ Prescribtion : receives
    Doctor ||--o{ consultants : assigned
    Clinic ||--o{ consultants : hosts
    consultants ||--o{ Schedule : defines
    Schedule ||--o{ Appointment : contains
    Doctor ||--o{ Rating : receives
    Doctor ||--o{ Favorites : saved
    Doctor ||--o{ Prescribtion : writes
    Specialty ||--o{ Question : categorizes
    Appointment ||--o{ Prescribtion : associated
    Appointment ||--o| Transactions : charged_by
```

The diagram summarizes relation decorators on the owning entities. Scalar ID columns without relation decorators are not shown. In particular, `Appointment.UserId`, `Appointment.doctorId`, `Schedule.clinicId`, `Schedule.doctorId`, and `Transactions.cardId` are not TypeORM relations in the current models.

## Mapping Caveats

- `Doctor.specialty` is an enum column, but `Specialty.doctors` declares a one-to-many inverse relation to it. This is not a valid matching relation pair. `Question.speciality` separately does declare a many-to-one relation to `Specialty`.
- `Appointment.presecribtion` is declared as a one-to-one relation targeting `Transactions`, while `Prescribtion.appointment` declares a many-to-one relation to `Appointment`. The two decorators do not form a matching inverse pair; the Appointment-side target and cardinality should be corrected in the model before relying on eager or joined prescription loading.
- `Schedule.consultant` and `revokeToken.user` use inverse callbacks that point to scalar IDs (`consultants.id` and `Users.id`) rather than the corresponding relation properties (`consultants.schedules` and `Users.RevokeTokens`).
- `Appointment.schedule` is typed as `Schedule[]` although its decorator is `ManyToOne` and should represent one schedule.
- IDs such as `Appointment.UserId`, `Appointment.doctorId`, `Schedule.clinicId`, `Schedule.doctorId`, `Doctor.defaultConsultantId`, `Transactions.cardId`, and `Transactions.appointmentID` are scalar columns/references unless a relation is explicitly listed above.
- Property names retain existing spellings and casing (`consultants`, `UserId`, `Prescribtion`, `presecribtion`, and `medical_symptons`) to match the source models.
