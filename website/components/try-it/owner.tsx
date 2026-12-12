import type { Business, Row } from "@/lib/demo";
export default function Owner(p: { b: Business; name: string; rows: Row[]; count: number; arrived: boolean; question: number; onAsk: (i: number) => void }) {
  return <div id="try-owner" className="rounded-card bg-raised p-10"><p id="try-order-to">{p.b.ownerTitle}</p>{p.rows.map((r) => <p key={r.who}>{r.who} {r.what}</p>)}{p.count}</div>;
}
