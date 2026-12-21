type Photo = { src: string; alt: string; label: string; hint: string };

// A photo in black and white, or a labelled empty frame until one is added.
export default function PhotoSlot({ photo, ratio, className = "" }: { photo: Photo; ratio: string; className?: string }) {
  if (photo.src) {
    return (
      <figure className={`photo ${className}`} style={{ aspectRatio: ratio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.src} alt={photo.alt} loading="lazy" />
      </figure>
    );
  }
  return (
    <figure className={`photo photo-empty ${className}`} style={{ aspectRatio: ratio }} aria-label={`Placeholder: ${photo.label}`}>
      <svg className="photo-x" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0L100 100M100 0L0 100" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="photo-cap">
        <span className="mono-label">{photo.label}</span>
        <span className="note">{photo.hint}</span>
      </figcaption>
    </figure>
  );
}
