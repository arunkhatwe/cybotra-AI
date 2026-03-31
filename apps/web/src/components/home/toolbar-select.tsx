import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

type ToolbarSelectProps<T extends string> = {
  value: T;
  options: T[];
  onChange: (value: T) => void;
  className?: string;
};

export function ToolbarSelect<T extends string>({
  value,
  options,
  onChange,
  className,
}: ToolbarSelectProps<T>) {
  return (
    <Select.Root value={value} onValueChange={(nextValue) => onChange(nextValue as T)}>
      <Select.Trigger
        className={`inline-flex h-11 min-w-[160px] items-center justify-between rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0.025))] px-4 text-[14px] font-medium tracking-[0.01em] text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.035)] outline-none transition hover:bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.035))] data-[state=open]:bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.04))] ${className ?? ""}`}
        aria-label="Select option"
      >
        <Select.Value className="min-w-0 flex-1 truncate pr-3 text-left" />
        <Select.Icon>
          <ChevronDown className="h-4 w-4 text-slate-500" />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={8}
          className="z-50 overflow-hidden rounded-2xl bg-[linear-gradient(180deg,rgba(15,18,26,0.98),rgba(9,12,18,0.98))] p-1.5 text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-xl"
        >
          <Select.Viewport className="min-w-[var(--radix-select-trigger-width)]">
            {options.map((option) => (
              <Select.Item
                key={option}
                value={option}
                className="relative flex h-11 cursor-pointer select-none items-center rounded-xl px-3 pr-9 text-[14px] font-medium text-slate-200 outline-none transition data-[highlighted]:bg-white/[0.08] data-[highlighted]:text-white"
              >
                <Select.ItemText>{option}</Select.ItemText>
                <Select.ItemIndicator className="absolute right-3 inline-flex items-center text-slate-300">
                  <Check className="h-4 w-4" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
