// src/components/NewsManager.jsx
import { useState, useEffect, useCallback } from "react";
import FormModal from "./FormModal";
import { 
  Plus, Edit2, Trash2, Save, X, Upload, Loader, Search, 
  Calendar, Globe, Newspaper, BookOpen, ChevronLeft, ChevronRight, 
  Eye, FileText, RefreshCw, LayoutGrid, List
} from "lucide-react";
import { newsService } from "../services/news.service";

const NewsManager = ({ confirmDelete }) => {
  const [news, setNews] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItem, setSelectedItem] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const itemsPerPage = 6;
  
  const [formData, setFormData] = useState({
    title: "",
    category: "news",
    date: "",
    content: "",
    source: "",
    image: null,
    imagePreview: "",
  });

  const fetchNews = useCallback(() => {
    const request = filterCategory === "all"
      ? newsService.getAllNews()
      : newsService.getNewsByCategory(filterCategory);
    return request.then((response) => {
      const responseData = response?.data;
      if (responseData) {
        setNews(Array.isArray(responseData) ? responseData : []);
      } else {
        setNews([]);
      }
    }).catch((err) => {
      console.error("Error fetching news:", err);
      setError(err.response?.data?.message || "Failed to fetch news");
      setNews([]);
    }).finally(() => {
      setLoading(false);
    });
  }, [filterCategory]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const filteredNews = news.filter((item) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      item.title?.toLowerCase().includes(searchLower) ||
      item.content?.toLowerCase().includes(searchLower) ||
      item.source?.toLowerCase().includes(searchLower) ||
      item.category?.toLowerCase().includes(searchLower)
    );
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredNews.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredNews.length / itemsPerPage);

  const handleEdit = (item) => {
    setError(null);
    setEditingId(item._id);
    setIsCreating(false);
    setFormData({
      title: item.title || "",
      category: item.category || "news",
      date: item.date ? new Date(item.date).toISOString().split('T')[0] : "",
      content: item.content || "",
      source: item.source || "",
      image: null,
      imagePreview: item.image || "",
    });
  };

  const handleCreate = () => {
    setError(null);
    setEditingId(null);
    setIsCreating(true);
    setFormData({
      title: "",
      category: "news",
      date: new Date().toISOString().split('T')[0],
      content: "",
      source: "",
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
    if (!formData.title || !formData.category || !formData.date || 
        !formData.content || !formData.source) {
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
      formDataToSend.append("category", formData.category);
      formDataToSend.append("date", formData.date);
      formDataToSend.append("content", formData.content);
      formDataToSend.append("source", formData.source);

      if (formData.image) {
        formDataToSend.append("image", formData.image);
      }

      if (editingId) {
        await newsService.updateNews(editingId, formDataToSend);
        setSuccess("Article updated successfully!");
      } else if (isCreating) {
        await newsService.createNews(formDataToSend);
        setSuccess("Article created successfully!");
      }

      setEditingId(null);
      setIsCreating(false);
      setFormData({
        title: "",
        category: "news",
        date: "",
        content: "",
        source: "",
        image: null,
        imagePreview: "",
      });
      await fetchNews();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error saving article:", err);
      setError(err.response?.data?.message || "Failed to save article");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDelete("Are you sure you want to delete this article?"))) {
      return;
    }

    try {
      setError(null);
      await newsService.deleteNews(id);
      setSuccess("Article deleted successfully!");
      await fetchNews();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error deleting article:", err);
      setError(err.response?.data?.message || "Failed to delete article");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsCreating(false);
    setFormData({
      title: "",
      category: "news",
      date: "",
      content: "",
      source: "",
      image: null,
      imagePreview: "",
    });
  };

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src =
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+";
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateText = (text, maxLength = 120) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const getCategoryColor = (category) => {
    return category === "news" 
      ? "bg-blue-100 text-blue-800 border-blue-200" 
      : "bg-sky-100 text-sky-800 border-sky-200";
  };

  const statsData = {
    total: news.length,
    newsCount: news.filter(n => n.category === 'news').length,
    blogCount: news.filter(n => n.category === 'blog').length,
  };

  if (loading && news.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-gray-200 px-6 py-4">
          <Loader className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="text-gray-600 font-medium">Loading articles...</span>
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
            <h2 className="text-2xl font-bold">News & Articles</h2>
            <p className="text-blue-200 mt-1 text-sm">Publish and manage news updates and blog posts</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleCreate}
              className="bg-white text-blue-900 hover:bg-blue-50 font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-sm text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create Article</span>
            </button>
            <button
              onClick={fetchNews}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white p-2.5 rounded-xl transition-colors"
              title="Refresh articles"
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
          <button onClick={() => setSuccess(null)} className="text-green-500 hover:text-green-700">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Articles</p>
              <p className="text-3xl font-bold text-blue-900 mt-1">{statsData.total}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center text-white shadow-sm">
              <FileText className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">News Updates</p>
              <p className="text-3xl font-bold text-blue-900 mt-1">{statsData.newsCount}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white shadow-sm">
              <Newspaper className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Blog Posts</p>
              <p className="text-3xl font-bold text-blue-900 mt-1">{statsData.blogCount}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-blue-500 rounded-xl flex items-center justify-center text-white shadow-sm">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-1">
          <button
            onClick={() => { if (filterCategory !== "all") { setFilterCategory("all"); setCurrentPage(1); setLoading(true); setError(null); } }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              filterCategory === "all"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            All
          </button>
          <button
            onClick={() => { if (filterCategory !== "news") { setFilterCategory("news"); setCurrentPage(1); setLoading(true); setError(null); } }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
              filterCategory === "news"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <Newspaper className="w-4 h-4" />
            <span>News</span>
          </button>
          <button
            onClick={() => { if (filterCategory !== "blog") { setFilterCategory("blog"); setCurrentPage(1); setLoading(true); setError(null); } }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
              filterCategory === "blog"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Blog</span>
          </button>
        </div>

        <div className="flex items-center gap-3 flex-1 md:max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search articles by title or keyword..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm"
            />
          </div>
          <div className="flex items-center bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-all ${viewMode === "grid" ? "bg-white text-blue-600 shadow-sm" : "text-gray-400 hover:text-gray-700"}`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition-all ${viewMode === "list" ? "bg-white text-blue-600 shadow-sm" : "text-gray-400 hover:text-gray-700"}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Editor Form Modal / Card */}
      {(editingId !== null || isCreating) && (
        <FormModal title={editingId ? "Edit article" : "Create article"} onClose={handleCancel} submitting={submitting}>
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              {editingId ? (
                <>
                  <Edit2 className="w-5 h-5 text-blue-600" />
                  <span>Edit Article</span>
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 text-blue-600" />
                  <span>Create New Article</span>
                </>
              )}
            </h3>
          </div>
          {error && <div role="alert" className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Article Title *</label>
              <input
                type="text"
                placeholder="Enter headline..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm bg-white"
                required
              >
                <option value="news">News</option>
                <option value="blog">Blog</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Publication Date *</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Source / Author *</label>
              <input
                type="text"
                placeholder="e.g. OWEOC Media, Oxford Center"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Article Content *</label>
              <textarea
                placeholder="Write full article body here..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows="6"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-sm resize-none"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Featured Image {!editingId && "*"}</label>
              <div className="flex items-center gap-4">
                <label className="cursor-pointer bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors border border-blue-200">
                  <Upload className="w-4 h-4" />
                  <span>Choose Image</span>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
                {formData.imagePreview && (
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-gray-200">
                    <img src={formData.imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleCancel}
              disabled={submitting}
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
              <span>{submitting ? "Saving..." : "Save Article"}</span>
            </button>
          </div>
        </FormModal>
      )}

      {/* Content Rendering */}
      {currentItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-200">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Newspaper className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">No articles found</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            {searchTerm ? "No articles matched your search query." : "Click 'Create Article' to publish the first story."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* Modern Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentItems.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col group"
            >
              <div className="relative h-48 bg-gray-100 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={handleImageError}
                />
                <div className="absolute top-3 left-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border ${getCategoryColor(item.category)} shadow-sm`}>
                    {item.category}
                  </span>
                </div>
                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setSelectedItem(item)}
                    className="p-2 bg-white/95 backdrop-blur-sm rounded-lg text-blue-600 hover:bg-white shadow transition-all"
                    title="View full story"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(item)}
                    className="p-2 bg-white/95 backdrop-blur-sm rounded-lg text-blue-600 hover:bg-white shadow transition-all"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-2 bg-white/95 backdrop-blur-sm rounded-lg text-red-500 hover:bg-white shadow transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-gray-900 text-base mb-2 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-gray-500 text-sm line-clamp-3 mb-4 leading-relaxed">
                    {truncateText(item.content, 120)}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs font-medium text-gray-400">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {formatDate(item.date)}
                  </span>
                  <span className="flex items-center gap-1 text-gray-500">
                    <Globe className="w-3.5 h-3.5" />
                    {item.source}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Modern List View */
        <div className="space-y-4">
          {currentItems.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl shadow-sm p-4 border border-gray-200 hover:shadow-md transition-all flex flex-col sm:flex-row items-center gap-4"
            >
              <div className="w-full sm:w-32 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  onError={handleImageError}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${getCategoryColor(item.category)}`}>
                    {item.category}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(item.date)}
                  </span>
                </div>
                <h4 className="font-bold text-gray-900 text-base truncate mb-1">{item.title}</h4>
                <p className="text-gray-500 text-sm line-clamp-1">{item.content}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => setSelectedItem(item)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="View"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleEdit(item)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(item._id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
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
            <span className="font-semibold text-gray-900">{Math.min(indexOfLastItem, filteredNews.length)}</span> of{" "}
            <span className="font-semibold text-gray-900">{filteredNews.length}</span> articles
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
      {selectedItem && (
        <div
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 bg-gray-100">
              <img
                src={selectedItem.image}
                alt={selectedItem.title}
                className="w-full h-full object-cover"
                onError={handleImageError}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent" />
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 bg-white/80 hover:bg-white backdrop-blur-sm text-gray-800 rounded-full p-2 transition-colors shadow"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-4 right-4">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white bg-blue-600 capitalize shadow-sm mb-2">
                  {selectedItem.category}
                </span>
                <h3 className="text-xl font-bold text-white line-clamp-2 leading-tight">
                  {selectedItem.title}
                </h3>
              </div>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap gap-4 text-xs font-medium text-gray-500 pb-4 mb-4 border-b border-gray-100">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  {formatDate(selectedItem.date)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-blue-600" />
                  Source: {selectedItem.source}
                </span>
              </div>

              <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-wrap">
                {selectedItem.content}
              </p>
            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50/70 flex justify-between items-center">
              <span className="text-xs text-gray-400">ID: {selectedItem._id}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const item = selectedItem;
                    setSelectedItem(null);
                    handleEdit(item);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-300 transition-colors"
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

export default NewsManager;
