export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  variant?: 'underline' | 'pill';
}

export function Tabs<T extends string>({
  items,
  activeId,
  onChange,
  variant = 'pill',
}: TabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div className="flex items-center gap-6 border-b border-slate-200 overflow-x-auto">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`pb-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[#6366F1] text-[#312E81]'
                  : 'border-transparent text-slate-500 hover:text-[#312E81]'
              }`}
            >
              {item.label}
              {item.count !== undefined && (
                <span className="ml-1.5 text-xs opacity-80">({item.count})</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EEF2FF]/70 border border-[#A5B4FC]/40">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              active
                ? 'bg-white text-[#312E81] shadow-sm border border-[#A5B4FC]/60'
                : 'text-slate-600 hover:text-[#312E81]'
            }`}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                className={`ml-1.5 ${
                  active ? 'text-[#6366F1]' : 'text-slate-400'
                }`}
              >
                ({item.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
