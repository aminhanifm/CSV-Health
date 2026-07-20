import { useRef, useState } from "react";
import { FileSpreadsheet, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";
import { Brand } from "./Brand";
import { PrivacyNotice } from "./PrivacyNotice";
import { SourceLink } from "./SourceLink";

interface UploadPanelProps {
  onFile: (file: File) => void;
  onSample: () => void;
  error?: string;
  isLoading: boolean;
}

export const UploadPanel = ({ onFile, onSample, error, isLoading }: UploadPanelProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <main className="landing-shell">
      <nav className="landing-nav" aria-label="Primary navigation">
        <Brand />
        <a className="text-link" href="#privacy">
          Privacy
        </a>
      </nav>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow">
            <ShieldCheck size={15} aria-hidden="true" /> Private by design. No upload required.
          </span>
          <h1 id="hero-title">
            Know your data
            <br />
            <em>before you trust it.</em>
          </h1>
          <p className="hero-lede">
            Drop in a CSV and get a clear, practical quality report in seconds, without your file
            ever leaving this browser.
          </p>
          <div className="hero-points" aria-label="Product benefits">
            <span>Missing values</span>
            <span>Type consistency</span>
            <span>Duplicates & outliers</span>
          </div>
        </div>

        <div className="upload-card-wrap">
          <div className="upload-card">
            <input
              ref={inputRef}
              className="visually-hidden"
              id="csv-file"
              type="file"
              accept=".csv,text/csv"
              disabled={isLoading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onFile(file);
                event.target.value = "";
              }}
            />
            <div
              className={`drop-zone ${isDragging ? "drop-zone--active" : ""}`}
              onDragEnter={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={(event) => {
                event.preventDefault();
                if (event.currentTarget === event.target) setIsDragging(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                const file = event.dataTransfer.files[0];
                if (file) onFile(file);
              }}
            >
              <div className="upload-icon" aria-hidden="true">
                {isLoading ? <span className="spinner" /> : <UploadCloud size={29} />}
              </div>
              <h2>{isLoading ? "Checking your CSV…" : "Drop your CSV here"}</h2>
              <p>or choose a file from your device</p>
              <button
                className="button button--primary"
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isLoading}
              >
                <FileSpreadsheet size={17} aria-hidden="true" /> Choose CSV file
              </button>
              <span className="file-hint">CSV only · Up to 25 MB · UTF-8 recommended</span>
            </div>

            <div className="sample-row">
              <span>Not ready with a file?</span>
              <button className="button-link" type="button" onClick={onSample} disabled={isLoading}>
                <Sparkles size={15} aria-hidden="true" /> Try the sample dataset
              </button>
            </div>

            {error && (
              <div className="upload-error" role="alert">
                <strong>We couldn’t analyze that file.</strong>
                <span>{error}</span>
              </div>
            )}
          </div>
          <PrivacyNotice />
        </div>
      </section>

      <section className="trust-strip" aria-label="How CSV Health works">
        <article>
          <span className="step-number">01</span>
          <h2>Open locally</h2>
          <p>Your browser reads the file. There is no upload endpoint.</p>
        </article>
        <article>
          <span className="step-number">02</span>
          <h2>Profile instantly</h2>
          <p>Deterministic checks surface patterns worth reviewing.</p>
        </article>
        <article>
          <span className="step-number">03</span>
          <h2>Export safely</h2>
          <p>Download aggregate findings without full source rows.</p>
        </article>
      </section>

      <section className="privacy-section" id="privacy" aria-labelledby="privacy-title">
        <div>
          <span className="eyebrow">Privacy, without fine print</span>
          <h2 id="privacy-title">The file stays where it belongs: with you.</h2>
        </div>
        <p>
          CSV Health has no backend, accounts, analytics, trackers, or cloud storage. Parsing,
          statistics, previews, and report generation all happen in this tab. Closing or resetting
          the page clears the analyzed dataset from the application.
        </p>
      </section>

      <footer className="site-footer">
        <Brand />
        <div className="footer-meta">
          <span>Open source · MIT licensed</span>
          <SourceLink />
        </div>
      </footer>
    </main>
  );
};
