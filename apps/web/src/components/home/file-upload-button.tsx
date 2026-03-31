import { useRef } from "react";
import { Paperclip } from "lucide-react";

const acceptedFileTypes = ".pdf,.doc,.docx,.txt,.csv,.json,.md,.log";

type FileUploadButtonProps = {
  onFilesSelected: (files: File[]) => void;
  iconOnly?: boolean;
};

export function FileUploadButton({
  onFilesSelected,
  iconOnly = false,
}: FileUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="flex flex-col">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={acceptedFileTypes}
        className="hidden"
        onChange={(event) => {
          const nextFiles = Array.from(event.target.files ?? []);
          if (nextFiles.length > 0) {
            onFilesSelected(nextFiles);
          }

          event.target.value = "";
        }}
      />

      <button
        type="button"
        aria-label="Attach file"
        title="Attach file"
        className={`inline-flex h-10 items-center justify-center rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.025))] text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.035)] transition hover:bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.035))] ${
          iconOnly ? "w-10" : "gap-2 px-4 text-[13px] font-medium tracking-[0.01em]"
        }`}
        onClick={() => inputRef.current?.click()}
      >
        <Paperclip className="h-4 w-4" />
        {!iconOnly && <span>Attach file</span>}
      </button>
    </div>
  );
}
