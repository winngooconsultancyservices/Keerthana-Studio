import React from 'react';
import { SERVICES_DATA } from '../data/servicesData';
import { useReveal } from '../hooks/useReveal';
import { ArrowRightIcon } from './Icons';

export default function Services({ onEnquireService }) {
  const [headerRef, headerVisible] = useReveal();
  const [gridRef, gridVisible] = useReveal(0.06);

  return (
    <section id="services" className="services-section" aria-labelledby="services-heading">
      <div className="container">
        <div
          ref={headerRef}
          className={`section-header-centered reveal${headerVisible ? ' is-visible' : ''}`}
        >
          <p className="section-kicker">What We Offer</p>
          <h2 id="services-heading" className="section-title">
            Our Photography Services
          </h2>
          <p className="section-desc">
            We offer creative photography services for every special occasion. From intimate
            personal moments to grand celebrations, we focus on capturing every detail with
            creativity, passion, and professionalism.
          </p>
        </div>

        <div
          ref={gridRef}
          className={`services-grid reveal${gridVisible ? ' is-visible' : ''}`}
        >
          {SERVICES_DATA.map((service) => (
            <article key={service.id} className="service-card">
              <div className="service-card-image">
                <img src={service.image} alt={service.alt} loading="lazy" />
                <span className="service-card-number">{service.number}</span>
              </div>

              <div className="service-card-body">
                <h3 className="service-card-title">{service.title}</h3>
                <p className="service-card-desc">{service.description}</p>
                <button
                  type="button"
                  className="service-card-btn"
                  onClick={() => onEnquireService(service.title)}
                >
                  <span>Enquire Now</span>
                  <ArrowRightIcon size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
