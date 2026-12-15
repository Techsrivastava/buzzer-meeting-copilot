
import React from 'react';

const Testimonials: React.FC = () => {
  const testimonials = [
    {
      quote: '"Buzzer has revolutionized the way people talk to others. Truly a game-changer for business communication!"',
      name: 'Henrik Broberg',
      title: 'SaaS Entrepreneur',
      avatar: 'https://picsum.photos/seed/henrik/100/100',
    },
    {
      quote: '"As a former job seeker, I appreciate how Buzzer made interviews fun and fair. I landed my dream job!"',
      name: 'Claire Kebby',
      title: 'Product Manager',
      avatar: 'https://picsum.photos/seed/claire/100/100',
    },
  ];

  return (
    <section className="py-20 lg:py-24">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-buzzer-text">What Users Say</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 flex flex-col items-center text-center">
              <img src={testimonial.avatar} alt={testimonial.name} className="w-20 h-20 rounded-full mb-6 border-4 border-buzzer-orange-light" />
              <p className="text-buzzer-subtext italic mb-6">
                {testimonial.quote}
              </p>
              <div className="font-bold text-buzzer-text">{testimonial.name}</div>
              <div className="text-sm text-gray-500">{testimonial.title}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
