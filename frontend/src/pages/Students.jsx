import { useEffect, useState, useMemo, useCallback } from "react";
import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";
import { getStudents, createStudent, updateStudent, deleteStudent } from "../api/studentsApi";
import dayjs from "dayjs";
import toast, { Toaster } from 'react-hot-toast';

// Construct base URL for serving uploaded profile images
const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || "http://localhost:5000";

export default function Students() {
  // State management for student data and UI controls
  const [students, setStudents] = useState([]); // List of all students
  const [loading, setLoading] = useState(true); // Loading indicator
  const [showModal, setShowModal] = useState(false); // Create/edit modal visibility
  const [showDetailsModal, setShowDetailsModal] = useState(false); // View details modal visibility
  const [selectedStudent, setSelectedStudent] = useState(null); // Student selected for viewing details
  const [editingStudent, setEditingStudent] = useState(null); // Student being edited (null = creating new)
  const [searchTerm, setSearchTerm] = useState(""); // Search filter text
  const [currentPage, setCurrentPage] = useState(1); // Current pagination page
  const [totalPages, setTotalPages] = useState(1); // Total number of pages
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark"); // Dark mode state
  // Form data for create/edit operations
  const [formData, setFormData] = useState({
    name: "", email: "", age: "", gender: "", phone_number: "",
    address: "", parent_name: "", parent_phone: "", profile_image: null
  });
  const [imagePreview, setImagePreview] = useState(null); // Preview URL for uploaded image

  // Sync theme changes from localStorage (enables cross-tab theme synchronization)
  useEffect(() => {
    const syncTheme = () => setDarkMode(localStorage.getItem("theme") === "dark");
    window.addEventListener("storage", syncTheme); // Listen for storage changes
    return () => window.removeEventListener("storage", syncTheme); // Cleanup on unmount
  }, []);

  // Fetch students from API with pagination support
  const fetchStudents = async (page = 1) => {
    setLoading(true); // Show loading indicator
    const res = await getStudents(page); // API call
    setStudents(res.data || []); // Update students list
    setTotalPages(res.totalPages || 1); // Update total pages
    setCurrentPage(page); // Update current page
    setLoading(false); // Hide loading indicator
  };

  // Load students when component mounts or page changes
  useEffect(() => {
    fetchStudents(currentPage);
  }, [currentPage]); // Re-run when currentPage changes

  // Handle form input changes including file uploads
  const handleInputChange = useCallback((e) => {
    const { name, value, files } = e.target;

    if (name === "profile_image") {
      const file = files[0];
      // Validate file type (must be image)
      if (file && !file.type.startsWith('image/')) return alert('Please select a valid image file');
      // Validate file size (max 5MB)
      if (file && file.size > 5 * 1024 * 1024) return alert('File size must be less than 5MB');
      
      setFormData(prev => ({ ...prev, profile_image: file })); // Update form data with file
      
      // Generate preview URL for the uploaded image
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => setImagePreview(e.target.result); // Set preview when file is read
        reader.readAsDataURL(file); // Read file as data URL
      }
    } else {
      // Handle regular text inputs
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  }, []);

  // Submit form to create or update student
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault(); // Prevent default form submission
    const fd = new FormData(); // Create FormData for file upload support
    // Append all form fields to FormData (skip empty values)
    Object.entries(formData).forEach(([k, v]) => v && fd.append(k, v));

    try {
      // Call update or create API based on whether we're editing
      if (editingStudent) {
        await updateStudent(editingStudent.id, fd);
        toast.success('Student updated successfully!');
      } else {
        await createStudent(fd);
        toast.success('Student created successfully!');
      }

      // Reset form and close modal
      setShowModal(false);
      setEditingStudent(null);
      setFormData({ name: "", email: "", age: "", gender: "", phone_number: "", address: "", parent_name: "", parent_phone: "", profile_image: null });
      setImagePreview(null);
      fetchStudents(currentPage); // Refresh student list
    } catch (error) {
      toast.error(error.error || 'Failed to save student');
    }
  }, [formData, editingStudent, currentPage]);

  // Delete student with confirmation dialog
  const handleDelete = useCallback(async (id) => {
    if (!window.confirm("Delete student?")) return; // Ask for confirmation
    try {
      await deleteStudent(id); // API call to delete
      toast.success('Student deleted successfully!');
      fetchStudents(currentPage); // Refresh student list
    } catch (error) {
      toast.error(error.error || 'Failed to delete student');
    }
  }, [currentPage]);

  // Filter students by name or email (memoized for performance)
  const filteredStudents = useMemo(() =>
    students.filter(s =>
      s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchTerm.toLowerCase())
    ), [students, searchTerm] // Re-compute only when students or searchTerm changes
  );

  // Generate page numbers with ellipsis for large page counts (memoized)
  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 4) return [1, 2, 3, 4, 5, '...', totalPages];
    if (currentPage >= totalPages - 3) return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  }, [currentPage, totalPages]); // Re-compute only when pagination changes

  return (
    <div className={`min-h-screen ${darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"}`}>
      <Toaster position="top-right" />
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Students</h1>
          <p className="opacity-60">Manage student records</p>
        </div>

        {/* Search bar and add button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <input
            placeholder="Search students..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`px-4 py-3 rounded-xl border w-full sm:max-w-sm ${
              darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-300"
            }`}
          />

          <button
            onClick={() => {
              setEditingStudent(null);
              setFormData({ name: "", email: "", age: "", gender: "", phone_number: "", address: "", parent_name: "", parent_phone: "", profile_image: null });
              setImagePreview(null);
              setShowModal(true);
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow hover:scale-[1.02] transition"
          >
            Add Student
          </button>
        </div>

        {/* Student cards or empty state */}
        {loading ? (
          <div className="text-center py-20 opacity-60">Loading...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-xl font-semibold mb-2">No Students Found</h3>
            <p className="opacity-60 mb-4">
              {searchTerm ? "Try adjusting your search terms" : "Start by adding your first student"}
            </p>
            <button
              onClick={() => {
                setEditingStudent(null);
                setFormData({ name: "", email: "", age: "", gender: "", phone_number: "", address: "", parent_name: "", parent_phone: "", profile_image: null });
                setImagePreview(null);
                setShowModal(true);
              }}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Add First Student
            </button>
          </div>
        ) : (
          <>
          {/* Student cards grid - Responsive: 1 col mobile, 2 cols tablet, 3 cols desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {filteredStudents.map((s) => (
              <div
                key={s.id}
                onClick={() => {
                  setSelectedStudent(s);
                  setShowDetailsModal(true);
                }}
                className={`p-5 rounded-2xl border cursor-pointer hover:shadow-lg transition-all ${
                  darkMode ? "bg-gray-800 border-gray-700 hover:bg-gray-700" : "bg-white border-gray-200 hover:bg-gray-50"
                }`}
              >
                {/* Student avatar and basic info */}
                <div className="flex items-center gap-3 mb-4">
                  {s.profile_image ? (
                    <img
                      src={`${BASE_URL}${s.profile_image.startsWith('/') ? s.profile_image : '/' + s.profile_image}`}
                      alt={`${s.name}'s profile`}
                      className="w-12 h-12 rounded-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className={`w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold ${s.profile_image ? 'hidden' : 'flex'}`}>
                    {s.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-sm opacity-60">{s.email}</p>
                  </div>
                </div>

                {/* Student details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">ID:</span>
                    <span>#{s.id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Age:</span>
                    <span>{s.age || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Gender:</span>
                    <span>{s.gender || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Phone:</span>
                    <span>{s.phone_number || 'N/A'}</span>
                  </div>
                </div>

                {/* Join date */}
                <p className="text-sm opacity-60 mb-4">
                  Joined {dayjs(s.created_at).format("MMM DD, YYYY")}
                </p>

                {/* Action buttons (stopPropagation prevents card click) */}
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingStudent(s);
                      setFormData({ 
                        name: s.name, email: s.email, age: s.age || '', gender: s.gender || '',
                        phone_number: s.phone_number || '', address: s.address || '',
                        parent_name: s.parent_name || '', parent_phone: s.parent_phone || '', profile_image: null
                      });
                      setImagePreview(null);
                      setShowModal(true);
                    }}
                    className="flex-1 py-2 rounded-lg bg-blue-500/20"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(s.id);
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
        <Modal
          formData={formData}
          imagePreview={imagePreview}
          onChange={handleInputChange}
          onSubmit={handleSubmit}
          onClose={() => {
            setShowModal(false);
            setEditingStudent(null);
          }}
          editingStudent={editingStudent}
          darkMode={darkMode}
        />
      )}

      {/* Details modal */}
      {showDetailsModal && selectedStudent && (
        <DetailsModal
          student={selectedStudent}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedStudent(null);
          }}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

// Modal to display full student details
const DetailsModal = ({ student, onClose, darkMode }) => {
  const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || "http://localhost:5000";

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className={`p-6 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
        {/* Modal header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Student Details</h2>
          <button onClick={onClose} className="text-2xl hover:opacity-70 transition">×</button>
        </div>

        {/* Student avatar and name */}
        <div className="text-center mb-6">
          {student.profile_image ? (
            <img
              src={`${BASE_URL}${student.profile_image}`}
              alt={`${student.name}'s profile`}
              className="w-24 h-24 rounded-full object-cover mx-auto mb-4"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-2xl mx-auto mb-4">
              {student.name?.[0]?.toUpperCase()}
            </div>
          )}
          <h3 className="text-xl font-semibold">{student.name}</h3>
        </div>

        {/* Student information rows */}
        <div className="space-y-4">
          <DetailRow label="Student ID" value={`#${student.id}`} />
          <DetailRow label="Email" value={student.email} />
          <DetailRow label="Age" value={student.age || 'Not specified'} />
          <DetailRow label="Gender" value={student.gender || 'Not specified'} />
          <DetailRow label="Phone" value={student.phone_number || 'Not specified'} />
          <DetailRow label="Address" value={student.address || 'Not specified'} />
          <DetailRow label="Parent Name" value={student.parent_name || 'Not specified'} />
          <DetailRow label="Parent Phone" value={student.parent_phone || 'Not specified'} />
          <DetailRow label="Joined" value={dayjs(student.created_at).format("MMMM DD, YYYY")} />
        </div>

        <button onClick={onClose} className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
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

// Modal for creating/editing student
const Modal = ({ formData, imagePreview, onChange, onSubmit, onClose, editingStudent, darkMode }) => (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
    <form onSubmit={onSubmit} className={`p-6 rounded-2xl w-full max-w-md ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
      <h2 className="text-xl font-bold mb-4">{editingStudent ? "Edit Student" : "Add Student"}</h2>

      {/* Name input */}
      <input
        name="name"
        value={formData.name}
        onChange={onChange}
        placeholder="Name"
        required
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Email input */}
      <input
        name="email"
        value={formData.email}
        onChange={onChange}
        placeholder="Email"
        required
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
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
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Gender dropdown */}
      <select
        name="gender"
        value={formData.gender}
        onChange={onChange}
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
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
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Address textarea */}
      <textarea
        name="address"
        value={formData.address}
        onChange={onChange}
        placeholder="Address"
        rows="2"
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Parent name input */}
      <input
        name="parent_name"
        value={formData.parent_name}
        onChange={onChange}
        placeholder="Parent/Guardian Name"
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Parent phone input */}
      <input
        name="parent_phone"
        value={formData.parent_phone}
        onChange={onChange}
        placeholder="Parent/Guardian Phone"
        className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
      />

      {/* Profile image upload */}
      <input type="file" name="profile_image" onChange={onChange} />

      {/* Image preview */}
      {imagePreview && (
        <img src={imagePreview} className="w-20 h-20 rounded-full object-cover mx-auto mt-4" alt="Preview" />
      )}

      {/* Action buttons */}
      <div className="flex gap-3 mt-6">
        <button className="flex-1 bg-blue-600 text-white py-2 rounded-lg">Save</button>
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
