import { useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AcademyProvider } from './context/AcademyContext';
import AcademyHome from './pages/AcademyHome';
import AcademyCourses from './pages/AcademyCourses';
import CourseDetail from './pages/CourseDetail';
import AcademyAbout from './pages/AcademyAbout';
import AcademyContact from './pages/AcademyContact';
import AcademyVerification from './pages/AcademyVerification';
import AcademyTrustSafety from './pages/AcademyTrustSafety';
import AcademyTermsService from './pages/AcademyTermsService';
import AcademyPrivacyAndPolicy from './pages/AcademyPrivacyAndPolicy';
import AcademyNews from './pages/AcademyNews';
import AcademyEvents from './pages/AcademyEvents';
import NewsDetail from './pages/NewsDetail';
import BlogDetail from './pages/BlogDetail';
import EventDetail from './pages/EventDetail';
import ScrollToTop from './components/ScrollToTop';
import WhatsAppFloat from './components/WhatsAppFloat';
import useSiteMotion from './hooks/useSiteMotion';
import useSmoothScrolling from './hooks/useSmoothScrolling';
import './styles/academy/enrollment-modal.css';
import './styles/academy-landing.css';
import './styles/academy-site.css';
import GalleryDetail from './pages/GalleryDetail';
import NotFound from './pages/NotFound';


function App() {
    const siteRef = useRef<HTMLDivElement>(null);
    useSmoothScrolling();
    useSiteMotion(siteRef);
    useEffect(() => {
        document.body.classList.add('oweoc-site-active');
        return () => document.body.classList.remove('oweoc-site-active');
    }, []);
    // Access store ID from environment variable
    const defaultStoreId = import.meta.env.VITE_APP_STORE_ID || "";

    return (
        <AcademyProvider initialStoreId={defaultStoreId}>
            <div ref={siteRef} className="oweoc-home ow-site">
            <Helmet>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
            </Helmet>
            <ScrollToTop />
            <Routes>
                <Route path="/academy">
                    <Route index element={<AcademyHome />} />
                    <Route path="courses" element={<AcademyCourses />} />
                    <Route path="courses/category/:categoryName" element={<AcademyCourses />} />
                    <Route path="course/:courseId" element={<CourseDetail />} />
                    <Route path="about" element={<AcademyAbout />} />
                    <Route path="verification" element={<AcademyVerification />} />
                    <Route path="contact" element={<AcademyContact />} />
                    <Route path="blog" element={<Navigate to="/academy/news?tab=blog" replace />} />
                    <Route path="blog/:id" element={<BlogDetail />} />
                  
                    <Route path="news" element={<AcademyNews />} />
                    <Route path="news/:id" element={<NewsDetail />} />
                    <Route path="events-gallery" element={<AcademyEvents />} />
                    <Route path="event/:id" element={<EventDetail />} />
                    <Route path="gallery/:id" element={<GalleryDetail />} />
                    <Route path="trust-safety" element={<AcademyTrustSafety />} />
                    <Route path="terms-service" element={<AcademyTermsService />} />
                    <Route path="privacy-and-policy" element={<AcademyPrivacyAndPolicy />} />
                </Route>
                <Route path="/" element={<Navigate to="/academy" replace />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
            <WhatsAppFloat />
            </div>
        </AcademyProvider>
    );
}

export default App;
