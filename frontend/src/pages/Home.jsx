import { Link } from 'react-router-dom';
import {
  SparklesIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  CalendarIcon,
  LightBulbIcon,
  CheckCircleIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

const Home = () => {
  const features = [
    {
      icon: UserGroupIcon,
      title: 'Group Collaboration',
      description: 'Create or join study groups and collaborate seamlessly with peers',
      color: 'blue',
    },
    {
      icon: ChatBubbleLeftRightIcon,
      title: 'Real-Time Communication',
      description: 'Instant messaging and video conferencing for instant connection',
      color: 'green',
    },
    {
      icon: DocumentTextIcon,
      title: 'Resource Sharing',
      description: 'Access study materials, PDFs, and learning resources organized by groups',
      color: 'purple',
    },
    {
      icon: CalendarIcon,
      title: 'Task Management',
      description: 'Track deadlines, manage assignments, and stay organized',
      color: 'orange',
    },
    {
      icon: LightBulbIcon,
      title: 'Smart Learning',
      description: 'Flashcards, quizzes, and interactive study tools for better retention',
      color: 'yellow',
    },
    {
      icon: SparklesIcon,
      title: 'Real-Time Analytics',
      description: 'Track progress, monitor contributions, and get insights on learning',
      color: 'pink',
    },
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Student, Computer Science',
      text: 'This platform completely transformed how our study group communicates. We\'re more organized and productive than ever!',
      avatar: '👩‍🎓',
    },
    {
      name: 'Prof. Michael Chen',
      role: 'Teacher, Software Engineering',
      text: 'Managing groups and sharing resources has never been easier. My students love the interactive features.',
      avatar: '👨‍🏫',
    },
    {
      name: 'James Rodriguez',
      role: 'Student, Data Science',
      text: 'The real-time collaboration features make working on projects feel effortless. Highly recommended!',
      avatar: '👨‍💼',
    },
  ];

  const stats = [
    { number: '10K+', label: 'Active Students' },
    { number: '500+', label: 'Groups Created' },
    { number: '50K+', label: 'Resources Shared' },
    { number: '99.9%', label: 'Uptime' },
  ];

  const colorClasses = {
    blue: { bg: 'bg-blue-100', text: 'text-blue-600', circle: 'bg-gradient-to-br from-blue-400 to-blue-600' },
    green: { bg: 'bg-green-100', text: 'text-green-600', circle: 'bg-gradient-to-br from-green-400 to-green-600' },
    purple: { bg: 'bg-purple-100', text: 'text-purple-600', circle: 'bg-gradient-to-br from-purple-400 to-purple-600' },
    orange: { bg: 'bg-orange-100', text: 'text-orange-600', circle: 'bg-gradient-to-br from-orange-400 to-orange-600' },
    yellow: { bg: 'bg-yellow-100', text: 'text-yellow-600', circle: 'bg-gradient-to-br from-yellow-400 to-yellow-600' },
    pink: { bg: 'bg-pink-100', text: 'text-pink-600', circle: 'bg-gradient-to-br from-pink-400 to-pink-600' },
  };

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-200 rounded-full opacity-20 blur-3xl animate-float"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-200 rounded-full opacity-20 blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto">
          <div className="text-center animate-slide-in-up">
            <div className="inline-block mb-6 px-4 py-2 bg-blue-100 rounded-full">
              <span className="text-sm font-semibold text-blue-600">✨ Welcome to the Future of Learning</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              <span className="block">Learn Together,</span>
              <span className="gradient-text gradient-blue">Grow Together</span>
            </h1>

            <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
              Connect with peers, share resources, and collaborate in real-time. The ultimate platform for students and educators to create meaningful learning experiences.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-300 hover-lift"
              >
                Get Started <ArrowRightIcon className="h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 border-2 border-gray-300 hover:border-blue-600 text-gray-900 hover:text-blue-600 font-semibold py-4 px-8 rounded-xl transition-all duration-300 hover:bg-blue-50"
              >
                Sign In <ArrowRightIcon className="h-5 w-5" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center justify-center gap-2 border-2 border-gray-300 hover:border-purple-600 text-gray-900 hover:text-purple-600 font-semibold py-4 px-8 rounded-xl transition-all duration-300 hover:bg-purple-50"
              >
                Learn More <ArrowRightIcon className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 animate-slide-in-up delay-300">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-6 bg-white/60 backdrop-blur rounded-xl border border-gray-100 hover-lift"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">{stat.number}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-slide-in-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Powerful Features for Modern Learning
            </h2>
            <p className="text-xl text-gray-600">Everything you need for seamless collaboration and learning</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const colors = colorClasses[feature.color];
              return (
                <div
                  key={index}
                  className="group p-8 bg-white border border-gray-100 rounded-2xl hover-lift hover:border-gray-200"
                  style={{ animation: `slideInUp 0.6s ease-out forwards`, animationDelay: `${index * 100}ms` }}
                >
                  <div className={`w-14 h-14 ${colors.circle} rounded-xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Key Benefits Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-slide-in-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Why Choose SCH?</h2>
            <p className="text-xl text-gray-600">The platform trusted by students and teachers worldwide</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: 'Instant Organization',
                description: 'All your groups, resources, and conversations in one place',
                icon: '📊',
              },
              {
                title: 'Seamless Integration',
                description: 'Works with your existing tools and workflows',
                icon: '🔗',
              },
              {
                title: '24/7 Support',
                description: 'Round-the-clock support from our dedicated team',
                icon: '🎯',
              },
              {
                title: 'Privacy & Security',
                description: 'Your data is encrypted and secure',
                icon: '🔒',
              },
            ].map((benefit, index) => (
              <div
                key={index}
                className="flex gap-4 p-6 bg-white rounded-xl shadow-sm hover-lift"
                style={{ animation: `slideInUp 0.6s ease-out forwards`, animationDelay: `${index * 100}ms` }}
              >
                <div className="text-4xl">{benefit.icon}</div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-slide-in-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">What People Say</h2>
            <p className="text-xl text-gray-600">Join thousands of satisfied students and teachers</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="p-8 bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-2xl hover-lift"
                style={{ animation: `slideInUp 0.6s ease-out forwards`, animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-5xl">{testimonial.avatar}</div>
                  <div>
                    <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">"{testimonial.text}"</p>
                <div className="flex gap-1 mt-4">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-yellow-400">⭐</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-80 h-80 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-4xl mx-auto text-center animate-slide-in-up">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to Transform Your Learning?</h2>
          <p className="text-xl text-blue-100 mb-8">Join thousands of students already collaborating on Student Collaboration Hub</p>
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 bg-white text-blue-600 hover:bg-gray-50 font-semibold py-4 px-10 rounded-xl transition-all duration-300 hover-lift"
          >
            Start Free Today <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
