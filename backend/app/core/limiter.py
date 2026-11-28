import time
import threading
from typing import Dict, List
from fastapi import Request, HTTPException, status

class SimpleRateLimiter:
    """In-memory sliding window rate limiter per client IP."""
    def __init__(self, requests_per_minute: int = 60):
        self.requests_per_minute = requests_per_minute
        self.history: Dict[str, List[float]] = {}
        self._lock = threading.Lock()

    def check_rate_limit(self, request: Request) -> None:
        client_ip = request.client.host if request.client else "unknown"
        now = time.time()
        window_start = now - 60.0

        with self._lock:
            if client_ip not in self.history:
                self.history[client_ip] = []
            
            # Prune timestamps older than 1 minute
            self.history[client_ip] = [t for t in self.history[client_ip] if t > window_start]

            if len(self.history[client_ip]) >= self.requests_per_minute:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Rate limit exceeded. Maximum {self.requests_per_minute} requests per minute allowed."
                )

            self.history[client_ip].append(now)

limiter = SimpleRateLimiter()
