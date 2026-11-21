// src/components/DemoManager.jsx
import React, { useState, useEffect } from "react";
import {
  Search, Mail, Phone, BookOpen, Calendar,
  ChevronLeft, ChevronRight, X, Eye, Loader, RefreshCw,
  Users, GraduationCap, Filter, MessageSquare, ClipboardList
} from "lucide-react";
import { demoService } from "../services/demo.service";

const DemoManager = () => {
  const [demos, setDemos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCourse, setFilterCourse] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDemo, setSelectedDemo] = useState(null);
  const itemsPerPage = 8;

  useEffect(() => {
    fetchDemos();
  }, []);

  const fetchDemos = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await demoService.getDemos();
      console.log("Demo Requests API Response:", response);

      const responseData = response?.data;

      if (responseData) {
        if (Array.isArray(responseData)) {
          setDemos(responseData);
        } else {
          setDemos([]);
        }
      } else {
        setDemos([]);
      }
    } catch (err) {
      console.error("Error fetching demo requests:", err);
      setError(err.response?.data?.message || "Failed to fetch demo requests");
      setDemos([]);
    } finally {
      setLoading(false);
    }
  };

  // Get unique courses for filter
  const courses = [...new Set(demos.map(demo => demo.course).filter(Boolean))].sort();

  // Filter demos based on search and course
  const filteredDemos = demos.filter((demo) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      demo.fullName?.toLowerCase().includes(searchLower) ||
      demo.email?.toLowerCase().includes(searchLower) ||
      demo.phoneNumber?.toLowerCase().includes(searchLower) ||
      demo.course?.toLowerCase().includes(searchLower);

    const matchesCourse = filterCourse === "all" || demo.course === filterCourse;

    return matchesSearch && matchesCourse;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentDemos = filteredDemos.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredDemos.length / itemsPerPage);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterCourse]);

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
      'bg-blue-600', 'bg-blue-500', 'bg-blue-800',
      'bg-blue-700', 'bg-blue-900', 'bg-blue-400',
      'bg-blue-600', 'bg-blue-700'
    ];
    if (!name) return colors[0];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  // Stats
  const statsData = {
    total: demos.length,
    uniqueCourses: courses.length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 bg-white rounded-xl shadow-sm border border-gray-200 px-6 py-4">
          <Loader className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="text-gray-600 font-medium">Loading demo requests...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Page Header Card */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl p-6 mb-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Demo Requests</h2>
            <p className="text-blue-200 mt-1 text-sm">View and manage demo registration requests</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-white/15 backdrop-blur-sm text-white text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              {demos.length} Total
            </span>
            <button
              onClick={fetchDemos}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white p-2 rounded-xl transition-colors"
              title="Refresh data"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
          <span className="text-red-600 text-sm">{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-600 ml-3"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Requests</p>
            <p className="text-2xl font-bold text-gray-800">{statsData.total}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Unique Courses</p>
            <p className="text-2xl font-bold text-gray-800">{statsData.uniqueCourses}</p>
          </div>
        </div>
      </div>

      {/* Search / Filter Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name, email, phone, or course..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          />
        </div>
        {courses.length > 0 && (
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent appearance-none bg-white min-w-[180px]"
            >
              <option value="all">All Courses</option>
              {courses.map((course) => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Data Table */}
      {currentDemos.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
            <ClipboardList className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-gray-800 font-semibold text-lg mb-1">No records yet</h3>
          <p className="text-gray-500 text-sm">
            {searchTerm || filterCourse !== "all"
              ? "No demo requests match your filters. Try adjusting your search."
              : "Demo requests will appear here when users submit them."}
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-10">#</th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="text-center px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentDemos.map((demo, index) => (
                    <tr
                      key={demo._id}
                      className="hover:bg-gray-50 border-b border-gray-100 cursor-pointer transition-colors"
                      onClick={() => setSelectedDemo(demo)}
                    >
                      <td className="px-5 py-4 text-sm text-gray-400">
                        {indexOfFirstItem + index + 1}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 ${getAvatarColor(demo.fullName)}`}>
                            {getInitials(demo.fullName)}
                          </div>
                          <span className="font-medium text-gray-800 text-sm whitespace-nowrap">{demo.fullName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        <a
                          href={`mailto:${demo.email}`}
                          onClick={(e) => e.stopPropagation()}
                          className="hover:text-blue-600 transition-colors flex items-center gap-1"
                        >
                          <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate max-w-[180px]">{demo.email}</span>
                        </a>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {demo.phoneNumber ? (
                          <a
                            href={`tel:${demo.phoneNumber}`}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:text-blue-600 transition-colors flex items-center gap-1 whitespace-nowrap"
                          >
                            <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                            {demo.phoneNumber}
                          </a>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium whitespace-nowrap">
                          <BookOpen className="w-3 h-3" />
                          {demo.course || '—'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500 max-w-[180px]">
                        {demo.message ? (
                          <span className="flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                            <span className="truncate">{demo.message}</span>
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500 whitespace-nowrap">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {formatDate(demo.createdAt)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedDemo(demo); }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center justify-between mt-4">
            <p className="text-sm text-gray-500">
              Showing <span className="font-medium text-gray-700">{indexOfFirstItem + 1}</span> to{" "}
              <span className="font-medium text-gray-700">{Math.min(indexOfLastItem, filteredDemos.length)}</span> of{" "}
              <span className="font-medium text-gray-700">{filteredDemos.length}</span> requests
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(page => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                .map((page, index, array) => {
                  const showEllipsis = index > 0 && page - array[index - 1] > 1;
                  return (
                    <React.Fragment key={page}>
                      {showEllipsis && <span className="px-2 text-gray-400 text-sm">...</span>}
                      <button
                        onClick={() => setCurrentPage(page)}
                        className={`text-sm font-medium transition-colors rounded-lg px-3 py-1 ${
                          currentPage === page
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-500 hover:bg-gray-100'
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
                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Detail Modal */}
      {selectedDemo && (
        <div
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedDemo(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-900 to-blue-700 p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xl font-bold text-blue-900">{getInitials(selectedDemo.fullName)}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{selectedDemo.fullName}</h3>
                    <p className="text-blue-200 text-sm">Demo Request</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDemo(null)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-3">
              {/* Course highlight */}
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-xs font-medium text-gray-500 mb-1">Preferred Course</p>
                <p className="text-lg font-semibold text-blue-700 flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  {selectedDemo.course || '—'}
                </p>
              </div>

              {/* Info rows */}
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-500">Email</p>
                  <a href={`mailto:${selectedDemo.email}`} className="text-blue-600 hover:text-blue-700 font-medium text-sm truncate block">
                    {selectedDemo.email}
                  </a>
                </div>
              </div>

              {selectedDemo.phoneNumber && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500">Phone</p>
                    <a href={`tel:${selectedDemo.phoneNumber}`} className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                      {selectedDemo.phoneNumber}
                    </a>
                  </div>
                </div>
              )}

              {selectedDemo.message && (
                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500">Message</p>
                    <p className="text-gray-800 text-sm mt-0.5">{selectedDemo.message}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500">Submitted</p>
                  <p className="text-gray-800 font-medium text-sm">{formatDate(selectedDemo.createdAt)}</p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
              <div className="flex gap-2">
                <a
                  href={`mailto:${selectedDemo.email}`}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Mail className="w-4 h-4" />
                  Email
                </a>
                {selectedDemo.phoneNumber && (
                  <a
                    href={`tel:${selectedDemo.phoneNumber}`}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Phone className="w-4 h-4" />
                    Call
                  </a>
                )}
              </div>
              <button
                onClick={() => setSelectedDemo(null)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DemoManager;
