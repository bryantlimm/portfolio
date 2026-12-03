// src/components/HomeSkills.jsx
import React, { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Code, Palette, HeartHandshake } from 'lucide-react';
import './HomeSkills.css';

// Kept outside HomeSkills so it's not recreated on every render
const SkillCard = ({ title, icon: Icon, variant, items, delay }) => (
  <Motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    viewport={{ once: true }}
    className={`skill-folder skill-${variant}`}
  >
    <div className="skill-tab">
      <Icon size={18} />
      <h3>{title}</h3>
    </div>

    <div className="skill-body">
      {items.length === 0 && <p className="skill-empty">No skills added yet.</p>}
      {items.map((skill) => (
        <div key={skill.id}>
          <div className="skill-row">
            <span>{skill.name}</span>
            <span className="skill-score">{skill.score}%</span>
          </div>
          <div className="skill-track">
            <Motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${skill.score}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="skill-fill"
            />
          </div>
        </div>
      ))}
    </div>
  </Motion.div>
);

const HomeSkills = () => {
  const [skills, setSkills] = useState([]);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const q = query(collection(db, 'skills'), orderBy('score', 'desc'));
        const snap = await getDocs(q);
        setSkills(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error('Error fetching skills:', error);
      }
    };
    fetchSkills();
  }, []);

  const devSkills = skills.filter(s => s.type === 'development' || !s.type);
  const creativeSkills = skills.filter(s => s.type === 'creative');
  const otherSkills = skills.filter(s => s.type === 'other');

  return (
    <section className="skills" id="skills">
      <h2 className="skills-heading">Technical Proficiency</h2>

      <div className="skills-grid">
        <SkillCard title="Development" icon={Code} variant="development" items={devSkills} delay={0} />
        <SkillCard title="Creative" icon={Palette} variant="creative" items={creativeSkills} delay={0.1} />
        <SkillCard title="Other" icon={HeartHandshake} variant="other" items={otherSkills} delay={0.2} />
      </div>
    </section>
  );
};

export default HomeSkills;