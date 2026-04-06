from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from detoxify import Detoxify
from datetime import datetime

app = FastAPI(
    title="Real-Time Hate Speech Detection System",
    description="Backend for detecting hate speech and toxicity with moderation.",
    version="1.1.0"
)

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the Detoxify model
try:
    model = Detoxify('original')
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

# In-memory storage for comments
comments_db = []

class TextRequest(BaseModel):
    text: str

@app.post("/predict")
async def predict_toxicity(request: TextRequest):
    if not model:
        raise HTTPException(status_code=500, detail="Model is not loaded.")
    
    if not request.text or request.text.strip() == "":
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
        
    try:
        results = model.predict(request.text)
        converted_results = {key: float(value) for key, value in results.items()}
        return converted_results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/comment")
async def add_comment(request: TextRequest):
    if not model:
        raise HTTPException(status_code=500, detail="Model is not loaded.")
    
    if not request.text or request.text.strip() == "":
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
        
    try:
        # Run prediction
        results = model.predict(request.text)
        converted_results = {key: float(value) for key, value in results.items()}
        
        # Calculate max toxicity and dominant label
        max_score = -1.0
        dominant_label = "unknown"
        for label, score in converted_results.items():
            if score > max_score:
                max_score = score
                dominant_label = label
                
        # Apply logic: if toxicity > 0.85 -> rejected
        # Detoxify 'toxicity' label itself is usually a good primary indicator, 
        # but we check max_score across all to be safe.
        is_rejected = max_score > 0.85
        status = "rejected" if is_rejected else "approved"
        overall_label = "toxic" if is_rejected else "safe"
        
        comment_obj = {
            "id": len(comments_db) + 1,
            "text": request.text,
            "toxicity_score": max_score,
            "dominant_label": dominant_label,
            "all_scores": converted_results,
            "label": overall_label,
            "status": status,
            "timestamp": datetime.now().isoformat()
        }
        
        comments_db.append(comment_obj)
        
        return {
            "status": status,
            "toxicity_score": max_score,
            "message": "Comment removed due to high toxicity" if is_rejected else "Comment posted successfully",
            "comment": comment_obj
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/comments")
async def get_comments():
    # Return comments in reverse chronological order
    return list(reversed(comments_db))

@app.get("/analytics")
async def get_analytics():
    total_comments = len(comments_db)
    if total_comments == 0:
        return {
            "total_comments": 0,
            "toxic_count": 0,
            "safe_count": 0,
            "avg_toxicity": 0.0,
            "most_common_label": "N/A"
        }
        
    toxic_count = sum(1 for c in comments_db if c["status"] == "rejected")
    safe_count = total_comments - toxic_count
    total_toxicity = sum(c["toxicity_score"] for c in comments_db)
    avg_toxicity = total_toxicity / total_comments
    
    # Calculate most common label among toxic comments
    label_counts = {}
    for c in comments_db:
        if c["status"] == "rejected":
            lbl = c["dominant_label"]
            label_counts[lbl] = label_counts.get(lbl, 0) + 1
            
    most_common_label = "N/A"
    if label_counts:
        most_common_label = max(label_counts, key=label_counts.get)
        
    return {
        "total_comments": total_comments,
        "toxic_count": toxic_count,
        "safe_count": safe_count,
        "avg_toxicity": avg_toxicity,
        "most_common_label": most_common_label
    }
