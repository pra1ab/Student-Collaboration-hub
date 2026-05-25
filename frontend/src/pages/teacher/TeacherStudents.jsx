import { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  AcademicCapIcon,
  EnvelopeIcon,
  UserGroupIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import teacherService from '../../services/teacherService';

const TeacherStudents = () => {
  const [groupsWithStudents, setGroupsWithStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    teacherService
      .getGroups()
      .then((data) => setGroupsWithStudents(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load students'))
      .finally(() => setLoading(false));
  }, []);

  // Collect unique students across all groups with group membership info
  const studentMap = new Map();
  for (const group of groupsWithStudents) {
    for (const student of group.students || []) {
      if (!studentMap.has(student.id)) {
        studentMap.set(student.id, { ...student, groups: [] });
      }
      studentMap.get(student.id).groups.push(group.name);
    }
  }
  const allStudents = Array.from(studentMap.values());

  const filtered = allStudents.filter((s) => {
    const name = [s.firstName, s.lastName].filter(Boolean).join(' ');
    const q = searchQuery.toLowerCase();
    return (
      name.toLowerCase().includes(q) ||
      (s.email && s.email.toLowerCase().includes(q))
    );
  });

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading students…</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Students</h1>
        <p className="text-gray-600 mt-1">Students enrolled in your assigned groups.</p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3">
        <InformationCircleIcon className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700">
          Student group membership is managed by your administrator. You can share resources,
          open the whiteboard, and start video calls to interact with your students.
        </p>
      </div>

      {allStudents.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6 p-4">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search students by name or email…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <AcademicCapIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">
            {allStudents.length === 0 ? 'No students in your groups yet.' : 'No students match your search.'}
          </p>
          {allStudents.length === 0 && (
            <p className="text-sm text-gray-400 mt-2">
              An administrator will add students to your groups.
            </p>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Groups
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-purple-600 font-semibold text-sm">
                            {(student.firstName?.[0] || student.email?.[0] || '?').toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-gray-900">
                          {student.firstName} {student.lastName}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <EnvelopeIcon className="h-4 w-4 flex-shrink-0" />
                        {student.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {student.groups.map((g) => (
                          <span
                            key={g}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded-full"
                          >
                            <UserGroupIcon className="h-3 w-3" />
                            {g}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3 border-t border-gray-100 text-xs text-gray-500">
            {filtered.length} student{filtered.length !== 1 ? 's' : ''} across {groupsWithStudents.length} group{groupsWithStudents.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherStudents;
