// src/components/InstructorManager.jsx
import React, { useState, useEffect } from "react";
import { 
  Plus, Edit2, Trash2, Save, X, Upload, Loader, Search,
  Phone, User, BookOpen, ChevronLeft, ChevronRight, 
  Eye, RefreshCw, Users, Award, Briefcase
} from "lucide-react";
import { instructorService } from "../services/instructor.service";

const InstructorManager = ({ confirmDelete }) => {
  const [instructors, setInstructors] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSection, setFilterSection] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedInstructor, setSelectedInstructor] = useState(null);
  const itemsPerPage = 8;
  
  const [formData, setFormData] = useState({
    name: "",
    section: "",
    bio: "",
    contact: "",
    photo: null,
    photoPreview: "",
  });

  useEffect(() => {
    fetchInstructors();
  }, []);

  const fetchInstructors = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await instructorService.getAllInstructors();
      const responseData = response?.data;

      if (responseData) {
        setInstructors(Array.isArray(responseData) ? responseData : []);
      } else {
        setInstructors([]);
      }
    } catch (err) {
      console.error("Error fetching instructors:", err);
      setError(err.response?.data?.message || "Failed to fetch instructors");
      setInstructors([]);
    } finally {
      setLoading(false);
    }
  };

  const sections = [...new Set(instructors.map(i => i.section).filter(Boolean))].sort();

  const filteredInstructors = instructors.filter((instructor) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      instructor.name?.toLowerCase().includes(searchLower) ||
      instructor.section?.toLowerCase().includes(searchLower) ||
      instructor.bio?.toLowerCase().includes(searchLower) ||
      instructor.contact?.toLowerCase().includes(searchLower);

    const matchesSection = filterSection === "all" || instructor.section === filterSection;

    return matchesSearch && matchesSection;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentInstructors = filteredInstructors.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredInstructors.length / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterSection]);

  const handleEdit = (instructor) => {
    setEditingId(instructor._id);
    setIsCreating(false);
    setFormData({
      name: instructor.name || "",
      section: instructor.section || "",
      bio: instructor.bio || "",
      contact: instructor.contact || "",
      photo: null,
      photoPreview: instructor.photo || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreate = () => {
    setEditingId(null);
    setIsCreating(true);
    setFormData({
      name: "",
      section: "",
      bio: "",
      contact: "",
      photo: null,
      photoPreview: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Photo size should be less than 5MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file");
        return;
      }
      setFormData({
        ...formData,
        photo: file,
        photoPreview: URL.createObjectURL(file),
      });
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.section || !formData.bio || !formData.contact) {
      setError("Please fill in all required fields");
      return;
    }

    if (!editingId && !formData.photo) {
      setError("Please select a photo");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("section", formData.section);
      formDataToSend.append("bio", formData.bio);
      formDataToSend.append("contact", formData.contact);

      if (formData.photo) {
        formDataToSend.append("photo", formData.photo);
      }

      if (editingId) {
        await instructorService.updateInstructor(editingId, formDataToSend);
        setSuccess("Instructor updated successfully!");
      } else if (isCreating) {
        await instructorService.createInstructor(formDataToSend);
        setSuccess("Instructor added successfully!");
      }

      setEditingId(null);
      setIsCreating(false);
      setFormData({
        name: "",
        section: "",
        bio: "",
        contact: "",
        photo: null,
        photoPreview: "",
      });
      await fetchInstructors();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error saving instructor:", err);
      setError(err.response?.data?.message || "Failed to save instructor");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDelete("Are you sure you want to delete this instructor?"))) {
      return;
    }

    try {
      setError(null);
      await instructorService.deleteInstructor(id);
      setSuccess("Instructor deleted successfully!");
      await fetchInstructors();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error deleting instructor:", err);
      setError(err.response?.data?.message || "Failed to delete instructor");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsCreating(false);
    setFormData({
      name: "",
      section: "",
      bio: "",
      contact: "",
      photo: null,
      photoPreview: "",
    });
  };

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE4IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Tm8gUGhvdG88L3RleHQ+PC9zdmc+";
  };

  const statsData = {
    total: instructors.length,
    sections: sections.length,
  };

  if (loading && instructors.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-gray-200 px-6 py-4">
          <Loader className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="text-gray-600 font-medium">Loading instructors...</span>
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
            <h2 className="text-2xl font-bold">Faculty & Instructors</h2>
            <p className="text-blue-200 mt-1 text-sm">Manage teaching staff, departments, and biographies</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleCreate}
              className="bg-white text-blue-900 hover:bg-blue-50 font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-sm text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Instructor</span>
            </button>
            <button
              onClick={fetchInstructors}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white p-2.5 rounded-xl transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Instructors</p>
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
              <p className="text-sm font-medium text-gray-500">Departments / Sections</p>
              <p className="text-3xl font-bold text-blue-900 mt-1">{statsData.sections}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-blue-500 rounded-xl flex items-center justify-center text-white shadow-sm">
              <Briefcase className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by instructor name, department, bio..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
          />
        </div>
        {sections.length > 0 && (
          <div className="min-w-[200px]">
            <select
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white text-sm"
            >
              <option value="all">All Departments</option>
              {sections.map((section) => (
                <option key={section} value={section}>{section}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Create / Edit Form */}
      {(editingId !== null || isCreating) && (
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-gray-200">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              {editingId ? (
                <>
                  <Edit2 className="w-5 h-5 text-blue-600" />
                  <span>Edit Faculty Profile</span>
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 text-blue-600" />
                  <span>Add New Faculty Member</span>
                </>
              )}
            </h3>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name *</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="e.g. Dr. Sarah Jenkins"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Section / Department *</label>
              <div className="relative">
                <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="e.g. Business Administration"
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm"
                  list="sections-list"
                  required
                />
                <datalist id="sections-list">
                  {sections.map((sec) => (
                    <option key={sec} value={sec} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contact Email / Phone *</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="e.g. sarah@oxford.edu or +1 234 567 890"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm"
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Biography & Credentials *</label>
              <textarea
                placeholder="Write instructor bio, qualifications, and achievements..."
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows="4"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm resize-none"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Instructor Photo {!editingId && "*"}</label>
              <div className="flex items-center gap-4">
                <label className="cursor-pointer bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors border border-blue-200">
                  <Upload className="w-4 h-4" />
                  <span>Upload Photo</span>
                  <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                </label>
                {formData.photoPreview && (
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-gray-200">
                    <img src={formData.photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleCancel}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              {submitting ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{submitting ? "Saving..." : "Save Instructor"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Grid of Instructors */}
      {currentInstructors.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Award className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">No instructors found</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            {searchTerm || filterSection !== "all"
              ? "Try adjusting your search criteria"
              : "Click 'Add Instructor' to add faculty members."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {currentInstructors.map((instructor) => (
            <div
              key={instructor._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col group"
            >
              <div className="relative h-56 bg-gray-100 overflow-hidden">
                <img
                  src={instructor.photo}
                  alt={instructor.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={handleImageError}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 via-transparent to-transparent opacity-80" />
                
                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setSelectedInstructor(instructor)}
                    className="p-2 bg-white/95 backdrop-blur-sm rounded-lg text-blue-600 hover:bg-white shadow transition-all"
                    title="View Profile"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(instructor)}
                    className="p-2 bg-white/95 backdrop-blur-sm rounded-lg text-blue-600 hover:bg-white shadow transition-all"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(instructor._id)}
                    className="p-2 bg-white/95 backdrop-blur-sm rounded-lg text-red-500 hover:bg-white shadow transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h4 className="font-bold text-base truncate">{instructor.name}</h4>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-600/90 backdrop-blur-sm text-white">
                    {instructor.section}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <p className="text-gray-500 text-xs line-clamp-3 leading-relaxed mb-3">
                  {instructor.bio}
                </p>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span className="flex items-center gap-1.5 truncate max-w-[180px]">
                    <Phone className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                    <span className="truncate">{instructor.contact}</span>
                  </span>
                  <button
                    onClick={() => setSelectedInstructor(instructor)}
                    className="text-blue-600 font-semibold hover:underline text-xs"
                  >
                    Details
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
            <span className="font-semibold text-gray-900">{Math.min(indexOfLastItem, filteredInstructors.length)}</span> of{" "}
            <span className="font-semibold text-gray-900">{filteredInstructors.length}</span> faculty members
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

      {/* Detail Modal */}
      {selectedInstructor && (
        <div
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedInstructor(null)}
        >
          <div
            className="relative max-w-lg w-full bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 bg-gray-100">
              <img
                src={selectedInstructor.photo}
                alt={selectedInstructor.name}
                className="w-full h-full object-cover"
                onError={handleImageError}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent" />
              <button
                onClick={() => setSelectedInstructor(null)}
                className="absolute top-4 right-4 bg-white/80 hover:bg-white backdrop-blur-sm text-gray-800 rounded-full p-2 transition-colors shadow"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-600 mb-1.5">
                  {selectedInstructor.section}
                </span>
                <h3 className="text-2xl font-bold">{selectedInstructor.name}</h3>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Biography & Background
                </label>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {selectedInstructor.bio}
                </p>
              </div>

              <div className="flex items-center p-3.5 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3 text-blue-600 flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 block">Contact Info</label>
                  <p className="text-sm font-semibold text-gray-900">{selectedInstructor.contact}</p>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50/70 flex justify-end gap-2">
              <button
                onClick={() => {
                  const inst = selectedInstructor;
                  setSelectedInstructor(null);
                  handleEdit(inst);
                }}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5"
              >
                <Edit2 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
              <button
                onClick={() => setSelectedInstructor(null)}
                className="px-5 py-2.5 bg-gray-200 text-gray-700 hover:bg-gray-300 rounded-xl text-sm font-medium transition-colors"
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

export default InstructorManager;
