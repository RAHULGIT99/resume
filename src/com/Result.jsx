import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Result = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [latexCode, setLatexCode] = useState('');
  const [copySuccess, setCopySuccess] = useState('');

  useEffect(() => {
    // Check if latexCode was passed via navigation state
    if (location.state && location.state.latexCode) {
      setLatexCode(location.state.latexCode);
    } else {
      // If no LaTeX code is found, redirect back or show an error
      // For now, let's redirect back to template selection
      alert('No generated LaTeX code found. Please go back and generate your resume.');
      navigate('/'); // Or to your template selection path
    }
  }, [location.state, navigate]);

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(latexCode);
      setCopySuccess('Copied!');
      setTimeout(() => setCopySuccess(''), 2000); // Clear message after 2 seconds
    } catch (err) {
      setCopySuccess('Failed to copy!');
      console.error('Failed to copy LaTeX code: ', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8 flex flex-col items-center">
      <div className="max-w-4xl w-full bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-4 text-center">Your Generated LaTeX Resume</h1>
        <p className="text-gray-600 mb-6 text-center">Copy the LaTeX code below and paste it into your favorite LaTeX editor (e.g., Overleaf, TeXworks).</p>

        <div className="relative mb-6">
          <textarea
            className="w-full p-4 border border-gray-300 rounded-md bg-gray-50 font-mono text-sm leading-relaxed"
            rows="25" // Adjust rows as needed
            value={latexCode}
            readOnly
            placeholder="Generated LaTeX code will appear here..."
          ></textarea>
          <button
            onClick={handleCopyToClipboard}
            className="absolute top-2 right-2 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition duration-200 text-sm"
          >
            {copySuccess || 'Copy to Clipboard'}
          </button>
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={() => navigate(-1)} 
            className="px-6 py-3 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition duration-200"
          >
            ← Back to Template Selection
          </button>
          {/* You could add a button to download the .tex file here */}
          {/* <button
            onClick={() => {
              const element = document.createElement("a");
              const file = new Blob([latexCode], {type: "text/plain"});
              element.href = URL.createObjectURL(file);
              element.download = "resume.tex";
              document.body.appendChild(element); // Required for Firefox
              element.click();
              document.body.removeChild(element);
            }}
            className="px-6 py-3 bg-green-500 text-white rounded-md hover:bg-green-600 transition duration-200"
          >
            Download .tex
          </button> */}
        </div>
      </div>
    </div>
  );
};

export default Result;