import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  UserGroupIcon,
  AcademicCapIcon,
  DocumentTextIcon,
  VideoCameraIcon,
  ArrowRightIcon,
  PencilSquareIcon,
  SparklesIcon,
  ClipboardDocumentCheckIcon,
} from '@heroicons/react/24/outline';
import { useSelector } from 'react-redux';
import apiClient from '../../services/apiClient';
import taskService from '../../services/taskService';

const TeacherDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [resources, setResources] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiClient.get('/teacher/groups').then((r) => r.data),
      apiClient.get('/teacher/students').then((r) => r.data),
      apiClient.get('/teacher/resources').then((r) => r.data),
      taskService.getTeacherTasks(),
    ])
      .then(([g, s, r, t]) => {
        if (cancelled) return;
        setGroups(Array.isArray(g) ? g : []);
        setStudents(Array.isArray(s) ? s : []);
        setResources(Array.isArray(r) ? r : []);
        setTasks(Array.isArray(t) ? t : []);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const displayName = user?.firstName || user?.username || 'Teacher';

  const statCards = [
    {
      name: 'My Groups',
      value: loading ? '…' : groups.length,
      icon: UserGroupIcon,
      color: 'bg-blue-500',
      href: '/teacher/groups',
    },
    {
      name: 'Total Students',
      value: loading ? '…' : students.length,
      icon: AcademicCapIcon,
      color: 'bg-green-500',
      href: '/teacher/students',
    },
    {
      name: 'Resources',
      value: loading ? '…' : resources.length,
      icon: DocumentTextIcon,
      color: 'bg-orange-500',
      href: '/teacher/resources',
    },
    {
      name: 'Tasks',
      value: loading ? '…' : tasks.length,
      icon: ClipboardDocumentCheckIcon,
      color: 'bg-violet-500',
      href: '/teacher/tasks',
    },
  ];

  return (
    <div className="p-6 lg:p-8">
      {/* Hero banner */}
      <div className="bg-gradient-to-br from-purple-600 via-violet-600 to-purple-700 text-white rounded-2xl overflow-hidden mb-8">
        <div className="relative px-6 sm:px-8 py-8 sm:py-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <AcademicCapIcon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-purple-100 text-sm font-medium">Teacher Portal</p>
              <h1 className="text-2xl sm:text-3xl font-bold">Welcome back, {displayName}!</h1>
            </div>
          </div>
          <p className="text-purple-100/90 text-sm sm:text-base max-w-xl mt-2">
            {loading
              ? 'Loading your data…'
              : `You're assigned to ${groups.length} group${groups.length !== 1 ? 's' : ''} with ${students.length} student${students.length !== 1 ? 's' : ''}.`}
          </p>
          <div className="absolute top-4 right-4 sm:right-8 opacity-20">
            <SparklesIcon className="w-16 h-16 text-white" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <Link
            key={stat.name}
            to={stat.href}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* My Groups */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">My Groups</h2>
            <Link to="/teacher/groups" className="text-sm font-medium text-purple-600 hover:text-purple-700 flex items-center gap-1">
              View all <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
          {loading ? (
            <div className="p-6 text-center text-gray-500 text-sm">Loading…</div>
          ) : groups.length === 0 ? (
            <div className="p-8 text-center">
              <UserGroupIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 text-sm mb-3">No groups assigned yet.</p>
              <p className="text-gray-400 text-xs">An administrator will assign you to groups.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {groups.slice(0, 5).map((g) => (
                <div key={g.id} className="p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                    <UserGroupIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{g.name}</p>
                    {g.description && (
                      <p className="text-xs text-gray-500 truncate mt-0.5">{g.description}</p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-medium text-gray-700">{g.studentCount ?? 0}</p>
                    <p className="text-xs text-gray-400">students</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {groups.length > 5 && (
            <div className="p-4 border-t border-gray-100">
              <Link to="/teacher/groups" className="text-sm text-purple-600 hover:text-purple-700 font-medium">
                View all {groups.length} groups →
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
            </div>
            <div className="p-5 space-y-3">
              <Link
                to="/teacher/groups"
                className="w-full flex items-center gap-3 px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
              >
                <UserGroupIcon className="h-5 w-5" />
                <span className="font-medium text-sm">View My Groups</span>
              </Link>
              <Link
                to="/teacher/resources"
                className="w-full flex items-center gap-3 px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
              >
                <DocumentTextIcon className="h-5 w-5" />
                <span className="font-medium text-sm">Upload Resource</span>
              </Link>
              <Link
                to="/teacher/whiteboard"
                className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors"
              >
                <PencilSquareIcon className="h-5 w-5" />
                <span className="font-medium text-sm">Open Whiteboard</span>
              </Link>
              <Link
                to="/teacher/tasks"
                className="w-full flex items-center gap-3 px-4 py-3 bg-violet-50 text-violet-700 rounded-lg hover:bg-violet-100 transition-colors"
              >
                <ClipboardDocumentCheckIcon className="h-5 w-5" />
                <span className="font-medium text-sm">Assign Tasks</span>
              </Link>
              <Link
                to="/teacher/meetings"
                className="w-full flex items-center gap-3 px-4 py-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors"
              >
                <VideoCameraIcon className="h-5 w-5" />
                <span className="font-medium text-sm">Start Video Call</span>
              </Link>
            </div>
          </div>

          {/* Recent Resources */}
          {resources.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-base font-semibold text-gray-900">Recent Resources</h2>
                <Link to="/teacher/resources" className="text-sm text-purple-600 hover:text-purple-700">
                  All →
                </Link>
              </div>
              <div className="divide-y divide-gray-100">
                {resources.slice(0, 3).map((r) => (
                  <div key={r.id} className="px-5 py-3 flex items-center gap-3">
                    <DocumentTextIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <p className="text-sm text-gray-700 truncate flex-1">{r.title}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
