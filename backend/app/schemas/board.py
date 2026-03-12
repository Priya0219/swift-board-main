from __future__ import annotations

from typing import List

from pydantic import BaseModel


class Task(BaseModel):
    id: str
    title: str
    description: str | None = None
    priority: str = "medium"
    column_id: str | None = None
    board_id: str | None = None
    user_id: str | None = None
    created_at: str | None = None


class BoardCreate(BaseModel):
    title: str


class BoardOut(BaseModel):
    id: str
    title: str
    user_id: str
    created_at: str
