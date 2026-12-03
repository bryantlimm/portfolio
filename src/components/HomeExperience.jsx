// src/components/HomeExperience.jsx
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { db } from '../firebase';
import { collection, getDocs, query } from 'firebase/firestore';
import { MapPin, Calendar, ArrowRight } from 'lucide-react';
import ExperienceModal from './ExperienceModal';
import './HomeExperience.css';

gsap.registerPlugin(ScrollTrigger);

const HomeExperience = () => {
  const [experiences, setExperiences] = useState([]);
  const [selectedExp, setSelectedExp] = useState(null);
  const stageRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const fetchExperience = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, 'experience')));
        setExperiences(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error('Error fetching experience:', error);
      }
    };
    fetchExperience();
  }, []);

  const shown = experiences.slice(0, 4);
  const count = shown.length;

  useLayoutEffect(() => {
    if (!count) return;
    const stage = stageRef.current;
    const track = trackRef.current;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      stage.classList.add('is-sliding');
      // How far the row is wider than the screen area
      const distance = () => Math.max(0, track.scrollWidth - track.parentElement.clientWidth);

      // No pinning: the page keeps scrolling while the cards move left
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: track.parentElement,
          start: 'top 50%', // starts when the top of the cards is near the bottom of the screen
          end: 'top 15%',   // finishes when it is near the top (lower number = slower slide)
          scrub: 0.6,
          invalidateOnRefresh: true,
          refreshPriority: 1,
        },
      });

      return () => stage.classList.remove('is-sliding');
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [count]);

  return (
    <div id="experience">
      <section ref={stageRef} className="exp">
        <div className="exp-header">
          <h2>Experience</h2>
          <Link to="/experience">View All <ArrowRight size={18} /></Link>
        </div>

        <div className="exp-window">
          <div ref={trackRef} className="exp-track">
            {shown.map((exp) => (
              <Motion.div
                layoutId={`exp-${exp.id}`}
                key={exp.id}
                onClick={() => setSelectedExp(exp)}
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
        </div>
      </section>

      <AnimatePresence>
        {selectedExp && (
          <ExperienceModal experience={selectedExp} onClose={() => setSelectedExp(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default HomeExperience;