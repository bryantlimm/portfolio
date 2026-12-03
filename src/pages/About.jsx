// src/pages/About.jsx
import React, { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import './AboutPage.css';

const AboutPage = () => {
  const [data, setData] = useState({ title: '', description: '', description2: '', imageUrl: '' });
  const [badge, setBadge] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAbout = async () => {
      try {
        const [aboutSnap, heroSnap] = await Promise.all([
          getDoc(doc(db, 'content', 'about')),
          getDoc(doc(db, 'content', 'hero')),
        ]);
        if (aboutSnap.exists()) setData(aboutSnap.data());
        // Same tag as the home page. Edit it in Admin > Home Hero.
        setBadge(heroSnap.data()?.location ?? 'Vancouver based');
      } catch (err) {
        console.error('Error loading about data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAbout();
  }, []);

  if (loading) return <div className="about about-loading">Loading...</div>;

  const hasSecondBio = Boolean(data.description2?.trim());
  const rise = (delay) => ({
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay },
  });

  return (
    <div className="about">
      <Motion.h1 {...rise(0)}>{data.title || 'About Me'}</Motion.h1>

      <div className={`about-grid ${hasSecondBio ? 'has-two' : ''}`}>
        <Motion.p {...rise(0.25)} className="about-bio about-bio-1">
          {data.description || 'No description added yet.'}
        </Motion.p>

        <Motion.div {...rise(0.1)} className="about-photo">
          <div className="about-polaroid">
            {data.imageUrl
              ? <img src={data.imageUrl} alt="Portrait" />
              : <span className="about-no-photo">No photo yet</span>}
          </div>
          {badge && <span className="about-badge">{badge}</span>}
        </Motion.div>

        {hasSecondBio && (
          <Motion.p {...rise(0.4)} className="about-bio about-bio-2">
            {data.description2}
          </Motion.p>
        )}
      </div>

      <div className="about-contact">
        <a href="mailto:bryantaryadi@gmail.com">Get in touch →</a>
      </div>
    </div>
  );
};

export default AboutPage;