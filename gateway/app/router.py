import httpx
from fastapi import APIRouter, Request, Response
from fastapi.responses import JSONResponse
from app.config import settings

router = APIRouter()

client = httpx.AsyncClient(timeout=30.0)

async def proxy_request(service_url: str, request: Request, path: str) -> Response:
    target_url = f"{service_url}{path}"
    if request.query_params:
        target_url = f"{target_url}?{request.query_params}"

    headers = dict(request.headers)
    headers.pop("host", None)

    try:
        body = await request.body()
        resp = await client.request(
            method=request.method,
            url=target_url,
            headers=headers,
            content=body
        )
        return Response(
            content=resp.content,
            status_code=resp.status_code,
            headers=dict(resp.headers)
        )
    except httpx.RequestError as exc:
        return JSONResponse(
            status_code=503,
            content={
                "success": False,
                "message": f"Service unavailable: Could not route request to {service_url}",
                "data": None,
                "errors": str(exc)
            }
        )

# Auth Routes Proxy
@router.api_route("/api/auth/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def auth_proxy(request: Request, path: str):
    return await proxy_request(settings.AUTH_SERVICE_URL, request, f"/api/auth/{path}")

# User Routes Proxy
@router.api_route("/api/users/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def user_proxy(request: Request, path: str):
    return await proxy_request(settings.USER_SERVICE_URL, request, f"/api/users/{path}")

@router.api_route("/api/users", methods=["GET", "POST"])
async def user_base_proxy(request: Request):
    return await proxy_request(settings.USER_SERVICE_URL, request, "/api/users")

# NGO Routes Proxy
@router.api_route("/api/ngos/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def ngo_proxy(request: Request, path: str):
    return await proxy_request(settings.NGO_SERVICE_URL, request, f"/api/ngos/{path}")

@router.api_route("/api/ngos", methods=["GET", "POST"])
async def ngo_base_proxy(request: Request):
    return await proxy_request(settings.NGO_SERVICE_URL, request, "/api/ngos")

# Admin Routes Proxy
@router.api_route("/api/admins/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def admin_proxy(request: Request, path: str):
    return await proxy_request(settings.ADMIN_SERVICE_URL, request, f"/api/admins/{path}")

@router.api_route("/api/admins", methods=["GET", "POST"])
async def admin_base_proxy(request: Request):
    return await proxy_request(settings.ADMIN_SERVICE_URL, request, "/api/admins")

# Post Routes Proxy
@router.api_route("/api/posts/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def post_proxy(request: Request, path: str):
    return await proxy_request(settings.POST_SERVICE_URL, request, f"/api/posts/{path}")
