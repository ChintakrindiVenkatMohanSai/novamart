from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse


def home(request):
    return JsonResponse({
        "message": "Welcome to NovaMart API!",
        "status": "Backend is running successfully",
        "endpoints": {
            "products": "/api/products/",
            "categories": "/api/categories/",
            "admin": "/admin/"
        }
    })


urlpatterns = [
    path("", home, name="home"),
    path("admin/", admin.site.urls),
    path("api/", include("store.urls")),
]