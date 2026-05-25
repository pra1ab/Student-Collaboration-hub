import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  UserGroupIcon,
  UsersIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DocumentTextIcon,
  PencilSquareIcon,
  VideoCameraIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import teacherService from '../../services/teacherService';

const TeacherGroups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedGroupId, setExpandedGroupId] = useState(null);

  useEffect(() => {
    teacherService
      .getGroups()
      .then((data) => setGroups(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load groups'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = groups.filter(
    (g) =>
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading groups…</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Groups</h1>
        <p className="text-gray-600 mt-1">Groups assigned to you by the administrator.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
          {error}
        </div>
      )}

      <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3">
        <InformationCircleIcon className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700">
          Groups are managed by your administrator. You can view your assigned groups and interact
          with students through resources, whiteboard, and video calls.
        </p>
      </div>

      {groups.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6 p-4">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search groups…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <UserGroupIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">
            {groups.length === 0
              ? 'No groups assigned yet.'
              : 'No groups match your search.'}
          </p>
          {groups.length === 0 && (
            <p className="text-sm text-gray-400 mt-2">
              An administrator will assign you to groups.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((group) => {
            const isExpanded = expandedGroupId === group.id;
            const students = group.students || [];
            return (
              <div
                key={group.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <div className="p-6 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <UserGroupIcon className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">{group.name}</h3>
                      {group.description && (
                        <p className="text-sm text-gray-500 mt-0.5 truncate">{group.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1">
                        <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                          <UsersIcon className="h-3.5 w-3.5" />
                          {group.studentCount ?? students.length} students
                        </span>
                        {group.resourceCount != null && (
                          <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                            <DocumentTextIcon className="h-3.5 w-3.5" />
                            {group.resourceCount} resources
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setExpandedGroupId(isExpanded ? null : group.id)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 font-medium flex-shrink-0"
                  >
                    {isExpanded ? (
                      <><ChevronUpIcon className="h-4 w-4" /> Hide</>
                    ) : (
                      <><ChevronDownIcon className="h-4 w-4" /> View students</>
                    )}
                  </button>
                </div>

                {/* Action links */}
                <div className="px-6 pb-4 flex flex-wrap gap-2">
                  <Link
                    to="/teacher/resources"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 text-sm font-medium transition-colors"
                  >
                    <DocumentTextIcon className="h-4 w-4" />
                    Share Resources
                  </Link>
                  <Link
                    to="/teacher/whiteboard"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 text-sm font-medium transition-colors"
                  >
                    <PencilSquareIcon className="h-4 w-4" />
                    Whiteboard
                  </Link>
                  <Link
                    to="/teacher/video"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 text-sm font-medium transition-colors"
                  >
                    <VideoCameraIcon className="h-4 w-4" />
                    Video Room
                  </Link>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100 p-6 bg-gray-50">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      Enrolled Students ({students.length})
                    </h4>
                    {students.length === 0 ? (
                      <p className="text-sm text-gray-400">No students enrolled yet.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {students.map((student) => (
                          <div
                            key={student.id}
                            className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200"
                          >
                            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                              {(student.firstName?.[0] || student.email?.[0] || '?').toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {student.firstName} {student.lastName}
                              </p>
                              <p className="text-xs text-gray-500 truncate">{student.email}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TeacherGroups;
