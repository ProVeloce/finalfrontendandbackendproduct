"""
Matching Service
AI-powered expert matching using TF-IDF and cosine similarity
"""

import pickle
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from typing import List, Dict, Any, Optional
import os
from pathlib import Path

from app.config.settings import settings


class ExpertMatcher:
    """Expert matching using TF-IDF and cosine similarity"""
    
    def __init__(self, model_path: Optional[str] = None):
        """
        Initialize the matcher and load TF-IDF model
        
        Args:
            model_path: Path to the saved TF-IDF model
        """
        if model_path is None:
            # Default model path in the backend directory
            model_path = str(Path(__file__).parent.parent.parent / "model.pkl")
        
        self.model_path = model_path
        self.vectorizer = None
        self._load_model()
    
    def _load_model(self):
        """Load TF-IDF vectorizer from pickle file or create new one"""
        try:
            with open(self.model_path, 'rb') as f:
                self.vectorizer = pickle.load(f)
            print(f"Model loaded from {self.model_path}")
        except FileNotFoundError:
            # Create a new vectorizer if model doesn't exist
            print(f"Model not found at {self.model_path}, creating new vectorizer")
            self.vectorizer = TfidfVectorizer(
                max_features=settings.TFIDF_MAX_FEATURES,
                stop_words='english',
                ngram_range=(1, 2),  # Unigrams and bigrams
                min_df=1,
                max_df=0.95
            )
            # Fit on dummy data to initialize
            dummy_texts = [
                "python machine learning data science artificial intelligence",
                "javascript node.js express api development react vue angular",
                "backend architecture microservices cloud aws azure",
                "mobile development android ios flutter react native",
                "database mongodb postgresql mysql redis",
                "devops docker kubernetes ci cd automation",
                "frontend web development html css ui ux design"
            ]
            self.vectorizer.fit(dummy_texts)
            self._save_model()
    
    def _save_model(self):
        """Save the TF-IDF vectorizer to pickle file"""
        try:
            os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
            with open(self.model_path, 'wb') as f:
                pickle.dump(self.vectorizer, f)
            print(f"Model saved to {self.model_path}")
        except Exception as e:
            print(f"Error saving model: {e}")
    
    def _extract_expert_text(self, expert: Dict[str, Any]) -> str:
        """
        Extract relevant text from expert data for matching
        
        Args:
            expert: Expert dictionary with skills, bio, etc.
            
        Returns:
            Combined text string for vectorization
        """
        # Combine skills, bio, and experience into a single text
        skills_text = ' '.join(expert.get('skills', []))
        bio_text = expert.get('bio', '') or ''
        experience_text = expert.get('experience', '') or ''
        
        # Combine all text fields
        combined_text = f"{skills_text} {bio_text} {experience_text}".strip()
        
        return combined_text if combined_text else "general"
    
    def calculate_similarity(
        self, 
        task_description: str, 
        experts: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Calculate similarity scores between task description and experts
        
        Args:
            task_description: The task description to match
            experts: List of expert dictionaries
            
        Returns:
            List of experts with similarity scores, sorted by score (descending)
        """
        if not experts:
            return []
        
        # Extract text from all experts
        expert_texts = [self._extract_expert_text(expert) for expert in experts]
        
        # Combine task description with expert texts for fitting
        all_texts = [task_description] + expert_texts
        
        # Fit and transform (or just transform if already fitted)
        try:
            # Try to transform with existing vocabulary
            task_vector = self.vectorizer.transform([task_description])
            expert_vectors = self.vectorizer.transform(expert_texts)
        except ValueError:
            # If vocabulary mismatch, refit the vectorizer
            print("Vocabulary mismatch, refitting vectorizer...")
            self.vectorizer.fit(all_texts)
            task_vector = self.vectorizer.transform([task_description])
            expert_vectors = self.vectorizer.transform(expert_texts)
            self._save_model()
        
        # Calculate cosine similarity
        similarities = cosine_similarity(task_vector, expert_vectors)[0]
        
        # Create results with experts and scores
        results = []
        for i, expert in enumerate(experts):
            score = float(similarities[i])
            results.append({
                'expert': expert,
                'score': round(score, 4)  # Round to 4 decimal places
            })
        
        # Sort by score (descending)
        results.sort(key=lambda x: x['score'], reverse=True)
        
        return results


# Global matcher instance (singleton)
_matcher_instance: Optional[ExpertMatcher] = None


def get_matcher() -> ExpertMatcher:
    """Get or create the global matcher instance (singleton pattern)"""
    global _matcher_instance
    if _matcher_instance is None:
        _matcher_instance = ExpertMatcher()
    return _matcher_instance


def match_experts(
    task_description: str,
    experts: List[Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """
    Convenience function to match experts with task description
    
    Args:
        task_description: The task description to match
        experts: List of expert dictionaries
        
    Returns:
        List of experts with similarity scores, sorted by score (descending)
    """
    matcher = get_matcher()
    return matcher.calculate_similarity(task_description, experts)


matching_service = ExpertMatcher()
