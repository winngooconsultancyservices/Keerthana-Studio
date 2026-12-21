import React, { useEffect, useRef } from 'react';
import { REVIEWS_ROW_ONE, REVIEWS_ROW_TWO } from '../data/reviewsData';
import { useReveal } from '../hooks/useReveal';
import './Reviews.css';

const ALL_REVIEWS = [...REVIEWS_ROW_ONE, ...REVIEWS_ROW_TWO];

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function StarRating({ count = 5 }) {
  return (
    <div className="review-stars" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: count }).map((_, idx) => (
        <svg
          key={idx}
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <article className="review-card">
      <div className="review-author">
        <span className="review-avatar" aria-hidden="true">
          {getInitials(review.name)}
        </span>
        <div className="review-author-meta">
          <h3 className="review-author-name">{review.name}</h3>
          <span className="review-author-sub">
            {review.badge} &middot; {review.timeAgo}
          </span>
        </div>
      </div>

      <StarRating count={review.rating} />

      <p className="review-quote">&ldquo;{review.text}&rdquo;</p>
    </article>
  );
}

export default function Reviews() {
  const [headerRef, headerVisible] = useReveal();
  const scrollerRef = useRef(null);
  const pausedRef = useRef(false);

  // Smooth continuous horizontal auto-scrolling with seamless loop & pause-on-hover
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    let rafId;
    let accumulator = 0;

    const tick = () => {
      if (!pausedRef.current && el) {
        accumulator += 0.65;
        if (accumulator >= 1) {
          const step = Math.floor(accumulator);
          accumulator -= step;
          el.scrollLeft += step;

          const halfWidth = el.scrollWidth / 2;
          if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
            el.scrollLeft -= halfWidth;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section id="reviews" className="reviews-section" aria-labelledby="reviews-heading">
      <div className="container">
        <div
          ref={headerRef}
          className={`reviews-header-centered reveal${headerVisible ? ' is-visible' : ''}`}
        >
          <h2 id="reviews-heading" className="section-title">
            What Our Clients Say
          </h2>
        </div>
      </div>

      <div className="reviews-scroller-wrap">
        <div
          ref={scrollerRef}
          className="reviews-scroller"
          aria-label="Horizontal scrolling client review cards"
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
          }}
          onTouchStart={() => {
            pausedRef.current = true;
          }}
          onTouchEnd={() => {
            setTimeout(() => {
              pausedRef.current = false;
            }, 1800);
          }}
        >
          {ALL_REVIEWS.map((review) => (
            <ReviewCard key={`a-${review.id}`} review={review} />
          ))}
          {ALL_REVIEWS.map((review) => (
            <ReviewCard key={`b-${review.id}`} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
}
