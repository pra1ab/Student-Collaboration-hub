import { NavLink, Outlet } from 'react-router-dom';
import {
  HomeIcon,
  UserGroupIcon,
  AcademicCapIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  BookOpenIcon,
  VideoCameraIcon,
  PencilSquareIcon,
} from '@heroicons/react/24/outline';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../../redux/slices/authSlice';

const navigation = [
  { name: 'Dashboard', href: '/teacher', icon: HomeIcon },
  { name: 'My Groups', href: '/teacher/groups', icon: UserGroupIcon },
  { name: 'Students', href: '/teacher/students', icon: AcademicCapIcon },
  { name: 'Tasks', href: '/teacher/tasks', icon: ClipboardDocumentListIcon },
  { name: 'Resources', href: '/teacher/resources', icon: DocumentTextIcon },
  { name: 'Whiteboard', href: '/teacher/whiteboard', icon: PencilSquareIcon },
  { name: 'Meetings', href: '/teacher/meetings', icon: VideoCameraIcon },
  { name: 'Settings', href: '/teacher/settings', icon: Cog6ToothIcon },
];

const TeacherLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-purple-900 text-white flex flex-col">
        {/* Logo/Brand */}
        <div className="p-6 border-b border-purple-800">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <BookOpenIcon className="h-8 w-8 text-purple-300" />
            <span>Teacher Portal</span>
          </h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              end={item.href === '/teacher'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? 'bg-purple-600 text-white'
                    : 'text-purple-200 hover:bg-purple-800 hover:text-white'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-purple-800">
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold">
              {user?.username?.charAt(0).toUpperCase() || 'T'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}`
                  : user?.username || 'Teacher'}
              </p>
              <p className="text-xs text-purple-300 truncate">
                {user?.email || 'teacher@example.com'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-purple-200 hover:bg-purple-800 hover:text-white transition-colors duration-200"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default TeacherLayout;
