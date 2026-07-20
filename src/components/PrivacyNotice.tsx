import { LockKeyhole } from "lucide-react";

interface PrivacyNoticeProps {
  compact?: boolean;
}

export const PrivacyNotice = ({ compact = false }: PrivacyNoticeProps) => (
  <div className={compact ? "privacy-notice privacy-notice--compact" : "privacy-notice"}>
    <LockKeyhole size={compact ? 15 : 18} aria-hidden="true" />
    <span>
      <strong>Your data stays on your device.</strong>{" "}
      {!compact && "CSV Health processes files entirely inside your browser."}
    </span>
  </div>
);
