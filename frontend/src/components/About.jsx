import React from 'react';
import { useReveal } from '../hooks/useReveal';
import { ArrowRightIcon } from './Icons';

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
                alt="Lead photographer holding a full-frame camera at Keerthana Studio"
                loading="lazy"
              />
            </div>
            <div className="about-caption-badge">
              <strong>Keerthana Studio</strong>
              <span>Thirukkadaiyur</span>
            </div>
          </div>

          <div
            ref={contentRef}
            className={`about-content reveal reveal-delay-1${contentVisible ? ' is-visible' : ''}`}
          >
            <p className="section-kicker">About The Studio</p>
            <h2 id="about-heading" className="section-title">
              About Keerthana Studio
            </h2>

            <p className="about-lead">
              At Keerthana Studio, we believe every moment holds a beautiful story worth
              capturing. Located in Thirukkadaiyur, we are passionate about turning life&apos;s
              special occasions into timeless memories through creative photography and videography.
            </p>

            <p className="about-body">
              From wedding celebrations and candid moments to portrait sessions, maternity
              photography, and special family occasions, we focus on capturing genuine emotions,
              beautiful expressions, and unforgettable experiences.
            </p>

            <p className="about-body">
              Our approach combines creativity, attention to detail, and a passion for storytelling
              to deliver photographs and videos that you will cherish for a lifetime. We also offer
              customized photography solutions and album designs to make every memory truly special.
            </p>

            <p className="about-body">
              At Keerthana Studio, we don&apos;t just capture pictures; we preserve emotions,
              celebrate relationships, and create memories that last forever.
            </p>

            <p className="about-closing-tagline">
              Keerthana Studio &ndash; Every Moment Deserves to Be Remembered.
            </p>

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
