import { useEffect, useState, useMemo, useCallback } from "react";
import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";
import { getTeacherCourses, assignCourseToTeacher, removeTeacherCourse } from "../api/teacherCoursesApi";
import { getTeachers } from "../api/teachersApi";
import { getCourses } from "../api/coursesApi";
import dayjs from "dayjs";
import toast, { Toaster } from 'react-hot-toast';

export default function TeacherCourses() {
  // State for assignment data and pagination
  const [teacherCourses, setTeacherCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark");
  const [formData, setFormData] = useState({ teacher_id: "", course_id: "" });

  // Sync theme changes from localStorage (cross-tab sync)
  useEffect(() => {
    const syncTheme = () => setDarkMode(localStorage.getItem("theme") === "dark");
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  // Fetch teacher course assignments with pagination (API controlled limit)
  const fetchTeacherCourses = async (page = 1) => {
    setLoading(true);
    const response = await getTeacherCourses(page);
    setTeacherCourses(response.data || []);
    setTotalPages(response.totalPages || 1);
    setCurrentPage(page);
    setLoading(false);
  };

  // Fetch teachers and courses for dropdown options (100 items max)
  const fetchTeachersAndCourses = async () => {
    const [tRes, cRes] = await Promise.all([getTeachers(1, 100), getCourses(1, 100)]);
    setTeachers(tRes.data || []);
    setCourses(cRes.data || []);
  };

  // Load data on mount and page change
  useEffect(() => {
    fetchTeacherCourses(currentPage);
    fetchTeachersAndCourses();
  }, [currentPage]);

  // Handle form input changes
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!formData.teacher_id || !formData.course_id) {
      toast.error("Please select teacher and course");
      return;
    }

    // Check if teacher is already assigned to this course
    const alreadyAssigned = teacherCourses.some(
      (tc) => tc.teacher_id === Number(formData.teacher_id) && tc.course_id === Number(formData.course_id)
    );

    if (alreadyAssigned) {
      const teacher = teachers.find(t => t.id === Number(formData.teacher_id));
      const course = courses.find(c => c.id === Number(formData.course_id));
      toast.error(`${teacher?.name || 'Teacher'} is already assigned to ${course?.title || 'this course'}`);
      return;
    }
    
    try {
      await assignCourseToTeacher(formData);
      toast.success("Course assigned successfully!");
      setShowModal(false);
      setFormData({ teacher_id: "", course_id: "" });
      fetchTeacherCourses(currentPage);
    } catch (error) {
      toast.error(error.error || 'Failed to assign course');
    }
  }, [formData, currentPage, teacherCourses, teachers, courses]);

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm("Remove assignment?")) return;
    try {
      await removeTeacherCourse(id);
      toast.success("Assignment removed successfully!");
      fetchTeacherCourses(currentPage);
    } catch (error) {
      toast.error(error.error || 'Failed to remove assignment');
    }
  }, [currentPage]);

  // Filter assignments by teacher name, course title, or course code (memoized)
  const filteredTeacherCourses = useMemo(() => {
    if (!searchTerm.trim()) return teacherCourses;
    const lowerSearchTerm = searchTerm.toLowerCase();
    return teacherCourses.filter((a) =>
      a.teacher_name?.toLowerCase().includes(lowerSearchTerm) ||
      (a.course_title || a.course_name)?.toLowerCase().includes(lowerSearchTerm) ||
      a.course_code?.toLowerCase().includes(lowerSearchTerm)
    );
  }, [teacherCourses, searchTerm]);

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
          <h1 className="text-3xl font-bold">Assignments</h1>
          <p className="opacity-60">Manage teacher course assignments</p>
        </div>

        {/* Search bar and assign button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <input
            placeholder="Search assignments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`px-4 py-3 rounded-xl border w-full sm:max-w-sm ${
              darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-300"
            }`}
          />

          <button
            onClick={() => {
              setFormData({ teacher_id: "", course_id: "" });
              setShowModal(true);
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-semibold shadow hover:scale-[1.02] transition"
          >
            Assign Course
          </button>
        </div>

        {/* Assignment cards or empty state */}
        {loading ? (
          <div className="text-center py-20 opacity-60">Loading...</div>
        ) : filteredTeacherCourses.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-xl font-semibold mb-2">No Assignments Found</h3>
            <p className="opacity-60 mb-4">
              {searchTerm ? "Try adjusting your search terms" : "Start by assigning courses to teachers"}
            </p>
            <button
              onClick={() => {
                setFormData({ teacher_id: "", course_id: "" });
                setShowModal(true);
              }}
              className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
            >
              Assign First Course
            </button>
          </div>
        ) : (
          <>
          {/* Assignment cards grid - Responsive: 1 col mobile, 2 cols tablet, 3 cols desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {filteredTeacherCourses.map((a) => (
              <div
                key={a.id}
                onClick={() => {
                  setSelectedAssignment(a);
                  setShowDetailsModal(true);
                }}
                className={`p-5 rounded-2xl border cursor-pointer hover:shadow-lg transition-all ${
                  darkMode ? "bg-gray-800 border-gray-700 hover:bg-gray-700" : "bg-white border-gray-200 hover:bg-gray-50"
                }`}
              >
                {/* Teacher avatar and name */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold">
                    {a.teacher_name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{a.teacher_name}</p>
                    <p className="text-sm opacity-60">{a.teacher_email}</p>
                  </div>
                </div>

                {/* Course information */}
                <p className="text-sm font-medium mb-1">{a.course_title || a.course_name}</p>
                <p className="text-sm opacity-60 mb-3">{a.course_code}</p>

                {/* Assignment date */}
                <p className="text-xs opacity-60 mb-4">
                  Assigned {dayjs(a.assigned_at).format("MMM DD, YYYY")}
                </p>

                {/* Delete button (stopPropagation prevents card click) */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(a.id);
                  }}
                  className="w-full py-2 rounded-lg bg-red-500/20 text-red-400"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          </>
        )}

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} darkMode={darkMode} />
      </div>

      {/* Assign course modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <form onSubmit={handleSubmit} className={`p-6 rounded-2xl w-full max-w-md ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
            <h2 className="text-xl font-bold mb-4">Assign Course</h2>

            {/* Teacher dropdown */}
            <select
              name="teacher_id"
              value={formData.teacher_id}
              onChange={handleInputChange}
              required
              className={`w-full mb-3 px-4 py-2 rounded-xl border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
            >
              <option value="">Select Teacher</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>

            {/* Course dropdown */}
            <select
              name="course_id"
              value={formData.course_id}
              onChange={handleInputChange}
              required
              className={`w-full mb-4 px-4 py-2 rounded-xl border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
            >
              <option value="">Select Course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title || c.course_name} ({c.code || c.course_code})
                </option>
              ))}
            </select>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button className="flex-1 bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 transition">
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className={`flex-1 py-2 rounded-lg transition ${darkMode ? "bg-gray-700 text-white hover:bg-gray-600" : "bg-gray-300 text-gray-900 hover:bg-gray-400"}`}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assignment details modal */}
      {showDetailsModal && selectedAssignment && (
        <AssignmentDetailsModal
          assignment={selectedAssignment}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedAssignment(null);
          }}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

// Modal to display full assignment details
const AssignmentDetailsModal = ({ assignment, onClose, darkMode }) => (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
    <div className={`p-6 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
      {/* Modal header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Assignment Details</h2>
        <button onClick={onClose} className="text-2xl hover:opacity-70 transition">×</button>
      </div>

      {/* Teacher avatar and name */}
      <div className="text-center mb-6">
        <div className="w-24 h-24 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-2xl mx-auto mb-4">
          {assignment.teacher_name?.[0]?.toUpperCase()}
        </div>
        <h3 className="text-xl font-semibold">{assignment.teacher_name}</h3>
        <p className="text-sm opacity-60">{assignment.teacher_email}</p>
      </div>

      {/* Assignment information rows */}
      <div className="space-y-4">
        <DetailRow label="Teacher ID" value={assignment.teacher_id} />
        <DetailRow label="Course" value={assignment.course_title || assignment.course_name} />
        <DetailRow label="Course Code" value={assignment.course_code} />
        <DetailRow label="Course ID" value={assignment.course_id} />
        <DetailRow label="Assigned Date" value={dayjs(assignment.assigned_at).format("MMMM DD, YYYY")} />
        <DetailRow label="Assignment ID" value={assignment.id} />
      </div>

      <button onClick={onClose} className="w-full mt-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition">
        Close
      </button>
    </div>
  </div>
);

// Reusable row component for displaying label-value pairs
const DetailRow = ({ label, value }) => (
  <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
    <span className="font-medium opacity-70">{label}:</span>
    <span>{value}</span>
  </div>
);
