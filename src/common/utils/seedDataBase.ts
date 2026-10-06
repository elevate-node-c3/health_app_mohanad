import { DataSource, type Repository } from 'typeorm';
import { Clinic } from '../../database/models/clinic.model.js';
import { consultants } from '../../database/models/consultants.model.js';
import { Doctor } from '../../database/models/doctor.model.js';
import { Rating } from '../../database/models/rating.model.js';
import { Specialty } from '../../database/models/specialty.model.js';
import { clinicEnum } from '../enum/clinic.enum.js';
import { doctorSpecialty } from '../enum/doctor.enum.js';
import { userGenderEnum } from '../enum/user.Role.enum.js';

export type SeedDoctor = {
  name: string;
  specialty: doctorSpecialty;
  government: string;
  city: string;
  area: string;
  photo: string;
  title: string;
  university: string;
  years_of_experience: number;
  number_of_patients: number;
  subSpecialties: string;
  verified: boolean;
  avg_rating: number;
  gender: userGenderEnum;
};

export type SeedClinic = {
  name: string;
  government: string;
  city: string;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  schedule: string[];
  consultation_fee: string;
  clinicType: clinicEnum;
  active: boolean;
};

export type SeedConsultant = {
  doctorName: string;
  clinicName: string;
  fee: number;
  schedule: string[];
  active: boolean;
};

export type SeedRating = {
  doctorName: string;
  rating: number;
  review: string;
};

export type SeedPlan = {
  clinics: SeedClinic[];
  doctors: SeedDoctor[];
  consultants: SeedConsultant[];
  ratings: SeedRating[];
};

const specialtyList: doctorSpecialty[] = [
  doctorSpecialty.Cardiology,
  doctorSpecialty.Dermatology,
  doctorSpecialty.Pediatrics,
  doctorSpecialty.Orthopedics,
  doctorSpecialty.Neurology,
  doctorSpecialty.Gastroenterology,
  doctorSpecialty.Ophthalmology,
  doctorSpecialty.Consultant,
  doctorSpecialty.Specialist,
  doctorSpecialty.Professor,
];

const governorates = [
  'Cairo',
  'Giza',
  'Alexandria',
  'Mansoura',
  'Assiut',
  'Luxor',
  'Qena',
  'Port Said',
];

const cityMap: Record<string, string[]> = {
  Cairo: ['Downtown', 'Nasr City', 'Dokki'],
  Giza: ['6th October', 'Mohandessin', 'Faisal'],
  Alexandria: ['Sidi Gaber', 'Montaza', 'Smouha'],
  Mansoura: ['Mansoura Center', 'New Mansoura', 'Talkha'],
  Assiut: ['Assiut Center', 'Abnoub', 'Dairut'],
  Luxor: ['Luxor City', 'East Bank', 'West Bank'],
  Qena: ['Qena Center', 'Nagaa Hammadi', 'Farshout'],
  'Port Said': ['Port Said East', 'Port Said West', 'El Arab'],
};

const doctorNames = [
  'Amr Hassan',
  'Nadia Farouk',
  'Omar Ibrahim',
  'Salma Tarek',
  'Hassan Ali',
  'Mona Khaled',
  'Karim Saad',
  'Dina Mostafa',
  'Youssef Nabil',
  'Rania Abdelrahman',
  'Tarek Emad',
  'Laila Samir',
  'Mostafa Hossam',
  'Aya El Din',
  'Adel Mohamed',
  'Sara Samy',
  'Bassem Fathi',
  'Mariam Nasser',
  'Fady El Sayed',
  'Heba Ahmed',
  'Mahmoud Kamel',
  'Nouran Essam',
  'Walid Sherif',
  'Menna Ehab',
  'Ali Rami',
  'Yasmin Kamal',
  'Eslam Yehia',
  'Aya Magdy',
  'Ahmed Reda',
  'Noha Hany',
  'Ibrahim Fawzy',
  'Rasha Osama',
  'Mohamed Sayed',
  'Leila Farag',
  'Sherif Nasser',
  'Hana Yasser',
  'Omar Basem',
  'Reem Tamer',
  'Mazen Hatem',
  'Doaa Emad',
  'Ezzat Mahmoud',
  'Sahar Hossam',
  'Hany Youssef',
  'Sama Karam',
  'Rami Saleh',
  'Mina Ayman',
  'Esraa Wageh',
  'Khaled Taha',
  'Aisha Gamal',
  'Mohamed Ezz',
  'Marwa Anis',
  'Tamer Hafez',
  'Rania Hatem',
  'Nabil Ramy',
  'Dalia Ashraf',
  'Fares Lotfy',
  'Huda Sayed',
  'Maher Emad',
  'Hadeer Sayed',
  'Adham Ragab',
  'Radwa Nabil',
  'Ismail Salah',
];

const clinicNames = [
  'Alpha Care Clinic',
  'Green Valley Centre',
  'Cairo Medical Hospital',
  'North Star Clinic',
  'City Health Centre',
  'Sunrise Diagnostic Clinic',
  'MedLife Hospital',
  'Future Wellness Center',
  'Royal Care Clinic',
  'Rosewood Medical Centre',
  'Apex Family Hospital',
  'Bridgepoint Clinic',
];

const daySchedule = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const governmentCoordinates: Record<string, [number, number]> = {
  Cairo: [31.2357, 30.0444],
  Giza: [31.2089, 30.0131],
  Alexandria: [29.9187, 31.2001],
  Mansoura: [31.0409, 31.0364],
  Assiut: [31.1837, 27.1783],
  Luxor: [32.6396, 25.6872],
  Qena: [32.7181, 26.1551],
  'Port Said': [32.3019, 31.2653],
};

function buildSeedClinics(): SeedClinic[] {
  return clinicNames.map((clinicName, index) => {
    const government = governorates[index % governorates.length];
    const city = cityMap[government][index % cityMap[government].length];
    const [longitude, latitude] = governmentCoordinates[government];

    return {
      name: clinicName,
      government,
      city,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude],
      },
      schedule: daySchedule.slice(0, 4 + (index % 2)),
      consultation_fee: String(700 + index * 120),
      clinicType:
        index % 3 === 0
          ? clinicEnum.hospital
          : index % 3 === 1
            ? clinicEnum.centre
            : clinicEnum.clinic,
      active: true,
    };
  });
}

function buildSeedDoctors(): SeedDoctor[] {
  const doctors: SeedDoctor[] = [];

  for (let index = 0; index < doctorNames.length; index += 1) {
    const name = doctorNames[index];
    const specialty = specialtyList[index % specialtyList.length];
    const government = governorates[index % governorates.length];
    const city = cityMap[government][index % cityMap[government].length];

    doctors.push({
      name,
      specialty,
      government,
      city,
      area: city,
      photo: `https://cdn.example.com/doctors/${index + 1}.jpg`,
      title: index % 2 === 0 ? 'Consultant' : 'Specialist',
      university: [
        'Cairo University',
        'Alexandria University',
        'Ain Shams University',
        'Mansoura University',
      ][index % 4],
      years_of_experience: 4 + (index % 18),
      number_of_patients: 150 + index * 11,
      subSpecialties: `${specialty} Advanced Care`,
      verified: index % 3 !== 0,
      avg_rating: Number((2.5 + (index % 5) * 0.75).toFixed(2)),
      gender: index % 2 === 0 ? userGenderEnum.male : userGenderEnum.female,
    });
  }

  return doctors;
}

function buildSeedConsultants(
  doctors: SeedDoctor[],
  clinics: SeedClinic[],
): SeedConsultant[] {
  const consultantsList: SeedConsultant[] = [];

  clinics.forEach((clinic, clinicIndex) => {
    const matchingDoctors = doctors.filter((doctor, doctorIndex) => {
      const isMultiClinicDoctor = doctorIndex < 10;
      const sameGovernment = doctor.government === clinic.government;
      const sameCity = doctor.city === clinic.city;
      if (isMultiClinicDoctor) {
        return (
          sameGovernment || sameCity || clinicIndex % 2 === doctorIndex % 2
        );
      }
      return clinicIndex % 3 === doctorIndex % 3;
    });

    matchingDoctors.forEach((doctor, matchIndex) => {
      const fee = [650, 780, 920, 1100, 1350, 1500, 1750, 2000][
        (clinicIndex + matchIndex) % 8
      ];
      consultantsList.push({
        doctorName: doctor.name,
        clinicName: clinic.name,
        fee,
        schedule: daySchedule.slice(0, 3 + ((clinicIndex + matchIndex) % 3)),
        active: true,
      });
    });
  });

  const doctorNamesWithMultiClinic: string[] = [];
  for (let index = 0; index < 10; index += 1) {
    doctorNamesWithMultiClinic.push(doctorNames[index]);
  }

  doctorNamesWithMultiClinic.forEach((doctorName, index) => {
    const doctor = doctors.find((entry) => entry.name === doctorName);
    if (!doctor) {
      return;
    }

    const clinicPool = clinics.filter(
      (clinic) =>
        clinic.government === doctor.government || clinic.city === doctor.city,
    );
    const selectedClinics = clinicPool.slice(0, 2 + (index % 2));

    selectedClinics.forEach((clinic, clinicIndex) => {
      const hasExistingEntry = consultantsList.some(
        (entry) =>
          entry.doctorName === doctorName && entry.clinicName === clinic.name,
      );

      if (!hasExistingEntry) {
        consultantsList.push({
          doctorName,
          clinicName: clinic.name,
          fee: 850 + (clinicIndex + 1) * 250,
          schedule: daySchedule.slice(0, 4),
          active: true,
        });
      }
    });
  });

  return consultantsList;
}

function buildSeedRatings(doctors: SeedDoctor[]): SeedRating[] {
  return doctors.flatMap((doctor, index) => {
    const ratingValues = index % 4 === 0 ? [2, 4, 5] : [3, 4, 5];

    return ratingValues.map((ratingValue, ratingIndex) => ({
      doctorName: doctor.name,
      rating: ratingValue,
      review: `${doctor.name} review ${ratingIndex + 1} for ${doctor.specialty}`,
    }));
  });
}

export function buildSeedPlan(): SeedPlan {
  const clinics = buildSeedClinics();
  const doctors = buildSeedDoctors();
  const consultants = buildSeedConsultants(doctors, clinics);
  const ratings = buildSeedRatings(doctors);

  return {
    clinics,
    doctors,
    consultants,
    ratings,
  };
}

export function deduplicateSeedPlan(plan: SeedPlan): SeedPlan {
  const doctorKeys = new Set<string>();
  const clinicKeys = new Set<string>();
  const consultantKeys = new Set<string>();
  const ratingKeys = new Set<string>();

  return {
    clinics: plan.clinics.filter((clinic) => {
      const key = [clinic.name, clinic.government, clinic.city].join('|');
      if (clinicKeys.has(key)) return false;
      clinicKeys.add(key);
      return true;
    }),
    doctors: plan.doctors.filter((doctor) => {
      const key = [
        doctor.name,
        doctor.specialty,
        doctor.government,
        doctor.city,
        doctor.university,
      ].join('|');
      if (doctorKeys.has(key)) return false;
      doctorKeys.add(key);
      return true;
    }),
    consultants: plan.consultants.filter((consultant) => {
      const key = [consultant.doctorName, consultant.clinicName].join('|');
      if (consultantKeys.has(key)) return false;
      consultantKeys.add(key);
      return true;
    }),
    ratings: plan.ratings.filter((rating) => {
      const key = [rating.doctorName, rating.rating, rating.review].join('|');
      if (ratingKeys.has(key)) return false;
      ratingKeys.add(key);
      return true;
    }),
  };
}

export function getSeedConstraintsSummary(plan: SeedPlan): {
  doctorCount: number;
  specialtyCount: number;
  governorateCount: number;
  multiClinicDoctors: number;
  under1000FeeCount: number;
  over1000FeeCount: number;
} {
  const doctorCount = plan.doctors.length;
  const specialtyCount = new Set(plan.doctors.map((doctor) => doctor.specialty))
    .size;
  const governorateCount = new Set(
    plan.doctors.map((doctor) => doctor.government),
  ).size;
  const doctorAssignments = new Map<string, number>();

  plan.consultants.forEach((consultant) => {
    doctorAssignments.set(
      consultant.doctorName,
      (doctorAssignments.get(consultant.doctorName) ?? 0) + 1,
    );
  });

  const multiClinicDoctors = Array.from(doctorAssignments.values()).filter(
    (count) => count > 1,
  ).length;
  const under1000FeeCount = plan.consultants.filter(
    (consultant) => consultant.fee < 1000,
  ).length;
  const over1000FeeCount = plan.consultants.filter(
    (consultant) => consultant.fee > 1000,
  ).length;

  return {
    doctorCount,
    specialtyCount,
    governorateCount,
    multiClinicDoctors,
    under1000FeeCount,
    over1000FeeCount,
  };
}

export async function seedDatabase(dataSource: DataSource): Promise<SeedPlan> {
  const plan = deduplicateSeedPlan(buildSeedPlan());
  const doctorRepo = dataSource.getRepository(Doctor) as Repository<Doctor>;
  const clinicRepo = dataSource.getRepository(Clinic) as Repository<Clinic>;
  const consultantRepo = dataSource.getRepository(
    consultants,
  ) as Repository<consultants>;
  const ratingRepo = dataSource.getRepository(Rating) as Repository<Rating>;
  const specialtyRepo = dataSource.getRepository(Specialty);

  const [doctorCount, clinicCount, consultantCount, ratingCount] =
    await Promise.all([
      doctorRepo.count(),
      clinicRepo.count(),
      consultantRepo.count(),
      ratingRepo.count(),
    ]);

  const hasExistingData =
    doctorCount > 0 ||
    clinicCount > 0 ||
    consultantCount > 0 ||
    ratingCount > 0;
  if (hasExistingData) {
    return plan;
  }

  for (const clinic of plan.clinics) {
    const existingClinic = await clinicRepo.findOne({
      where: {
        name: clinic.name,
        government: clinic.government,
        city: clinic.city,
      } as any,
    });

    if (!existingClinic) {
      await clinicRepo.save(
        clinicRepo.create({
          name: clinic.name,
          government: clinic.government,
          city: clinic.city,
          location: clinic.location,
          schedule: clinic.schedule as any,
          consultation_fee: clinic.consultation_fee,
          clinicType: clinic.clinicType,
          active: clinic.active,
        }),
      );
    }
  }

  for (const doctor of plan.doctors) {
    const existingDoctor = await doctorRepo.findOne({
      where: {
        name: doctor.name,
        specialty: doctor.specialty,
        university: doctor.university,
      } as any,
    });

    if (!existingDoctor) {
      let specialty = await specialtyRepo.findOne({
        where: { specialty_name: doctor.specialty },
      });
      if (!specialty) {
        specialty = await specialtyRepo.save(
          specialtyRepo.create({ specialty_name: doctor.specialty }),
        );
      }

      await doctorRepo.save(
        doctorRepo.create({
          name: doctor.name,
          specialty,
          photo: doctor.photo,
          title: doctor.title,
          verified: doctor.verified,
          area: `${doctor.city}, ${doctor.government}`,
          university: doctor.university,
          years_of_experience: doctor.years_of_experience,
          number_of_patients: doctor.number_of_patients,
          subSpecialties: doctor.subSpecialties,
          avg_rating: doctor.avg_rating,
          gender: doctor.gender,
          defaultClinicId: null,
          defaultConsultantId: null,
        }),
      );
    }
  }

  for (const consultant of plan.consultants) {
    const clinic = await clinicRepo.findOne({
      where: { name: consultant.clinicName } as any,
    });
    const doctor = await doctorRepo.findOne({
      where: { name: consultant.doctorName } as any,
    });

    if (!clinic || !doctor) {
      continue;
    }

    const existingConsultant = await consultantRepo.findOne({
      where: { doctorId: doctor.id, clinicId: clinic.id } as any,
    });

    if (!existingConsultant) {
      await consultantRepo.save(
        consultantRepo.create({
          doctorId: doctor.id,
          clinicId: clinic.id,
          active: consultant.active,
          fee: consultant.fee,
        }),
      );
    }
  }

  for (const rating of plan.ratings) {
    const doctor = await doctorRepo.findOne({
      where: { name: rating.doctorName } as any,
    });
    if (!doctor) continue;

    const existingRating = await ratingRepo.findOne({
      where: {
        doctorId: doctor.id,
        rating: rating.rating,
        review: rating.review,
      } as any,
    });

    if (!existingRating) {
      await ratingRepo.save(
        ratingRepo.create({
          doctorId: doctor.id,
          rating: rating.rating,
          review: rating.review,
        }),
      );
    }
  }

  return plan;
}

export default seedDatabase;
