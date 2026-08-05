"""
Agents module for VIDYASETU-AI PRO

This package contains agent orchestration logic responsible
for coordinating different AI services such as:

- RAG retrieval
- LLM generation
- conversation memory
"""

from .orchestrator import AgentOrchestrator

__all__ = [
    "AgentOrchestrator"
]