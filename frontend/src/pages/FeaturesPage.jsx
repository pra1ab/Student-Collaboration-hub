import { ArrowRightIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

export default function FeaturesPage() {
  const features = [
    {
      title: 'Group Collaboration',
      description: 'Create and manage study groups with advanced Kanban boards for task tracking',
      items: [
        'Create public or private groups',
        'Assign members and set roles',
        'Track progress with Kanban boards',
        'View group members and their status',
      ],
    },
    {
      title: 'Real-Time Communication',
      description: 'Stay connected with instant messaging and video conferencing',
      items: [
        'Live group chat and direct messaging',
        'Video conferencing with HD quality',
        'Screen sharing for collaborative work',
        'Message history and search',
      ],
    },
    {
      title: 'Resource Management',
      description: 'Centralized resource sharing organized by groups',
      items: [
        'Upload and share study materials',
        'PDF viewer and document previews',
        'Organize resources by groups',
        'Version control and file history',
      ],
    },
    {
      title: 'Learning Tools',
      description: 'Interactive tools to enhance learning experience',
      items: [
        'Create flashcards and study sets',
        'Interactive quizzes and assessments',
        'Digital whiteboard for brainstorming',
        'Note-taking and annotation tools',
      ],
    },
    {
      title: 'Progress Tracking',
      description: 'Monitor learning progress and contributions',
      items: [
        'Activity dashboard and analytics',
        'Contribution tracking per member',
        'Group performance metrics',
        'Individual learning progress',
      ],
    },
    {
      title: 'Mobile Friendly',
      description: 'Full functionality on mobile and desktop',
      items: [
        'Responsive design for all devices',
        'Mobile app compatibility',
        'Offline access to resources',
        'Push notifications',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto text-center animate-slide-in-up">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Powerful Features for Learning
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need for seamless collaboration, communication, and learning
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-8 bg-white border border-gray-100 rounded-2xl hover-lift hover:border-blue-200 transition-all duration-300"
                style={{ animation: `slideInUp 0.6s ease-out forwards`, animationDelay: `${index * 50}ms` }}
              >
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 mb-6">{feature.description}</p>
                <ul className="space-y-3">
                  {feature.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-start gap-3">
                      <CheckCircleIcon className="h-6 w-6 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-slide-in-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Why SCH is Different</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Built for Students',
                description: 'Designed specifically for how students actually learn and collaborate',
              },
              {
                title: 'Real-Time Sync',
                description: 'All your data instantly synced across all devices in real-time',
              },
              {
                title: 'Highly Secure',
                description: 'Enterprise-grade security with end-to-end encryption',
              },
              {
                title: 'Easy Integration',
                description: 'Integrates seamlessly with your existing learning tools',
              },
              {
                title: 'AI-Powered',
                description: 'Smart recommendations and analytics to improve learning',
              },
              {
                title: 'Community Driven',
                description: 'Built with feedback from thousands of users',
              },
            ].map((item, index) => (
              <div
                key={index}
                className="p-6 bg-white rounded-xl text-center hover-lift"
                style={{ animation: `slideInUp 0.6s ease-out forwards`, animationDelay: `${index * 50}ms` }}
              >
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
