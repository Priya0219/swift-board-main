from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_current_user, get_database
from app.schemas.board import BoardCreate, BoardOut

router = APIRouter()


@router.get("/", response_model=list[BoardOut])
async def list_boards(current_user=Depends(get_current_user)):
    db = get_database()
    boards = await db["boards"].find({"user_id": current_user["email"]}).to_list(length=100)
    return [
        BoardOut(
            id=str(b["_id"]),
            title=b["title"],
            user_id=b["user_id"],
            created_at=b["created_at"],
        )
        for b in boards
    ]


@router.post("/create", response_model=BoardOut, status_code=status.HTTP_201_CREATED)
async def create_board(board: BoardCreate, current_user=Depends(get_current_user)):
    db = get_database()
    now = datetime.utcnow().isoformat()
    result = await db["boards"].insert_one(
        {"title": board.title, "user_id": current_user["email"], "created_at": now}
    )
    return BoardOut(id=str(result.inserted_id), title=board.title, user_id=current_user["email"], created_at=now)


@router.delete("/{board_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_board(board_id: str, current_user=Depends(get_current_user)):
    db = get_database()
    try:
        oid = ObjectId(board_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid board id")

    result = await db["boards"].delete_one({"_id": oid, "user_id": current_user["email"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Board not found")
    return None
