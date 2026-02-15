from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import PyPDF2
import docx
import io
import re

app = FastAPI(title="CV Extraction Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def clean_text(text: str) -> str:
    """Clean and normalize extracted text"""
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    # Remove special characters but keep important punctuation
    text = re.sub(r'[^\w\s.,;:()\-\/]', '', text)
    return text.strip()

def extract_from_pdf(file_content: bytes) -> str:
    """Extract text from PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return clean_text(text)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to extract PDF: {str(e)}")

def extract_from_docx(file_content: bytes) -> str:
    """Extract text from DOCX file"""
    try:
        doc = docx.Document(io.BytesIO(file_content))
        text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
        return clean_text(text)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to extract DOCX: {str(e)}")

def extract_from_doc(file_content: bytes) -> str:
    """Extract text from DOC file (legacy format)"""
    # For .doc files, you might need additional libraries like antiword or textract
    # For now, return a placeholder
    raise HTTPException(
        status_code=400, 
        detail="Legacy .doc format not supported. Please convert to .docx or .pdf"
    )

@app.post("/extract-text")
async def extract_text(file: UploadFile = File(...)):
    """
    Extract text from uploaded CV file
    Supports: PDF, DOCX
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")
    
    # Read file content
    content = await file.read()
    
    # Determine file type and extract text
    file_ext = file.filename.lower().split('.')[-1]
    
    if file_ext == 'pdf':
        text = extract_from_pdf(content)
    elif file_ext == 'docx':
        text = extract_from_docx(content)
    elif file_ext == 'doc':
        text = extract_from_doc(content)
    else:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format: {file_ext}"
        )
    
    if not text or len(text) < 50:
        raise HTTPException(
            status_code=400,
            detail="Could not extract meaningful text from file"
        )
    
    return {
        "text": text,
        "length": len(text),
        "word_count": len(text.split())
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)