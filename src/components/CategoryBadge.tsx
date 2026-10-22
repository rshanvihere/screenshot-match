import type { CompanyType } from "@/lib/companyData";

export const CATEGORY_CLASS: Record<CompanyType, string> = {
  "Super Dream": "bg-super-dream/10 text-super-dream border-super-dream/30",
  Dream: "bg-dream/10 text-dream border-dream/30",
  Standard: "bg-standard/10 text-standard border-standard/30",
  Regular: "bg-regular/10 text-regular border-regular/30",
};

export function CategoryBadge({ type }: { type: CompanyType }) {
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${CATEGORY_CLASS[type]}`}
    >
      {type}
    </span>
  );
}
