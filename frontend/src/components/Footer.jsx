import React from 'react';
import { getWhatsAppUrl, STUDIO_CONFIG } from '../data/studioConfig';
import {
  ApertureIcon,
  ArrowUpIcon,
  InstagramIcon,
  MailIcon,
  WhatsAppIcon,
} from './Icons';

const QUICK_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
];

export default function Footer({ onNavigate }) {
  const handleLinkClick = (event, sectionId) => {
    event.preventDefault();
    onNavigate(sectionId);
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a
              href="#home"
              className="brand-link"
              onClick={(e) => handleLinkClick(e, 'home')}
            >
              <span className="brand-mark">
                <ApertureIcon size={20} />
              </span>
              <span className="brand-text">
                <span className="brand-name">{STUDIO_CONFIG.shortName}</span>
                <span className="brand-sub">{STUDIO_CONFIG.brandSubtitle}</span>
              </span>
            </a>

            <p className="footer-tagline">&ldquo;{STUDIO_CONFIG.tagline}&rdquo;</p>
            <p className="footer-desc">
              Creative and timeless photography dedicated to preserving authentic emotion,
              refined artistry, and the celebrations you cherish most.
            </p>
          </div>

          <div>
            <h3 className="footer-col-title">Quick Links</h3>
            <ul className="footer-nav-list">
              {QUICK_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="footer-nav-link"
                    onClick={(e) => handleLinkClick(e, link.id)}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Contact Info</h3>
            <ul className="footer-contact-list">
              <li>{STUDIO_CONFIG.contact.phoneDisplay}</li>
              <li>{STUDIO_CONFIG.contact.emailDisplay}</li>
              <li>{STUDIO_CONFIG.contact.addressDisplay}</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Follow &amp; Connect</h3>
            <div className="footer-socials">
              <a
                href={STUDIO_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-icon"
                aria-label="Instagram"
                title="Instagram"
              >
                <InstagramIcon size={18} />
              </a>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-icon"
                aria-label="WhatsApp"
                title="WhatsApp"
              >
                <WhatsAppIcon size={18} />
              </a>
              <a
                href={STUDIO_CONFIG.contact.emailHref}
                className="footer-social-icon"
                aria-label="Email Studio"
                title="Email Studio"
              >
                <MailIcon size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            &copy; {STUDIO_CONFIG.copyrightYear} {STUDIO_CONFIG.brandName}. All rights reserved.
          </p>
          <a
            href="#home"
            className="back-to-top"
            onClick={(e) => handleLinkClick(e, 'home')}
          >
            <span>Back to Top</span>
            <ArrowUpIcon size={15} />
          </a>
        </div>
      </div>
    </footer>
  );
}
