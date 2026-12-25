from fastapi import FastAPI
from router.database import db_router
from router.auth import auth_router

import logfire

app = FastAPI(
    title="Irl translater Prototype",
)
logfire.instrument_system_metrics()
logfire.instrument_fastapi(app)


@app.get("/")
def Home_respones():
    """
    Endpoint to check the health of the API.

    :return: A JSON response indicating that the API is running.
    """
    return {"message": "Congrathulation API is running and ready for take request🌚🙏🙏"}


app.include_router(
    router=auth_router,
    prefix="/api/v1/auth",
    tags=["auth"]
)
app.include_router(
    router=db_router,
    prefix="/api/v1/Home",
    tags=["database"]
)
