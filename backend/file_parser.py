import fitz  # PyMuPDF
from docx import Document
from typing import Optional
import io

class FileParserService:
    """Service for extracting text from PDF, DOCX, and TXT files"""
    
    @staticmethod
    def extract_text_from_pdf(file_content: bytes) -> str:
        """Extract text from PDF file using PyMuPDF"""
        try:
            # Open PDF from bytes
            doc = fitz.open(stream=file_content, filetype="pdf")
            text_parts: list[str] = []
            
            # Extract text from all pages
            for page in doc:
                page_text = page.get_text()
                if page_text:
                    text_parts.append(str(page_text))
            
            doc.close()
            
            text = "".join(text_parts)
            
            if not text.strip():
                raise ValueError("PDF appears to be empty or contains only images. Please use a PDF with selectable text.")
            
            return text.strip()
        except Exception as e:
            raise Exception(f"Error parsing PDF: {str(e)}")
    
    @staticmethod
    def extract_text_from_docx(file_content: bytes) -> str:
        """Extract text from DOCX file using python-docx"""
        try:
            # Open DOCX from bytes
            doc = Document(io.BytesIO(file_content))
            text_parts = []
            
            # Extract text from paragraphs
            for paragraph in doc.paragraphs:
                if paragraph.text.strip():
                    text_parts.append(paragraph.text)
            
            # Extract text from tables
            for table in doc.tables:
                for row in table.rows:
                    for cell in row.cells:
                        if cell.text.strip():
                            text_parts.append(cell.text)
            
            text = "\n".join(text_parts)
            
            if not text.strip():
                raise ValueError("DOCX file appears to be empty")
            
            return text.strip()
        except Exception as e:
            raise Exception(f"Error parsing DOCX: {str(e)}")
    
    @staticmethod
    def extract_text_from_txt(file_content: bytes) -> str:
        """Extract text from TXT file"""
        try:
            # Try UTF-8 first
            try:
                text = file_content.decode('utf-8')
            except UnicodeDecodeError:
                # Fallback to latin-1 if UTF-8 fails
                text = file_content.decode('latin-1')
            
            if not text.strip():
                raise ValueError("Text file appears to be empty")
            
            return text.strip()
        except Exception as e:
            raise Exception(f"Error parsing text file: {str(e)}")
    
    @staticmethod
    def sanitize_text(text: str) -> str:
        """Remove NUL bytes and other problematic control characters from text"""
        # Remove NUL bytes and other control characters except newlines, tabs, and carriage returns
        sanitized = ''.join(char for char in text if char == '\n' or char == '\t' or char == '\r' or ord(char) >= 32)
        return sanitized.strip()
    
    @staticmethod
    def parse_file(file_content: bytes, filename: str) -> str:
        """
        Parse file and extract text based on file extension
        Supports: .pdf, .docx, .txt
        """
        # Get file extension
        extension = filename.lower().split('.')[-1]
        
        if extension == 'pdf':
            raw_text = FileParserService.extract_text_from_pdf(file_content)
        elif extension in ['docx', 'doc']:
            raw_text = FileParserService.extract_text_from_docx(file_content)
        elif extension == 'txt':
            raw_text = FileParserService.extract_text_from_txt(file_content)
        else:
            raise ValueError(f"Unsupported file type: .{extension}. Please upload PDF, DOCX, or TXT files.")
        
        # Sanitize the extracted text to remove NUL bytes and control characters
        return FileParserService.sanitize_text(raw_text)
