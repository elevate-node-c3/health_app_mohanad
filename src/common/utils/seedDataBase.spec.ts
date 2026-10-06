import { describe, expect, it } from 'vitest';
import {
  buildSeedPlan,
  deduplicateSeedPlan,
  getSeedConstraintsSummary,
} from './seedDataBase.js';

describe('seedDataBase', () => {
  it('builds a seed plan that satisfies the business requirements', () => {
    const plan = buildSeedPlan();

    expect(plan.doctors.length).toBeGreaterThanOrEqual(50);
    expect(
      new Set(plan.doctors.map((doctor) => doctor.specialty)).size,
    ).toBeGreaterThanOrEqual(8);
    expect(
      new Set(plan.doctors.map((doctor) => doctor.government)).size,
    ).toBeGreaterThanOrEqual(3);
    expect(plan.ratings.some((rating) => rating.rating < 3)).toBe(true);
    expect(plan.ratings.some((rating) => rating.rating >= 4)).toBe(true);
    expect(plan.consultants.some((consultant) => consultant.fee < 1000)).toBe(
      true,
    );
    expect(plan.consultants.some((consultant) => consultant.fee > 1000)).toBe(
      true,
    );
    expect(
      plan.doctors.filter(
        (doctor) =>
          plan.consultants.filter((c) => c.doctorName === doctor.name).length >
          1,
      ).length,
    ).toBeGreaterThanOrEqual(5);
  });

  it('removes duplicates deterministically when the same seed plan is reprocessed', () => {
    const plan = buildSeedPlan();
    const deduped = deduplicateSeedPlan(plan);

    expect(deduped.doctors.length).toBe(plan.doctors.length);
    expect(deduped.clinics.length).toBe(plan.clinics.length);
    expect(deduped.consultants.length).toBe(plan.consultants.length);
    expect(deduped.ratings.length).toBe(plan.ratings.length);

    const snapshot = getSeedConstraintsSummary(deduped);
    expect(snapshot.doctorCount).toBeGreaterThanOrEqual(50);
    expect(snapshot.specialtyCount).toBeGreaterThanOrEqual(8);
    expect(snapshot.multiClinicDoctors).toBeGreaterThanOrEqual(5);
  });
});
