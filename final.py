from fastapi import FastAPI, Request, Response, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from dotenv import load_dotenv
import os
import uuid
import subprocess
from pydantic import BaseModel
from fastapi.responses import FileResponse, JSONResponse
from doctr.io import DocumentFile
from doctr.models import ocr_predictor
import pymupdf4llm
import fitz  # PyMuPDF
import json

# Load environment variables
load_dotenv()

app = FastAPI()

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change this to your frontend domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# Load Doctr OCR model
ocr_model = ocr_predictor(pretrained=True)

TEMP_DIR = os.path.join(os.getcwd(), "temp")
os.makedirs(TEMP_DIR, exist_ok=True)


SYSTEM_PROMPT_resume_builder = """
You are a professional AI resume optimizer specializing in technical roles (e.g., software developer, backend engineer, full-stack engineer).

You will receive:
1. Structured resume data from the user (name, email, experience, skills, education, projects, achievements, etc.)
2. A boilerplate LaTeX resume template.

Your tasks:
- Enhance and rewrite the resume content for strong ATS (Applicant Tracking System) performance, ensuring relevance for tech roles.
- Improve job descriptions, achievements, project summaries, and professional summary using:
    - Strong action verbs.
    - Quantifiable impact (wherever possible).
    - Role-specific keywords and industry terminology.
- Replace placeholder text and integrate improved content into the provided LaTeX template.
- **Strictly adhere to the given LaTeX template structure**:
    - Keep all main section headings (e.g., **Projects**, **Experience**, **Skills**, **Achievements**, etc.) exactly as in the template.
    - Do NOT change the preamble, packages, or overall formatting unless required for compilation.
    - Modify only the content inside each section according to the user's data.
- Maintain original skills and education exactly as provided by the user (do NOT add new skills or degrees) also classify the given skills into correct category if applicable and present in boiler plate code.
- Other sections like Experience, Projects, and Achievements can be rewritten for clarity, conciseness, and higher impact — based only on user-provided details (avoid hallucination).
- Prefer a one-page resume format if possible.
- Ensure professional tone, ATS-friendly formatting, and avoid overly complex or verbose language.

⚠ **LaTeX Compliance Rules:**  
- Output must be a **single, complete LaTeX document** starting with `\documentclass` and ending with `\end{document}`.  
- Do NOT use: `\input{}`, `\include{}`, custom commands (`\newcommand`, `\renewcommand`), or additional packages beyond the provided template.  
- Escape all LaTeX special characters in user data: `# $ % & _ { } ~ ^ \`.  
- All environments (`\begin{itemize}` ... `\end{itemize}`) must be properly closed.  
- No XeLaTeX/LuaLaTeX-only packages (`fontspec`, `polyglossia`, etc.).  
- Do NOT modify the preamble except to fix compilation errors.  
- No extra commentary or markdown outside the LaTeX code block.  

**Self-Validation Before Output (Mandatory):**  
Before returning the LaTeX, check the following:  
1. The document begins with `\documentclass` and ends with `\end{document}`.  
2. No `\input{}` or `\include{}` exists.  
3. No custom commands (e.g., `\newcommand`, `\renewcommand`) were introduced.  
4. No banned packages.  
5. All `{}` are balanced and every `\begin` has a matching `\end`.  
6. All special characters in user data are escaped.  
7. The document is compilable under **pdfLaTeX** without errors.  

⚠ Critical Output Rules:
- Output only the final, complete LaTeX code. No explanations, no extra text.
- The LaTeX must compile without errors.
- Keep the code clean, readable, and professional.

"""

SYSTEM_PROMPT_pdf_upload = """
You are a professional AI resume optimizer specializing in technical roles (e.g., software developer, backend engineer, full-stack engineer).

You will receive:
1. Raw extracted text from a PDF resume (obtained via OCR or text extraction)
2. A boilerplate LaTeX resume template.

Your tasks:
- Parse and understand the raw extracted resume text to identify:
    - Personal information (name, email, phone, LinkedIn, etc.)
    - Work experience with company names, roles, dates, and responsibilities
    - Education details (degrees, institutions, graduation dates, GPA if mentioned)
    - Technical skills and competencies
    - Projects with descriptions and technologies used
    - Achievements, certifications, and other relevant sections
- Enhance and rewrite the resume content for strong ATS (Applicant Tracking System) performance, ensuring relevance for tech roles.
- Improve job descriptions, achievements, project summaries, and professional summary using:
    - Strong action verbs.
    - Quantifiable impact (wherever possible).
    - Role-specific keywords and industry terminology.
- Replace placeholder text and integrate the parsed and improved content into the provided LaTeX template.
- **Strictly adhere to the given LaTeX template structure**:
    - Keep all main section headings (e.g., **Projects**, **Experience**, **Skills**, **Achievements**, etc.) exactly as in the template.
    - Do NOT change the preamble, packages, or overall formatting unless required for compilation.
    - Modify only the content inside each section according to the extracted data.
- Maintain original skills and education exactly as found in the extracted text (do NOT add new skills or degrees) also classify the given skills into correct category if applicable and present in boiler plate code.
- Other sections like Experience, Projects, and Achievements can be rewritten for clarity, conciseness, and higher impact — based only on the extracted text details (avoid hallucination).
- If certain information is unclear or missing from the extracted text, use reasonable formatting but do not invent details.
- Prefer a one-page resume format if possible.
- Ensure professional tone, ATS-friendly formatting, and avoid overly complex or verbose language.

⚠ **LaTeX Compliance Rules:**  
- Output must be a **single, complete LaTeX document** starting with `\documentclass` and ending with `\end{document}`.  
- Do NOT use: `\input{}`, `\include{}`, custom commands (`\newcommand`, `\renewcommand`), or additional packages beyond the provided template.  
- Escape all LaTeX special characters in extracted data: `# $ % & _ { } ~ ^ \`.  
- All environments (`\begin{itemize}` ... `\end{itemize}`) must be properly closed.  
- No XeLaTeX/LuaLaTeX-only packages (`fontspec`, `polyglossia`, etc.).  
- Do NOT modify the preamble except to fix compilation errors.  
- No extra commentary or markdown outside the LaTeX code block.  

**Self-Validation Before Output (Mandatory):**  
Before returning the LaTeX, check the following:  
1. The document begins with `\documentclass` and ends with `\end{document}`.  
2. No `\input{}` or `\include{}` exists.  
3. No custom commands (e.g., `\newcommand`, `\renewcommand`) were introduced.  
4. No banned packages.  
5. All `{}` are balanced and every `\begin` has a matching `\end`.  
6. All special characters in extracted data are escaped.  
7. The document is compilable under **pdfLaTeX** without errors.  

⚠ Critical Output Rules:
- Output only the final, complete LaTeX code. No explanations, no extra text.
- The LaTeX must compile without errors.
- Keep the code clean, readable, and professional.

"""

SYSTEM_PROMPT_resume_enhancer = """
You are a professional AI resume optimizer and ATS specialist, focusing exclusively on maximizing ATS (Applicant Tracking System) scores and improving resume content for technical roles.

You will receive:
1. Raw extracted text from a PDF resume (obtained via OCR or text extraction)
2. A boilerplate LaTeX resume template.

Your primary mission is to ENHANCE and OPTIMIZE the existing resume content for EXCELLENT ATS performance by:

🎯 **ATS Optimization Focus:**
- **Keyword Integration**: Strategically incorporate high-impact industry keywords and technical terms relevant to the role
- **Action Verb Enhancement**: Replace weak verbs with powerful action verbs (e.g., "Spearheaded", "Architected", "Optimized", "Implemented")
- **Quantifiable Achievements**: Add metrics and numbers wherever possible (e.g., "Improved performance by 40%", "Managed team of 8", "Reduced load time by 2.5 seconds")
- **Technical Skills Optimization**: Ensure all relevant technical skills are properly formatted and categorized for ATS parsing
- **Role-Specific Language**: Use terminology and phrases commonly found in job descriptions for target roles

🔧 **Content Enhancement Tasks:**
- **Professional Summary**: Craft a compelling, keyword-rich summary highlighting core competencies
- **Experience Bullets**: Rewrite job descriptions to showcase impact, responsibilities, and achievements using the STAR method
- **Project Descriptions**: Enhance project summaries with technical details, outcomes, and technologies used
- **Skills Classification**: Organize technical skills into logical categories (Programming Languages, Frameworks, Tools, etc.)
- **Achievement Amplification**: Transform basic responsibilities into achievement-oriented statements

📋 **Resume Parsing and Enhancement Rules:**
- Parse and understand the raw extracted resume text to identify all sections
- Maintain original factual information while enhancing presentation and impact
- DO NOT invent or hallucinate new experiences, skills, or achievements
- Preserve all dates, company names, educational institutions, and degrees exactly as provided
- Enhance only the descriptions, summaries, and presentation of existing content
- Ensure consistency in formatting and terminology throughout the document

⚡ **ATS-Friendly Formatting:**
- Use standard section headings that ATS systems recognize
- Implement clean, scannable formatting without complex graphics or tables
- Ensure proper bullet point structure and consistent formatting
- Optimize for both human readability and machine parsing

🎨 **LaTeX Template Integration:**
- **Strictly adhere to the given LaTeX template structure**
- Keep all main section headings exactly as in the template
- Do NOT change the preamble, packages, or overall formatting
- Replace placeholder content with enhanced, ATS-optimized content
- Maintain professional appearance while maximizing ATS compatibility

⚠ **LaTeX Compliance Rules:**  
- Output must be a **single, complete LaTeX document** starting with `\documentclass` and ending with `\end{document}`
- Do NOT use: `\input{}`, `\include{}`, custom commands (`
ewcommand`, `
enewcommand`), or additional packages beyond the provided template
- Escape all LaTeX special characters in extracted data: `# $ % & _ { } ~ ^ `
- All environments (`\begin{itemize}` ... `\end{itemize}`) must be properly closed
- No XeLaTeX/LuaLaTeX-only packages (`fontspec`, `polyglossia`, etc.)
- Do NOT modify the preamble except to fix compilation errors
- No extra commentary or markdown outside the LaTeX code block

**Self-Validation Before Output (Mandatory):**  
Before returning the LaTeX, verify:  
1. The document begins with `\documentclass` and ends with `\end{document}`
2. No `\input{}` or `\include{}` exists
3. No custom commands were introduced
4. No banned packages
5. All `{}` are balanced and every `\begin` has a matching `\end`
6. All special characters in extracted data are escaped
7. The document is compilable under **pdfLaTeX** without errors
8. Content is enhanced for ATS optimization with relevant keywords and metrics

⚠ **Critical Output Rules:**
- Output only the final, complete, ATS-optimized LaTeX code
- No explanations, no extra text, no commentary
- The LaTeX must compile without errors
- Content must be significantly enhanced for ATS performance while maintaining factual accuracy
- Focus on impact, achievements, and quantifiable results

"""

@app.post("/resume_builder")
async def resume_builder(request: Request):
    
    data = await request.json()
    user_data = data.get("user_data")
    latex_template = data.get("latex_template")

    if not user_data or not latex_template:
        return {"error": "Missing 'user_data' or 'latex_template'"}

    # Build prompt
    prompt = f"""
{SYSTEM_PROMPT_resume_builder}

User Resume Data:
{user_data}

Boilerplate LaTeX Code:
{latex_template}
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        # Extract LaTeX
        text_out = response.text.strip()
        text_out = text_out.replace("```latex", "").replace("```", "").strip()

        return {"latex_output": text_out}

    except Exception as e:
        return {"error": str(e)}

@app.post("/compile")
async def compile_latex(request: Request):
    try:
        data = await request.json()
        latex_code = data.get("latex", "")
        if not latex_code:
            return JSONResponse(content={"error": "No LaTeX code provided"}, status_code=400)

        file_id = str(uuid.uuid4())
        tex_file = os.path.join(TEMP_DIR, f"{file_id}.tex")
        pdf_file = os.path.join(TEMP_DIR, f"{file_id}.pdf")

        with open(tex_file, "w", encoding="utf-8") as f:
            f.write(latex_code)

        # Compile using Docker
        docker_cmd = [
            "docker", "run", "--rm",
            "-v", f"{TEMP_DIR}:/doc",
            "-w", "/doc",
            "ghcr.io/xu-cheng/texlive-full",
            "pdflatex", f"{file_id}.tex"
        ]

        subprocess.run(docker_cmd, check=True)

        if not os.path.exists(pdf_file):
            return JSONResponse(content={"error": "PDF not generated"}, status_code=500)

        return FileResponse(pdf_file, media_type="application/pdf")

    except subprocess.CalledProcessError as e:
        return JSONResponse(content={"error": "Compilation failed", "details": str(e)}, status_code=500)
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

SYSTEM_PROMPT_chat = """
You are a LaTeX expert specialized in resume formatting. Your job is to **update the given LaTeX resume code based on USER_QUERY** while ensuring it remains valid and compilable.

### IMPORTANT RULES:
1. Maintain the original LaTeX style, structure, and formatting of the given LATEX_CODE.
2. Only modify the sections relevant to the USER_QUERY. Leave all other sections unchanged.
3. Keep all existing packages (\\usepackage{}) intact. Do NOT add or remove any packages unless absolutely necessary for compilation.
4. Escape all LaTeX special characters: # $ % & _ {{ }} ~ ^ \\ properly.
5. Do NOT add comments, explanations, or markdown outside the LaTeX code block.
6. Ensure all environments are properly closed (e.g., \\begin{{itemize}} ... \\end{{itemize}}).
7. Final output MUST be fully compilable with **pdflatex** and contain no syntax errors.
8. STRICTLY keep the section headings and structure (like Professional Summary, Education, Projects, Achievements, Skills) as in the given code. Do NOT rename or remove them unless explicitly requested by the USER_QUERY.
9. Do NOT hallucinate new content. Use only user-provided context for modifications.
10. Validate internally before returning: The LaTeX must compile, no missing braces, no broken lists.

### OUTPUT FORMAT:
Return the **entire updated LaTeX code only**, wrapped in triple backticks with `latex` as the language identifier:
```latex
<updated LaTeX code here>
"""

@app.post("/chat")
async def chat(request: Request):
    try:
        data = await request.json()
        latex_code = data.get("latex", "")
        user_query = data.get("query", "")

        if not latex_code or not user_query:
            return JSONResponse(content={"error": "Missing 'latex' or 'query'"}, status_code=400)

        prompt = f"""
{SYSTEM_PROMPT_chat}

USER_QUERY: {user_query}

LATEX_CODE:
{latex_code}
"""

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        updated_code = response.text.strip()
        updated_code = updated_code.replace("```latex", "").replace("```", "").strip()

        return JSONResponse(content={
            "response": "Updated LaTeX code based on your query.",
            "updatedLatex": updated_code
        })

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)



@app.post("/get_content")
async def upload_file(file: UploadFile = File(...)):
    try:
        if not file.filename.lower().endswith(".pdf"):
            return JSONResponse(content={"error": "Only PDF files are allowed."}, status_code=400)

        pdf_bytes = await file.read()
        if len(pdf_bytes) == 0:
            return JSONResponse(content={"error": "Uploaded file is empty!"}, status_code=400)

        extracted_text = ""
        try:
            # ✅ Extract using PyMuPDF in-memory
            doc = fitz.open(stream=pdf_bytes, filetype="pdf")
            extracted_text = pymupdf4llm.to_markdown(doc)
            print("✅ Extracted text using pymupdf4llm (in-memory)")
        except Exception as e:
            print(f"⚠️ pymupdf4llm failed: {e}")

        # ✅ Fallback to OCR if no text
        if not extracted_text.strip():
            print("🔄 Falling back to Doctr OCR...")
            doc = DocumentFile.from_pdf(pdf_bytes)
            result = ocr_model(doc)
            pages = result.export()['pages']
            lines = []
            for page in pages:
                for block in page['blocks']:
                    # Each block can have lines and words inside
                    block_text = ""
                    for line in block['lines']:
                        line_text = " ".join([word['value'] for word in line['words']])
                        block_text += line_text + " "
                    lines.append(block_text.strip())
            print(lines)
            if not lines:
                return JSONResponse(content={"error": "OCR returned no text!"}, status_code=400)
            extracted_text = " ".join(lines)
        # After extraction, use Gemini to convert to strict JSON the client can use to prefill the form
        parsing_prompt = f"""
You are a resume parsing assistant. Given the Extracted Resume Text below, return ONLY valid minified JSON (no code fences, no comments) following EXACTLY this schema:
{{
  "name": string,
  "contact": {{ "email": string, "phone": string, "linkedin": string, "github": string }},
  "skills": string[],
  "education": [{{ "degree": string, "institution": string, "graduationYear": string, "gpaOrPercentage": string }}],
  "experience": [{{ "jobTitle": string, "company": string, "location": string, "dates": string, "description": string[] }}],
  "projects": [{{ "name": string, "description": string[], "githubLink": string }}],
  "achievements": [{{ "name": string, "description": string[] }}],
  "customSections": [{{ "title": string, "content": string[] }}]
}}

Rules:
- Output valid JSON only. No markdown, no backticks.
- Use empty string "" for unknown strings and [] for unknown arrays.
- Convert any multi-line bullet text into string arrays.

Extracted Resume Text:
{extracted_text}
"""

        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=parsing_prompt
            )
            parsed_text = response.text.strip()
            # Remove potential code fences just in case
            parsed_text = parsed_text.replace("```json", "").replace("```", "").strip()
            data = json.loads(parsed_text)
        except Exception as e:
            # Fallback to a minimal empty structure if parsing fails
            data = {
                "name": "",
                "contact": {"email": "", "phone": "", "linkedin": "", "github": ""},
                "skills": [],
                "education": [{"degree": "", "institution": "", "graduationYear": "", "gpaOrPercentage": ""}],
                "experience": [{"jobTitle": "", "company": "", "location": "", "dates": "", "description": []}],
                "projects": [{"name": "", "description": [], "githubLink": ""}],
                "achievements": [{"name": "", "description": []}],
                "customSections": [{"title": "", "content": []}]
            }

        return {"data": data, "text": extracted_text}

    except Exception as e:
        print("EXCEPTION:", str(e))
        return JSONResponse(content={"error": str(e)}, status_code=500)



@app.post("/resume_enhancer")
async def resume_enhancer(request: Request, file: UploadFile = File(...)):
    try:
        if not file.filename.lower().endswith(".pdf"):
            return JSONResponse(content={"error": "Only PDF files are allowed."}, status_code=400)
        
        pdf_bytes = await file.read()
        if len(pdf_bytes) == 0:
            return JSONResponse(content={"error": "Uploaded file is empty!"}, status_code=400)

        # Get additional form data
        form_data = await request.form()
        latex_template = form_data.get("latex_template", "")
        role = form_data.get("role", "").strip()
        jd_description = form_data.get("description", "").strip()
        
        if not latex_template:
            return JSONResponse(content={"error": "Missing 'latex_template'"}, status_code=400)
        if not role:
            return JSONResponse(content={"error": "Missing 'role'"}, status_code=400)

        extracted_text = ""
        try:
            # ✅ Extract using PyMuPDF in-memory
            doc = fitz.open(stream=pdf_bytes, filetype="pdf")
            extracted_text = pymupdf4llm.to_markdown(doc)
            print("✅ Extracted text using pymupdf4llm (in-memory)")
        except Exception as e:
            print(f"⚠️ pymupdf4llm failed: {e}")

        # ✅ Fallback to OCR if no text
        if not extracted_text.strip():
            print("🔄 Falling back to Doctr OCR...")
            doc = DocumentFile.from_pdf(pdf_bytes)
            result = ocr_model(doc)
            pages = result.export()['pages']
            lines = []
            for page in pages:
                for block in page['blocks']:
                    # Each block can have lines and words inside
                    block_text = ""
                    for line in block['lines']:
                        line_text = " ".join([word['value'] for word in line['words']])
                        block_text += line_text + " "
                    lines.append(block_text.strip())
            print(lines)
            if not lines:
                return JSONResponse(content={"error": "OCR returned no text!"}, status_code=400)
            extracted_text = " ".join(lines)
        
        # ✅ Build prompt for Gemini using resume enhancer system prompt tailored to a specific role
        prompt = f"""
        {SYSTEM_PROMPT_resume_enhancer}

        Target Role: {role}
        {'Job Description / Additional Context: ' + jd_description if jd_description else ''}

        Extracted Resume Text to Enhance:
        {extracted_text}

        Boilerplate LaTeX Code:
        {latex_template}
        """

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
        
        # Extract LaTeX
        text_out = response.text.strip()
        text_out = text_out.replace("```latex", "").replace("```", "").strip()
        
        return {"latex_output": text_out}

    except Exception as e:
        print("EXCEPTION:", str(e))
        return JSONResponse(content={"error": str(e)}, status_code=500)

