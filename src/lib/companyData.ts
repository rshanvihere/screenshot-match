/**
 * Pure normalizers. Inputs are the raw JSON shapes (short_json / full_json / skill_levels)
 * so Phase 2 can pipe database rows in untouched.
 */

export type CompanyType = "Super Dream" | "Dream" | "Standard" | "Regular";
export const COMPANY_TYPES: CompanyType[] = ["Super Dream", "Dream", "Standard", "Regular"];

export interface CompanySummary {
  companyId: number;
  name: string;
  shortName: string;
  logoUrl: string;
  category: string;
  companyType: CompanyType;
  incorporationYear: string;
  employeeSize: string;
  headquarters: string;
  yoyGrowthRate: string;
  websiteUrl: string;
}

export interface CompanyProfile extends CompanySummary {
  linkedinUrl: string;
  /** Every raw full_json field, stringified. */
  fields: Record<string, string>;
}

export type Bloom = "CU" | "AP" | "AS" | "EV" | "CR";
export type Criticality = "Critical" | "Important" | "Baseline";
export type Difficulty = "EXPERT" | "ADVANCED" | "PRO" | "BEGINNER";

export interface DashboardSkill {
  id: number;
  name: string;
  score: number;
  proficiency: string;
  bloom: Bloom;
  criticality: Criticality;
  difficulty: Difficulty;
}

/** Fields that must never be shown anywhere in the portal. */
const BANNED = /(ctc|stipend|selection_ratio)/i;

export function asString(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.map(asString).join("; ");
  if (typeof v === "object") return JSON.stringify(v);
  return String(v).trim();
}

export function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

export function splitItems(text: string): string[] {
  return text
    .split(/\n|;|•|(?<=\.)\s+(?=[A-Z])/)
    .map((s) => s.replace(/^[-*\s]+/, "").trim())
    .filter(Boolean);
}

export function titleCaseFromCode(code: string): string {
  const special: Record<string, string> = {
    ceo: "CEO",
    url: "URL",
    esg: "ESG",
    tam: "TAM",
    sam: "SAM",
    som: "SOM",
    ai: "AI",
    ml: "ML",
    csr: "CSR",
    cac: "CAC",
    ltv: "LTV",
    yoy: "YoY",
    r: "R",
    d: "D",
    esops: "ESOPs",
  };
  return code
    .split("_")
    .map((w) => special[w] ?? w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
    .replace("R And D", "R&D");
}

export function scoreToDifficulty(score: number): Difficulty {
  if (score >= 8) return "EXPERT";
  if (score >= 6) return "ADVANCED";
  if (score >= 4) return "PRO";
  return "BEGINNER";
}

export function proficiencyToBloom(level: number): Bloom {
  if (level <= 2) return "CU";
  if (level <= 4) return "AP";
  if (level <= 6) return "AS";
  if (level <= 8) return "EV";
  return "CR";
}

export function scoreToCriticality(score: number): Criticality {
  if (score >= 7) return "Critical";
  if (score >= 5) return "Important";
  return "Baseline";
}

export function isNullish(v: unknown): boolean {
  const s = asString(v).toLowerCase();
  return ["", "na", "n/a", "none", "-", "null", "undefined"].includes(s);
}

function toCompanyType(v: unknown): CompanyType {
  const s = asString(v);
  return (COMPANY_TYPES.find((t) => t.toLowerCase() === s.toLowerCase()) ??
    "Regular") as CompanyType;
}

export function normalizeCompanySummary(shortJson: unknown, companyId = 0): CompanySummary {
  const r = asRecord(shortJson);
  return {
    companyId: Number(r.company_id ?? companyId),
    name: asString(r.name),
    shortName: asString(r.short_name),
    logoUrl: asString(r.logo_url),
    category: asString(r.category),
    companyType: toCompanyType(r.company_type),
    incorporationYear: asString(r.incorporation_year),
    employeeSize: asString(r.employee_size),
    headquarters: asString(r.headquarters_address),
    yoyGrowthRate: asString(r.yoy_growth_rate),
    websiteUrl: asString(r.website_url),
  };
}

export function normalizeCompanyProfile(
  fullJson: unknown,
  shortJson: unknown,
  companyId = 0,
): CompanyProfile {
  const full = asRecord(fullJson);
  const summary = normalizeCompanySummary({ ...asRecord(shortJson) }, companyId);
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...asRecord(shortJson), ...full })) {
    if (!BANNED.test(k)) fields[k] = asString(v);
  }
  return { ...summary, linkedinUrl: asString(full.linkedin_url), fields };
}

export function normalizeDashboardSkills(skillLevels: unknown): DashboardSkill[] {
  if (!Array.isArray(skillLevels)) return [];
  return skillLevels
    .map((raw) => {
      const r = asRecord(raw);
      const score = Number(r.required_level ?? 0);
      return {
        id: Number(r.skill_set_id),
        name: asString(r.skill_set_name),
        score,
        proficiency: asString(r.required_proficiency),
        bloom: proficiencyToBloom(score),
        criticality: scoreToCriticality(score),
        difficulty: scoreToDifficulty(score),
      };
    })
    .sort((a, b) => b.score - a.score);
}
