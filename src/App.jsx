import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';       
import CoverPage from './com/CoverPage';
import ResumeForm from './com/ResumeForm';
import TemplateSelection from './com/TemplateSelection';
import BuilderOptions from './com/BuilderOptions';
import Uploadwithfile from './com/Uploadwithfile';
import ResumeEnhancer from './com/ResumeEnhancer';
import Result from './com/Result';
import ChatBot from './com/ChatBot';
import LaTeXEditor from './com/LaTeXEditor';
import UploadResume from './com/UploadResume';

function App() {
  return (
    <div className="App">
      <Router>
        <Routes>
          <Route path="/" element={<CoverPage />} />
          <Route path="/resume-form" element={<ResumeForm />} />
          <Route path="/template" element={<TemplateSelection />} />
          <Route path="/builder-options" element={<BuilderOptions />} />
          <Route path="/upload-with-file" element={<Uploadwithfile />} />
          <Route path="/resume-enhancer" element={<ResumeEnhancer />} />
          <Route path="/result" element={<Result />} />
          <Route path="/ChatBot" element={<ChatBot />} />
          <Route path="/LaTeXEditor" element={<LaTeXEditor />} />
          <Route path="/UploadResume" element={<UploadResume />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
