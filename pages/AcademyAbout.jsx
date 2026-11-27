import React from 'react';
import { Link } from 'react-router-dom';
import { useAcademyData } from '../context/AcademyContext';
import { categoryName, categoryHref, imageSource, itemsFrom, normalizeGallery, textValue } from '../utils/landingData.mjs';
import { schoolsFor } from '../utils/academyBrand.mjs';
import { PageFrame, PageHero, AdmissionsBanner } from '../components/site/PageFrame';
import { FashionSketch, Icon, Media, SectionHeading } from '../components/landing/LandingUI';
import LandingStories from '../components/landing/LandingStories';
import founderPlaceholder from '../assets/founder-placeholder.svg';

const founders = [
  { name: 'Shaiju', bio: 'A co-founder of OWEOC, Shaiju is part of the team behind its commitment to learning and opportunity. More of Shaiju’s story will be shared here.' },
  { name: 'Pravitha', bio: 'A co-founder of OWEOC, Pravitha is part of the team behind its commitment to learning and opportunity. More of Pravitha’s story will be shared here.' },
];

export default function AcademyAbout() {
  const { allData, gallery, categories } = useAcademyData();
  const images = normalizeGallery(gallery);
  const schools = schoolsFor(itemsFrom(categories).map(categoryName));
  const instructors = itemsFrom(allData?.instructors).filter(person => person.name || person.fullName);
  return <PageFrame title="Women Empowerment & Fashion Design in Kerala" organization description="Meet OWEOC, a women empowerment institution in Wandoor, Kerala, offering fashion designing, beauty and career-focused online and offline programmes.">
    <PageHero eyebrow="GET TO KNOW OWEOC" title={<>A place for your ideas.<br /><span className="ow-blue">A space for your future.</span></>} description="Learning starts with curiosity. At Oxford Women Empowerment Online & Offline Center, there’s room to explore where yours can take you." breadcrumbs={[{ label: 'About OWEOC' }]} icon="people" />
    <section className="ow-section"><div className="ow-container ow-about-intro"><div className="ow-about-photo"><Media src={images[0]?.image} alt={images[0]?.title || 'A glimpse of OWEOC'} fallback={<FashionSketch />} /><span>LEARN. CREATE. INSPIRE.</span></div><div><p className="ow-eyebrow">CREATIVE LEARNING. PERSONAL POSSIBILITIES.</p><h2 className="ow-page-section-title">Your passion deserves<br />a place to grow.</h2><p>OWEOC (Oxford Women Empowerment Online & Offline Center) is a women empowerment institution in Wandoor, Kerala. We bring together creative and career-focused programmes to help women develop skills, confidence, and opportunities for personal growth. Our schools span Fashion Design, Beauty & Cosmetology, Computer Applications, and Commerce & Financial Management.</p><p>Fashion is a central part of our creative identity. From exploring an idea to developing a practical skill, every new beginning is an opportunity to discover what you enjoy making and learning.</p><p>Explore the programme details, ask questions, and find a learning path that fits your interests. Our team can help you understand the available online and offline options.</p><Link className="ow-text-link" to="/contact">Start a conversation <Icon name="diagonal" size={19} /></Link></div></div></section>
    <section className="ow-section ow-founders" aria-labelledby="ow-founders-title"><div className="ow-container"><SectionHeading eyebrow="THE PEOPLE BEHIND OWEOC" title={<span id="ow-founders-title">Meet our co-founders.</span>} description="The people behind a shared vision for learning and opportunity." /><div className="ow-founders-grid">{founders.map(founder => <article className="ow-founder-card" key={founder.name}><div className="ow-founder-image"><img src={founderPlaceholder} alt="" /><span>PHOTO COMING SOON</span></div><div className="ow-founder-content"><p className="ow-eyebrow">CO-FOUNDER</p><h3>{founder.name}</h3><p>{founder.bio}</p></div></article>)}</div></div></section>
    <section className="ow-section ow-soft-section"><div className="ow-container"><SectionHeading eyebrow="FIND YOUR DIRECTION" title="Four schools. Many possibilities." description="Explore a field that feels like you, and discover where it could lead." /><div className="ow-pathways-grid">{schools.map(school => <Link key={school.key} className="ow-pathway-card" to={categoryHref(school.category)}><span className="ow-square-icon"><Icon name={school.icon} size={30} /></span><h3>{school.title}</h3><p>{school.description}</p><span className="ow-text-link">Explore programmes <Icon name="diagonal" size={18} /></span></Link>)}</div></div></section>
    {instructors.length > 0 && <section className="ow-section"><div className="ow-container"><SectionHeading eyebrow="PEOPLE BEHIND THE LEARNING" title="Meet our instructors." description="Get to know the people who are part of your learning community." /><div className="ow-instructor-grid">{instructors.map((person, index) => <article className="ow-instructor-card" key={person._id || person.id || index}><Media src={imageSource(person.image_url || person.image || person.photo)} alt={textValue(person.name || person.fullName)} fallback={<Icon name="people" size={56} />} /><div><h3>{textValue(person.name || person.fullName)}</h3>{(person.specialization || person.designation) && <p className="ow-eyebrow">{textValue(person.specialization || person.designation)}</p>}{person.bio && <p>{textValue(person.bio)}</p>}</div></article>)}</div></div></section>}
    <LandingStories /><AdmissionsBanner />
  </PageFrame>;
}
