import { HeartIcon, SparklesIcon, RocketLaunchIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

export default function AboutPage() {
  const values = [
    {
      icon: HeartIcon,
      title: 'Student-First',
      description: 'Everything we build is designed with students in mind',
    },
    {
      icon: SparklesIcon,
      title: 'Innovation',
      description: 'Constantly improving and adding new features',
    },
    {
      icon: RocketLaunchIcon,
      title: 'Reliability',
      description: '99.9% uptime with 24/7 technical support',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Security',
      description: 'Your privacy and data security are our top priority',
    },
  ];

  const team = [
    { name: 'Alex Chen', role: 'Founder & CEO', emoji: '👨‍💼' },
    { name: 'Sarah Williams', role: 'CTO', emoji: '👩‍💻' },
    { name: 'Michael Brown', role: 'Head of Product', emoji: '👨‍🎓' },
    { name: 'Emily Davis', role: 'Lead Designer', emoji: '👩‍🎨' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto text-center animate-slide-in-up">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">About Us</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We're on a mission to transform education by making collaboration and learning more effective
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-in-left">
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Story</h2>
              <p className="text-lg text-gray-600 mb-4">
                Student Collaboration Hub was born from a simple observation: students struggle to find a platform that truly meets their collaborative learning needs.
              </p>
              <p className="text-lg text-gray-600 mb-4">
                Our founders, experienced in both education and technology, realized there was a gap in the market. Existing tools were either too basic or too complex, fragmented across multiple applications.
              </p>
              <p className="text-lg text-gray-600 mb-4">
                We set out to create one unified platform where students could collaborate, communicate, share resources, and track their progress—all in one place.
              </p>
              <p className="text-lg text-gray-600">
                Over the past two years, we've grown from a small team to serving thousands of students worldwide, and we're just getting started.
              </p>
            </div>
            <div className="relative animate-slide-in-right">
              <div className="w-full h-96 bg-gradient-to-br from-blue-400 to-purple-600 rounded-2xl opacity-20"></div>
              <div className="absolute inset-0 flex items-center justify-center text-6xl">📚</div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-slide-in-up">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Core Values</h2>
            <p className="text-xl text-gray-600">What drives us every day</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div
                  key={index}
                  className="p-8 bg-white rounded-2xl text-center hover-lift"
                  style={{ animation: `slideInUp 0.6s ease-out forwards`, animationDelay: `${index * 100}ms` }}
                >
                  <Icon className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-gray-600">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-slide-in-up">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Team</h2>
            <p className="text-xl text-gray-600">Talented people passionate about education</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div
                key={index}
                className="p-8 bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-2xl text-center hover-lift"
                style={{ animation: `slideInUp 0.6s ease-out forwards`, animationDelay: `${index * 100}ms` }}
              >
                <div className="text-6xl mb-4">{member.emoji}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">{member.name}</h3>
                <p className="text-gray-600">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '10K+', label: 'Active Students' },
              { number: '500+', label: 'Educational Groups' },
              { number: '50K+', label: 'Resources Shared' },
              { number: '2', label: 'Years of Impact' },
            ].map((stat, index) => (
              <div
                key={index}
                className="animate-slide-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
                <div className="text-blue-100">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center animate-slide-in-up">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">Join Our Community</h2>
          <p className="text-xl text-gray-600 mb-8">
            Be part of a global movement transforming education
          </p>
          <button className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-10 rounded-xl transition-all duration-300 hover-lift">
            Get Started Free
          </button>
        </div>
      </section>
    </div>
  );
}
