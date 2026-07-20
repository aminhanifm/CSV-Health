# Changelog

All notable changes to CSV Health are documented in this file.

## 1.0.0 - 2026-07-20

### Added

- Privacy-first CSV analysis that runs entirely in the web browser without uploading source files.
- Dataset-level profiling for row counts, column counts, completeness, duplicates, and parsing messages.
- Column-level profiling for inferred types, missing values, unique values, common values, numerical summaries, and date ranges.
- Data-quality indicators for structural errors, missing values, duplicates, empty data, mixed types, inconsistent dates, unusual numerical values, constants, and high-cardinality text.
- Scannable finding totals, severity and category filters, and an accessible control for revealing all findings.
- Privacy-conscious Markdown and JSON report exports that omit complete source rows and example values.
- Responsive and accessible landing, overview, column detail, and data preview experiences.
- Unit and integration coverage for parsing, profiling, inference, exports, application flows, and finding filters.
- Playwright coverage for essential browser journeys, downloads, file validation, and report exploration.
- Continuous integration for formatting, linting, type checking, tests, production builds, and browser journeys.
- Public deployment at https://aminhanifm.github.io/projects/csv-health/.

### Privacy

- No backend, authentication, cloud uploads, analytics, trackers, advertising, or remote APIs.
- Selected CSV contents remain in browser memory for the current page session.
