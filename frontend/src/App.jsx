import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './redux/store/store';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';
import TeacherRoute from './components/common/TeacherRoute';
import Home from './pages/Home';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import RegisterSuccess from './components/auth/RegisterSuccess';
import VerifyEmail from './components/auth/VerifyEmail';
import ResendVerification from './components/auth/ResendVerification';
import ForgotPassword from './components/auth/ForgotPassword';
import VerifyResetCode from './components/auth/VerifyResetCode';
import ResetPassword from './components/auth/ResetPassword';
import Dashboard from './pages/Dashboard';
import StudentResources from './pages/StudentResources';
import StudentGroups from './pages/StudentGroups';
import StudentTasks from './pages/StudentTasks';
import OAuth2RedirectHandler from './components/auth/OAuth2RedirectHandler';
import FeaturesPage from './pages/FeaturesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FAQPage from './pages/FAQPage';

// Admin imports
import AdminLayout from './components/admin/layout/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminSettings from './pages/admin/AdminSettings';
import RegisterTeacher from './pages/admin/RegisterTeacher';
import AdminGroups from './pages/admin/AdminGroups';
import AdminGroupStudents from './pages/admin/AdminGroupStudents';

// Teacher imports
import TeacherLayout from './components/teacher/layout/TeacherLayout';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherGroups from './pages/teacher/TeacherGroups';
import TeacherStudents from './pages/teacher/TeacherStudents';
import TeacherTasks from './pages/teacher/TeacherTasks';
import TeacherResources from './pages/teacher/TeacherResources';
import TeacherSettings from './pages/teacher/TeacherSettings';
import WhiteboardPage from './pages/WhiteboardPage';
import VideoRoom from './pages/VideoRoom';

import './index.css';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Routes>
          {/* Public routes with Header/Footer */}
          <Route
            path="/"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <Home />
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/login"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <Login />
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/register"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <Register />
                </main>
                <Footer />
              </>
            }
          />
          <Route path="/oauth2/redirect" element={<OAuth2RedirectHandler />} />
          
          {/* Email verification routes */}
          <Route
            path="/register-success"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <RegisterSuccess />
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/verify-email"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <VerifyEmail />
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/resend-verification"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <ResendVerification />
                </main>
                <Footer />
              </>
            }
          />
          
          {/* Password reset routes */}
          <Route
            path="/forgot-password"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <ForgotPassword />
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/verify-reset-code"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <VerifyResetCode />
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/reset-password"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <ResetPassword />
                </main>
                <Footer />
              </>
            }
          />

          {/* Public info pages */}
          <Route
            path="/features"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <FeaturesPage />
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/about"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <AboutPage />
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/contact"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <ContactPage />
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/faq"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <FAQPage />
                </main>
                <Footer />
              </>
            }
          />
          
          {/* Protected user routes */}
          <Route
            path="/dashboard"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/dashboard/resources"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <ProtectedRoute>
                    <StudentResources />
                  </ProtectedRoute>
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/dashboard/groups"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <ProtectedRoute>
                    <StudentGroups />
                  </ProtectedRoute>
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/dashboard/tasks"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <ProtectedRoute>
                    <StudentTasks />
                  </ProtectedRoute>
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/dashboard/whiteboard"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <ProtectedRoute>
                    <WhiteboardPage />
                  </ProtectedRoute>
                </main>
                <Footer />
              </>
            }
          />
          <Route
            path="/dashboard/video"
            element={
              <ProtectedRoute>
                <VideoRoom />
              </ProtectedRoute>
            }
          />

          {/* Admin routes - separate layout without Header/Footer */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="groups" element={<AdminGroups />} />
            <Route path="groups/:groupId/students" element={<AdminGroupStudents />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="register-teacher" element={<RegisterTeacher />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Teacher routes - separate layout without Header/Footer */}
          <Route
            path="/teacher"
            element={
              <TeacherRoute>
                <TeacherLayout />
              </TeacherRoute>
            }
          >
            <Route index element={<TeacherDashboard />} />
            <Route path="groups" element={<TeacherGroups />} />
            <Route path="students" element={<TeacherStudents />} />
            <Route path="tasks" element={<TeacherTasks />} />
            <Route path="resources" element={<TeacherResources />} />
            <Route path="whiteboard" element={<WhiteboardPage isTeacher />} />
            <Route path="settings" element={<TeacherSettings />} />
          </Route>

          {/* Video Room - standalone (no TeacherLayout) so navigation doesn't kill the call */}
          <Route
            path="/teacher/video"
            element={
              <TeacherRoute>
                <VideoRoom isTeacher />
              </TeacherRoute>
            }
          />

          {/* Fallback route */}
          <Route
            path="*"
            element={
              <>
                <Header />
                <main className="flex-grow">
                  <Home />
                </main>
                <Footer />
              </>
            }
          />
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
