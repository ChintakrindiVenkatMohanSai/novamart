
import json

from django.contrib.auth import authenticate, login, logout
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_protect
from django.views.decorators.http import require_GET, require_POST


@require_GET
@ensure_csrf_cookie
def csrf_token_view(request):
    return JsonResponse({
        "csrfToken": get_token(request)
    })


@require_POST
@csrf_protect
def login_view(request):
    try:
        data = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid request data."},
            status=400
        )

    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))

    if not username or not password:
        return JsonResponse(
            {"error": "Username and password are required."},
            status=400
        )

    user = authenticate(
        request,
        username=username,
        password=password
    )

    if user is None or not user.is_staff:
        return JsonResponse(
            {"error": "Invalid admin username or password."},
            status=401
        )

    login(request, user)

    return JsonResponse({
        "message": "Admin login successful.",
        "user": {
            "username": user.username,
            "is_staff": user.is_staff
        }
    })


@require_POST
@csrf_protect
def logout_view(request):
    logout(request)

    return JsonResponse({
        "message": "Logged out successfully."
    })
@require_GET
def auth_status_view(request):
    user = request.user

    if user.is_authenticated and user.is_staff:
        return JsonResponse({
            "authenticated": True,
            "username": user.username
        })

    return JsonResponse({
        "authenticated": False
    })