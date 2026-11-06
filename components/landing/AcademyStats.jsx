import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ACADEMY_STATS, STATS_ARE_PLACEHOLDERS } from '../../config/academyStats.mjs';
import { Icon } from './LandingUI';
import './academy-stats.css';

const formatCount = value => new Intl.NumberFormat('en-IN').format(Math.round(value));

export default function AcademyStats() {
  const sectionRef = useRef(null);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const numbers = [...section.querySelectorAll('[data-stat-value]')];
      const tweens = [];
      let started = false;
      const observer = new IntersectionObserver(entries => {
        if (started || !entries.some(entry => entry.isIntersecting)) return;
        started = true;
        observer.disconnect();
        numbers.forEach((element, index) => {
          const count = { value: 0 };
          const finalValue = Number(element.dataset.statValue);
          element.textContent = '0';
          tweens.push(gsap.to(count, {
            value: finalValue,
            duration: 1.4,
            delay: index * .06,
            ease: 'power2.out',
            onUpdate: () => { element.textContent = formatCount(count.value); },
            onComplete: () => { element.textContent = formatCount(finalValue); },
          }));
        });
      }, { threshold: .25 });
      observer.observe(section);
      return () => {
        observer.disconnect();
        tweens.forEach(tween => tween.kill());
        numbers.forEach(element => { element.textContent = formatCount(Number(element.dataset.statValue)); });
      };
    });
    return () => media.revert();
  }, []);

  return <section ref={sectionRef} className="ow-stats-section" aria-labelledby="ow-stats-heading" aria-describedby={STATS_ARE_PLACEHOLDERS ? 'ow-stats-preview' : undefined}>
    <div className="ow-container">
      <div className="ow-stats-heading"><div><p className="ow-eyebrow">THE OWEOC JOURNEY</p><h2 id="ow-stats-heading">Growing skills. Creating possibilities.</h2></div>{STATS_ARE_PLACEHOLDERS && <span className="ow-stats-preview-badge">Preview figures</span>}</div>
      <dl className="ow-stats-grid">{ACADEMY_STATS.map(stat => <div className="ow-stat" key={stat.key}>
        <dt>{stat.label}</dt>
        <dd><span className="ow-stat-icon" aria-hidden="true"><Icon name={stat.icon} size={24} /></span><span aria-hidden="true" data-stat-value={stat.value}>{formatCount(stat.value)}</span><span className="ow-visually-hidden">{formatCount(stat.value)}</span></dd>
      </div>)}</dl>
      {STATS_ARE_PLACEHOLDERS && <p className="ow-stats-preview-note" id="ow-stats-preview">Illustrative figures for this design preview. Verified institution totals will be added.</p>}
    </div>
  </section>;
}
