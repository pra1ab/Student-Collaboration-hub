import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ClipboardDocumentCheckIcon,
  ClockIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PaperAirplaneIcon,
  StarIcon,
  DocumentArrowUpIcon,
  DocumentTextIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import taskService from '../services/taskService';

const STATUS_META = {
  SUBMITTED: { badge: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Submitted', dot: 'bg-blue-500' },
  GRADED:    { badge: 'bg-green-50 text-green-700 border-green-200', label: 'Graded', dot: 'bg-green-500' },
  RETURNED:  { badge: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Returned', dot: 'bg-amber-500' },
};

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';

const getDueInfo = (d) => {
  if (!d) return null;
  const diffDays = Math.ceil((new Date(d) - new Date()) / 86400000);
  if (diffDays < 0)  return { label: 'Overdue', cls: 'text-red-600 bg-red-50 border-red-200' };
  if (diffDays === 0) return { label: 'Due today', cls: 'text-red-500 bg-red-50 border-red-200' };
  if (diffDays === 1) return { label: 'Due tomorrow', cls: 'text-amber-600 bg-amber-50 border-amber-200' };
  return {
    label: `Due ${new Date(d).toLocaleDateString(undefined, { dateStyle: 'medium' })}`,
    cls: 'text-gray-600 bg-gray-50 border-gray-200',
  };
};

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

export default function StudentTasks() {
  const [tasks, setTasks]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [submissions, setSubmissions] = useState({}); // taskId → submission
  const [submitting, setSubmitting] = useState(null);
  const [formState, setFormState]   = useState({}); // taskId → { content, file }
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');
  const [pdfView, setPdfView]       = useState(null); // { url, title }
  const fileInputRefs               = useRef({});

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [taskList, subList] = await Promise.all([
        taskService.getStudentTasks(),
        taskService.getStudentSubmissions(),
      ]);
      setTasks(Array.isArray(taskList) ? taskList : []);
      const map = {};
      if (Array.isArray(subList)) subList.forEach((s) => { map[s.taskId] = s; });
      setSubmissions(map);
    } catch {
      setError('Failed to load tasks. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggle = (id) => setExpandedId((p) => (p === id ? null : id));

  const getForm = (taskId) => formState[taskId] || { content: '', file: null };
  const setForm = (taskId, patch) =>
    setFormState((p) => ({ ...p, [taskId]: { ...getForm(taskId), ...patch } }));

  const handleFileChange = (taskId, e) => {
    const f = e.target.files?.[0] || null;
    setForm(taskId, { file: f });
  };

  const clearFile = (taskId) => {
    setForm(taskId, { file: null });
    if (fileInputRefs.current[taskId]) fileInputRefs.current[taskId].value = '';
  };

  const handleSubmit = async (taskId) => {
    const { content, file } = getForm(taskId);
    if (!content?.trim() && !file) {
      setError('Add some text or attach a PDF before submitting.');
      return;
    }
    setSubmitting(taskId);
    setError('');
    try {
      const sub = await taskService.submitTask(taskId, { content: content?.trim() || null, file });
      setSubmissions((p) => ({ ...p, [taskId]: sub }));
      setFormState((p) => ({ ...p, [taskId]: { content: '', file: null } }));
      if (fileInputRefs.current[taskId]) fileInputRefs.current[taskId].value = '';
      setSuccess('Submitted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to submit. Please try again.');
    } finally {
      setSubmitting(null);
    }
  };

  const openPdf = (submissionId, title, role = 'student') => {
    setPdfView({ submissionId, role, title });
  };

  const pending   = tasks.filter((t) => !submissions[t.id]);
  const submitted = tasks.filter((t) => submissions[t.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Loading tasks…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gray-50">
      {pdfView && (
        <PdfViewer
          submissionId={pdfView.submissionId}
          role={pdfView.role}
          title={pdfView.title}
          onClose={() => setPdfView(null)}
        />
      )}

      {/* Hero */}
      <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-violet-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm flex-shrink-0">
              <ClipboardDocumentCheckIcon className="w-8 h-8" />
            </div>
            <div>
              <p className="text-violet-200 text-sm font-medium">Assignments</p>
              <h1 className="text-2xl sm:text-3xl font-bold">My Tasks</h1>
            </div>
          </div>

          {/* Stats row */}
          <div className="flex gap-6 mt-6">
            <div className="text-center">
              <p className="text-2xl font-bold">{tasks.length}</p>
              <p className="text-violet-200 text-xs mt-0.5">Total</p>
            </div>
            <div className="w-px bg-white/20" />
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-300">{pending.length}</p>
              <p className="text-violet-200 text-xs mt-0.5">Pending</p>
            </div>
            <div className="w-px bg-white/20" />
            <div className="text-center">
              <p className="text-2xl font-bold text-green-300">{submitted.length}</p>
              <p className="text-violet-200 text-xs mt-0.5">Submitted</p>
            </div>
            <div className="w-px bg-white/20" />
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-200">
                {submitted.filter((t) => submissions[t.id]?.status === 'GRADED').length}
              </p>
              <p className="text-violet-200 text-xs mt-0.5">Graded</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex justify-between items-start gap-3">
            <span>{error}</span>
            <button onClick={() => setError('')} className="flex-shrink-0"><XMarkIcon className="h-4 w-4" /></button>
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-center gap-2">
            <CheckCircleIcon className="h-5 w-5 flex-shrink-0" />
            {success}
          </div>
        )}

        {tasks.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ClipboardDocumentCheckIcon className="h-9 w-9 text-violet-300" />
            </div>
            <p className="text-gray-700 font-semibold">No tasks assigned yet</p>
            <p className="text-sm text-gray-400 mt-1 max-w-xs mx-auto">
              Your teacher will assign tasks here when they're ready.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => {
              const sub        = submissions[task.id];
              const isExpanded = expandedId === task.id;
              const due        = getDueInfo(task.dueDate);
              const meta       = sub ? STATUS_META[sub.status] : null;
              const { content, file } = getForm(task.id);

              return (
                <div
                  key={task.id}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
                >
                  {/* Header row */}
                  <button
                    className="w-full text-left px-6 py-5 flex items-start justify-between gap-4 hover:bg-gray-50 transition-colors"
                    onClick={() => toggle(task.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        {/* Status dot */}
                        {meta ? (
                          <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${meta.badge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                            {meta.label}
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border border-violet-200 bg-violet-50 text-violet-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                            Pending
                          </span>
                        )}
                        <span className="text-xs bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full border border-purple-100">
                          {task.groupName}
                        </span>
                        {sub?.score != null && (
                          <span className="flex items-center gap-1 text-xs font-bold text-green-700 bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
                            <StarIcon className="h-3.5 w-3.5" />
                            {sub.score}/{task.maxScore}
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-900 text-base leading-snug">{task.title}</h3>
                      <div className="flex flex-wrap gap-3 mt-1.5">
                        {due && (
                          <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${due.cls}`}>
                            <ClockIcon className="h-3 w-3" />
                            {due.label}
                          </span>
                        )}
                        <span className="text-xs text-gray-400">Max {task.maxScore} pts</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 mt-1">
                      {isExpanded
                        ? <ChevronUpIcon className="h-5 w-5 text-gray-400" />
                        : <ChevronDownIcon className="h-5 w-5 text-gray-400" />}
                    </div>
                  </button>

                  {/* Expanded panel */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 divide-y divide-gray-100">
                      {/* Instructions */}
                      {task.description && (
                        <div className="px-6 py-5">
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
                            Instructions
                          </p>
                          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                            {task.description}
                          </p>
                        </div>
                      )}

                      {/* Existing submission display */}
                      {sub && (
                        <div className="px-6 py-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                              <CheckCircleIcon className="h-4 w-4 text-green-500" />
                              Your Submission
                            </p>
                            <span className="text-xs text-gray-400">{fmtDate(sub.submittedAt)}</span>
                          </div>

                          {sub.content && (
                            <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
                              <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                                {sub.content}
                              </p>
                            </div>
                          )}

                          {sub.hasFile && (
                            <button
                              onClick={() => openPdf(sub.id, `${task.title} — your submission`, 'student')}
                              className="flex items-center gap-2 px-4 py-2.5 bg-violet-50 text-violet-700 border border-violet-200 rounded-xl hover:bg-violet-100 text-sm font-medium transition-colors"
                            >
                              <DocumentTextIcon className="h-4 w-4" />
                              View Submitted PDF
                            </button>
                          )}

                          {/* Feedback / grade */}
                          {sub.feedback && (
                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
                              <p className="text-xs font-semibold text-amber-700 flex items-center gap-1.5">
                                <ChatBubbleLeftRightIcon className="h-4 w-4" />
                                Teacher Feedback
                              </p>
                              <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                                {sub.feedback}
                              </p>
                              {sub.score != null && (
                                <div className="flex items-center gap-2 pt-1">
                                  <StarIcon className="h-4 w-4 text-green-600" />
                                  <span className="text-sm font-bold text-green-700">
                                    {sub.score} / {task.maxScore} points
                                  </span>
                                </div>
                              )}
                            </div>
                          )}

                          {sub.status === 'GRADED' && !sub.feedback && (
                            <div className="flex items-center gap-2 text-sm text-green-700 font-semibold">
                              <StarIcon className="h-4 w-4" />
                              Score: {sub.score} / {task.maxScore}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Submission form — always shown unless graded */}
                      {sub?.status !== 'GRADED' && (
                        <div className="px-6 py-5 space-y-4">
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                            {sub ? 'Update Submission' : 'Submit Your Work'}
                          </p>

                          {/* Text area */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                              Written Answer
                            </label>
                            <textarea
                              rows={5}
                              value={content}
                              onChange={(e) => setForm(task.id, { content: e.target.value })}
                              placeholder="Type your answer or response here…"
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none bg-white transition-colors"
                            />
                          </div>

                          {/* PDF upload */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                              Attach PDF (optional)
                            </label>
                            {file ? (
                              <div className="flex items-center gap-3 p-3 bg-violet-50 border border-violet-200 rounded-xl">
                                <DocumentArrowUpIcon className="h-5 w-5 text-violet-600 flex-shrink-0" />
                                <span className="text-sm text-violet-800 font-medium flex-1 truncate">
                                  {file.name}
                                </span>
                                <span className="text-xs text-violet-600">
                                  {(file.size / 1024 / 1024).toFixed(1)} MB
                                </span>
                                <button
                                  type="button"
                                  onClick={() => clearFile(task.id)}
                                  className="text-violet-500 hover:text-violet-700"
                                >
                                  <XMarkIcon className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-violet-400 hover:bg-violet-50 transition-colors group">
                                <DocumentArrowUpIcon className="h-8 w-8 text-gray-400 group-hover:text-violet-500" />
                                <span className="text-sm text-gray-500 group-hover:text-violet-600 font-medium">
                                  Click to upload a PDF
                                </span>
                                <span className="text-xs text-gray-400">Max 50 MB</span>
                                <input
                                  type="file"
                                  accept=".pdf,application/pdf"
                                  className="hidden"
                                  ref={(el) => { fileInputRefs.current[task.id] = el; }}
                                  onChange={(e) => handleFileChange(task.id, e)}
                                />
                              </label>
                            )}
                          </div>

                          <button
                            onClick={() => handleSubmit(task.id)}
                            disabled={submitting === task.id}
                            className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 disabled:opacity-50 text-sm font-semibold transition-colors shadow-sm"
                          >
                            <PaperAirplaneIcon className="h-4 w-4" />
                            {submitting === task.id ? 'Submitting…' : sub ? 'Resubmit' : 'Submit'}
                          </button>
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
    </div>
  );
}
