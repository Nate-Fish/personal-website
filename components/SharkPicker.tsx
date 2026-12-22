"use client";

import { useEffect, useState } from "react";
import type { BriefItem } from "@/lib/shark-bytes";
import { BriefList } from "./SharkBrief";
import SharkCopy from "./SharkCopy";
import SharkSignup from "./SharkSignup";

export type PickerEdition = {
  id: string;
  name: string;
  blurb: string;
  latest?: { path: string; number: string; date: string; week: string; title: string; brief: BriefItem[] };
};
export type PickerIssue = { path: string; edition: string; editionName: string; number: string; title: string; date: string };

const KEY = "shark-bytes:editions";

// Pick editions (or all of them). The choice stays in this browser and in the URL (?e=dns,web),
// so a filtered view can be bookmarked or shared.
export default function SharkPicker({ editions, archive }: { editions: PickerEdition[]; archive: PickerIssue[] }) {
  const all = editions.map((e) => e.id);
  const [picked, setPicked] = useState<string[]>(all);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("e");
    const saved = fromUrl ?? window.localStorage.getItem(KEY);
    if (saved) {
      const ids = saved.split(",").filter((id) => all.includes(id));
      if (ids.length) setPicked(ids);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function save(ids: string[]) {
    setPicked(ids);
    const value = ids.length === all.length ? "" : ids.join(",");
    if (value) window.localStorage.setItem(KEY, value);
    else window.localStorage.removeItem(KEY);
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("e", value);
    else url.searchParams.delete("e");
    window.history.replaceState(null, "", url);
  }

  const isAll = picked.length === all.length;
  const toggle = (id: string) => {
    if (isAll) return save([id]); // from "All", a click narrows to that one edition
    const next = picked.includes(id) ? picked.filter((p) => p !== id) : all.filter((a) => a === id || picked.includes(a));
    save(next.length ? next : all);
  };

  const shown = editions.filter((e) => picked.includes(e.id));
  const groups = shown
    .filter((e) => e.latest?.brief.length)
    .map((e) => ({ heading: `Shark Bytes · ${e.name} · week of ${e.latest!.week}`, items: e.latest!.brief }));
  const rows = archive.filter((r) => picked.includes(r.edition));

  return (
    <>
      <section className="sb-picker" aria-labelledby="editions-label">
        <div className="grid sb-picker-head">
          <h2 id="editions-label" className="h-reset side mono-label">Your editions</h2>
          <div className="sb-chips" role="group" aria-label="Editions">
            <button type="button" className={`sb-chip mono-label${isAll ? " on" : ""}`} aria-pressed={isAll} onClick={() => save(all)}>
              All
            </button>
            {editions.map((e) => {
              const on = !isAll && picked.includes(e.id);
              return (
                <button key={e.id} type="button" className={`sb-chip mono-label${on ? " on" : ""}`} aria-pressed={on} onClick={() => toggle(e.id)} title={e.blurb}>
                  {e.name}
                </button>
              );
            })}
          </div>
          <p className="note sb-picker-note">
            {isAll ? "Showing every edition. Pick one or more to narrow it down." : `Showing ${picked.length} of ${all.length} editions. Your pick is saved in this browser.`}
          </p>
        </div>
      </section>

      <SharkSignup editions={picked} names={Object.fromEntries(editions.map((e) => [e.id, e.name]))} />

      <section className="sb-thisweek" aria-labelledby="week-label">
        <div className="grid sb-week-head">
          <h2 id="week-label" className="h-reset side mono-label">This week, in brief</h2>
          <div className="sb-week-copy">
            <SharkCopy groups={groups} label={groups.length > 1 ? `Copy all ${groups.length} briefs` : "Copy the brief"} />
          </div>
        </div>
        {shown.map((e) => (
          <div key={e.id} className="grid sb-week-row">
            <div className="side sb-week-ed">
              <a className="ul sb-week-name" href={`/shark-bytes/${e.id}`}>{e.name}</a>
              {e.latest ? (
                <span className="mono-label muted">Issue {e.latest.number} · Week of {e.latest.week}</span>
              ) : null}
            </div>
            <div className="sb-week-body">
              {e.latest ? (
                <>
                  <BriefList items={e.latest.brief} />
                  <a className="ul mono-label sb-week-more" href={`/shark-bytes/${e.latest.path}`}>Read issue {e.latest.number}: {e.latest.title} →</a>
                </>
              ) : (
                <p className="muted sb-week-soon">{e.blurb} The first issue lands on the next Wednesday run.</p>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="sb-archive" aria-labelledby="archive-label">
        <div className="grid sb-archive-head">
          <h2 id="archive-label" className="h-reset side mono-label">Archive</h2>
        </div>
        <ol className="sb-archive-list">
          {rows.map((i) => (
            <li key={i.path}>
              <a className="sb-archive-row" href={`/shark-bytes/${i.path}`}>
                <span className="mono-label muted">{i.editionName} · {i.number}</span>
                <span className="sb-archive-title">{i.title}</span>
                <span className="mono-label muted sb-archive-date">{i.date}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
