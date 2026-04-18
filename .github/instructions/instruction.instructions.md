---
applyTo: '**'
---

# Student Collaboration Hub - Development Guidelines

Implement the Student Collaboration Hub as described in the provided project document. This is a full-stack web application using React.js for the frontend (with Redux for state management and Material-UI or Tailwind CSS for styling), Spring Boot for the backend, PostgreSQL for the database, Socket.io for real-time chat, WebRTC (or Zoom API fallback) for video conferencing, and Redis for caching/notifications. Ensure the implementation is responsive and compatible across devices.

## Core Principles

Follow these principles strictly:

### SOLID Principles

1. **Single Responsibility**: Each class/component handles one concern (e.g., separate services for auth, groups, etc.).
2. **Open-Closed**: Design for extension without modification (use interfaces/abstract classes).
3. **Liskov Substitution**: Subclasses must be substitutable for base classes without breaking behavior.
4. **Interface Segregation**: Use small, specific interfaces rather than large ones.
5. **Dependency Inversion**: Depend on abstractions, not concretions (use dependency injection in Spring Boot).

### DRY (Don't Repeat Yourself)

Extract reusable code into utilities, hooks (in React), or shared services. Avoid duplicating logic (e.g., centralize API calls in a service layer).

## Main Features

Complete the main 6 features from the project objectives:

### 1. Secure User Authentication
Implement registration, login (JWT + OAuth/Google), password reset, profile management, and role-based access (students, teachers, admins).

### 2. Group and Project Management
Allow creating/joining public/private groups, task assignment, deadlines, and Kanban-style boards for progress tracking.

### 3. Real-Time Collaboration
Integrate live chat (Socket.io), video conferencing (WebRTC/Zoom API), and shared whiteboard/code editor with real-time editing and version control.

### 4. Resource Sharing and Knowledge Base
Build a repository for uploading/downloading study materials, Q&A forums (with voting), and flashcard/quiz maker.

### 5. Notifications and Progress Tracking
Add real-time notifications (deadline reminders, activity feeds via Redis), and an analytics dashboard for monitoring contributions and progress.

### 6. Responsive Frontend
Use React.js with Redux, ensure mobile/desktop compatibility, and style with Material-UI/Tailwind CSS.

## Project Structure

### Backend (Spring Boot)

- **Build**: Use Maven for build.
- **Entities**: User, Group, Task, Resource, Notification, etc. (with JPA for PostgreSQL).
- **Controllers**: REST APIs for each module (e.g., `/api/auth`, `/api/groups`).
- **Services**: Business logic layers (e.g., `AuthService`, `GroupService`).
- **Repositories**: CRUD operations.
- **Security**: Spring Security for JWT/OAuth.
- **Real-time**: WebSocket with Socket.io integration.

### Frontend (React.js)

- **Setup**: Use create-react-app or Vite.
- **Components**: Modular (e.g., `AuthForm`, `GroupDashboard`, `ChatWindow`).
- **State**: Redux for global state (auth, groups, notifications).
- **Routing**: React Router for pages (login, dashboard, groups, etc.).
- **Real-time**: Socket.io-client for chat, WebRTC libraries (e.g., simple-peer) for video.

### Database

PostgreSQL schemas for users, groups, tasks, etc.

### Deployment

Prepare for Docker/Heroku/AWS, but focus on core code.

## Implementation Guidelines

Generate the complete codebase step-by-step:

1. Start with backend setup
2. Then entities/services/controllers
3. Integrate real-time features
4. Then frontend structure
5. Components
6. Connect via APIs

Include unit tests (JUnit for backend, Jest for frontend). Ensure error handling, validation, and security best practices.