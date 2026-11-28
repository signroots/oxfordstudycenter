// components/Sidebar.jsx
import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  GalleryHorizontal,
  CalendarDays,
  ClipboardList,
  MessageSquare,
  CircleHelp,
  Newspaper,
  Video,
  UserCheck,
  Award,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ExternalLink,
  Moon,
  Sun,
} from "lucide-react";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "course-fee-enquiries", label: "Fee Enquiries", icon: CircleHelp },
  { id: "gallery", label: "Gallery", icon: GalleryHorizontal },
  { id: "events", label: "Events", icon: CalendarDays },
  {
    id: "event-registrations",
    label: "Event Registrations",
    icon: ClipboardList,
  },
  { id: "news", label: "News & Blog", icon: Newspaper },
  { id: "instructors", label: "Instructors", icon: Award },
  { id: "demos", label: "Demo Requests", icon: Video },
  { id: "enrolls", label: "Enrollments", icon: UserCheck },
  { id: "contacts", label: "Reviews", icon: MessageSquare },
];

const Sidebar = ({
  activeSection,
  setActiveSection,
  user,
  onLogout,
  darkTheme,
  onToggleTheme,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleVerificationClick = () => {
    window.open(
      "https://verify.oxfordstudycenter.com/admin/login",
      "_blank",
      "noopener,noreferrer",
    );
  };

  const initials =
    user?.name?.charAt(0)?.toUpperCase() ||
    user?.email?.charAt(0)?.toUpperCase() ||
    "A";

  return (
    <div
      className={`${
        isCollapsed ? "w-20" : "w-64"
      } bg-gradient-to-b from-blue-900 to-blue-800 flex flex-col h-full transition-all duration-300 relative`}
    >
      {/* Logo / Brand */}
      <div
        className={`px-4 py-6 border-b border-white/10 ${
          isCollapsed ? "flex justify-center" : ""
        }`}
      >
        {isCollapsed ? (
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center p-1.5 shadow-md">
            <img
              src="/oweoc-logo.png"
              alt="OWEOC Logo"
              className="w-full h-full object-contain"
            />
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center p-1.5 shadow-md flex-shrink-0">
              <img
                src="/oweoc-logo.png"
                alt="OWEOC Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold text-base leading-tight truncate">
                OWEOC Admin
              </p>
              <p className="text-blue-400 text-xs leading-tight mt-0.5 truncate">
                Management Dashboard
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              title={isCollapsed ? item.label : ""}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${
                isActive
                  ? "bg-white/15 backdrop-blur-sm text-white border-l-2 border-blue-400"
                  : "text-blue-200 hover:bg-white/10 border-l-2 border-transparent"
              } ${isCollapsed ? "justify-center" : ""}`}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 ${
                  isActive
                    ? "text-white"
                    : "text-blue-300 group-hover:text-white"
                }`}
              />
              {!isCollapsed && (
                <span className="font-medium text-sm flex-1 text-left">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}

        {/* Divider */}
        <div className="my-2 mx-1 border-t border-white/10" />

        {/* Verification external link */}
        <button
          onClick={handleVerificationClick}
          title={isCollapsed ? "Certificate Verification" : ""}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group text-blue-200 hover:bg-white/10 border-l-2 border-transparent ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <ShieldCheck className="w-5 h-5 flex-shrink-0 text-blue-300 group-hover:text-white" />
          {!isCollapsed && (
            <>
              <span className="font-medium text-sm flex-1 text-left">
                Verification
              </span>
              <ExternalLink className="w-4 h-4 text-blue-400 group-hover:text-white" />
            </>
          )}
        </button>
      </nav>

      {/* User + Logout */}
      <div className="border-t border-white/10 p-3 space-y-2">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            darkTheme ? "Switch to light theme" : "Switch to dark theme"
          }
          title={darkTheme ? "Switch to light theme" : "Switch to dark theme"}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-blue-200 hover:bg-white/10 transition-colors ${isCollapsed ? "justify-center" : ""}`}
        >
          {darkTheme ? (
            <Sun className="w-5 h-5 flex-shrink-0" />
          ) : (
            <Moon className="w-5 h-5 flex-shrink-0" />
          )}
          {!isCollapsed && (
            <span className="font-medium text-sm">
              {darkTheme ? "Light theme" : "Dark theme"}
            </span>
          )}
        </button>
        {!isCollapsed && (
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 shadow">
              <span className="text-white font-semibold text-sm">
                {initials}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white capitalize text-sm font-medium truncate">
                {user?.name || user?.email || "Admin"}
              </p>
              <p className="text-blue-400 text-xs truncate">
                {user?.email || ""}
              </p>
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="flex justify-center py-1">
            <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center shadow">
              <span className="text-white font-semibold text-sm">
                {initials}
              </span>
            </div>
          </div>
        )}

        <button
          onClick={onLogout}
          title="Sign Out"
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-300 hover:bg-red-500/20 transition-all duration-200 ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && (
            <span className="font-medium text-sm">Sign Out</span>
          )}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute bottom-20 -right-3 bg-blue-800 border border-white/20 rounded-full p-1 shadow-md hover:shadow-lg transition-shadow hidden md:flex items-center justify-center"
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 text-blue-200" />
        ) : (
          <ChevronLeft className="w-4 h-4 text-blue-200" />
        )}
      </button>
    </div>
  );
};

export default Sidebar;
