import React, { useState } from 'react';

interface FaqItemProps {
  question: string;
  children: React.ReactNode;
}

const FaqItem: React.FC<FaqItemProps> = ({ question, children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-gray-200">
      <button
        className="w-full flex justify-between items-center text-left py-4 px-2"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-semibold text-buzzer-text flex items-center gap-3">
            <span className={`text-buzzer-orange transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`}>▶</span>
            {question}
        </span>
      </button>
      <div className={`overflow-hidden transition-max-height duration-500 ease-in-out ${isOpen ? 'max-h-96' : 'max-h-0'}`}>
        <div className="p-4 pl-10 text-buzzer-subtext">
          {children}
        </div>
      </div>
    </div>
  );
};

const Faq: React.FC = () => {
    const faqData = [
    {
      question: 'What platforms does Buzzer support?',
      answer: 'Buzzer works with a wide range of platforms including Zoom, Google Meet, Microsoft Teams, WebEx, WhatsApp, Slack, Telegram, Discord, and more to ensure seamless integration into your existing workflow.',
    },
    {
      question: 'Is Buzzer free?',
      answer: 'Yes, Buzzer offers a free Starter plan with limited manual triggers per session. For more advanced features and unlimited usage, you can upgrade to our Premium plan. We also offer credit packs for specific sessions.',
    },
    {
      question: 'Does Buzzer use ChatGPT?',
      answer: 'Buzzer is powered by a variety of advanced AI models, including state-of-the-art large language models, to provide the most accurate and context-aware assistance possible.',
    },
    {
      question: 'Is Buzzer legal for interviews?',
      answer: 'Buzzer is designed as a tool for practice, preparation, and support. We encourage users to be transparent about the tools they use and to check the policies of the specific company or institution regarding assistance during interviews or assessments.',
    },
  ];


  return (
    <section id="faq" className="py-20 lg:py-24 bg-buzzer-orange-light">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-buzzer-text">FAQ</h2>
        <div className="max-w-3xl mx-auto bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
          {faqData.map((item, index) => (
             <FaqItem key={index} question={item.question}>
                <p>{item.answer}</p>
             </FaqItem>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Faq;