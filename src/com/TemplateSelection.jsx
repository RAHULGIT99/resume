import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// --- Helper Icon Components ---
const EyeIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const CheckCircleIcon = () => (
    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
);


// --- Template Preview Modal Component ---
const TemplatePreviewModal = ({ template, onClose }) => {
    useEffect(() => {
        const handleEsc = (event) => {
            if (event.keyCode === 27) onClose();
        };
        window.addEventListener('keydown', handleEsc);
        
        // Prevent background scrolling
        if (template) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }

        return () => {
            window.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = 'auto'; // Cleanup on unmount
        };
    }, [template, onClose]);

    if (!template) return null;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4 transition-opacity duration-300"
            onClick={onClose}
        >
            <div 
                className="relative bg-white rounded-lg shadow-2xl w-full max-w-2xl transform transition-all duration-300 scale-100 opacity-100"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the image
            >
                <img 
                    src={template.previewImage} 
                    alt={`${template.name} Full Preview`} 
                    className="w-full h-auto rounded-t-lg object-contain max-h-[85vh]"
                />
                 <div className="p-4 bg-gray-50 rounded-b-lg text-center">
                    <h3 className="text-lg font-bold text-gray-800">{template.name}</h3>
                </div>
                <button
                    onClick={onClose}
                    className="absolute -top-4 -right-4 bg-white rounded-full p-2 shadow-lg hover:bg-gray-200 transition"
                    aria-label="Close preview"
                >
                    <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};


// --- Template Card Component ---
const TemplateCard = ({ template, isSelected, onSelect, onPreview }) => {
    return (
        <div
            className={`group bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 ease-in-out border-2 ${
                isSelected ? 'border-blue-500 shadow-blue-200 shadow-lg scale-105' : 'border-transparent hover:shadow-xl hover:scale-105'
            }`}
        >
            <div className="relative">
                <img
                    src={template.previewImage}
                    alt={`${template.name} preview`}
                    className="w-full h-96 object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <button
                        onClick={(e) => {
                            e.stopPropagation(); // Prevent card selection when clicking preview
                            onPreview(template);
                        }}
                        className="flex items-center bg-white/90 text-gray-800 font-semibold py-2 px-4 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white"
                        aria-label={`Preview ${template.name}`}
                    >
                        <EyeIcon />
                        <span className="ml-2">Preview</span>
                    </button>
                </div>
            </div>

            <div className="p-5">
                <h3 className="text-xl font-bold text-gray-900 truncate">{template.name}</h3>
                <p className="text-gray-600 mt-1 text-sm">{template.description}</p>
                <button
                    onClick={() => onSelect(template.id)}
                    className={`w-full mt-4 py-3 px-4 text-center font-semibold rounded-lg transition-colors duration-200 ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-blue-500 hover:text-white'
                    }`}
                >
                    {isSelected ? (
                        <span className="flex items-center justify-center"><CheckCircleIcon /> Selected</span>
                    ) : (
                        'Select Template'
                    )}
                </button>
            </div>
        </div>
    );
};


// --- Main Template Selection Component ---
const TemplateSelection = () => {
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [previewingTemplate, setPreviewingTemplate] = useState(null);

    const navigate = useNavigate();
    const location = useLocation();

    // Template data
    const templates = [
        { id: 'T1', name: 'Professional Modern', description: 'Clean and professional layout', previewImage: `${process.env.PUBLIC_URL}/images/T1.png` },
        { id: 'T2', name: 'Creative Design', description: 'Modern creative template', previewImage: `${process.env.PUBLIC_URL}/images/T2.png` },
        { id: 'T3', name: 'Minimalist', description: 'Simple and clean design', previewImage: `${process.env.PUBLIC_URL}/images/T3.png` },
        { id: 'T4', name: 'Academic Style', description: 'Traditional academic format', previewImage: `${process.env.PUBLIC_URL}/images/T4.png` }
    ];
    
    const handleTemplateSelect = (templateId) => {
        setSelectedTemplate(templateId);
    };

    const handleProceed = () => {
        if (!selectedTemplate) {
            alert('Please select a template first!');
            return;
        }

        const selectedTemplateObj = templates.find(t => t.id === selectedTemplate);
        const from = location.state?.from;
        const numericId = parseInt(selectedTemplate.replace('T', ''));
        const latex_template = `template_${numericId}`;

        if (from === 'enhancer') {
            navigate('/resume-enhancer', { state: { latex_template: latex_template } });
        } else {
            navigate('/builder-options', { state: { latex_template: latex_template } });
        }
    };

    return (
        <>
            <TemplatePreviewModal template={previewingTemplate} onClose={() => setPreviewingTemplate(null)} />

            <div className="min-h-screen bg-slate-50 p-4 sm:p-8 font-sans">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12 relative">
                        <button
                            onClick={() => navigate('/')}
                            className="absolute top-2 left-0 flex items-center text-gray-600 hover:text-blue-600 font-semibold transition-colors"
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Home
                        </button>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">Choose Your Template</h1>
                        <p className="text-lg text-gray-500 mt-3 max-w-2xl mx-auto">
                            Select a professionally designed template to start. You can preview any design by clicking the eye icon.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                        {templates.map((template) => (
                            <TemplateCard
                                key={template.id}
                                template={template}
                                isSelected={selectedTemplate === template.id}
                                onSelect={handleTemplateSelect}
                                onPreview={setPreviewingTemplate}
                            />
                        ))}
                    </div>

                    <div className="text-center">
                        <button
                            onClick={handleProceed}
                            disabled={!selectedTemplate}
                            className={`px-12 py-4 text-white font-bold text-lg rounded-full shadow-lg transition-all duration-300 ease-in-out transform ${
                                !selectedTemplate
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300'
                            }`}
                        >
                            Continue with Selected Template
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default TemplateSelection;