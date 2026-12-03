
// src/components/ProjectModal.jsx
import React, { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { categoryClass } from '../utils/categoryClass';
import './ProjectModal.css';

const MIN_SWIPE = 50;

const ProjectModal = ({ project, onClose }) => {
  const [index, setIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);

  const images = project?.images?.length
    ? project.images
    : project?.imageUrl ? [project.imageUrl] : [];
  const count = images.length;

  const next = () => count && setIndex((i) => (i + 1) % count);
  const prev = () => count && setIndex((i) => (i - 1 + count) % count);

  // Keyboard: Escape closes, arrows change photo
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && count) setIndex((i) => (i + 1) % count);
      if (e.key === 'ArrowLeft' && count) setIndex((i) => (i - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, count]);

  if (!project) return null;

  const onTouchEnd = (e) => {
    if (touchStart === null) return;
    const distance = touchStart - e.changedTouches[0].clientX;
    if (distance > MIN_SWIPE) next();
    if (distance < -MIN_SWIPE) prev();
    setTouchStart(null);
  };

  return (
    <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="pm">
      <Motion.div
        initial={{ y: 60 }}
        animate={{ y: 0 }}
        onClick={(e) => e.stopPropagation()} // clicks inside don't close it
        className={`pm-folder ${categoryClass(project.category)}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pm-title"
      >
        <div className="pm-tab">✦ {project.category}</div>

        <div className={`pm-panel ${count ? '' : 'pm-no-photo'}`}>
          {count > 0 && (
            <div
              className="pm-gallery"
              onTouchStart={(e) => setTouchStart(e.targetTouches[0].clientX)}
              onTouchEnd={onTouchEnd}
            >
              <img src={images[index]} alt={`${project.title}, photo ${index + 1}`} />

              {count > 1 && (
                <>
                  <button type="button" className="pm-arrow pm-prev" onClick={prev} aria-label="Previous photo">
                    <ChevronLeft />
                  </button>
                  <button type="button" className="pm-arrow pm-next" onClick={next} aria-label="Next photo">
                    <ChevronRight />
                  </button>
                  <span className="pm-count">{index + 1} / {count}</span>
                </>
              )}
            </div>
          )}

          <div className="pm-info">
            <p className="pm-date">● {project.date}</p>
            <h3 id="pm-title">{project.title}</h3>
            <p className="pm-desc">{project.description}</p>

            {project.link && (
              <a href={project.link} target="_blank" rel="noopener noreferrer" className="pm-link">
                Visit project <ExternalLink size={16} />
              </a>
            )}
          </div>

          <button type="button" className="pm-close" onClick={onClose} aria-label="Close">
            <X size={22} />
          </button>
        </div>
      </Motion.div>
    </Motion.div>
  );
};

export default ProjectModal;
