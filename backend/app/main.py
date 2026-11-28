import os
import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.routes.api import router as api_router

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s"
)
logger = logging.getLogger("airsense.api")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Intelligent Urban Air Quality Monitoring & Environmental Health Assistant API for Hack2Skill Hackathon Challenge 6.",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware with restricted allowed origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS or ["*"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

@app.middleware("http")
async def security_and_timing_middleware(request: Request, call_next):
    # Enforce request size limit (100 KB max for payload safety)
    content_length = request.headers.get("content-length")
    if content_length and int(content_length) > 102400:
        return JSONResponse(
            status_code=413,
            content={"detail": "Payload too large. Maximum 100 KB allowed."}
        )

    response = await call_next(request)
    # Security response headers
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

# Include API Router
app.include_router(api_router)

# Mount frontend production build if available
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../frontend/dist"))
if not os.path.isdir(frontend_dist):
    frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../frontend/dist"))

if os.path.isdir(frontend_dist):
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}", summary="Serve SPA Frontend")
    async def serve_spa(request: Request, full_path: str):
        # Don't intercept API routes or Docs
        if full_path.startswith("api") or full_path in ["docs", "redoc", "openapi.json"]:
            return JSONResponse(status_code=404, content={"detail": "Not found"})
        
        # If request is from API client (not browser asking for text/html), return API metadata
        if (not full_path or full_path == "") and "text/html" not in request.headers.get("accept", ""):
            return {
                "message": "Welcome to AirSense AI API",
                "documentation": "/docs",
                "version": settings.VERSION,
                "health": "/api/health"
            }

        candidate = os.path.join(frontend_dist, full_path)
        if full_path and os.path.isfile(candidate):
            return FileResponse(candidate)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
else:
    @app.get("/", summary="Root endpoint")
    async def root():
        return {
            "message": "Welcome to AirSense AI API",
            "documentation": "/docs",
            "version": settings.VERSION,
            "health": "/api/health"
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
