// src/pages/ProjectsPage.jsx
import React, { useState, useEffect } from 'react';
import { motion as Motion } from 'framer-motion';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import ProjectModal from '../components/ProjectModal';
import { sortProjects } from '../utils/sortProjects';
import { categoryClass } from '../utils/categoryClass';
import './ProjectsPage.css';

const categories = ['All', 'Development', 'Photography', 'Graphic Design']; // tambahin "Other"

const ProjectsPage = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'projects'));
        // Same order as you set in Admin
        setProjects(sortProjects(snapshot.docs.map(d => ({ id: d.id, ...d.data() }))));
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const filtered = activeTab === 'All'
    ? projects
    : projects.filter(p => p.category?.toLowerCase() === activeTab.toLowerCase());

  return (
    <div className="pp">
      <Motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        All Projects
      </Motion.h1>

      <div className="pp-tabs">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveTab(cat)}
            aria-pressed={activeTab === cat}
            className={`pp-tab ${cat === 'All' ? '' : categoryClass(cat)}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="pp-message">Loading projects...</p>
      ) : filtered.length === 0 ? (
        <p className="pp-message">No projects found in this category.</p>
      ) : (
        <div className="pp-grid">
          {filtered.map((project, index) => {
            const image = project.images?.[0] || project.imageUrl;
            return (
              <Motion.button
                type="button"
                key={project.id}
                onClick={() => setSelectedProject(project)}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className={`pp-card ${categoryClass(project.category)}`}
              >
                <span className="pp-card-tab">✦ {project.category}</span>
                <span className="pp-card-body">
                  <span className="pp-photo">
                    {image && <img src={image} alt="" />}
                  </span>
                  <span className="pp-title">{project.title}</span>
                  <span className="pp-date">● {project.date}</span>
                </span>
              </Motion.button>
            );
          })}
        </div>
      )}

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </div>
  );
};

export default ProjectsPage;