type SuggestionChipsProps = {
  items: string[];
  onSelect: (item: string) => void;
};

export function SuggestionChips({
  items,
  onSelect,
}: SuggestionChipsProps) {
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-slate-300 transition hover:border-white/15 hover:bg-white/[0.07] hover:text-white"
            onClick={() => onSelect(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
