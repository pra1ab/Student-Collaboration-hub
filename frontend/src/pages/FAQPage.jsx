import { useState } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      category: 'Getting Started',
      items: [
        {
          question: 'How do I create an account?',
          answer: 'Click on "Get Started" and fill in your details. You can sign up using email or your Google account. Once registered, verify your email and you\'re ready to go!',
        },
        {
          question: 'Is SCH free to use?',
          answer: 'Yes! SCH is completely free for students. Teachers and institutions can access premium features for enhanced capabilities.',
        },
        {
          question: 'Can I use SCH on mobile?',
          answer: 'Absolutely! SCH is fully responsive on all devices. You can access all features from your smartphone or tablet.',
        },
      ],
    },
    {
      category: 'Groups & Collaboration',
      items: [
        {
          question: 'How do I create a group?',
          answer: 'If you\'re a teacher or admin, navigate to the Groups section and click "Create Group". Fill in the group details and select members to enroll.',
        },
        {
          question: 'Can I create private groups?',
          answer: 'Yes! When creating a group, you can set it as private so only invited members can access it.',
        },
        {
          question: 'How many members can be in a group?',
          answer: 'There\'s no limit! You can have as many members as needed in a group.',
        },
      ],
    },
    {
      category: 'Resources & Sharing',
      items: [
        {
          question: 'What file types can I upload?',
          answer: 'You can share PDFs, documents, videos, and links. File size limit is 100MB per file.',
        },
        {
          question: 'How do I share resources with my group?',
          answer: 'As a teacher, navigate to Resources, select your group, click "Upload Resource" and provide the file details.',
        },
        {
          question: 'Can students download resources?',
          answer: 'Yes! Students can view and download resources shared in their enrolled groups.',
        },
      ],
    },
    {
      category: 'Communication',
      items: [
        {
          question: 'Can I have one-on-one conversations?',
          answer: 'Yes! SCH supports direct messaging between students for private conversations.',
        },
        {
          question: 'Is the chat encrypted?',
          answer: 'Absolutely! All messages are encrypted end-to-end for your privacy and security.',
        },
        {
          question: 'Does SCH support video calls?',
          answer: 'Yes! You can make video calls with high-quality video and screen sharing features.',
        },
      ],
    },
    {
      category: 'Safety & Privacy',
      items: [
        {
          question: 'Is my data secure?',
          answer: 'Yes! We use enterprise-grade encryption and comply with international data protection standards.',
        },
        {
          question: 'Who can see my information?',
          answer: 'Your information is private. Only members of your groups can see your profile within the group context.',
        },
        {
          question: 'Can I delete my account?',
          answer: 'Yes, you can delete your account anytime from your settings. Your data will be permanently removed.',
        },
      ],
    },
    {
      category: 'Technical Support',
      items: [
        {
          question: 'What should I do if I forget my password?',
          answer: 'Click "Forgot Password" on the login page and follow the password reset instructions sent to your email.',
        },
        {
          question: 'Does SCH work offline?',
          answer: 'Yes! You can access cached resources offline. Changes will sync when you\'re back online.',
        },
        {
          question: 'How do I contact support?',
          answer: 'Visit our Contact page or email support@sch.com. Our team typically responds within 24 hours.',
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-4xl mx-auto text-center animate-slide-in-up">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h1>
          <p className="text-xl text-gray-600">Find answers to common questions about SCH</p>
        </div>
      </section>

      {/* FAQ Sections */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {faqs.map((section, sectionIndex) => (
            <div
              key={sectionIndex}
              className="mb-12 animate-slide-in-up"
              style={{ animationDelay: `${sectionIndex * 50}ms` }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-6">{section.category}</h2>
              <div className="space-y-4">
                {section.items.map((faq, itemIndex) => (
                  <div
                    key={itemIndex}
                    className="border border-gray-200 rounded-xl overflow-hidden hover:border-blue-200 transition-colors"
                  >
                    <button
                      onClick={() =>
                        setOpenIndex(
                          openIndex === `${sectionIndex}-${itemIndex}`
                            ? null
                            : `${sectionIndex}-${itemIndex}`
                        )
                      }
                      className="w-full flex items-center justify-between p-6 bg-white hover:bg-gray-50 transition-colors"
                    >
                      <h3 className="text-lg font-semibold text-gray-900 text-left">{faq.question}</h3>
                      <ChevronDownIcon
                        className={`h-6 w-6 text-gray-400 transition-transform duration-300 flex-shrink-0 ${
                          openIndex === `${sectionIndex}-${itemIndex}` ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openIndex === `${sectionIndex}-${itemIndex}` && (
                      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 animate-slide-in-down">
                        <p className="text-gray-600">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center animate-slide-in-up">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Still have questions?</h2>
          <p className="text-xl text-gray-600 mb-8">
            Can't find the answer you're looking for? Please contact our support team.
          </p>
          <a
            href="/contact"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-300 hover-lift"
          >
            Contact Support
          </a>
        </div>
      </section>
    </div>
  );
}
