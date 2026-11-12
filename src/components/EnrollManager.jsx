// src/components/EnrollManager.jsx
import React, { useState, useEffect } from "react";
import { 
  Search, Mail, Phone, BookOpen, Calendar, 
  ChevronLeft, ChevronRight, X, Eye, Loader, RefreshCw,
  Users, GraduationCap, Clock, Filter, TrendingUp,
  UserCheck, Download, Trash2, AlertCircle
} from "lucide-react";
import { enrollService } from "../services/enroll.service";

const EnrollManager = () => {
  const [enrolls, setEnrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCourse, setFilterCourse] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEnroll, setSelectedEnroll] = useState(null);
  const [enrollToDelete, setEnrollToDelete] = useState(null);
  const [deletingEnrollId, setDeletingEnrollId] = useState(null);
  const [success, setSuccess] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const itemsPerPage = 10;

  useEffect(() => {
    fetchEnrolls();
  }, []);

  const fetchEnrolls = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await enrollService.getEnrolls();
      const responseData = response?.data;

      if (responseData) {
        if (Array.isArray(responseData)) {
          setEnrolls(responseData);
        } else {
          setEnrolls([]);
        }
      } else {
        setEnrolls([]);
      }
    } catch (err) {
      console.error("Error fetching enrollments:", err);
      setError(err.response?.data?.message || "Failed to fetch enrollments");
      setEnrolls([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEnroll = async () => {
    if (!enrollToDelete) return;

    const enroll = enrollToDelete;
    try {
      setDeletingEnrollId(enroll._id);
      setError(null);
      setSuccess("");
      await enrollService.deleteEnroll(enroll._id);
      setEnrolls((currentEnrolls) =>
        currentEnrolls.filter((item) => item._id !== enroll._id),
      );
      setSelectedEnroll((currentEnroll) =>
        currentEnroll?._id === enroll._id ? null : currentEnroll,
      );
      setEnrollToDelete(null);
      setSuccess("Enrollment deleted successfully.");
      setCurrentPage((page) =>
        Math.min(
          page,
          Math.max(1, Math.ceil((filteredEnrolls.length - 1) / itemsPerPage)),
        ),
      );
    } catch (err) {
      console.error("Error deleting enrollment:", err);
      setError(err.response?.data?.message || "Failed to delete enrollment");
    } finally {
      setDeletingEnrollId(null);
    }
  };

  const courses = [...new Set(enrolls.map(enroll => enroll.course).filter(Boolean))].sort();

  const sortedEnrolls = [...enrolls].sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return new Date(a.createdAt) - new Date(b.createdAt);
      case "name":
        return (a.fullName || '').localeCompare(b.fullName || '');
      case "course":
        return (a.course || '').localeCompare(b.course || '');
      case "newest":
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  const filteredEnrolls = sortedEnrolls.filter((enroll) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      enroll.fullName?.toLowerCase().includes(searchLower) ||
      enroll.email?.toLowerCase().includes(searchLower) ||
      enroll.phoneNumber?.toLowerCase().includes(searchLower) ||
      enroll.course?.toLowerCase().includes(searchLower);

    const matchesCourse = filterCourse === "all" || enroll.course === filterCourse;

    return matchesSearch && matchesCourse;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentEnrolls = filteredEnrolls.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredEnrolls.length / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterCourse, sortBy]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().substring(0, 2);
  };

  const getAvatarColor = (name) => {
    const colors = [
      'from-blue-600 to-blue-700', 'from-blue-900 to-blue-800', 
      'from-blue-500 to-blue-600', 'from-sky-500 to-blue-600', 
      'from-blue-700 to-blue-900', 'from-green-500 to-green-600',
      'from-blue-400 to-blue-600', 'from-orange-500 to-orange-600'
    ];
    if (!name) return colors[0];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  const getCourseColor = (course) => {
    const colors = [
      'bg-blue-50 text-blue-700 border-blue-200', 'bg-sky-50 text-sky-800 border-sky-200',
      'bg-blue-100 text-blue-900 border-blue-300', 'bg-sky-100 text-sky-900 border-sky-300',
      'bg-green-50 text-green-700 border-green-200', 'bg-orange-50 text-orange-700 border-orange-200',
    ];
    if (!course) return colors[0];
    const index = course.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  const today = new Date();
  const thisWeekStart = new Date(today);
  thisWeekStart.setDate(today.getDate() - today.getDay());
  
  const statsData = {
    total: enrolls.length,
    todayCount: enrolls.filter(e => {
      const enrollDate = new Date(e.createdAt);
      return enrollDate.toDateString() === today.toDateString();
    }).length,
    thisWeekCount: enrolls.filter(e => {
      const enrollDate = new Date(e.createdAt);
      return enrollDate >= thisWeekStart;
    }).length,
    uniqueCourses: courses.length,
  };

  const exportToCSV = () => {
    const headers = ['Full Name', 'Email', 'Phone Number', 'Course', 'Enrollment Date'];
    const csvData = filteredEnrolls.map(enroll => [
      enroll.fullName,
      enroll.email,
      enroll.phoneNumber,
      enroll.course,
      formatDate(enroll.createdAt)
    ]);
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `enrollments_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-gray-200 px-6 py-4">
          <Loader className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="text-gray-600 font-medium">Loading enrollments...</span>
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
            <h2 className="text-2xl font-bold">Course Enrollments</h2>
            <p className="text-blue-200 mt-1 text-sm">View and manage student course registrations</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={exportToCSV}
              disabled={filteredEnrolls.length === 0}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Export to CSV"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={fetchEnrolls}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white p-2.5 rounded-xl transition-colors"
              title="Refresh data"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-red-700 shadow-sm">
          <span className="text-sm font-medium">{error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-green-700 shadow-sm">
          <span className="text-sm font-medium">{success}</span>
          <button onClick={() => setSuccess("")} className="text-green-500 hover:text-green-700">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* KPI Stats Cards */}
      {enrolls.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Enrollments</p>
                <p className="text-3xl font-bold text-blue-900 mt-1">{statsData.total}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center text-white shadow-sm">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Today</p>
                <p className="text-3xl font-bold text-blue-900 mt-1">{statsData.todayCount}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center text-white shadow-sm">
                <Clock className="w-6 h-6" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">This Week</p>
                <p className="text-3xl font-bold text-blue-900 mt-1">{statsData.thisWeekCount}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white shadow-sm">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Courses</p>
                <p className="text-3xl font-bold text-blue-900 mt-1">{statsData.uniqueCourses}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-blue-500 rounded-xl flex items-center justify-center text-white shadow-sm">
                <GraduationCap className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      {enrolls.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by student name, email, phone, or course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
            />
          </div>
          
          {courses.length > 0 && (
            <div className="relative min-w-[200px]">
              <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
              <select
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
                className="w-full pl-10 pr-8 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white text-sm"
              >
                <option value="all">All Courses</option>
                {courses.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="relative min-w-[150px]">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white text-sm"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">By Student Name</option>
              <option value="course">By Course</option>
            </select>
          </div>
        </div>
      )}

      {/* Content Area */}
      {currentEnrolls.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserCheck className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">
            {searchTerm || filterCourse !== "all" ? "No matching enrollments" : "No enrollments yet"}
          </h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            {searchTerm || filterCourse !== "all"
              ? "Try adjusting your search criteria or resetting filters"
              : "Student registrations will be listed here automatically"}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-4 w-12">#</th>
                    <th className="px-6 py-4">Student</th>
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">Course</th>
                    <th className="px-6 py-4">Enrolled Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {currentEnrolls.map((enroll, index) => (
                    <tr 
                      key={enroll._id} 
                      className={`hover:bg-blue-50/40 transition-colors cursor-pointer ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}
                      onClick={() => setSelectedEnroll(enroll)}
                    >
                      <td className="px-6 py-4 text-sm font-medium text-gray-400">
                        {indexOfFirstItem + index + 1}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getAvatarColor(enroll.fullName)} flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow-sm`}>
                            {getInitials(enroll.fullName)}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 text-sm">{enroll.fullName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <a 
                            href={`mailto:${enroll.email}`}
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center text-sm text-gray-600 hover:text-blue-600 transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                            <span className="truncate max-w-[200px]">{enroll.email}</span>
                          </a>
                          {enroll.phoneNumber && (
                            <a 
                              href={`tel:${enroll.phoneNumber}`}
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center text-sm text-gray-600 hover:text-blue-600 transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                              <span>{enroll.phoneNumber}</span>
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getCourseColor(enroll.course)}`}>
                          <BookOpen className="w-3.5 h-3.5 mr-1.5" />
                          {enroll.course}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1.5 text-gray-400" />
                          {formatDate(enroll.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEnroll(enroll);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEnrollToDelete(enroll);
                            }}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete enrollment"
                            aria-label={`Delete enrollment for ${enroll.fullName || "student"}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {currentEnrolls.map((enroll, index) => (
              <div
                key={enroll._id}
                className="bg-white rounded-2xl shadow-sm p-5 border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedEnroll(enroll)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${getAvatarColor(enroll.fullName)} flex items-center justify-center text-white font-bold text-sm shadow-sm`}>
                      {getInitials(enroll.fullName)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{enroll.fullName}</p>
                      <p className="text-xs text-gray-400">#{indexOfFirstItem + index + 1}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedEnroll(enroll);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="View details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEnrollToDelete(enroll);
                      }}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2.5 pt-2 border-t border-gray-100">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getCourseColor(enroll.course)}`}>
                    <BookOpen className="w-3.5 h-3.5 mr-1.5" />
                    {enroll.course}
                  </span>
                  <div className="space-y-1.5 text-sm text-gray-600">
                    <a href={`mailto:${enroll.email}`} onClick={(e) => e.stopPropagation()} className="flex items-center hover:text-blue-600">
                      <Mail className="w-4 h-4 mr-2 text-gray-400" />
                      {enroll.email}
                    </a>
                    {enroll.phoneNumber && (
                      <a href={`tel:${enroll.phoneNumber}`} onClick={(e) => e.stopPropagation()} className="flex items-center hover:text-blue-600">
                        <Phone className="w-4 h-4 mr-2 text-gray-400" />
                        {enroll.phoneNumber}
                      </a>
                    )}
                    <p className="flex items-center text-gray-500">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      {formatDate(enroll.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between mt-6 bg-white rounded-2xl shadow-sm p-4 border border-gray-200 gap-4">
            <div className="text-sm text-gray-500">
              Showing <span className="font-semibold text-gray-900">{indexOfFirstItem + 1}</span> to{" "}
              <span className="font-semibold text-gray-900">{Math.min(indexOfLastItem, filteredEnrolls.length)}</span> of{" "}
              <span className="font-semibold text-gray-900">{filteredEnrolls.length}</span> registrations
            </div>
            
            {totalPages > 1 && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-xl border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(page => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 2)
                  .map((page, index, array) => {
                    const showEllipsis = index > 0 && page - array[index - 1] > 1;
                    return (
                      <React.Fragment key={page}>
                        {showEllipsis && <span className="px-2 text-gray-400">...</span>}
                        <button
                          onClick={() => setCurrentPage(page)}
                          className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${
                            currentPage === page
                              ? 'bg-blue-600 text-white shadow-sm'
                              : 'border border-gray-200 hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    );
                  })}
                
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-xl border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Detail Modal */}
      {selectedEnroll && (
        <div
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedEnroll(null)}
        >
          <div
            className="relative max-w-lg w-full bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-blue-900 to-blue-700 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow">
                    <span className="text-xl font-bold text-blue-900">
                      {getInitials(selectedEnroll.fullName)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{selectedEnroll.fullName}</h3>
                    <p className="text-blue-200 text-sm">Course Enrollment Details</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedEnroll(null)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-100">
                <label className="text-xs font-semibold text-blue-900/70 block mb-1 uppercase tracking-wider">Enrolled Course</label>
                <p className="text-lg font-bold text-blue-900 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
                  {selectedEnroll.course}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center p-3.5 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3 text-blue-600 flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-medium text-gray-500 block">Email Address</label>
                    <a href={`mailto:${selectedEnroll.email}`} className="text-sm font-semibold text-gray-800 hover:text-blue-600 truncate block">
                      {selectedEnroll.email}
                    </a>
                  </div>
                </div>

                {selectedEnroll.phoneNumber && (
                  <div className="flex items-center p-3.5 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3 text-green-600 flex-shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 block">Phone Number</label>
                      <a href={`tel:${selectedEnroll.phoneNumber}`} className="text-sm font-semibold text-gray-800 hover:text-blue-600">
                        {selectedEnroll.phoneNumber}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-center p-3.5 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3 text-blue-600 flex-shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 block">Enrollment Date</label>
                    <p className="text-sm font-semibold text-gray-800">{formatDate(selectedEnroll.createdAt)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50/70 flex justify-between items-center">
              <div className="flex gap-2">
                <a
                  href={`mailto:${selectedEnroll.email}`}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <Mail className="w-4 h-4" />
                  Email
                </a>
                {selectedEnroll.phoneNumber && (
                  <a
                    href={`tel:${selectedEnroll.phoneNumber}`}
                    className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors text-sm font-semibold flex items-center gap-1.5 shadow-sm"
                  >
                    <Phone className="w-4 h-4" />
                    Call
                  </a>
                )}
              </div>
              <button
                onClick={() => setSelectedEnroll(null)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {enrollToDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!deletingEnrollId) setEnrollToDelete(null);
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
              Delete Enrollment Record?
            </h3>
            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              This will permanently delete the registration for{" "}
              <span className="font-semibold text-gray-700">
                {enrollToDelete.fullName || "this student"}
              </span>
              . This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => setEnrollToDelete(null)}
                disabled={Boolean(deletingEnrollId)}
                className="rounded-xl border border-gray-300 px-5 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteEnroll}
                disabled={Boolean(deletingEnrollId)}
                className="flex min-w-32 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 text-sm shadow-sm"
              >
                {deletingEnrollId ? (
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

export default EnrollManager;
