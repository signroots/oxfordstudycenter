import { useEffect, useState } from "react";
import {
  Image,
  BookOpen,
  GalleryHorizontal,
  CalendarDays,
  GraduationCap,
  TrendingUp,
  RefreshCw,
  Loader,
} from "lucide-react";
import { enrollService } from "../services/enroll.service";
import { heroService } from "../services/hero.service";
import { coursesService } from "../services/courses.service";
import { galleryService } from "../services/gallery.service";
import { eventsService } from "../services/events.service";

const getRecords = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

const getEnrollmentMonths = (enrollments) => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const count = enrollments.filter((enrollment) => {
      const createdAt = new Date(enrollment.createdAt);
      return (
        !Number.isNaN(createdAt.getTime()) &&
        createdAt.getFullYear() === year &&
        createdAt.getMonth() === month
      );
    }).length;

    return {
      label: monthDate.toLocaleDateString("en-US", { month: "short" }),
      year,
      count,
    };
  });
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([
      enrollService.getEnrolls(),
      heroService.getHero(),
      coursesService.getAllCourses(),
      galleryService.getGallery(),
      eventsService.getEvents(),
    ])
      .then(([enrollResponse, heroResponse, courseResponse, galleryResponse, eventResponse]) => {
        if (!active) return;

        const enrollments = getRecords(enrollResponse);
        const heroes = getRecords(heroResponse);
        const courses = getRecords(courseResponse);
        const gallery = getRecords(galleryResponse);
        const events = getRecords(eventResponse);
        const recentEnrollments = [...enrollments]
          .filter((enrollment) => !Number.isNaN(new Date(enrollment.createdAt).getTime()))
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

        setDashboardData({
          enrollments,
          heroes,
          courses,
          gallery,
          events,
          recentEnrollments,
          enrollmentMonths: getEnrollmentMonths(enrollments),
        });
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error fetching dashboard data:", err);
        setError(err.response?.data?.message || "Failed to fetch dashboard data. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const stats = dashboardData
    ? [
        { label: "Enrollments", value: dashboardData.enrollments.length, icon: GraduationCap, color: "from-blue-500 to-blue-600" },
        { label: "Courses", value: dashboardData.courses.length, icon: BookOpen, color: "from-green-500 to-green-600" },
        { label: "Hero Items", value: dashboardData.heroes.length, icon: Image, color: "from-indigo-500 to-indigo-600" },
        { label: "Gallery Images", value: dashboardData.gallery.length, icon: GalleryHorizontal, color: "from-purple-500 to-purple-600" },
        { label: "Events", value: dashboardData.events.length, icon: CalendarDays, color: "from-orange-500 to-orange-600" },
      ]
    : [];
  const maxEnrollmentCount = Math.max(
    1,
    ...(dashboardData?.enrollmentMonths.map((month) => month.count) || []),
  );

  if (loading && !dashboardData) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>
          <p className="mt-1 text-gray-500">A live overview of your Oxford Admin data.</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            setError("");
            setRefreshKey((key) => key + 1);
          }}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <span>{error}</span>
          <button
            onClick={() => {
              setLoading(true);
              setError("");
              setRefreshKey((key) => key + 1);
            }}
            className="font-medium underline"
          >
            Try again
          </button>
        </div>
      )}

      {dashboardData && (
        <>
          <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                      <p className="mt-2 text-3xl font-bold text-gray-800">{stat.value}</p>
                    </div>
                    <div className={`rounded-lg bg-gradient-to-r ${stat.color} p-3`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-800">Enrollment Trend</h3>
                </div>
                <span className="text-sm text-gray-500">Last 6 months</span>
              </div>
              <div
                className="flex h-64 items-end gap-3 border-b border-gray-200 px-2 sm:gap-6"
                role="img"
                aria-label={`Monthly enrollment counts: ${dashboardData.enrollmentMonths.map((month) => `${month.label} ${month.year}: ${month.count}`).join(", ")}`}
              >
                {dashboardData.enrollmentMonths.map((month) => (
                  <div key={`${month.year}-${month.label}`} className="flex h-full flex-1 flex-col items-center justify-end">
                    <span className="mb-2 text-sm font-semibold text-gray-700">{month.count}</span>
                    <div
                      className="w-full max-w-14 rounded-t-lg bg-gradient-to-t from-blue-600 to-cyan-400 transition-all"
                      style={{
                        height: `${month.count ? Math.max(8, (month.count / maxEnrollmentCount) * 78) : 2}%`,
                      }}
                      title={`${month.label} ${month.year}: ${month.count} enrollments`}
                    />
                    <span className="mt-3 pb-2 text-xs text-gray-500">
                      {month.label}
                      {month.year !== new Date().getFullYear() ? ` '${String(month.year).slice(-2)}` : ""}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-green-600" />
                <h3 className="text-lg font-semibold text-gray-800">Recent Enrollments</h3>
              </div>
              {dashboardData.recentEnrollments.length ? (
                <div className="divide-y divide-gray-100">
                  {dashboardData.recentEnrollments.map((enrollment) => (
                    <div
                      key={enrollment._id || `${enrollment.email}-${enrollment.createdAt}`}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-gray-800">
                          {enrollment.fullName || "Unnamed student"}
                        </p>
                        <p className="truncate text-sm text-gray-500">
                          {enrollment.course || "Course unavailable"}
                        </p>
                      </div>
                      <time className="shrink-0 text-sm text-gray-500">
                        {formatDate(enrollment.createdAt)}
                      </time>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-gray-500">No enrollments yet.</p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
