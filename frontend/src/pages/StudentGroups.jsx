import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  UserGroupIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  ArrowRightIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import apiClient from '../services/apiClient';

export default function StudentGroups() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiClient
      .get('/student/groups')
      .then((res) => setGroups(Array.isArray(res.data) ? res.data : []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load groups'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = groups.filter(
    (g) =>
      g.name?.toLowerCase().includes(search.toLowerCase()) ||
      g.teacherName?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-gray-100 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      {/* Header banner */}
      <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 text-white rounded-2xl mx-4 sm:mx-6 lg:mx-8 mt-6 overflow-hidden">
        <div className="relative px-6 sm:px-8 py-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <UserGroupIcon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-amber-100 text-sm font-medium">My Classes</p>
              <h1 className="text-2xl sm:text-3xl font-bold">My Groups</h1>
            </div>
          </div>
          <p className="text-amber-100/90 text-sm sm:text-base max-w-xl mt-2">
            {groups.length > 0
              ? `You're enrolled in ${groups.length} group${groups.length !== 1 ? 's' : ''}.`
              : "You haven't been added to any groups yet."}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        {groups.length > 0 && (
          <div className="relative mb-6">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search groups or teachers…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-transparent"
            />
          </div>
        )}

        {groups.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
            <UserGroupIcon className="w-14 h-14 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-700 font-medium mb-1">No groups yet</p>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              Ask your teacher or administrator to add you to a class group.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
            <p className="text-gray-500">No groups match your search.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((group) => (
              <Link
                key={group.id}
                to="/dashboard/resources"
                state={{ groupId: group.id }}
                className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-gray-100 hover:border-amber-200 hover:shadow-md transition-all group"
              >
                <div className="w-14 h-14 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-100 transition-colors">
                  <UserGroupIcon className="w-7 h-7" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{group.name}</p>
                  {group.description && (
                    <p className="text-sm text-gray-500 truncate mt-0.5">{group.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <AcademicCapIcon className="w-3.5 h-3.5" />
                      {group.teacherName}
                    </span>
                    {group.resourceCount != null && (
                      <span className="flex items-center gap-1">
                        <DocumentTextIcon className="w-3.5 h-3.5" />
                        {group.resourceCount} resource{group.resourceCount !== 1 ? 's' : ''}
                      </span>
                    )}
                    {group.studentCount != null && (
                      <span className="flex items-center gap-1">
                        <UserGroupIcon className="w-3.5 h-3.5" />
                        {group.studentCount} student{group.studentCount !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                    View resources
                  </span>
                  <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        )}

        {groups.length > 0 && (
          <div className="mt-8 p-5 bg-teal-50 rounded-2xl border border-teal-100">
            <p className="text-sm text-teal-800 font-medium mb-1">Looking for resources?</p>
            <p className="text-sm text-teal-700 mb-3">
              Click any group above or go directly to your resources page.
            </p>
            <Link
              to="/dashboard/resources"
              className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-800"
            >
              <DocumentTextIcon className="w-4 h-4" />
              Open Resources
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
