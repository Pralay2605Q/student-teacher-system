import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { getStudents } from '../api/studentsApi';
import { getTeachers } from '../api/teachersApi';
import { getCourses } from '../api/coursesApi';
import { getEnrollments } from '../api/enrollmentsApi';
import { getTeacherCourses } from '../api/teacherCoursesApi';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('theme') === 'dark');

  // Toggle theme and notify other components
  const toggleTheme = () => {
    const newTheme = darkMode ? "light" : "dark";
    localStorage.setItem("theme", newTheme);
    window.dispatchEvent(new Event("theme-change"));
    setDarkMode(!darkMode);
  };
  
  // Fetch all stats on mount
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [s, t, c, e, tc] = await Promise.all([
          getStudents(),
          getTeachers(),
          getCourses(),
          getEnrollments(),
          getTeacherCourses(),
        ]);
        setStats({
          Students: s.total || s.data.length,
          Teachers: t.total || t.data.length,
          Courses: c.total || c.data.length,
          Enrollments: e.total || e.data.length,
          Assignments: tc.total || tc.data.length,
        });
      } catch {
        setStats({ Students: 0, Teachers: 0, Courses: 0, Enrollments: 0, Assignments: 0 });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className={`min-h-screen transition-colors ${
      darkMode
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
        : 'bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50'
    }`}>
      <Navbar />

      {/* Theme Toggle Button */}
      <button
        onClick={toggleTheme}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-2xl hover:scale-110 transition ${
          darkMode
            ? 'bg-gradient-to-br from-yellow-400 to-orange-500'
            : 'bg-gradient-to-br from-indigo-600 to-purple-600'
        } text-white`}
      >
        {darkMode ? '☀️' : '🌙'}
      </button>

      <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-6 lg:px-10 py-6">

        {/* Header */}
        <div className="mb-6 text-center">
          <div className="flex justify-center items-center gap-3 mb-3 flex-wrap">
            <h1 className={`font-black tracking-tight text-4xl sm:text-5xl xl:text-6xl 2xl:text-7xl ${
              darkMode
                ? 'bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent'
                : 'text-gray-900'
            }`}>
              Welcome Back, Admin
            </h1>
            <span className="text-4xl">👋</span>
          </div>

          <p className={`text-lg xl:text-xl font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Here's your overview for today • {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        {/* Stats Grid - Responsive: 1 col mobile, 2 cols small tablet, 3 cols tablet, 5 cols desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6 lg:gap-8 mb-10">
          <StatCard title="Students" icon="🎓" value={loading ? '...' : stats.Students} color="blue" darkMode={darkMode} link="/students" />
          <StatCard title="Teachers" icon="🏫" value={loading ? '...' : stats.Teachers} color="purple" darkMode={darkMode} link="/teachers" />
          <StatCard title="Courses" icon="📚" value={loading ? '...' : stats.Courses} color="green" darkMode={darkMode} link="/courses" />
          <StatCard title="Enrollments" icon="📝" value={loading ? '...' : stats.Enrollments} color="orange" darkMode={darkMode} link="/enrollments" />
          <StatCard title="Assignments" icon="🎯" value={loading ? '...' : stats.Assignments} color="red" darkMode={darkMode} link="/teacher-courses" />
        </div>

      </div>
    </div>
  );
}

// Stat Card Component
const StatCard = ({ title, icon, value, color, darkMode, link }) => {
  const gradients = {
    blue: 'from-blue-500 to-blue-700',
    purple: 'from-purple-500 to-purple-700',
    green: 'from-green-500 to-green-700',
    orange: 'from-orange-500 to-orange-700',
    red: 'from-red-500 to-red-700',
  };

  const card = (
    <div className={`rounded-3xl p-6 md:p-8 min-h-48 md:min-h-56 flex flex-col items-center justify-center text-center shadow-lg transition hover:-translate-y-2 w-full ${
      darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
    }`}>
      <div className={`text-4xl md:text-5xl mb-3 md:mb-4 p-4 md:p-5 rounded-2xl bg-gradient-to-br ${gradients[color]} text-white`}>
        {icon}
      </div>
      <p className="uppercase tracking-wider text-xs md:text-sm opacity-70">{title}</p>
      <p className="text-3xl md:text-4xl font-black mt-2">{value}</p>
    </div>
  );

  return link ? <Link to={link}>{card}</Link> : card;
};