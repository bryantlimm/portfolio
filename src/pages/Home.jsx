// src/pages/Home.jsx
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import HomeProjects from '../components/HomeProjects';
import HomeExperience from '../components/HomeExperience';
import HomeSkills from '../components/HomeSkills';
import { splitName } from '../utils/splitName';
import './Home.css';

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
  const [hero, setHero] = useState({ title: '', description: '', imageUrl: '' });
  const [fetched, setFetched] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const heroRef = useRef(null);

  useEffect(() => {
    const fetchHero = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'content', 'hero'));
        if (docSnap.exists()) setHero(docSnap.data());
      } catch (err) {
        console.error('Error fetching hero:', err);
      } finally {
        setFetched(true);
      }
    };
    fetchHero();
  }, []);

  const stored = splitName(hero);
  const firstName = stored.firstName || (fetched ? 'Bryant' : '');
  const lastName = stored.lastName || (!stored.firstName && fetched ? 'Aryadi' : '');
  const title = hero.title || (fetched ? 'Full Stack Developer' : '');
  const titleWords = title.split(/\s+/).filter(Boolean);
  // Editable in Admin. Saving it empty hides the tag.
  const badge = hero.location ?? (fetched ? 'Vancouver based' : '');

  // Used by the CSS to shrink long words so they still fit on screen
  const vars = {
    '--name-len': Math.max(firstName.length, lastName.length, 8),
    '--title-len': Math.max(...titleWords.map((w) => w.length), 6),
  };

  // Start animating only once the text AND the photo are ready
  const ready = fetched && (!hero.imageUrl || imageReady);

  useLayoutEffect(() => {
    if (!ready) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // --- ENTRANCE (animates the inner .hero-enter elements) ---
        gsap
          .timeline({ defaults: { duration: 1.1, ease: 'power4.out' } })
          .from('.hero-first .hero-enter', { xPercent: -40, autoAlpha: 0 })
          .from('.hero-last .hero-enter', { xPercent: 40, autoAlpha: 0 }, '<0.12')
          .from('.hero-frame, .hero-front', { y: 80, autoAlpha: 0 }, '<0.1')
          .from('.hero-photo .hero-enter', { y: 120, autoAlpha: 0 }, '<0.15')
          .from('.hero-title .hero-enter', { y: 60, autoAlpha: 0, stagger: 0.1 }, '<0.25')
          .from('.hero-desc .hero-enter, .hero-actions', { y: 30, autoAlpha: 0 }, '<0.2')
          .from('.hero-badge', { scale: 0, autoAlpha: 0, ease: 'back.out(2)', duration: 0.6 }, '<0.3');

        // --- SCROLL (animates the outer wrappers, so the two never conflict) ---
        // Distance needed to move an element's center to the screen's center
        const toCenter = (selector, strength) => () => {
          const el = heroRef.current.querySelector(selector);
          const center = el.offsetLeft + el.offsetWidth / 2;
          return (heroRef.current.offsetWidth / 2 - center) * strength;
        };

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: '+=120%',   // bigger number = slower slide
            scrub: 1,        // smooth catch-up
            pin: true,
            refreshPriority: 3, // measured before the sections below
            invalidateOnRefresh: true,
          },
        });

        ['.hero-first', '.hero-last', '.hero-title'].forEach((s) => {
          tl.to(s, { x: toCenter(s, 0.9) }, 0);
        });

        // On phones the description stays put so it remains readable
        if (window.matchMedia('(min-width: 768px)').matches) {
          tl.to('.hero-desc', { x: toCenter('.hero-desc', 0.9) }, 0);
        }
      });
    }, heroRef);

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [ready, firstName, lastName, title]);

  return (
    <div className="pb-0">
      <section
        ref={heroRef}
        className="hero"
        style={{ ...vars, visibility: ready ? 'visible' : 'hidden' }}
      >
        <h1 aria-label={`${firstName} ${lastName}`}>
          <span className="hero-big hero-first" aria-hidden="true">
            <span className="hero-enter">{firstName}</span>
          </span>
          <span className="hero-big hero-last" aria-hidden="true">
            <span className="hero-enter">{lastName}</span>
          </span>
        </h1>

        <h2 className="hero-title">
          {titleWords.map((word, i) => (
            <span key={`${word}-${i}`} className="hero-enter">{word}</span>
          ))}
        </h2>

        <div className="hero-desc">
          <p className="hero-enter">{hero.description}</p>
        </div>

        {/* Polaroid: frame behind the photo, bottom strip and tag in front */}
        <div className="hero-photo">
          <div className="hero-frame" aria-hidden="true"><i /></div>
          <div className="hero-cutout">
            {hero.imageUrl && (
              <img
                className="hero-enter"
                src={hero.imageUrl}
                alt={`${firstName} ${lastName}`}
                onLoad={() => setImageReady(true)}
                onError={() => setImageReady(true)}
              />
            )}
          </div>
          <div className="hero-front" aria-hidden="true"><i /></div>
          {badge && <span className="hero-badge">{badge}</span>}
        </div>

        <div className="hero-actions">
          <a href="#projects">View Work</a>
          <a href="#footer">Contact Me</a>
        </div>
      </section>

      <HomeProjects />
      <HomeExperience />
      <HomeSkills />
    </div>
  );
};

export default Home;