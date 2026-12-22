// Writes the latest DNS issue's email to /tmp/shark-bytes-email.html so you can open it in a browser.
import fs from "node:fs";
import { getIssues } from "../../lib/shark-bytes.ts";
import { render } from "./send.mts";

const issue = getIssues("dns")[0];
if (!issue) throw new Error("No issues yet.");
const out = process.argv[2] || "/tmp/shark-bytes-email.html";
fs.writeFileSync(out, render(issue).html);
console.log(`Wrote ${out}`);
