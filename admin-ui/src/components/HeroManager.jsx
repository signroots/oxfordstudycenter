// src/components/HeroManager.jsx
import { useState, useEffect } from "react";
import FormModal from "./FormModal";
import { Plus, Edit2, Trash2, Save, X, Upload, Loader, Image } from "lucide-react";
import { heroService } from "../services/hero.service";

const HeroManager = ({ confirmDelete }) => {
  const [heroes, setHeroes] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    subTitle: "",
    image: null,
    imagePreview: "",
  });

  useEffect(() => {
    fetchHeroes();
  }, []);

  async function fetchHeroes() {
    try {
      setLoading(true);
      setError(null);

      const response = await heroService.getHero();
      console.log("API Response:", response);

      const responseData = response?.data;

      if (responseData) {
        if (Array.isArray(responseData)) {
          setHeroes(responseData);
        } else if (typeof responseData === "object" && responseData._id) {
          setHeroes([responseData]);
        } else {
          setHeroes([]);
        }
      } else {
        setHeroes([]);
      }
    } catch (err) {
      console.error("Error fetching heroes:", err);
      setError(err.response?.data?.message || "Failed to fetch heroes");
      setHeroes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (hero) => {
    setError(null);
    setEditingId(hero._id);
    setIsCreating(false);
    setFormData({
      title: hero.title || "",
      subTitle: hero.subTitle || "",
      image: null,
      imagePreview: hero.image || "",
    });
  };

  const handleCreate = () => {
    setError(null);
    setEditingId(null);
    setIsCreating(true);
    setFormData({
      title: "",
      subTitle: "",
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
    try {
      setSubmitting(true);
      setError(null);

      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title);
      formDataToSend.append("subTitle", formData.subTitle);

      if (formData.image) {
        formDataToSend.append("image", formData.image);
      }

      if (editingId) {
        await heroService.updateHero(editingId, formDataToSend);
        setSuccess("Hero updated successfully!");
      } else if (isCreating) {
        await heroService.createHero(formDataToSend);
        setSuccess("Hero created successfully!");
      }

      setEditingId(null);
      setIsCreating(false);
      setFormData({ title: "", subTitle: "", image: null, imagePreview: "" });
      await fetchHeroes();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error saving hero:", err);
      setError(err.response?.data?.message || "Failed to save hero");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDelete("Are you sure you want to delete this hero?"))) {
      return;
    }

    try {
      setError(null);
      await heroService.deleteHero(id);
      setSuccess("Hero deleted successfully!");
      await fetchHeroes();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Error deleting hero:", err);
      setError(err.response?.data?.message || "Failed to delete hero");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setIsCreating(false);
    setFormData({ title: "", subTitle: "", image: null, imagePreview: "" });
  };

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src =
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader className="w-10 h-10 text-blue-600 animate-spin" />
          <span className="text-gray-500 font-medium">Loading heroes...</span>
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
          <h2 className="text-2xl font-bold">Hero Section</h2>
          <p className="text-blue-200 mt-1 text-sm">Manage your hero banners</p>
        </div>
        <button
          onClick={handleCreate}
          className="bg-white text-blue-900 hover:bg-blue-50 font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Hero</span>
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Total Heroes</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{heroes.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">With Images</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {heroes.filter((h) => h.image).length}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm col-span-2 md:col-span-1">
          <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">No Image</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {heroes.filter((h) => !h.image).length}
          </p>
        </div>
      </div>

      {/* Form / Edit Panel */}
      {(editingId !== null || isCreating) && (
        <FormModal title={editingId ? "Edit hero" : "New hero"} onClose={handleCancel} submitting={submitting}>
          <h3 className="text-lg font-semibold text-gray-800 mb-5 flex items-center gap-2">
            {editingId ? (
              <>
                <Edit2 className="w-5 h-5 text-blue-600" />
                Edit Hero
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-blue-600" />
                New Hero
              </>
            )}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                placeholder="Enter hero title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="border border-gray-300 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                required
              />
            </div>
            {/* Subtitle */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subtitle *
              </label>
              <input
                type="text"
                placeholder="Enter hero subtitle"
                value={formData.subTitle}
                onChange={(e) => setFormData({ ...formData, subTitle: e.target.value })}
                className="border border-gray-300 rounded-xl px-4 py-2.5 w-full focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                required
              />
            </div>
            {/* Image Upload */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image
              </label>
              <div className="flex items-start gap-4">
                <label className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-center px-4 py-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-600 transition-colors bg-gray-50">
                    <Upload className="w-5 h-5 text-gray-400 mr-2" />
                    <span className="text-gray-500 text-sm">
                      {formData.image ? formData.image.name : "Click to upload image (max 5MB)"}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                {formData.imagePreview && (
                  <div className="relative flex-shrink-0">
                    <img
                      src={formData.imagePreview}
                      alt="Preview"
                      className="w-32 h-20 object-cover rounded-xl border border-gray-200"
                      onError={handleImageError}
                    />
                    <button
                      onClick={() => setFormData({ ...formData, image: null, imagePreview: "" })}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Form Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleSave}
              disabled={submitting || !formData.title || !formData.subTitle}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {submitting ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{submitting ? "Saving..." : "Save Hero"}</span>
            </button>
            <button
              onClick={handleCancel}
              disabled={submitting}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl px-5 py-2.5 flex items-center gap-2 transition-colors font-medium"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          </div>
        </FormModal>
      )}

      {/* Heroes Grid */}
      {!loading && heroes.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 py-20 flex flex-col items-center justify-center text-center">
          <Image className="w-14 h-14 text-gray-400 mb-4" />
          <h3 className="text-gray-800 font-semibold text-lg mb-1">No heroes yet</h3>
          <p className="text-gray-500 text-sm mb-5">
            Create your first hero banner to get started!
          </p>
          <button
            onClick={handleCreate}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 flex items-center gap-2 font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add First Hero
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {heroes.map((hero) => (
            <div
              key={hero._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden group"
            >
              {/* Hero Image with overlay */}
              <div className="relative h-48 overflow-hidden">
                {hero.image ? (
                  <>
                    <img
                      src={hero.image}
                      alt={hero.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={handleImageError}
                    />
                    {/* Dark overlay for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 via-blue-900/30 to-transparent" />
                  </>
                ) : (
                  /* Placeholder when no image */
                  <div className="w-full h-full bg-blue-50 flex flex-col items-center justify-center">
                    <Image className="w-10 h-10 text-blue-400 mb-2" />
                    <span className="text-blue-400 text-sm font-medium">No Image</span>
                  </div>
                )}

                {/* Title & Subtitle overlay text */}
                {hero.image && (
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h4 className="text-white font-semibold text-base leading-tight truncate">
                      {hero.title}
                    </h4>
                    <p className="text-blue-200 text-xs mt-0.5 truncate">
                      {hero.subTitle}
                    </p>
                  </div>
                )}

                {/* Floating action buttons top-right */}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(hero)}
                    className="p-2 bg-white rounded-lg shadow text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Edit hero"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(hero._id)}
                    className="p-2 bg-white rounded-lg shadow text-red-500 hover:bg-red-50 transition-colors"
                    title="Delete hero"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Card content below image (always visible) */}
              <div className="px-5 py-4">
                <h4 className="text-gray-800 font-semibold text-base truncate mb-0.5">
                  {hero.title}
                </h4>
                <p className="text-gray-500 text-sm truncate">
                  {hero.subTitle}
                </p>
                {hero.createdAt && (
                  <p className="text-xs text-gray-400 mt-2">
                    Created: {new Date(hero.createdAt).toLocaleDateString()}
                  </p>
                )}
                {/* Bottom action row */}
                <div className="flex justify-end gap-1 mt-3 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => handleEdit(hero)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(hero._id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HeroManager;
