import { BarChart3, CalendarDays, Hash, Layers3, X } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ColumnProfile } from "../types/profile";

interface ColumnDetailsProps {
  column: ColumnProfile;
  onClose: () => void;
}

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });
const chartColors = ["#196c5b", "#d76b43", "#daa93f", "#638b83", "#a45b72"];

const SummaryItem = ({ label, value }: { label: string; value: string }) => (
  <div className="detail-stat">
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);

export const ColumnDetails = ({ column, onClose }: ColumnDetailsProps) => {
  const numericData = column.numeric
    ? [
        { name: "Minimum", value: column.numeric.min },
        { name: "Median", value: column.numeric.median },
        { name: "Mean", value: column.numeric.mean },
        { name: "Maximum", value: column.numeric.max },
      ]
    : [];
  const categoricalData = column.commonValues.map((item) => ({
    name: item.value.length > 16 ? `${item.value.slice(0, 16)}…` : item.value,
    fullName: item.value,
    count: item.count,
  }));

  return (
    <aside className="column-details" aria-labelledby="column-details-title">
      <div className="column-details__header">
        <div>
          <span className="type-pill">{column.inferredType}</span>
          <h2 id="column-details-title">{column.name}</h2>
        </div>
        <button
          className="icon-button"
          type="button"
          onClick={onClose}
          aria-label="Close column details"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="detail-grid">
        <SummaryItem label="Populated" value={column.nonMissingCount.toLocaleString()} />
        <SummaryItem label="Unique" value={column.uniqueCount.toLocaleString()} />
        <SummaryItem
          label="Missing"
          value={`${column.missingCount.toLocaleString()} (${column.missingPercentage.toFixed(1)}%)`}
        />
        <SummaryItem label="Cardinality" value={`${(column.cardinalityRatio * 100).toFixed(1)}%`} />
      </div>

      {column.numeric && (
        <section className="detail-section" aria-labelledby="numeric-summary">
          <h3 id="numeric-summary">
            <Hash size={16} aria-hidden="true" /> Numerical summary
          </h3>
          <div className="detail-grid detail-grid--small">
            <SummaryItem label="Minimum" value={numberFormat.format(column.numeric.min)} />
            <SummaryItem label="Maximum" value={numberFormat.format(column.numeric.max)} />
            <SummaryItem label="Mean" value={numberFormat.format(column.numeric.mean)} />
            <SummaryItem label="Median" value={numberFormat.format(column.numeric.median)} />
          </div>
          <div
            className="chart-wrap"
            role="img"
            aria-label={`Bar chart comparing the minimum, median, mean, and maximum for ${column.name}`}
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={numericData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ded9ce" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} width={48} fontSize={11} />
                <Tooltip formatter={(value) => numberFormat.format(Number(value))} />
                <Bar dataKey="value" radius={[5, 5, 0, 0]} fill="#196c5b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="detail-note">
            {column.numeric.outlierCount} value{column.numeric.outlierCount === 1 ? "" : "s"}{" "}
            outside the 1.5× IQR fences.
          </p>
        </section>
      )}

      {column.date && (
        <section className="detail-section" aria-labelledby="date-summary">
          <h3 id="date-summary">
            <CalendarDays size={16} aria-hidden="true" /> Date range
          </h3>
          <div className="detail-grid detail-grid--small">
            <SummaryItem label="Earliest" value={column.date.earliest.slice(0, 10)} />
            <SummaryItem label="Latest" value={column.date.latest.slice(0, 10)} />
          </div>
        </section>
      )}

      {categoricalData.length > 0 && !column.numeric && (
        <section className="detail-section" aria-labelledby="common-values">
          <h3 id="common-values">
            <BarChart3 size={16} aria-hidden="true" /> Most common values
          </h3>
          <div
            className="chart-wrap"
            role="img"
            aria-label={`Bar chart showing the most common values for ${column.name}`}
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={categoricalData}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 10, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#ded9ce" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tickLine={false}
                  axisLine={false}
                  width={96}
                  fontSize={11}
                />
                <Tooltip
                  formatter={(value) => [`${Number(value).toLocaleString()} rows`, "Count"]}
                  labelFormatter={(_, payload) => payload[0]?.payload.fullName ?? ""}
                />
                <Bar dataKey="count" radius={[0, 5, 5, 0]}>
                  {categoricalData.map((entry, index) => (
                    <Cell key={entry.fullName} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <section className="detail-section" aria-labelledby="example-values">
        <h3 id="example-values">
          <Layers3 size={16} aria-hidden="true" /> Example values
        </h3>
        {column.exampleValues.length > 0 ? (
          <ul className="example-values">
            {column.exampleValues.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
        ) : (
          <p className="muted-copy">No populated values to show.</p>
        )}
      </section>
    </aside>
  );
};
