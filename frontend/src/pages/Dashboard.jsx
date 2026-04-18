import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  BookOpenIcon,
  DocumentTextIcon,
  UserGroupIcon,
  ClipboardDocumentCheckIcon,
  ArrowRightIcon,
  AcademicCapIcon,
  SparklesIcon,
  ClockIcon,
  PencilSquareIcon,
} from '@heroicons/react/24/outline';
import resourceService from '../services/resourceService';
import studentResourceService from '../services/studentResourceService';

const formatDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { dateStyle: 'short' }) : '');

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [resources, setResources] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [groupsLoading, setGroupsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    
    // Fetch resources
    resourceService
      .getMyResources()
      .then((data) => { if (!cancelled) setResources(data); })
      .catch(() => { if (!cancelled) setResources([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    
    // Fetch groups
    studentResourceService
      .getStudentGroups()
      .then((data) => { if (!cancelled) setGroups(data); })
      .catch(() => { if (!cancelled) setGroups([]); })
      .finally(() => { if (!cancelled) setGroupsLoading(false); });
    
    return () => { cancelled = true; };
  }, []);

  const displayName = user?.firstName || user?.username || 'there';
  const recentResources = resources.slice(0, 4);

  return (
    <div className="min-h-full">
      {/* Hero – student-only gradient (teal/emerald) */}
      <div className="bg-gradient-to-br from-teal-600 via-emerald-600 to-teal-700 text-white rounded-2xl mx-4 sm:mx-6 lg:mx-8 mt-6 overflow-hidden">
        <div className="relative px-6 sm:px-8 py-10 sm:py-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <AcademicCapIcon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-teal-100 text-sm font-medium">My Learning</p>
              <h1 className="text-2xl sm:text-3xl font-bold">Hi, {displayName}</h1>
            </div>
          </div>
          <p className="text-teal-100/90 text-sm sm:text-base max-w-xl mt-2">
            Everything you need for your classes in one place. Check resources, stay on track.
          </p>
          <div className="absolute top-4 right-4 sm:right-8 opacity-20">
            <SparklesIcon className="w-16 h-16 text-white" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick access – main actions (student-specific) */}
        <section className="mb-10">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick access</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              to="/dashboard/resources"
              className="group flex items-center gap-4 p-5 bg-white rounded-2xl border-2 border-teal-100 hover:border-teal-300 hover:shadow-lg shadow-sm transition-all duration-200"
            >
              <div className="w-14 h-14 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                <DocumentTextIcon className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">Resources</p>
                <p className="text-sm text-gray-500">
                  {loading ? '…' : `${resources.length} PDF${resources.length !== 1 ? 's' : ''} for your class`}
                </p>
              </div>
              <ArrowRightIcon className="w-5 h-5 text-teal-500 group-hover:translate-x-1 transition-transform flex-shrink-0" />
            </Link>

            <Link
              to="/dashboard/whiteboard"
              className="group flex items-center gap-4 p-5 bg-white rounded-2xl border-2 border-teal-100 hover:border-teal-300 hover:shadow-lg shadow-sm transition-all duration-200"
            >
              <div className="w-14 h-14 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                <PencilSquareIcon className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">Whiteboard</p>
                <p className="text-sm text-gray-500">Shared board for your class</p>
              </div>
              <ArrowRightIcon className="w-5 h-5 text-teal-500 group-hover:translate-x-1 transition-transform flex-shrink-0" />
            </Link>

            <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border-2 border-teal-100 hover:border-teal-300 hover:shadow-lg shadow-sm transition-all duration-200">
              <div className="w-14 h-14 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <UserGroupIcon className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">My Groups</p>
                <p className="text-sm text-gray-500">
                  {groupsLoading ? '…' : `${groups.length} group${groups.length !== 1 ? 's' : ''} enrolled`}
                </p>
              </div>
              <ArrowRightIcon className="w-5 h-5 text-teal-500 flex-shrink-0" />
            </div>

            <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border-2 border-gray-100 shadow-sm opacity-90">
              <div className="w-14 h-14 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <ClipboardDocumentCheckIcon className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900">Tasks</p>
                <p className="text-sm text-gray-500">Coming soon</p>
              </div>
            </div>
          </div>
        </section>

        {/* Recent resources – real data */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Recent resources</h2>
            {resources.length > 0 && (
              <Link
                to="/dashboard/resources"
                className="text-sm font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1"
              >
                View all
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-500">
              Loading resources…
            </div>
          ) : recentResources.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentResources.map((r) => (
                <Link
                  key={r.id}
                  to="/dashboard/resources"
                  className="block p-5 bg-white rounded-2xl border border-gray-100 hover:border-teal-200 hover:shadow-md transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center mb-3 group-hover:bg-teal-100 transition-colors">
                    <BookOpenIcon className="w-5 h-5" />
                  </div>
                  <p className="font-medium text-gray-900 truncate" title={r.title}>{r.title}</p>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <ClockIcon className="w-3.5 h-3.5" />
                    {formatDate(r.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <DocumentTextIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">No resources yet</p>
              <p className="text-sm text-gray-500 mt-1">When your teacher shares PDFs for your class, they’ll show up here.</p>
              <Link
                to="/dashboard/resources"
                className="inline-flex items-center gap-2 mt-4 text-teal-600 hover:text-teal-700 font-medium text-sm"
              >
                Open Resources
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          )}
        </section>

        {/* My Groups – real data */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">My Groups</h2>
          </div>

          {groupsLoading ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-500">
              Loading groups…
            </div>
          ) : groups.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {groups.map((group) => (
                <div
                  key={group.id}
                  className="p-5 bg-white rounded-2xl border border-gray-100 hover:border-purple-200 hover:shadow-md transition-all"
                >
                  <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                    <UserGroupIcon className="w-5 h-5" />
                  </div>
                  <p className="font-medium text-gray-900 truncate" title={group.name}>{group.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{group.description}</p>
                  <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                    <AcademicCapIcon className="w-3.5 h-3.5" />
                    {group.teacherName}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <UserGroupIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">No groups yet</p>
              <p className="text-sm text-gray-500 mt-1">When your teacher adds you to a group, it will show up here.</p>
            </div>
          )}
        </section>

        {/* Quick links – student-focused */}
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick links</h2>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/dashboard/resources"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-50 text-teal-700 rounded-xl hover:bg-teal-100 font-medium text-sm transition-colors"
            >
              <DocumentTextIcon className="w-4 h-4" />
              My resources
            </Link>
            <Link
              to="/dashboard/whiteboard"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 font-medium text-sm transition-colors"
            >
              <PencilSquareIcon className="w-4 h-4" />
              Whiteboard
            </Link>
            <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-50 text-purple-700 rounded-xl font-medium text-sm">
              <UserGroupIcon className="w-4 h-4" />
              My groups ({groupsLoading ? '…' : groups.length})
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-500 rounded-xl text-sm cursor-not-allowed">
              <ClipboardDocumentCheckIcon className="w-4 h-4" />
              My tasks
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
