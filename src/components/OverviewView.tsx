import { AlertTriangle, CheckCircle2, Columns3, Copy, FileWarning, Rows3 } from "lucide-react";
import type { DatasetProfile } from "../types/profile";
import { IssueSummary } from "./IssueSummary";

interface OverviewViewProps {
  profile: DatasetProfile;
}

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export const OverviewView = ({ profile }: OverviewViewProps) => {
  const stats = [
    { label: "Rows", value: profile.overview.rowCount.toLocaleString(), icon: Rows3 },
    { label: "Columns", value: profile.overview.columnCount.toLocaleString(), icon: Columns3 },
    {
      label: "Complete rows",
      value: profile.overview.completeRowCount.toLocaleString(),
      detail: formatPercent(profile.overview.completeRowPercentage),
      icon: CheckCircle2,
    },
    {
      label: "Duplicate rows",
      value: profile.overview.duplicateRowCount.toLocaleString(),
      icon: Copy,
    },
    {
      label: "Quality indicators",
      value: profile.overview.totalIssues.toLocaleString(),
      icon: AlertTriangle,
    },
    {
      label: "Parsing errors",
      value: profile.overview.parsingErrorCount.toLocaleString(),
      icon: FileWarning,
    },
  ];

  return (
    <div className="view-stack">
      <section className="stats-grid" aria-label="Dataset statistics">
        {stats.map(({ label, value, detail, icon: Icon }) => (
          <article className="stat-card" key={label}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            <strong>{value}</strong>
            {detail && <small>{detail} of all rows</small>}
          </article>
        ))}
      </section>

      <IssueSummary issues={profile.issues} />

      {profile.parsingErrors.length > 0 && (
        <section className="panel parsing-panel" aria-labelledby="parsing-heading">
          <div className="section-heading section-heading--compact">
            <div>
              <span className="section-kicker">Parser details</span>
              <h2 id="parsing-heading">CSV structure messages</h2>
            </div>
            <span>{profile.parsingErrors.length} total</span>
          </div>
          <ul className="parser-errors">
            {profile.parsingErrors.slice(0, 20).map((error, index) => (
              <li key={`${error.code}-${error.row ?? "file"}-${index}`}>
                <strong>{error.row ? `Row ${error.row}` : "File"}</strong>
                <span>{error.message}</span>
              </li>
            ))}
          </ul>
          {profile.parsingErrors.length > 20 && (
            <p className="muted-copy">Only the first 20 parser messages are shown here.</p>
          )}
        </section>
      )}
    </div>
  );
};
