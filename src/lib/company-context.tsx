import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SEED_COMPANIES } from "@/data/seedCompanies";
import {
  normalizeCompanyProfile,
  normalizeDashboardSkills,
  type CompanyProfile,
  type DashboardSkill,
} from "@/lib/companyData";

export const STORAGE_KEY = "selected-company";

export interface SelectedCompany {
  companyId: number;
  companyName: string;
  logoUrl: string;
}

interface Ctx {
  hydrated: boolean;
  selected: SelectedCompany | null;
  profile: CompanyProfile | null;
  skills: DashboardSkill[];
  selectCompany: (c: SelectedCompany) => void;
}

const CompanyContext = createContext<Ctx | null>(null);

export function findSeed(id: number) {
  return SEED_COMPANIES.find((c) => c.company_id === id);
}

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<SelectedCompany | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SelectedCompany;
        if (findSeed(parsed.companyId)) setSelected(parsed);
      }
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  const selectCompany = useCallback((c: SelectedCompany) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
    setSelected(c);
  }, []);

  const value = useMemo<Ctx>(() => {
    const seed = selected ? findSeed(selected.companyId) : undefined;
    return {
      hydrated,
      selected,
      profile: seed ? normalizeCompanyProfile(seed.full_json, seed.short_json, seed.company_id) : null,
      skills: seed ? normalizeDashboardSkills(seed.skill_levels) : [],
      selectCompany,
    };
  }, [hydrated, selected, selectCompany]);

  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
}

export function useCompany() {
  const ctx = useContext(CompanyContext);
  if (!ctx) throw new Error("useCompany must be used within CompanyProvider");
  return ctx;
}
