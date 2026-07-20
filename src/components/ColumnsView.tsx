import { ArrowDown, ArrowUp, ChevronsUpDown, Search } from "lucide-react";
import { lazy, Suspense, useMemo, useState } from "react";
import type { ColumnProfile, DatasetProfile } from "../types/profile";

const ColumnDetails = lazy(() =>
  import("./ColumnDetails").then((module) => ({ default: module.ColumnDetails })),
);

type SortKey = "name" | "inferredType" | "missingPercentage" | "uniqueCount";
type SortDirection = "asc" | "desc";

interface ColumnsViewProps {
  profile: DatasetProfile;
}

const typeLabels: Record<ColumnProfile["inferredType"], string> = {
  text: "Text",
  number: "Number",
  boolean: "Boolean",
  date: "Date",
  empty: "Empty",
  mixed: "Mixed",
};

const renderSortIcon = (column: SortKey, sortKey: SortKey, sortDirection: SortDirection) => {
  if (sortKey !== column) return <ChevronsUpDown size={14} aria-hidden="true" />;
  return sortDirection === "asc" ? (
    <ArrowUp size={14} aria-hidden="true" />
  ) : (
    <ArrowDown size={14} aria-hidden="true" />
  );
};

export const ColumnsView = ({ profile }: ColumnsViewProps) => {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const columns = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return profile.columns
      .filter(
        (column) =>
          column.name.toLowerCase().includes(normalizedQuery) ||
          column.inferredType.includes(normalizedQuery),
      )
      .sort((a, b) => {
        const aValue = a[sortKey];
        const bValue = b[sortKey];
        const comparison =
          typeof aValue === "number" && typeof bValue === "number"
            ? aValue - bValue
            : String(aValue).localeCompare(String(bValue));
        return sortDirection === "asc" ? comparison : -comparison;
      });
  }, [profile.columns, query, sortDirection, sortKey]);

  const sortBy = (key: SortKey) => {
    if (sortKey === key) setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  const selectedColumn = profile.columns.find((column) => column.index === selectedIndex);

  return (
    <div className={`columns-layout ${selectedColumn ? "columns-layout--details" : ""}`}>
      <section className="panel columns-panel" aria-labelledby="columns-heading">
        <div className="section-heading section-heading--compact columns-toolbar">
          <div>
            <span className="section-kicker">Column profiles</span>
            <h2 id="columns-heading">Inspect every field</h2>
          </div>
          <label className="search-control">
            <span className="visually-hidden">Search columns</span>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search columns…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>

        <div className="table-scroll">
          <table className="columns-table">
            <thead>
              <tr>
                <th scope="col">
                  <button type="button" onClick={() => sortBy("name")}>
                    Column {renderSortIcon("name", sortKey, sortDirection)}
                  </button>
                </th>
                <th scope="col">
                  <button type="button" onClick={() => sortBy("inferredType")}>
                    Type {renderSortIcon("inferredType", sortKey, sortDirection)}
                  </button>
                </th>
                <th scope="col">
                  <button type="button" onClick={() => sortBy("missingPercentage")}>
                    Missing {renderSortIcon("missingPercentage", sortKey, sortDirection)}
                  </button>
                </th>
                <th scope="col">
                  <button type="button" onClick={() => sortBy("uniqueCount")}>
                    Unique {renderSortIcon("uniqueCount", sortKey, sortDirection)}
                  </button>
                </th>
                <th scope="col">Examples</th>
              </tr>
            </thead>
            <tbody>
              {columns.map((column) => (
                <tr
                  key={column.index}
                  className={selectedIndex === column.index ? "is-selected" : undefined}
                >
                  <th scope="row">
                    <button
                      className="column-name-button"
                      type="button"
                      onClick={() => setSelectedIndex(column.index)}
                      aria-label={`View details for ${column.name}`}
                    >
                      {column.name}
                    </button>
                  </th>
                  <td>
                    <span className={`type-pill type-pill--${column.inferredType}`}>
                      {typeLabels[column.inferredType]}
                    </span>
                  </td>
                  <td>
                    <span className={column.missingCount > 0 ? "metric-warning" : undefined}>
                      {column.missingCount.toLocaleString()} ({column.missingPercentage.toFixed(1)}
                      %)
                    </span>
                  </td>
                  <td>{column.uniqueCount.toLocaleString()}</td>
                  <td>
                    <span className="cell-examples">
                      {column.exampleValues.length > 0 ? column.exampleValues.join(", ") : "None"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {columns.length === 0 && <p className="table-empty">No columns match “{query}”.</p>}
        <p className="table-help">Select a column name to inspect statistics and charts.</p>
      </section>

      {selectedColumn && (
        <Suspense
          fallback={<div className="column-details detail-loading">Loading column details…</div>}
        >
          <ColumnDetails column={selectedColumn} onClose={() => setSelectedIndex(null)} />
        </Suspense>
      )}
    </div>
  );
};
