import React from 'react';

const Pricing: React.FC = () => {
  return (
    <section id="pricing" className="py-20 lg:py-24 bg-buzzer-orange-light">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-buzzer-text">Plans & Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Starter Plan */}
          <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-orange-200 flex flex-col items-center text-center">
            <h3 className="text-2xl font-bold text-buzzer-text">Starter (Free)</h3>
            <p className="text-buzzer-subtext mt-2 mb-6">Limited manual triggers per session. Use credits for extra sessions.</p>
            <div className="text-5xl font-extrabold text-buzzer-text mb-6">
              ₹0
            </div>
            <button className="w-full bg-buzzer-orange text-white font-semibold py-3 rounded-lg hover:bg-orange-600 transition-colors shadow-sm">
              Get Started
            </button>
          </div>
          {/* Premium Plan */}
          <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-buzzer-orange flex flex-col items-center text-center">
             <h3 className="text-2xl font-bold text-buzzer-text">Premium</h3>
             <p className="text-buzzer-subtext mt-2 mb-6">Unlimited triggers, advanced features, session analytics, and more.</p>
             <div className="text-5xl font-extrabold text-buzzer-text mb-6">
               ₹20,000<span className="text-lg font-medium text-buzzer-subtext">/mo</span>
             </div>
             <button className="w-full bg-buzzer-orange text-white font-semibold py-3 rounded-lg hover:bg-orange-600 transition-colors shadow-sm">
               Upgrade
             </button>
          </div>
        </div>
        <p className="text-center mt-8 text-buzzer-subtext">
          Also available: Credit packs for specific sessions & consultations.
        </p>
      </div>
    </section>
  );
};

export default Pricing;