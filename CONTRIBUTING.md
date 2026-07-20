# Contributing to CSV Health

Thank you for helping make private, approachable data-quality checks available to more people.

## Before opening an issue

- Search existing issues and discussions.
- Use the bug or feature issue form and include a minimal, generated CSV example when data is needed.
- Never attach confidential, personal, production, or otherwise sensitive CSV data.
- Report security or privacy vulnerabilities through the private process in [SECURITY.md](SECURITY.md).

## Local development

```bash
npm ci
npm run dev
```

Node.js 22.13 or newer is required.

## Making a change

1. Fork the repository and create a focused branch.
2. Keep profiling rules in pure functions under `src/profiling/`.
3. Add or update tests for every parsing, inference, statistics, issue-detection, or export behavior change.
4. Preserve the local-only privacy boundary. CSV contents must not be transmitted, logged, persisted, or added to telemetry.
5. Keep copy non-judgmental: findings are review indicators, not guaranteed mistakes.
6. Avoid new dependencies unless they materially improve the product and cannot be replaced by a small local function.

Run the full local quality gate:

```bash
npm run format
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

## Pull requests

- Complete the pull-request template.
- Explain the user-visible behavior and privacy impact.
- Keep commits and the final diff focused.
- Include screenshots for interface changes, using generated/sample data only.
- Confirm that exported reports still avoid full rows and unnecessary sensitive values.

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Contributions are accepted under the repository's MIT License.
