import { AlertCircle, AlertTriangle, Info, ShieldCheck } from "lucide-react";
import { useId, useState } from "react";
import type { DataIssue, IssueKind, IssueSeverity } from "../types/profile";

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

const categoryLabels: Record<IssueKind, string> = {
  "missing-values": "Missing values",
  "duplicate-rows": "Duplicate rows",
  "empty-rows": "Empty rows",
  "empty-column": "Empty columns",
  "constant-column": "Constant columns",
  "mixed-types": "Mixed types",
  "inconsistent-dates": "Dates",
  "numerical-outliers": "Numerical outliers",
  "high-cardinality": "Cardinality",
  "parsing-error": "CSV structure",
};

const INITIAL_FINDING_LIMIT = 6;
type SeverityFilter = "all" | IssueSeverity;
type CategoryFilter = "all" | IssueKind;

export const IssueSummary = ({ issues }: IssueSummaryProps) => {
  const controlId = useId();
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [showAll, setShowAll] = useState(false);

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

  const availableCategories = (Object.keys(categoryLabels) as IssueKind[]).filter((kind) =>
    issues.some((issue) => issue.kind === kind),
  );
  const filteredIssues = issues.filter(
    (issue) =>
      (severityFilter === "all" || issue.severity === severityFilter) &&
      (categoryFilter === "all" || issue.kind === categoryFilter),
  );
  const visibleIssues = showAll ? filteredIssues : filteredIssues.slice(0, INITIAL_FINDING_LIMIT);
  const hasActiveFilters = severityFilter !== "all" || categoryFilter !== "all";

  const clearFilters = () => {
    setSeverityFilter("all");
    setCategoryFilter("all");
    setShowAll(false);
  };

  return (
    <section className="findings-section" aria-labelledby="findings-heading">
      <div className="section-heading">
        <div>
          <span className="section-kicker">Quality indicators</span>
          <h2 id="findings-heading">What deserves a closer look</h2>
        </div>
        <div className="findings-heading-copy">
          <strong>{issues.length} total findings</strong>
          <p>
            Indicators suggest where to review. They do not automatically mean the data is wrong.
          </p>
        </div>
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

      <div className="findings-toolbar" aria-label="Finding filters">
        <div className="findings-filters">
          <label htmlFor={`${controlId}-severity`}>
            <span>Severity</span>
            <select
              id={`${controlId}-severity`}
              value={severityFilter}
              onChange={(event) => {
                setSeverityFilter(event.target.value as SeverityFilter);
                setShowAll(false);
              }}
            >
              <option value="all">All severities</option>
              {(Object.keys(severityDetails) as IssueSeverity[]).map((severity) => (
                <option value={severity} key={severity}>
                  {severityDetails[severity].label}
                </option>
              ))}
            </select>
          </label>

          <label htmlFor={`${controlId}-category`}>
            <span>Category</span>
            <select
              id={`${controlId}-category`}
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value as CategoryFilter);
                setShowAll(false);
              }}
            >
              <option value="all">All categories</option>
              {availableCategories.map((kind) => (
                <option value={kind} key={kind}>
                  {categoryLabels[kind]}
                </option>
              ))}
            </select>
          </label>

          {hasActiveFilters && (
            <button className="button-link findings-clear" type="button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        <p className="findings-count" aria-live="polite">
          Showing <strong>{visibleIssues.length}</strong> of{" "}
          <strong>{filteredIssues.length}</strong> matching findings{" "}
          <span>({issues.length} total)</span>
        </p>
      </div>

      {filteredIssues.length === 0 ? (
        <div className="empty-filter-results" role="status">
          <strong>No findings match these filters.</strong>
          <button className="button-link" type="button" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="issue-groups" id={`${controlId}-issue-groups`}>
          {(Object.keys(severityDetails) as IssueSeverity[]).map((severity) => {
            const groupedIssues = visibleIssues.filter((issue) => issue.severity === severity);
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
                        <span className="category-tag">{categoryLabels[issue.kind]}</span>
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
      )}

      {filteredIssues.length > INITIAL_FINDING_LIMIT && (
        <button
          className="button button--secondary findings-expand"
          type="button"
          aria-expanded={showAll}
          aria-controls={`${controlId}-issue-groups`}
          onClick={() => setShowAll((isExpanded) => !isExpanded)}
        >
          {showAll ? "Show fewer findings" : `Show all ${filteredIssues.length} findings`}
        </button>
      )}
    </section>
  );
};
