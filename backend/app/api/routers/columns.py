from fastapi import APIRouter, Depends, HTTPException, status

from bson import ObjectId

from app.api.deps import get_current_user, get_database

router = APIRouter()


@router.get("/", status_code=status.HTTP_200_OK)
async def list_columns(board_id: str, current_user=Depends(get_current_user)):
    db = get_database()
    columns = await db["columns"].find({"board_id": board_id, "user_id": current_user["email"]}).to_list(length=100)
    return [
        {
            "id": str(col["_id"]),
            "title": col["title"],
            "board_id": col["board_id"],
            "order": col.get("order", 0),
        }
        for col in columns
    ]


@router.post("/create", status_code=status.HTTP_201_CREATED)
async def create_column(data: dict, current_user=Depends(get_current_user)):
    db = get_database()

    board_id = data.get("board_id")
    if not board_id:
        raise HTTPException(status_code=400, detail="board_id is required")

    # simple validation
    await db["boards"].find_one({"_id": ObjectId(board_id), "user_id": current_user["email"]})

    result = await db["columns"].insert_one(
        {
            "title": data.get("title", ""),
            "board_id": board_id,
            "user_id": current_user["email"],
            "order": data.get("order", 0),
        }
    )

    return {
        "id": str(result.inserted_id),
        "title": data.get("title", ""),
        "board_id": board_id,
        "order": data.get("order", 0),
    }


@router.delete("/{column_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_column(column_id: str, current_user=Depends(get_current_user)):
    db = get_database()
    try:
        oid = ObjectId(column_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid column id")

    result = await db["columns"].delete_one({"_id": oid, "user_id": current_user["email"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Column not found")
    return None
