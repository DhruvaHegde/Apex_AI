import os
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from jose import JWTError, jwt

from app.core.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, Token, UserResponse

router = APIRouter()

SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 # 7 days

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    if hashed_password is None:
        return False
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

@router.post("/auth/register", response_model=Token)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user_in.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_password = get_password_hash(user_in.password)
    new_user = User(
        name=user_in.name,
        email=user_in.email,
        password_hash=hashed_password
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(new_user.id)}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/auth/login", response_model=Token)
def login(user_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_in.email).first()
    if not user or not verify_password(user_in.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id)}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

from app.core.auth import get_current_user
from app.schemas.user import UserProfileUpdate, PasswordChangeRequest
import re

@router.get("/auth/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/auth/profile", response_model=UserResponse)
def update_profile(
    profile_data: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Validate mobile number format if provided
    if profile_data.mobile_number:
        clean_phone = profile_data.mobile_number.strip()
        # Basic validation: starts with optional + and contains digits, length between 7 and 18
        if not re.match(r"^\+?[0-9\s\-()]{7,18}$", clean_phone):
            raise HTTPException(status_code=400, detail="Invalid mobile number format. Please include country code, e.g. +91 9876543210")
        current_user.mobile_number = clean_phone
    elif profile_data.mobile_number == "":
        current_user.mobile_number = None

    if profile_data.name is not None:
        trimmed_name = profile_data.name.strip()
        if not trimmed_name:
            raise HTTPException(status_code=400, detail="Name cannot be empty.")
        current_user.name = trimmed_name

    if profile_data.profile_photo is not None:
        current_user.profile_photo = profile_data.profile_photo.strip() if profile_data.profile_photo else None

    if profile_data.institution is not None:
        current_user.institution = profile_data.institution.strip() if profile_data.institution else None

    if profile_data.education_level is not None:
        valid_levels = ["School", "Diploma", "Undergraduate", "Postgraduate", "Other"]
        if profile_data.education_level and profile_data.education_level not in valid_levels:
            raise HTTPException(status_code=400, detail=f"Education level must be one of: {', '.join(valid_levels)}")
        current_user.education_level = profile_data.education_level

    if profile_data.course is not None:
        current_user.course = profile_data.course.strip() if profile_data.course else None

    if profile_data.department is not None:
        current_user.department = profile_data.department.strip() if profile_data.department else None

    if profile_data.current_year is not None:
        current_user.current_year = profile_data.current_year.strip() if profile_data.current_year else None

    current_user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(current_user)
    return current_user

@router.post("/auth/change-password")
def change_password(
    data: PasswordChangeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.password_hash or not verify_password(data.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")

    if len(data.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")

    current_user.password_hash = get_password_hash(data.new_password)
    current_user.updated_at = datetime.utcnow()
    db.commit()
    return {"status": "success", "message": "Password updated successfully."}

