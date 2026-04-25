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
  StarIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import apiClient from '../services/apiClient';
import taskService from '../services/taskService';

const fmtShort = (d) => (d ? new Date(d).toLocaleDateString(undefined, { dateStyle: 'short' }) : '');

const getDueBadge = (d) => {
  if (!d) return null;
  const diff = Math.ceil((new Date(d) - new Date()) / 86400000);
  if (diff < 0)  return { label: 'Overdue', cls: 'text-red-600 bg-red-50' };
  if (diff === 0) return { label: 'Due today', cls: 'text-red-500 bg-amber-50' };
  if (diff === 1) return { label: 'Due tomorrow', cls: 'text-amber-600 bg-amber-50' };
  return { label: `Due ${fmtShort(d)}`, cls: 'text-gray-500 bg-gray-100' };
};

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [resources, setResources]         = useState([]);
  const [groups, setGroups]               = useState([]);
  const [tasks, setTasks]                 = useState([]);
  const [submissions, setSubmissions]     = useState({});
  const [loadingResources, setLoadingResources] = useState(true);
  const [loadingGroups, setLoadingGroups]       = useState(true);
  const [loadingTasks, setLoadingTasks]         = useState(true);

  useEffect(() => {
    let cancelled = false;

    apiClient.get('/student/groups')
      .then(async (res) => {
        const g = Array.isArray(res.data) ? res.data : [];
        if (!cancelled) { setGroups(g); setLoadingGroups(false); }
        if (g.length > 0) {
          const perGroup = await Promise.all(
            g.map((gr) =>
              apiClient.get(`/student/groups/${gr.id}/resources`)
                .then((r) => (Array.isArray(r.data) ? r.data : []))
                .catch(() => [])
            )
          );
          if (!cancelled) setResources(perGroup.flat());
        }
        if (!cancelled) setLoadingResources(false);
      })
      .catch(() => {
        if (!cancelled) { setGroups([]); setLoadingGroups(false); setLoadingResources(false); }
      });

    Promise.all([taskService.getStudentTasks(), taskService.getStudentSubmissions()])
      .then(([tList, sList]) => {
        if (cancelled) return;
        setTasks(Array.isArray(tList) ? tList : []);
        const map = {};
        if (Array.isArray(sList)) sList.forEach((s) => { map[s.taskId] = s; });
        setSubmissions(map);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoadingTasks(false); });

    return () => { cancelled = true; };
  }, []);

  const displayName = user?.firstName || user?.username || 'there';

  const pendingTasks  = tasks.filter((t) => !submissions[t.id]);
  const gradedTasks   = tasks.filter((t) => submissions[t.id]?.status === 'GRADED');
  const recentResources = resources.slice(0, 4);
  const urgentTasks   = pendingTasks
    .filter((t) => t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);

  return (
    <div className="min-h-full bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-teal-600 via-emerald-600 to-teal-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm flex-shrink-0">
                <AcademicCapIcon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-teal-100 text-sm font-medium">My Learning</p>
                <h1 className="text-2xl sm:text-3xl font-bold">Hi, {displayName}!</h1>
                <p className="text-teal-100/90 text-sm mt-1">
                  {loadingGroups
                    ? 'Loading…'
                    : groups.length > 0
                    ? `Enrolled in ${groups.length} group${groups.length !== 1 ? 's' : ''}`
                    : 'Not added to any groups yet'}
                </p>
              </div>
            </div>
            <div className="absolute top-4 right-4 sm:right-8 opacity-10 pointer-events-none">
              <SparklesIcon className="w-24 h-24 text-white" />
            </div>
          </div>

          {/* Mini stats */}
          {!loadingTasks && tasks.length > 0 && (
            <div className="flex gap-6 mt-6 pt-6 border-t border-white/20">
              <div>
                <p className="text-2xl font-bold">{tasks.length}</p>
                <p className="text-teal-200 text-xs mt-0.5">Tasks total</p>
              </div>
              <div className="w-px bg-white/20" />
              <div>
                <p className="text-2xl font-bold text-amber-300">{pendingTasks.length}</p>
                <p className="text-teal-200 text-xs mt-0.5">Pending</p>
              </div>
              <div className="w-px bg-white/20" />
              <div>
                <p className="text-2xl font-bold text-green-300">{gradedTasks.length}</p>
                <p className="text-teal-200 text-xs mt-0.5">Graded</p>
              </div>
              <div className="w-px bg-white/20" />
              <div>
                <p className="text-2xl font-bold">{resources.length}</p>
                <p className="text-teal-200 text-xs mt-0.5">Resources</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick access cards */}
        <section className="mb-10">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Quick access</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link to="/dashboard/resources"
              className="group flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border-2 border-teal-100 hover:border-teal-300 hover:shadow-md shadow-sm transition-all">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                <DocumentTextIcon className="w-6 h-6" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-900 text-sm">Resources</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {loadingResources ? '…' : `${resources.length} file${resources.length !== 1 ? 's' : ''}`}
                </p>
              </div>
            </Link>

            <Link to="/dashboard/tasks"
              className="group flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border-2 border-violet-100 hover:border-violet-300 hover:shadow-md shadow-sm transition-all relative">
              {!loadingTasks && pendingTasks.length > 0 && (
                <span className="absolute top-3 right-3 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {pendingTasks.length}
                </span>
              )}
              <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center group-hover:bg-violet-100 transition-colors">
                <ClipboardDocumentCheckIcon className="w-6 h-6" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-900 text-sm">Tasks</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {loadingTasks ? '…' : `${pendingTasks.length} pending`}
                </p>
              </div>
            </Link>

            <Link to="/dashboard/groups"
              className="group flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border-2 border-amber-100 hover:border-amber-300 hover:shadow-md shadow-sm transition-all">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                <UserGroupIcon className="w-6 h-6" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-900 text-sm">My Groups</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {loadingGroups ? '…' : `${groups.length} group${groups.length !== 1 ? 's' : ''}`}
                </p>
              </div>
            </Link>

            <Link to="/dashboard/whiteboard"
              className="group flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border-2 border-indigo-100 hover:border-indigo-300 hover:shadow-md shadow-sm transition-all">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                <PencilSquareIcon className="w-6 h-6" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-900 text-sm">Whiteboard</p>
                <p className="text-xs text-gray-500 mt-0.5">Shared canvas</p>
              </div>
            </Link>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — Pending tasks */}
          <div className="lg:col-span-2 space-y-8">
            {/* Urgent/upcoming tasks */}
            {!loadingTasks && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-gray-700">
                    {pendingTasks.length > 0 ? 'Pending Tasks' : 'Tasks'}
                  </h2>
                  <Link to="/dashboard/tasks"
                    className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1">
                    View all <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>

                {tasks.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                    <ClipboardDocumentCheckIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">No tasks assigned yet</p>
                  </div>
                ) : pendingTasks.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-green-100 p-6 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircleIcon className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">All caught up!</p>
                      <p className="text-sm text-gray-500 mt-0.5">All {tasks.length} tasks submitted.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingTasks.slice(0, 4).map((task) => {
                      const due = getDueBadge(task.dueDate);
                      return (
                        <Link
                          key={task.id}
                          to="/dashboard/tasks"
                          className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:border-violet-200 hover:shadow-sm transition-all"
                        >
                          <div className="w-9 h-9 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center flex-shrink-0">
                            <ClipboardDocumentCheckIcon className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate text-sm">{task.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{task.groupName}</p>
                          </div>
                          {due && (
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${due.cls}`}>
                              {due.label}
                            </span>
                          )}
                          <ArrowRightIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        </Link>
                      );
                    })}
                    {pendingTasks.length > 4 && (
                      <Link to="/dashboard/tasks"
                        className="block text-center text-sm text-violet-600 hover:text-violet-700 font-medium py-2">
                        +{pendingTasks.length - 4} more tasks
                      </Link>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Recent resources */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-gray-700">Recent Resources</h2>
                {resources.length > 0 && (
                  <Link to="/dashboard/resources"
                    className="text-sm font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1">
                    View all <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                )}
              </div>

              {loadingResources ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center text-gray-400 text-sm">
                  Loading resources…
                </div>
              ) : recentResources.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {recentResources.map((r) => (
                    <Link key={r.id} to="/dashboard/resources"
                      className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 hover:border-teal-200 hover:shadow-sm transition-all group">
                      <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0 group-hover:bg-teal-100 transition-colors">
                        <BookOpenIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate text-sm">{r.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                          <ClockIcon className="w-3 h-3" />
                          {fmtShort(r.createdAt)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                  <DocumentTextIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No resources yet</p>
                  <p className="text-xs text-gray-400 mt-1">Your teacher will share files here.</p>
                </div>
              )}
            </section>
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            {/* My Groups */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-gray-700">My Groups</h2>
                <Link to="/dashboard/groups"
                  className="text-sm font-medium text-amber-600 hover:text-amber-700 flex items-center gap-1">
                  View all <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
              {loadingGroups ? (
                <div className="text-center py-6 text-gray-400 text-sm">Loading…</div>
              ) : groups.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
                  <UserGroupIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">No groups yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {groups.slice(0, 4).map((g) => (
                    <Link key={g.id} to="/dashboard/groups"
                      className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:border-amber-200 transition-all">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        {g.name[0].toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate text-sm">{g.name}</p>
                        <p className="text-xs text-gray-400">by {g.teacherName}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Graded work */}
            {!loadingTasks && gradedTasks.length > 0 && (
              <section>
                <h2 className="text-base font-semibold text-gray-700 mb-4">Recent Grades</h2>
                <div className="space-y-2">
                  {gradedTasks.slice(0, 3).map((task) => {
                    const sub = submissions[task.id];
                    return (
                      <Link key={task.id} to="/dashboard/tasks"
                        className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:border-green-200 transition-all">
                        <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
                          <StarIcon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate text-sm">{task.title}</p>
                          {sub?.score != null && (
                            <p className="text-xs text-green-600 font-semibold mt-0.5">
                              {sub.score} / {task.maxScore} pts
                            </p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Quick links */}
            <section>
              <h2 className="text-base font-semibold text-gray-700 mb-3">Quick links</h2>
              <div className="flex flex-col gap-2">
                {[
                  { to: '/dashboard/resources', icon: DocumentTextIcon, label: 'My resources', cls: 'text-teal-700 bg-teal-50 hover:bg-teal-100' },
                  { to: '/dashboard/tasks',     icon: ClipboardDocumentCheckIcon, label: 'My tasks', cls: 'text-violet-700 bg-violet-50 hover:bg-violet-100' },
                  { to: '/dashboard/groups',    icon: UserGroupIcon, label: 'My groups', cls: 'text-amber-700 bg-amber-50 hover:bg-amber-100' },
                  { to: '/dashboard/whiteboard',icon: PencilSquareIcon, label: 'Whiteboard', cls: 'text-indigo-700 bg-indigo-50 hover:bg-indigo-100' },
                ].map(({ to, icon: Icon, label, cls }) => (
                  <Link key={to} to={to}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-colors ${cls}`}>
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
