import React, { useMemo, useState } from 'react';
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from '../data/galleryData';
import { useReveal } from '../hooks/useReveal';
import { ExpandIcon } from './Icons';
import Lightbox from './Lightbox';

export default function Gallery() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [headerRef, headerVisible] = useReveal();

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') {
      return GALLERY_ITEMS;
    }
    return GALLERY_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setLightboxIndex(null);
  };

  const handlePrev = () => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  };

  const handleNext = () => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
  };

  return (
    <section id="gallery" className="gallery-section" aria-labelledby="gallery-heading">
      <div className="container">
        <div
          ref={headerRef}
          className={`section-header-centered reveal${headerVisible ? ' is-visible' : ''}`}
        >
          <p className="section-kicker">Curated Portfolio</p>
          <h2 id="gallery-heading" className="section-title">
            Our Photography Gallery
          </h2>
          <p className="section-desc">
            A collection of beautiful moments, creative perspectives, and unforgettable
            memories captured through our lens.
          </p>
        </div>

        <div className="gallery-filters" role="tablist" aria-label="Filter gallery by category">
          {GALLERY_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`filter-pill${selectedCategory === category ? ' active' : ''}`}
              onClick={() => handleCategoryChange(category)}
            >
              {category === 'All' ? 'All Moments' : category.replace(' Photography', '')}
            </button>
          ))}
        </div>

        <div className="gallery-masonry">
          {filteredItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className="gallery-card"
              onClick={() => setLightboxIndex(index)}
              aria-label={`View ${item.title} (${item.category}) in lightbox`}
            >
              <div className={`gallery-card-media ratio-${item.ratio}`}>
                <img src={item.image} alt={item.alt} loading="lazy" />
                <span className="gallery-zoom-pill" aria-hidden="true">
                  <ExpandIcon size={15} />
                </span>
                <div className="gallery-overlay">
                  <span className="gallery-category-tag">{item.category}</span>
                  <span className="gallery-item-title">{item.title}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <Lightbox
        items={filteredItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </section>
  );
}
