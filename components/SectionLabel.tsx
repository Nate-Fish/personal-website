export default function SectionLabel({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span className={`section-label mono-label${light ? " on-dark" : ""}`}>
      <span className="mark" aria-hidden="true" />
      {children}
    </span>
  );
}
