from fastapi import FastAPI
from router.router import router
import logfire

app = FastAPI()
logfire.instrument_system_metrics()
logfire.instrument_fastapi(app)
app.include_router(router=router, prefix="/api/v1")
