import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { COMPANY_TYPES, type CompanySummary, type CompanyType } from "@/lib/companyData";
import { useCompanies } from "@/lib/companyApi";
import { CompanyCard } from "@/components/CompanyCard";
import { useCompany } from "@/lib/company-context";
import { COLLEGE_NAME, COLLEGE_SHORT, PORTAL_TITLE } from "@/lib/college";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${COLLEGE_SHORT} Placement Intelligence Hub — All Companies` },
      {
        name: "description",
        content: `Browse recruiting companies researched for ${COLLEGE_NAME} campus placements.`,
      },
      { property: "og:title", content: PORTAL_TITLE },
      { property: "og:description", content: "Your strategic edge for campus placements." },
    ],
  }),
  component: Index,
});

type Filter = "All" | CompanyType;
const PILL: Record<Filter, string> = {
  All: "border-primary text-primary data-[on=true]:bg-primary data-[on=true]:text-primary-foreground",
  "Super Dream":
    "border-super-dream/40 text-super-dream data-[on=true]:bg-super-dream data-[on=true]:text-primary-foreground",
  Dream:
    "border-dream/40 text-dream data-[on=true]:bg-dream data-[on=true]:text-primary-foreground",
  Standard:
    "border-standard/40 text-standard data-[on=true]:bg-standard data-[on=true]:text-primary-foreground",
  Regular:
    "border-regular/40 text-regular data-[on=true]:bg-regular data-[on=true]:text-primary-foreground",
};

function Index() {
  const navigate = useNavigate();
  const { selectCompany } = useCompany();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const { data: companies = [], isLoading, isError, refetch } = useCompanies();

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim().toLowerCase()), 200);
    return () => clearTimeout(t);
  }, [query]);

  const searched = useMemo(
    () =>
      companies.filter(
        (c) =>
          !debounced ||
          `${c.name} ${c.shortName} ${c.headquarters}`.toLowerCase().includes(debounced),
      ),
    [companies, debounced],
  );
  const counts = useMemo(() => {
    const m: Record<string, number> = { All: searched.length };
    COMPANY_TYPES.forEach((t) => (m[t] = searched.filter((c) => c.companyType === t).length));
    return m;
  }, [searched]);
  const visible = filter === "All" ? searched : searched.filter((c) => c.companyType === filter);

  const onSelect = useCallback(
    (c: CompanySummary) => {
      selectCompany({ companyId: c.companyId, companyName: c.name, logoUrl: c.logoUrl });
      navigate({ to: "/company/intelligence" });
    },
    [navigate, selectCompany],
  );

  const reset = () => {
    setQuery("");
    setFilter("All");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
          <span className="inline-flex rounded-full border bg-secondary px-3 py-1 text-[11px] font-semibold tracking-widest text-muted-foreground">
            {COLLEGE_SHORT} · INTELLIGENCE PLATFORM
          </span>
          <h1 className="mt-4 max-w-3xl text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {PORTAL_TITLE}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Your strategic edge for campus placements
          </p>
          <div className="relative mt-6 max-w-xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search companies or locations"
              aria-label="Search companies"
              className="h-11 w-full rounded-lg border bg-card pl-9 pr-9 text-sm outline-none focus:border-active focus:ring-2 focus:ring-ring/20"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-secondary"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1">
          {(["All", ...COMPANY_TYPES] as Filter[]).map((f) => (
            <button
              key={f}
              data-on={filter === f}
              onClick={() => setFilter(f)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${PILL[f]}`}
            >
              {f} <span className="ml-1 opacity-75">{counts[f]}</span>
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-dashed py-16 text-center">
            <p className="font-heading text-lg font-semibold">Companies couldn&apos;t be loaded</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check your Supabase URL and anon key in `.env`, then retry.
            </p>
            <Button variant="outline" className="mt-4" onClick={() => void refetch()}>
              Retry
            </Button>
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-xl border border-dashed py-16 text-center">
            <p className="font-heading text-lg font-semibold">No companies match</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search or category.
            </p>
            <Button variant="outline" className="mt-4" onClick={reset}>
              Reset filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((c) => (
              <CompanyCard key={c.companyId} company={c} onSelect={onSelect} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
