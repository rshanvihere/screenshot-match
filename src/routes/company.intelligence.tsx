import { createFileRoute } from "@tanstack/react-router";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ExternalLink, Linkedin, Globe, PlayCircle, Star } from "lucide-react";
import { useCompany } from "@/lib/company-context";
import { useCompanyProfile } from "@/lib/companyApi";
import { buildIntelligenceSections, type IntelligenceSection } from "@/data/intelligenceData";
import { CompanyLogo } from "@/components/CompanyLogo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { isNullish } from "@/lib/companyData";
import { COLLEGE_SHORT } from "@/lib/college";

export const Route = createFileRoute("/company/intelligence")({
  head: () => ({
    meta: [
      { title: `Company Intelligence — ${COLLEGE_SHORT} Placement Hub` },
      {
        name: "description",
        content: "22-section research profile of the selected recruiting company.",
      },
      { property: "og:title", content: `Company Intelligence — ${COLLEGE_SHORT} Placement Hub` },
      {
        property: "og:description",
        content: "Leadership, financials, culture, tech stack and more for campus recruiters.",
      },
    ],
  }),
  component: CompanyIntelligence,
});

function NotAvailable() {
  return (
    <span className="inline-flex rounded-full bg-secondary px-2 py-0.5 text-xs italic text-muted-foreground">
      Not Available
    </span>
  );
}

function renderValue(raw?: string): ReactNode {
  if (!raw || isNullish(raw)) return <NotAvailable />;
  const v = raw.trim();
  if (/^https?:\/\//i.test(v)) {
    const video = /youtube\.com|youtu\.be|vimeo\.com/i.test(v);
    const Icon = video ? PlayCircle : ExternalLink;
    return (
      <a
        href={v}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 break-all text-active hover:underline"
      >
        <Icon className="size-3.5 shrink-0" />
        {v.replace(/^https?:\/\/(www\.)?/, "")}
      </a>
    );
  }
  if (/^\d+(\.\d+)?\s*\/\s*5$/.test(v)) {
    const n = parseFloat(v);
    return (
      <span className="inline-flex items-center gap-1.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`size-3.5 ${i < Math.round(n) ? "fill-regular text-regular" : "text-border"}`}
          />
        ))}
        <span className="text-sm font-medium">{v}</span>
      </span>
    );
  }
  if (v.length > 140 && !v.includes(";")) return <p className="text-sm leading-relaxed">{v}</p>;
  const sep = v.includes(";") ? ";" : v.includes(",") && v.length < 140 ? "," : null;
  if (sep) {
    const items = v
      .split(sep)
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length > 1)
      return (
        <div className="flex flex-wrap gap-1.5">
          {items.map((it, i) => (
            <span key={i} className="rounded-md border bg-secondary px-2 py-0.5 text-xs">
              {it}
            </span>
          ))}
        </div>
      );
  }
  return <span className="text-sm">{v}</span>;
}

const FieldRow = ({ label, value }: { label: string; value?: string }) => (
  <div className="flex flex-col gap-1 border-b py-3 last:border-0 sm:flex-row sm:gap-4">
    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground sm:w-1/3 sm:pt-0.5">
      {label}
    </dt>
    <dd className="min-w-0 sm:w-2/3">{renderValue(value)}</dd>
  </div>
);

const SectionCard = memo(function SectionCard({ section }: { section: IntelligenceSection }) {
  const Icon = section.icon;
  const filled = section.fields.filter((f) => f.value && !isNullish(f.value)).length;
  return (
    <section id={section.id} data-section className="scroll-mt-32 rounded-xl border bg-card">
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="size-4" />
        </span>
        <h2 className="flex-1 text-base font-semibold">{section.title}</h2>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
          {filled}/{section.fields.length}
        </span>
      </div>
      <dl className="px-4">
        {section.fields.map((f) => (
          <FieldRow key={f.key} label={f.label} value={f.value} />
        ))}
      </dl>
    </section>
  );
});

function CompanyIntelligenceSkeleton() {
  return (
    <div>
      <div className="sticky top-12 z-20 border-b bg-card">
        <div className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="size-10 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none]">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-8 w-28 shrink-0 rounded-md" />
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-4xl space-y-4 p-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-48 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function CompanyIntelligence() {
  const { selected } = useCompany();
  const { data: profile, isLoading, isError, refetch } = useCompanyProfile(selected?.companyId);
  const sections = useMemo(() => buildIntelligenceSections(profile), [profile]);
  const [active, setActive] = useState(0);
  const isScrollingRef = useRef(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const onScroll = () => {
      if (isScrollingRef.current) return;
      const els = document.querySelectorAll<HTMLElement>("[data-section]");
      let idx = 0;
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top < 160) idx = i;
      });
      setActive(idx);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    tabRefs.current[active]?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [active]);

  const scrollToSection = useCallback(
    (idx: number) => {
      const el = document.getElementById(sections[idx].id);
      if (!el) return;
      isScrollingRef.current = true;
      setActive(idx);
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => (isScrollingRef.current = false), 800);
    },
    [sections],
  );

  if (!selected) return null;
  if (isLoading) return <CompanyIntelligenceSkeleton />;
  if (isError || !profile) {
    return (
      <div className="mx-auto max-w-4xl p-4">
        <div className="rounded-xl border border-dashed py-16 text-center">
          <p className="font-heading text-lg font-semibold">
            Company profile couldn&apos;t be loaded
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Retry after confirming your Supabase project and `company_json` data are available.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-12 z-20 border-b bg-card">
        <div className="flex items-center gap-3 px-4 py-3">
          <CompanyLogo
            name={profile.name}
            logoUrl={profile.logoUrl}
            websiteUrl={profile.websiteUrl}
            className="size-10"
          />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-semibold leading-tight">{profile.name}</h1>
            <span className="text-xs text-muted-foreground">
              {profile.category} · {profile.fields.focus_sectors?.split(";")[0]}
            </span>
          </div>
          <div className="flex gap-2">
            {profile.websiteUrl && (
              <Button asChild variant="outline" size="sm">
                <a href={profile.websiteUrl} target="_blank" rel="noreferrer">
                  <Globe />
                  <span className="hidden sm:inline">Website</span>
                </a>
              </Button>
            )}
            {profile.linkedinUrl && (
              <Button asChild variant="outline" size="sm">
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                  <Linkedin />
                  <span className="hidden sm:inline">LinkedIn</span>
                </a>
              </Button>
            )}
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none]">
          {sections.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              onClick={() => scrollToSection(i)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${i === active ? "bg-active-bg text-active" : "text-muted-foreground hover:bg-secondary"}`}
            >
              {s.title}
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-4xl space-y-4 p-4">
        {sections.map((s) => (
          <SectionCard key={s.id} section={s} />
        ))}
      </div>
    </div>
  );
}
