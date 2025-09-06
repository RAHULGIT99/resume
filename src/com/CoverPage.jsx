import React from 'react';
import { useNavigate } from 'react-router-dom';

// Reusable Icon Wrapper
const IconWrapper = ({ children, color }) => (
  <div className={`w-16 h-16 flex items-center justify-center rounded-full mb-6 bg-gradient-to-br ${color} shadow-lg`}>
    {children}
  </div>
);

// Build Icon SVG
const BuildIcon = () => (
  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

// Enhance Icon SVG
const EnhanceIcon = () => (
  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.293 2.293a1 1 0 010 1.414L10 12l5.707 5.293a1 1 0 010 1.414L13 21m5-16l2.293 2.293a1 1 0 010 1.414L15 12l5.707 5.293a1 1 0 010 1.414L18 21m-9-4l2.293 2.293a1 1 0 001.414 0L18 12l-5.293-5.707a1 1 0 00-1.414 0L6 12l5.293 5.293z" />
  </svg>
);

const CoverPage = () => {
  const navigate = useNavigate();

  // Routing Functions (Preserved)
  const handleResumeBuilder = () => {
    navigate('/template', { state: { from: 'builder' } });
  };

  const handleResumeEnhancer = () => {
    navigate('/template', { state: { from: 'enhancer' } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 flex flex-col items-center justify-center px-6 font-sans">
      
      {/* Header */}
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 tracking-tight">
          Welcome to <span className="text-blue-600">Samvaad</span>
        </h1>
        <p className="text-lg text-gray-600 mt-3">Your AI-Powered Resume Companion</p>
      </header>

      {/* Options Section */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Resume Builder Card */}
        <div 
          onClick={handleResumeBuilder}
          className="cursor-pointer group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 p-8 text-center border border-gray-100 hover:border-blue-500 hover:scale-105"
        >
          <IconWrapper color="from-blue-500 to-blue-700">
            <BuildIcon />
          </IconWrapper>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Resume Builder</h2>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Create a polished, professional resume from scratch. Perfect for starting fresh.
          </p>
          <span className="inline-block font-semibold text-blue-600 text-lg group-hover:underline">
            Get Started →
          </span>
        </div>

        {/* Resume Enhancer Card */}
        <div 
          onClick={handleResumeEnhancer}
          className="cursor-pointer group bg-gray-900 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 p-8 text-center hover:scale-105"
        >
          <IconWrapper color="from-indigo-500 to-purple-600">
            <EnhanceIcon />
          </IconWrapper>
          <h2 className="text-2xl font-bold text-white mb-3">Resume Enhancer</h2>
          <p className="text-gray-300 mb-6 leading-relaxed">
            Upload your existing resume and let our AI improve its content, formatting, and impact.
          </p>
          <span className="inline-block font-semibold text-indigo-300 text-lg group-hover:underline">
            Enhance Now →
          </span>
        </div>

      </div>
    </div>
  );
};

export default CoverPage;
