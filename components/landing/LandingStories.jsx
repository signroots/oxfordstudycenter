import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API_ENDPOINTS from '../../config/endpoints';
import { normalizeReviews } from '../../utils/landingData.mjs';
import { Icon, Media, SectionHeading } from './LandingUI';

export default function LandingStories() {
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState('loading');
  const [page, setPage] = useState(0);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 15000);
    setStatus('loading');
    fetch(API_ENDPOINTS.CONTACT.GET_REVIEWS, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Unable to load reviews'); return response.json(); })
      .then(data => { if (active) { setReviews(normalizeReviews(data)); setPage(0); setStatus('ready'); } })
      .catch(() => { if (active) setStatus('error'); })
      .finally(() => clearTimeout(timeout));
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [attempt]);
  const visible = reviews.slice(page * 3, page * 3 + 3);
  const pages = Math.ceil(reviews.length / 3);
  return <section className="ow-section ow-stories" id="stories" aria-labelledby="ow-stories-title">
    <div className="ow-container">
      <SectionHeading eyebrow="THE OWEOC COMMUNITY" title={<span id="ow-stories-title">Real stories.<br />Real inspiration.</span>} description="Discover the learning experience through the words of our community.">
        <Link className="ow-text-link" to="/academy/contact?type=review">Share your experience <Icon name="diagonal" size={20} /></Link>
      </SectionHeading>
      {status === 'loading' ? <div className="ow-status" role="status">Loading community stories…</div> :
        status === 'error' ? <div className="ow-status"><p>Community stories couldn’t be loaded right now.</p><button className="ow-text-link" onClick={() => setAttempt(value => value + 1)}>Try again <Icon size={18} /></button></div> :
        reviews.length ? <>
          <div className="ow-review-grid" aria-live="polite">
            {visible.map((review, index) => <article key={review.id} className={'ow-review' + (index === 0 ? ' ow-review-featured' : '')}>
              <span className="ow-quote-mark" aria-hidden="true">“</span>
              {review.rating !== null && <div className="ow-stars" role="img" aria-label={review.rating + ' out of 5 stars'}>{Array.from({ length: 5 }, (_, star) => <span aria-hidden="true" key={star} className={star < Math.round(review.rating) ? 'is-filled' : ''}>★</span>)}</div>}
              {review.subject && <h3>{review.subject}</h3>}
              <blockquote>{review.quote}</blockquote>
              <div className="ow-review-author">{review.image ? <Media src={review.image} alt="" /> : <span className="ow-initial" aria-hidden="true">{review.name.charAt(0)}</span>}<div><strong>{review.name}</strong><span>OWEOC community</span></div></div>
            </article>)}
          </div>
          {pages > 1 && <div className="ow-review-controls"><button className="ow-icon-button" aria-label="Previous testimonials" disabled={page === 0} onClick={() => setPage(value => value - 1)}><Icon style={{ transform: 'rotate(180deg)' }} /></button><span aria-live="polite">{page + 1} / {pages}</span><button className="ow-icon-button" aria-label="Next testimonials" disabled={page === pages - 1} onClick={() => setPage(value => value + 1)}><Icon /></button></div>}
        </> : <div className="ow-stories-empty"><Icon name="people" size={40} /><div><h3>Every learning journey has a story.</h3><p>Studied with OWEOC? Share your experience and inspire someone’s next step.</p></div><Link className="ow-button ow-button-outline" to="/academy/contact?type=review">Write a review <Icon size={18} /></Link></div>}
    </div>
  </section>;
}
