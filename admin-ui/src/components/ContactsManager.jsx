// src/components/ContactsManager.jsx
import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Star,
  Mail,
  Phone,
  MessageSquare,
  Lightbulb,
  AlertCircle,
  FileText,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  BarChart3,
  Loader,
  RefreshCw,
  Users,
  Trash2,
} from "lucide-react";
import { contactsService } from "../services/contacts.service";

const ContactsManager = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedContact, setSelectedContact] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [reviewSummary, setReviewSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [deletingContactId, setDeletingContactId] = useState(null);
  const [contactToDelete, setContactToDelete] = useState(null);
  const itemsPerPage = 8;

  const fetchContacts = useCallback(() => {
    const type = activeTab === "reviews" ? "review" : filterType !== "all" ? filterType : undefined;
    return contactsService.getContacts(type).then((response) => {
      const responseData = response?.data;
      if (responseData) {
        setContacts(Array.isArray(responseData) ? responseData : []);
      } else {
        setContacts([]);
      }
    }).catch((err) => {
      console.error("Error fetching contacts:", err);
      setError(err.response?.data?.message || "Failed to fetch contacts");
      setContacts([]);
    }).finally(() => {
      setLoading(false);
    });
  }, [filterType, activeTab]);

  function fetchReviewSummary() {
    return contactsService.getReviewSummary().then((response) => {
      const summaryData = response?.data || response;
      setReviewSummary(summaryData);
    }).catch((err) => {
      console.error("Error fetching review summary:", err);
      setError("Failed to fetch review summary");
    }).finally(() => {
      setSummaryLoading(false);
    });
  }

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  useEffect(() => {
    if (activeTab === "summary") fetchReviewSummary();
  }, [activeTab]);

  const handleDeleteSubmission = async () => {
    if (!contactToDelete) return;
    const contact = contactToDelete;
    try {
      setDeletingContactId(contact._id);
      setError(null);
      await contactsService.deleteContact(contact._id);
      setContacts((currentContacts) =>
        currentContacts.filter((item) => item._id !== contact._id),
      );
      setSelectedContact((currentContact) =>
        currentContact?._id === contact._id ? null : currentContact,
      );
      setContactToDelete(null);
      setSuccess(`${getSubmissionTypeLabel(contact.submission_type)} deleted successfully!`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error deleting submission:", err);
      setError(err.response?.data?.message || "Failed to delete submission");
      setContactToDelete(null);
    } finally {
      setDeletingContactId(null);
    }
  };

  const filteredContacts = contacts.filter((contact) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      contact.first_name?.toLowerCase().includes(searchLower) ||
      contact.last_name?.toLowerCase().includes(searchLower) ||
      contact.email?.toLowerCase().includes(searchLower) ||
      contact.subject?.toLowerCase().includes(searchLower) ||
      contact.description?.toLowerCase().includes(searchLower) ||
      contact.telephone?.toLowerCase().includes(searchLower)
    );
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentContacts = filteredContacts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredContacts.length / itemsPerPage);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSubmissionTypeIcon = (type) => {
    switch (type) {
      case "contact":
        return <MessageSquare className="w-3.5 h-3.5" />;
      case "suggestion":
        return <Lightbulb className="w-3.5 h-3.5" />;
      case "review":
        return <Star className="w-3.5 h-3.5" />;
      case "complaint":
        return <AlertCircle className="w-3.5 h-3.5" />;
      default:
        return <FileText className="w-3.5 h-3.5" />;
    }
  };

  const getSubmissionTypeColor = (type) => {
    switch (type) {
      case "contact":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "suggestion":
        return "bg-green-100 text-green-800 border-green-200";
      case "review":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "complaint":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getSubmissionTypeBadgeColor = (type) => {
    switch (type) {
      case "contact":
        return "from-blue-600 to-blue-700";
      case "suggestion":
        return "from-green-500 to-green-600";
      case "review":
        return "from-yellow-500 to-amber-600";
      case "complaint":
        return "from-red-500 to-red-600";
      default:
        return "from-blue-800 to-blue-900";
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const numRating = parseInt(rating) || 0;
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`w-4 h-4 ${
            i <= numRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
        />,
      );
    }
    return stars;
  };

  const renderRatingBar = (count, total, label, color) => {
    const percentage = total > 0 ? (count / total) * 100 : 0;
    return (
      <div className="flex items-center space-x-3 text-xs font-medium">
        <span className="text-gray-600 w-16">{label}</span>
        <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${color}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-gray-500 w-8 text-right font-semibold">{count}</span>
      </div>
    );
  };

  const getSubmissionTypeLabel = (type) => {
    return type?.charAt(0).toUpperCase() + type?.slice(1) || "Submission";
  };

  const statsData = {
    total: contacts.length,
    reviews: contacts.filter((c) => c.submission_type === "review").length,
    contacts: contacts.filter((c) => c.submission_type === "contact").length,
    suggestions: contacts.filter((c) => c.submission_type === "suggestion").length,
    complaints: contacts.filter((c) => c.submission_type === "complaint").length,
  };

  if (loading && contacts.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-gray-200 px-6 py-4">
          <Loader className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="text-gray-600 font-medium">Loading feedback & submissions...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Page Header Card */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl p-6 mb-6 text-white shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Feedback & Inquiries</h2>
            <p className="text-blue-200 mt-1 text-sm">Review student inquiries, suggestions, complaints, and ratings</p>
          </div>
          <button
            onClick={fetchContacts}
            className="bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors self-start sm:self-auto"
            title="Refresh submissions"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center justify-between text-green-700 shadow-sm">
          <span className="text-sm font-medium">{success}</span>
          <button onClick={() => setSuccess(null)} className="text-green-500 hover:text-green-700">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-red-700 shadow-sm">
          <span className="text-sm font-medium">{error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Section Tabs */}
      <div className="mb-6">
        <div className="flex bg-white rounded-2xl shadow-sm border border-gray-200 p-1.5 gap-1.5 max-w-md">
          <button
            onClick={() => {
              setActiveTab("all");
              if (activeTab !== "all" || filterType !== "all") setLoading(true);
              setError(null);
              setCurrentPage(1);
              setFilterType("all");
              setSearchTerm("");
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "all"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>All</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("reviews");
              if (activeTab !== "reviews" || filterType !== "review") setLoading(true);
              setError(null);
              setCurrentPage(1);
              setFilterType("review");
              setSearchTerm("");
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "reviews"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <Star className="w-4 h-4" />
            <span>Reviews</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("summary");
              if (activeTab !== "summary") { setLoading(true); setSummaryLoading(true); }
              setError(null);
              setCurrentPage(1);
              setSearchTerm("");
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "summary"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {activeTab !== "summary" && contacts.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total</p>
            <p className="text-2xl font-bold text-blue-900 mt-1">{statsData.total}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Reviews</p>
            <p className="text-2xl font-bold text-yellow-600 mt-1">{statsData.reviews}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Contacts</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">{statsData.contacts}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Suggestions</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{statsData.suggestions}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Complaints</p>
            <p className="text-2xl font-bold text-red-600 mt-1">{statsData.complaints}</p>
          </div>
        </div>
      )}

      {/* Analytics Summary Tab */}
      {activeTab === "summary" && (
        <>
          {summaryLoading ? (
            <div className="flex items-center justify-center h-64 bg-white rounded-2xl shadow-sm border border-gray-200">
              <Loader className="w-8 h-8 text-blue-600 animate-spin" />
              <span className="ml-3 text-gray-600 font-medium">Computing review statistics...</span>
            </div>
          ) : reviewSummary ? (
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <span>Review Rating Analytics</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl border border-yellow-100 flex flex-col justify-center items-center">
                  <div className="text-5xl font-extrabold text-amber-600 mb-2">
                    {reviewSummary.average_rating || 0}
                  </div>
                  <div className="flex justify-center mb-2">
                    {renderStars(Math.round(reviewSummary.average_rating || 0))}
                  </div>
                  <p className="text-sm text-gray-600 font-semibold">Average Student Rating</p>
                </div>

                <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-sky-50 rounded-2xl border border-blue-100 flex flex-col justify-center items-center">
                  <div className="text-5xl font-extrabold text-blue-700 mb-2">
                    {reviewSummary.total_count || 0}
                  </div>
                  <div className="flex justify-center mb-2">
                    <Star className="w-6 h-6 text-blue-500" />
                  </div>
                  <p className="text-sm text-gray-600 font-semibold">Total Verified Reviews</p>
                </div>

                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-3.5">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Score Distribution
                  </p>
                  {renderRatingBar(reviewSummary.rating_5 || 0, reviewSummary.total_count || 0, "5 Stars", "bg-green-500")}
                  {renderRatingBar(reviewSummary.rating_4 || 0, reviewSummary.total_count || 0, "4 Stars", "bg-green-400")}
                  {renderRatingBar(reviewSummary.rating_3 || 0, reviewSummary.total_count || 0, "3 Stars", "bg-yellow-400")}
                  {renderRatingBar(reviewSummary.rating_2 || 0, reviewSummary.total_count || 0, "2 Stars", "bg-orange-400")}
                  {renderRatingBar(reviewSummary.rating_1 || 0, reviewSummary.total_count || 0, "1 Star", "bg-red-400")}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200">
              <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">No review summary data available</p>
            </div>
          )}
        </>
      )}

      {/* Filter and Search Bar */}
      {activeTab !== "summary" && contacts.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, email, subject, keyword..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
            />
          </div>
          {activeTab === "all" && (
            <div className="min-w-[180px]">
              <select
                value={filterType}
                onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); setLoading(true); setError(null); }}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white text-sm"
              >
                <option value="all">All Categories</option>
                <option value="review">Reviews</option>
                <option value="contact">Contacts</option>
                <option value="suggestion">Suggestions</option>
                <option value="complaint">Complaints</option>
              </select>
            </div>
          )}
        </div>
      )}

      {/* Submissions List */}
      {activeTab !== "summary" && (
        <>
          {currentContacts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200">
              <MessageSquare className="w-16 h-16 text-blue-200 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-800 mb-1">
                {searchTerm ? "No results found" : "No submissions available"}
              </h3>
              <p className="text-gray-500 text-sm max-w-sm mx-auto">
                {searchTerm ? "Try searching for a different keyword or name" : "Feedback and messages will appear here"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {currentContacts.map((contact) => (
                <div
                  key={contact._id}
                  className="bg-white rounded-2xl shadow-sm p-5 border border-gray-200 hover:shadow-md transition-all duration-200 cursor-pointer"
                  onClick={() => setSelectedContact(contact)}
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br ${getSubmissionTypeBadgeColor(contact.submission_type)} flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0`}
                    >
                      {contact.first_name?.charAt(0)?.toUpperCase()}
                      {contact.last_name?.charAt(0)?.toUpperCase()}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1 gap-2">
                        <h4 className="font-bold text-gray-900 text-base truncate">
                          {contact.first_name} {contact.last_name}
                        </h4>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getSubmissionTypeColor(contact.submission_type)} flex-shrink-0`}
                        >
                          {getSubmissionTypeIcon(contact.submission_type)}
                          <span className="ml-1 capitalize">{contact.submission_type}</span>
                        </span>
                      </div>

                      <h5 className="text-sm font-semibold text-gray-800 mb-1 truncate">
                        {contact.subject}
                      </h5>

                      <p className="text-gray-500 text-sm mb-3 line-clamp-2 leading-relaxed">
                        {contact.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-400 pt-2 border-t border-gray-100">
                        {contact.email && (
                          <span className="flex items-center gap-1.5 text-gray-600">
                            <Mail className="w-3.5 h-3.5 text-gray-400" />
                            {contact.email}
                          </span>
                        )}
                        {contact.telephone && (
                          <span className="flex items-center gap-1.5 text-gray-600">
                            <Phone className="w-3.5 h-3.5 text-gray-400" />
                            {contact.telephone}
                          </span>
                        )}
                        {contact.submission_type === "review" && contact.rating && (
                          <span className="flex items-center gap-1">
                            {renderStars(contact.rating)}
                          </span>
                        )}
                        <span>{formatDate(contact.createdAt)}</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setContactToDelete(contact);
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedContact(contact);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 bg-white rounded-2xl shadow-sm p-4 border border-gray-200">
              <div className="text-sm text-gray-500">
                Showing <span className="font-semibold text-gray-900">{indexOfFirstItem + 1}</span> to{" "}
                <span className="font-semibold text-gray-900">{Math.min(indexOfLastItem, filteredContacts.length)}</span> of{" "}
                <span className="font-semibold text-gray-900">{filteredContacts.length}</span> submissions
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-xl border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${
                      currentPage === page
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'border border-gray-200 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-xl border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      {selectedContact && (
        <div
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedContact(null)}
        >
          <div
            className="relative max-w-xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-blue-900 to-blue-700 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-blue-900 font-bold text-lg shadow">
                    {selectedContact.first_name?.charAt(0)?.toUpperCase()}
                    {selectedContact.last_name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">
                      {selectedContact.first_name} {selectedContact.last_name}
                    </h3>
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-sm text-white capitalize">
                      {selectedContact.submission_type}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedContact(null)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              {selectedContact.submission_type === "review" && selectedContact.rating && (
                <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl border border-amber-100">
                  <div className="flex items-center gap-1.5">
                    {renderStars(selectedContact.rating)}
                  </div>
                  <span className="text-sm font-bold text-amber-800">
                    {selectedContact.rating} out of 5 stars
                  </span>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Subject
                </label>
                <p className="text-base font-bold text-gray-900">
                  {selectedContact.subject}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Message / Description
                </label>
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {selectedContact.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {selectedContact.email && (
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <label className="text-xs font-medium text-gray-500 block mb-0.5">Email</label>
                    <a href={`mailto:${selectedContact.email}`} className="text-sm font-semibold text-blue-600 hover:underline truncate block">
                      {selectedContact.email}
                    </a>
                  </div>
                )}
                {selectedContact.telephone && (
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <label className="text-xs font-medium text-gray-500 block mb-0.5">Telephone</label>
                    <a href={`tel:${selectedContact.telephone}`} className="text-sm font-semibold text-blue-600 hover:underline">
                      {selectedContact.telephone}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50/70 flex justify-between items-center">
              <button
                onClick={() => setContactToDelete(selectedContact)}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
              <button
                onClick={() => setSelectedContact(null)}
                className="px-5 py-2 bg-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {contactToDelete && (
        <div
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
          onClick={() => {
            if (!deletingContactId) setContactToDelete(null);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100">
              <AlertCircle className="h-7 w-7 text-red-600" />
            </div>
            <h3 className="text-center text-xl font-bold text-gray-900">
              Delete Submission?
            </h3>
            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              This message will be permanently deleted from the admin records. This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => setContactToDelete(null)}
                disabled={Boolean(deletingContactId)}
                className="rounded-xl border border-gray-300 px-5 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteSubmission}
                disabled={Boolean(deletingContactId)}
                className="flex min-w-32 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 text-sm shadow-sm"
              >
                {deletingContactId ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Yes, Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactsManager;
