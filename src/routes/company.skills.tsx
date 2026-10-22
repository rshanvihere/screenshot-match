import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Lock, CheckCircle2 } from "lucide-react";
import { useCompany } from "@/lib/company-context";
import { SKILL_TOPICS } from "@/data/skillTopics";
import { CompanyLogo } from "@/components/CompanyLogo";
import { proficiencyToBloom, type Bloom, type Criticality, type DashboardSkill } from "@/lib/companyData";
import { COLLEGE_SHORT } from "@/lib/college";

export const Route = createFileRoute("/company/skills")({
  head: () => ({
    meta: [
      { title: `Skill Intelligence — ${COLLEGE_SHORT} Placement Hub` },
      { name: "description", content: "Required skills, Bloom levels and 10-level preparation roadmaps for the selected company." },
      { property: "og:title", content: `Skill Intelligence — ${COLLEGE_SHORT} Placement Hub` },
      { property: "og:description", content: "Know exactly which skills to prepare and how deep to go." },
    ],
  }),
  component: SkillIntelligence,
});

const BLOOM: Record<Bloom, { label: string; badge: string; bar: string }> = {
  CU: { label: "Comprehend / Understand", badge: "bg-bloom-cu/10 text-bloom-cu border-bloom-cu/30", bar: "bg-bloom-cu" },
  AP: { label: "Apply", badge: "bg-bloom-ap/10 text-bloom-ap border-bloom-ap/30", bar: "bg-bloom-ap" },
  AS: { label: "Analyse", badge: "bg-bloom-as/10 text-bloom-as border-bloom-as/30", bar: "bg-bloom-as" },
  EV: { label: "Evaluate", badge: "bg-bloom-ev/10 text-bloom-ev border-bloom-ev/30", bar: "bg-bloom-ev" },
  CR: { label: "Create", badge: "bg-bloom-cr/10 text-bloom-cr border-bloom-cr/30", bar: "bg-bloom-cr" },
};
const CRIT: Record<Criticality, { desc: string; cls: string }> = {
  Critical: { desc: "Score 7+ — must be interview-ready", cls: "text-expert" },
  Important: { desc: "Score 5–6 — solid working knowledge", cls: "text-advanced" },
  Baseline: { desc: "Score below 5 — fundamentals suffice", cls: "text-beginner" },
};

function SkillCard({ skill }: { skill: DashboardSkill }) {
  const [open, setOpen] = useState(false);
  const b = BLOOM[skill.bloom];
  const topics = SKILL_TOPICS[skill.id] ?? [];
  return (
    <div className="rounded-xl border bg-card">
      <button onClick={() => setOpen((o) => !o)} className="w-full p-4 text-left" aria-expanded={open}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold leading-tight">{skill.name}</h3>
            <p className={`mt-0.5 text-xs font-medium ${CRIT[skill.criticality].cls}`}>{skill.criticality} · {skill.proficiency}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${b.badge}`}>{skill.bloom}</span>
            <span className="font-heading text-sm font-semibold">{skill.score}/10</span>
            <ChevronDown className={`size-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
          <div className={`h-full rounded-full ${b.bar}`} style={{ width: `${skill.score * 10}%` }} />
        </div>
      </button>
      {open && (
        <ol className="border-t px-4 py-3">
          {topics.map((t, i) => {
            const level = i + 1;
            const locked = level > skill.score;
            const lb = BLOOM[proficiencyToBloom(level)];
            return (
              <li key={level} className={`flex items-center gap-3 py-1.5 text-sm ${locked ? "text-muted-foreground opacity-60" : ""}`}>
                <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${lb.badge}`}>{level}</span>
                <span className="flex-1">{t}</span>
                {locked ? (
                  <span className="flex items-center gap-1 text-xs"><Lock className="size-3" />Beyond scope</span>
                ) : (
                  <CheckCircle2 className="size-4 text-standard" />
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function SkillIntelligence() {
  const { profile, skills } = useCompany();
  if (!profile) return null;
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4">
      <div className="flex items-center gap-3 border-b pb-4">
        <CompanyLogo name={profile.name} logoUrl={profile.logoUrl} websiteUrl={profile.websiteUrl} />
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl">{profile.shortName || profile.name} Skill Intelligence</h1>
          <p className="text-sm text-muted-foreground">{skills.length} skills · tap a skill to see its 10-level roadmap</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {(Object.keys(BLOOM) as Bloom[]).map((k) => (
          <div key={k} className={`rounded-lg border px-3 py-2 ${BLOOM[k].badge}`}>
            <p className="text-sm font-bold">{k}</p>
            <p className="text-[11px]">{BLOOM[k].label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {(Object.keys(CRIT) as Criticality[]).map((k) => (
          <div key={k} className="rounded-lg border bg-card px-3 py-2">
            <p className={`text-sm font-semibold ${CRIT[k].cls}`}>{k}</p>
            <p className="text-xs text-muted-foreground">{CRIT[k].desc}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {skills.map((s) => <SkillCard key={s.id} skill={s} />)}
      </div>
    </div>
  );
}
