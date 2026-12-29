import { useEffect, useState } from "react";
import { CalendarDays, Download, Loader, RefreshCw, Trash2 } from "lucide-react";
import { eventRegistrationsService } from "../services/event-registrations.service";
import { eventsService } from "../services/events.service";

const statuses = ["pending", "called", "cancelled"];

export default function EventRegistrations({ confirmDelete }) {
  const [registrations, setRegistrations] = useState([]);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [eventFilter, setEventFilter] = useState("all");
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");
  const [eventsReload, setEventsReload] = useState(0);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    eventsService.getEvents().then((response) => {
      const records = Array.isArray(response) ? response : response?.data;
      if (!Array.isArray(records)) throw new Error("Unexpected response from the events API");
      if (active) { setEvents(records); setEventsError(""); setEventsLoading(false); }
    }).catch((err) => {
      if (!active) return;
      setEventsError(err.response?.data?.message || err.message || "Failed to load events");
      setEventsLoading(false);
    });
    return () => { active = false; };
  }, [eventsReload]);

  useEffect(() => {
    const controller = new AbortController();
    eventRegistrationsService.getAll({ page, limit: 20, ...(status === "all" ? {} : { status }), ...(eventFilter === "all" ? {} : { event: eventFilter }) }, controller.signal)
      .then((response) => {
        if (!Array.isArray(response?.data) || !Number.isInteger(response?.pagination?.totalPages)) {
          throw new Error("Unexpected response from the registrations API");
        }
        const lastPage = Math.max(1, response.pagination.totalPages);
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setRegistrations(response.data);
        setPagination(response.pagination);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err.response?.data?.message || err.message || "Failed to load registrations");
        setLoading(false);
      });
    return () => controller.abort();
  }, [page, status, eventFilter, reload]);

  function refresh() {
    setError("");
    setLoading(true);
    setReload((current) => current + 1);
  }

  async function changeStatus(registration, nextStatus) {
    setBusy(true);
    setError("");
    try {
      await eventRegistrationsService.updateStatus(registration._id, nextStatus);
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update registration status");
    } finally {
      setBusy(false);
    }
  }

  async function remove(registration) {
    if (!(await confirmDelete("Are you sure you want to delete this event registration?"))) return;
    setBusy(true);
    setError("");
    try {
      await eventRegistrationsService.remove(registration._id);
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete registration");
    } finally {
      setBusy(false);
    }
  }

  async function exportCsv() {
    setExporting(true);
    setError("");
    try {
      const csv = await eventRegistrationsService.exportCsv({ ...(status === "all" ? {} : { status }), ...(eventFilter === "all" ? {} : { event: eventFilter }) });
      const url = URL.createObjectURL(csv);
      const link = document.createElement("a");
      link.href = url;
      link.download = "event-registrations.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError("Failed to export registrations. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl p-6 mb-6 text-white flex items-center justify-between gap-4">
        <div><h2 className="text-2xl font-bold">Event Registrations</h2><p className="text-blue-200 mt-1 text-sm">View and manage event registrations</p></div>
        <button type="button" onClick={refresh} disabled={loading || busy} aria-label="Refresh registrations" className="p-2 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-50"><RefreshCw className="w-5 h-5" /></button>
      </div>
      {error && <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{error}</div>}
      {eventsError && <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{eventsError} <button type="button" onClick={() => { setEventsLoading(true); setEventsError(""); setEventsReload((current) => current + 1); }} className="font-medium underline">Retry loading events</button></div>}
      <div className="flex flex-wrap justify-end gap-3 mb-5">
        <select aria-label="Filter by event" value={eventFilter} disabled={loading || busy || eventsLoading || !!eventsError} onChange={(event) => { setLoading(true); setError(""); setPage(1); setEventFilter(event.target.value); }} className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 disabled:opacity-50">
          <option value="all">{eventsLoading ? "Loading events..." : "All events"}</option>
          {events.filter((event) => event._id).map((event) => <option key={event._id} value={event._id}>{event.title || "Untitled event"}</option>)}
        </select>
        <select aria-label="Filter by registration status" value={status} disabled={loading || busy} onChange={(event) => { setLoading(true); setError(""); setPage(1); setStatus(event.target.value); }} className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 disabled:opacity-50">
          <option value="all">All statuses · Newest first</option>
          {statuses.map((value) => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
        </select>
        <button type="button" onClick={exportCsv} disabled={exporting} className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"><Download className="w-4 h-4" />{exporting ? "Exporting..." : "Export to Excel"}</button>
      </div>
      {loading ? <div role="status" className="flex justify-center items-center gap-2 py-16 text-gray-500"><Loader className="w-5 h-5 animate-spin" /> Loading registrations...</div> : registrations.length === 0 ? <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">No event registrations found.</div> : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {registrations.map((registration) => (
            <article key={registration._id} className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 sm:p-6">
                <div className="flex items-start gap-3"><div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0"><CalendarDays className="w-5 h-5" /></div><div className="min-w-0"><p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Event registration</p><h3 className="mt-1 font-semibold text-gray-900 break-words">{registration.event?.title || "Event unavailable"}</h3></div></div>
                <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-gray-100 pt-5">
                  <div><dt className="text-xs text-gray-500">Name</dt><dd className="text-sm font-medium text-gray-800 break-words">{registration.fullName || "—"}</dd></div>
                  <div><dt className="text-xs text-gray-500">Phone</dt><dd className="text-sm font-medium text-gray-800 break-words">{registration.phoneNumber || "—"}</dd></div>
                  <div><dt className="text-xs text-gray-500">Email</dt><dd className="text-sm font-medium text-gray-800 break-words">{registration.email || "—"}</dd></div>
                  <div><dt className="text-xs text-gray-500">Registered</dt><dd className="text-sm font-medium text-gray-800">{registration.createdAt && !Number.isNaN(new Date(registration.createdAt).getTime()) ? new Date(registration.createdAt).toLocaleString() : "—"}</dd></div>
                </dl>
              </div>
              <div className="px-5 py-4 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center gap-3">
                <label htmlFor={`registration-status-${registration._id}`} className="text-sm font-medium text-gray-600 mr-auto">Callback status</label>
                <select id={`registration-status-${registration._id}`} value={registration.status || "pending"} disabled={busy || !registration._id} onChange={(event) => changeStatus(registration, event.target.value)} className="border border-gray-200 rounded-lg bg-white px-3 py-2 text-sm text-gray-700 disabled:opacity-50">{statuses.map((value) => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}</select>
                <button type="button" onClick={() => remove(registration)} disabled={busy || !registration._id} aria-label={`Delete registration for ${registration.fullName || "attendee"}`} title="Delete registration" className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-50"><Trash2 className="w-4 h-4" /></button>
              </div>
            </article>
          ))}
        </div>
      )}
      {!loading && pagination.total > 0 && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600"><span>Page {pagination.page} of {pagination.totalPages} · {pagination.total} registrations</span><div className="flex gap-2"><button type="button" disabled={page <= 1 || busy} onClick={() => { setLoading(true); setPage((current) => current - 1); }} className="px-4 py-2 rounded-lg border border-gray-200 bg-white disabled:opacity-40">Previous</button><button type="button" disabled={page >= pagination.totalPages || busy} onClick={() => { setLoading(true); setPage((current) => current + 1); }} className="px-4 py-2 rounded-lg border border-gray-200 bg-white disabled:opacity-40">Next</button></div></div>}
    </div>
  );
}
