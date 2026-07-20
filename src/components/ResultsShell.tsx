import { Download, FileText, RotateCcw } from "lucide-react";
import { useId, useState } from "react";
import { downloadTextFile, reportBaseName } from "../exporters/download";
import { exportReportAsJson, exportReportAsMarkdown } from "../exporters/report";
import type { DatasetProfile } from "../types/profile";
import { Brand } from "./Brand";
import { ColumnsView } from "./ColumnsView";
import { OverviewView } from "./OverviewView";
import { PreviewView } from "./PreviewView";
import { PrivacyNotice } from "./PrivacyNotice";
import { SourceLink } from "./SourceLink";

interface ResultsShellProps {
  profile: DatasetProfile;
  onReset: () => void;
}

type TabId = "overview" | "columns" | "preview";

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes.toLocaleString()} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const tabs: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "columns", label: "Columns" },
  { id: "preview", label: "Data preview" },
];

export const ResultsShell = ({ profile, onReset }: ResultsShellProps) => {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const tabIdPrefix = useId();
  const baseName = reportBaseName(profile.file.name);

  const moveTabFocus = (currentIndex: number, direction: -1 | 1) => {
    const nextIndex = (currentIndex + direction + tabs.length) % tabs.length;
    const nextTab = tabs[nextIndex];
    if (!nextTab) return;
    setActiveTab(nextTab.id);
    document.getElementById(`${tabIdPrefix}-${nextTab.id}`)?.focus();
  };

  return (
    <div className="results-shell">
      <header className="results-header">
        <div className="results-nav">
          <Brand />
          <PrivacyNotice compact />
          <div className="header-actions">
            <button
              className="button button--secondary"
              type="button"
              onClick={() =>
                downloadTextFile(exportReportAsMarkdown(profile), `${baseName}.md`, "text/markdown")
              }
            >
              <Download size={16} aria-hidden="true" /> Markdown
            </button>
            <button
              className="button button--secondary"
              type="button"
              onClick={() =>
                downloadTextFile(
                  exportReportAsJson(profile),
                  `${baseName}.json`,
                  "application/json",
                )
              }
            >
              <Download size={16} aria-hidden="true" /> JSON
            </button>
            <button className="button button--ghost" type="button" onClick={onReset}>
              <RotateCcw size={16} aria-hidden="true" /> Start over
            </button>
          </div>
        </div>

        <div className="dataset-heading">
          <div className="file-glyph" aria-hidden="true">
            <FileText size={23} />
          </div>
          <div>
            <span className="section-kicker">Analysis complete</span>
            <h1>{profile.file.name}</h1>
            <p>
              {formatBytes(profile.file.size)} · {profile.overview.rowCount.toLocaleString()} rows ·{" "}
              {profile.overview.columnCount.toLocaleString()} columns
            </p>
          </div>
          <span className="ready-badge">Ready to review</span>
        </div>

        <div className="tabs" role="tablist" aria-label="Dataset report sections">
          {tabs.map((tab, index) => (
            <button
              id={`${tabIdPrefix}-${tab.id}`}
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={activeTab === tab.id}
              aria-controls={`${tabIdPrefix}-${tab.id}-panel`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  moveTabFocus(index, -1);
                }
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  moveTabFocus(index, 1);
                }
              }}
            >
              {tab.label}
              {tab.id === "columns" && <span>{profile.overview.columnCount}</span>}
            </button>
          ))}
        </div>
      </header>

      <main className="results-content">
        <div
          id={`${tabIdPrefix}-${activeTab}-panel`}
          role="tabpanel"
          aria-labelledby={`${tabIdPrefix}-${activeTab}`}
          tabIndex={0}
        >
          {activeTab === "overview" && <OverviewView profile={profile} />}
          {activeTab === "columns" && <ColumnsView profile={profile} />}
          {activeTab === "preview" && <PreviewView profile={profile} />}
        </div>
      </main>

      <footer className="results-footer">
        <span>CSV Health findings are indicators for review, not guaranteed errors.</span>
        <div className="footer-meta">
          <span>Processed locally · Nothing uploaded</span>
          <SourceLink />
        </div>
      </footer>
    </div>
  );
};
