import React, { useCallback, useEffect, useState } from 'react';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Gallery from './components/Gallery';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import Reviews from './components/Reviews';
import Services from './components/Services';

const SECTION_IDS = ['home', 'about', 'gallery', 'services', 'contact'];

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [preselectedService, setPreselectedService] = useState('');

  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleEnquireService = useCallback(
    (serviceTitle) => {
      setPreselectedService(serviceTitle);
      scrollToSection('contact');
      setTimeout(() => {
        const nameInput = document.getElementById('fullName');
        if (nameInput) {
          nameInput.focus({ preventScroll: true });
        }
      }, 550);
    },
    [scrollToSection]
  );

  return (
    <>
      <Navbar activeSection={activeSection} onNavigate={scrollToSection} />
      <main>
        <Hero onNavigate={scrollToSection} />
        <About onNavigate={scrollToSection} />
        <Gallery />
        <Services onEnquireService={handleEnquireService} />
        <Reviews />
        <Contact preselectedService={preselectedService} />
      </main>
      <Footer onNavigate={scrollToSection} />
    </>
  );
}
