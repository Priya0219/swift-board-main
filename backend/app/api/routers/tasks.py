from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_current_user, get_database
from app.utils.encryption import encrypt, decrypt

router = APIRouter()


@router.get("/", status_code=status.HTTP_200_OK)
async def list_tasks(board_id: str | None = None, current_user=Depends(get_current_user)):
    db = get_database()
    query = {"user_id": current_user["email"]}
    if board_id:
        query["board_id"] = board_id

    # All authenticated users see all tasks — assignee name is shown on each task
    tasks = await db["tasks"].find(query).to_list(length=200)
    return [
        {
            "id": str(t["_id"]),
            "title": t["title"],
            "description": decrypt(t.get("description", "")),
            "priority": t.get("priority", "low"),
            "created_at": t.get("created_at"),
            "column_id": t.get("column_id"),
            "board_id": t.get("board_id"),
            "user_id": t.get("user_id"),
            "assigned_to": t.get("assigned_to", ""),
            "due_date": t.get("due_date", ""),
        }
        for t in tasks
    ]


@router.post("/create", status_code=status.HTTP_201_CREATED)
async def create_task(data: dict, current_user=Depends(get_current_user)):
    db = get_database()
    now = datetime.utcnow().isoformat()

    if not data.get("board_id"):
        raise HTTPException(status_code=400, detail="board_id is required")

    plain_description = data.get("description", "")
    task_doc = {
        "title": data.get("title", ""),
        "description": encrypt(plain_description),
        "priority": data.get("priority", "low"),
        "created_at": now,
        "column_id": data.get("column_id"),
        "board_id": data.get("board_id"),
        "user_id": current_user["email"],
        "assigned_to": data.get("assigned_to", ""),
        "due_date": data.get("due_date", ""),
    }
    result = await db["tasks"].insert_one(task_doc)
    task_doc["id"] = str(result.inserted_id)
    # Return decrypted description to the frontend
    task_doc["description"] = plain_description
    return task_doc


@router.put("/{task_id}", status_code=status.HTTP_200_OK)
async def update_task(task_id: str, data: dict, current_user=Depends(get_current_user)):
    db = get_database()
    try:
        oid = ObjectId(task_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid task id")

    if "description" in data:
        data["description"] = encrypt(data["description"])

    result = await db["tasks"].update_one(
        {"_id": oid, "user_id": current_user["email"]}, {"$set": data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")

    task = await db["tasks"].find_one({"_id": oid})
    task["id"] = str(task["_id"])
    task["description"] = decrypt(task.get("description", ""))
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(task_id: str, current_user=Depends(get_current_user)):
    db = get_database()
    try:
        oid = ObjectId(task_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid task id")

    result = await db["tasks"].delete_one({"_id": oid, "user_id": current_user["email"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return None
