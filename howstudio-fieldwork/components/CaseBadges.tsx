import type { BusinessCase } from "@/lib/types";

export function CaseBadges({ c }: { c: BusinessCase }) {
  return (
    <span className="row" style={{ display: "inline-flex", marginLeft: 6, gap: 6 }}>
      {c.kind === "custom" ? <span className="tag orange">My case</span> : <span className="tag">Sample · synthetic data</span>}
      {c.judgment === "simpler-workflow" && <span className="tag blue">Judgment: simpler fix?</span>}
      {c.judgment === "not-worth-a-pilot" && <span className="tag blue">Judgment: worth a pilot?</span>}
    </span>
  );
}
