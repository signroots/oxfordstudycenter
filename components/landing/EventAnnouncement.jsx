import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import API_ENDPOINTS from '../../config/endpoints';
import { DemoDialog, Icon } from './LandingUI';
import eventImage from '../../assets/event-placeholder.svg';

const SEEN_KEY = 'oweoc-upcoming-events-seen';
let seenInMemory = false;

// Browsers expose reloads but do not reliably distinguish a hard refresh from a normal refresh.
try {
  if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
    sessionStorage.removeItem(SEEN_KEY);
  }
} catch { /* Storage may be unavailable. */ }

function hasSeenAnnouncement() {
  try { return seenInMemory || sessionStorage.getItem(SEEN_KEY) === '1'; }
  catch { return seenInMemory; }
}

function markAnnouncementSeen() {
  seenInMemory = true;
  try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* Use the in-memory value when storage is unavailable. */ }
}

export default function EventAnnouncement() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(() => !hasSeenAnnouncement());
  const touchStart = useRef(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch(API_ENDPOINTS.EVENTS.GET_UPCOMING, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Unable to load upcoming events');
        return response.json();
      })
      .then(result => {
        if (result?.success !== true || !Array.isArray(result.data)) return;
        setEvents(result.data.filter(event => event && event._id && event.title));
        setTotal(Number(result.total) || 0);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [open]);

  useEffect(() => {
    if (open && total > 0 && events.length) markAnnouncementSeen();
  }, [open, total, events]);

  if (!open || total <= 0 || !events.length) return null;
  const event = events[index];
  const dateValue = typeof event.date === 'string' ? event.date.slice(0, 10) : '';
  const parsedDate = new Date(`${dateValue}T00:00:00Z`);
  const date = Number.isNaN(parsedDate.getTime()) ? dateValue : parsedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const canNavigate = total > 1 && events.length > 1;
  const move = direction => setIndex(current => (current + direction + events.length) % events.length);
  const onTouchEnd = touch => {
    if (touchStart.current !== null && canNavigate) {
      const distance = touch.changedTouches[0].clientX - touchStart.current;
      if (Math.abs(distance) > 50) move(distance < 0 ? 1 : -1);
    }
    touchStart.current = null;
  };

  return <DemoDialog onClose={close} label="Upcoming event announcement">
    <div className="ow-event-overlay" onClick={click => { if (click.target === click.currentTarget) close(); }}>
      <div className="ow-event-modal" onTouchStart={touch => { touchStart.current = touch.touches[0].clientX; }} onTouchEnd={onTouchEnd}>
        <button className="ow-event-close" type="button" onClick={close} aria-label="Close event announcement"><Icon name="close" size={22} /></button>
        <div className="ow-event-art">
          <img className="ow-event-modal-image" src={event.image || eventImage} alt="" onError={image => { image.currentTarget.onerror = null; image.currentTarget.src = eventImage; }} />
          <span className="ow-event-art-label"><Icon name="sparkle" size={17} /> UPCOMING EVENT</span>
          <span className="ow-event-art-caption">Good things happen<br /><strong>when we come together.</strong></span>
        </div>
        <div className="ow-event-modal-content" aria-live="polite">
          <p className="ow-event-kicker"><span /> YOU'RE INVITED</p>
          <h2>{event.title}</h2>
          {event.description && <p className="ow-event-description">{event.description}</p>}
          <div className="ow-event-meta">{date && <span><span className="ow-event-meta-icon"><Icon name="book" size={18} /></span><span><small>DATE</small><time dateTime={dateValue}>{date}</time></span></span>}{event.venue && <span><span className="ow-event-meta-icon"><Icon name="pin" size={18} /></span><span><small>VENUE</small>{event.venue}</span></span>}</div>
          <Link className="ow-button ow-event-action" to={'/event/' + encodeURIComponent(event._id)} onClick={close}>Discover this event <Icon name="diagonal" size={19} /></Link>
          {canNavigate && <div className="ow-event-navigation" aria-label="Event navigation"><button type="button" onClick={() => move(-1)} aria-label="Previous event">←</button><span>{index + 1} / {events.length}</span><button type="button" onClick={() => move(1)} aria-label="Next event">→</button></div>}
        </div>
      </div>
    </div>
  </DemoDialog>;
}
