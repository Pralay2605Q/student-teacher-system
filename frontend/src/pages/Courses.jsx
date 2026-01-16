import { useEffect, useState, useMemo, useCallback } from "react";
import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";
import { getCourses, createCourse, updateCourse, deleteCourse } from "../api/coursesApi";
import dayjs from "dayjs";
import toast, { Toaster } from 'react-hot-toast';

export default function Courses() {
  // State for course data and pagination
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false); // Create/edit modal
  const [showDetailsModal, setShowDetailsModal] = useState(false); // View details modal
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark");
  const [formData, setFormData] = useState({
    title: "", code: "", description: "", credits: "", duration_weeks: "",
    difficulty_level: "", prerequisites: "", instructor: ""
  });

  // Sync theme changes from localStorage (cross-tab sync)
  useEffect(() => {
    const syncTheme = () => setDarkMode(localStorage.getItem("theme") === "dark");
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  // Fetch courses with pagination (API controlled limit)
  const fetchCourses = useCallback(async (page = 1) => {
    setLoading(true);
    const res = await getCourses(page);
    setCourses(res.data || []);
    setTotalPages(res.totalPages || 1);
    setCurrentPage(page);
    setLoading(false);
  }, []);

  // Load courses on mount and page change
  useEffect(() => {
    fetchCourses(currentPage);
  }, [currentPage]);

  // Handle form input changes
  const handleInputChange = useCallback((e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }, []);

  // Submit form to create or update course
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await updateCourse(editingCourse.id, formData);
        toast.success('Course updated successfully!');
      } else {
        await createCourse(formData);
        toast.success('Course created successfully!');
      }
      setShowModal(false);
      setEditingCourse(null);
      setFormData({ title: "", code: "", description: "", credits: "", duration_weeks: "", difficulty_level: "", prerequisites: "", instructor: "" });
      fetchCourses(currentPage);
    } catch (error) {
      toast.error(error.error || "Failed to save course");
    }
  }, [formData, editingCourse, currentPage, fetchCourses]);

  // Delete course with confirmation
  const handleDelete = useCallback(async (id) => {
    if (!window.confirm("Delete course?")) return;
    try {
      await deleteCourse(id);
      toast.success('Course deleted successfully!');
      fetchCourses(currentPage);
    } catch (error) {
      toast.error(error.error || 'Failed to delete course');
    }
  }, [currentPage]);

  // Filter courses by title or code (memoized)
  const filteredCourses = useMemo(() =>
    courses.filter(c =>
      c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code?.toLowerCase().includes(searchTerm.toLowerCase())
    ), [courses, searchTerm]
  );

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
          <h1 className="text-3xl font-bold">Courses</h1>
          <p className="opacity-60">Manage course catalog</p>
        </div>

        {/* Search bar and add button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <input
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`px-4 py-3 rounded-xl border w-full sm:max-w-sm ${
              darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-300"
            }`}
          />

          <button
            onClick={() => {
              setEditingCourse(null);
              setFormData({ title: "", code: "", description: "", credits: "", duration_weeks: "", difficulty_level: "", prerequisites: "", instructor: "" });
              setShowModal(true);
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold shadow hover:scale-[1.02] transition"
          >
            Add Course
          </button>
        </div>

        {/* Course cards or empty state */}
        {loading ? (
          <div className="text-center py-20 opacity-60">Loading...</div>
        ) : (
          <>
          {/* Course cards grid - Responsive: 1 col mobile, 2 cols tablet, 3 cols desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {filteredCourses.map((c) => (
              <div
                key={c.id}
                onClick={() => { setSelectedCourse(c); setShowDetailsModal(true); }}
                className={`p-5 rounded-2xl border cursor-pointer hover:shadow-lg transition-all ${
                  darkMode ? "bg-gray-800 border-gray-700 hover:bg-gray-700" : "bg-white border-gray-200 hover:bg-gray-50"
                }`}
              >
                {/* Course title and code */}
                <div className="mb-3">
                  <p className="font-semibold text-lg">{c.title}</p>
                  <p className="text-sm opacity-60">{c.code}</p>
                </div>

                {/* Course description */}
                <p className="text-sm opacity-70 mb-3 line-clamp-3">{c.description || "No description"}</p>

                {/* Course details */}
                <div className="space-y-2 mb-3">
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">ID:</span>
                    <span>#{c.id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Credits:</span>
                    <span>{c.credits || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Duration:</span>
                    <span>{c.duration_weeks ? `${c.duration_weeks} weeks` : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Level:</span>
                    <span>{c.difficulty_level || 'N/A'}</span>
                  </div>
                </div>

                {/* Creation date */}
                <p className="text-xs opacity-60 mb-4">Created {dayjs(c.created_at).format("MMM DD, YYYY")}</p>

                {/* Action buttons (stopPropagation prevents card click) */}
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingCourse(c);
                      setFormData({ title: c.title, code: c.code, description: c.description || "", credits: c.credits || "", duration_weeks: c.duration_weeks || "", difficulty_level: c.difficulty_level || "", prerequisites: c.prerequisites || "", instructor: c.instructor || "" });
                      setShowModal(true);
                    }}
                    className="flex-1 py-2 rounded-lg bg-purple-500/20"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}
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
        <CourseModal formData={formData} onChange={handleInputChange} onSubmit={handleSubmit} onClose={() => { setShowModal(false); setEditingCourse(null); }} editingCourse={editingCourse} darkMode={darkMode} />
      )}

      {/* Details modal */}
      {showDetailsModal && selectedCourse && (
        <CourseDetailsModal course={selectedCourse} onClose={() => { setShowDetailsModal(false); setSelectedCourse(null); }} darkMode={darkMode} />
      )}
    </div>
  );
}

// Modal to display full course details
const CourseDetailsModal = ({ course, onClose, darkMode }) => (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
    <div className={`p-6 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
      {/* Modal header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Course Details</h2>
        <button onClick={onClose} className="text-2xl hover:opacity-70 transition">×</button>
      </div>

      {/* Course avatar and title */}
      <div className="text-center mb-6">
        <div className="w-24 h-24 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-2xl mx-auto mb-4">
          {course.title?.[0]?.toUpperCase()}
        </div>
        <h3 className="text-xl font-semibold">{course.title}</h3>
        <p className="text-sm opacity-60">{course.code}</p>
      </div>

      {/* Course information rows */}
      <div className="space-y-4">
        <DetailRow label="Course ID" value={`#${course.id}`} />
        <DetailRow label="Course Code" value={course.code} />
        <DetailRow label="Description" value={course.description || 'No description'} />
        <DetailRow label="Credits" value={course.credits || 'Not specified'} />
        <DetailRow label="Duration" value={course.duration_weeks ? `${course.duration_weeks} weeks` : 'Not specified'} />
        <DetailRow label="Difficulty Level" value={course.difficulty_level || 'Not specified'} />
        <DetailRow label="Prerequisites" value={course.prerequisites || 'None'} />
        <DetailRow label="Instructor" value={course.instructor || 'Not assigned'} />
        <DetailRow label="Created" value={dayjs(course.created_at).format("MMMM DD, YYYY")} />
      </div>

      <button onClick={onClose} className="w-full mt-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">
        Close
      </button>
    </div>
  </div>
);

// Reusable row component for displaying label-value pairs
function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
      <span className="font-medium opacity-70">{label}:</span>
      <span>{value}</span>
    </div>
  );
}

// Modal for creating/editing course
function CourseModal({ formData, onChange, onSubmit, onClose, editingCourse, darkMode }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <form onSubmit={onSubmit} className={`p-6 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
        <h2 className="text-xl font-bold mb-4">{editingCourse ? "Edit Course" : "Add Course"}</h2>

        {/* Title input */}
        <input name="title" value={formData.title} onChange={onChange} placeholder="Course Title" required className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`} />
        
        {/* Code input */}
        <input name="code" value={formData.code} onChange={onChange} placeholder="Course Code (e.g., CS101)" required className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`} />
        
        {/* Description textarea */}
        <textarea name="description" value={formData.description} onChange={onChange} placeholder="Course Description" rows="3" className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`} />
        
        {/* Credits input */}
        <input name="credits" type="number" min="1" max="10" value={formData.credits} onChange={onChange} placeholder="Credits" className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`} />
        
        {/* Duration input */}
        <input name="duration_weeks" type="number" min="1" max="52" value={formData.duration_weeks} onChange={onChange} placeholder="Duration (weeks)" className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`} />
        
        {/* Difficulty dropdown */}
        <select name="difficulty_level" value={formData.difficulty_level} onChange={onChange} className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}>
          <option value="">Select Difficulty Level</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
        
        {/* Prerequisites input */}
        <input name="prerequisites" value={formData.prerequisites} onChange={onChange} placeholder="Prerequisites (optional)" className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`} />
        
        {/* Instructor input */}
        <input name="instructor" value={formData.instructor} onChange={onChange} placeholder="Instructor Name (optional)" className={`w-full mb-3 px-4 py-2 rounded border ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`} />

        {/* Action buttons */}
        <div className="flex gap-3 mt-6">
          <button type="submit" className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition">Save</button>
          <button type="button" onClick={onClose} className={`flex-1 py-2 rounded-lg transition ${darkMode ? "bg-gray-700 text-white hover:bg-gray-600" : "bg-gray-300 text-gray-900 hover:bg-gray-400"}`}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
