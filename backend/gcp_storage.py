import os
import json
from google.cloud import storage
from datetime import datetime, timedelta
from typing import Optional

class GCPStorageService:
    """Service for managing file uploads to Google Cloud Storage with user-based folders"""
    
    def __init__(self):
        # Get credentials from environment
        credentials_json = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
        self.project_id = os.getenv("GCP_PROJECT_ID")
        self.bucket_name = os.getenv("GCS_BUCKET_NAME")
        
        if not credentials_json or not self.project_id or not self.bucket_name:
            raise ValueError("Missing GCP credentials. Please set GOOGLE_APPLICATION_CREDENTIALS, GCP_PROJECT_ID, and GCS_BUCKET_NAME")
        
        # Parse credentials JSON
        credentials_dict = json.loads(credentials_json)
        
        # Initialize GCS client
        self.client = storage.Client.from_service_account_info(
            credentials_dict,
            project=self.project_id
        )
        self.bucket = self.client.bucket(self.bucket_name)
    
    def sanitize_filename(self, filename: str) -> str:
        """Sanitize filename for safe cloud storage"""
        import re
        # Replace spaces and special characters with underscores
        safe_name = re.sub(r'[^a-zA-Z0-9._-]', '_', filename)
        # Remove multiple consecutive underscores
        safe_name = re.sub(r'_+', '_', safe_name)
        # Ensure it's lowercase for consistency
        return safe_name.lower()
    
    def get_user_folder_path(self, username: str, filename: str) -> str:
        """Generate GCS object path with username-based folder structure"""
        # Sanitize filename
        safe_filename = self.sanitize_filename(filename)
        # Format: users/{username}/resumes/{timestamp}_{filename}
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        return f"users/{username}/resumes/{timestamp}_{safe_filename}"
    
    def upload_file(self, file_content: bytes, username: str, filename: str, content_type: str = "application/octet-stream") -> str:
        """
        Upload file to GCS with username-based folder structure
        Returns the GCS object path (not a signed URL)
        """
        # Generate path with user folder
        object_path = self.get_user_folder_path(username, filename)
        
        # Create blob and upload
        blob = self.bucket.blob(object_path)
        blob.upload_from_string(file_content, content_type=content_type)
        
        # Return the object path for storage in database
        return object_path
    
    def download_file(self, object_path: str) -> bytes:
        """Download file content from GCS"""
        blob = self.bucket.blob(object_path)
        
        if not blob.exists():
            raise FileNotFoundError(f"File not found in GCS: {object_path}")
        
        return blob.download_as_bytes()
    
    def generate_signed_url(self, object_path: str, expiration_minutes: int = 60) -> str:
        """Generate a signed URL for temporary access to a file"""
        blob = self.bucket.blob(object_path)
        
        url = blob.generate_signed_url(
            version="v4",
            expiration=timedelta(minutes=expiration_minutes),
            method="GET"
        )
        
        return url
    
    def delete_file(self, object_path: str) -> bool:
        """Delete a file from GCS"""
        blob = self.bucket.blob(object_path)
        
        if blob.exists():
            blob.delete()
            return True
        return False
    
    def get_public_url(self, object_path: str) -> str:
        """Get the public URL for a file (for reference, not for direct access)"""
        return f"gs://{self.bucket_name}/{object_path}"
