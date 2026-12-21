import React from 'react';
import { useReveal } from '../hooks/useReveal';
import { ArrowRightIcon, CameraIcon, HeartIcon, SparkleIcon } from './Icons';

const APPROACH_PILLARS = [
  {
    icon: HeartIcon,
    title: 'Emotion-First Storytelling',
    description:
      'We anticipate quiet glances, heartfelt embraces, and unscripted joy so every gallery feels deeply personal and alive.',
  },
  {
    icon: CameraIcon,
    title: 'Editorial Art Direction',
    description:
      'Thoughtful composition, flattering natural light, and calm guidance help you feel effortless and confident in front of the lens.',
  },
  {
    icon: SparkleIcon,
    title: 'Timeless Hand-Crafted Finish',
    description:
      'Every photograph is individually curated and color-graded for rich, enduring warmth that stays classic for generations.',
  },
];

export default function About({ onNavigate }) {
  const [mediaRef, mediaVisible] = useReveal();
  const [contentRef, contentVisible] = useReveal();

  return (
    <section id="about" className="about-section" aria-labelledby="about-heading">
      <div className="container">
        <div className="about-grid">
          <div
            ref={mediaRef}
            className={`about-media reveal${mediaVisible ? ' is-visible' : ''}`}
          >
            <div className="about-frame-accent" aria-hidden="true" />
            <div className="about-photo-wrap">
              <img
                src="/images/about-photographer.jpg"
                alt="Lead photographer holding a full-frame camera inside a sunlit photography studio"
                loading="lazy"
              />
            </div>
            <div className="about-caption-badge">
              <strong>Keerthana Photography</strong>
              <span>Editorial &amp; Fine-Art Studio</span>
            </div>
          </div>

          <div
            ref={contentRef}
            className={`about-content reveal reveal-delay-1${contentVisible ? ' is-visible' : ''}`}
          >
            <p className="section-kicker">About The Studio</p>
            <h2 id="about-heading" className="section-title">
              Behind the Lens
            </h2>

            <p className="about-lead">
              We believe every moment has a story worth capturing. Our passion for photography
              goes beyond taking pictures; we focus on capturing emotions, genuine expressions,
              and meaningful moments. With creativity and attention to detail, we turn special
              occasions into memories that last forever.
            </p>

            <p className="about-body">
              Whether documenting an intimate portrait session or a vibrant multi-day wedding
              celebration, our approach blends gentle direction with observant documentary craft—
              giving you space to stay fully present while we preserve every meaningful frame.
            </p>

            <div className="approach-list">
              {APPROACH_PILLARS.map((pillar) => {
                const IconComponent = pillar.icon;
                return (
                  <div className="approach-item" key={pillar.title}>
                    <span className="approach-icon">
                      <IconComponent size={19} />
                    </span>
                    <div>
                      <h3>{pillar.title}</h3>
                      <p>{pillar.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <a
              href="#services"
              className="btn btn-coral-on-light"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('services');
              }}
            >
              Explore Our Services
              <ArrowRightIcon />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
