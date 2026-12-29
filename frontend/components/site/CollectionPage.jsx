import { scrollToSection } from '../../utils/scroll';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAcademyData } from '../../context/AcademyContext';
import { categoryName, imageSource, itemsFrom, normalizeGallery, textValue } from '../../utils/landingData.mjs';
import { displayDate } from '../../utils/academyBrand.mjs';
import { PageFrame, PageHero, ContentState, Pagination, AdmissionsBanner } from './PageFrame';
import { Icon, Media } from '../landing/LandingUI';

export default function CollectionPage({ kind = 'news' }) {
  const community = kind === 'gallery' || kind === 'events';
  const [params, setParams] = useSearchParams();
  const active = community ? kind : (params.get('tab') === 'blog' ? 'blog' : 'news');
  const { allData, resourceLoading, resourceErrors, error, refetch } = useAcademyData();
  const loading = resourceLoading[active] ?? true;
  const [page, setPage] = useState(1);
  const contentRef = useRef(null);
  useEffect(() => setPage(1), [active]);
  const records = useMemo(() => active === 'gallery' ? normalizeGallery(allData?.gallery) : itemsFrom(active === 'events' ? allData?.events : active === 'blog' ? allData?.blogs : allData?.news).map((item, index) => ({
    id: textValue(item._id ?? item.id ?? item.news_id ?? item.blog_id ?? item.event_id),
    key: textValue(item._id ?? item.id) || String(index),
    title: textValue(item.title || item.name),
    description: textValue(item.excerpt || item.summary || item.description || item.content).replace(/<[^>]*>/g, '').slice(0, 220),
    image: imageSource(item.cover_image || item.image || item.image_url),
    date: displayDate(item.start_date || item.start_date_time || item.date || item.published_at || item.createdAt || item.created_at),
    location: textValue(item.location || item.venue),
    tag: categoryName(item.category || item.tag || item.event_status),
  })).filter(item => item.id && item.title), [allData, active]);
  const pages = Math.max(1, Math.ceil(records.length / 9));
  const sourceError = resourceErrors?.[active === 'gallery' ? 'gallery' : active === 'events' ? 'events' : active === 'blog' ? 'blog' : 'news'] || (!records.length && error);
  const switchTab = tab => { const next = new URLSearchParams(params); next.set('tab', tab === 'events' ? 'event' : tab); setParams(next); };
  return <PageFrame title={community ? (active === 'events' ? 'Events' : 'Gallery') : 'News & Stories'} description={community ? (active === 'events' ? 'Discover events at OWEOC.' : 'Discover creative moments and life at OWEOC.') : 'Explore the latest news, updates, and articles from OWEOC.'}>
    <PageHero eyebrow={community ? 'THE OWEOC EXPERIENCE' : 'FROM OUR COMMUNITY'} title={active === 'events' ? <>Come together.<br /><span className="ow-blue">Discover our events.</span></> : community ? <>Life, learning,<br /><span className="ow-blue">and a little inspiration.</span></> : <>Ideas worth sharing.<br /><span className="ow-blue">Stories worth discovering.</span></>} description={community ? (active === 'events' ? 'Explore events and find opportunities to join our community.' : 'Step inside our community and explore creative moments at OWEOC.') : 'Keep up with our latest updates and discover new perspectives on learning and creativity.'} breadcrumbs={[{ label: community ? (active === 'events' ? 'Events' : 'Gallery') : 'News & Stories' }]} icon={community ? 'scissors' : 'book'} />
    <section className="ow-section ow-collection" ref={contentRef}><div className="ow-container">
      <div className="ow-collection-toolbar">{!community && <div className="ow-segmented" role="group" aria-label="News and blog">{[['news', 'News'], ['blog', 'Blog & stories']].map(([tab, label]) => <button key={tab} aria-pressed={active === tab} className={active === tab ? 'is-selected' : ''} onClick={() => switchTab(tab)}>{label}</button>)}</div>}<span className="ow-muted ow-small">{!loading && records.length > 0 ? records.length + (active === 'gallery' ? ' moments to explore' : active === 'events' ? ' events to explore' : ' stories to discover') : 'A closer look at OWEOC'}</span></div>
      <ContentState loading={loading} error={sourceError} onRetry={refetch} empty={!records.length} title={active === 'gallery' ? 'More moments are on the way.' : active === 'events' ? 'Watch this space for our next event.' : 'Our next story is still being written.'}>
        {records.length ? <><div className={active === 'gallery' ? 'ow-gallery-cards' : 'ow-editorial-grid'}>{records.slice((Math.min(page, pages) - 1) * 9, Math.min(page, pages) * 9).map(item => active === 'gallery' ? <Link key={item.key} className="ow-gallery-card" to={item.id ? '/gallery/' + encodeURIComponent(item.id) : '/events-gallery?tab=gallery'}><Media src={item.image} alt={item.title || 'From the OWEOC gallery'} /><div><span><small>OWEOC GALLERY</small><strong>{item.title || 'A moment at OWEOC'}</strong></span><Icon name="diagonal" size={23} /></div></Link> : <article key={item.key} className="ow-editorial-card"><Link tabIndex={-1} aria-hidden="true" className="ow-editorial-image" to={'/' + (active === 'events' ? 'event' : active) + '/' + encodeURIComponent(item.id)}><Media src={item.image} alt="" fallback={<Icon name={active === 'events' ? 'people' : 'book'} size={55} />} /></Link><div className="ow-editorial-body"><div className="ow-editorial-meta"><span>{item.tag || (active === 'events' ? 'OWEOC event' : active === 'blog' ? 'From the blog' : 'OWEOC news')}</span>{item.date && <span>{item.date}</span>}</div><h2><Link to={'/' + (active === 'events' ? 'event' : active) + '/' + encodeURIComponent(item.id)}>{item.title}</Link></h2>{item.description && <p>{item.description}</p>}{item.location && <span className="ow-event-location"><Icon name="pin" size={16} />{item.location}</span>}<Link className="ow-text-link" to={'/' + (active === 'events' ? 'event' : active) + '/' + encodeURIComponent(item.id)}>{active === 'events' ? 'Explore event' : 'Read story'} <Icon name="diagonal" size={18} /></Link></div></article>)}</div><Pagination page={Math.min(page, pages)} count={pages} onChange={value => { setPage(value); scrollToSection(contentRef.current); }} /></> : undefined}
      </ContentState>
    </div></section><AdmissionsBanner />
  </PageFrame>;
}
