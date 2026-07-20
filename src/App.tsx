import { useLayoutEffect, useRef, useState } from "react";
import { ResultsShell } from "./components/ResultsShell";
import { UploadPanel } from "./components/UploadPanel";
import { SAMPLE_CSV, SAMPLE_FILE_NAME } from "./data/sampleCsv";
import { parseCsvText } from "./profiling/parser";
import { profileParsedCsv } from "./profiling/profiler";
import type { DatasetProfile, FileMetadata } from "./types/profile";

const MAX_FILE_SIZE = 25 * 1024 * 1024;

type AppState =
  | { status: "idle"; error?: string }
  | { status: "loading" }
  | { status: "ready"; profile: DatasetProfile };

const waitForPaint = (): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, 0));

const readFileAsText = (file: File): Promise<string> => {
  if (typeof file.text === "function") return file.text();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result ?? "")));
    reader.addEventListener("error", () => reject(reader.error ?? new Error("File read failed")));
    reader.readAsText(file);
  });
};

export const App = () => {
  const [state, setState] = useState<AppState>({ status: "idle" });
  const analysisId = useRef(0);

  useLayoutEffect(() => {
    if (state.status === "ready") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [state.status]);

  const analyzeText = async (text: string, file: FileMetadata) => {
    const currentAnalysis = ++analysisId.current;
    setState({ status: "loading" });
    await waitForPaint();

    try {
      const parsed = parseCsvText(text);
      if (parsed.headers.length === 0) {
        const reason = parsed.errors[0]?.message ?? "No usable CSV headers were found.";
        if (analysisId.current === currentAnalysis) setState({ status: "idle", error: reason });
        return;
      }
      const profile = profileParsedCsv(parsed, file);
      if (analysisId.current === currentAnalysis) setState({ status: "ready", profile });
    } catch {
      if (analysisId.current === currentAnalysis) {
        setState({
          status: "idle",
          error:
            "The file could not be read as CSV. Check its encoding and quoting, then try again.",
        });
      }
    }
  };

  const analyzeFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setState({ status: "idle", error: "Choose a file with a .csv extension." });
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setState({
        status: "idle",
        error: "This file is larger than the 25 MB browser-safety limit.",
      });
      return;
    }

    try {
      await analyzeText(await readFileAsText(file), { name: file.name, size: file.size });
    } catch {
      setState({
        status: "idle",
        error: "The browser could not read this file. Check its permissions and try again.",
      });
    }
  };

  const analyzeSample = () => {
    const size = new TextEncoder().encode(SAMPLE_CSV).byteLength;
    void analyzeText(SAMPLE_CSV, { name: SAMPLE_FILE_NAME, size });
  };

  if (state.status === "ready") {
    return (
      <ResultsShell
        profile={state.profile}
        onReset={() => {
          analysisId.current += 1;
          setState({ status: "idle" });
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <>
      <UploadPanel
        onFile={(file) => void analyzeFile(file)}
        onSample={analyzeSample}
        error={state.status === "idle" ? state.error : undefined}
        isLoading={state.status === "loading"}
      />
      <div className="visually-hidden" role="status" aria-live="polite">
        {state.status === "loading"
          ? "Analyzing CSV locally."
          : (state.error ?? "Ready for a CSV file.")}
      </div>
    </>
  );
};
