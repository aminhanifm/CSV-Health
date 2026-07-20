import { AlertCircle, AlertTriangle, Info, ShieldCheck } from "lucide-react";
import type { DataIssue, IssueSeverity } from "../types/profile";

interface IssueSummaryProps {
  issues: DataIssue[];
}

const severityDetails: Record<
  IssueSeverity,
  { label: string; icon: typeof AlertCircle; description: string }
> = {
  error: { label: "Error", icon: AlertCircle, description: "Structural problems" },
  warning: { label: "Warning", icon: AlertTriangle, description: "Likely review items" },
  info: { label: "Info", icon: Info, description: "Useful observations" },
};

export const IssueSummary = ({ issues }: IssueSummaryProps) => {
  if (issues.length === 0) {
    return (
      <section className="panel empty-findings" aria-labelledby="findings-heading">
        <ShieldCheck size={28} aria-hidden="true" />
        <div>
          <h2 id="findings-heading">No built-in indicators detected</h2>
          <p>This is a good signal, but it does not guarantee that every value is correct.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="findings-section" aria-labelledby="findings-heading">
      <div className="section-heading">
        <div>
          <span className="section-kicker">Quality indicators</span>
          <h2 id="findings-heading">What deserves a closer look</h2>
        </div>
        <p>Indicators suggest where to review. They do not automatically mean the data is wrong.</p>
      </div>

      <div className="severity-summary">
        {(Object.keys(severityDetails) as IssueSeverity[]).map((severity) => {
          const details = severityDetails[severity];
          const count = issues.filter((issue) => issue.severity === severity).length;
          const Icon = details.icon;
          return (
            <div className={`severity-tile severity-tile--${severity}`} key={severity}>
              <Icon size={19} aria-hidden="true" />
              <span>
                <strong>{count}</strong> {details.label}
              </span>
              <small>{details.description}</small>
            </div>
          );
        })}
      </div>

      <div className="issue-groups">
        {(Object.keys(severityDetails) as IssueSeverity[]).map((severity) => {
          const groupedIssues = issues.filter((issue) => issue.severity === severity);
          if (groupedIssues.length === 0) return null;
          const Icon = severityDetails[severity].icon;
          return (
            <section key={severity} aria-labelledby={`issues-${severity}`}>
              <h3 id={`issues-${severity}`}>
                <Icon size={17} aria-hidden="true" /> {severityDetails[severity].label} indicators
              </h3>
              <div className="issue-list">
                {groupedIssues.map((issue) => (
                  <article className={`issue-card issue-card--${severity}`} key={issue.id}>
                    <div className="issue-card__header">
                      <span className={`severity-badge severity-badge--${severity}`}>
                        {severityDetails[severity].label}
                      </span>
                      {issue.columnName && <span className="column-tag">{issue.columnName}</span>}
                    </div>
                    <h4>{issue.title}</h4>
                    <p>{issue.description}</p>
                    <small>
                      <strong>Review:</strong> {issue.recommendation}
                    </small>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
};
