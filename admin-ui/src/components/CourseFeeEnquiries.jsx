import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, CalendarDays, Download, Loader, RefreshCw, Search, Trash2 } from "lucide-react";
import { courseFeeEnquiriesService } from "../services/course-fee-enquiries.service";
import { coursesService } from "../services/courses.service";

const labelFor = (key) => key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]/g, " ").replace(/^./, (letter) => letter.toUpperCase());

function displayValue(value) {
  if (value == null || value === "") return "—";
  if (Array.isArray(value)) return value.map(displayValue).join(", ");
  if (typeof value === "object") return Object.entries(value).map(([key, item]) => `${labelFor(key)}: ${displayValue(item)}`).join(", ");
  return String(value);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function coursePrices(course) {
  const modes = Array.isArray(course.mode) ? course.mode : course.mode ? [course.mode] : [];
  const prices = modes.filter((mode) => mode === "online" || mode === "offline").map((mode) => ({
    label: mode === "online" ? "Online" : "Offline",
    amount: course[`${mode}Amount`] ?? course.amount,
  }));
  return prices.length ? prices : [{ label: "Price", amount: course.amount }];
}

function formatPrice(amount) {
  if (amount == null || amount === "" || !Number.isFinite(Number(amount))) return "Unavailable";
  return `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function CourseFeeEnquiries({ confirmDelete }) {
  const reducedMotion = useReducedMotion();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updating, setUpdating] = useState({});
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("newest");
  const [courseFilter, setCourseFilter] = useState("all");
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState("");
  const [coursesReload, setCoursesReload] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    coursesService.getAdminCourses().then((response) => {
      const records = Array.isArray(response) ? response : response?.data;
      if (!Array.isArray(records)) throw new Error("Unexpected response from the courses API");
      if (active) { setCourses(records); setCoursesError(""); setCoursesLoading(false); }
    }).catch((err) => {
      if (!active) return;
      setCoursesError(err.response?.data?.message || err.message || "Failed to load courses");
      setCoursesLoading(false);
    });
    return () => { active = false; };
  }, [coursesReload]);

  useEffect(() => {
    const controller = new AbortController();
    const params = { page, limit: 20, ...(["all", "newest"].includes(statusFilter) ? {} : { status: statusFilter }), ...(courseFilter === "all" ? {} : { course: courseFilter }) };
    courseFeeEnquiriesService.getAll(params, controller.signal).then((response) => {
      if (!Array.isArray(response?.data) || !response.pagination || !Number.isInteger(response.pagination.totalPages)) {
        throw new Error("Unexpected response from the enquiries API");
      }
      if (response.pagination.totalPages > 0 && page > response.pagination.totalPages) {
        setPage(response.pagination.totalPages);
        return;
      }
      setEnquiries(response.data);
      setPagination(response.pagination);
      setLoading(false);
    }).catch((err) => {
      if (controller.signal.aborted) return;
      setError(err.response?.data?.message || err.message || "Failed to load fee enquiries");
      setLoading(false);
    });
    return () => controller.abort();
  }, [page, statusFilter, courseFilter, reload]);

  async function exportEnquiries() {
    setExporting(true);
    setExportError("");
    try {
      const csv = await courseFeeEnquiriesService.exportCsv({ ...(["all", "newest"].includes(statusFilter) ? {} : { status: statusFilter }), ...(courseFilter === "all" ? {} : { course: courseFilter }) });
      const url = URL.createObjectURL(csv);
      const link = document.createElement("a");
      link.href = url;
      link.download = "course-fee-enquiries.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setExportError("Failed to export fee enquiries. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  async function updateStatus(enquiry, status) {
    setUpdating((current) => ({ ...current, [enquiry._id]: true }));
    setError("");
    try {
      const response = await courseFeeEnquiriesService.updateStatus(enquiry._id, status);
      const updated = response?.data ?? response;
      if (!updated || updated._id !== enquiry._id || !["pending", "called", "cancelled"].includes(updated.status)) {
        throw new Error("Unexpected response from the status update. Refresh to see the current status.");
      }
      setEnquiries((current) => current.map((item) => item._id === enquiry._id ? { ...item, ...updated } : item));
      setLoading(true);
      setReload((current) => current + 1);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update enquiry status");
    } finally {
      setUpdating((current) => {
        const next = { ...current };
        delete next[enquiry._id];
        return next;
      });
    }
  }

  async function deleteEnquiry(enquiry) {
    if (!(await confirmDelete("Are you sure you want to delete this fee enquiry?"))) return;
    setUpdating((current) => ({ ...current, [enquiry._id]: true }));
    setError("");
    try {
      await courseFeeEnquiriesService.deleteEnquiry(enquiry._id);
      setEnquiries((current) => current.filter((item) => item._id !== enquiry._id));
      setLoading(true);
      setReload((current) => current + 1);
    } catch (err) {
      setError(err.response?.data?.message || (err.response?.status === 404 ? "This enquiry no longer exists. Refresh to update the list." : err.response?.status === 400 ? "This enquiry has an invalid ID." : "Failed to delete fee enquiry"));
    } finally {
      setUpdating((current) => {
        const next = { ...current };
        delete next[enquiry._id];
        return next;
      });
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = enquiries.filter((enquiry) => displayValue(enquiry).toLowerCase().includes(query));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl p-6 mb-6 text-white flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Course Fee Enquiries</h2>
          <p className="text-blue-200 mt-1 text-sm">View enquiries about course fees</p>
        </div>
        <button type="button" onClick={() => { setLoading(true); setError(""); setReload((current) => current + 1); }} disabled={loading || Object.keys(updating).length > 0} aria-label="Refresh enquiries" className="p-2 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-50">
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>
      {error && <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{error}</div>}
      {exportError && <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{exportError}</div>}
      {coursesError && <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{coursesError} <button type="button" onClick={() => { setCoursesLoading(true); setCoursesError(""); setCoursesReload((current) => current + 1); }} className="font-medium underline">Retry loading courses</button></div>}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search enquiries on this page" placeholder="Search this page..." className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
      </div>
      <select aria-label="Filter by course" value={courseFilter} disabled={loading || coursesLoading || !!coursesError || Object.keys(updating).length > 0} onChange={(event) => { setLoading(true); setError(""); setPage(1); setCourseFilter(event.target.value); }} className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50">
        <option value="all">{coursesLoading ? "Loading courses..." : "All courses"}</option>
        {courses.filter((course) => course._id).map((course) => <option key={course._id} value={course._id}>{course.courseName || "Untitled course"}</option>)}
      </select>
      <select aria-label="Filter enquiries" value={statusFilter} disabled={loading || Object.keys(updating).length > 0} onChange={(event) => { setLoading(true); setError(""); setPage(1); setStatusFilter(event.target.value); }} className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50">
        <option value="newest">Newest</option>
        <option value="all">All statuses</option>
        <option value="pending">Pending</option>
        <option value="called">Called</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <motion.button type="button" whileTap={reducedMotion || exporting ? undefined : { scale: 0.97 }} onClick={exportEnquiries} disabled={exporting} className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50">
        <Download className="w-4 h-4" /> {exporting ? "Exporting..." : "Export to Excel"}
      </motion.button>
      </div>
      {loading ? (
        <div role="status" className="flex justify-center items-center gap-2 py-16 text-gray-500"><Loader className="w-5 h-5 animate-spin" /> Loading enquiries...</div>
      ) : !error && filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">{query ? "No enquiries on this page match your search." : "No fee enquiries found."}</div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((enquiry, index) => {
            const course = enquiry.course;
            const courseName = course && typeof course === "object" ? course.courseName || course.name || "Course unavailable" : course || "Course deleted";
            const fields = Object.entries(enquiry).filter(([key, value]) => !["_id", "__v", "course", "createdAt", "updatedAt", "status"].includes(key) && value != null && value !== "");
            const status = enquiry.status || "pending";
            const statusStyle = status === "called" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : status === "cancelled" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-800 border-amber-200";
            return (
              <article key={enquiry._id || index} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col transition-shadow hover:shadow-md">
                <div className="p-5 sm:p-6 flex-1">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0"><BookOpen className="w-5 h-5" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Course enquiry</p>
                      <h3 className="mt-1 font-semibold text-slate-900 break-words">{courseName}</h3>
                      {course && typeof course === "object" && (course.category || course.duration) && <p className="text-sm text-slate-500 mt-1">{[course.category, course.duration].filter(Boolean).join(" · ")}</p>}
                    </div>
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle}`}>{status}</span>
                  </div>
                  <div className="mt-5 flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays className="w-4 h-4" /><time>{formatDate(enquiry.createdAt)}</time></div>
                  {fields.length > 0 && <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4 border-t border-slate-100 pt-5">{fields.map(([key, value]) => <div key={key} className="min-w-0"><dt className="text-xs font-medium text-slate-500">{labelFor(key)}</dt><dd className="text-sm font-medium text-slate-800 mt-1 whitespace-pre-wrap break-words">{displayValue(value)}</dd></div>)}</dl>}
                  {course && typeof course === "object" && (
                    <div className="mt-5 rounded-xl bg-blue-50 border border-blue-100 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">Current course prices</p>
                        {course.hidePriceFromPublic === true && <span className="text-xs font-medium text-blue-700">Hidden from public</span>}
                      </div>
                      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                        {coursePrices(course).map(({ label, amount }) => <div key={label}><dt className="text-xs text-blue-700">{label}</dt><dd className="text-sm font-semibold text-blue-900">{formatPrice(amount)}</dd></div>)}
                      </dl>
                      <p className="mt-3 text-xs text-blue-700">Current prices may have changed since this enquiry was submitted.</p>
                    </div>
                  )}
                </div>
                <div className="px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center gap-3">
                  <label htmlFor={`status-${enquiry._id}`} className="text-sm font-medium text-slate-600 mr-auto">Callback status</label>
                  <select
                    id={`status-${enquiry._id}`}
                    value={enquiry.status || "pending"}
                    disabled={!enquiry._id || !!updating[enquiry._id]}
                    onChange={(event) => updateStatus(enquiry, event.target.value)}
                    className="border border-slate-200 rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
                  >
                    <option value="pending">Pending</option>
                    <option value="called">Called</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  {updating[enquiry._id] && <span role="status" className="text-sm text-gray-500">Working...</span>}
                  <button type="button" onClick={() => deleteEnquiry(enquiry)} disabled={!enquiry._id || !!updating[enquiry._id]} aria-label="Delete enquiry" title="Delete enquiry" className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {!loading && !error && pagination.total > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
          <span>Page {pagination.page} of {pagination.totalPages} · {pagination.total} enquiries</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1 || Object.keys(updating).length > 0} onClick={() => { setLoading(true); setPage((current) => current - 1); }} className="px-4 py-2 rounded-lg border border-gray-200 bg-white disabled:opacity-40">Previous</button>
            <button type="button" disabled={page >= pagination.totalPages || Object.keys(updating).length > 0} onClick={() => { setLoading(true); setPage((current) => current + 1); }} className="px-4 py-2 rounded-lg border border-gray-200 bg-white disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
