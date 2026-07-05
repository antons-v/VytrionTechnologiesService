"use client";

import React, { useState } from 'react'

const ERROR_IMG_SRC =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg=='

// Widths the Next image optimizer will pre-render for the srcSet.
const OPT_WIDTHS = [256, 384, 640, 828, 1080]
// Sensible default for the card/thumbnail grids this component is mostly used
// in. Large/full-width usages can pass an explicit `sizes` to fetch sharper.
const DEFAULT_SIZES = '(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 33vw'

// Route a URL through Next's image optimizer (AVIF/WebP + resize). Only works
// for root-relative ("/…") or absolute http(s) URLs — never data:/blob:.
function buildOptimized(src: string): { srcSet: string; src: string } | null {
  const canOptimize = src.startsWith('/') || /^https?:\/\//i.test(src)
  if (!canOptimize) return null
  const u = encodeURIComponent(src)
  const srcSet = OPT_WIDTHS.map((w) => `/_next/image?url=${u}&w=${w}&q=75 ${w}w`).join(', ')
  return { srcSet, src: `/_next/image?url=${u}&w=1080&q=75` }
}

export function ImageWithFallback(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  // Two-stage degradation: optimized → original → error placeholder. This keeps
  // images working even if the optimizer rejects/ times out on a given source.
  const [stage, setStage] = useState<'opt' | 'raw' | 'error'>('opt')

  const { src, alt, style, className, sizes, ...rest } = props

  // Handle empty string or null/undefined src
  const imageSrc = src && typeof src === 'string' && src.trim() !== '' ? src : null

  // If no valid src, show placeholder
  if (!imageSrc || stage === 'error') {
    return (
      <div className={`block bg-slate-100 ${className ?? ''}`} style={style}>
        <div className="flex items-center justify-center w-full h-full">
          {imageSrc ? (
            <img src={ERROR_IMG_SRC} alt="Error loading image" {...rest} data-original-url={imageSrc} />
          ) : (
            <div className="text-slate-400 text-xs">No Image</div>
          )}
        </div>
      </div>
    )
  }

  const opt = stage === 'opt' ? buildOptimized(imageSrc) : null

  const handleError = () => {
    // Optimized URL failed → retry with the raw source before giving up.
    if (stage === 'opt' && buildOptimized(imageSrc)) setStage('raw')
    else setStage('error')
  }

  return (
    <img
      src={opt ? opt.src : imageSrc}
      srcSet={opt ? opt.srcSet : undefined}
      sizes={opt ? (sizes ?? DEFAULT_SIZES) : sizes}
      alt={alt}
      className={className}
      style={style}
      loading="lazy"
      decoding="async"
      {...rest}
      onError={handleError}
    />
  )
}
