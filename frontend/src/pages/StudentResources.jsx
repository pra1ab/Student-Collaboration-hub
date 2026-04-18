import { useState, useEffect } from 'react';
import apiClient from '../services/apiClient';
import PdfViewerModal from '../components/resources/PdfViewerModal';

export default function StudentResources() {
    const [groups, setGroups] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showPdfModal, setShowPdfModal] = useState(false);
    const [selectedResourceForPdf, setSelectedResourceForPdf] = useState(null);

    useEffect(() => {
        fetchStudentGroups();
    }, []);

    useEffect(() => {
        if (selectedGroup) {
            fetchGroupResources(selectedGroup.id);
        }
    }, [selectedGroup]);

    const fetchStudentGroups = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/student/groups');
            setGroups(response.data);
            if (response.data.length > 0) {
                setSelectedGroup(response.data[0]);
            }
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load groups');
            console.error('Error fetching groups:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchGroupResources = async (groupId) => {
        try {
            const response = await apiClient.get(`/student/groups/${groupId}/resources`);
            setResources(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load resources');
            console.error('Error fetching resources:', err);
        }
    };

    const handleDownloadResource = async (resourceId, title) => {
        try {
            const response = await apiClient.get(`/student/resources/${resourceId}/download`, {
                responseType: 'blob'
            });
            
            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${title}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentElement.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError('Failed to download resource. You may not have access to this file.');
            console.error('Error downloading resource:', err);
        }
    };

    const handleViewPdf = (resource) => {
        setSelectedResourceForPdf(resource);
        setShowPdfModal(true);
    };

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Loading...</div>;
    }

    if (groups.length === 0) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">My Resources</h1>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                    <p className="text-gray-700">You haven't been assigned to any groups yet.</p>
                    <p className="text-gray-500 text-sm mt-2">Contact your administrator to join a group.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">My Resources</h1>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div>
                    <h2 className="text-lg font-bold text-gray-900 mb-4">My Groups</h2>
                    <div className="space-y-2">
                        {groups.map(group => (
                            <button
                                key={group.id}
                                onClick={() => setSelectedGroup(group)}
                                className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${
                                    selectedGroup?.id === group.id
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                                }`}
                            >
                                <div>{group.name}</div>
                                <div className="text-xs opacity-75 mt-1">by {group.teacherName}</div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-3">
                    {selectedGroup && (
                        <>
                            <div className="mb-6 p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                    {selectedGroup.name}
                                </h2>
                                <p className="text-gray-600">
                                    Instructor: <span className="font-medium">{selectedGroup.teacherName}</span>
                                </p>
                                {selectedGroup.description && (
                                    <p className="text-gray-600 mt-3">{selectedGroup.description}</p>
                                )}
                            </div>

                            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                                <div className="p-6 border-b border-gray-200">
                                    <h3 className="text-lg font-bold text-gray-900">
                                        Resources ({resources.length})
                                    </h3>
                                </div>

                                {resources.length > 0 ? (
                                    <div className="divide-y divide-gray-200">
                                        {resources.map(resource => (
                                            <div key={resource.id} className="p-6 hover:bg-gray-50">
                                                <div className="flex items-start justify-between mb-2">
                                                    <h4 className="text-lg font-semibold text-gray-900 flex-1">
                                                        {resource.title}
                                                    </h4>
                                                    <span className="ml-4 inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                                                        {resource.fileType?.toUpperCase() || 'File'}
                                                    </span>
                                                </div>

                                                {resource.description && (
                                                    <p className="text-gray-600 text-sm mb-3">
                                                        {resource.description}
                                                    </p>
                                                )}

                                                <div className="flex justify-between items-center text-xs text-gray-500 mb-3">
                                                    <span>
                                                        Uploaded by: {resource.uploadedByName}
                                                    </span>
                                                    <span>
                                                        {new Date(resource.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>

                                                {resource.fileUrl && (
                                                    <div className="flex gap-2 mt-3">
                                                        <button
                                                            onClick={() => handleViewPdf(resource)}
                                                            className="inline-block text-blue-600 hover:text-blue-700 text-sm font-medium bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors"
                                                        >
                                                            👁 View PDF
                                                        </button>
                                                        <button
                                                            onClick={() => handleDownloadResource(resource.id, resource.title)}
                                                            className="inline-block text-green-600 hover:text-green-700 text-sm font-medium bg-green-50 hover:bg-green-100 px-4 py-2 rounded-lg transition-colors"
                                                        >
                                                            ⬇ Download
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-6 text-center text-gray-500">
                                        <p>No resources have been shared in this group yet.</p>
                                        <p className="text-sm mt-2">Check back later for updated content from your instructor.</p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* PDF Viewer Modal */}
            {selectedResourceForPdf && (
                <PdfViewerModal
                    resourceId={selectedResourceForPdf.id}
                    title={selectedResourceForPdf.title}
                    resourceType="group"
                    userType="student"
                    onClose={() => {
                        setShowPdfModal(false);
                        setSelectedResourceForPdf(null);
                    }}
                />
            )}
        </div>
    );
}
