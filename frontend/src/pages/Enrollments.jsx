import { useEffect, useState, useMemo, useCallback } from "react";
import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";
import { getEnrollments, createEnrollment, deleteEnrollment } from "../api/enrollmentsApi";
import { getStudents } from "../api/studentsApi";
import { getCourses } from "../api/coursesApi";
import dayjs from "dayjs";
import toast, { Toaster } from 'react-hot-toast';

export default function Enrollments() {
  // State for enrollment data and pagination
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark");
  const [formData, setFormData] = useState({ student_id: "", course_id: "" });

  // Sync theme changes from localStorage (cross-tab sync)
  useEffect(() => {
    const syncTheme = () => setDarkMode(localStorage.getItem("theme") === "dark");
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  // Fetch enrollments with pagination (API controlled limit)
  const fetchEnrollments = async (page = 1) => {
    setLoading(true);
    const response = await getEnrollments(page);
    setEnrollments(response.data || []);
    setTotalPages(response.totalPages || 1);
    setCurrentPage(page);
    setLoading(false);
  };

  // Fetch students and courses for dropdown options (100 items max)
  const fetchStudentsAndCourses = async () => {
    const [s, c] = await Promise.all([getStudents(1, 100), getCourses(1, 100)]);
    setStudents(s.data || []);
    setCourses(c.data || []);
  };

  // Load data on mount and page change
  useEffect(() => {
    fetchEnrollments(currentPage);
    fetchStudentsAndCourses();
  }, [currentPage]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!formData.student_id || !formData.course_id) {
      toast.error("Please select student and course");
      return;
    }

    // Check if student is already enrolled in this course
    const alreadyEnrolled = enrollments.some(
      (enr) => enr.student_id === Number(formData.student_id) && enr.course_id === Number(formData.course_id)
    );

    if (alreadyEnrolled) {
      const student = students.find(s => s.id === Number(formData.student_id));
      const course = courses.find(c => c.id === Number(formData.course_id));
      toast.error(`${student?.name || 'Student'} is already enrolled in ${course?.title || 'this course'}`);
      return;
    }

    try {
      await createEnrollment(formData);
      toast.success("Student enrolled successfully!");
      setShowModal(false);
      setFormData({ student_id: "", course_id: "" });
      fetchEnrollments(currentPage);
    } catch (error) {
      toast.error(error.error || 'Failed to enroll student');
    }
  }, [formData, currentPage, enrollments, students, courses]);

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm("Remove enrollment?")) return;
    try {
      await deleteEnrollment(id);
      toast.success("Enrollment removed successfully!");
      fetchEnrollments(currentPage);
    } catch (error) {
      toast.error(error.error || 'Failed to remove enrollment');
    }
  }, [currentPage]);

  // Filter enrollments by student name, course title, or course code (memoized)
  const filteredEnrollments = useMemo(() => 
    enrollments.filter((e) =>
      e.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.course_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.course_code?.toLowerCase().includes(searchTerm.toLowerCase())
    ), [enrollments, searchTerm]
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
          <h1 className="text-3xl font-bold">Enrollments</h1>
          <p className="opacity-60">Manage student course enrollments</p>
        </div>

        {/* Search bar and create button */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
          <input
            placeholder="Search enrollments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`px-4 py-3 rounded-xl border w-full sm:max-w-sm ${
              darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-300"
            }`}
          />

          <button
            onClick={() => {
              setFormData({ student_id: "", course_id: "" });
              setShowModal(true);
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow hover:scale-[1.02] transition"
          >
            Enroll Student
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 opacity-60">Loading...</div>
        ) : (
          <>
          {/* Enrollment cards grid - Responsive: 1 col mobile, 2 cols tablet, 3 cols desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {filteredEnrollments.map((e, index) => (
              <div
                key={`enrollment-${e.id}-${index}`}
                onClick={() => { setSelectedEnrollment(e); setShowDetailsModal(true); }}
                className={`p-5 rounded-2xl border cursor-pointer hover:shadow-lg transition-all ${
                  darkMode ? "bg-gray-800 border-gray-700 hover:bg-gray-700" : "bg-white border-gray-200 hover:bg-gray-50"
                }`}
              >
                {/* Student avatar and name */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                    {e.student_name?.[0]}
                  </div>
                  <div>
                    <p className="font-semibold">{e.student_name}</p>
                    <p className="text-sm opacity-60">ID: {e.student_id}</p>
                  </div>
                </div>

                {/* Course information */}
                <p className="text-sm font-medium">{e.course_title || e.course_name}</p>
                <p className="text-sm opacity-60 mb-3">{e.course_code}</p>

                {/* Enrollment details */}
                <div className="space-y-2 mb-3">
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">ID:</span>
                    <span>#{e.id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-60">Teacher:</span>
                    <span>{e.teacher_name || 'Not assigned'}</span>
                  </div>
                </div>

                {/* Enrollment date */}
                <p className="text-xs opacity-60 mb-4">Enrolled {dayjs(e.enrolled_at).format("MMM DD, YYYY")}</p>

                {/* Delete button (stopPropagation prevents card click) */}
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    handleDelete(e.id);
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

      {/* Create enrollment modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <form onSubmit={handleSubmit} className={`p-6 rounded-2xl w-full max-w-md ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
            <h2 className="text-xl font-bold mb-4">Enroll Student</h2>

            {/* Student dropdown */}
            <select
              name="student_id"
              value={formData.student_id}
              onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
              required
              className={`w-full mb-3 px-4 py-2 rounded-xl border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
            >
              <option value="">Select Student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.name} (ID: {s.id})</option>
              ))}
            </select>

            {/* Course dropdown */}
            <select
              name="course_id"
              value={formData.course_id}
              onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}
              required
              className={`w-full mb-3 px-4 py-2 rounded-xl border ${darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300"}`}
            >
              <option value="">Select Course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title || c.course_name} ({c.code || c.course_code})</option>
              ))}
            </select>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button className="flex-1 bg-blue-600 text-white py-2 rounded-lg">Save</button>
              <button type="button" onClick={() => setShowModal(false)} className={`flex-1 py-2 rounded-lg transition ${darkMode ? "bg-gray-700 text-white hover:bg-gray-600" : "bg-gray-300 text-gray-900 hover:bg-gray-400"}`}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Enrollment details modal */}
      {showDetailsModal && selectedEnrollment && (
        <EnrollmentDetailsModal
          enrollment={selectedEnrollment}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedEnrollment(null);
          }}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

// Modal to display full enrollment details
const EnrollmentDetailsModal = ({ enrollment, onClose, darkMode }) => (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
    <div className={`p-6 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto ${darkMode ? "bg-gray-900 text-white" : "bg-white"}`}>
      {/* Modal header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Enrollment Details</h2>
        <button onClick={onClose} className="text-2xl hover:opacity-70 transition">×</button>
      </div>

      {/* Student avatar and name */}
      <div className="text-center mb-6">
        <div className="w-24 h-24 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-2xl mx-auto mb-4">
          {enrollment.student_name?.[0]?.toUpperCase()}
        </div>
        <h3 className="text-xl font-semibold">{enrollment.student_name}</h3>
        <p className="text-sm opacity-60">Student ID: {enrollment.student_id}</p>
      </div>

      {/* Enrollment information rows */}
      <div className="space-y-4">
        <DetailRow label="Enrollment ID" value={`#${enrollment.id}`} />
        <DetailRow label="Student" value={enrollment.student_name} />
        <DetailRow label="Student ID" value={enrollment.student_id} />
        <DetailRow label="Course" value={enrollment.course_title || enrollment.course_name} />
        <DetailRow label="Course Code" value={enrollment.course_code} />
        <DetailRow label="Teacher" value={enrollment.teacher_name || 'Not assigned'} />
        <DetailRow label="Enrolled Date" value={dayjs(enrollment.enrolled_at).format("MMMM DD, YYYY")} />
      </div>

      <button onClick={onClose} className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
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