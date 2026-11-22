
import json
import re
from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId

from django.contrib.auth.hashers import make_password, check_password
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_GET, require_POST

from .db import users_collection


def get_request_data(request):
    try:
        return json.loads(request.body or "{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None


@require_POST
@csrf_protect
def customer_register_view(request):
    data = get_request_data(request)

    if data is None:
        return JsonResponse({"error": "Invalid request data."}, status=400)

    full_name = str(data.get("fullName", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    mobile = str(data.get("mobile", "")).strip()
    password = str(data.get("password", ""))

    if not all([full_name, email, mobile, password]):
        return JsonResponse({"error": "Please fill in all fields."}, status=400)

    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email):
        return JsonResponse({"error": "Invalid email address."}, status=400)

    if not re.match(r"^[6-9]\d{9}$", mobile):
        return JsonResponse({"error": "Invalid Indian mobile number."}, status=400)

    if len(password) < 8:
        return JsonResponse(
            {"error": "Password must contain at least 8 characters."},
            status=400
        )

    if users_collection.find_one({"email": email}):
        return JsonResponse(
            {"error": "An account with this email already exists."},
            status=409
        )

    customer = {
        "fullName": full_name,
        "email": email,
        "mobile": mobile,
        "password": make_password(password),
        "accountType": "customer"
    }

    result = users_collection.insert_one(customer)
    request.session["customer_id"] = str(result.inserted_id)

    return JsonResponse({
        "message": "Account created successfully.",
        "customer": {
            "id": str(result.inserted_id),
            "fullName": full_name,
            "email": email,
            "mobile": mobile
        }
    }, status=201)


@require_POST
@csrf_protect
def customer_login_view(request):
    data = get_request_data(request)

    if data is None:
        return JsonResponse({"error": "Invalid request data."}, status=400)

    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    remember_me = bool(data.get("rememberMe", False))

    if not email or not password:
        return JsonResponse(
            {"error": "Email and password are required."},
            status=400
        )

    customer = users_collection.find_one({
        "email": email,
        "accountType": "customer"
    })

    if not customer or not check_password(
        password,
        customer.get("password", "")
    ):
        return JsonResponse(
            {"error": "Invalid email or password."},
            status=401
        )

    request.session.cycle_key()
    request.session["customer_id"] = str(customer["_id"])

    if remember_me:
        request.session.set_expiry(60 * 60 * 24 * 14)
    else:
        request.session.set_expiry(0)

    return JsonResponse({
        "message": "Login successful.",
        "customer": {
            "id": str(customer["_id"]),
            "fullName": customer.get("fullName", ""),
            "email": customer.get("email", ""),
            "mobile": customer.get("mobile", "")
        }
    })


@require_POST
@csrf_protect
def customer_logout_view(request):
    request.session.pop("customer_id", None)

    return JsonResponse({
        "message": "Customer logged out successfully."
    })


@require_GET
def customer_status_view(request):
    customer_id = request.session.get("customer_id")

    if not customer_id:
        return JsonResponse({"authenticated": False})

    try:
        customer = users_collection.find_one({
            "_id": ObjectId(customer_id),
            "accountType": "customer"
        })
    except (InvalidId, TypeError):
        customer = None

    if not customer:
        request.session.pop("customer_id", None)
        return JsonResponse({"authenticated": False})

    return JsonResponse({
        "authenticated": True,
        "customer": {
            "id": str(customer["_id"]),
            "fullName": customer.get("fullName", ""),
            "email": customer.get("email", ""),
            "mobile": customer.get("mobile", ""),
            "address": customer.get("address", ""),
            "city": customer.get("city", ""),
            "state": customer.get("state", ""),
            "pincode": customer.get("pincode", "")
        }
    })


@require_POST
@csrf_protect
def customer_profile_update_view(request):
    customer_id = request.session.get("customer_id")

    if not customer_id:
        return JsonResponse(
            {"error": "Please log in to update your profile."},
            status=401
        )

    try:
        customer_object_id = ObjectId(customer_id)
    except (InvalidId, TypeError):
        return JsonResponse(
            {"error": "Invalid customer session. Please log in again."},
            status=401
        )

    customer = users_collection.find_one({
        "_id": customer_object_id,
        "accountType": "customer"
    })

    if not customer:
        request.session.pop("customer_id", None)
        return JsonResponse(
            {"error": "Customer account not found. Please log in again."},
            status=401
        )

    data = get_request_data(request)

    if data is None:
        return JsonResponse({"error": "Invalid request data."}, status=400)

    full_name = str(data.get("fullName", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    mobile = str(data.get("mobile", "")).strip()

    if not all([full_name, email, mobile]):
        return JsonResponse(
            {"error": "Name, email and mobile are required."},
            status=400
        )

    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email):
        return JsonResponse({"error": "Invalid email address."}, status=400)

    if not re.match(r"^[6-9]\d{9}$", mobile):
        return JsonResponse(
            {"error": "Invalid Indian mobile number."},
            status=400
        )

    existing_customer = users_collection.find_one({
        "email": email,
        "accountType": "customer",
        "_id": {"$ne": customer_object_id}
    })

    if existing_customer:
        return JsonResponse(
            {"error": "This email is already used by another account."},
            status=409
        )

    update_fields = {
        "fullName": full_name,
        "email": email,
        "mobile": mobile,
        "address": str(data.get("address", "")).strip(),
        "city": str(data.get("city", "")).strip(),
        "state": str(data.get("state", "")).strip(),
        "pincode": str(data.get("pincode", "")).strip(),
        "updatedAt": datetime.now(timezone.utc)
    }

    users_collection.update_one(
        {"_id": customer_object_id},
        {"$set": update_fields}
    )

    return JsonResponse({
        "message": "Profile updated successfully.",
        "customer": {
            "id": str(customer_object_id),
            **{
                key: value
                for key, value in update_fields.items()
                if key != "updatedAt"
            }
        }
    }, status=200)
