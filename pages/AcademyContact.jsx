import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ContactForm from '../components/contact/ContactForm';
import { useAcademyData } from '../context/AcademyContext';
import { getPrimaryDisplayContact } from '../utils/academyUtils';
import { PageFrame, PageHero } from '../components/site/PageFrame';
import { Icon } from '../components/landing/LandingUI';

export default function AcademyContact() {
  const { allData } = useAcademyData();
  const [params] = useSearchParams();
  const isReview = params.get('type') === 'review';
  const { phone, email } = getPrimaryDisplayContact(allData);
  const address = allData?.shop_details?.address || 'Khadeeja Building, Nilambur Road, Wandoor';
  const faqs = (Array.isArray(allData?.faqs || allData?.faq) ? allData.faqs || allData.faq : []).filter(item => item.status !== 'inactive');
  return <PageFrame title={isReview ? 'Share Your Experience' : 'Contact & Enquiries'} description="Ask about OWEOC programmes, send an enquiry, or share your experience. Connect with our team in Wandoor and Kalikavu, Kerala.">
    <PageHero eyebrow="A CONVERSATION IS A GOOD BEGINNING" title={isReview ? <>Your story could<br /><span className="ow-blue">inspire someone.</span></> : <>Your next chapter.<br /><span className="ow-blue">Let’s talk about it.</span></>} description={isReview ? 'Tell us about your experience at OWEOC. Your feedback helps our community grow.' : 'Have a course in mind, or just a little curiosity? Our team is here to help you find your direction.'} breadcrumbs={[{ label: 'Contact' }]} icon="people" />
    <section className="ow-section"><div className="ow-container ow-contact-layout">
      <ContactForm isReview={isReview} course={params.get('course') || ''} />
      <aside className="ow-contact-aside"><div className="ow-contact-note"><Icon name="sparkle" size={42} /><p className="ow-eyebrow">LET’S FIND YOUR DIRECTION</p><h2>A question today.<br />A possibility tomorrow.</h2><p>Ask about programmes, learning modes, admissions, or the next step in your application.</p></div><div className="ow-contact-details"><h2>Come say hello.</h2>{phone && <a href={'tel:' + phone.replace(/\s/g, '')}><Icon name="phone" /><span>Give us a call<strong>{phone}</strong></span><Icon name="diagonal" size={18} /></a>}{email && <a href={'mailto:' + email}><Icon name="mail" /><span>Drop us a line<strong>{email}</strong></span><Icon name="diagonal" size={18} /></a>}<div><Icon name="pin" /><span>Main office — Wandoor<strong>{address}</strong></span></div><div><Icon name="pin" /><span>Branch office<strong>Kalikavu</strong></span></div><Link className="ow-text-link" to="/courses">Explore courses first <Icon size={18} /></Link></div></aside>
    </div></section>
    {faqs.length > 0 && <section className="ow-section ow-soft-section"><div className="ow-container ow-narrow"><p className="ow-eyebrow">A LITTLE CLARITY</p><h2 className="ow-page-section-title">Your questions, answered.</h2><div className="ow-faqs">{faqs.map((faq, index) => <details key={faq._id || index}><summary>{faq.question || faq.title}</summary><p>{faq.answer || faq.description}</p></details>)}</div></div></section>}
  </PageFrame>;
}
