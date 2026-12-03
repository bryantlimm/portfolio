// src/components/HomeProjects.jsx
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import ProjectModal from './ProjectModal';
import { sortProjects } from '../utils/sortProjects';
import './HomeProjects.css';

gsap.registerPlugin(ScrollTrigger);

const HomeProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'projects'));
        setProjects(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoaded(true);
      }
    };
    fetchProjects();
  }, []);

  const featured = sortProjects(projects).slice(0, 3);
  const count = featured.length;

  useLayoutEffect(() => {
    if (!count) return;
    const stage = stageRef.current;
    const mm = gsap.matchMedia();

    // Very short screens and "reduce motion" get a plain list instead
    mm.add('(prefers-reduced-motion: no-preference) and (min-height: 560px)', () => {
      stage.classList.add('is-stacked');
      const folders = gsap.utils.toArray('.folder', stage);
      const offscreen = () => window.innerHeight;

      // 1st folder slides up while the section scrolls into view
      gsap.fromTo(folders[0], { y: offscreen }, {
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          start: 'top 80%',
          end: 'top top',
          scrub: true,
          invalidateOnRefresh: true,
          refreshPriority: 2,
        },
      });

      // 2nd and 3rd slide up one after another while the section is pinned
      if (folders.length > 1) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: () => `+=${window.innerHeight * (folders.length - 1)}`,
            scrub: 0.6,
            pin: true,
            invalidateOnRefresh: true,
            refreshPriority: 2,
          },
        });
        folders.slice(1).forEach((folder) => {
          tl.fromTo(folder, { y: offscreen }, { y: 0, ease: 'none', duration: 1 });
        });
        tl.to({}, { duration: 0.3 }); // short pause on the last folder
      }

      return () => stage.classList.remove('is-stacked');
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [count]);

  return (
    <div id="projects">
      <section ref={stageRef} className="projects">
        <h2 className="projects-heading">Projects</h2>

        {loaded && !count && <p className="projects-empty">No projects added yet.</p>}

        <div className="folders">
          {featured.map((project, i) => {
            const image = project.images?.[0] || project.imageUrl;
            return (
              <article key={project.id} className={`folder folder-${i + 1}`}>
                <div className="folder-tab">Project {String(i + 1).padStart(2, '0')}</div>

                <div className="folder-body">
                  <div className="folder-info">
                    <p className="folder-date">- {project.date}</p>
                    <h3 className="folder-title">{project.title}</h3>
                    <p className="folder-desc">{project.description}</p>

                    <button type="button" className="folder-link" onClick={() => setSelectedProject(project)}>
                      View Project ↗
                    </button>

                    <div className="folder-footer">
                      <span className="folder-chip">{project.category}</span>
                      {i === count - 1 && (
                        <Link to="/projects" className="folder-more">View More Projects →</Link>
                      )}
                    </div>
                  </div>

                  {image && (
                    <button
                      type="button"
                      className="folder-photo"
                      onClick={() => setSelectedProject(project)}
                      aria-label={`Open ${project.title}`}
                    >
                      <img src={image} alt={project.title} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Kept outside the pinned section so it covers the whole screen */}
      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </div>
  );
};

export default HomeProjects;