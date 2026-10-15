# Code Review & Architectural Evaluation — DOCURA (Project 2)

**Evaluated Entity:** Team Mohanad (`health_app_mohanad`)  
**Evaluator:** Principal Software Architect & Lead Backend Mentor  
**Date:** October 15, 2026  
**Status:** **REVISION REQUIRED** (Critical Architectural & Functional Gaps)  
**Standards Applied:** [`clean-code.md`](../../docs/standards/clean-code.md) · [`typescript.md`](../../docs/standards/typescript.md) · [`testing-jest.md`](../../docs/standards/testing-jest.md) · [`restful-api.md`](../../docs/standards/restful-api.md) · [DOCURA Requirements](../../docs/project-2-docura/requirements.md) · [Bootcamp Evaluation Rubric](https://developing-rumba-be2.notion.site/Elevate-Nodejs-Bootcamp-321a865666e2806f934cc3123376296c)

---

## 1. Executive Summary & Scorecard

Team Mohanad has laid out several building blocks for the DOCURA platform, including authentication with OTP, catalog services, Redis caching, and RabbitMQ microservice integration. However, the codebase suffers from severe architectural disconnects, unmounted modules, and incomplete core business requirements:

1. **Unmounted Core Modules & Empty Controller:** `BookingModule` and `AssistantModule` are completely missing from `AppModule.imports`. Furthermore, `src/module/booking/booking.controller.ts` is an empty class containing zero HTTP endpoints. As a result, the entire booking workflow is unreachable via the HTTP API.
2. **Zero Global HTTP Request Validation (`RS-301`, `CC-206`):** `src/main.ts` does not register `ValidationPipe`. Incoming HTTP payloads are never validated or sanitized by `class-validator`, exposing the API to malicious inputs and mass-assignment vulnerabilities.
3. **Missing Cancellation & Refund Domain:** Sprint 3's cancellation preview, cancellation execution, 24-hour cutoff policy, refund tracking, and reminder cancellation are entirely absent from the codebase.
4. **Hardcoded Credentials & Broker URL (`CC-702`):** `src/main.ts:13` hardcodes RabbitMQ credentials (`amqp://guest:guest@localhost:5672`) in source code.
5. **Absence of Concurrency Guards & Transactions:** Booking and payment confirmation do not execute within database transactions, lack pessimistic or optimistic locking, and do not track 10-minute slot holds.
6. **Superficial Test Suite (`JT-701`):** Only 8 test files exist, consisting almost entirely of NestJS CLI boilerplate (`expect(controller).toBeDefined()`). Zero business rules or domain invariants are tested.
7. **Missing Engineering Deliverables:** No `.env.example`, no Dockerfile/Docker Compose, no ESLint or Husky git hooks.

| Evaluation Dimension | Weight | Score | Verdict |
| :--- | :--- | :--- | :--- |
| **Clean Architecture & Modularity** | 25% | 55% | **Needs Remediation** (Modules unmounted in `AppModule`, empty controllers) |
| **Requirements & Business Rules** | 25% | 42% | **Deficient** (Booking endpoints missing, cancellation unbuilt, AI unmounted) |
| **Relational Concurrency & Money** | 20% | 35% | **Critical Gaps** (No DB transactions on payments, no slot holds, no concurrency locks) |
| **API Standards, Security & Validation** | 15% | 40% | **Critical Gaps** (No `ValidationPipe`, hardcoded broker URL, no global prefix) |
| **Testing & Quality Assurance** | 15% | 25% | **Deficient** (Only boilerplate `toBeDefined` tests, no business coverage) |
| **Total Deliverables Score** | 100% | **42.2%** | **15 / 35 (GRADE: D - Action Plan Required)** |

---

## 2. Requirements & Business Rules Coverage Matrix

| Sprint / Feature | Business Rule / Requirement | Status | Implementation Evidence | Architectural Assessment |
| :--- | :--- | :---: | :--- | :--- |
| **Sprint 1: Auth & OTP** | Email verification OTP & tokens | `✅` | `src/module/auth/` | Registration and OTP verification implemented |
| **Sprint 1: Guest Access** | Guest history promotion upon register | `⚠️` | Incomplete persistence | Partial intent tracking; lacks unified session promotion consumer |
| **Sprint 2: Catalog** | Doctor discovery, filtering & clinic catalog | `✅` | `src/module/catalogue/` | Doctor listing and availability schedules implemented |
| **Sprint 3: Slot Holds** | 10-minute hold reservation (BR-15, BR-16) | `❌` | `booking.service.ts:82` | No slot hold entity, no TTL expiration; hold is not persisted in DB |
| **Sprint 3: Concurrency** | Double-booking protection under race conditions | `❌` | `booking.service.ts:86-93` | Unprotected `findOne` followed by async notification; zero locking or unique constraint |
| **Sprint 3: Booking API** | HTTP Endpoints for booking flow | `❌` | `booking.controller.ts:16-18` | `BookingController` is completely EMPTY; 0 endpoints exposed |
| **Sprint 3: Payments & ACID**| Atomic payment & appointment creation | `❌` | `booking.service.ts:138-167` | Non-transactional sequential saves; partial failure corrupts state |
| **Sprint 3: Cancellation** | 24h cancellation boundary & refunds (BR-20, BR-21) | `❌` | Absent | Cancellation and refund logic is completely unbuilt |
| **Sprint 3: Reminders** | Cancel scheduled reminder on cancel (BR-32) | `❌` | Absent | No appointment cancellation event or reminder cancellation |
| **Sprint 4: AI Assistant** | Medical triage assistant & tools (Module 7.B) | `❌` | `assistant.provider.ts:24` | Raw Gemini API call with no system prompts, no tools, and unmounted module |
| **Sprint 4: AI Quota & Safety**| Token quota, rate limiting & retention purge | `❌` | Absent | No rate limiting, spend caps, or conversation retention purge |

---

## 3. Categorized Technical Findings

### 3.1. Critical Findings

#### CRIT-01 — `src/module/booking/booking.controller.ts:16-18` & `src/app.module.ts:18-27` — Functional Disconnect: Empty Controller & Unmounted Module
- **Offending Code (`booking.controller.ts`):**
  ```typescript
  @accessRolesMetaDate([userRole.user])
  @UseGuards(authenticationGuard,AuthorizationGuard)
  @Controller('booking')
  export class BookingController {
    constructor(private readonly bookingService: BookingService) {}
  }
  ```
- **Offending Code (`app.module.ts`):**
  ```typescript
  @Module({
    imports: [
      ConfigModule.forRoot({ ... }),
      typeormFactory(),
      authModule,
      emailModule,
      CatalogueModule,
      CacheModule,
      RedisModule,
      // BookingModule and AssistantModule are MISSING here!
    ],
  })
  ```
- **Architectural Defect:** `BookingModule` and `AssistantModule` are completely disconnected from the NestJS runtime. Even if `BookingModule` were imported, `BookingController` defines zero route handlers (`@Post`, `@Get`). Clients cannot hold slots, confirm appointments, or query bookings via HTTP.
- **Remediation:**
  1. Add endpoints to `BookingController`:
     ```typescript
     @Controller('api/v1/bookings')
     @UseGuards(AuthenticationGuard)
     export class BookingController {
       constructor(private readonly bookingService: BookingService) {}

       @Post('holds')
       async createHold(@Body() dto: CreateHoldDto, @CurrentUser() user: IUser) {
         return this.bookingService.createHold(dto, user);
       }

       @Post('confirm')
       async confirmBooking(@Body() dto: ConfirmBookingDto, @CurrentUser() user: IUser) {
         return this.bookingService.confirmBooking(dto, user);
       }

       @Post(':id/cancel')
       async cancelBooking(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: IUser) {
         return this.bookingService.cancelBooking(id, user);
       }
     }
     ```
  2. Mount `BookingModule` and `AssistantModule` in `AppModule.imports`.

---

#### CRIT-02 — `src/main.ts` — `RS-301` / `CC-206` (Critical): Missing Global Validation Pipe
- **Offending Code (`main.ts`):**
  ```typescript
  async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const config = app.get(ConfigService);
    // ZERO ValidationPipe registered!
    await app.listen(port ?? 3000);
  }
  ```
- **Architectural Defect:** In NestJS, `class-validator` annotations on DTOs (`@IsString()`, `@IsEmail()`, `@IsUUID()`) do nothing unless a `ValidationPipe` is enabled. Without `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))`, the entire API accepts arbitrary, unvalidated request payloads, exposing the application to mass-assignment and type-injection exploits.
- **Remediation:** In `src/main.ts`:
  ```typescript
  import { ValidationPipe } from '@nestjs/common';

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );
  ```

---

#### CRIT-03 — `src/module/booking/booking.service.ts:86-93` — `CC-507` (Critical): Severe Double-Booking Race Condition & Missing Slot Hold
- **Offending Code:**
  ```typescript
  let appointment = await this._appointmentRepo.findOne({
    date,
    scheduleId,
  });

  if (appointment)
    throw new BadRequestException('this appointment has been booked');

  // Then immediately emits notification without saving hold or appointment!
  this._notification.emit(notificationEnum.appointment, { ... });
  ```
- **Architectural Defect:**
  1. No hold entity is created with a 10-minute expiration timestamp (`expiresAt`).
  2. Checking `findOne` without a database lock or unique constraint is susceptible to race conditions. Two concurrent requests for the same slot will both read null, both proceed, and both attempt to pay.
- **Remediation:** Create a dedicated `SlotHoldEntity` with a PostgreSQL partial unique index on active holds and enforce atomic insertion inside a database transaction:
  ```typescript
  @Entity('slot_holds')
  @Index(['doctorId', 'clinicId', 'date', 'startTime'], {
    unique: true,
    where: `"status" = 'ACTIVE'`,
  })
  export class SlotHoldEntity { ... }
  ```

---

#### CRIT-04 — `src/module/booking/booking.service.ts:138-167` — `CC-504` (Critical): Non-Transactional Database Writes in Financial Flow
- **Offending Code:**
  ```typescript
  if (paymentIntent.status == 'succeeded') {
    const appointment = await this._appointmentRepo.save({ ... });
    const pendingTransaction = await this._pendingTransactionRepo.save({ ... });
    await this._transactionRepo.save({ ... });
    await this._cacheServices.deleteKey({ ... });
  }
  ```
- **Architectural Defect:** Writes across `appointments`, `pending_transactions`, and `transactions` occur in separate queries without an encompassing ACID transaction. If the server crashes or database connection drops between saving `pendingTransaction` and `transaction`, the database is left in a corrupted state with captured patient funds and missing appointment records.
- **Remediation:** Wrap all persistence mutations in a `DataSource.transaction()`:
  ```typescript
  await this.dataSource.transaction(async (manager) => {
    const appointment = await manager.save(AppointmentEntity, { ... });
    const pending = await manager.save(PendingTransactionEntity, { ... });
    await manager.save(TransactionEntity, { ... });
  });
  ```

---

#### CRIT-05 — `src/main.ts:13` — `CC-702` (Critical): Hardcoded Broker Credentials in Source Code
- **Offending Code:**
  ```typescript
  urls: ['amqp://guest:guest@localhost:5672'],
  ```
- **Architectural Defect:** Sensitive connection credentials and infrastructure topology are committed into Git history, violating the 12-Factor App config mandate and security hygiene standards.
- **Remediation:** Load from environment variables:
  ```typescript
  urls: [config.getOrThrow<string>('RABBITMQ_URL')],
  ```

---

### 3.2. Major Findings

#### MAJ-01 — `src/common/services/assistant/assistant.provider.ts:24-37` — Prompt Safety & Function Calling Missing in AI Module
- **Offending Code:**
  ```typescript
  const AIResponse = await this._ai.models.generateContent({
    model: this._model,
    contents: message,
    config: { maxOutputTokens: 800, httpOptions: { timeout: 30_000 } },
  });
  ```
- **Architectural Defect:** Raw user prompt is passed directly to Gemini without:
  1. A system instruction defining medical triage boundaries (preventing prescription and diagnosis).
  2. Language alignment rules (Arabic/English mirroring).
  3. Function tool definitions (`search_doctors`, `get_availability`, `get_my_appointments`, `get_policy`).
  4. Guest role restrictions.

#### MAJ-02 — `src/main.ts` — `RS-006` / `RS-001` / `RS-002` (Major): Missing API Version Prefix, Envelope Interceptor & Global Filter
- **Defects:**
  - No `app.setGlobalPrefix('api/v1')`: URLs lack API versioning (`RS-006`).
  - No `TransformInterceptor`: Success responses return ad-hoc objects rather than standard `{ success: true, data: ... }` envelope (`RS-001`).
  - No `HttpExceptionFilter`: Unhandled exceptions leak internal server error messages (`RS-002`, `CC-405`).

#### MAJ-03 — `src/module/booking/booking.service.ts:47` — Redundant & Malformed Dependency Injection
- **Offending Code:**
  ```typescript
  private readonly _prescriptionRepo: PrescribtionRepo,
  private readonly _: PaymentCardRepo,
  ```
- **Defect:** `PaymentCardRepo` is injected twice, with the second instance assigned to the identifier `_`.

#### MAJ-04 — Whole Repository — Deliverables Checklist Deficit:
- Missing `.env.example` in repo root.
- Missing Dockerfile and `docker-compose.yml`.
- Missing ESLint and Husky pre-commit hooks.

---

### 3.3. Minor Findings

#### MIN-01 — Typos in File Names, Identifiers & Imports (`CC-002`)
- `tyoeorm.factory.ts` (instead of `typeorm.factory.ts`)
- `prescribtion.repo.ts` (instead of `prescription.repo.ts`)
- `shedulePeriod.enum.ts` (instead of `schedulePeriod.enum.ts`)
- `email.templetes.ts` (instead of `email.templates.ts`)
- `accessRolesMetaDate` (instead of `accessRolesMetaData`)

---

## 4. Remediation Plan & Next Steps

1. **Phase 1: Bootstrapping & Security**
   - Register `ValidationPipe` with `whitelist: true`, `forbidNonWhitelisted: true`, and `transform: true` in `main.ts`.
   - Remove hardcoded RabbitMQ credentials from `main.ts` and read from `ConfigService`.
   - Set global prefix `api/v1`.
2. **Phase 2: Booking Module Completion**
   - Mount `BookingModule` in `AppModule.imports`.
   - Implement `BookingController` endpoints for hold creation, booking confirmation, and cancellation.
   - Introduce a `SlotHoldEntity` with a 10-minute TTL and partial unique index on active holds.
   - Wrap booking and payment confirmations inside `DataSource.transaction()`.
   - Implement Sprint 3 cancellation and refund policy with the 24-hour cutoff rule.
3. **Phase 3: AI Assistant Alignment**
   - Mount `AssistantModule` in `AppModule.imports`.
   - Provide system prompts prohibiting medical prescription/diagnosis.
   - Implement real tool definitions for catalog search, availability, and appointment lookup.
4. **Phase 4: Testing**
   - Replace boilerplate `expect(controller).toBeDefined()` tests with unit tests covering business rules, hold expirations, cancellation boundaries, and booking concurrency.
