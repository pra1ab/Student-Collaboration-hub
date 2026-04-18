import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';

export default function AdminGroupStudents() {
    const { groupId } = useParams();
    const navigate = useNavigate();
    const [group, setGroup] = useState(null);
    const [allStudents, setAllStudents] = useState([]);
    const [groupStudents, setGroupStudents] = useState([]);
    const [availableStudents, setAvailableStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedStudentId, setSelectedStudentId] = useState('');

    useEffect(() => {
        fetchGroupAndStudents();
    }, [groupId]);

    const fetchGroupAndStudents = async () => {
        try {
            setLoading(true);
            const groupResponse = await apiClient.get(`/admin/groups/${groupId}`);
            setGroup(groupResponse.data);

            const usersResponse = await apiClient.get('/admin/users');
            const students = usersResponse.data.filter(user => user.role === 'ROLE_STUDENT');
            setAllStudents(students);

            if (groupResponse.data.students) {
                setGroupStudents(groupResponse.data.students);
            }

            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load group and students');
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Update available students (students not in group)
        const ids = new Set(groupStudents.map(s => s?.id));
        setAvailableStudents(allStudents.filter(s => !ids.has(s.id)));
    }, [allStudents, groupStudents]);

    const handleAddStudent = async (e) => {
        e.preventDefault();
        if (!selectedStudentId) return;

        try {
            await apiClient.post(
                `/admin/groups/${groupId}/students/${selectedStudentId}`,
                {}
            );
            fetchGroupAndStudents();
            setSelectedStudentId('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add student');
            console.error('Error adding student:', err);
        }
    };

    const handleRemoveStudent = async (studentId) => {
        if (window.confirm('Are you sure you want to remove this student from the group?')) {
            try {
                await apiClient.delete(
                    `/admin/groups/${groupId}/students/${studentId}`
                );
                fetchGroupAndStudents();
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to remove student');
                console.error('Error removing student:', err);
            }
        }
    };

    if (loading) {
        return <div className="p-6 text-center text-gray-500">Loading...</div>;
    }

    if (!group) {
        return <div className="p-6 text-center text-red-500">Group not found</div>;
    }

    return (
        <div className="p-6">
            <div className="mb-6">
                <button
                    onClick={() => navigate('/admin/groups')}
                    className="text-blue-600 hover:text-blue-700 font-medium mb-4"
                >
                    ← Back to Groups
                </button>
                <h1 className="text-3xl font-bold text-gray-900">
                    Manage Students in {group.name}
                </h1>
                <p className="text-gray-500 mt-2">Teacher: {group.teacherName}</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
                    {error}
                </div>
            )}

            {availableStudents.length > 0 && (
                <div className="mb-8 p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <h2 className="text-lg font-bold mb-4">Add Students</h2>
                    <form onSubmit={handleAddStudent} className="flex gap-3">
                        <select
                            value={selectedStudentId}
                            onChange={(e) => setSelectedStudentId(e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">Select a student</option>
                            {availableStudents.map(student => (
                                <option key={student.id} value={student.id}>
                                    {student.firstName} {student.lastName} ({student.email})
                                </option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
                        >
                            Add Student
                        </button>
                    </form>
                </div>
            )}

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <div className="p-6 border-b border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900">
                        Enrolled Students ({groupStudents.length})
                    </h2>
                </div>

                {groupStudents.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {groupStudents.map(student => (
                                    <tr key={student?.id} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                            {student?.firstName} {student?.lastName}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {student?.email}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                                                Active
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <button
                                                onClick={() => handleRemoveStudent(student?.id)}
                                                className="text-red-600 hover:text-red-700 font-medium"
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-6 text-center text-gray-500">
                        No students in this group yet
                    </div>
                )}
            </div>
        </div>
    );
}
