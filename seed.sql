BEGIN;

-- 1) Specialties (10)
INSERT INTO "specialty" ("id", "specialty_name")
SELECT md5('seed:specialty:' || s.name)::uuid, s.name
FROM unnest(ARRAY[
  'Cardiology','Dermatology','Pediatrics','Orthopedics','Neurology',
  'Ophthalmology','ENT','Gynecology','Dentistry','Psychiatry'
]) AS s(name)
ON CONFLICT DO NOTHING;

-- 2) Clinics (12, across 12 governorates, fees both under and over 1000 EGP)
INSERT INTO "clinic" ("id","name","government","city","location","consultation_fee","active")
SELECT md5('seed:clinic:' || v.i)::uuid, v.name, v.gov, v.city, v.loc, v.fee, true
FROM (VALUES
  (1,'Al Shifa Clinic','Cairo','Nasr City','12 Abbas El Akkad St','500'),
  (2,'Nile Care Center','Giza','Dokki','45 Tahrir St','800'),
  (3,'Mediterranean Medical','Alexandria','Smouha','7 Fawzy Moaz St','1200'),
  (4,'South Valley Clinic','Sohag','Sohag City','Corniche Rd','300'),
  (5,'Assiut Health Hub','Assiut','Assiut City','El Gomhoria St','400'),
  (6,'Delta Medical Point','Dakahlia','Mansoura','El Galaa St','600'),
  (7,'Red Sea Clinic','Red Sea','Hurghada','Sheraton Rd','1500'),
  (8,'Qena Care','Qena','Qena City','El Hospital St','350'),
  (9,'Minya Medical Center','Minya','Minya City','Corniche El Nil','450'),
  (10,'Tanta Specialist Clinic','Gharbia','Tanta','El Bahr St','700'),
  (11,'Luxor Health','Luxor','Luxor City','Khaled Ibn El Walid St','900'),
  (12,'Aswan Medical Care','Aswan','Aswan City','Corniche Aswan','1100')
) AS v(i,name,gov,city,loc,fee)
ON CONFLICT DO NOTHING;

-- 3) Doctors (56) – default clinic cycles through the 12 clinics
INSERT INTO "doctor"
  ("id","name","photo","title","area","university","subSpecialties",
   "verified","years_of_experience","number_of_patients",
   "defaultClinicId","avg_rating","gender")
SELECT
  md5('seed:doctor:' || n)::uuid,
  'Dr. ' ||
    CASE WHEN n % 3 = 0
      THEN (ARRAY['Sara','Mona','Nour','Heba','Dina','Laila'])[1 + (n % 6)]
      ELSE (ARRAY['Ahmed','Mohamed','Omar','Youssef','Khaled','Mahmoud'])[1 + (n % 6)]
    END
    || ' ' ||
    (ARRAY['Hassan','Ibrahim','Mostafa','Said','Farouk','Nabil','Adel',
           'Gamal','Fathy','Salem','Reda','Zaki','Mansour','Helmy'])[1 + (n % 14)],
  'https://example.com/photos/doctor' || n || '.jpg',
  (ARRAY['Consultant','Specialist','Professor','Lecturer','Resident'])[1 + (n % 5)],
  c."city",
  (ARRAY['Cairo University','Ain Shams University','Alexandria University',
         'Assiut University','Mansoura University','Sohag University'])[1 + (n % 6)],
  'General ' || (ARRAY['Cardiology','Dermatology','Pediatrics','Orthopedics','Neurology',
                       'Ophthalmology','ENT','Gynecology','Dentistry','Psychiatry'])[1 + (n % 10)],
  (n % 4 <> 0),
  3 + (n % 25),
  100 + n * 37,
  c."id",
  0,
    (CASE WHEN n % 3 = 0 THEN 'female' ELSE 'male' END)::doctor_gender_enum
FROM generate_series(1, 56) AS n
JOIN "clinic" c ON c."id" = md5('seed:clinic:' || (((n - 1) % 12) + 1))::uuid
ON CONFLICT DO NOTHING;

-- 4a) Consultants: every doctor at their default clinic (fees 200–1400 EGP)
INSERT INTO "consultants" ("id","doctorId","clinicId","active","fee")
SELECT
  md5('seed:consultant:' || n || ':primary')::uuid,
  md5('seed:doctor:' || n)::uuid,
  md5('seed:clinic:' || (((n - 1) % 12) + 1))::uuid,
  true,
  200 + (n % 9) * 150
FROM generate_series(1, 56) AS n
ON CONFLICT DO NOTHING;

-- 4b) Doctors 1–8 also work at a second clinic (multi-clinic doctors)
INSERT INTO "consultants" ("id","doctorId","clinicId","active","fee")
SELECT
  md5('seed:consultant:' || n || ':secondary')::uuid,
  md5('seed:doctor:' || n)::uuid,
  md5('seed:clinic:' || ((n + 5) % 12 + 1))::uuid,
  true,
  300 + (n % 7) * 200
FROM generate_series(1, 8) AS n
ON CONFLICT DO NOTHING;

-- 5) Test users (20). Replace the password with a real bcrypt hash if you need to log in as them.
INSERT INTO "users" ("id","firstName","lastName","email","phone","password")
SELECT
  md5('seed:user:' || n)::uuid,
  'Test',
  'User' || n,
  'seed.user' || n || '@example.com',
  '0100000' || lpad(n::text, 4, '0'),
  'REPLACE_WITH_BCRYPT_HASH'
FROM generate_series(1, 20) AS n
ON CONFLICT DO NOTHING;

-- 6) Ratings: 3 per doctor, values 1–5
INSERT INTO "rating" ("id","userId","doctorId","rating","review")
SELECT
  md5('seed:rating:' || d || ':' || k)::uuid,
  md5('seed:user:' || ((d + k * 5) % 20 + 1))::uuid,
  md5('seed:doctor:' || d)::uuid,
  1 + ((d * 3 + k * 7) % 5),
  'Seed review ' || d || '-' || k
FROM generate_series(1, 56) AS d
CROSS JOIN generate_series(1, 3) AS k
ON CONFLICT DO NOTHING;

-- 7) Keep avg_rating consistent with the ratings above
UPDATE "doctor" dr
SET "avg_rating" = r.avg_r
FROM (
  SELECT "doctorId", ROUND(AVG("rating")::numeric, 2) AS avg_r
  FROM "rating"
  WHERE "review" LIKE 'Seed review %'
  GROUP BY "doctorId"
) r
WHERE dr."id" = r."doctorId";

-- 8) Articles
INSERT INTO "articles" ("id","title","content","publishDate","published")
SELECT
  md5('seed:article:' || n)::uuid,
  'Health Tip #' || n,
  'Sample article content number ' || n,
  current_date - n,
  (n % 2 = 1)
FROM generate_series(1, 6) AS n
ON CONFLICT DO NOTHING;

COMMIT;