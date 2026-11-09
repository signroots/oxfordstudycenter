import React from 'react';
import { createPortal } from 'react-dom';
import { useAcademyData } from '../../context/AcademyContext';
import { getPrimaryDisplayContact } from '../../utils/academyUtils';
import { DemoDialog, Icon } from '../landing/LandingUI';
import ContactForm from './ContactForm';
import './enquiry-modal.css';

export default function EnquiryModal({ onClose }) {
  const { allData } = useAcademyData();
  const { phone } = getPrimaryDisplayContact(allData);
  return createPortal(<div className="oweoc-home ow-site ow-enquiry-portal">
    <DemoDialog onClose={onClose} label="Enquire about OWEOC courses">
      <div className="ow-enquiry-overlay" onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
        <div className="ow-enquiry-panel">
          <div className="ow-enquiry-heading">
            <div><p className="ow-eyebrow">YOUR NEXT STEP STARTS HERE</p><h2>Let’s talk about your future.</h2><p>Ask about courses, admissions, or learning options.</p></div>
            <button type="button" className="ow-enquiry-close" onClick={onClose} aria-label="Close enquiry"><Icon name="close" size={22} /></button>
          </div>
          <div className="ow-enquiry-content" data-lenis-prevent>
            {phone && <a className="ow-enquiry-phone" href={'tel:' + phone.replace(/\s/g, '')}><span className="ow-square-icon"><Icon name="phone" size={23} /></span><span>Prefer a conversation?<strong>{phone}</strong></span><Icon name="diagonal" size={20} /></a>}
            <ContactForm compact />
          </div>
        </div>
      </div>
    </DemoDialog>
  </div>, document.body);
}
