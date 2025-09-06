import React, { useState, useEffect } from "react";
import axios from "axios";
import ChatBot from "./ChatBot";
import { useLocation, useNavigate } from 'react-router-dom';
import "./LaTeXEditor.css";

const LaTeXEditor = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Default LaTeX template
  const defaultLatex = `\\documentclass{article}
\\usepackage[utf8]{inputenc}
\\usepackage[margin=1in]{geometry}
\\usepackage{amsmath}
\\usepackage{amsfonts}
\\usepackage{amssymb}

\\title{Your Document Title}
\\author{Your Name}
\\date{\\today}

\\begin{document}

\\maketitle

\\section{Introduction}

Write your content here...

\\subsection{Example Math}
Here's an inline equation: $E = mc^2$

And a display equation:
\\begin{equation}
\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}
\\end{equation}

\\end{document}`;

  const [latex, setLatex] = useState(defaultLatex);
  const [resumeData, setResumeData] = useState(null);

  // Effect to handle incoming LaTeX code from template selection
  useEffect(() => {
    if (location.state && location.state.latexCode) {
      setLatex(location.state.latexCode);
      setResumeData(location.state.resumeData || null);
    }
  }, [location.state]);
  const [pdfUrl, setPdfUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showShortcutToast, setShowShortcutToast] = useState(false);

  const handleCompile = async () => {
    setIsLoading(true);
    setError("");

    // // Clean the LaTeX code
    // let cleanedLatex = latex.replace(/```latex/g, "").replace(/```/g, "").trim();
    // if (cleanedLatex.startsWith("latex")) {
    //   cleanedLatex = cleanedLatex.substring(5).trim();
    // }
    
    // Update the state with the cleaned LaTeX code
    // setLatex(cleanedLatex);

    try {
      const response = await axios.post("http://localhost:8000/compile", {
        latex: latex,
      }, { responseType: 'blob' });

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch (err) {
      console.error("Error compiling LaTeX", err);
      setError(err.response?.data?.message || "Failed to compile LaTeX. Please check your code and try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const handleKeyDown = (e) => {
    // Tab key for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newValue = latex.substring(0, start) + '  ' + latex.substring(end);
      setLatex(newValue);
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
    
    // Ctrl+Enter for quick compile
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleCompile();
    }
  };
  // Global keyboard shortcut handler
  const handleGlobalKeyDown = (e) => {
    // Ctrl+Enter for quick compile (works globally)
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      
      // Show toast notification
      setShowShortcutToast(true);
      setTimeout(() => setShowShortcutToast(false), 2000);
      
      handleCompile();
    }
  };

  // Add global event listener for keyboard shortcuts
  React.useEffect(() => {
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [latex]); // Re-bind when latex changes to have fresh context

  const insertTemplate = (template) => {
    const templates = {
      equation: `\\begin{equation}
  
\\end{equation}`,
      itemize: `\\begin{itemize}
  \\item 
\\end{itemize}`,
      table: `\\begin{table}[h]
\\centering
\\begin{tabular}{|c|c|}
\\hline
Header 1 & Header 2 \\\\
\\hline
Row 1 & Data \\\\
\\hline
\\end{tabular}
\\caption{Your table caption}
\\end{table}`,
      figure: `\\begin{figure}[h]
\\centering
% \\includegraphics[width=0.8\\textwidth]{image.png}
\\caption{Your figure caption}
\\label{fig:your-label}
\\end{figure}`
    };
    
    const template_text = templates[template];
    if (template_text) {
      setLatex(prev => prev + '\n\n' + template_text + '\n');
    }
  };
  const handleLatexUpdate = (newLatexCode) => {
    setLatex(newLatexCode);
  };

  // Function to regenerate resume with original template and data
  // ...existing code...

  return (
    <div className="latex-editor">
      <div className="editor-panel">        <div className="panel-header">
          <div className="header-left">
            <h3>LaTeX Editor</h3>
            <span className="shortcut-hint">
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to compile
            </span>
            {/* Navigation buttons */}
            <div className="nav-buttons" style={{marginLeft: '20px'}}>
              <button 
                onClick={() => navigate('/')} 
                className="nav-btn"
                title="Back to Resume Form"
                style={{marginRight: '10px', padding: '5px 10px', background: '#6b7280', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
              >
                ← Form
              </button>
              <button 
                onClick={() => navigate('/template', { state: { resumeData } })} 
                className="nav-btn"
                title="Back to Template Selection"
                style={{padding: '5px 10px', background: '#6b7280', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
              >
                ← Templates
              </button>
            </div>
          </div>
          <div className="header-actions">
            <div className="template-buttons">
              <button onClick={() => insertTemplate('equation')} className="template-btn" title="Insert Equation">∑</button>
              <button onClick={() => insertTemplate('itemize')} className="template-btn" title="Insert List">•</button>
              <button onClick={() => insertTemplate('table')} className="template-btn" title="Insert Table">⊞</button>
              <button onClick={() => insertTemplate('figure')} className="template-btn" title="Insert Figure">🖼</button>
            </div>
            {/* Add regenerate button if we have resume data */}
            {/* ...existing code... */}
            <button 
              onClick={handleCompile} 
              className={`compile-btn ${isLoading ? 'loading' : ''}`}
              disabled={isLoading}
              title="Compile PDF (Ctrl+Enter)"
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Compiling...
                </>
              ) : (
                <>
                  <span className="icon">▶</span>
                  <span className="compile-text">
                    Compile PDF
                    <span className="shortcut-badge">Ctrl+Enter</span>
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
        <div className="editor-content">
          <textarea
            value={latex}
            onChange={(e) => setLatex(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter your LaTeX code here..."
            className="latex-input"
            spellCheck={false}
          />
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠</span>
              {error}
            </div>
          )}
        </div>
      </div>
      
      <div className="preview-panel">
        <div className="panel-header">
          <h3>PDF Preview</h3>
          {pdfUrl && (
            <button 
              onClick={() => window.open(pdfUrl, '_blank')} 
              className="open-btn"
              title="Open in new tab"
            >
              <span className="icon">↗</span>
              Open
            </button>
          )}
        </div>
        <div className="pdf-container">
          {pdfUrl ? (
            <iframe 
              src={pdfUrl} 
              className="pdf-viewer"
              title="PDF Preview"
            />
          ) : (
            <div className="placeholder">
              <div className="placeholder-icon">📄</div>
              <p>Compile your LaTeX code to see the PDF preview</p>              <div className="placeholder-tips">
                <h4>Quick Tips:</h4>
                <ul>
                  <li>Use <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to compile quickly (works anywhere!)</li>
                  <li>Click template buttons for common structures</li>
                  <li>Press <kbd>Tab</kbd> for indentation in editor</li>
                  <li>💬 Use the chat assistant for help!</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>      {/* ChatBot Component */}
      <ChatBot 
        latexCode={latex}
        onLatexUpdate={handleLatexUpdate}
      />

      {/* Shortcut Toast Notification */}
      {showShortcutToast && (
        <div className="shortcut-toast">
          <span className="toast-icon">⚡</span>
          <span>Compiling with Ctrl+Enter</span>
        </div>
      )}
    </div>
  );
};

export default LaTeXEditor;
