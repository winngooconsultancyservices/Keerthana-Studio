import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { STUDIO_CONFIG } from '../data/studioConfig';
import { ApertureIcon, ArrowRightIcon, CloseIcon, MenuIcon } from './Icons';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ activeSection, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const pillTrackRef = useRef(null);
  const itemRefs = useRef({});

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  // Measure active link inside the white pill so the orange highlight glides smoothly
  useLayoutEffect(() => {
    const updateActivePill = () => {
      const track = pillTrackRef.current;
      const activeEl = itemRefs.current[activeSection];
      if (!track || !activeEl) return;

      const trackRect = track.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      setPillStyle({
        left: itemRect.left - trackRect.left,
        width: itemRect.width,
        opacity: 1,
      });
    };

    updateActivePill();
    window.addEventListener('resize', updateActivePill);
    return () => window.removeEventListener('resize', updateActivePill);
  }, [activeSection]);

  const handleNavClick = (event, sectionId) => {
    event.preventDefault();
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <>
      <header className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="container navbar-inner">
          <a
            href="#home"
            className="brand-link"
            onClick={(e) => handleNavClick(e, 'home')}
            aria-label={`${STUDIO_CONFIG.brandName} — Back to top`}
          >
            <span className="brand-mark">
              <ApertureIcon size={18} />
            </span>
            <span className="brand-text">
              <span className="brand-name">{STUDIO_CONFIG.shortName}</span>
              <span className="brand-sub">{STUDIO_CONFIG.brandSubtitle}</span>
            </span>
          </a>

          <nav className="nav-pill-shell" aria-label="Primary Navigation">
            <ul className="nav-links" ref={pillTrackRef}>
              <span
                className="nav-active-slider"
                aria-hidden="true"
                style={{
                  transform: `translateX(${pillStyle.left}px)`,
                  width: `${pillStyle.width}px`,
                  opacity: pillStyle.opacity,
                }}
              />
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      ref={(el) => {
                        itemRefs.current[item.id] = el;
                      }}
                      href={`#${item.id}`}
                      className={`nav-link${isActive ? ' active' : ''}`}
                      onClick={(e) => handleNavClick(e, item.id)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="nav-actions">
            <a
              href="#contact"
              className="btn btn-coral btn-sm nav-cta-desktop"
              onClick={(e) => handleNavClick(e, 'contact')}
            >
              Book a Session
            </a>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-navigation-drawer"
        className={`mobile-drawer${mobileOpen ? ' open' : ''}`}
        aria-hidden={!mobileOpen}
      >
        <nav aria-label="Mobile Navigation">
          <ul className="mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`mobile-nav-link${activeSection === item.id ? ' active' : ''}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  tabIndex={mobileOpen ? 0 : -1}
                >
                  <span>{item.label}</span>
                  <ArrowRightIcon size={18} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mobile-drawer-footer">
          <p className="mobile-drawer-tagline">{STUDIO_CONFIG.tagline}</p>
          <a
            href="#contact"
            className="btn btn-coral"
            onClick={(e) => handleNavClick(e, 'contact')}
            tabIndex={mobileOpen ? 0 : -1}
          >
            Book a Session
            <ArrowRightIcon />
          </a>
        </div>
      </div>
    </>
  );
}
