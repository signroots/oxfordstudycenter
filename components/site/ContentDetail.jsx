import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import API_ENDPOINTS from '../../config/endpoints';
import { useAcademyResource } from '../../hooks/useAcademyResource';
import { imageSource, normalizeGallery, textValue } from '../../utils/landingData.mjs';
import { displayDate } from '../../utils/academyBrand.mjs';
import { PageFrame, PageHero, ContentState, RichText, AdmissionsBanner } from './PageFrame';
import { Icon, Media } from '../landing/LandingUI';
import EventRegistrationForm from './EventRegistrationForm';

export default function ContentDetail({ kind }) {
  const { id } = useParams();
  const endpoint = kind === 'gallery' ? API_ENDPOINTS.GALLERY : kind === 'event' ? API_ENDPOINTS.EVENTS : kind === 'blog' ? API_ENDPOINTS.BLOG : API_ENDPOINTS.NEWS;
  const resource = useAcademyResource(endpoint.GET_DETAILS(encodeURIComponent(id)));
  const item = Array.isArray(resource.data) ? resource.data[0] : resource.data;
  const title = textValue(item?.title || item?.name || item?.caption) || (kind === 'gallery' && item ? 'From the OWEOC gallery' : '');
  const content = textValue(item?.content || item?.description || item?.body || item?.summary);
  const back = kind === 'gallery' ? '/gallery' : kind === 'event' ? '/events' : kind === 'blog' ? '/news?tab=blog' : '/news';
  const backLabel = kind === 'gallery' ? 'Gallery' : kind === 'event' ? 'Events' : kind === 'blog' ? 'Blog & stories' : 'News';
  const photos = kind === 'gallery' ? normalizeGallery(item ? [item] : []) : (Array.isArray(item?.images) ? item.images : [item?.cover_image || item?.image || item?.image_url]).map(imageSource).filter(Boolean).map((image, index) => ({ image, key: index }));
  const [selected, setSelected] = useState(0);
  const [registering, setRegistering] = useState(false);
  useEffect(() => { setSelected(0); setRegistering(false); }, [id]);
  const date = displayDate(item?.start_date || item?.start_date_time || item?.date || item?.published_at || item?.createdAt || item?.created_at);
  const location = textValue(item?.location || item?.venue);
  return <PageFrame title={title || backLabel} description={content} image={photos[0]?.image} noindex={resource.missing}>
    <PageHero eyebrow={kind === 'gallery' ? 'A MOMENT AT OWEOC' : kind === 'event' ? 'COME BE PART OF IT' : 'FROM THE OWEOC COMMUNITY'} title={title || backLabel} breadcrumbs={[{ label: backLabel, to: back }, ...(title ? [{ label: title }] : [])]} icon={kind === 'gallery' ? 'scissors' : 'book'}>
      {(date || location || item?.author) && <div className="ow-article-meta">{date && <span><Icon name="clock" size={17} />{date}</span>}{location && <span><Icon name="pin" size={17} />{location}</span>}{typeof item?.author === 'string' && item.author && <span>{item.author}</span>}</div>}
    </PageHero>
    <section className="ow-section"><div className="ow-container">
      <ContentState loading={resource.loading} error={resource.error} onRetry={resource.retry} empty={resource.missing || !item || !title} title="This page isn’t available.">
        {item && title ? <div className="ow-article-layout"><article className="ow-article">
          {photos.length > 0 && <figure className={'ow-article-photo' + (kind === 'gallery' ? ' ow-photo-contain' : '')}><Media src={photos[Math.min(selected, photos.length - 1)].image} alt={title} eager />{kind === 'gallery' && <figcaption>{photos[selected]?.title || title}</figcaption>}</figure>}
          {photos.length > 1 && <div className="ow-photo-thumbnails" role="group" aria-label="Gallery images">{photos.map((photo, index) => <button key={photo.key} aria-label={'View image ' + (index + 1)} aria-pressed={index === selected} onClick={() => setSelected(index)}><Media src={photo.image} alt="" /></button>)}</div>}
          {content && <RichText content={content} />}
          {kind === 'event' && <div className="ow-event-detail-registration">{registering ? <EventRegistrationForm eventId={id} eventTitle={title} onCancel={() => setRegistering(false)} /> : <button type="button" className="ow-button" onClick={() => setRegistering(true)}>Register for this event <Icon size={18} /></button>}</div>}
          {!content && kind !== 'gallery' && <p className="ow-muted">For more information, please connect with our team.</p>}
          <Link className="ow-text-link ow-article-back" to={back}>Back to {backLabel.toLowerCase()} <Icon size={19} /></Link>
        </article><aside className="ow-info-card"><span className="ow-square-icon"><Icon name="sparkle" /></span><p className="ow-eyebrow">KEEP EXPLORING</p><h2>Find your next inspiration.</h2><p>Discover programmes, creative experiences, and new possibilities at OWEOC.</p><Link className="ow-button" to="/courses">Explore Courses <Icon size={18} /></Link><Link className="ow-text-link" to="/contact">Let’s connect <Icon name="diagonal" size={18} /></Link></aside></div> : undefined}
      </ContentState>
    </div></section><AdmissionsBanner />
  </PageFrame>;
}
