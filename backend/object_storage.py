import os
import requests
from uuid import uuid4

REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106"

class ObjectStorageService:
    def __init__(self):
        self.private_object_dir = os.getenv("PRIVATE_OBJECT_DIR", "")
        if not self.private_object_dir:
            raise ValueError("PRIVATE_OBJECT_DIR environment variable is not set")

    def get_upload_url(self) -> str:
        """Get a presigned URL for uploading a file to object storage"""
        object_id = str(uuid4())
        
        # Ensure private_object_dir doesn't end with /
        private_dir = self.private_object_dir.rstrip('/')
        full_path = f"{private_dir}/resumes/{object_id}"
        
        # Parse bucket and object name from path
        # Format: /bucket_name/object_path
        parts = full_path.lstrip('/').split('/', 1)
        if len(parts) < 2:
            raise ValueError(f"Invalid object path: {full_path}")
        
        bucket_name = parts[0]
        object_name = parts[1]
        
        # Request presigned URL from sidecar
        response = requests.post(
            f"{REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url",
            json={
                "bucket_name": bucket_name,
                "object_name": object_name,
                "method": "PUT",
                "expires_at": self._get_expiry_time(900)  # 15 minutes
            },
            headers={"Content-Type": "application/json"}
        )
        
        if not response.ok:
            raise Exception(f"Failed to get signed URL: {response.status_code}")
        
        data = response.json()
        return data["signed_url"]
    
    def download_file_content(self, upload_url: str) -> str:
        """Download file content from object storage"""
        try:
            # Get the upload URL and extract the bucket/object path
            from urllib.parse import urlparse, parse_qs
            parsed = urlparse(upload_url)
            
            # Extract bucket and object from the GCS URL path
            # Format: /bucket_name/object_path?...
            path_parts = parsed.path.lstrip('/').split('/', 1)
            if len(path_parts) < 2:
                raise ValueError(f"Invalid upload URL: {upload_url}")
            
            bucket_name = path_parts[0]
            object_name = path_parts[1]
            
            # Get a signed download URL from sidecar
            response = requests.post(
                f"{REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url",
                json={
                    "bucket_name": bucket_name,
                    "object_name": object_name,
                    "method": "GET",
                    "expires_at": self._get_expiry_time(300)  # 5 minutes
                },
                headers={"Content-Type": "application/json"}
            )
            
            if not response.ok:
                raise Exception(f"Failed to get download URL: {response.status_code}")
            
            download_url = response.json()["signed_url"]
            
            # Download the file content
            file_response = requests.get(download_url)
            if not file_response.ok:
                raise Exception(f"Failed to download file: {file_response.status_code}")
            
            # Try to decode as text, check for binary content
            content = file_response.content
            
            # Check if content contains NULL bytes (binary data)
            if b'\x00' in content:
                raise ValueError("Binary files (PDF, DOCX, etc.) are not supported. Please use plain text files (.txt) or paste your resume content directly.")
            
            # Decode as UTF-8 text
            try:
                return content.decode('utf-8')
            except UnicodeDecodeError:
                raise ValueError("File must be a plain text file. Please use .txt format or paste your resume content directly.")
        except ValueError as e:
            # Re-raise validation errors as-is
            raise e
        except Exception as e:
            raise Exception(f"Error downloading file: {str(e)}")
    
    def normalize_object_path(self, upload_url: str) -> str:
        """Convert upload URL to normalized object path"""
        if not upload_url.startswith("https://storage.googleapis.com/"):
            return upload_url
        
        # Extract path from URL
        from urllib.parse import urlparse
        parsed = urlparse(upload_url)
        raw_path = parsed.path
        
        # Remove private_object_dir prefix to get entity ID
        private_dir = self.private_object_dir.rstrip('/') + '/'
        if not raw_path.startswith(private_dir):
            return raw_path
        
        entity_id = raw_path[len(private_dir):]
        return f"/objects/{entity_id}"
    
    def _get_expiry_time(self, ttl_seconds: int) -> str:
        """Get ISO timestamp for expiry time"""
        from datetime import datetime, timedelta
        expiry = datetime.utcnow() + timedelta(seconds=ttl_seconds)
        return expiry.isoformat() + "Z"

object_storage = ObjectStorageService()
