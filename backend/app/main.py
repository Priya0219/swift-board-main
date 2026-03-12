from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routers import auth_router, boards_router, columns_router, tasks_router, users_router
from app.core.config import settings


def create_app() -> FastAPI:
    app = FastAPI(title="Swift Board API")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:8080", "http://localhost:5173", "http://localhost:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
    app.include_router(boards_router, prefix="/api/boards", tags=["boards"])
    app.include_router(columns_router, prefix="/api/columns", tags=["columns"])
    app.include_router(tasks_router, prefix="/api/tasks", tags=["tasks"])
    app.include_router(users_router, prefix="/api/users", tags=["users"])

    return app


app = create_app()
