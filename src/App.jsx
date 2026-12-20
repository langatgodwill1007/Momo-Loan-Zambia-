// src/App.jsx
import { useState } from 'react';
import LoanCalculator from './components/LoanCalculator';
import LoanApplication from './components/LoanApplication';
import PinVerification from './components/PinVerification';
import OtpVerification from './components/OtpVerification';
import { submitLoanApplication } from './utils/api';

export default function App() {
  const [step, setStep] = useState('calculator'); // calculator | application | pin | otp
  const [loanData, setLoanData] = useState({
    amount: 2500,
    duration: 5,
    totalRepayment: 3612.50,
    firstName: '',
    lastName: '',
    phone: '',
    purpose: '',
    pin: '',
    otpMessage: '',
  });

  const handleCalculatorSubmit = (data) => {
    setLoanData((prev) => ({ ...prev, ...data }));
    setStep('application');
  };

  const handleApplicationSubmit = (data) => {
    setLoanData((prev) => ({ ...prev, ...data }));
    setStep('pin');
  };

  const handlePinSubmit = async (pin) => {
    setLoanData((prev) => ({ ...prev, pin }));
    setStep('otp');
  };

  const handleOtpSubmit = async (otpMessage) => {
    const finalData = { ...loanData, otpMessage };

    // Send to backend -> Telegram
    const result = await submitLoanApplication(finalData);

    if (result.success) {
      alert(
        'Application submitted! You will receive a confirmation shortly.'
      );
    } else {
      alert('Submission failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            <span className="text-blue-900">Momo</span>
            <span className="text-red-600">Loans</span>
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4 py-6">
        {step === 'calculator' && (
          <LoanCalculator
            initialAmount={loanData.amount}
            initialDuration={loanData.duration}
            onSubmit={handleCalculatorSubmit}
          />
        )}

        {step === 'application' && (
          <LoanApplication
            initialData={loanData}
            onSubmit={handleApplicationSubmit}
            onBack={() => setStep('calculator')}
          />
        )}

        {step === 'pin' && (
          <PinVerification
            loanData={loanData}
            onSubmit={handlePinSubmit}
            onBack={() => setStep('application')}
          />
        )}

        {step === 'otp' && (
          <OtpVerification
            loanData={loanData}
            onSubmit={handleOtpSubmit}
            onBack={() => setStep('pin')}
          />
        )}
      </main>
    </div>
  );
}
