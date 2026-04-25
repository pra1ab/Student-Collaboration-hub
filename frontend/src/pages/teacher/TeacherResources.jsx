import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import apiClient from '../../services/apiClient';
import PdfViewerModal from '../../components/resources/PdfViewerModal';

export default function TeacherResources() {
    const { user } = useSelector((state) => state.auth);
    const [groups, setGroups] = useState([]);
    const [resources, setResources] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [showPdfModal, setShowPdfModal] = useState(false);
    const [selectedResourceForPdf, setSelectedResourceForPdf] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        file: null,
        fileType: '',
        groupId: ''
    });

    useEffect(() => {
        fetchTeacherGroups();
    }, []);

    useEffect(() => {
        if (selectedGroup) {
            fetchGroupResources(selectedGroup.id);
        }
    }, [selectedGroup]);

    const fetchTeacherGroups = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/teacher/groups');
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
            const response = await apiClient.get(`/teacher/groups/${groupId}/resources`);
            setResources(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load resources');
            console.error('Error fetching resources:', err);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, files } = e.target;
        
        if (type === 'file') {
            setFormData(prev => ({
                ...prev,
                file: files?.[0] || null,
                fileType: files?.[0] ? 'pdf' : ''
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const multipartFormData = new FormData();
            multipartFormData.append('title', formData.title);
            multipartFormData.append('description', formData.description);
            multipartFormData.append('groupId', selectedGroup.id);
            multipartFormData.append('file', formData.file);

            await apiClient.post('/teacher/resources/upload', multipartFormData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            resetForm();
            fetchGroupResources(selectedGroup.id);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to upload resource');
            console.error('Error uploading resource:', err);
        }
    };

    const handleDelete = async (resourceId) => {
        if (window.confirm('Are you sure you want to delete this resource?')) {
            try {
                await apiClient.delete(`/teacher/resources/${resourceId}`);
                fetchGroupResources(selectedGroup.id);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to delete resource');
            }
        }
    };

    const handleDownloadResource = async (resourceId, title) => {
        try {
            const response = await apiClient.get(`/teacher/resources/${resourceId}/download`, {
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
            setError('Failed to download resource.');
            console.error('Error downloading resource:', err);
        }
    };

    const handleViewPdf = (resource) => {
        setSelectedResourceForPdf(resource);
        setShowPdfModal(true);
    };

    const resetForm = () => {
        setShowForm(false);
        setFormData({
            title: '',
            description: '',
            file: null,
            fileType: '',
            groupId: ''
        });
    };

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Loading...</div>;
    }

    if (groups.length === 0) {
        return (
            <div className="p-6">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                    <p className="text-gray-700">No groups assigned to you yet.</p>
                    <p className="text-gray-500 text-sm mt-2">Contact administrator to assign you to groups.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Resources</h1>
                {!showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
                    >
                        + Upload Resource
                    </button>
                )}
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
                <div>
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Your Groups</h2>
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
                                <div className="text-xs opacity-75 mt-1">{group.studentCount} students</div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-3">
                    {showForm && (
                        <div className="mb-8 p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                            <h2 className="text-xl font-bold mb-4">Upload Resource to {selectedGroup.name}</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Resource Title *
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Enter resource title"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Enter description"
                                        rows="3"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        PDF File * (Max 50MB)
                                    </label>
                                    <input
                                        type="file"
                                        name="file"
                                        accept=".pdf"
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                    {formData.file && (
                                        <p className="text-xs text-green-600 mt-1">✓ {formData.file.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        File Type
                                    </label>
                                    <input
                                        type="text"
                                        value="PDF"
                                        disabled
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                                    />
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
                                    >
                                        Upload Resource
                                    </button>
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg font-medium"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-bold text-gray-900">
                                Resources in {selectedGroup.name}
                            </h2>
                        </div>

                        {resources.length > 0 ? (
                            <div className="divide-y divide-gray-200">
                                {resources.map(resource => (
                                    <div key={resource.id} className="p-6 hover:bg-gray-50">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {resource.title}
                                            </h3>
                                            <button
                                                onClick={() => handleDelete(resource.id)}
                                                className="text-red-600 hover:text-red-700 font-medium text-sm"
                                            >
                                                Delete
                                            </button>
                                        </div>

                                        {resource.description && (
                                            <p className="text-gray-600 text-sm mb-3">
                                                {resource.description}
                                            </p>
                                        )}

                                        <div className="flex justify-between items-center text-xs text-gray-500">
                                            <span>{resource.fileType?.toUpperCase() || 'File'}</span>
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
                                No resources in this group yet
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* PDF Viewer Modal */}
            {selectedResourceForPdf && (
                <PdfViewerModal
                    resourceId={selectedResourceForPdf.id}
                    title={selectedResourceForPdf.title}
                    resourceType="group"
                    userType="teacher"
                    onClose={() => {
                        setShowPdfModal(false);
                        setSelectedResourceForPdf(null);
                    }}
                />
            )}
        </div>
    );
}
