// src/components/CoursesManager.jsx
import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Upload,
  Loader,
  Star,
  DollarSign,
  Clock,
  BookOpen,
  Monitor,
  Users,
  Search,
} from "lucide-react";
import { coursesService } from "../services/courses.service";

const DEFAULT_COURSE_IMAGE = "/oweoc-logo.png";

const CoursesManager = ({ confirmDelete }) => {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [manualDuration, setManualDuration] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    courseName: "",
    category: "",
    description: "",
    duration: "",
    mode: [],
    amount: "",
    image: null,
    imagePreview: "",
  });

  useEffect(() => {
    fetchCourses();
    fetchCategories();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await coursesService.getAllCourses();
      console.log("Courses API Response:", response);

      const responseData = response?.data;

      if (responseData) {
        if (Array.isArray(responseData)) {
          setCourses(responseData);
        } else {
          setCourses([]);
        }
      } else {
        setCourses([]);
      }
    } catch (err) {
      console.error("Error fetching courses:", err);
      setError(err.response?.data?.message || "Failed to fetch courses");
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await coursesService.getCategories();
      if (response?.data) {
        setCategories(response.data);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchCoursesByCategory = async (category) => {
    try {
      setLoading(true);
      setError(null);

      const response = await coursesService.getCoursesByCategory(category);
      const responseData = response?.data;

      if (responseData) {
        setCourses(Array.isArray(responseData) ? responseData : []);
      } else {
        setCourses([]);
      }
    } catch (err) {
      console.error("Error fetching courses by category:", err);
      setError(err.response?.data?.message || "Failed to fetch courses");
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    if (category === "all") {
      fetchCourses();
    } else {
      fetchCoursesByCategory(category);
    }
  };

  const handleEdit = (course) => {
    setManualDuration(false);
    setEditingId(course._id);
    setIsCreating(false);
    let modeValue = course.mode;
    if (typeof modeValue === 'string') {
      modeValue = [modeValue];
    } else if (!Array.isArray(modeValue)) {
      modeValue = [];
    }

    setFormData({
      courseName: course.courseName || "",
      category: course.category || "",
      description: course.description || "",
      duration: course.duration || "",
      mode: modeValue,
      amount: course.amount || "",
      image: null,
      imagePreview: course.image || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreate = () => {
    setManualDuration(false);
    setEditingId(null);
    setIsCreating(true);
    setFormData({
      courseName: "",
      category: "",
      description: "",
      duration: "",
      mode: [],
      amount: "",
      image: null,
      imagePreview: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    if (
      !formData.courseName ||
      !formData.category ||
      !formData.description ||
      !formData.duration ||
      !formData.mode ||
      !formData.amount
    ) {
      setError("Please fill in all required fields");
      return;
    }

    if (formData.amount && (isNaN(formData.amount) || formData.amount <= 0)) {
      setError("Please enter a valid amount");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const formDataToSend = new FormData();
      formDataToSend.append("courseName", formData.courseName);
      formDataToSend.append("category", formData.category);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("duration", formData.duration);
      if (Array.isArray(formData.mode)) {
        formData.mode.forEach((item) => {
          formDataToSend.append("mode", item);
        });
      } else {
        formDataToSend.append("mode", formData.mode);
      }

      formDataToSend.append("amount", formData.amount);

      if (formData.image) {
        formDataToSend.append("image", formData.image);
      } else if (!formData.imagePreview) {
        const response = await fetch(DEFAULT_COURSE_IMAGE);
        if (!response.ok) throw new Error("Failed to load the default course image");
        formDataToSend.append("image", await response.blob(), "oweoc-logo.png");
      }

      if (editingId) {
        await coursesService.updateCourse(editingId, formDataToSend);
        setSuccess("Course updated successfully!");
      } else if (isCreating) {
        await coursesService.createCourse(formDataToSend);
        setSuccess("Course created successfully!");
      }

      setEditingId(null);
      setIsCreating(false);
      setFormData({
        courseName: "",
        category: "",
        description: "",
        duration: "",
        mode: [],
        amount: "",
        image: null,
        imagePreview: "",
      });
      await fetchCourses();
      await fetchCategories();

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error saving course:", err);
      setError(err.response?.data?.message || "Failed to save course");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDelete("Are you sure you want to delete this course?"))) {
      return;
    }

    try {
      setError(null);
      await coursesService.deleteCourse(id);
      setSuccess("Course deleted successfully!");
      await fetchCourses();
      await fetchCategories();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error deleting course:", err);
      setError(err.response?.data?.message || "Failed to delete course");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsCreating(false);
    setFormData({
      courseName: "",
      category: "",
      description: "",
      duration: "",
      mode: "online",
      amount: "",
      image: null,
      imagePreview: "",
    });
  };

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = DEFAULT_COURSE_IMAGE;
    e.target.classList.replace("object-cover", "object-contain");
  };

  const getModeColor = (mode) => {
    if (Array.isArray(mode)) {
      if (mode.length === 2) {
        return "bg-sky-100 text-sky-800";
      }
      return mode.includes("online")
        ? "bg-green-100 text-green-700"
        : "bg-orange-100 text-orange-700";
    }

    return mode === "online"
      ? "bg-green-100 text-green-700"
      : "bg-orange-100 text-orange-700";
  };

  const getModeLabel = (mode) => {
    if (Array.isArray(mode)) {
      return mode.map((m) => m.charAt(0).toUpperCase() + m.slice(1)).join(" & ");
    }
    return mode ? mode.charAt(0).toUpperCase() + mode.slice(1) : "";
  };

  const filteredCourses = courses.filter((course) =>
    searchQuery
      ? course.courseName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.category?.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader className="w-10 h-10 text-blue-600 animate-spin" />
          <span className="text-gray-500 font-medium">Loading courses...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Toast Alerts */}
      {success && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-xl shadow-lg">
          <span className="font-medium">{success}</span>
          <button onClick={() => setSuccess(null)} className="text-green-500 hover:text-green-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl shadow-lg">
          <span className="font-medium">{error}</span>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl p-6 mb-6 text-white flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Courses</h2>
          <p className="text-blue-200 mt-1 text-sm">Manage your course offerings</p>
        </div>
        <button
          onClick={handleCreate}
          className="bg-white text-blue-900 hover:bg-blue-50 font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Course</span>
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Total Courses</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{courses.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Categories</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{categories.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Online</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {courses.filter((c) => {
              const m = Array.isArray(c.mode) ? c.mode : [c.mode];
              return m.includes("online") && m.length === 1;
            }).length}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Hybrid</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {courses.filter((c) => Array.isArray(c.mode) && c.mode.length === 2).length}
          </p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        {/* Search bar */}
        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search courses by name or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm"
            />
          </div>
        </div>
        {/* Category pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 overflow-x-auto">
            <button
              onClick={() => handleCategoryFilter("all")}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategory === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-blue-50"
              }`}
            >
              All Courses
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryFilter(category)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === category
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600 border border-gray-200 hover:bg-blue-50"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Form / Edit Panel */}
      {(editingId !== null || isCreating) && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-5 flex items-center gap-2">
            {editingId ? (
              <>
                <Edit2 className="w-5 h-5 text-blue-600" />
                Edit Course
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-blue-600" />
                New Course
              </>
            )}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Course Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Course Name *
              </label>
              <input
                type="text"
                placeholder="e.g., React Fundamentals"
                value={formData.courseName}
                onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                className="border border-gray-300 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                required
              />
            </div>
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none bg-white"
                  required
                >
                  <option value="">Select a category</option>
                  {editingId && formData.category && ![
                    "Fashion designing",
                    "Cosmetology",
                    "IT",
                    "Others",
                  ].includes(formData.category) && (
                    <option value={formData.category}>{formData.category}</option>
                  )}
                  <option value="Fashion designing">Fashion designing</option>
                  <option value="Cosmetology">Cosmetology</option>
                  <option value="IT">IT</option>
                  <option value="Others">Others</option>
                </select>
              </div>
            </div>
            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                placeholder="Enter course description..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="3"
                className="border border-gray-300 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none resize-none"
                required
              />
            </div>
            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration *
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={manualDuration ? "__manual__" : formData.duration}
                  onChange={(e) => {
                    const isManual = e.target.value === "__manual__";
                    setManualDuration(isManual);
                    setFormData({ ...formData, duration: isManual ? "" : e.target.value });
                  }}
                  className="border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  required
                >
                  <option value="">Select duration</option>
                  {formData.duration &&
                    ![...Array.from({ length: 10 }, (_, index) => `${index + 2} months`), "1 year", "1.5 years", "2 years"].includes(formData.duration) && (
                      <option value={formData.duration}>{formData.duration}</option>
                    )}
                  {Array.from({ length: 10 }, (_, index) => `${index + 2} months`).map((duration) => (
                    <option key={duration} value={duration}>{duration}</option>
                  ))}
                  <option value="1 year">1 year</option>
                  <option value="1.5 years">1.5 years</option>
                  <option value="2 years">2 years</option>
                  <option value="__manual__">Enter manually</option>
                </select>
              </div>
              {manualDuration && (
                <input
                  type="text"
                  aria-label="Custom duration"
                  placeholder="Enter duration"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="mt-2 border border-gray-300 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  required
                />
              )}
            </div>
            {/* Mode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mode *
              </label>
              <div className="border border-gray-300 rounded-xl px-4 py-2.5 flex items-center gap-6">
                <Monitor className="text-gray-400 w-4 h-4 flex-shrink-0" />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.mode.includes("online")}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({ ...formData, mode: [...formData.mode, "online"] });
                      } else {
                        setFormData({ ...formData, mode: formData.mode.filter((m) => m !== "online") });
                      }
                    }}
                    className="accent-blue-600"
                  />
                  <span className="text-sm text-gray-700">Online</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.mode.includes("offline")}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({ ...formData, mode: [...formData.mode, "offline"] });
                      } else {
                        setFormData({ ...formData, mode: formData.mode.filter((m) => m !== "offline") });
                      }
                    }}
                    className="accent-blue-600"
                  />
                  <span className="text-sm text-gray-700">Offline</span>
                </label>
              </div>
            </div>
            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="499.99"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  required
                />
              </div>
            </div>
            {/* Image Upload */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Course Image (optional)
              </label>
              <div className="flex items-start gap-4">
                <label className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-center px-4 py-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-600 transition-colors bg-gray-50">
                    <Upload className="w-5 h-5 text-gray-400 mr-2" />
                    <span className="text-gray-500 text-sm">
                      {formData.image ? formData.image.name : "Click to upload an image (max 5MB). The logo is used by default."}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                  <div className="relative flex-shrink-0">
                    <img
                      src={formData.imagePreview || DEFAULT_COURSE_IMAGE}
                      alt="Preview"
                      className={`w-32 h-20 ${formData.imagePreview ? "object-cover" : "object-contain"} rounded-xl border border-gray-200 bg-white`}
                      onError={handleImageError}
                    />
                    {formData.imagePreview && (
                    <button
                      onClick={() => setFormData({ ...formData, image: null, imagePreview: "" })}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    )}
                  </div>
              </div>
            </div>
          </div>
          {/* Form Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleSave}
              disabled={
                submitting ||
                !formData.courseName ||
                !formData.category ||
                !formData.description ||
                !formData.duration ||
                !formData.mode.length ||
                !formData.amount
              }
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {submitting ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{submitting ? "Saving..." : "Save Course"}</span>
            </button>
            <button
              onClick={handleCancel}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl px-5 py-2.5 flex items-center gap-2 transition-colors font-medium"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {/* Courses Grid */}
      {!loading && filteredCourses.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 py-20 flex flex-col items-center justify-center text-center">
          <BookOpen className="w-14 h-14 text-gray-400 mb-4" />
          <h3 className="text-gray-800 font-semibold text-lg mb-1">No courses yet</h3>
          <p className="text-gray-500 text-sm mb-5">
            {selectedCategory !== "all"
              ? `No courses found in "${selectedCategory}" category`
              : "Create your first course to get started!"}
          </p>
          <button
            onClick={handleCreate}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 flex items-center gap-2 font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add First Course
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div
              key={course._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden group"
            >
              {/* Course Image */}
              <div className="relative h-44 bg-gray-100 overflow-hidden">
                <img
                  src={course.image || DEFAULT_COURSE_IMAGE}
                  alt={course.courseName}
                  className={`w-full h-full ${course.image ? "object-cover" : "object-contain"} group-hover:scale-105 transition-transform duration-300`}
                  onError={handleImageError}
                />
                {/* Mode badge on image */}
                <div className="absolute top-2 left-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getModeColor(course.mode)}`}>
                    {getModeLabel(course.mode)}
                  </span>
                </div>
                {/* Action buttons floating top-right */}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(course)}
                    className="p-2 bg-white rounded-lg shadow text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Edit course"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(course._id)}
                    className="p-2 bg-white rounded-lg shadow text-red-500 hover:bg-red-50 transition-colors"
                    title="Delete course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Course Details */}
              <div className="px-5 py-4">
                <h4 className="text-gray-800 font-semibold text-base truncate mb-1">
                  {course.courseName}
                </h4>
                <span className="inline-block px-3 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium mb-2">
                  {course.category}
                </span>
                <p className="text-gray-500 text-sm mb-3 line-clamp-2">
                  {course.description}
                </p>
                <div className="flex items-center gap-4 text-gray-500 text-sm mb-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {course.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Monitor className="w-3.5 h-3.5" />
                    {getModeLabel(course.mode)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <span className="text-xl font-bold text-blue-600">
                    ${parseFloat(course.amount).toFixed(2)}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(course)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(course._id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {course.createdAt && (
                  <p className="text-xs text-gray-400 mt-2">
                    Created: {new Date(course.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CoursesManager;
