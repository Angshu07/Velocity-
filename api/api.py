from fastapi import FastAPI
from router.database import db_router
from router.auth import auth_router

import logfire

app = FastAPI(
    title="My jhatu backend end point",
    description="dorkar nei description pore ke korbi jani o na ke likhte hoi kono ekta website er api ai endpoint a rquest patha na cholle ami jani na"
)
logfire.instrument_system_metrics()
logfire.instrument_fastapi(app)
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
