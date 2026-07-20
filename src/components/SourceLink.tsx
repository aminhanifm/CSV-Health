import { Github } from "lucide-react";

export const SOURCE_REPOSITORY_URL = "https://github.com/aminhanifm/CSV-Health";

export const SourceLink = () => (
  <a
    className="source-link"
    href={SOURCE_REPOSITORY_URL}
    target="_blank"
    rel="noreferrer"
    aria-label="View CSV Health source on GitHub"
  >
    <Github size={16} aria-hidden="true" />
    <span>View source</span>
  </a>
);
