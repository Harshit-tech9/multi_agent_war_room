from enum import Enum
from typing import Optional, Literal
from pydantic import BaseModel


class AgentName(str, Enum):
    COMMANDER = "commander"
    ANALYST = "analyst"
    CREATIVE = "creative"
    CRITIC = "critic"
    EXECUTOR = "executor"


class AgentStatus(str, Enum):
    IDLE = "idle"
    THINKING = "thinking"
    SPEAKING = "speaking"


class InteractionType(str, Enum):
    DELEGATION = "delegation"
    REPORT = "report"
    REVIEW = "review"
    HANDOFF = "handoff"
    DISCUSSION = "discussion"
    SUMMARY = "summary"
    BRIEFING = "briefing"


class AgentStatusEvent(BaseModel):
    type: Literal["agent_status"] = "agent_status"
    agent: AgentName
    status: AgentStatus


class AgentMessageEvent(BaseModel):
    type: Literal["agent_message"] = "agent_message"
    from_agent: AgentName
    to_agent: Optional[AgentName] = None
    interaction_type: InteractionType
    text: str


class PipelineStepEvent(BaseModel):
    type: Literal["pipeline_step"] = "pipeline_step"
    step: int
    total: int
    label: str


class SessionStartEvent(BaseModel):
    type: Literal["session_start"] = "session_start"
    mode: Literal["pipeline", "roundtable"]
    task: str


class SessionEndEvent(BaseModel):
    type: Literal["session_end"] = "session_end"
    mode: Literal["pipeline", "roundtable"]


class ErrorEvent(BaseModel):
    type: Literal["error"] = "error"
    message: str


class StartRequest(BaseModel):
    task: str
    mode: Literal["pipeline", "roundtable"]
