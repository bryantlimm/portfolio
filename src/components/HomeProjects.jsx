// src/components/HomeProjects.jsx
import React, { useState, useEffect } from 'react';
import { motion as Motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import ProjectModal from './ProjectModal';

const HomeProjects = () => {
  const [activeTab, setActiveTab] = useState('development');
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "projects"));
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProjects(data);
      } catch (error) {
        console.error("Error fetching projects:", error);
      }
    };
    fetchProjects();
  }, []);

  const filteredProjects = projects
    .filter(project => project.category === activeTab)
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 4);

  return (
    <section className="py-20 bg-white" id="projects">
      <div className="max-w-6xl mx-auto px-4">
        
        <h2 className="text-4xl font-bold text-gray-900 mb-8">Projects</h2>

        <div className="flex gap-4 mb-12 overflow-x-auto pb-2">
          {['development', 'photography', 'graphic design', 'other'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-full text-sm font-bold capitalize transition-all whitespace-nowrap duration-300 hover:scale-105
                ${activeTab === tab ? 'bg-blue-600 text-white shadow-lg shadow-blue-300/30 backdrop-blur-lg border border-blue-500/50 hover:shadow-xl hover:shadow-blue-400/40' : 'bg-gray-100/60 text-gray-600 hover:bg-gray-100/70 backdrop-blur-lg border border-gray-300/50 shadow-sm shadow-gray-200/20 hover:shadow-md hover:shadow-gray-300/30'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {filteredProjects.map((project) => (
            <Motion.div
              key={project.id}
              layoutId={`project-${project.id}`}
              onClick={() => setSelectedProject(project)}
              className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer bg-gray-200"
            >
              {(project.images?.[0] || project.imageUrl) && (
                <img
                  src={project.images?.[0] || project.imageUrl}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                <div>
                  <h3 className="text-white font-bold text-lg">{project.title}</h3>
                  <p className="text-white/80 text-sm capitalize">{project.category}</p>
                </div>
              </div>
            </Motion.div>
          ))}
          
          {/* Empty State Message */}
          {filteredProjects.length === 0 && (
            <div className="col-span-4 text-center py-12 text-gray-400">
              No projects added in this category yet.
            </div>
          )}

        </div>

        <div className="mt-12 text-right">
          <Link to="/projects" className="text-blue-600 font-bold hover:gap-4 transition-all">View More Projects →</Link>
        </div>

      </div>

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </section>
  );
};

export default HomeProjects;