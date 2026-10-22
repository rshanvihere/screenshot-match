import { useQuery } from "@tanstack/react-query";
import {
  asString,
  normalizeCompanyProfile,
  normalizeCompanySummary,
  normalizeDashboardSkills,
  type CompanyProfile,
  type CompanySummary,
  type DashboardSkill,
} from "@/lib/companyData";
import { getSupabaseClient } from "@/lib/supabaseClient";

type CompanyListRow = {
  company_id: number;
  short_json: unknown;
};

type CompanyProfileRow = CompanyListRow & {
  full_json: unknown;
};

type CompanySkillLevelRow = {
  company_id: number;
  skill_set_id: number;
  required_level: number | null;
  required_proficiency_level_id: number | null;
};

type SkillSetMasterRow = {
  skill_set_id: number;
  skill_set_name: string | null;
  short_name: string | null;
};

type ProficiencyLevelRow = {
  proficiency_level_id: number;
  proficiency_name: string | null;
  proficiency_code: string | null;
};

type SkillTopicRow = {
  skill_set_id: number;
  level_number: number;
  topics: unknown;
};

export interface CompanySkillsData {
  skills: DashboardSkill[];
  topicsBySkill: Record<number, string[]>;
}

function requireData<T>(data: T | null, error: Error | null, message: string): T {
  if (error) throw error;
  if (data === null) throw new Error(message);
  return data;
}

export function buildTopicsBySkill(
  topicRows: SkillTopicRow[],
  skillSetIds: number[],
): Record<number, string[]> {
  const topicsBySkill = Object.fromEntries(
    skillSetIds.map((skillSetId) => [skillSetId, [] as string[]]),
  ) as Record<number, string[]>;

  topicRows
    .slice()
    .sort((a, b) => a.skill_set_id - b.skill_set_id || a.level_number - b.level_number)
    .forEach((row) => {
      if (!topicsBySkill[row.skill_set_id]) topicsBySkill[row.skill_set_id] = [];
      topicsBySkill[row.skill_set_id][Math.max(row.level_number - 1, 0)] = asString(row.topics);
    });

  return topicsBySkill;
}

export function buildDashboardSkillRows(
  skillLevelRows: CompanySkillLevelRow[],
  skillSetRows: SkillSetMasterRow[],
  proficiencyRows: ProficiencyLevelRow[],
) {
  const skillSetsById = new Map(skillSetRows.map((row) => [row.skill_set_id, row]));
  const proficienciesById = new Map(proficiencyRows.map((row) => [row.proficiency_level_id, row]));

  return skillLevelRows.map((row) => {
    const skillSet = skillSetsById.get(row.skill_set_id);
    const proficiency = row.required_proficiency_level_id
      ? proficienciesById.get(row.required_proficiency_level_id)
      : undefined;

    return {
      skill_set_id: row.skill_set_id,
      skill_set_name:
        skillSet?.skill_set_name ?? skillSet?.short_name ?? `Skill ${row.skill_set_id}`,
      required_level: row.required_level ?? 0,
      required_proficiency: proficiency?.proficiency_name ?? proficiency?.proficiency_code ?? "",
    };
  });
}

async function fetchCompanies(): Promise<CompanySummary[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("company_json")
    .select("company_id, short_json")
    .order("company_id", { ascending: true });

  if (error) throw error;

  return ((data ?? []) as CompanyListRow[]).map((row) =>
    normalizeCompanySummary(row.short_json, row.company_id),
  );
}

async function fetchCompanyProfile(companyId: number): Promise<CompanyProfile> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("company_json")
    .select("company_id, short_json, full_json")
    .eq("company_id", companyId)
    .maybeSingle();

  const row = requireData(
    (data as CompanyProfileRow | null) ?? null,
    error,
    `No company_json row found for company_id ${companyId}.`,
  );

  return normalizeCompanyProfile(row.full_json, row.short_json, row.company_id);
}

async function fetchCompanySkills(companyId: number): Promise<CompanySkillsData> {
  const supabase = getSupabaseClient();
  const { data: skillLevelData, error: skillLevelError } = await supabase
    .from("company_skill_levels")
    .select("company_id, skill_set_id, required_level, required_proficiency_level_id")
    .eq("company_id", companyId)
    .order("skill_set_id", { ascending: true });

  if (skillLevelError) throw skillLevelError;

  const skillLevelRows = (skillLevelData ?? []) as CompanySkillLevelRow[];
  const skillSetIds = [...new Set(skillLevelRows.map((row) => row.skill_set_id))];

  if (skillSetIds.length === 0) {
    return { skills: [], topicsBySkill: {} };
  }

  const proficiencyIds = [
    ...new Set(
      skillLevelRows
        .map((row) => row.required_proficiency_level_id)
        .filter((value): value is number => typeof value === "number"),
    ),
  ];

  const [skillSetResult, proficiencyResult, topicResult] = await Promise.all([
    supabase
      .from("skill_set_master")
      .select("skill_set_id, skill_set_name, short_name")
      .in("skill_set_id", skillSetIds)
      .order("skill_set_id", { ascending: true }),
    proficiencyIds.length > 0
      ? supabase
          .from("proficiency_levels")
          .select("proficiency_level_id, proficiency_name, proficiency_code")
          .in("proficiency_level_id", proficiencyIds)
          .order("proficiency_level_id", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    supabase
      .from("skill_set_topics")
      .select("skill_set_id, level_number, topics")
      .in("skill_set_id", skillSetIds)
      .order("skill_set_id", { ascending: true })
      .order("level_number", { ascending: true }),
  ]);

  if (skillSetResult.error) throw skillSetResult.error;
  if (proficiencyResult.error) throw proficiencyResult.error;
  if (topicResult.error) throw topicResult.error;

  const dashboardRows = buildDashboardSkillRows(
    skillLevelRows,
    (skillSetResult.data ?? []) as SkillSetMasterRow[],
    (proficiencyResult.data ?? []) as ProficiencyLevelRow[],
  );

  return {
    skills: normalizeDashboardSkills(dashboardRows),
    topicsBySkill: buildTopicsBySkill((topicResult.data ?? []) as SkillTopicRow[], skillSetIds),
  };
}

export function useCompanies() {
  return useQuery({
    queryKey: ["companies"],
    queryFn: fetchCompanies,
  });
}

export function useCompanyProfile(companyId?: number | null) {
  return useQuery({
    queryKey: ["company-profile", companyId],
    queryFn: () => fetchCompanyProfile(Number(companyId)),
    enabled: typeof companyId === "number" && companyId > 0,
  });
}

export function useCompanySkills(companyId?: number | null) {
  return useQuery({
    queryKey: ["company-skills", companyId],
    queryFn: () => fetchCompanySkills(Number(companyId)),
    enabled: typeof companyId === "number" && companyId > 0,
  });
}
