import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import {
  asString,
  normalizeCompanyProfile,
  normalizeCompanySummary,
  normalizeDashboardSkills,
  type CompanyProfile,
  type CompanySummary,
  type DashboardSkill,
} from "@/lib/companyData";

/**
 * Phase 2 data-access layer (read-only).
 *
 * Company data comes ONLY from public.company_json (short_json / full_json).
 * Skill data comes from company_skill_levels + skill_set_master +
 * proficiency_levels + skill_set_topics. Nothing else is queried.
 *
 * Rows are piped through the existing pure normalizers in companyData.ts
 * untouched, so hook output is byte-compatible with what the seed used to
 * produce.
 */

interface CompanyJsonListRow {
  company_id: number;
  short_json: unknown;
}

interface CompanyJsonDetailRow extends CompanyJsonListRow {
  full_json: unknown;
}

interface SkillLevelRow {
  skill_set_id: number;
  required_level: number | null;
  required_proficiency_level_id: number | null;
}

interface SkillMasterRow {
  skill_set_id: number;
  skill_set_name: string | null;
  short_name: string | null;
}

interface ProficiencyRow {
  proficiency_level_id: number;
  proficiency_name: string | null;
  proficiency_code: string | null;
}

interface SkillTopicRow {
  skill_set_id: number;
  level_number: number | null;
  topics: unknown;
}

export interface CompanySkillsPayload {
  skills: DashboardSkill[];
  /** 10-level topic ladders keyed by skill_set_id (same shape as the seed's SKILL_TOPICS). */
  topics: Record<number, string[]>;
}

function throwIfError(error: { message: string } | null, context: string): void {
  if (error) throw new Error(`${context}: ${error.message}`);
}

async function fetchCompanies(): Promise<CompanySummary[]> {
  const { data, error } = await supabase
    .from("company_json")
    .select("company_id, short_json")
    .order("company_id", { ascending: true });
  throwIfError(error, "Failed to load companies");
  return (data as CompanyJsonListRow[]).map((row) =>
    normalizeCompanySummary(row.short_json, row.company_id),
  );
}

async function fetchCompanyProfile(companyId: number): Promise<CompanyProfile | null> {
  const { data, error } = await supabase
    .from("company_json")
    .select("company_id, short_json, full_json")
    .eq("company_id", companyId)
    .maybeSingle();
  throwIfError(error, `Failed to load company ${companyId}`);
  if (!data) return null;
  const row = data as CompanyJsonDetailRow;
  return normalizeCompanyProfile(row.full_json, row.short_json, row.company_id);
}

async function fetchCompanySkills(companyId: number): Promise<CompanySkillsPayload> {
  const { data: levels, error: levelsError } = await supabase
    .from("company_skill_levels")
    .select("skill_set_id, required_level, required_proficiency_level_id")
    .eq("company_id", companyId);
  throwIfError(levelsError, `Failed to load skill levels for company ${companyId}`);

  const levelRows = (levels ?? []) as SkillLevelRow[];
  if (levelRows.length === 0) return { skills: [], topics: {} };

  const skillIds = [...new Set(levelRows.map((r) => r.skill_set_id))];

  const [masterRes, profRes, topicsRes] = await Promise.all([
    supabase
      .from("skill_set_master")
      .select("skill_set_id, skill_set_name, short_name")
      .in("skill_set_id", skillIds),
    supabase
      .from("proficiency_levels")
      .select("proficiency_level_id, proficiency_name, proficiency_code"),
    supabase
      .from("skill_set_topics")
      .select("skill_set_id, level_number, topics")
      .in("skill_set_id", skillIds),
  ]);
  throwIfError(masterRes.error, "Failed to load skill set master");
  throwIfError(profRes.error, "Failed to load proficiency levels");
  throwIfError(topicsRes.error, "Failed to load skill topics");

  const nameById = new Map<number, string>(
    ((masterRes.data ?? []) as SkillMasterRow[]).map((m) => [
      m.skill_set_id,
      asString(m.skill_set_name),
    ]),
  );
  const proficiencyById = new Map<number, string>(
    ((profRes.data ?? []) as ProficiencyRow[]).map((p) => [
      p.proficiency_level_id,
      asString(p.proficiency_name),
    ]),
  );

  // Shape matches the seed's skill_levels entries exactly, so the existing
  // normalizer produces identical DashboardSkill objects.
  const skillLevels = levelRows.map((row) => ({
    skill_set_id: row.skill_set_id,
    skill_set_name: nameById.get(row.skill_set_id) ?? "",
    required_level: row.required_level ?? 0,
    required_proficiency: proficiencyById.get(row.required_proficiency_level_id ?? -1) ?? "",
  }));

  // Keep ladders ordered by level_number regardless of server row order
  // (level 1 = fundamentals … level 10 = advanced), matching SKILL_TOPICS.
  const topics: Record<number, string[]> = {};
  for (const row of (topicsRes.data ?? []) as SkillTopicRow[]) {
    const level = row.level_number ?? 0;
    if (level < 1) continue;
    (topics[row.skill_set_id] ??= [])[level - 1] = asString(row.topics);
  }
  for (const key of Object.keys(topics)) {
    topics[Number(key)] = (topics[Number(key)] ?? []).filter(Boolean);
  }

  return { skills: normalizeDashboardSkills(skillLevels), topics };
}

export function useCompanies(): UseQueryResult<CompanySummary[]> {
  return useQuery({ queryKey: ["company_json", "list"], queryFn: fetchCompanies });
}

export function useCompanyProfile(companyId: number | null): UseQueryResult<CompanyProfile | null> {
  return useQuery({
    queryKey: ["company_json", "detail", companyId],
    queryFn: () => fetchCompanyProfile(companyId as number),
    enabled: companyId !== null,
  });
}

export function useCompanySkills(companyId: number | null): UseQueryResult<CompanySkillsPayload> {
  return useQuery({
    queryKey: ["company_skills", companyId],
    queryFn: () => fetchCompanySkills(companyId as number),
    enabled: companyId !== null,
  });
}
