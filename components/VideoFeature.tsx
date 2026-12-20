"use client";

import { useState } from "react";
import { panwFeature } from "@/content/work";

// Shows a poster first; the LinkedIn player only loads when someone presses play.
export default function VideoFeature() {
  const { video, product } = panwFeature;
  const [playing, setPlaying] = useState(false);

  return (
    <div className="feature grid-sub">
      <figure className="video">
        {playing ? (
          <div className="video-frame">
            <iframe src={video.embedUrl} title={`${video.title} (video on LinkedIn)`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
          </div>
        ) : (
          <button type="button" className="video-poster" onClick={() => setPlaying(true)} aria-label={`Play video: ${video.title}`}>
            <span className="mono-label muted poster-meta">{video.source} · Video · {video.length}</span>
            <span className="play" aria-hidden="true"><span /></span>
            <span className="poster-title">{video.title} <span className="muted">{video.rest}</span></span>
          </button>
        )}
        <figcaption className="note">
          {video.note}{" "}
          <a className="ul-dark" href={video.postUrl} target="_blank" rel="noopener">Watch on LinkedIn ↗</a>
        </figcaption>
      </figure>
      <div className="product">
        <div className="mono-label muted">The product</div>
        <p className="product-name">{product.name}</p>
        <p className="product-body">{product.body}</p>
        <a className="link-accent mono-label" href={product.href} target="_blank" rel="noopener">{product.linkLabel} ↗</a>
      </div>
    </div>
  );
}
