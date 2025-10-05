export default function Badge({ text, tone="yellow" }:{text:string; tone?: "yellow"|"green"|"red"}) {
  return <span className={`badge badge--${tone}`}>{text}</span>;
}
