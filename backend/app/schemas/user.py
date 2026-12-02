from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

from datetime import datetime

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    mobile_number: Optional[str] = None
    profile_photo: Optional[str] = None
    institution: Optional[str] = None
    education_level: Optional[str] = None
    course: Optional[str] = None
    department: Optional[str] = None
    current_year: Optional[str] = None
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    mobile_number: Optional[str] = None
    profile_photo: Optional[str] = None
    institution: Optional[str] = None
    education_level: Optional[str] = None
    course: Optional[str] = None
    department: Optional[str] = None
    current_year: Optional[str] = None

class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str

