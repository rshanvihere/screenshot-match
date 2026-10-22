import { describe, expect, it } from "vitest";
import { SEED_COMPANIES } from "@/data/seedCompanies";
import {
  normalizeCompanyProfile,
  normalizeDashboardSkills,
  proficiencyToBloom,
  scoreToCriticality,
} from "@/lib/companyData";
import { buildIntelligenceSections } from "@/data/intelligenceData";
import { SKILL_TOPICS } from "@/data/skillTopics";

describe("seed smoke test", () => {
  const seed = SEED_COMPANIES[0];
  it("builds 22 intelligence sections", () => {
    expect(
      buildIntelligenceSections(normalizeCompanyProfile(seed.full_json, seed.short_json, 1)),
    ).toHaveLength(22);
  });
  it("normalizes 12 skills, each with a 10-level ladder", () => {
    const skills = normalizeDashboardSkills(seed.skill_levels);
    expect(skills).toHaveLength(12);
    skills.forEach((s) => expect(SKILL_TOPICS[s.id]).toHaveLength(10));
  });
  it("maps bloom and criticality thresholds", () => {
    expect(proficiencyToBloom(2)).toBe("CU");
    expect(proficiencyToBloom(9)).toBe("CR");
    expect(scoreToCriticality(7)).toBe("Critical");
    expect(scoreToCriticality(5)).toBe("Important");
    expect(scoreToCriticality(4)).toBe("Baseline");
  });
});
