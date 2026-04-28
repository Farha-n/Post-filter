"use client";

import { useState } from "react";
import { createFallbackImage } from "@/lib/imageFallback";

export default function PostCard({ post, saved = false, onToggleSave }) {
  const [imageSrc, setImageSrc] = useState(post.imageUrl || createFallbackImage(post));

  return (
    <article className="panel post-card">
      <img
        className="post-image"
        src={imageSrc}
        alt={post.caption || post.infrastructureType}
        loading="lazy"
        onError={() => setImageSrc(createFallbackImage(post))}
      />
      <div className="post-body">
        <div className="post-topline">
          <span className="pill">{post.infrastructureType}</span>
          <div className="post-actions">
            <span className="muted">{Math.round((post.infrastructureConfidence || 0) * 100)}% confidence</span>
            <button
              className="secondary-button"
              type="button"
              onClick={() => onToggleSave?.(post)}
            >
              {saved ? "Saved locally" : "Save locally"}
            </button>
          </div>
        </div>
        <h3>{post.caption}</h3>
        <p className="muted">
          {post.city || "Unknown city"}, {post.region || "Unknown region"}, {post.country || "Unknown country"}
        </p>
        <p className="muted">Source: {post.source}</p>
        <div className="labels">
          {post.detectionLabels?.slice(0, 6).map((label) => (
            <span className="label-chip" key={label}>
              {label}
            </span>
          ))}
        </div>
        <div style={{ marginTop: 16 }}>
          <a href={post.postUrl} target="_blank" rel="noreferrer" className="pill">
            Open source post
          </a>
        </div>
      </div>
    </article>
  );
}
