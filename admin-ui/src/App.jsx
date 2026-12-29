// // App.jsx
// import React, { useState, useEffect } from "react";
// import Login from "./components/Login";
// import Sidebar from "./components/Sidebar";
// import Dashboard from "./components/Dashboard";
// import HeroManager from "./components/HeroManager";
// import CoursesManager from "./components/CoursesManager";
// import GalleryManager from "./components/GalleryManager";
// import EventsManager from "./components/EventsManager";
// import ContactsManager from "./components/ContactsManager";
// import { authService } from "./services/auth.service";
// import NewsManager from "./components/NewsManager";
// import DemoManager from './components/DemoManager';
// import EnrollManager from './components/EnrollManager';
// import InstructorManager from './components/InstructorManager';

// const App = () => {
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [user, setUser] = useState(null);
//   const [activeSection, setActiveSection] = useState("dashboard");
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     // Check if user is already logged in
//     const checkAuth = () => {
//       const authenticated = authService.isAuthenticated();
//       if (authenticated) {
//         const currentUser = authService.getCurrentUser();
//         setUser(currentUser);
//         setIsAuthenticated(true);
//       }
//       setIsLoading(false);
//     };

//     checkAuth();
//   }, []);

//   const handleLogin = (userData) => {
//     setUser(userData);
//     setIsAuthenticated(true);
//   };

//   const handleLogout = () => {
//     authService.logout();
//     setUser(null);
//     setIsAuthenticated(false);
//     setActiveSection("dashboard");
//   };

//   const renderSection = () => {
//     switch (activeSection) {
//       case "dashboard":
//         return <Dashboard />;
//       case "hero":
//         return <HeroManager />;
//       case "courses":
//         return <CoursesManager />;
//       case "gallery":
//         return <GalleryManager />;
//       case "events":
//         return <EventsManager />;
//       case "contacts":
//         return <ContactsManager />;
//       case "news":
//         return <NewsManager />;
//         case 'demos':
//   return <DemoManager />;
//   case 'enrolls':
//   return <EnrollManager />;
//   case 'instructors':
//   return <InstructorManager />;

//       default:
//         return <Dashboard />;
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-screen bg-gray-50">
//         <div className="text-center">
//           <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-gray-600">Loading...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!isAuthenticated) {
//     return <Login onLogin={handleLogin} />;
//   }

//   return (
//     <div className="flex h-screen bg-gray-50">
//       <Sidebar
//         activeSection={activeSection}
//         setActiveSection={setActiveSection}
//         user={user}
//         onLogout={handleLogout}
//       />
//       <main className="flex-1 overflow-y-auto bg-gray-50 p-6 md:p-8">{renderSection()}</main>
//     </div>
//   );
// };

// export default App;



// App.jsx
import { useState, useEffect, useRef } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import Login from "./components/Login";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import HeroManager from "./components/HeroManager";
import CoursesManager from "./components/CoursesManager";
import CourseFeeEnquiries from "./components/CourseFeeEnquiries";
import GalleryManager from "./components/GalleryManager";
import EventsManager from "./components/EventsManager";
import EventRegistrations from "./components/EventRegistrations";
import ContactsManager from "./components/ContactsManager";
import NewsManager from "./components/NewsManager";
import DemoManager from './components/DemoManager';
import EnrollManager from './components/EnrollManager';
import InstructorManager from './components/InstructorManager';
import ConfirmDialog from './components/ConfirmDialog';
import { authService } from "./services/auth.service";

// Protected Route Component
const ProtectedRoute = ({ children, isAuthenticated }) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Main Layout Component (with Sidebar)
const MainLayout = ({ user, onLogout, darkTheme, onToggleTheme }) => {
  const [confirmMessage, setConfirmMessage] = useState(null);
  const confirmResolver = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const activeSection = location.pathname.replace('/', '') || "dashboard";

  useEffect(() => () => {
    confirmResolver.current?.(false);
  }, []);

  const confirmDelete = (message) => new Promise((resolve) => {
    if (confirmResolver.current) {
      resolve(false);
      return;
    }
    confirmResolver.current = resolve;
    setConfirmMessage(message);
  });

  const handleConfirmDecision = (confirmed) => {
    confirmResolver.current?.(confirmed);
    confirmResolver.current = null;
    setConfirmMessage(null);
  };

  const handleNavigation = (section) => {
    navigate(`/${section}`);
  };

  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard user={user} />;
      case "hero":
        return <HeroManager confirmDelete={confirmDelete} />;
      case "courses":
        return <CoursesManager confirmDelete={confirmDelete} />;
      case "course-fee-enquiries":
        return <CourseFeeEnquiries confirmDelete={confirmDelete} />;
      case "gallery":
        return <GalleryManager confirmDelete={confirmDelete} />;
      case "events":
        return <EventsManager confirmDelete={confirmDelete} />;
      case "event-registrations":
        return <EventRegistrations confirmDelete={confirmDelete} />;
      case "contacts":
        return <ContactsManager />;
      case "news":
        return <NewsManager confirmDelete={confirmDelete} />;
      case "demos":
        return <DemoManager />;
      case "enrolls":
        return <EnrollManager />;
      case "instructors":
        return <InstructorManager confirmDelete={confirmDelete} />;
      default:
        return <Dashboard user={user} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        activeSection={activeSection}
        setActiveSection={handleNavigation}
        user={user}
        onLogout={onLogout}
        darkTheme={darkTheme}
        onToggleTheme={onToggleTheme}
      />
      <main className="theme-content flex-1 overflow-y-auto bg-gray-50 p-6 md:p-8">
        <motion.div key={activeSection} initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          {renderSection()}
        </motion.div>
      </main>
      {confirmMessage && <ConfirmDialog message={confirmMessage} onDecision={handleConfirmDecision} />}
    </div>
  );
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [darkTheme, setDarkTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("admin-theme");
      return saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = darkTheme ? "dark" : "light";
    try {
      localStorage.setItem("admin-theme", darkTheme ? "dark" : "light");
    } catch {
      // The theme still works for this session if storage is unavailable.
    }
  }, [darkTheme]);

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = authService.isAuthenticated();
      if (authenticated) {
        const currentUser = authService.getCurrentUser();
        setUser(currentUser);
        setIsAuthenticated(true);
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Login Route */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />

        {/* Protected Routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <MainLayout user={user} onLogout={handleLogout} darkTheme={darkTheme} onToggleTheme={() => setDarkTheme((current) => !current)} />
            </ProtectedRoute>
          }
        />

        {/* Redirect root to dashboard */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </Router>
  );
};

export default App;
