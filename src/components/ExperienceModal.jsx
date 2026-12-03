// src/components/ExperienceModal.jsx
import React, { useEffect } from 'react';
import { motion as Motion } from 'framer-motion';
import { X, MapPin, Calendar, Building } from 'lucide-react';
import './ExperienceModal.css';

const ExperienceModal = ({ experience, onClose }) => {
  // Close with the Escape key
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!experience) return null;

  const type = experience.type || 'development';
  const skills = Array.isArray(experience.skills) ? experience.skills : [];

  return (
    <div className="xm">
      <Motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="xm-backdrop"
      />

      <Motion.div
        layoutId={`exp-${experience.id}`}
        className={`xm-folder xm-${type}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="xm-title"
      >
        <div className="xm-tab">✦ {type}</div>

        <div className="xm-panel">
          <header className="xm-header">
            <div>
              <h2 id="xm-title">{experience.title}</h2>
              <p className="xm-company"><Building size={18} /> {experience.company}</p>
              <div className="xm-meta">
                <span><MapPin size={14} /> {experience.place}</span>
                <span><Calendar size={14} /> {experience.period}</span>
              </div>
            </div>
            <button type="button" className="xm-close" onClick={onClose} aria-label="Close">
              <X size={22} />
            </button>
          </header>

          <div className="xm-body">
            <p className="xm-desc">{experience.description}</p>

            {skills.length > 0 && (
              <div className="xm-skills">
                <h3>Skills &amp; Tech</h3>
                <div>
                  {skills.map((skill, i) => <span key={i}>{skill}</span>)}
                </div>
              </div>
            )}
          </div>
        </div>
      </Motion.div>
    </div>
  );
};

export default ExperienceModal;