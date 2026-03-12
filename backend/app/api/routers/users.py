from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_current_user, get_database

router = APIRouter()


@router.get("/")
async def list_users(current_user=Depends(get_current_user)):
    """Return all org members. Accessible by all authenticated users (needed for assignment dropdown)."""
    db = get_database()
    users = await db["users"].find({}, {"hashed_password": 0}).to_list(length=500)
    return [
        {
            "id": str(u["_id"]),
            "name": u.get("name", u["email"]),
            "email": u["email"],
            "role": u.get("role", "member"),
        }
        for u in users
    ]


@router.patch("/{user_email}/role")
async def update_user_role(user_email: str, data: dict, current_user=Depends(get_current_user)):
    """Allow admin to change a user's role."""
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admins can change roles")

    new_role = data.get("role")
    if new_role not in ("admin", "member"):
        raise HTTPException(status_code=400, detail="role must be 'admin' or 'member'")

    db = get_database()
    result = await db["users"].update_one({"email": user_email}, {"$set": {"role": new_role}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Role updated"}
