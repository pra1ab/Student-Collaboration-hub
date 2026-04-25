import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ClipboardDocumentCheckIcon,
  PlusIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  UserCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  XMarkIcon,
  PencilIcon,
  TrashIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import taskService from '../../services/taskService';
import teacherService from '../../services/teacherService';

const STATUS_STYLES = {
  SUBMITTED: 'bg-blue-50 text-blue-700',
  GRADED: 'bg-green-50 text-green-700',
  RETURNED: 'bg-amber-50 text-amber-700',
};

const formatDate = (d) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';

function PdfViewer({ submissionId, role, title, onClose }) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loadingPdf, setLoadingPdf] = useState(true);
  const [pdfError, setPdfError] = useState('');

  useEffect(() => {
    let objectUrl = null;
    setLoadingPdf(true);
    setPdfError('');
    taskService.getSubmissionFileBlob(submissionId, role)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch(() => setPdfError('Could not load PDF. Please try again.'))
      .finally(() => setLoadingPdf(false));
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [submissionId, role]);

  const handleClose = () => {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={handleClose}>
      <div
        className="bg-white rounded-xl shadow-xl flex flex-col w-full max-w-4xl max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <span className="text-base font-semibold text-gray-900 truncate">{title || 'Submission PDF'}</span>
          <button onClick={handleClose} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 min-h-0 flex items-center justify-center p-4">
          {loadingPdf && <p className="text-gray-500 text-sm">Loading PDF…</p>}
          {pdfError && <p className="text-red-600 text-sm">{pdfError}</p>}
          {blobUrl && !pdfError && (
            <iframe src={blobUrl} title={title} className="w-full h-[75vh] rounded-lg border border-gray-200" />
          )}
        </div>
      </div>
    </div>
  );
}

const formatDueDate = (d) => {
  if (!d) return null;
  const due = new Date(d);
  const now = new Date();
  const diffMs = due - now;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Overdue', color: 'text-red-600' };
  if (diffDays === 0) return { label: 'Due today', color: 'text-red-500' };
  if (diffDays === 1) return { label: 'Due tomorrow', color: 'text-amber-600' };
  return { label: `Due ${formatDate(d)}`, color: 'text-gray-500' };
};

function DateTimePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [datePart, setDatePart] = useState('');
  const [timePart, setTimePart] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (value) {
      const [d, t] = value.split('T');
      setDatePart(d || '');
      setTimePart(t ? t.slice(0, 5) : '');
    } else {
      setDatePart('');
      setTimePart('');
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const commit = (d, t) => {
    if (d && t) {
      onChange(`${d}T${t}`);
      setOpen(false);
    } else {
      onChange(d && t ? `${d}T${t}` : '');
    }
  };

  const handleDateChange = (d) => {
    setDatePart(d);
    commit(d, timePart);
  };

  const handleTimeChange = (t) => {
    setTimePart(t);
    commit(datePart, t);
  };

  const display = value
    ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    : null;

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-2 border border-gray-300 rounded-lg bg-white hover:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-left transition-colors"
      >
        <span className={`text-sm ${display ? 'text-gray-900' : 'text-gray-400'}`}>
          {display || 'Select date & time…'}
        </span>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => { e.stopPropagation(); onChange(''); setDatePart(''); setTimePart(''); }}
              onKeyDown={(e) => e.key === 'Enter' && (e.stopPropagation(), onChange(''), setDatePart(''), setTimePart(''))}
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <XMarkIcon className="h-4 w-4" />
            </span>
          )}
          <CalendarDaysIcon className="h-4 w-4 text-gray-400" />
        </div>
      </button>

      {open && (
        <div className="absolute z-20 top-full left-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-full min-w-[260px]">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Due Date &amp; Time
          </p>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
              <input
                type="date"
                value={datePart}
                min={today}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Time</label>
              <input
                type="time"
                value={timePart}
                onChange={(e) => handleTimeChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <p className="text-xs text-gray-400 pt-0.5">
              {!datePart && !timePart && 'Pick a date, then a time.'}
              {datePart && !timePart && 'Now pick a time — it will close automatically.'}
              {!datePart && timePart && 'Now pick a date — it will close automatically.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TeacherTasks() {
  const [tasks, setTasks] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' | 'submissions'
  const [selectedTask, setSelectedTask] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', groupId: '', dueDate: '', maxScore: 100 });
  const [saving, setSaving] = useState(false);

  const [gradingId, setGradingId] = useState(null);
  const [gradeForm, setGradeForm] = useState({ score: '', feedback: '' });
  const [pdfView, setPdfView] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [t, g] = await Promise.all([taskService.getTeacherTasks(), teacherService.getGroups()]);
      setTasks(Array.isArray(t) ? t : []);
      setGroups(Array.isArray(g) ? g : []);
    } catch {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openSubmissions = async (task) => {
    setSelectedTask(task);
    setActiveTab('submissions');
    setLoadingSubs(true);
    try {
      const subs = await taskService.getTaskSubmissions(task.id);
      setSubmissions(Array.isArray(subs) ? subs : []);
    } catch {
      setSubmissions([]);
    } finally {
      setLoadingSubs(false);
    }
  };

  const openCreate = () => {
    setEditingTask(null);
    setForm({ title: '', description: '', groupId: groups[0]?.id || '', dueDate: '', maxScore: 100 });
    setShowForm(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      groupId: task.groupId,
      dueDate: task.dueDate ? task.dueDate.slice(0, 16) : '',
      maxScore: task.maxScore,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        description: form.description || null,
        groupId: Number(form.groupId),
        dueDate: form.dueDate || null,
        maxScore: Number(form.maxScore),
      };
      if (editingTask) {
        await taskService.updateTask(editingTask.id, payload);
      } else {
        await taskService.createTask(payload);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task? All submissions will be lost.')) return;
    try {
      await taskService.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      if (selectedTask?.id === taskId) {
        setSelectedTask(null);
        setActiveTab('tasks');
      }
    } catch {
      setError('Failed to delete task');
    }
  };

  const handleGrade = async (submissionId) => {
    try {
      const updated = await taskService.gradeSubmission(submissionId, {
        score: gradeForm.score !== '' ? Number(gradeForm.score) : null,
        feedback: gradeForm.feedback || null,
      });
      setSubmissions((prev) => prev.map((s) => (s.id === submissionId ? updated : s)));
      setGradingId(null);
    } catch {
      setError('Failed to save grade');
    }
  };

  const startGrading = (sub) => {
    setGradingId(sub.id);
    setGradeForm({ score: sub.score ?? '', feedback: sub.feedback || '' });
  };

  const openPdf = (submissionId, studentName) => {
    setPdfView({ submissionId, role: 'teacher', title: `${studentName} — submission` });
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading…</div>;

  return (
    <div className="p-6 lg:p-8">
      {pdfView && (
        <PdfViewer
          submissionId={pdfView.submissionId}
          role={pdfView.role}
          title={pdfView.title}
          onClose={() => setPdfView(null)}
        />
      )}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-600 mt-1">Create assignments and review student submissions.</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium text-sm"
        >
          <PlusIcon className="h-4 w-4" />
          New Task
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')}><XMarkIcon className="h-4 w-4" /></button>
        </div>
      )}

      {/* Create / Edit form */}
      {showForm && (
        <div className="mb-8 p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Chapter 3 Review Questions"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description / Instructions</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  rows={4}
                  placeholder="Describe what students need to do…"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Group *</label>
                <select
                  required
                  value={form.groupId}
                  onChange={(e) => setForm((p) => ({ ...p, groupId: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select group…</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Score</label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={form.maxScore}
                  onChange={(e) => setForm((p) => ({ ...p, maxScore: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date (optional)</label>
                <DateTimePicker
                  value={form.dueDate}
                  onChange={(v) => setForm((p) => ({ ...p, dueDate: v }))}
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-medium"
              >
                {saving ? 'Saving…' : editingTask ? 'Update Task' : 'Create Task'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1 w-fit">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'tasks' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          All Tasks ({tasks.length})
        </button>
        {selectedTask && (
          <button
            onClick={() => setActiveTab('submissions')}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'submissions' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Submissions — {selectedTask.title}
          </button>
        )}
      </div>

      {/* Tasks list */}
      {activeTab === 'tasks' && (
        <>
          {tasks.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <ClipboardDocumentCheckIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">No tasks yet</p>
              <p className="text-sm text-gray-400 mt-1">Create your first task to assign work to students.</p>
              <button
                onClick={openCreate}
                className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium text-sm"
              >
                Create Task
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => {
                const due = formatDueDate(task.dueDate);
                return (
                  <div key={task.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-semibold text-gray-900">{task.title}</h3>
                          <span className="text-xs bg-purple-50 text-purple-700 px-2.5 py-0.5 rounded-full font-medium">
                            {task.groupName}
                          </span>
                        </div>
                        {task.description && (
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          {due && (
                            <span className={`flex items-center gap-1 ${due.color}`}>
                              <ClockIcon className="h-3.5 w-3.5" />
                              {due.label}
                            </span>
                          )}
                          <span>Max: {task.maxScore} pts</span>
                          <span className="flex items-center gap-1">
                            <CheckCircleIcon className="h-3.5 w-3.5" />
                            {task.submissionCount} submission{task.submissionCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => openSubmissions(task)}
                          className="px-3 py-1.5 text-sm bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 font-medium"
                        >
                          View Submissions
                        </button>
                        <button
                          onClick={() => openEdit(task)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(task.id)}
                          className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Submissions view */}
      {activeTab === 'submissions' && selectedTask && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{selectedTask.title}</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {selectedTask.groupName} · Max {selectedTask.maxScore} pts
              </p>
            </div>
            <button
              onClick={() => { setActiveTab('tasks'); setSelectedTask(null); }}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
            >
              <XMarkIcon className="h-4 w-4" /> Close
            </button>
          </div>

          {loadingSubs ? (
            <div className="text-center py-12 text-gray-500">Loading submissions…</div>
          ) : submissions.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <UserCircleIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No submissions yet</p>
              <p className="text-sm text-gray-400 mt-1">Students haven't submitted work for this task.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => (
                <div key={sub.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                        {(sub.studentFirstName?.[0] || '?').toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {sub.studentFirstName} {sub.studentLastName}
                        </p>
                        <p className="text-xs text-gray-500">{sub.studentEmail}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_STYLES[sub.status] || 'bg-gray-100 text-gray-600'}`}>
                        {sub.status}
                      </span>
                      {sub.score != null && (
                        <span className="text-sm font-semibold text-gray-900">
                          {sub.score}/{selectedTask.maxScore}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">{formatDate(sub.submittedAt)}</span>
                    </div>
                  </div>

                  {/* Submission content */}
                  {sub.content && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-3">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{sub.content}</p>
                    </div>
                  )}

                  {/* PDF attachment */}
                  {sub.hasFile && (
                    <button
                      onClick={() => openPdf(sub.id, `${sub.studentFirstName} ${sub.studentLastName}`)}
                      className="flex items-center gap-2 px-3 py-2 mb-4 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg hover:bg-purple-100 text-sm font-medium transition-colors"
                    >
                      <DocumentTextIcon className="h-4 w-4" />
                      View Submitted PDF
                    </button>
                  )}

                  {/* Existing feedback */}
                  {sub.feedback && gradingId !== sub.id && (
                    <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 mb-4">
                      <p className="text-xs font-medium text-amber-700 mb-1">Your feedback</p>
                      <p className="text-sm text-gray-700">{sub.feedback}</p>
                    </div>
                  )}

                  {/* Grade form */}
                  {gradingId === sub.id ? (
                    <div className="border border-purple-200 rounded-lg p-4 bg-purple-50 space-y-3">
                      <div className="flex gap-3">
                        <div className="w-32">
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Score (/ {selectedTask.maxScore})
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={selectedTask.maxScore}
                            value={gradeForm.score}
                            onChange={(e) => setGradeForm((p) => ({ ...p, score: e.target.value }))}
                            className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Feedback</label>
                        <textarea
                          rows={3}
                          value={gradeForm.feedback}
                          onChange={(e) => setGradeForm((p) => ({ ...p, feedback: e.target.value }))}
                          placeholder="Write feedback for the student…"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleGrade(sub.id)}
                          className="px-4 py-1.5 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700"
                        >
                          Save Grade
                        </button>
                        <button
                          onClick={() => setGradingId(null)}
                          className="px-4 py-1.5 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => startGrading(sub)}
                      className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                    >
                      {sub.status === 'GRADED' ? 'Edit Grade' : 'Grade & Feedback'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
