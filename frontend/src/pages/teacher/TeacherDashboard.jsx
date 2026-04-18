import {
  UserGroupIcon,
  AcademicCapIcon,
  ClipboardDocumentCheckIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
  VideoCameraIcon,
} from '@heroicons/react/24/outline';
import { useSelector } from 'react-redux';

const stats = [
  { name: 'My Groups', value: '12', icon: UserGroupIcon, color: 'bg-blue-500', href: '/teacher/groups' },
  { name: 'Total Students', value: '145', icon: AcademicCapIcon, color: 'bg-green-500', href: '/teacher/students' },
  { name: 'Active Tasks', value: '28', icon: ClipboardDocumentCheckIcon, color: 'bg-purple-500', href: '/teacher/tasks' },
  { name: 'Resources', value: '67', icon: DocumentTextIcon, color: 'bg-orange-500', href: '/teacher/resources' },
];

const recentActivities = [
  { id: 1, type: 'group', title: 'New student joined "Advanced Mathematics"', time: '5 minutes ago', icon: UserGroupIcon },
  { id: 2, type: 'task', title: 'Task "Assignment 3" submitted by John Doe', time: '15 minutes ago', icon: ClipboardDocumentCheckIcon },
  { id: 3, type: 'resource', title: 'New resource uploaded: "Lecture Notes - Week 5"', time: '1 hour ago', icon: DocumentTextIcon },
  { id: 4, type: 'student', title: 'Sarah Wilson completed "Project Alpha"', time: '2 hours ago', icon: AcademicCapIcon },
];

const upcomingDeadlines = [
  { id: 1, title: 'Assignment 3 - Submission', group: 'Advanced Mathematics', dueDate: '2026-01-15', time: '2 days left' },
  { id: 2, title: 'Project Review - Phase 2', group: 'Computer Science', dueDate: '2026-01-18', time: '5 days left' },
  { id: 3, title: 'Quiz Grading', group: 'Physics 101', dueDate: '2026-01-20', time: '7 days left' },
];

const TeacherDashboard = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="p-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.firstName || user?.username || 'Teacher'}!
        </h1>
        <p className="text-gray-600 mt-1">Here's an overview of your teaching activities.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <a
            key={stat.name}
            href={stat.href}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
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
          </a>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activities */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activities</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="p-6 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <activity.icon className="h-5 w-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                  <p className="text-sm text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-gray-100">
            <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
              View all activities →
            </button>
          </div>
        </div>

        {/* Quick Actions & Upcoming Deadlines */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
            </div>
            <div className="p-6 space-y-3">
              <button className="w-full flex items-center gap-3 px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
                <UserGroupIcon className="h-5 w-5" />
                <span className="font-medium">Create Group</span>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
                <ClipboardDocumentCheckIcon className="h-5 w-5" />
                <span className="font-medium">Create Task</span>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
                <DocumentTextIcon className="h-5 w-5" />
                <span className="font-medium">Upload Resource</span>
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors">
                <VideoCameraIcon className="h-5 w-5" />
                <span className="font-medium">Start Video Call</span>
              </button>
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Upcoming Deadlines</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {upcomingDeadlines.map((deadline) => (
                <div key={deadline.id} className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{deadline.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{deadline.group}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-gray-500">{deadline.dueDate}</span>
                    <span className="text-xs font-medium text-orange-600">{deadline.time}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-100">
              <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
                View all deadlines →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
