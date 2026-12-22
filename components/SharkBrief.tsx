import type { BriefItem } from "@/lib/shark-bytes";
import SharkCopy from "./SharkCopy";

export function BriefList({ items }: { items: BriefItem[] }) {
  return (
    <ul className="sb-brief-list">
      {items.map((i, n) => (
        <li key={n}>
          {i.text}
          {i.source ? (
            <>
              {" "}
              <a className="sb-src" href={i.source.href} target="_blank" rel="noopener">
                {i.source.name}<span aria-hidden="true"> ↗</span>
              </a>
            </>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

// One issue's brief, with its copy button.
export default function SharkBrief({ items, heading }: { items: BriefItem[]; heading: string }) {
  return (
    <div className="sb-brief">
      <BriefList items={items} />
      <SharkCopy groups={[{ heading, items }]} />
    </div>
  );
}
