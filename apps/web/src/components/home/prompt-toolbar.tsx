import { X } from "lucide-react";

import { ToolbarSelect } from "@/components/home/toolbar-select";
import { VoiceButton } from "@/components/home/voice-button";

type ModeOption =
  | "General Analysis"
  | "CVE Explainer"
  | "Phishing Review"
  | "ATT&CK Mapping"
  | "Incident Summary"
  | "IOC Triage";

type DepthOption = "Quick" | "Standard" | "Deep";

const modeOptions: ModeOption[] = [
  "General Analysis",
  "CVE Explainer",
  "Phishing Review",
  "ATT&CK Mapping",
  "Incident Summary",
  "IOC Triage",
];

const depthOptions: DepthOption[] = ["Quick", "Standard", "Deep"];

function VoiceWaveIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="1" y="6.5" width="2" height="5" rx="1" fill="currentColor" />
      <rect x="4.5" y="4.5" width="2" height="9" rx="1" fill="currentColor" />
      <rect x="8" y="1" width="2" height="16" rx="1" fill="currentColor" />
      <rect x="11.5" y="4.5" width="2" height="9" rx="1" fill="currentColor" />
      <rect x="15" y="6.5" width="2" height="5" rx="1" fill="currentColor" />
    </svg>
  );
}

type PromptToolbarProps = {
  files: File[];
  onRemoveFile: (fileName: string) => void;
  mode: ModeOption;
  onModeChange: (value: ModeOption) => void;
  depth: DepthOption;
  onDepthChange: (value: DepthOption) => void;
  isVoiceActive: boolean;
  onToggleVoice: () => void;
};

export function PromptToolbar({
  files,
  onRemoveFile,
  mode,
  onModeChange,
  depth,
  onDepthChange,
  isVoiceActive,
  onToggleVoice,
}: PromptToolbarProps) {
  return (
    <div className="relative px-4 pb-4 pt-4 md:px-5">
      <div className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent md:inset-x-6" />
      {files.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {files.map((file) => (
            <span
              key={`${file.name}-${file.size}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-slate-200"
            >
              <span className="max-w-[180px] truncate">{file.name}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                className="rounded-full text-slate-400 transition hover:text-white"
                onClick={() => onRemoveFile(file.name)}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <ToolbarSelect
            value={mode}
            options={modeOptions}
            onChange={onModeChange}
            className="hidden lg:inline-flex min-w-[176px] w-[176px]"
          />
          <ToolbarSelect
            value={depth}
            options={depthOptions}
            onChange={onDepthChange}
            className="min-w-[118px] w-[118px] sm:min-w-[124px] sm:w-[124px]"
          />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <VoiceButton active={isVoiceActive} onToggle={onToggleVoice} />
          <button
            type="button"
            aria-label="Start live conversation with Cybotra"
            title="Start live conversation with Cybotra"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.025))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.035)] transition hover:bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.035))]"
          >
            <VoiceWaveIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
