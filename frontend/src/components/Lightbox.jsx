import React, { useEffect } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icons';

export default function Lightbox({ items, currentIndex, onClose, onPrev, onNext }) {
  const isOpen = currentIndex !== null && items[currentIndex];
  const currentItem = isOpen ? items[currentIndex] : null;

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        onPrev();
      } else if (event.key === 'ArrowRight') {
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, onPrev, onNext]);

  if (!currentItem) {
    return null;
  }

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${currentItem.title} — ${currentItem.category}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="lightbox-shell">
        <div className="lightbox-topbar">
          <span className="lightbox-counter">
            {String(currentIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="lightbox-close"
            onClick={onClose}
            aria-label="Close lightbox"
            autoFocus
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="lightbox-stage">
          {items.length > 1 && (
            <button
              type="button"
              className="lightbox-nav lightbox-prev"
              onClick={onPrev}
              aria-label="Previous photograph"
            >
              <ChevronLeftIcon size={24} />
            </button>
          )}

          <figure className="lightbox-figure">
            <img
              src={currentItem.image}
              alt={currentItem.alt}
              className="lightbox-image"
            />
          </figure>

          {items.length > 1 && (
            <button
              type="button"
              className="lightbox-nav lightbox-next"
              onClick={onNext}
              aria-label="Next photograph"
            >
              <ChevronRightIcon size={24} />
            </button>
          )}
        </div>

        <div className="lightbox-caption">
          <span className="lightbox-caption-cat">{currentItem.category}</span>
          <h3 className="lightbox-caption-title">{currentItem.title}</h3>
          <p className="lightbox-caption-sub">{currentItem.subtitle}</p>
        </div>
      </div>
    </div>
  );
}
