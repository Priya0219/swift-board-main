from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm

from app.api.deps import get_database
from app.schemas.auth import Token, TokenData, UserCreate, UserOut
from app.utils.security import (
    create_access_token,
    get_password_hash,
    verify_password,
)

router = APIRouter()


@router.post("/signup", response_model=UserOut)
async def signup(user_create: UserCreate, db=Depends(get_database)):
    existing = await db["users"].find_one({"email": user_create.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # First user in the organization becomes the Sprint Planner (admin)
    user_count = await db["users"].count_documents({})
    role = "admin" if user_count == 0 else user_create.role

    hashed_password = get_password_hash(user_create.password)
    result = await db["users"].insert_one({
        "name": user_create.name,
        "email": user_create.email,
        "hashed_password": hashed_password,
        "role": role,
    })

    return UserOut(id=str(result.inserted_id), name=user_create.name, email=user_create.email, role=role)


@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db=Depends(get_database)):
    user = await db["users"].find_one({"email": form_data.username})
    if not user or not verify_password(form_data.password, user.get("hashed_password", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_expires = timedelta(minutes=15)
    access_token = create_access_token(
        data={"sub": user["email"]}, expires_delta=access_token_expires
    )
    return Token(
        access_token=access_token,
        name=user.get("name", user["email"]),
        role=user.get("role", "member"),
    )
