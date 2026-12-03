// src/pages/ExperiencePage.jsx
import React, { useEffect, useState } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase';
import { collection, getDocs, query } from 'firebase/firestore';
import { MapPin, Calendar } from 'lucide-react';
import ExperienceModal from '../components/ExperienceModal';
import '../components/HomeExperience.css'; // same card style as the home page
import './ExperiencePage.css';

const categories = ['All', 'development', 'creative', 'other'];

const ExperiencePage = () => {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExp, setSelectedExp] = useState(null);
  const [activeTab, setActiveTab] = useState('All');

  useEffect(() => {
    const fetchExperience = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, 'experience')));
        setExperiences(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error('Error fetching experience:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchExperience();
  }, []);

  const filtered = activeTab === 'All'
    ? experiences
    : experiences.filter(exp => (exp.type || 'development').toLowerCase() === activeTab);

  return (
    <div className="xp">
      <Motion.header initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="xp-header">
        <h1>Work Experience</h1>
        <p>A timeline of my professional journey, covering development, design, and other roles.</p>
      </Motion.header>

      <div className="xp-tabs">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveTab(cat)}
            aria-pressed={activeTab === cat}
            className={`xp-tab xp-tab-${cat.toLowerCase()}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="xp-message">Loading experience...</p>
      ) : filtered.length === 0 ? (
        <p className="xp-message">No experience entries found in this category.</p>
      ) : (
        <div className="xp-grid">
          {filtered.map((exp, index) => (
            <Motion.div
              layoutId={`exp-${exp.id}`}
              key={exp.id}
              onClick={() => setSelectedExp(exp)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`exp-card exp-${exp.type}`}
            >
              <span className="exp-type">✦ {exp.type}</span>
              <h3>{exp.title}</h3>
              <p className="exp-company">{exp.company}</p>

              <div className="exp-meta">
                <span><MapPin size={14} /> {exp.place}</span>
                <span><Calendar size={14} /> {exp.period}</span>
              </div>

              <p className="exp-desc">{exp.description}</p>

              <div className="exp-skills">
                {Array.isArray(exp.skills) && exp.skills.slice(0, 3).map((skill, i) => (
                  <span key={i}>{skill}</span>
                ))}
                {Array.isArray(exp.skills) && exp.skills.length > 3 && (
                  <em>+{exp.skills.length - 3}</em>
                )}
              </div>
            </Motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedExp && (
          <ExperienceModal experience={selectedExp} onClose={() => setSelectedExp(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExperiencePage;