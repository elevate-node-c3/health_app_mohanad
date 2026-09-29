# Detailed API Endpoint Documentation

This document describes the API contract as implemented in the current NestJS project, including route paths, authentication, body/query requirements, and validation rules derived from the actual DTOs and controller methods.

## 1. API conventions and security

### Authentication

The app uses a custom `authenticationGuard` that checks the `Authorization` header and validates the JWT against Redis and configured secrets.

- Header expected: `Authorization: Bearer <token>`
- The guard resolves the user from the JWT and attaches it to `req.user` and `req.decoded`.
- Some routes also rely on `AuthorizationGuard` and role metadata.

### Role values

The app currently uses these roles:

- `user`
- `admin`
- `doctor`
- `guest`

Source: `src/common/enum/user.Role.enum.ts`

### Password validation rule

The password regex used in auth DTOs is:

```text
^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$
```

This means:

- minimum 8 characters
- at least 1 letter
- at least 1 number
- at least 1 special character

### Phone validation rule

The phone regex used in registration DTOs is:

```text
^01[0125][0-9]{8}$
```

This matches Egyptian mobile number format such as `01123456789`.

### OTP validation rule

OTP is defined as a 5-digit string:

```text
@Length(5, 5)
```

---

## 2. Base application

### GET /

- Route: `/`
- Controller: `AppController`
- Auth: No
- Request: None
- Response: plain string
- Notes: default app welcome endpoint

---

## 3. Auth module

Controller file: `src/module/auth/auth.controller.ts`

### 3.1 POST /auth

Register a new user.

- Method: `POST`
- Path: `/auth`
- Auth: No
- Controller method: `signUp()`
- Validation: `ValidationPipe` is active

Request body schema: `signUpDto`

| Field              | Type   | Required | Validation rules                                                               |
| ------------------ | ------ | -------- | ------------------------------------------------------------------------------ |
| `firstName`        | string | Yes      | `@IsNotEmpty()`, `@IsString()`                                                 |
| `lastName`         | string | Yes      | `@IsNotEmpty()`, `@IsString()`                                                 |
| `password`         | string | Yes      | `@Matches(...)`, min 8, must include letter + number + special char            |
| `confirm_password` | string | Yes      | `@IsNotEmpty()`, custom `MatchPassword` validator checks it matches `password` |
| `email`            | string | Yes      | `@IsEmail()`, `@IsNotEmpty()`                                                  |
| `gender`           | enum   | Optional | `@IsEnum(userGenderEnum)`, only `male` or `female`                             |
| `phone`            | string | Optional | `@Matches(^01[0125][0-9]{8}$)` when provided                                   |

Example JSON:

```json
{
  "firstName": "Ahmed",
  "lastName": "Ali",
  "password": "Pass123!",
  "confirm_password": "Pass123!",
  "email": "ahmed@example.com",
  "gender": "male",
  "phone": "01123456789"
}
```

Expected behavior:

- Creates a user record.
- Hashes password via security service.
- Sends email message and/or OTP flow as part of registration logic.

---

### 3.2 GET /auth

Sign in user.

- Method: `GET`
- Path: `/auth`
- Auth: No
- Controller method: `signIn()`
- Validation: `ValidationPipe` is active
- Important note: this is implemented as `GET` but receives a body payload, which is not the standard REST pattern.

Request body schema: `signInDto`

| Field      | Type   | Required | Validation rules                         |
| ---------- | ------ | -------- | ---------------------------------------- |
| `email`    | string | Yes      | `@IsEmail()`, `@IsNotEmpty()`            |
| `password` | string | Yes      | `@Matches(...)`, must be strong password |

Example JSON:

```json
{
  "email": "ahmed@example.com",
  "password": "Pass123!"
}
```

Expected response:

- Returns access token and refresh token
- Emits notification event for sign-in alert

---

### 3.3 GET /auth/forget-password

Send a reset-password OTP to the user email.

- Method: `GET`
- Path: `/auth/forget-password`
- Auth: No
- Controller method: `forgetPassword()`
- Validation: `@Body('email', ValidationPipe)`

Request body:

```json
{
  "email": "ahmed@example.com"
}
```

Validation rules:

| Field   | Type   | Required | Validation                    |
| ------- | ------ | -------- | ----------------------------- |
| `email` | string | Yes      | `@IsEmail()`, `@IsNotEmpty()` |

Expected response:

- Generates an OTP and stores it in Redis
- Sends a notification event via message bus

---

### 3.4 PUT /auth/reset-password

Reset the user password after OTP verification.

- Method: `PUT`
- Path: `/auth/reset-password`
- Auth: No
- Controller method: `resetPassword()`
- Validation: `ValidationPipe` on body

Request body schema: `resetPasswordDTO`

| Field                | Type   | Required | Validation                                                              |
| -------------------- | ------ | -------- | ----------------------------------------------------------------------- |
| `email`              | string | Yes      | `@IsEmail()`, `@IsNotEmpty()`                                           |
| `otp`                | string | Yes      | `@Length(5, 5)`, `@IsNotEmpty()`                                        |
| `newPassword`        | string | Yes      | `@Matches(...)` strong password regex                                   |
| `confirmNewPassword` | string | Yes      | custom `MatchPassword` validation validates equality with `newPassword` |

Example JSON:

```json
{
  "email": "ahmed@example.com",
  "otp": "12345",
  "newPassword": "NewPass123!",
  "confirmNewPassword": "NewPass123!"
}
```

Expected behavior:

- Validates OTP from Redis
- Prevents reusing the current password
- Updates user password and credentials timestamp

---

### 3.5 GET /auth/resend-otp

Resend OTP for an email.

- Method: `GET`
- Path: `/auth/resend-otp`
- Auth: No
- Controller method: `resendOTP()`
- Validation: `@Body('email', ValidationPipe)`

Request body:

```json
{
  "email": "ahmed@example.com"
}
```

Validation rules:

| Field   | Type   | Required | Validation                    |
| ------- | ------ | -------- | ----------------------------- |
| `email` | string | Yes      | `@IsEmail()`, `@IsNotEmpty()` |

---

### 3.6 GET /auth/confirm-otp

Confirm user OTP during signup or password reset.

- Method: `GET`
- Path: `/auth/confirm-otp`
- Auth: No
- Controller method: `confirmOTP()`
- Validation: `ValidationPipe`

Request body schema: `confirmOtpDto`

| Field   | Type   | Required | Validation                       |
| ------- | ------ | -------- | -------------------------------- |
| `email` | string | Yes      | `@IsEmail()`, `@IsNotEmpty()`    |
| `otp`   | string | Yes      | `@Length(5, 5)`, `@IsNotEmpty()` |

Example JSON:

```json
{
  "email": "ahmed@example.com",
  "otp": "12345"
}
```

Expected behavior:

- Validates OTP in Redis
- Activates user if successful
- Returns JWT tokens

---

### 3.7 GET /auth/guest

Creates guest access flow.

- Method: `GET`
- Path: `/auth/guest`
- Auth: No
- Controller method: `guestAccess()`
- Request: none
- Response: guest sign-in flow result from `AuthServices.signInAsGuest()`

---

### 3.8 GET /auth/sign-up/guest

Register guest user with authentication guard.

- Method: `GET`
- Path: `/auth/sign-up/guest`
- Auth: Required (`authenticationGuard`)
- Controller method: `sigUpGuest()`
- Validation: `ValidationPipe`

Request body schema: `signUpGuest`

| Field              | Type   | Required | Validation                     |
| ------------------ | ------ | -------- | ------------------------------ |
| `firstName`        | string | Yes      | `@IsNotEmpty()`, `@IsString()` |
| `lastName`         | string | Yes      | `@IsNotEmpty()`, `@IsString()` |
| `password`         | string | Yes      | strong password regex          |
| `confirm_password` | string | Yes      | custom equality validation     |
| `email`            | string | Yes      | `@IsEmail()`, `@IsNotEmpty()`  |
| `gender`           | enum   | Optional | `@IsEnum(userGenderEnum)`      |
| `phone`            | string | Optional | phone regex if provided        |
| `token`            | object | Yes      | typed as `tokenDecode`         |

---

### 3.9 GET /auth/Refresh

Refresh the token for an authenticated user.

- Method: `GET`
- Path: `/auth/Refresh`
- Auth: Required (`authenticationGuard`)
- Controller method: `refreshToken()`
- Request: uses `req.user` and `req.decoded` from the guard
- Response: refreshed JWT token pair from auth service

---

## 4. Catalogue module

Controller file: `src/module/catalogue/catalogue.controller.ts`

### 4.1 GET /catalogue/home

- Method: `GET`
- Path: `/catalogue/home`
- Auth: Required (`authenticationGuard`)
- Request: authenticated user injected via custom `@User()` decorator
- Response: home catalogue data from `CatalogueService.getHome(user)`

---

### 4.2 GET /catalogue/favorites/:doctorId

- Method: `GET`
- Path: `/catalogue/favorites/:doctorId`
- Auth: Required (`authenticationGuard` + `AuthorizationGuard`)
- Role restriction: `@accessRolesMetaDate([userRole.user])`
- Route params:
  - `doctorId` (string) from URL
- Query params:
  - `flag` (string) from `@Query()`
- Validation: none enforced in controller or DTO for these values

Example:

```http
GET /catalogue/favorites/123e4567-e89b-12d3-a456-426614174000?flag=true
```

Notes:

- This route is intended to add/remove or manage favorite doctor records.
- It is not strongly typed with a DTO.

---

### 4.3 GET /catalogue/articles

- Method: `GET`
- Path: `/catalogue/articles`
- Auth: No
- Request: none
- Response: list of articles from `CatalogueService.getArticles()`

---

### 4.4 GET /catalogue/articles/:articleId

- Method: `GET`
- Path: `/catalogue/articles/:articleId`
- Auth: No
- Request param:
  - `articleId` (string)
- Response: article details from `getArticleById(articleId)`

---

### 4.5 GET /catalogue/search

- Method: `GET`
- Path: `/catalogue/search`
- Auth: Required (`authenticationGuard`)
- Query param:
  - `searchTerm` (string)
- Request example:

```http
GET /catalogue/search?searchTerm=cardiology
```

Notes:

- No strong validation is applied to the search term.
- The route passes the authenticated user and search term to `CatalogueService.search(user, searchTerm)`.

---

## 5. Assistant module

Controller: `src/module/assistant/assistant.controller.ts`

Base path: `/assistant`

### DTO state

- `CreateAssistantDto` is empty
- `UpdateAssistantDto` is a `PartialType(CreateAssistantDto)`

Therefore, no strong validation is defined at the DTO level.

| Method | Path             | Auth | Body/params                    |
| ------ | ---------------- | ---- | ------------------------------ |
| POST   | `/assistant`     | No   | `CreateAssistantDto`           |
| GET    | `/assistant`     | No   | none                           |
| GET    | `/assistant/:id` | No   | `id` path param as string      |
| PATCH  | `/assistant/:id` | No   | `id` path param + partial body |
| DELETE | `/assistant/:id` | No   | `id` path param                |

---

## 6. Availability module

Controller: `src/module/availability/availability.controller.ts`

Base path: `/availability`

### DTO state

- `CreateAvailabilityDto` is empty
- `UpdateAvailabilityDto` extends `PartialType(CreateAvailabilityDto)`

Therefore, no field-level validation is currently defined.

| Method | Path                | Auth | Body/params                |
| ------ | ------------------- | ---- | -------------------------- |
| POST   | `/availability`     | No   | `CreateAvailabilityDto`    |
| GET    | `/availability`     | No   | none                       |
| GET    | `/availability/:id` | No   | `id` path param            |
| PATCH  | `/availability/:id` | No   | `id` + partial update body |
| DELETE | `/availability/:id` | No   | `id` path param            |

---

## 7. Booking module

Controller: `src/module/booking/booking.controller.ts`

Base path: `/booking`

### DTO state

- `CreateBookingDto` is empty
- `UpdateBookingDto` extends `PartialType(CreateBookingDto)`

| Method | Path           | Auth | Body/params                |
| ------ | -------------- | ---- | -------------------------- |
| POST   | `/booking`     | No   | `CreateBookingDto`         |
| GET    | `/booking`     | No   | none                       |
| GET    | `/booking/:id` | No   | `id` path param            |
| PATCH  | `/booking/:id` | No   | `id` + partial update body |
| DELETE | `/booking/:id` | No   | `id` path param            |

---

## 8. Payment module

Controller: `src/module/payment/payment.controller.ts`

Base path: `/payment`

### DTO state

- `CreatePaymentDto` is empty
- `UpdatePaymentDto` extends `PartialType(CreatePaymentDto)`

| Method | Path           | Auth | Body/params                |
| ------ | -------------- | ---- | -------------------------- |
| POST   | `/payment`     | No   | `CreatePaymentDto`         |
| GET    | `/payment`     | No   | none                       |
| GET    | `/payment/:id` | No   | `id` path param            |
| PATCH  | `/payment/:id` | No   | `id` + partial update body |
| DELETE | `/payment/:id` | No   | `id` path param            |

---

## 9. Message-based consumers

These are not HTTP endpoints; they are event consumers registered via NestJS microservices.

### 9.1 Email consumer

- File: `src/module/notification/email/email.consumer.ts`
- Event pattern: `notificationEnum.email`
- Input type: `emailPayload`
- Description: Sends email notifications

### 9.2 Cache consumer

- File: `src/module/notification/cache/cache.consumer.ts`
- Event pattern: `notificationEnum.catalogueSet`
- Input: `Doctor[]`
- Description: Caches doctor catalogue payloads
- Event pattern: `doctor-catalogue`
- Input: `any[]`
- Description: Caches article catalog data

---

## 10. Notable implementation issues to fix

These routes are currently implemented in a way that is not ideal for a production-grade API:

1. Several auth endpoints use `GET` with body payloads instead of `POST`/`PUT`.
2. `forgetPassword`, `resendOTP`, and `confirmOTP` are not following standard REST semantics.
3. The `catalogue/favorites/:doctorId` route lacks DTO validation for `doctorId` and `flag`.
4. Several CRUD controllers have empty DTOs and therefore no field validation at all.
5. `AuthorizationGuard` uses a metadata key mismatch with `accessRolesMetaDate` because it reads `access-role` while the decorator sets `accessRoles`.

---

## 11. Summary of required field validation

### Strongly validated requests

Auth flows contain the strongest validation rules:

- password must satisfy strong complexity requirements
- email must be valid
- OTP must be exactly 5 characters
- phone must match Egyptian mobile format when provided
- confirm password must equal password

### Weakly or not validated requests

These routes currently do not use typed validation properly:

- catalogue favorite route
- assistant CRUD routes
- availability CRUD routes
- booking CRUD routes
- payment CRUD routes

They are structurally implemented but their request bodies are not strongly validated at runtime because the DTOs are empty or absent.

---

## 12. Recommended next steps

For a production-safe API contract, the following should be implemented next:

- convert auth `GET` endpoints to `POST` or `PUT` where body payloads are used
- create concrete DTOs for assistant, availability, booking, and payment
- validate all route params and query params explicitly
- standardize the route naming and response schema
- align metadata key names for authorization guard

This documentation reflects the code exactly as currently written and is intended as a technical reference for the existing implementation.
