import React from 'react';
import { ArrowRightIcon } from './Icons';
import ZeroGHeroCanvas from './ZeroGHeroCanvas';

export default function Hero({ onNavigate }) {
  const handleScroll = (event, targetId) => {
    event.preventDefault();
    onNavigate(targetId);
  };

  return (
    <section id="home" className="hero" aria-label="Introduction">
      {/* Continuous full-bleed hero backdrop: soft ambient bokeh merging seamlessly into crisp right-side portrait */}
      <div className="hero-bg-right" aria-hidden="true">
        <img
          src="/images/hero-featured.jpg"
          alt=""
          className="hero-bg-ambient"
        />
        <img
          src="/images/hero-featured.jpg"
          alt="Featured portrait by Keerthana Photography"
          className="hero-bg-portrait"
          fetchPriority="high"
        />
      </div>
      <div className="hero-overlay" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />

      {/* Interactive 3D Tethered Camera & Tumbling Brand Letters */}
      <ZeroGHeroCanvas />

      <div className="container hero-content-wrap">
        <div className="hero-content">
          <h1 className="hero-title">
            Capturing Moments, <em>Creating Memories.</em>
          </h1>
          <p className="hero-description">
            Every photograph tells a story. We capture your beautiful moments, genuine
            emotions, and unforgettable memories through creative and timeless photography.
          </p>

          <div className="hero-actions">
            <a
              href="#gallery"
              className="btn btn-coral"
              onClick={(e) => handleScroll(e, 'gallery')}
            >
              Explore Our Work
              <ArrowRightIcon />
            </a>
            <a
              href="#contact"
              className="btn btn-outline-cream"
              onClick={(e) => handleScroll(e, 'contact')}
            >
              Book a Session
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
