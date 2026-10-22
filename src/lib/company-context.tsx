import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export const STORAGE_KEY = "selected-company";

export interface SelectedCompany {
  companyId: number;
  companyName: string;
  logoUrl: string;
}

interface Ctx {
  hydrated: boolean;
  selected: SelectedCompany | null;
  selectCompany: (c: SelectedCompany) => void;
}

const CompanyContext = createContext<Ctx | null>(null);

function isSelectedCompany(value: unknown): value is SelectedCompany {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<SelectedCompany>;
  return (
    typeof candidate.companyId === "number" &&
    typeof candidate.companyName === "string" &&
    typeof candidate.logoUrl === "string"
  );
}

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<SelectedCompany | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isSelectedCompany(parsed)) setSelected(parsed);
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
    return {
      hydrated,
      selected,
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
