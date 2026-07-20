import { Eye, LockKeyhole } from "lucide-react";
import type { DatasetProfile } from "../types/profile";

interface PreviewViewProps {
  profile: DatasetProfile;
}

export const PreviewView = ({ profile }: PreviewViewProps) => (
  <section className="panel preview-panel" aria-labelledby="preview-heading">
    <div className="section-heading section-heading--compact preview-heading">
      <div>
        <span className="section-kicker">Local data preview</span>
        <h2 id="preview-heading">
          <Eye size={20} aria-hidden="true" /> First {profile.previewRows.length.toLocaleString()}{" "}
          rows
        </h2>
      </div>
      <span className="privacy-chip">
        <LockKeyhole size={14} aria-hidden="true" /> Never included in reports
      </span>
    </div>

    {profile.previewRows.length > 0 ? (
      <div className="table-scroll preview-scroll" tabIndex={0} aria-label="Scrollable CSV preview">
        <table className="preview-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              {profile.headers.map((header) => (
                <th scope="col" key={header}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {profile.previewRows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <th scope="row">{rowIndex + 1}</th>
                {profile.headers.map((header, columnIndex) => (
                  <td key={`${header}-${columnIndex}`}>
                    {row[columnIndex] === "" ? (
                      <span className="missing-cell">missing</span>
                    ) : (
                      row[columnIndex]
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <div className="empty-preview">
        <p>This CSV has headers but no data rows.</p>
      </div>
    )}
    {profile.overview.rowCount > 100 && (
      <p className="table-help">
        Preview limited to the first 100 of {profile.overview.rowCount.toLocaleString()} rows.
      </p>
    )}
  </section>
);
