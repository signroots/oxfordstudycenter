// src/components/GalleryManager.jsx
import { useState, useEffect } from "react";
import FormModal from "./FormModal";
import { Plus, Edit2, Trash2, Save, X, Upload, Loader, Image, ZoomIn, Search } from "lucide-react";
import { galleryService } from "../services/gallery.service";

const GalleryManager = ({ confirmDelete }) => {
  const [gallery, setGallery] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // grid or list
  const [formData, setFormData] = useState({
    caption: "",
    image: null,
    imagePreview: "",
  });

  useEffect(() => {
    fetchGallery();
  }, []);

  async function fetchGallery() {
    try {
      setLoading(true);
      setError(null);
      const response = await galleryService.getGallery();
      console.log("Gallery API Response:", response);
      const responseData = response?.data;
      if (responseData) {
        if (Array.isArray(responseData)) {
          setGallery(responseData);
        } else {
          setGallery([]);
        }
      } else {
        setGallery([]);
      }
    } catch (err) {
      console.error("Error fetching gallery:", err);
      setError(err.response?.data?.message || "Failed to fetch gallery");
      setGallery([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setError(null);
    setEditingId(item._id);
    setIsCreating(false);
    setFormData({
      caption: item.caption || "",
      image: null,
      imagePreview: item.image || "",
    });
  };

  const handleCreate = () => {
    setError(null);
    setEditingId(null);
    setIsCreating(true);
    setFormData({ caption: "", image: null, imagePreview: "" });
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
      setFormData({ ...formData, image: file, imagePreview: URL.createObjectURL(file) });
    }
  };

  const handleSave = async () => {
    if (!formData.caption) {
      setError("Please enter a caption");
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
      formDataToSend.append("caption", formData.caption);
      if (formData.image) {
        formDataToSend.append("image", formData.image);
      }
      if (editingId) {
        await galleryService.updateGallery(editingId, formDataToSend);
        setSuccess("Gallery item updated successfully!");
      } else if (isCreating) {
        await galleryService.createGallery(formDataToSend);
        setSuccess("Gallery item added successfully!");
      }
      setEditingId(null);
      setIsCreating(false);
      setFormData({ caption: "", image: null, imagePreview: "" });
      await fetchGallery();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error saving gallery item:", err);
      setError(err.response?.data?.message || "Failed to save gallery item");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDelete("Are you sure you want to delete this gallery item?"))) return;
    try {
      setError(null);
      await galleryService.deleteGallery(id);
      setSuccess("Gallery item deleted successfully!");
      await fetchGallery();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error deleting gallery item:", err);
      setError(err.response?.data?.message || "Failed to delete gallery item");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsCreating(false);
    setFormData({ caption: "", image: null, imagePreview: "" });
  };

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src =
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+";
  };

  const filteredGallery = gallery.filter((item) =>
    item.caption?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="ml-3 text-gray-500 font-medium">Loading gallery...</span>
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
          <h1 className="text-2xl font-bold">Gallery Manager</h1>
          <p className="text-blue-200 mt-1 text-sm">Manage your image gallery</p>
        </div>
        <button
          onClick={handleCreate}
          className="bg-white text-blue-900 hover:bg-blue-50 font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Image
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by caption..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none text-sm"
          />
        </div>
        {/* View toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1 flex-shrink-0">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-lg transition-colors ${viewMode === "grid" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            title="Grid view"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-lg transition-colors ${viewMode === "list" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            title="List view"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      {/* Form */}
      {(editingId !== null || isCreating) && (
        <FormModal title={editingId ? "Edit gallery item" : "New gallery item"} onClose={handleCancel} submitting={submitting}>
          <h3 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
            {editingId ? (
              <><Edit2 className="w-4 h-4 text-blue-600" /> Edit Gallery Item</>
            ) : (
              <><Plus className="w-4 h-4 text-blue-600" /> New Gallery Item</>
            )}
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Caption *</label>
              <input
                type="text"
                placeholder="Enter image caption"
                value={formData.caption}
                onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                className="border border-gray-300 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image {!editingId && "*"}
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
              disabled={submitting || !formData.caption || (!editingId && !formData.image)}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              {submitting ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {submitting ? "Saving..." : "Save"}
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
        </FormModal>
      )}

      {/* Gallery Content */}
      {!loading && filteredGallery.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-200">
          <Image className="w-14 h-14 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-1">
            {searchTerm ? "No images match your search" : "No images yet"}
          </h3>
          <p className="text-gray-500 text-sm mb-5">
            {searchTerm ? "Try a different search term" : "Add your first image to get started!"}
          </p>
          {!searchTerm && (
            <button
              onClick={handleCreate}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Image
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        /* Masonry-style responsive grid */
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredGallery.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden group"
            >
              {/* Image with hover overlay */}
              <div className="relative overflow-hidden bg-gray-100">
                <img
                  src={item.image}
                  alt={item.caption}
                  className="w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={handleImageError}
                />
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-blue-900/0 group-hover:bg-blue-900/40 transition-all duration-300 flex items-center justify-center">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={() => setSelectedImage(item)}
                      className="p-2 bg-white rounded-lg shadow text-blue-600 hover:bg-blue-50 transition-colors"
                      title="View"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 bg-white rounded-lg shadow text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="p-2 bg-white rounded-lg shadow text-red-500 hover:bg-red-50 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              {/* Caption */}
              <div className="p-3">
                <p className="text-sm font-semibold text-gray-800 truncate">{item.caption}</p>
                {item.createdAt && (
                  <p className="text-xs text-gray-500 mt-0.5">{new Date(item.createdAt).toLocaleDateString()}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="space-y-3">
          {filteredGallery.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              <div className="flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-gray-100">
                <img
                  src={item.image}
                  alt={item.caption}
                  className="w-full h-full object-cover"
                  onError={handleImageError}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 truncate">{item.caption}</p>
                {item.createdAt && (
                  <p className="text-sm text-gray-500 mt-0.5">Added: {new Date(item.createdAt).toLocaleDateString()}</p>
                )}
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button
                  onClick={() => setSelectedImage(item)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="View"
                >
                  <ZoomIn className="w-4 h-4" />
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

      {/* Stats footer */}
      {gallery.length > 0 && (
        <div className="mt-6 p-4 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>Total Images: <strong className="text-gray-800">{gallery.length}</strong></span>
            {searchTerm && (
              <span>Showing: <strong className="text-gray-800">{filteredGallery.length}</strong> results</span>
            )}
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={selectedImage.image}
                alt={selectedImage.caption}
                className="w-full h-auto max-h-[80vh] object-contain"
                onError={handleImageError}
              />
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 border-t border-gray-100">
              <p className="text-base font-semibold text-gray-800">{selectedImage.caption}</p>
              {selectedImage.createdAt && (
                <p className="text-sm text-gray-500 mt-1">Added: {new Date(selectedImage.createdAt).toLocaleString()}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryManager;
