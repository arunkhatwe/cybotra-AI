import { Mic } from "lucide-react";

type VoiceButtonProps = {
  active: boolean;
  onToggle: () => void;
};

export function VoiceButton({ active, onToggle }: VoiceButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label="Dictate prompt"
      title="Dictate prompt"
      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.035)] transition ${
        active
          ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0.08))] text-white"
          : "bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.025))] text-slate-300 hover:bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.035))] hover:text-white"
      }`}
      onClick={onToggle}
    >
      <Mic className="h-4 w-4" />
    </button>
  );
}
