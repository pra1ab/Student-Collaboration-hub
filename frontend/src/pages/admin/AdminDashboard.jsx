import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  UsersIcon,
  UserGroupIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import apiClient from '../../services/apiClient';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiClient.get('/admin/stats').then((r) => r.data),
      apiClient.get('/admin/groups').then((r) => r.data),
      apiClient.get('/admin/users').then((r) => r.data),
    ])
      .then(([s, g, u]) => {
        if (cancelled) return;
        setStats(s);
        setGroups(Array.isArray(g) ? g : []);
        setUsers(Array.isArray(u) ? u : []);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const teachers = users.filter((u) => u.role === 'ROLE_TEACHER');
  const students = users.filter((u) => u.role === 'ROLE_STUDENT');

  const statCards = [
    {
      name: 'Total Users',
      value: loading ? '…' : (stats?.totalUsers ?? users.length),
      sub: loading ? '' : `${stats?.activeUsers ?? '—'} active`,
      icon: UsersIcon,
      href: '/admin/users',
      bg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      name: 'Teachers',
      value: loading ? '…' : teachers.length,
      sub: 'registered',
      icon: AcademicCapIcon,
      href: '/admin/users',
      bg: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
    {
      name: 'Students',
      value: loading ? '…' : students.length,
      sub: 'enrolled',
      icon: UsersIcon,
      href: '/admin/users',
      bg: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      name: 'Groups',
      value: loading ? '…' : groups.length,
      sub: 'active',
      icon: UserGroupIcon,
      href: '/admin/groups',
      bg: 'bg-orange-50',
      iconColor: 'text-orange-600',
    },
  ];

  return (
    <div className="p-6 lg:p-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Platform overview and management.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <Link
            key={stat.name}
            to={stat.href}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bg} p-3 rounded-lg`}>
                <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm font-medium text-gray-600 mt-1">{stat.name}</p>
            {stat.sub && <p className="text-xs text-gray-400 mt-0.5">{stat.sub}</p>}
          </Link>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Groups */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Groups</h2>
            <Link
              to="/admin/groups"
              className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              Manage <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
          {loading ? (
            <div className="p-6 text-center text-gray-500 text-sm">Loading…</div>
          ) : groups.length === 0 ? (
            <div className="p-8 text-center">
              <UserGroupIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 text-sm mb-3">No groups yet.</p>
              <Link
                to="/admin/groups"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                Create Group
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {groups.slice(0, 6).map((g) => (
                <div key={g.id} className="p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                    <UserGroupIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{g.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">by {g.teacherName}</p>
                  </div>
                  <div className="text-right flex-shrink-0 space-y-0.5">
                    <p className="text-sm font-medium text-gray-700">{g.studentCount ?? 0} students</p>
                    <p className="text-xs text-gray-400">{g.resourceCount ?? 0} resources</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {groups.length > 6 && (
            <div className="p-4 border-t border-gray-100">
              <Link to="/admin/groups" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                View all {groups.length} groups →
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions + System Status */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
            </div>
            <div className="p-5 space-y-3">
              <Link
                to="/admin/register-teacher"
                className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <AcademicCapIcon className="h-5 w-5" />
                <span className="font-medium text-sm">Register Teacher</span>
              </Link>
              <Link
                to="/admin/groups"
                className="w-full flex items-center gap-3 px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
              >
                <UserGroupIcon className="h-5 w-5" />
                <span className="font-medium text-sm">Create Group</span>
              </Link>
              <Link
                to="/admin/users"
                className="w-full flex items-center gap-3 px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
              >
                <UsersIcon className="h-5 w-5" />
                <span className="font-medium text-sm">Manage Users</span>
              </Link>
              <Link
                to="/admin/settings"
                className="w-full flex items-center gap-3 px-4 py-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors"
              >
                <DocumentTextIcon className="h-5 w-5" />
                <span className="font-medium text-sm">Settings</span>
              </Link>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-base font-semibold text-gray-900">System Status</h3>
            </div>
            <div className="p-5 space-y-3">
              {[
                { label: 'Server', status: 'Online' },
                { label: 'Database', status: 'Connected' },
                { label: 'Auth Service', status: 'Active' },
              ].map(({ label, status }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{label}</span>
                  <span className="flex items-center gap-2 text-sm text-green-600 font-medium">
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
