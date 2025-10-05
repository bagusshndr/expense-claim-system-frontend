import type { PropsWithChildren, ReactNode } from "react";

export function Card({ children }: PropsWithChildren) {
  return <div className="card">{children}</div>;
}
export function CardHeader({ title, subtitle }: { title: ReactNode; subtitle?: ReactNode }) {
  return (
    <div style={{marginBottom:12}}>
      <div className="card__title">{title}</div>
      {subtitle && <div className="card__subtitle">{subtitle}</div>}
    </div>
  );
}
