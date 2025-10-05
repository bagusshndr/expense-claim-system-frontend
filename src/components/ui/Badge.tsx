export default function Badge(
  { text, tone="gray" }: { text: string; tone?: "gray"|"yellow"|"green"|"red" }
) {
  const map:any = {
    gray:   "bg-slate-100 text-slate-800 border-slate-200",
    yellow: "bg-amber-100 text-amber-900 border-amber-200",
    green:  "bg-emerald-100 text-emerald-900 border-emerald-200",
    red:    "bg-rose-100 text-rose-900 border-rose-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${map[tone]}`}>
      {text}
    </span>
  );
}
