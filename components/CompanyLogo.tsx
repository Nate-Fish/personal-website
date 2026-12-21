// Monochrome company marks, drawn in the current text colour.
// Palo Alto Networks and Apple paths come from Simple Icons (CC0).
// The Rilla mark is a simplified redraw of its waveform icon.

const marks: Record<string, React.ReactNode> = {
  "Palo Alto Networks": <path d="m10.278 15.443 1.705 1.705-3.426 3.426-3.427-3.426 8.592-8.591-1.705-1.705 3.426-3.426 3.427 3.426-8.592 8.591zM0 12.017l3.426 3.426 8.591-8.59-3.426-3.427L0 12.017zm11.983 5.13 3.426 3.427L24 11.983l-3.426-3.426-8.591 8.59z" />,
  Apple: <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />,
  Rilla: (
    <>
      <rect x="3.2" y="8.6" width="1.6" height="6.8" rx=".8" />
      <rect x="6.9" y="7" width="2.2" height="10" rx="1.1" />
      <rect x="10.6" y="4.6" width="2.8" height="14.8" rx="1.4" />
      <rect x="14.9" y="7" width="2.2" height="10" rx="1.1" />
      <rect x="19.2" y="8.6" width="1.6" height="6.8" rx=".8" />
    </>
  ),
};

export default function CompanyLogo({ name }: { name: string }) {
  const mark = marks[name];
  if (!mark) return null;
  return (
    <svg className="role-logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      {mark}
    </svg>
  );
}
