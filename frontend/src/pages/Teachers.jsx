import { useEffect, useState, useMemo, useCallback } from "react";
import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from "../api/teachersApi";
import dayjs from "dayjs";
import toast, { Toaster } from 'react-hot-toast';

// Base URL for profile images
const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || "http://localhost:5000";

export default function Teachers() {
  // State for teacher data and pagination
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false); // Create/edit modal
  const [showDetailsModal, setShowDetailsModal] = useState(false); // View details modal
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark");
  const [formData, setFormData] = useState({
    name: "", email: "", phone_number: "", age: "", gender: "",
    address: "", qualification: "", experience_years: "", department: "", profile_image: null
  });
  const [imagePreview, setImagePreview] = useState(null);

  // Sync theme changes from localStorage (cross-tab sync)
  useEffect(() => {
    const syncTheme = () => setDarkMode(localStorage.getItem("theme") === "dark");
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  // Fetch teachers with pagination (API controlled limit)
  const fetchTeachers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await getTeachers(page);
      setTeachers(res.data || []);
      setTotalPages(res.totalPages || 1);
      setCurrentPage(page);
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load teachers on mount and page change
  useEffect(() => {
    fetchTeachers(currentPage);
  }, [currentPage]);

  // Handle form input changes including image upload
  const handleInputChange = useCallback((e) => {
    const { name, value, files } = e.target;

    if (name === "profile_image") {
      const file = files[0];
      if (file && !file.type.startsWith('image/')) return alert('Please select a valid image file');
      if (file && file.size > 5 * 1024 * 1024) return alert('File size must be less than 5MB');
      
      setFormData(prev => ({ ...prev, profile_image: file }));
      
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target.result;
          // Validate data URL is an image
          if (result && typeof result === 'string' && result.startsWith('data:image/')) {
            setImagePreview(result);
          }
        };
        reader.readAsDataURL(file);
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  }, []);

  // Submit form to create or update teacher
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => v && fd.append(k, v));

      if (editingTeacher) {
        await updateTeacher(editingTeacher.id, fd);
        toast.success('Teacher updated successfully!');
      } else {
        await createTeacher(fd);
        toast.success('Teacher created successfully!');
      }

      setShowModal(false);
      setEditingTeacher(null);
      setFormData({ name: "", email: "", phone_number: "", age: "", gender: "", address: "", qualification: "", experience_years: "", department: "", profile_image: null });
      setImagePreview(null);
      fetchTeachers(currentPage);
    } catch (error) {
      toast.error(error.error || "Failed to save teacher");
    }
  }, [formData, editingTeacher, currentPage, fetchTeachers]);

  // Delete teacher with confirmation
  const handleDelete = useCallback(async (id) => {
    if (!window.confirm("Delete teacher?")) return;
    try {
      await deleteTeacher(id);
      toast.success('Teacher deleted successfully!');
      fetchTeachers(currentPage);
    } catch (error) {
      toast.error(error.error || 'Failed to delete teacher');
    }
  }, [currentPage]);

  // Close modal and reset form
  const handleCloseModal = useCallback(() => {
    setShowModal(false);
    setEditingTeacher(null);
    setImagePreview(null);
    setFormData({ name: "", email: "", phone_number: "", age: "", gender: "", address: "", qualification: "", experience_years: "", department: "", profile_image: null });
  }, []);

  // Filter teachers by name, email, or department (memoized)
  const filteredTeachers = useMemo(() =>
    teachers.filter(t =>
      t.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.department?.toLowerCase().includes(searchTerm.toLowerCase())
    ), [teachers, searchTerm]
  );

  // Handle edit button click
  const handleEditClick = useCallback((teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      name: teacher.name, email: teacher.email, phone_number: teacher.phone_number || "",
      age: teacher.age || "", gender: teacher.gender || "", address: teacher.address || "",
      qualification: teacher.qualification || "", experience_years: teacher.experience_years || "",
      department: teacher.department || "", profile_image: null
    });
    setImagePreview(null);
    setShowModal(true);
  }, []);

  // Generate page numbers with ellipsis for large page counts
  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 4) return [1, 2, 3, 4, 5, '...', totalPages];
    if (currentPage >= totalPages - 3) return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  }, [currentPage, totalPages]);

  return (
    <div className={`min-h-screen ${darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"}`}>
      <Toaster position="top-right" />
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Teachers</h1>
          <p className="opacity-60">Manage teacher records</p>
        </div>

        {/* Search bar and add button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <input
            placeholder="Search teachers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`px-4 py-3 rounded-xl border w-full sm:max-w-sm ${
              darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-300"
            }`}
          />

          <button
            onClick={() => {
              setEditingTeacher(null);
              setFormData({ name: "", email: "", phone_number: "", age: "", gender: "", address: "", qualification: "", experience_years: "", department: "", profile_image: null });
              setImagePreview(null);
              setShowModal(true);
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold shadow hover:scale-[1.02] transition"
          >
            Add Teacher
          </button>
        </div>

        {/* Teacher cards or empty state */}
        {loading ? (
          <div className="text-center py-20 opacity-60">Loading...</div>
        ) : (
          <>
          {/* Teacher cards grid - Responsive: 1 col mobile, 2 cols tablet, 3 cols desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {filteredTeachers.map((t) => (
              <div
                key={t.id}
                onClick={() => {
                  setSelectedTeacher(t);
                  setShowDetailsModal(true);
                }}
                className={`p-5 rounded-2xl border cursor-pointer hover:shadow-lg transition-all ${
                  darkMode ? "bg-gray-800 border-gray-700 hover:bg-gray-700" : "bg-white border-gray-200 hover:bg-gray-50"
                }`}
              >
                {/* Teacher avatar and basic info */}
                <div className="flex items-center gap-3 mb-4">
                  {t.profile_image ? (
                    <img
                      src={`${BASE_URL}${t.profile_image}`}
                      className="w-12 h-12 rounded-full object-cover"
                      alt={`${t.name} profile`}
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                      {t.name?.[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-sm opacity-60">{t.email}</p>
                  </div>
                </div>

                {/* Teacher details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">ID:</span>
                    <span>#{t.id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Age:</span>
                    <span>{t.age || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Gender:</span>
                    <span>{t.gender || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Phone:</span>
                    <span>{t.phone_number || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Experience:</span>
                    <span>{t.experience_years ? `${t.experience_years} years` : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Qualification:</span>
                    <span>{t.qualification || 'N/A'}</span>
                  </div>
                </div>

                {/* Join date */}
                <p className="text-sm opacity-60 mb-4">
                  Joined {dayjs(t.created_at).format("MMM DD, YYYY")}
                </p>

                {/* Action buttons (stopPropagation prevents card click) */}
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditClick(t);
                    }}
                    className="flex-1 py-2 rounded-lg bg-green-500/20"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(t.id);
                    }}
                    className="flex-1 py-2 rounded-lg bg-red-500/20 text-red-400"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          </>
        )}

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} darkMode={darkMode} />
      </div>

      {/* Create/edit modal */}
      {showModal && (
        <TeacherModal
          formData={formData}
          imagePreview={imagePreview}
          onChange={handleInputChange}
          onSubmit={handleSubmit}
          onClose={handleCloseModal}
          editingTeacher={editingTeacher}
          darkMode={darkMode}
        />
      )}

      {/* Details modal */}
      {showDetailsModal && selectedTeacher && (
        <TeacherDetailsModal
          teacher={selectedTeacher}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedTeacher(null);
          }}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

// Modal to display full teacher details
const TeacherDetailsModal = ({ teacher, onClose, darkMode }) => {
  const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || "http://localhost:5000";

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className={`p-6 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
        {/* Modal header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Teacher Details</h2>
          <button onClick={onClose} className="text-2xl hover:opacity-70 transition">×</button>
        </div>

        {/* Teacher avatar and name */}
        <div className="text-center mb-6">
          {teacher.profile_image ? (
            <img
              src={`${BASE_URL}${teacher.profile_image}`}
              alt={`${teacher.name}'s profile`}
              className="w-24 h-24 rounded-full object-cover mx-auto mb-4"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-2xl mx-auto mb-4">
              {teacher.name?.[0]?.toUpperCase()}
            </div>
          )}
          <h3 className="text-xl font-semibold">{teacher.name}</h3>
        </div>

        {/* Teacher information rows */}
        <div className="space-y-4">
          <DetailRow label="Teacher ID" value={`#${teacher.id}`} />
          <DetailRow label="Email" value={teacher.email} />
          <DetailRow label="Age" value={teacher.age || 'Not specified'} />
          <DetailRow label="Phone" value={teacher.phone_number || 'Not specified'} />
          <DetailRow label="Gender" value={teacher.gender || 'Not specified'} />
          <DetailRow label="Address" value={teacher.address || 'Not specified'} />
          <DetailRow label="Qualification" value={teacher.qualification || 'Not specified'} />
          <DetailRow label="Experience" value={teacher.experience_years ? `${teacher.experience_years} years` : 'Not specified'} />
          <DetailRow label="Joined" value={dayjs(teacher.created_at).format("MMMM DD, YYYY")} />
        </div>

        <button onClick={onClose} className="w-full mt-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
          Close
        </button>
      </div>
    </div>
  );
};

// Reusable row component for displaying label-value pairs
const DetailRow = ({ label, value }) => (
  <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
    <span className="font-medium opacity-70">{label}:</span>
    <span>{value}</span>
  </div>
);

// Modal for creating/editing teacher
const TeacherModal = ({ formData, imagePreview, onChange, onSubmit, onClose, editingTeacher, darkMode }) => (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
    <form onSubmit={onSubmit} className={`p-6 rounded-2xl w-full max-w-md ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
      <h2 className="text-xl font-bold mb-4">{editingTeacher ? "Edit Teacher" : "Add Teacher"}</h2>

      {/* Name input */}
      <input
        name="name"
        value={formData.name}
        onChange={onChange}
        placeholder="Name"
        required
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Email input */}
      <input
        name="email"
        value={formData.email}
        onChange={onChange}
        placeholder="Email"
        required
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Age input */}
      <input
        name="age"
        type="number"
        min="0"
        max="120"
        value={formData.age}
        onChange={onChange}
        placeholder="Age"
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Gender dropdown */}
      <select
        name="gender"
        value={formData.gender}
        onChange={onChange}
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
      >
        <option value="">Select Gender</option>
        <option value="Male">Male</option>
        <option value="Female">Female</option>
        <option value="Other">Other</option>
      </select>

      {/* Phone input */}
      <input
        name="phone_number"
        value={formData.phone_number}
        onChange={onChange}
        placeholder="Phone Number"
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Address textarea */}
      <textarea
        name="address"
        value={formData.address}
        onChange={onChange}
        placeholder="Address"
        rows="2"
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Qualification input */}
      <input
        name="qualification"
        value={formData.qualification}
        onChange={onChange}
        placeholder="Qualification (e.g., M.Sc, Ph.D)"
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Experience input */}
      <input
        name="experience_years"
        type="number"
        min="0"
        max="50"
        value={formData.experience_years}
        onChange={onChange}
        placeholder="Years of Experience"
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Department input */}
      <input
        name="department"
        value={formData.department}
        onChange={onChange}
        placeholder="Department"
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Profile image upload */}
      <input type="file" name="profile_image" onChange={onChange} />

      {/* Image preview */}
      {imagePreview && (
        <img src={imagePreview} className="w-20 h-20 rounded-full object-cover mx-auto mt-4" alt="Preview" />
      )}

      {/* Action buttons */}
      <div className="flex gap-3 mt-6">
        <button className="flex-1 bg-green-600 text-white py-2 rounded-lg">Save</button>
        <button
          type="button"
          onClick={onClose}
          className={`flex-1 py-2 rounded-lg transition ${darkMode ? "bg-gray-700 text-white hover:bg-gray-600" : "bg-gray-300 text-gray-900 hover:bg-gray-400"}`}
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
);
