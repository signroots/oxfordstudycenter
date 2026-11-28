// src/components/EventsManager.jsx
import { useState, useEffect, useRef } from "react";
import { Plus, Edit2, Trash2, Save, X, Upload, Loader, Calendar, MapPin, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { eventsService } from "../services/events.service";
import { motion, useReducedMotion } from "framer-motion";

const EventsManager = ({ confirmDelete }) => {
  const reducedMotion = useReducedMotion();
  const [events, setEvents] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterVenue, setFilterVenue] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const eventDialogRef = useRef(null);
  const eventsPerPage = 6;

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    venue: "College Auditorium",
    image: null,
    imagePreview: "",
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (editingId === null && !isCreating) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    eventDialogRef.current?.focus();
    const handleTab = (event) => {
      if (event.key !== "Tab") return;
      const focusable = [...(eventDialogRef.current?.querySelectorAll(
        'button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ) || [])].filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === eventDialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("keydown", handleTab);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [editingId, isCreating]);

  useEffect(() => {
    if ((editingId === null && !isCreating) || submitting) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setEditingId(null);
        setIsCreating(false);
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [editingId, isCreating, submitting]);

  async function fetchEvents() {
    try {
      setLoading(true);
      setError(null);

      const response = await eventsService.getEvents();
      console.log("Events API Response:", response);

      const responseData = response?.data;

      if (responseData) {
        if (Array.isArray(responseData)) {
          setEvents(responseData);
        } else {
          setEvents([]);
        }
      } else {
        setEvents([]);
      }
    } catch (err) {
      console.error("Error fetching events:", err);
      setError(err.response?.data?.message || "Failed to fetch events");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  // Get unique venues for filter
  const venues = [...new Set(events.map(event => event.venue).filter(Boolean))];

  // Filter and search events
  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.venue?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesVenue = filterVenue === "all" || event.venue === filterVenue;

    return matchesSearch && matchesVenue;
  });

  // Sort events by date (upcoming first)
  const sortedEvents = [...filteredEvents].sort((a, b) => {
    return new Date(a.date) - new Date(b.date);
  });

  // Pagination
  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = sortedEvents.slice(indexOfFirstEvent, indexOfLastEvent);
  const totalPages = Math.ceil(sortedEvents.length / eventsPerPage);

  // Group events by month
  const groupedEvents = currentEvents.reduce((groups, event) => {
    const date = new Date(event.date);
    const monthYear = date.toLocaleString('default', { month: 'long', year: 'numeric' });
    if (!groups[monthYear]) {
      groups[monthYear] = [];
    }
    groups[monthYear].push(event);
    return groups;
  }, {});

  const handleEdit = (event) => {
    setEditingId(event._id);
    setIsCreating(false);
    setFormData({
      title: event.title || "",
      description: event.description || "",
      date: event.date ? new Date(event.date).toISOString().split('T')[0] : "",
      venue: event.venue || "",
      image: null,
      imagePreview: event.image || "",
    });
  };

  const handleCreate = () => {
    setEditingId(null);
    setIsCreating(true);
    setFormData({
      title: "",
      description: "",
      date: "",
      venue: "College Auditorium",
      image: null,
      imagePreview: "",
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size should be less than 5MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file");
        return;
      }
      setFormData({
        ...formData,
        image: file,
        imagePreview: URL.createObjectURL(file),
      });
    }
  };

  const handleSave = async () => {
    if (!formData.title || !formData.description || !formData.date || !formData.venue) {
      setError("Please fill in all required fields");
      return;
    }
    if (!editingId && !formData.image) {
      setError("Please select an image");
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("date", formData.date);
      formDataToSend.append("venue", formData.venue);
      if (formData.image) {
        formDataToSend.append("image", formData.image);
      }
      if (editingId) {
        await eventsService.updateEvent(editingId, formDataToSend);
        setSuccess("Event updated successfully!");
      } else if (isCreating) {
        await eventsService.createEvent(formDataToSend);
        setSuccess("Event created successfully!");
      }
      setEditingId(null);
      setIsCreating(false);
      setFormData({ title: "", description: "", date: "", venue: "", image: null, imagePreview: "" });
      await fetchEvents();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error saving event:", err);
      setError(err.response?.data?.message || "Failed to save event");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDelete("Are you sure you want to delete this event?"))) return;
    try {
      setError(null);
      await eventsService.deleteEvent(id);
      setSuccess("Event deleted successfully!");
      await fetchEvents();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error deleting event:", err);
      setError(err.response?.data?.message || "Failed to delete event");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsCreating(false);
    setFormData({ title: "", description: "", date: "", venue: "", image: null, imagePreview: "" });
  };

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src =
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+";
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const isUpcoming = (dateString) => new Date(dateString) >= new Date();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="ml-3 text-gray-500 font-medium">Loading events...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      {/* Toast Alerts */}
      {success && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-xl shadow-lg">
          <span className="text-sm font-medium">{success}</span>
          <button onClick={() => setSuccess(null)} className="text-green-400 hover:text-green-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl shadow-lg">
          <span className="text-sm font-medium">{error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl p-6 mb-6 text-white flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Events Manager</h1>
          <p className="text-blue-200 mt-1 text-sm">Manage your events and schedules</p>
        </div>
        <button
          onClick={handleCreate}
          className="bg-white text-blue-900 hover:bg-blue-50 font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search events by title, description or venue..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none text-sm"
          />
        </div>
        {venues.length > 0 && (
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={filterVenue}
              onChange={(e) => { setFilterVenue(e.target.value); setCurrentPage(1); }}
              className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none appearance-none bg-white text-sm"
            >
              <option value="all">All Venues</option>
              {venues.map((venue) => (
                <option key={venue} value={venue}>{venue}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Event form modal */}
      {(editingId !== null || isCreating) && (
        <motion.div initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
        <motion.div initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.2, ease: "easeOut" }} ref={eventDialogRef} role="dialog" aria-modal="true" aria-labelledby="event-dialog-title" tabIndex={-1} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
          <h3 id="event-dialog-title" className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
            {editingId ? (
              <><Edit2 className="w-4 h-4 text-blue-600" /> Edit Event</>
            ) : (
              <><Plus className="w-4 h-4 text-blue-600" /> New Event</>
            )}
            <button type="button" onClick={handleCancel} disabled={submitting} aria-label="Close event form" className="ml-auto text-gray-500 hover:text-gray-800 disabled:opacity-50"><X className="w-5 h-5" /></button>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Event Title *</label>
              <input
                type="text"
                placeholder="e.g., Tech Conference 2026"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="border border-gray-300 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 outline-none text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Venue *</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="e.g., Convention Center"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  className="border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 outline-none text-sm"
                  list="venues-list"
                />
                <datalist id="venues-list">
                  {venues.map((venue) => <option key={venue} value={venue} />)}
                </datalist>
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <textarea
                placeholder="Enter event description..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="3"
                className="border border-gray-300 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 outline-none text-sm resize-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Event Image {!editingId && "*"}
              </label>
              <div className="flex items-start gap-4">
                <label className="flex-1 cursor-pointer">
                  <div className="border-2 border-dashed border-gray-300 hover:border-blue-400 rounded-2xl p-10 text-center transition-colors">
                    <Upload className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 font-medium">
                      {formData.image ? formData.image.name : "Click to upload or drag & drop"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
                  </div>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
                {formData.imagePreview && (
                  <div className="relative flex-shrink-0">
                    <img
                      src={formData.imagePreview}
                      alt="Preview"
                      className="w-40 h-28 object-cover rounded-xl border border-gray-200"
                      onError={handleImageError}
                    />
                    <button
                      onClick={() => setFormData({ ...formData, image: null, imagePreview: "" })}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleSave}
              disabled={submitting || !formData.title || !formData.description || !formData.date || !formData.venue || (!editingId && !formData.image)}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              {submitting ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {submitting ? "Saving..." : "Save Event"}
            </button>
            <button
              onClick={handleCancel}
              disabled={submitting}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl px-5 py-2.5 flex items-center gap-2 transition-colors text-sm font-medium"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </motion.div>
        </motion.div>
      )}

      {/* Events List */}
      {!loading && currentEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-200">
          <Calendar className="w-14 h-14 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-1">
            {searchTerm || filterVenue !== "all" ? "No events match your filters" : "No events yet"}
          </h3>
          <p className="text-gray-500 text-sm mb-5">
            {searchTerm || filterVenue !== "all" ? "Try adjusting your search or filters" : "Create your first event to get started!"}
          </p>
          {!searchTerm && filterVenue === "all" && (
            <button
              onClick={handleCreate}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Event
            </button>
          )}
        </div>
      ) : (
        <>
          {Object.entries(groupedEvents).map(([monthYear, monthEvents]) => (
            <div key={monthYear} className="mb-8">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                {monthYear}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {monthEvents.map((event) => (
                  <div
                    key={event._id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden"
                  >
                    {/* Image */}
                    <div className="relative h-44 bg-blue-50">
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover"
                        onError={handleImageError}
                      />
                      {/* Status badge */}
                      <div className="absolute top-3 left-3">
                        {isUpcoming(event.date) ? (
                          <span className="bg-green-100 text-green-700 rounded-full px-3 py-1 text-xs font-medium">
                            Upcoming
                          </span>
                        ) : (
                          <span className="bg-gray-100 text-gray-500 rounded-full px-3 py-1 text-xs font-medium">
                            Past
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h4 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">{event.title}</h4>
                      <p className="text-gray-500 text-sm mb-3 line-clamp-2">{event.description}</p>
                      <div className="flex flex-col gap-1.5 mb-4">
                        <span className="flex items-center gap-1.5 text-sm">
                          <Calendar className="w-4 h-4 text-blue-600 flex-shrink-0" />
                          <span className="text-gray-500">{formatDate(event.date)}</span>
                        </span>
                        <span className="flex items-center gap-1.5 text-sm">
                          <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="text-gray-500">{event.venue}</span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <button
                          onClick={() => setSelectedEvent(event)}
                          className="text-blue-600 text-sm font-medium hover:underline"
                        >
                          View Details
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEdit(event)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(event._id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 bg-white rounded-xl shadow-sm p-4 border border-gray-200">
              <div className="text-sm text-gray-500">
                Showing {indexOfFirstEvent + 1}–{Math.min(indexOfLastEvent, sortedEvents.length)} of {sortedEvents.length} events
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === page
                        ? "bg-blue-600 text-white"
                        : "border border-gray-300 hover:bg-gray-50 text-gray-600"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 bg-gray-100">
              <img
                src={selectedEvent.image}
                alt={selectedEvent.title}
                className="w-full h-full object-cover"
                onError={handleImageError}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <button
                onClick={() => setSelectedEvent(null)}
                className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-4">
                {isUpcoming(selectedEvent.date) ? (
                  <span className="bg-green-100 text-green-700 rounded-full px-3 py-1 text-xs font-medium">Upcoming</span>
                ) : (
                  <span className="bg-gray-100 text-gray-500 rounded-full px-3 py-1 text-xs font-medium">Past</span>
                )}
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">{selectedEvent.title}</h3>
              <div className="flex flex-wrap gap-4 text-gray-500 mb-4 text-sm">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  {formatDate(selectedEvent.date)}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  {selectedEvent.venue}
                </span>
              </div>
              <p className="text-gray-600 leading-relaxed">{selectedEvent.description}</p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setSelectedEvent(null); handleEdit(selectedEvent); }}
                  className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 font-medium text-sm"
                >
                  <Edit2 className="w-4 h-4" /> Edit Event
                </button>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-200 transition-colors font-medium text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsManager;
