// import React, { useState } from "react";
// import { useNavigate } from 'react-router-dom';
// import axios from "axios";

// const UploadResume = () => {
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [resumeData, setResumeData] = useState(null);
//   const [error, setError] = useState("");
//   const navigate = useNavigate();

//   const handleFileChange = (e) => {
//     setSelectedFile(e.target.files[0]);
//     setResumeData(null);
//     setError("");
//   };

//   const handleUpload = async () => {
//     if (!selectedFile) {
//       setError("Please select a PDF file!");
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const formData = new FormData();
//     formData.append("file", selectedFile);

//     try {
//       const res = await axios.post("http://localhost:8000/upload", formData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       let rawText = res.data.text;

//       // ✅ Remove ```json and ``` if present
//       rawText = rawText.replace(/```json|```/g, "").trim();

//       let parsedData = null;
//       try {
//         parsedData = JSON.parse(rawText);
//       } catch (e) {
//         console.error("JSON parse error:", e);
//         setError("Failed to parse response from server.");
//       }

//       setResumeData(parsedData);
//     } catch (err) {
//       setError(err.response?.data?.error || "Upload failed. Try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
//       <div className="max-w-4xl w-full">
//         <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
//           {/* Header */}
//           <div className="text-center mb-8">
//             <button
//               onClick={() => navigate('/')}
//               className="absolute top-4 left-4 text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200 flex items-center"
//             >
//               <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
//               </svg>
//               Back to Home
//             </button>
            
//             <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
//               <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
//               </svg>
//             </div>
//             <h1 className="text-3xl font-bold text-gray-800 mb-2">Upload Your Resume</h1>
//             <p className="text-gray-600">
//               Upload your existing resume and we'll extract the information for you
//             </p>
//           </div>

//           {/* File Upload Section */}
//           <div className="mb-6">
//             <label className="block text-sm font-medium text-gray-700 mb-3">
//               Select your resume (PDF only)
//             </label>
//             <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors duration-200">
//               <input
//                 type="file"
//                 accept=".pdf"
//                 onChange={handleFileChange}
//                 className="hidden"
//                 id="file-upload"
//               />
//               <label
//                 htmlFor="file-upload"
//                 className="cursor-pointer block"
//               >
//                 <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
//                 </svg>
//                 {selectedFile ? (
//                   <div>
//                     <p className="text-gray-700 font-medium">{selectedFile.name}</p>
//                     <p className="text-gray-500 text-sm">Click to change file</p>
//                   </div>
//                 ) : (
//                   <div>
//                     <p className="text-gray-700 font-medium">Click to upload your resume</p>
//                     <p className="text-gray-500 text-sm">PDF files only</p>
//                   </div>
//                 )}
//               </label>
//             </div>
//           </div>

//           {/* Error Message */}
//           {error && (
//             <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
//               <div className="flex">
//                 <svg className="w-5 h-5 text-red-400 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                 </svg>
//                 <p className="text-red-800 text-sm">{error}</p>
//               </div>
//             </div>
//           )}

//           {/* Upload Button */}
//           <div className="flex justify-center mb-6">
//             <button
//               onClick={handleUpload}
//               disabled={loading || !selectedFile}
//               className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed"
//             >
//               {loading ? (
//                 <div className="flex items-center">
//                   <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                   </svg>
//                   Processing...
//                 </div>
//               ) : (
//                 "Upload & Extract Data"
//               )}
//             </button>
//           </div>

//           {/* Resume Data Display */}
//           {resumeData && (
//             <div className="bg-green-50 border border-green-200 rounded-lg p-6">
//               <div className="flex items-center mb-4">
//                 <svg className="w-5 h-5 text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//                 </svg>
//                 <h3 className="text-lg font-semibold text-green-800">Resume Data Extracted Successfully!</h3>
//               </div>
              
//               <div className="bg-white rounded-lg p-4 space-y-4">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <h4 className="font-semibold text-gray-800 mb-2">Personal Information</h4>
//                     <p><strong>Name:</strong> {resumeData.name}</p>
//                     <p><strong>Email:</strong> {resumeData.contact?.email}</p>
//                     <p><strong>Phone:</strong> {resumeData.contact?.phone}</p>
//                     {resumeData.contact?.github && (
//                       <p><strong>GitHub:</strong> 
//                         <a href={resumeData.contact.github} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-800 ml-1">
//                           {resumeData.contact.github}
//                         </a>
//                       </p>
//                     )}
//                   </div>
                  
//                   <div>
//                     <h4 className="font-semibold text-gray-800 mb-2">Skills</h4>
//                     <div className="flex flex-wrap gap-1">
//                       {resumeData.skills?.map((skill, index) => (
//                         <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
//                           {skill}
//                         </span>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
                
//                 {resumeData.education && resumeData.education.length > 0 && (
//                   <div>
//                     <h4 className="font-semibold text-gray-800 mb-2">Education</h4>
//                     <ul className="space-y-1">
//                       {resumeData.education.map((edu, index) => (
//                         <li key={index} className="text-sm">
//                           <strong>{edu.degree}</strong> - {edu.institution} ({edu.dates})
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}
                
//                 {resumeData.projects && resumeData.projects.length > 0 && (
//                   <div>
//                     <h4 className="font-semibold text-gray-800 mb-2">Projects</h4>
//                     <ul className="space-y-2">
//                       {resumeData.projects.map((proj, index) => (
//                         <li key={index} className="text-sm">
//                           <strong>{proj.name}</strong>: {proj.description}
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default UploadResume;
