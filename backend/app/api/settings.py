from fastapi import APIRouter

router = APIRouter()

@router.get("/settings/{user_id}")
def get_settings(user_id: int):
    return {"status": "ok"}
