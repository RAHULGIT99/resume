import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// (Helper components like SectionIcon, AccordionSection, etc. remain the same as the previous version)
// ...

// Reusable Icon Components for better UI
const SectionIcon = ({ d }) => (
  <svg className="w-6 h-6 mr-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} /></svg>
);

const ChevronIcon = ({ isOpen }) => (
    <svg className={`w-5 h-5 text-gray-500 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
);

// Reusable Accordion Section Component
const AccordionSection = ({ title, iconPath, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="border border-gray-200 rounded-xl overflow-hidden transition-shadow duration-300 hover:shadow-md">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-5 bg-gray-50 hover:bg-gray-100 focus:outline-none"
            >
                <div className="flex items-center">
                    <SectionIcon d={iconPath} />
                    <h2 className="text-xl font-semibold text-gray-700">{title}</h2>
                </div>
                <ChevronIcon isOpen={isOpen} />
            </button>
            <div className={`transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="p-6 bg-white border-t border-gray-200">
                    {children}
                </div>
            </div>
        </div>
    );
};


// --- Main Resume Form Component ---
const ResumeForm = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // --- STATE MANAGEMENT (no changes here) ---
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [linkedin, setLinkedin] = useState('');
    const [github, setGithub] = useState('');
    const [skills, setSkills] = useState('');

    const [education, setEducation] = useState([{ degree: '', institution: '', graduationYear: '', gpaOrPercentage: '' }]);
    const [experience, setExperience] = useState([{ jobTitle: '', company: '', location: '', dates: '', description: '' }]);
    const [projects, setProjects] = useState([{ name: '', description: '', githubLink: '' }]);
    const [achievements, setAchievements] = useState([{ name: '', description: '' }]);
    const [customSections, setCustomSections] = useState([{ title: '', content: '' }]);
    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState('');
    const [showScrollToast, setShowScrollToast] = useState(false);
    const [latexTemplate, setLatexTemplate] = useState(null);
    const [latexTemplateVar, setLatexTemplateVar] = useState(null);
    const [isPreFilled, setIsPreFilled] = useState(false);
    
    useEffect(() => {
    if (location.state?.latex_template) {
        setLatexTemplate(location.state.latex_template);
        setLatexTemplateVar(location.state.latex_template);
    } else if (latexTemplate) {
        setLatexTemplateVar(latexTemplate);
    }
}, [location.state, latexTemplate]);

    // ...existing code...

    // --- PRE-FILLING DATA (no changes here) ---
    useEffect(() => {
        // This logic only runs if the user uploaded a resume and resumeData is in the state.
        // It won't run for the "Generate from Scratch" path.
        if (location.state?.resumeData && location.state?.isPreFilled) {
            const data = location.state.resumeData;
            setLatexTemplate(location.state.latex_template);
            setIsPreFilled(true);

            const prefillArray = (dataArray, defaultObject) =>
                dataArray && dataArray.length > 0 ? dataArray : [defaultObject];

            // Normalize possible array fields into textarea-friendly strings
            const toText = (val) => Array.isArray(val) ? val.join('\n') : (val || '');
            const mapExperience = (arr = []) => arr.map(exp => ({
                ...exp,
                description: toText(exp.description)
            }));
            const mapProjects = (arr = []) => arr.map(proj => ({
                ...proj,
                description: toText(proj.description)
            }));
            const mapAchievements = (arr = []) => arr.map(ach => ({
                ...ach,
                description: toText(ach.description)
            }));
            const mapCustomSections = (arr = []) => arr.map(sec => ({
                ...sec,
                content: toText(sec.content)
            }));

            setName(data.name || '');
            setEmail(data.contact?.email || '');
            setPhone(data.contact?.phone || '');
            setLinkedin(data.contact?.linkedin || '');
            setGithub(data.contact?.github || '');
            setSkills(Array.isArray(data.skills) ? data.skills.join(', ') : '');

            setEducation(prefillArray(data.education, { degree: '', institution: '', graduationYear: '', gpaOrPercentage: '' }));
            const expData = Array.isArray(data.experience) ? mapExperience(data.experience) : data.experience;
            setExperience(prefillArray(expData, { jobTitle: '', company: '', location: '', dates: '', description: '' }));
            const projData = Array.isArray(data.projects) ? mapProjects(data.projects) : data.projects;
            setProjects(prefillArray(projData, { name: '', description: '', githubLink: '' }));
            const achData = Array.isArray(data.achievements || data.awards) ? mapAchievements(data.achievements || data.awards) : (data.achievements || data.awards);
            setAchievements(prefillArray(achData, { name: '', description: '' }));
            const customData = Array.isArray(data.customSections) ? mapCustomSections(data.customSections) : data.customSections;
            setCustomSections(prefillArray(customData, { title: '', content: '' }));

            setMessage('Resume data auto-filled! Please review and edit as needed.');
            if (location.state?.fromUpload) {
                setShowScrollToast(true);
                const t = setTimeout(() => setShowScrollToast(false), 4000);
                return () => clearTimeout(t);
            }
        }
    }, [location.state]);

    // --- DYNAMIC SECTION HANDLERS (no changes here) ---
    const handleSectionChange = (index, field, value, sectionState, setSectionState) => {
        const newSection = [...sectionState];
        newSection[index][field] = value;
        setSectionState(newSection);
    };

    const addSectionItem = (newItem, sectionState, setSectionState) => {
        setSectionState([...sectionState, newItem]);
    };

    const removeSectionItem = (index, sectionState, setSectionState) => {
        setSectionState(sectionState.filter((_, i) => i !== index));
    };


    // --- FORM SUBMISSION (***KEY CHANGE HERE***) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return; // guard against double submit
        setLoading(true);
        setMessage("");

        const processTextArea = (text) => {
            if (Array.isArray(text)) return text.map(item => String(item).trim()).filter(Boolean);
            if (typeof text === 'string') return text.split('\n').map(item => item.trim()).filter(Boolean);
            return [];
        };

        const resumeData = {
            name,
            contact: { email, phone, linkedin, github },
            skills: skills.split(',').map(skill => skill.trim()).filter(Boolean),
            education,
            experience: experience.map(exp => ({ ...exp, description: processTextArea(exp.description) })),
            projects: projects.map(proj => ({ ...proj, description: processTextArea(proj.description) })),
            achievements: achievements.map(ach => ({ ...ach, description: processTextArea(ach.description) })),
            customSections: customSections.map(section => ({ ...section, content: processTextArea(section.content) })),
        };

        if (!latexTemplateVar) {
            setMessage('No template selected. Please select a template before generating your resume.');
            setLoading(false);
            return;
        }

        try {
            // Build payload as form-data for compatibility with backends expecting form fields
            const formData = new FormData();
            formData.append('latex_template', String(latexTemplateVar || ''));
            formData.append('user_data', JSON.stringify(resumeData));

            // Debug: log what we're about to send (won't log file contents, just lengths/types)
            console.log('Submitting to /resume_builder', {
                latex_template: latexTemplateVar,
                user_data_preview: { ...resumeData, _sizes: {
                    skills: resumeData?.skills?.length,
                    education: resumeData?.education?.length,
                    experience: resumeData?.experience?.length,
                    projects: resumeData?.projects?.length,
                    achievements: resumeData?.achievements?.length,
                    customSections: resumeData?.customSections?.length,
                }}
            });

            const response = await fetch('http://localhost:8000/resume_builder', {
                method: 'POST',
                body: formData,
            });

            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                const errMsg = payload?.error || payload?.message || response.statusText || 'Unknown error';
                setMessage(`Generation failed: ${errMsg}`);
                return;
            }

            const latexOut = payload?.latex_output;
            if (typeof latexOut !== 'string' || !latexOut.trim()) {
                setMessage('Generation succeeded but received invalid LaTeX output.');
                return;
            }

            // Only navigate on success with valid latex_output
            navigate('/LaTeXEditor', {
                state: {
                    latexCode: latexOut,
                    latex_template: latexTemplateVar
                }
            });
        } catch (error) {
            console.error('Error generating resume:', error);
            setMessage('An error occurred during resume generation.');
        } finally {
            setLoading(false);
        }
    };
    
    // Determine the button text based on the navigation path
    const getSubmitButtonText = () => loading ? 'Generating Resume...' : 'Generate Resume';


    // --- RENDER ---
    return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8 flex items-center justify-center font-sans">
            {/* ... rest of the JSX is the same ... */}
            <div className="bg-white p-6 sm:p-10 rounded-2xl shadow-2xl w-full max-w-5xl border border-gray-200 relative">
                <button
                    onClick={() => navigate('/')}
                    className="absolute top-6 left-6 flex items-center bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors duration-200"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    Back to Home
                </button>

                <h1 className="text-4xl font-extrabold text-gray-800 mb-6 text-center">
                    Craft Your Resume
                </h1>
                <p className="text-center text-gray-500 mb-8">Fill in your details below to create a professional resume.</p>
                
                {message && (
                    <div className="bg-green-50 border-l-4 border-green-400 text-green-800 p-4 mb-6 rounded-r-lg" role="alert">
                        <p className="font-bold">Heads up!</p>
                        <p>{message}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* All Accordion Sections remain the same */}
                    <AccordionSection title="Contact Information" iconPath="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" defaultOpen={true}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField label="Full Name" id="name" value={name} onChange={e => setName(e.target.value)} required />
                            <InputField label="Email Address" id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                            <InputField label="Phone Number" id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} />
                            <InputField label="LinkedIn Profile" id="linkedin" type="url" value={linkedin} onChange={e => setLinkedin(e.target.value)} />
                            <div className="md:col-span-2">
                                <InputField label="GitHub Profile" id="github" type="url" value={github} onChange={e => setGithub(e.target.value)} />
                            </div>
                        </div>
                    </AccordionSection>
                    
                    <AccordionSection title="Education" iconPath="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" defaultOpen={true}>
                        {education.map((edu, index) => (
                            <DynamicEntry key={index} onRemove={() => removeSectionItem(index, education, setEducation)} showRemove={education.length > 1}>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <InputField label="Degree/Qualification" value={edu.degree} onChange={e => handleSectionChange(index, 'degree', e.target.value, education, setEducation)} />
                                    <InputField label="Institution" value={edu.institution} onChange={e => handleSectionChange(index, 'institution', e.target.value, education, setEducation)} />
                                    <InputField label="Graduation Year" value={edu.graduationYear} onChange={e => handleSectionChange(index, 'graduationYear', e.target.value, education, setEducation)} />
                                    <InputField label="GPA / Percentage" value={edu.gpaOrPercentage} onChange={e => handleSectionChange(index, 'gpaOrPercentage', e.target.value, education, setEducation)} />
                                </div>
                            </DynamicEntry>
                        ))}
                        <AddButton onClick={() => addSectionItem({ degree: '', institution: '', graduationYear: '', gpaOrPercentage: '' }, education, setEducation)}>Add Education</AddButton>
                    </AccordionSection>

                    <AccordionSection title="Skills" iconPath="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M12 6V3m0 18v-2M12 12a6 6 0 110-12 6 6 0 010 12z" defaultOpen={true}>
                        <TextAreaField label="Skills (comma-separated)" value={skills} onChange={e => setSkills(e.target.value)} />
                    </AccordionSection>

                    <AccordionSection title="Experience" iconPath="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" defaultOpen={true}>
                         {experience.map((exp, index) => (
                            <DynamicEntry key={index} onRemove={() => removeSectionItem(index, experience, setExperience)} showRemove={experience.length > 1}>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                                     <InputField label="Job Title" value={exp.jobTitle} onChange={e => handleSectionChange(index, 'jobTitle', e.target.value, experience, setExperience)} />
                                     <InputField label="Company" value={exp.company} onChange={e => handleSectionChange(index, 'company', e.target.value, experience, setExperience)} />
                                     <InputField label="Location" value={exp.location} onChange={e => handleSectionChange(index, 'location', e.target.value, experience, setExperience)} />
                                     <InputField label="Dates" value={exp.dates} onChange={e => handleSectionChange(index, 'dates', e.target.value, experience, setExperience)} />
                                </div>
                                 <TextAreaField label="Description (each line is a bullet point)" value={exp.description} onChange={e => handleSectionChange(index, 'description', e.target.value, experience, setExperience)} />
                            </DynamicEntry>
                        ))}
                        <AddButton onClick={() => addSectionItem({ jobTitle: '', company: '', location: '', dates: '', description: '' }, experience, setExperience)}>Add Experience</AddButton>
                    </AccordionSection>

                    <AccordionSection title="Projects" iconPath="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" defaultOpen={true}>
                        {projects.map((proj, index) => (
                            <DynamicEntry key={index} onRemove={() => removeSectionItem(index, projects, setProjects)} showRemove={projects.length > 1}>
                                <InputField label="Project Name" value={proj.name} onChange={e => handleSectionChange(index, 'name', e.target.value, projects, setProjects)} />
                                <TextAreaField label="Description (each line is a bullet point)" value={proj.description} onChange={e => handleSectionChange(index, 'description', e.target.value, projects, setProjects)} />
                                <InputField label="GitHub Link" type="url" value={proj.githubLink} onChange={e => handleSectionChange(index, 'githubLink', e.target.value, projects, setProjects)} />
                            </DynamicEntry>
                        ))}
                        <AddButton onClick={() => addSectionItem({ name: '', description: '', githubLink: '' }, projects, setProjects)}>Add Project</AddButton>
                    </AccordionSection>
                    
                    <AccordionSection title="Achievements" iconPath="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z" defaultOpen={true}>
                        {achievements.map((ach, index) => (
                            <DynamicEntry key={index} onRemove={() => removeSectionItem(index, achievements, setAchievements)} showRemove={achievements.length > 1}>
                                <InputField label="Achievement" value={ach.name} onChange={e => handleSectionChange(index, 'name', e.target.value, achievements, setAchievements)} />
                                <TextAreaField label="Description (optional)" value={ach.description} onChange={e => handleSectionChange(index, 'description', e.target.value, achievements, setAchievements)} />
                            </DynamicEntry>
                        ))}
                        <AddButton onClick={() => addSectionItem({ name: '', description: '' }, achievements, setAchievements)}>Add Achievement</AddButton>
                    </AccordionSection>

                    <AccordionSection title="Custom Sections" iconPath="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" defaultOpen={true}>
                        {customSections.map((section, index) => (
                             <DynamicEntry key={index} onRemove={() => removeSectionItem(index, customSections, setCustomSections)} showRemove={customSections.length > 1}>
                                <InputField label="Section Title" value={section.title} onChange={e => handleSectionChange(index, 'title', e.target.value, customSections, setCustomSections)} />
                                <TextAreaField label="Content (each line is a new item)" value={section.content} onChange={e => handleSectionChange(index, 'content', e.target.value, customSections, setCustomSections)} />
                            </DynamicEntry>
                        ))}
                        <AddButton onClick={() => addSectionItem({ title: '', content: '' }, customSections, setCustomSections)}>Add Custom Section</AddButton>
                    </AccordionSection>

                    {/* --- Submit Button (***TEXT IS NOW DYNAMIC***) --- */}
                    <div className="flex justify-center pt-6">
                        <button
                            type="submit"
                            className={`w-full max-w-md px-8 py-4 bg-blue-600 text-white font-bold text-lg rounded-full shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all duration-300 ease-in-out transform ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700 hover:scale-105'}`}
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                                    </svg>
                                    Generating Resume...
                                </span>
                            ) : (
                                getSubmitButtonText()
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {showScrollToast && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-black/80 text-white px-6 py-3 rounded-full text-lg font-medium shadow-xl z-50 animate-fade-in-out">
                    Scroll down to proceed
                </div>
            )}
        </div>
    );
};


// --- Helper UI Components (no changes here) ---
const InputField = ({ label, id, ...props }) => (
    <div className="mb-4">
        <label htmlFor={id || label} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <input id={id || label} {...props} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
    </div>
);

const TextAreaField = ({ label, id, ...props }) => (
    <div className="mb-2">
        <label htmlFor={id || label} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <textarea id={id || label} rows="4" {...props} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"></textarea>
    </div>
);

const AddButton = ({ onClick, children }) => (
    <button type="button" onClick={onClick} className="mt-2 flex items-center px-4 py-2 bg-blue-100 text-blue-700 font-semibold rounded-lg hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200">
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
        {children}
    </button>
);

const DynamicEntry = ({ children, onRemove, showRemove }) => (
    <div className="mb-4 p-4 border border-gray-200 rounded-lg bg-gray-50/50 relative space-y-4">
        {showRemove && (
            <button type="button" onClick={onRemove} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-red-600 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500" aria-label="Remove item">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
        )}
        {children}
    </div>
);

export default ResumeForm;