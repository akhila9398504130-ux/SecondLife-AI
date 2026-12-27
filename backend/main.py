from fastapi import (
    FastAPI, UploadFile, File, HTTPException,
    Depends
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from PIL import Image, UnidentifiedImageError
from io import BytesIO

import torch
from torchvision.models import resnet50, ResNet50_Weights

from database import engine, get_db
from models import Base, Item, User, Exchange
from auth import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)


# ---------------------------------
# 1. DATABASE
# ---------------------------------

Base.metadata.create_all(bind=engine)


# ---------------------------------
# 2. FASTAPI APPLICATION
# ---------------------------------

app = FastAPI(
    title="SecondLife AI API",
    description="AI-powered object reuse and recycling platform",
    version="8.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://secondlife-ai-frontend.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_SIZE = 5 * 1024 * 1024

security = HTTPBearer()


# ---------------------------------
# 3. JWT AUTHENTICATION
# ---------------------------------

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials
    user_id = decode_access_token(token)

    if user_id is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token."
        )

    try:
        user = db.query(User).filter(
            User.id == int(user_id)
        ).first()
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid user token."
        )

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found."
        )

    return user


# ---------------------------------
# 4. LOAD AI MODEL
# ---------------------------------

print("Loading AI model...")

weights = ResNet50_Weights.DEFAULT
model = resnet50(weights=weights)
model.eval()

preprocess = weights.transforms()
categories = weights.meta["categories"]

print("AI model loaded successfully!")


# ---------------------------------
# 5. HOME ROUTE
# ---------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to SecondLife AI Backend!",
        "status": "Running",
        "features": [
            "AI Object Recognition",
            "Reuse Recommendations",
            "Marketplace",
            "User Registration",
            "User Login",
            "JWT Authentication",
            "Intelligent Item Matching",
            "Exchange Request System",
            "Owner Request Management"
        ]
    }


# ---------------------------------
# 6. AI OBJECT RECOGNITION
# ---------------------------------

@app.post("/ai/analyze")
async def analyze_image(file: UploadFile = File(...)):

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image."
        )

    contents = await file.read()

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image must be smaller than 5 MB."
        )

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    try:
        image = Image.open(BytesIO(contents))
        image.verify()
        image = Image.open(BytesIO(contents)).convert("RGB")

    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image."
        )

    image_tensor = preprocess(image).unsqueeze(0)

    with torch.no_grad():
        outputs = model(image_tensor)

        probabilities = torch.nn.functional.softmax(
            outputs[0], dim=0
        )

        values, indices = torch.topk(probabilities, 3)

    predictions = []

    for score, index in zip(values, indices):
        predictions.append({
            "object": categories[index.item()],
            "confidence": round(score.item() * 100, 2)
        })

    return {
        "success": True,
        "filename": file.filename,
        "predictions": predictions,
        "message": (
            "AI object recognition completed. "
            "Please confirm the suggested object and its material."
        )
    }


# ---------------------------------
# 7. REUSE RECOMMENDATION SYSTEM
# ---------------------------------

class RecommendationRequest(BaseModel):
    object_name: str
    material: str


REUSE_IDEAS = {
    "plastic": [
        "Reuse a suitable clean container for storage.",
        "Use it to organize small household items.",
        "Check whether local recycling accepts this plastic."
    ],
    "paper": [
        "Reuse as rough-draft paper.",
        "Use for gift wrapping or craft projects.",
        "Recycle if clean and dry."
    ],
    "glass": [
        "Reuse a suitable jar for storage.",
        "Use as a decorative container if undamaged.",
        "Check local glass recycling options."
    ],
    "metal": [
        "Reuse as an organizer if safe and undamaged.",
        "Use for storing non-food items.",
        "Check local metal recycling options."
    ],
    "wood": [
        "Reuse as a small organizer if in good condition.",
        "Consider a simple storage project.",
        "Look for a local repair or reuse center."
    ],
    "cardboard": [
        "Reuse as a storage box.",
        "Use for packaging.",
        "Recycle if clean and dry."
    ]
}


@app.post("/ai/recommend")
def recommend_reuse(request: RecommendationRequest):

    material = request.material.strip().lower()
    object_name = request.object_name.strip()

    if not object_name:
        raise HTTPException(
            status_code=400,
            detail="Object name cannot be empty."
        )

    if not material:
        raise HTTPException(
            status_code=400,
            detail="Please provide the confirmed material."
        )

    recommendations = REUSE_IDEAS.get(
        material,
        [
            "Check the object's condition before reuse.",
            "Look for a suitable local reuse or recycling service."
        ]
    )

    return {
        "success": True,
        "object_name": object_name,
        "material": material,
        "recommendations": recommendations,
        "message": (
            "Suggestions are based on the material you confirmed. "
            "Check the object's condition before reuse."
        )
    }


# ---------------------------------
# 8. MARKETPLACE
# ---------------------------------

class ItemCreate(BaseModel):
    name: str
    material: str
    condition: str
    location: str
    description: str = ""


@app.post("/items/create")
def create_item(
    item: ItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if not all([
        item.name.strip(),
        item.material.strip(),
        item.condition.strip(),
        item.location.strip()
    ]):
        raise HTTPException(
            status_code=400,
            detail="Please fill in all required fields."
        )

    new_item = Item(
        name=item.name.strip(),
        material=item.material.strip(),
        condition=item.condition.strip(),
        location=item.location.strip(),
        description=item.description.strip(),
        owner_id=current_user.id
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return {
        "success": True,
        "message": "Item added successfully!",
        "created_by": current_user.name,
        "item": {
            "id": new_item.id,
            "name": new_item.name,
            "material": new_item.material,
            "condition": new_item.condition,
            "location": new_item.location,
            "description": new_item.description,
            "owner_id": new_item.owner_id
        }
    }


@app.get("/items")
def get_items(db: Session = Depends(get_db)):

    items = db.query(Item).order_by(Item.id.desc()).all()

    return {
        "success": True,
        "items": [
            {
                "id": item.id,
                "name": item.name,
                "material": item.material,
                "condition": item.condition,
                "location": item.location,
                "description": item.description,
                "owner_id": item.owner_id
            }
            for item in items
        ]
    }


# ---------------------------------
# 9. INTELLIGENT ITEM MATCHING
# ---------------------------------

def calculate_match_score(item, candidate):

    score = 0
    reasons = []

    if item.material.strip().lower() == candidate.material.strip().lower():
        score += 50
        reasons.append("Same material")

    item_words = set(item.name.lower().split())
    candidate_words = set(candidate.name.lower().split())

    if item_words and candidate_words:
        common_words = item_words.intersection(candidate_words)
        all_words = item_words.union(candidate_words)

        similarity = len(common_words) / len(all_words)
        name_score = round(similarity * 30)

        score += name_score

        if name_score > 0:
            reasons.append("Similar item name")

    if item.location.strip().lower() == candidate.location.strip().lower():
        score += 15
        reasons.append("Same location")

    if item.condition.strip().lower() == candidate.condition.strip().lower():
        score += 5
        reasons.append("Same condition")

    return score, reasons


@app.get("/matching/{item_id}")
def find_matching_items(
    item_id: int,
    db: Session = Depends(get_db)
):

    selected_item = db.query(Item).filter(
        Item.id == item_id
    ).first()

    if selected_item is None:
        raise HTTPException(
            status_code=404,
            detail="Item not found."
        )

    candidates = db.query(Item).filter(
        Item.id != item_id
    ).all()

    matches = []

    for candidate in candidates:

        score, reasons = calculate_match_score(
            selected_item,
            candidate
        )

        if score >= 30:
            matches.append({
                "id": candidate.id,
                "name": candidate.name,
                "material": candidate.material,
                "condition": candidate.condition,
                "location": candidate.location,
                "match_score": score,
                "reasons": reasons
            })

    matches.sort(
        key=lambda match: match["match_score"],
        reverse=True
    )

    return {
        "success": True,
        "selected_item": selected_item.name,
        "total_matches": len(matches),
        "matches": matches
    }


# ---------------------------------
# 10. EXCHANGE REQUEST SYSTEM
# ---------------------------------

class ExchangeRequest(BaseModel):
    item_id: int
    message: str = ""


class ExchangeStatusUpdate(BaseModel):
    status: str


@app.post("/exchanges/request")
def create_exchange_request(
    request: ExchangeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    item = db.query(Item).filter(
        Item.id == request.item_id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Item not found."
        )

    if item.owner_id is None:
        raise HTTPException(
            status_code=400,
            detail="This listing has no assigned owner and cannot receive requests."
        )

    if item.owner_id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot request an exchange for your own item."
        )

    existing_request = db.query(Exchange).filter(
        Exchange.item_id == item.id,
        Exchange.requester_id == current_user.id,
        Exchange.status.in_(["Pending", "Accepted"])
    ).first()

    if existing_request:
        raise HTTPException(
            status_code=409,
            detail="You already have an active request for this item."
        )

    new_exchange = Exchange(
        item_id=item.id,
        requester_id=current_user.id,
        status="Pending",
        message=request.message.strip()
    )

    db.add(new_exchange)
    db.commit()
    db.refresh(new_exchange)

    return {
        "success": True,
        "message": "Exchange request submitted successfully!",
        "exchange": {
            "id": new_exchange.id,
            "item_id": new_exchange.item_id,
            "requester_id": new_exchange.requester_id,
            "status": new_exchange.status,
            "message": new_exchange.message,
            "created_at": new_exchange.created_at
        }
    }


# ---------------------------------
# 10A. MY SENT EXCHANGE REQUESTS
# ---------------------------------

@app.get("/exchanges/my-requests")
def get_my_exchange_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    requests = db.query(Exchange).filter(
        Exchange.requester_id == current_user.id
    ).order_by(Exchange.id.desc()).all()

    results = []

    for exchange in requests:
        item = db.query(Item).filter(
            Item.id == exchange.item_id
        ).first()

        results.append({
            "id": exchange.id,
            "item_id": exchange.item_id,
            "item_name": item.name if item else "Unavailable item",
            "requester_id": exchange.requester_id,
            "status": exchange.status,
            "message": exchange.message,
            "created_at": exchange.created_at
        })

    return {
        "success": True,
        "total_requests": len(results),
        "requests": results
    }


# ---------------------------------
# 10B. OWNER RECEIVED REQUESTS
# ---------------------------------

@app.get("/exchanges/received")
def get_received_exchange_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    received = (
        db.query(Exchange, Item, User)
        .join(Item, Exchange.item_id == Item.id)
        .join(User, Exchange.requester_id == User.id)
        .filter(Item.owner_id == current_user.id)
        .order_by(Exchange.id.desc())
        .all()
    )

    results = []

    for exchange, item, requester in received:
        results.append({
            "id": exchange.id,
            "item_id": item.id,
            "item_name": item.name,
            "material": item.material,
            "condition": item.condition,
            "location": item.location,
            "requester_id": requester.id,
            "requester_name": requester.name,
            "status": exchange.status,
            "message": exchange.message,
            "created_at": exchange.created_at
        })

    return {
        "success": True,
        "total_requests": len(results),
        "requests": results
    }


# ---------------------------------
# 10C. OWNER UPDATE REQUEST STATUS
# ---------------------------------

@app.put("/exchanges/{exchange_id}")
def update_exchange_status(
    exchange_id: int,
    request: ExchangeStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    new_status = request.status.strip().capitalize()

    exchange = db.query(Exchange).filter(
        Exchange.id == exchange_id
    ).first()

    if exchange is None:
        raise HTTPException(
            status_code=404,
            detail="Exchange request not found."
        )

    item = db.query(Item).filter(
        Item.id == exchange.item_id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Associated item not found."
        )

    if item.owner_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Only the item owner can update this request."
        )

    # Pending requests can be accepted or rejected.
    if exchange.status == "Pending":
        allowed_next_statuses = ["Accepted", "Rejected"]

    # Accepted requests can be marked completed.
    elif exchange.status == "Accepted":
        allowed_next_statuses = ["Completed"]

    else:
        allowed_next_statuses = []

    if new_status not in allowed_next_statuses:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Cannot change status from {exchange.status} to "
                f"{new_status}. Please follow the allowed request stages."
            )
        )

    exchange.status = new_status

    db.commit()
    db.refresh(exchange)

    return {
        "success": True,
        "message": "Exchange request status updated!",
        "exchange": {
            "id": exchange.id,
            "item_id": exchange.item_id,
            "requester_id": exchange.requester_id,
            "status": exchange.status
        }
    }


# ---------------------------------
# 11. USER REGISTRATION
# ---------------------------------

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


@app.post("/auth/register")
def register_user(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):

    name = request.name.strip()
    email = str(request.email).strip().lower()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty."
        )

    if len(request.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters."
        )

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    new_user = User(
        name=name,
        email=email,
        password_hash=hash_password(request.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "success": True,
        "message": "Registration successful!",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email
        }
    }


# ---------------------------------
# 12. USER LOGIN
# ---------------------------------

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


@app.post("/auth/login")
def login_user(
    request: LoginRequest,
    db: Session = Depends(get_db)
):

    email = str(request.email).strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        request.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    token = create_access_token({
        "sub": str(user.id)
    })

    return {
        "success": True,
        "message": "Login successful!",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }


# ---------------------------------
# 13. HEALTH CHECK
# ---------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "ai_model": "ResNet50",
        "device": "CPU",
        "database": "SQLite",
        "authentication": "JWT Enabled",
        "matching": "Enabled",
        "exchange_requests": "Enabled",
        "owner_request_management": "Enabled"
    }
# ---------------------------------
# 14. REAL IMPACT DASHBOARD
# ---------------------------------

@app.get("/impact/dashboard")
def get_impact_dashboard(
    db: Session = Depends(get_db)
):
    completed_exchanges = (
        db.query(Exchange, Item)
        .join(Item, Exchange.item_id == Item.id)
        .filter(Exchange.status == "Completed")
        .all()
    )

    # Approximate weights per completed exchange.
    # These are estimates, not measured weights.
    estimated_weights = {
        "plastic": 0.2,
        "paper": 0.5,
        "glass": 0.8,
        "metal": 1.0,
        "wood": 2.0,
        "cardboard": 0.3
    }

    material_counts = {}
    total_reused_kg = 0.0

    for exchange, item in completed_exchanges:
        material = item.material.strip().lower()

        material_counts[material] = (
            material_counts.get(material, 0) + 1
        )

        total_reused_kg += estimated_weights.get(
            material, 0.5
        )

    return {
        "success": True,
        "total_completed_exchanges": len(completed_exchanges),
        "estimated_reused_kg": round(total_reused_kg, 2),
        "material_breakdown": material_counts,
        "message": (
            "Impact statistics are calculated from completed "
            "exchange records. Reused weight is estimated."
        )
    }
