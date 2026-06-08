from fastapi import APIRouter

router = APIRouter(
    prefix="/health",
    tags=["HEALTH"]
)


@router.get("/")
async def health_check():

    return {
        "success": True,
        "message": "Procurement backend running"
    }
