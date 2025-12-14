"""
Matching Router
AI-powered expert matching endpoints
"""

from fastapi import APIRouter, HTTPException, status, Query, Depends
from typing import Optional, List, Dict, Any

from app.models.matching import MatchRequest, MatchResponse
from app.services.matching_service import match_experts
from app.middleware.auth import get_optional_user, TokenData
from app.config.database import experts_collection

router = APIRouter(prefix="/match", tags=["AI Matching"])


@router.post("", response_model=MatchResponse)
async def match_experts_endpoint(
    request: MatchRequest,
    current_user: Optional[TokenData] = Depends(get_optional_user)
):
    """
    Match experts with task description using AI
    
    Uses TF-IDF vectorization and cosine similarity to find the best matching experts
    for a given task description.
    
    - **task_description**: The task or project description to match
    - **experts**: List of experts to match against
    
    Returns ranked experts with similarity scores (0-1)
    """
    try:
        # Validate inputs
        if not request.task_description or not request.task_description.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="task_description cannot be empty"
            )
        
        if not request.experts or len(request.experts) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="experts list cannot be empty"
            )
        
        # Perform matching
        matches = match_experts(
            task_description=request.task_description,
            experts=request.experts
        )
        
        return MatchResponse(
            success=True,
            task_description=request.task_description,
            count=len(matches),
            matches=matches
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to match experts: {str(e)}"
        )


@router.get("/experts", response_model=dict)
async def get_matching_experts(
    task: str = Query(..., description="Task description for matching"),
    limit: int = Query(10, ge=1, le=50),
    current_user: Optional[TokenData] = Depends(get_optional_user)
):
    """
    Get matched experts from database based on task description
    
    This endpoint fetches experts from the database and matches them against
    the provided task description.
    
    - **task**: Task description to match
    - **limit**: Maximum number of results to return
    """
    try:
        # Get all available experts from database
        cursor = experts_collection().find({"availability": True, "is_active": True})
        experts = await cursor.to_list(length=100)
        
        if not experts:
            return {
                "success": True,
                "task": task,
                "count": 0,
                "matches": []
            }
        
        # Format experts for matching
        experts_for_matching = []
        for expert in experts:
            experts_for_matching.append({
                "id": str(expert["_id"]),
                "name": expert.get("name", ""),
                "skills": expert.get("skills", []),
                "bio": expert.get("bio", ""),
                "experience": expert.get("experience", ""),
                "availability": expert.get("availability", True),
                "hourly_rate": expert.get("hourly_rate"),
                "verification_status": expert.get("verification_status", "pending")
            })
        
        # Perform AI matching
        matches = match_experts(task, experts_for_matching)
        
        # Limit results
        matches = matches[:limit]
        
        return {
            "success": True,
            "task": task,
            "count": len(matches),
            "matches": matches
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to match experts: {str(e)}"
        )


@router.post("/batch", response_model=dict)
async def batch_match_experts(
    tasks: List[str],
    current_user: Optional[TokenData] = Depends(get_optional_user)
):
    """
    Match experts against multiple task descriptions
    
    - **tasks**: List of task descriptions to match
    
    Returns matching results for each task
    """
    if not tasks:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="tasks list cannot be empty"
        )
    
    # Get all available experts
    cursor = experts_collection().find({"availability": True, "is_active": True})
    experts = await cursor.to_list(length=100)
    
    if not experts:
        return {
            "success": True,
            "count": len(tasks),
            "results": [{
                "task": task,
                "matches": []
            } for task in tasks]
        }
    
    # Format experts
    experts_for_matching = []
    for expert in experts:
        experts_for_matching.append({
            "id": str(expert["_id"]),
            "name": expert.get("name", ""),
            "skills": expert.get("skills", []),
            "bio": expert.get("bio", ""),
            "experience": expert.get("experience", ""),
            "availability": expert.get("availability", True)
        })
    
    # Match each task
    results = []
    for task in tasks:
        matches = match_experts(task, experts_for_matching)
        results.append({
            "task": task,
            "matches": matches[:5]  # Top 5 for each task
        })
    
    return {
        "success": True,
        "count": len(results),
        "results": results
    }


# ==================== MATCH EXPLAINABILITY (CRITICAL FOR DEMO) ====================

@router.get("/explain/{expert_id}", response_model=dict)
async def explain_match(
    expert_id: str,
    task: str = Query(..., description="Task description to explain match for"),
    current_user: Optional[TokenData] = Depends(get_optional_user)
):
    """
    🧠 EXPLAIN AI MATCH REASONING
    
    Returns detailed explanation of why an expert matches a task.
    Includes:
    - Similarity score (0-1)
    - Matching skills
    - Skill relevance breakdown
    - Confidence level
    - Recommendations
    
    This is the EXPLAINABILITY endpoint - judges love this!
    
    - **expert_id**: ID of the expert to explain
    - **task**: Task description to match against
    """
    from bson import ObjectId
    
    try:
        # Get expert from database
        expert = await experts_collection().find_one({"_id": ObjectId(expert_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid expert ID format"
        )
    
    if not expert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expert not found"
        )
    
    # Prepare expert data
    expert_data = {
        "id": str(expert["_id"]),
        "name": expert.get("name", ""),
        "skills": expert.get("skills", []),
        "bio": expert.get("bio", ""),
        "experience": expert.get("experience", ""),
        "availability": expert.get("availability", True)
    }
    
    # Get match score
    matches = match_experts(task, [expert_data])
    match_result = matches[0] if matches else {"score": 0.0}
    score = match_result.get("score", 0.0)
    
    # Analyze skill matches
    task_lower = task.lower()
    expert_skills = expert.get("skills", [])
    matching_skills = []
    skill_relevance = []
    
    for skill in expert_skills:
        skill_lower = skill.lower()
        if skill_lower in task_lower:
            matching_skills.append(skill)
            skill_relevance.append({
                "skill": skill,
                "relevance": "high",
                "reason": f"Skill '{skill}' directly mentioned in task"
            })
        elif any(word in task_lower for word in skill_lower.split()):
            matching_skills.append(skill)
            skill_relevance.append({
                "skill": skill,
                "relevance": "medium",
                "reason": f"Skill '{skill}' partially matches task keywords"
            })
    
    # Determine confidence level
    if score >= 0.7:
        confidence = "high"
        recommendation = "Highly recommended for this task"
    elif score >= 0.4:
        confidence = "medium"
        recommendation = "Good match, consider for shortlist"
    elif score >= 0.2:
        confidence = "low"
        recommendation = "Partial match, review skills carefully"
    else:
        confidence = "very_low"
        recommendation = "May not be the best fit for this task"
    
    # Bio keyword analysis
    bio = expert.get("bio", "") or ""
    bio_keywords = []
    for word in task.lower().split():
        if len(word) > 3 and word in bio.lower():
            bio_keywords.append(word)
    
    return {
        "success": True,
        "explanation": {
            "expert_id": expert_id,
            "expert_name": expert.get("name", "Unknown"),
            "task_description": task,
            "score": round(score, 4),
            "confidence": confidence,
            "recommendation": recommendation,
            "matching_skills": matching_skills,
            "total_skills": len(expert_skills),
            "skill_relevance": skill_relevance,
            "bio_keyword_matches": bio_keywords,
            "availability": expert.get("availability", False),
            "verification_status": expert.get("verification_status", "pending"),
            "hourly_rate": expert.get("hourly_rate"),
            "reasons": [
                f"Match score: {round(score * 100, 1)}%",
                f"Skills matched: {len(matching_skills)} of {len(expert_skills)}",
                f"Bio keywords matched: {len(bio_keywords)}",
                f"Availability: {'Available' if expert.get('availability') else 'Not available'}",
                f"Verified: {expert.get('verification_status', 'pending')}"
            ]
        }
    }


@router.post("/explain", response_model=dict)
async def explain_matches_batch(
    task: str,
    expert_ids: List[str],
    current_user: Optional[TokenData] = Depends(get_optional_user)
):
    """
    🧠 EXPLAIN MULTIPLE MATCHES
    
    Returns explanation for multiple experts against a single task.
    Useful for comparing top candidates.
    
    - **task**: Task description
    - **expert_ids**: List of expert IDs to explain
    """
    from bson import ObjectId
    
    explanations = []
    
    for expert_id in expert_ids[:10]:  # Limit to 10
        try:
            expert = await experts_collection().find_one({"_id": ObjectId(expert_id)})
            if not expert:
                continue
            
            expert_data = {
                "id": str(expert["_id"]),
                "name": expert.get("name", ""),
                "skills": expert.get("skills", []),
                "bio": expert.get("bio", ""),
                "experience": expert.get("experience", ""),
                "availability": expert.get("availability", True)
            }
            
            matches = match_experts(task, [expert_data])
            score = matches[0].get("score", 0.0) if matches else 0.0
            
            # Find matching skills
            task_lower = task.lower()
            matching_skills = [s for s in expert.get("skills", []) if s.lower() in task_lower]
            
            explanations.append({
                "expert_id": expert_id,
                "name": expert.get("name"),
                "score": round(score, 4),
                "matching_skills": matching_skills,
                "total_skills": len(expert.get("skills", [])),
                "available": expert.get("availability", False),
                "hourly_rate": expert.get("hourly_rate")
            })
        except Exception:
            continue
    
    # Sort by score
    explanations.sort(key=lambda x: x["score"], reverse=True)
    
    return {
        "success": True,
        "task": task,
        "count": len(explanations),
        "explanations": explanations
    }

