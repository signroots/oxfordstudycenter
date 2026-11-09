import React, { useEffect, useState } from 'react';
import API_ENDPOINTS from '../../config/endpoints';
import { normalizeReviews } from '../../utils/landingData.mjs';
import { GOOGLE_REVIEW_PAGE_URL, GOOGLE_REVIEWS } from '../../config/googleReviews.mjs';
import { Icon, Media, SectionHeading } from './LandingUI';

const selectedGoogleReviews = GOOGLE_REVIEWS
  .filter(review => review.name?.trim() && review.quote?.trim() && (review.rating == null || (Number(review.rating) >= 4 && Number(review.rating) <= 5)))
  .slice(0, 5)
  .map((review, index) => ({ ...review, id: review.id || 'google-' + index, rating: review.rating == null ? null : Number(review.rating), source: 'google' }));

function reviewExcerpt(review) {
  const excerpt = review.excerpt || review.quote.split(/\s+/).slice(0, 36).join(' ');
  return excerpt.length < review.quote.length ? excerpt.trimEnd() + '…' : excerpt;
}

export default function LandingStories() {
  const [reviews, setReviews] = useState(selectedGoogleReviews);
  const [status, setStatus] = useState(selectedGoogleReviews.length ? 'ready' : 'loading');
  const [page, setPage] = useState(0);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (selectedGoogleReviews.length) {
      setReviews(selectedGoogleReviews);
      setStatus('ready');
      return;
    }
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
      <SectionHeading eyebrow="THE OWEOC COMMUNITY" title={<span id="ow-stories-title">Real stories.<br />Real inspiration.</span>} description={selectedGoogleReviews.length ? "Selected positive reviews from our Google community." : "Discover the learning experience through the words of our community."}>
        <a className="ow-button" href={GOOGLE_REVIEW_PAGE_URL} target="_blank" rel="noopener noreferrer">Give a Review <Icon name="diagonal" size={20} /></a>
      </SectionHeading>
      {status === 'loading' ? <div className="ow-status" role="status">Loading community stories…</div> :
        status === 'error' ? <div className="ow-status"><p>Community stories couldn’t be loaded right now.</p><button className="ow-text-link" onClick={() => setAttempt(value => value + 1)}>Try again <Icon size={18} /></button></div> :
        reviews.length ? <>
          <div className="ow-review-grid" aria-live="polite">
            {visible.map((review, index) => <article key={review.id} className={'ow-review' + (index === 0 ? ' ow-review-featured' : '')}>
              <span className="ow-quote-mark" aria-hidden="true">“</span>
              {review.rating !== null && <div className="ow-stars" role="img" aria-label={review.rating + ' out of 5 stars'}>{Array.from({ length: 5 }, (_, star) => <span aria-hidden="true" key={star} className={star < Math.round(review.rating) ? 'is-filled' : ''}>★</span>)}</div>}
              {review.subject && <h3>{review.subject}</h3>}
              <blockquote>{reviewExcerpt(review)}</blockquote>
              <div className="ow-review-author">{review.image ? <Media src={review.image} alt="" /> : <span className="ow-initial" aria-hidden="true">{review.name.charAt(0)}</span>}<div><strong>{review.name}</strong><span>{review.source === 'google' ? 'Google review' : 'OWEOC community'}</span></div></div>
              {review.source === 'google' && <a className="ow-google-review-source" href={review.sourceUrl || GOOGLE_REVIEW_PAGE_URL} target="_blank" rel="noopener noreferrer">Read on Google <Icon name="diagonal" size={15} /></a>}
            </article>)}
          </div>
          {pages > 1 && <div className="ow-review-controls"><button className="ow-icon-button" aria-label="Previous testimonials" disabled={page === 0} onClick={() => setPage(value => value - 1)}><Icon style={{ transform: 'rotate(180deg)' }} /></button><span aria-live="polite">{page + 1} / {pages}</span><button className="ow-icon-button" aria-label="Next testimonials" disabled={page === pages - 1} onClick={() => setPage(value => value + 1)}><Icon /></button></div>}
        </> : <div className="ow-stories-empty"><Icon name="people" size={40} /><div><h3>Every learning journey has a story.</h3><p>Studied with OWEOC? Share your experience and inspire someone’s next step.</p></div><a className="ow-button ow-button-outline" href={GOOGLE_REVIEW_PAGE_URL} target="_blank" rel="noopener noreferrer">Give a Review <Icon name="diagonal" size={18} /></a></div>}
    </div>
  </section>;
}
