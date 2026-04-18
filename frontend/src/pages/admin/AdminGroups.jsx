import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';

export default function AdminGroups() {
    const [groups, setGroups] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingGroup, setEditingGroup] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        teacherId: ''
    });

    useEffect(() => {
        fetchGroups();
        fetchTeachers();
    }, []);

    const fetchGroups = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/admin/groups');
            setGroups(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load groups');
            console.error('Error fetching groups:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchTeachers = async () => {
        try {
            const response = await apiClient.get('/admin/users');
            // Filter for teachers only
            const teacherList = response.data.filter(user => user.role === 'ROLE_TEACHER');
            setTeachers(teacherList);
        } catch (err) {
            console.error('Error fetching teachers:', err);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingGroup) {
                await apiClient.put(`/admin/groups/${editingGroup.id}`, formData);
            } else {
                await apiClient.post('/admin/groups', formData);
            }
            resetForm();
            fetchGroups();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save group');
            console.error('Error saving group:', err);
        }
    };

    const handleEdit = (group) => {
        setEditingGroup(group);
        setFormData({
            name: group.name,
            description: group.description || '',
            teacherId: group.teacherId
        });
        setShowForm(true);
        window.scrollTo(0, 0);
    };

    const handleDelete = async (groupId) => {
        if (window.confirm('Are you sure you want to delete this group?')) {
            try {
                await apiClient.delete(`/admin/groups/${groupId}`);
                fetchGroups();
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to delete group');
            }
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingGroup(null);
        setFormData({
            name: '',
            description: '',
            teacherId: ''
        });
    };

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Loading groups...</div>;
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Manage Groups</h1>
                {!showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
                    >
                        + Create Group
                    </button>
                )}
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
                    {error}
                </div>
            )}

            {showForm && (
                <div className="mb-8 p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <h2 className="text-xl font-bold mb-4">
                        {editingGroup ? 'Edit Group' : 'Create New Group'}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Group Name *
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Enter group name"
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
                                placeholder="Enter group description"
                                rows="3"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Teacher *
                            </label>
                            <select
                                name="teacherId"
                                value={formData.teacherId}
                                onChange={handleInputChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">Select a teacher</option>
                                {teachers.map(teacher => (
                                    <option key={teacher.id} value={teacher.id}>
                                        {teacher.firstName} {teacher.lastName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
                            >
                                {editingGroup ? 'Update Group' : 'Create Group'}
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {groups.map(group => (
                    <div key={group.id} className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{group.name}</h3>
                                <p className="text-sm text-gray-500 mt-1">by {group.teacherName}</p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEdit(group)}
                                    className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(group.id)}
                                    className="text-red-600 hover:text-red-700 font-medium text-sm"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>

                        {group.description && (
                            <p className="text-gray-600 text-sm mb-4">{group.description}</p>
                        )}

                        <div className="flex justify-between text-sm text-gray-500 mb-4">
                            <span>{group.studentCount} students</span>
                            <span>{group.resourceCount} resources</span>
                        </div>

                        <button
                            onClick={() => {
                                // Navigate to manage students for this group
                                window.location.href = `/admin/groups/${group.id}/students`;
                            }}
                            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-medium text-sm"
                        >
                            Manage Students
                        </button>
                    </div>
                ))}
            </div>

            {groups.length === 0 && !showForm && (
                <div className="text-center py-12">
                    <p className="text-gray-500 mb-4">No groups found</p>
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
                    >
                        Create Your First Group
                    </button>
                </div>
            )}
        </div>
    );
}
