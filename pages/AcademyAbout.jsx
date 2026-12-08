import React from "react";
import { Link } from "react-router-dom";
import { useAcademyData } from "../context/AcademyContext";
import {
  categoryName,
  categoryHref,
  imageSource,
  itemsFrom,
  normalizeGallery,
  textValue,
} from "../utils/landingData.mjs";
import { schoolsFor } from "../utils/academyBrand.mjs";
import {
  PageFrame,
  PageHero,
  AdmissionsBanner,
} from "../components/site/PageFrame";
import {
  FashionSketch,
  Icon,
  Media,
  SectionHeading,
} from "../components/landing/LandingUI";
import LandingStories from "../components/landing/LandingStories";
import Shaiju from "../assets/courses/shaiju-sir.webp";
import Pravitha from "../assets/courses/pravitha-mam.webp";
import founderPlaceholder from "../assets/founder-placeholder.svg";

const founders = [
  {
    name: "Shaiju P ",
    position: "Managing Director",
    image: Shaiju,
    bio: `I believe that empowering women is one of the most powerful ways to build a better society. My vision behind OWEOC is to create opportunities for women through quality education, skill development, and career-oriented training.

I want every woman to discover her potential, gain confidence, become financially independent, and build a successful future of her own.

At OWEOC, we believe that every woman deserves an opportunity to dream, learn, and achieve.`,
  },
  {
    name: "Pravitha Anand",
    position: "CEO",
    image: Pravitha,
    bio: `Hello, I'm Pravitha.

My passion is to see women become confident, skilled, and independent. I strongly believe that every woman has unique talents and the potential to achieve her dreams when given the right guidance and opportunities.

Through OWEOC, I aim to encourage women to learn new skills, explore their creativity, build careers, and achieve financial independence.

For me, women empowerment is not just an idea; it's about helping women believe in themselves and create their own identity.`,
  },
];

export default function AcademyAbout() {
  const { allData, gallery, categories } = useAcademyData();
  const images = normalizeGallery(gallery);
  const schools = schoolsFor(itemsFrom(categories).map(categoryName));
  const instructors = itemsFrom(allData?.instructors).filter(
    (person) => person.name || person.fullName,
  );
  return (
    <PageFrame
      title="Women Empowerment & Fashion Design in Kerala"
      organization
      description="Meet OWEOC, a women empowerment institution in Wandoor, Kerala, offering fashion designing, beauty and career-focused online and offline programmes."
    >
      <PageHero
        eyebrow="GET TO KNOW OWEOC"
        title={
          <>
            A place for your ideas.
            <br />
            <span className="ow-blue">A space for your future.</span>
          </>
        }
        description="Learning starts with curiosity. At Oxford Women Empowerment Online & Offline Center, there’s room to explore where yours can take you."
        breadcrumbs={[{ label: "About OWEOC" }]}
        icon="people"
      />
      <section className="ow-section">
        <div className="ow-container ow-about-intro">
          <div className="ow-about-photo">
            <Media
              src={images[0]?.image}
              alt={images[0]?.title || "A glimpse of OWEOC"}
              fallback={<FashionSketch />}
            />
            <span>LEARN. CREATE. INSPIRE.</span>
          </div>
          <div>
            <p className="ow-eyebrow">
              CREATIVE LEARNING. PERSONAL POSSIBILITIES.
            </p>
            <h2 className="ow-page-section-title">
              Your passion deserves
              <br />a place to grow.
            </h2>
            <p>
              OWEOC (Oxford Women Empowerment Online & Offline Center) is a
              women empowerment institution in Wandoor, Kerala. We bring
              together creative and career-focused programmes to help women
              develop skills, confidence, and opportunities for personal growth.
              Our schools span Fashion Design, Beauty & Cosmetology, Computer
              Applications, and Commerce & Financial Management.
            </p>
            <p>
              Fashion is a central part of our creative identity. From exploring
              an idea to developing a practical skill, every new beginning is an
              opportunity to discover what you enjoy making and learning.
            </p>
            <p>
              Explore the programme details, ask questions, and find a learning
              path that fits your interests. Our team can help you understand
              the available online and offline options.
            </p>
            <Link className="ow-text-link" to="/contact">
              Start a conversation <Icon name="diagonal" size={19} />
            </Link>
          </div>
        </div>
      </section>
      <section
        className="ow-section ow-founders"
        aria-labelledby="ow-founders-title"
      >
        <div className="ow-container">
          <SectionHeading
            eyebrow="THE PEOPLE BEHIND OWEOC"
            title={<span id="ow-founders-title">Meet our co-founders.</span>}
            description="The people behind a shared vision for learning and opportunity."
          />
          <div className="ow-founders-grid">
            {founders.map((founder) => (
              <article className="ow-founder-card" key={founder.name}>
                <div className="ow-founder-image">
                  <img
                    src={founder.image || founderPlaceholder}
                    alt={founder.image ? founder.name : ""}
                  />
                  {!founder.image && <span>PHOTO COMING SOON</span>}
                </div>
                <div className="ow-founder-content">
                  <h3>{founder.name}</h3>
                  <p className="ow-eyebrow">CO-FOUNDER & {founder.position}</p>
                  <p>{founder.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="ow-section ow-soft-section">
        <div className="ow-container">
          <SectionHeading
            eyebrow="FIND YOUR DIRECTION"
            title="Four schools. Many possibilities."
            description="Explore a field that feels like you, and discover where it could lead."
          />
          <div className="ow-pathways-grid">
            {schools.map((school) => (
              <Link
                key={school.key}
                className="ow-pathway-card"
                to={categoryHref(school.category)}
              >
                <span className="ow-square-icon">
                  <Icon name={school.icon} size={30} />
                </span>
                <h3>{school.title}</h3>
                <p>{school.description}</p>
                <span className="ow-text-link">
                  Explore programmes <Icon name="diagonal" size={18} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      {instructors.length > 0 && (
        <section className="ow-section">
          <div className="ow-container">
            <SectionHeading
              eyebrow="PEOPLE BEHIND THE LEARNING"
              title="Meet our instructors."
              description="Get to know the people who are part of your learning community."
            />
            <div className="ow-instructor-grid">
              {instructors.map((person, index) => (
                <article
                  className="ow-instructor-card"
                  key={person._id || person.id || index}
                >
                  <Media
                    src={imageSource(
                      person.image_url || person.image || person.photo,
                    )}
                    alt={textValue(person.name || person.fullName)}
                    fallback={<Icon name="people" size={56} />}
                  />
                  <div>
                    <h3>{textValue(person.name || person.fullName)}</h3>
                    {(person.specialization || person.designation) && (
                      <p className="ow-eyebrow">
                        {textValue(person.specialization || person.designation)}
                      </p>
                    )}
                    {person.bio && <p>{textValue(person.bio)}</p>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      <LandingStories />
      <AdmissionsBanner />
    </PageFrame>
  );
}
