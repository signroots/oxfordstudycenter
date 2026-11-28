import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  BookOpen,
  GalleryHorizontal,
  CalendarDays,
  GraduationCap,
  TrendingUp,
  RefreshCw,
  Loader,
  Newspaper,
  Award,
  MessageSquare,
  Video,
  CircleHelp,
  ClipboardList,
} from "lucide-react";
import { enrollService } from "../services/enroll.service";
import { dashboardService } from "../services/dashboard.service";

const getRecords = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

const getEnrollmentMonths = (enrollments) => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(
      now.getFullYear(),
      now.getMonth() - 5 + index,
      1,
    );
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

const Dashboard = ({ user }) => {
  const reducedMotion = useReducedMotion();
  const isRayeesa =
    user?.email?.trim().toLowerCase() === "rayeesa@oxfordwdr.com";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([enrollService.getEnrolls(), dashboardService.getStats()])
      .then(([enrollResponse, statsResponse]) => {
        if (!active) return;

        const enrollments = getRecords(enrollResponse);
        if (!statsResponse?.data || typeof statsResponse.data !== "object")
          throw new Error("Unexpected response from the dashboard stats API");
        const recentEnrollments = [...enrollments]
          .filter(
            (enrollment) =>
              !Number.isNaN(new Date(enrollment.createdAt).getTime()),
          )
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

        setDashboardData({
          counts: statsResponse.data,
          recentEnrollments,
          enrollmentMonths: getEnrollmentMonths(enrollments),
        });
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error fetching dashboard data:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to fetch dashboard data. Please try again.",
        );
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
        {
          label: "Enrollments",
          to: "/enrolls",
          value: dashboardData.counts.enrollments,
          icon: GraduationCap,
          color: "from-blue-600 to-blue-700",
        },
        {
          label: "Courses",
          to: "/courses",
          value: dashboardData.counts.courses,
          icon: BookOpen,
          color: "from-green-500 to-green-600",
        },
        {
          label: "Gallery Images",
          to: "/gallery",
          value: dashboardData.counts.gallery,
          icon: GalleryHorizontal,
          color: "from-blue-400 to-blue-500",
        },
        {
          label: "Events",
          to: "/events",
          value: dashboardData.counts.events,
          icon: CalendarDays,
          color: "from-orange-500 to-orange-600",
        },
        {
          label: "Fee Enquiries",
          to: "/course-fee-enquiries",
          value: dashboardData.counts.courseFeeEnquiries,
          icon: CircleHelp,
          color: "from-blue-600 to-blue-700",
        },
        {
          label: "Event Registrations",
          to: "/event-registrations",
          value: dashboardData.counts.eventRegistrations,
          icon: ClipboardList,
          color: "from-green-500 to-green-600",
        },
        {
          label: "News & Blog",
          to: "/news",
          value: dashboardData.counts.news,
          icon: Newspaper,
          color: "from-blue-400 to-blue-500",
        },
        {
          label: "Instructors",
          to: "/instructors",
          value: dashboardData.counts.instructors,
          icon: Award,
          color: "from-orange-500 to-orange-600",
        },
        {
          label: "Demo Requests",
          to: "/demos",
          value: dashboardData.counts.demoRequests,
          icon: Video,
          color: "from-blue-600 to-blue-700",
        },
        {
          label: "Reviews",
          to: "/contacts",
          value: dashboardData.counts.contacts,
          icon: MessageSquare,
          color: "from-green-500 to-green-600",
        },
      ]
    : [];

  const months = dashboardData?.enrollmentMonths || [];
  const chartStep = Math.max(
    1,
    Math.ceil(Math.max(0, ...months.map((month) => month.count)) / 4),
  );
  const chartMax = chartStep * 4;
  const sixMonthTotal = months.reduce((total, month) => total + month.count, 0);

  if (loading && !dashboardData) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-500">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gray-50">
      {/* Page Header Banner */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-gradient-to-r from-blue-900 to-blue-700 px-6 py-5">
        <div>
          <h2 className="text-2xl font-bold text-white">
            {isRayeesa ? `${greeting}, Rayeesa!` : "Dashboard Overview"}
          </h2>
          <p className="mt-1 text-sm text-blue-200">
            {isRayeesa
              ? "Welcome back to your OWEOC admin dashboard."
              : "A live overview of your OWEOC Admin data."}
          </p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            setError("");
            setRefreshKey((key) => key + 1);
          }}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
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
          {/* KPI Stats Cards */}
          <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  whileHover={reducedMotion ? undefined : { y: -3 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                >
                  <Link
                    to={stat.to}
                    aria-label={`View ${stat.label}`}
                    className="block rounded-2xl p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          {stat.label}
                        </p>
                        <p className="mt-2 text-3xl font-bold text-blue-900">
                          {stat.value ?? "—"}
                        </p>
                      </div>
                      <div
                        className={`rounded-xl bg-gradient-to-br ${stat.color} p-3 shadow-sm`}
                      >
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Enrollment Trend Chart */}
            <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                      <TrendingUp className="h-4 w-4" />
                    </span>
                    <h3 className="text-lg font-semibold text-gray-800">
                      Enrollment Trend
                    </h3>
                  </div>
                  <p className="mt-3 text-sm text-gray-500">
                    Enrollments over the last 6 months
                  </p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-2 text-right">
                  <p className="text-xs font-medium text-gray-500">
                    6-month total
                  </p>
                  <p className="text-xl font-bold tabular-nums text-blue-900">
                    {sixMonthTotal.toLocaleString()}
                  </p>
                </div>
              </div>
              <div
                className="mt-8"
                role="img"
                aria-label={`Monthly enrollment counts: ${months.map((month) => `${month.label} ${month.year}: ${month.count}`).join(", ")}`}
              >
                <div className="flex h-52 gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-full w-7 shrink-0 flex-col justify-between text-right text-xs tabular-nums text-gray-400"
                  >
                    {[4, 3, 2, 1, 0].map((tick) => (
                      <span key={tick} className="-translate-y-1/2">
                        {tick * chartStep}
                      </span>
                    ))}
                  </div>
                  <div className="relative min-w-0 flex-1">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 flex flex-col justify-between"
                    >
                      {[0, 1, 2, 3, 4].map((line) => (
                        <div
                          key={line}
                          className="border-t border-dashed border-gray-200"
                        />
                      ))}
                    </div>
                    <div className="absolute inset-0 flex items-end justify-around gap-2 px-1 sm:gap-4">
                      {months.map((month) => (
                        <div
                          key={`${month.year}-${month.label}`}
                          className="group relative flex h-full min-w-0 flex-1 items-end justify-center"
                          title={`${month.label} ${month.year}: ${month.count} enrollments`}
                        >
                          <motion.div
                            initial={reducedMotion ? false : { height: 0 }}
                            animate={{
                              height: `${(month.count / chartMax) * 100}%`,
                            }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                            className="relative w-full max-w-12 rounded-t-lg bg-gradient-to-t from-blue-700 to-blue-400 shadow-sm"
                          >
                            {month.count > 0 && (
                              <span
                                aria-hidden="true"
                                className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-semibold tabular-nums text-gray-600"
                              >
                                {month.count}
                              </span>
                            )}
                          </motion.div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div
                  aria-hidden="true"
                  className="ml-10 mt-3 flex justify-around gap-2 px-1 sm:gap-4"
                >
                  {months.map((month) => (
                    <span
                      key={`${month.year}-${month.label}`}
                      className="min-w-0 flex-1 text-center text-xs font-medium text-gray-500"
                    >
                      {month.label}
                      {month.year !== new Date().getFullYear()
                        ? ` '${String(month.year).slice(-2)}`
                        : ""}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Recent Enrollments Table */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">
                  Recent Enrollments
                </h3>
              </div>
              {dashboardData.recentEnrollments.length ? (
                <div className="overflow-hidden rounded-xl border border-gray-100">
                  {dashboardData.recentEnrollments.map((enrollment, idx) => (
                    <div
                      key={
                        enrollment._id ||
                        `${enrollment.email}-${enrollment.createdAt}`
                      }
                      className={`flex items-center justify-between gap-4 px-4 py-3 ${idx % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-gray-800">
                          {enrollment.fullName || "Unnamed student"}
                        </p>
                        <p className="truncate text-sm text-gray-500">
                          {enrollment.course || "Course unavailable"}
                        </p>
                      </div>
                      <time className="shrink-0 text-sm font-medium text-blue-600">
                        {formatDate(enrollment.createdAt)}
                      </time>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-gray-500">
                  No enrollments yet.
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
