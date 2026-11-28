import React from 'react';
import { Link } from 'react-router-dom';
import { useAcademyData } from '../../context/AcademyContext';
import { displayDate } from '../../utils/academyBrand.mjs';
import { itemsFrom, textValue } from '../../utils/landingData.mjs';
import { PageFrame, PageHero, ContentState, RichText } from './PageFrame';
import { Icon } from '../landing/LandingUI';
import { PRIVACY_CONTENT } from './privacyContent';
import { TERMS_CONTENT, TRUST_CONTENT } from './legalContent';

const PAGES = {
  privacy: { title: 'Privacy & Policy', label: 'Privacy Policy', path: 'privacy-and-policy', description: 'Information about how OWEOC handles your personal information.' },
  terms: { title: 'Terms of Service', label: 'Terms of Service', path: 'terms-service', description: 'Information about the terms that apply to OWEOC services.' },
  trust: { title: 'Trust & Safety', label: 'Trust & Safety', path: 'trust-safety', description: 'Information about trust, safety, and support at OWEOC.' },
};
export default function LegalPage({ type }) {
  const { allData, loading: resourcesLoading } = useAcademyData();
  const fallbackContent = { privacy: PRIVACY_CONTENT, terms: TERMS_CONTENT, trust: TRUST_CONTENT }[type];
  const loading = !fallbackContent && resourcesLoading;
  const page = PAGES[type];
  const document = itemsFrom(allData?.content_documents).filter(item => item.type === type || (type === 'terms' && item.type === 'terms_service') || (type === 'trust' && ['trust_safety', 'trust-safety'].includes(item.type))).sort((a, b) => String(b.updated_at || b.created_at || '').localeCompare(String(a.updated_at || a.created_at || '')))[0];
  const content = textValue(document?.content) || fallbackContent || '';
  const date = displayDate(document?.updated_at || document?.created_at);
  return <PageFrame title={page.title} description={page.description}><PageHero eyebrow="CLARITY. CARE. CONFIDENCE." title={document?.title || page.title} description={page.description} breadcrumbs={[{ label: page.label }]} icon="check" /><section className="ow-section"><div className="ow-container ow-legal-layout"><aside className="ow-legal-nav"><p className="ow-eyebrow">INFORMATION & SUPPORT</p><nav aria-label="Policy pages">{Object.entries(PAGES).map(([key, item]) => <Link key={key} className={type === key ? 'is-active' : ''} aria-current={type === key ? 'page' : undefined} to={'/' + item.path}>{item.label}<Icon name="diagonal" size={17} /></Link>)}</nav><div className="ow-legal-help"><Icon name="people" /><h2>Need a little clarity?</h2><p>Connect with our team about any questions you have.</p><Link className="ow-text-link" to="/contact">Contact OWEOC <Icon size={18} /></Link></div></aside><article className="ow-document-card">{loading ? <ContentState loading /> : content ? <>{date && <p className="ow-document-date">Last updated {date}</p>}<RichText content={content} /></> : <><span className="ow-square-icon"><Icon name="book" size={30} /></span><h2>This information isn’t available here yet.</h2><p>Please contact OWEOC for the current {page.label.toLowerCase()} and any questions about our services.</p><Link className="ow-button" to="/contact">Ask our team <Icon name="diagonal" size={18} /></Link></>}</article></div></section></PageFrame>;
}
