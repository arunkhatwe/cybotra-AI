"use client";

import type { ChangeEvent, DragEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

import { FileUploadButton } from "@/components/home/file-upload-button";
import { PromptToolbar } from "@/components/home/prompt-toolbar";
import { Button } from "@/components/ui/button";

type ModeOption =
  | "General Analysis"
  | "CVE Explainer"
  | "Phishing Review"
  | "ATT&CK Mapping"
  | "Incident Summary"
  | "IOC Triage";

type DepthOption = "Quick" | "Standard" | "Deep";

type PromptComposerProps = {
  prompt: string;
  onPromptChange: (value: string) => void;
  files: File[];
  onFilesChange: (files: File[]) => void;
  onSubmit: () => void;
  isAnalyzing: boolean;
  mode: ModeOption;
  onModeChange: (value: ModeOption) => void;
  depth: DepthOption;
  onDepthChange: (value: DepthOption) => void;
  disabled?: boolean;
  disabledMessage?: string;
};

function mergeFiles(existingFiles: File[], incomingFiles: File[]) {
  const seen = new Set(existingFiles.map((file) => `${file.name}-${file.size}`));
  const nextFiles = [...existingFiles];

  incomingFiles.forEach((file) => {
    const key = `${file.name}-${file.size}`;
    if (!seen.has(key)) {
      seen.add(key);
      nextFiles.push(file);
    }
  });

  return nextFiles;
}

export function PromptComposer({
  prompt,
  onPromptChange,
  files,
  onFilesChange,
  onSubmit,
  isAnalyzing,
  mode,
  onModeChange,
  depth,
  onDepthChange,
  disabled = false,
  disabledMessage,
}: PromptComposerProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const canSubmit = prompt.trim().length > 0 && !disabled;

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "0px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 240)}px`;
  }, [prompt]);

  const addFiles = (incomingFiles: File[]) => {
    onFilesChange(mergeFiles(files, incomingFiles));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);

    const incomingFiles = Array.from(event.dataTransfer.files ?? []);
    if (incomingFiles.length > 0) {
      addFiles(incomingFiles);
    }
  };

  return (
    <div
      className={`glass-panel rounded-[24px] transition ${
        isDragActive
          ? "border-white/14 bg-white/[0.07]"
          : canSubmit
            ? "border-white/12"
            : "border-white/8"
      }`}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragActive(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        event.preventDefault();
        if (event.currentTarget === event.target) {
          setIsDragActive(false);
        }
      }}
      onDrop={handleDrop}
    >
      <div className="px-5 pb-2 pt-5 md:px-6 md:pt-6">
        <div className="flex items-end gap-3">
          <div className="mb-1 shrink-0">
            <FileUploadButton onFilesSelected={addFiles} iconOnly />
          </div>
          <textarea
            ref={textareaRef}
            value={prompt}
            disabled={disabled}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
              onPromptChange(event.target.value)
            }
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.altKey
              ) {
                event.preventDefault();
                onSubmit();
              }
            }}
            placeholder={
              disabled
                ? disabledMessage || "Guest prompt limit reached."
                : "Message Cybotra..."
            }
            rows={1}
            className="max-h-[240px] min-h-[28px] flex-1 resize-none overflow-y-auto border-0 bg-transparent text-[15px] leading-7 text-white outline-none placeholder:text-slate-500 disabled:cursor-not-allowed disabled:text-slate-500"
          />
          <Button
            size="icon"
            className="mb-1 h-10 w-10 shrink-0 rounded-xl bg-white text-slate-950 hover:bg-slate-200 disabled:bg-slate-700 disabled:text-slate-400"
            onClick={onSubmit}
            disabled={!canSubmit || isAnalyzing}
            aria-label={isAnalyzing ? "Analyzing" : "Send prompt"}
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-3 text-xs text-slate-500">
          {disabled
            ? disabledMessage || "Continue with Google to keep chatting."
            : (
                <>
                  <span className="sm:hidden">Tap send to continue.</span>
                  <span className="hidden sm:inline">
                    Press Enter to send. Shift + Enter for a new line.
                  </span>
                </>
              )}
        </div>
      </div>

      <PromptToolbar
        files={files}
        onRemoveFile={(fileName) =>
          onFilesChange(files.filter((file) => file.name !== fileName))
        }
        mode={mode}
        onModeChange={onModeChange}
        depth={depth}
        onDepthChange={onDepthChange}
        isVoiceActive={isVoiceActive}
        onToggleVoice={() => setIsVoiceActive((current) => !current)}
      />
    </div>
  );
}
