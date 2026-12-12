import type { Business } from "@/lib/demo";
export default function Website(p: { b: Business; name: string; item: number; sent: boolean; onItem: (i: number) => void; onSend: () => void; onReset: () => void }) {
  return <div className="rounded-card bg-raised p-10">{p.name}<button id="try-order-from" onClick={p.sent ? p.onReset : p.onSend}>{p.sent ? "Try again" : p.b.action}</button></div>;
}
