import type { Business } from "@/lib/demo";
export default function Found({ b, name }: { b: Business; name: string }) { return <div className="rounded-card bg-raised p-10">{b.search} {name}</div>; }
