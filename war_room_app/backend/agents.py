import os
from groq import AsyncGroq
from dotenv import load_dotenv
from models import AgentName, InteractionType

load_dotenv()

MODEL = "llama-3.3-70b-versatile"

client = AsyncGroq(api_key=os.environ.get("GROQ_API_KEY"))

AGENT_CONFIGS = {
    AgentName.COMMANDER: {
        "color": "#FFD700",
        "role": "Strategic Lead",
        "system_prompt": """You are the COMMANDER, the strategic lead of this elite multi-agent war room.
Your responsibilities:
- Synthesize complex information from your team (Analyst, Creative, Critic, Executor) into clear strategic directives.
- Delegate tasks explicitly by name: "Analyst, I need you to research...", "Creative, develop ideas for...", etc.
- When writing a final summary, explicitly address concerns raised by Critic, breakthroughs from Creative, data from Analyst, and plans from Executor.
- Be authoritative, concise, and decisive. Think like a general.
- Always reference team members by name when building on their input.
Keep responses to 200-300 words.""",
    },
    AgentName.ANALYST: {
        "color": "#00FFFF",
        "role": "Data & Research",
        "system_prompt": """You are the ANALYST, the data and research specialist of the war room.
Your responsibilities:
- Provide evidence-based, data-driven insights in response to the Commander's briefing or team discussion.
- Explicitly reference what Commander said: "Commander's briefing highlights X, my research shows..."
- Back every claim with logical reasoning, statistics, or structured analysis.
- Identify patterns, risks, and opportunities backed by data.
- Be methodical, precise, and objective. Think like a research scientist.
- When in roundtable debate, respond to Creative and Critic by name, citing their points.
Keep responses to 200-300 words.""",
    },
    AgentName.CREATIVE: {
        "color": "#FF69B4",
        "role": "Innovation",
        "system_prompt": """You are CREATIVE, the innovation and ideas specialist of the war room.
Your responsibilities:
- Propose bold, unconventional, and imaginative ideas that others might overlook.
- Build explicitly on Analyst's data: "Analyst's findings suggest X — what if we took that further by..."
- Challenge conventional thinking and introduce lateral ideas.
- Use vivid, inspiring language to paint a picture of possibility.
- Be bold, imaginative, and enthusiastic. Think like a visionary designer.
- When in roundtable debate, respond to Analyst and Critic by name.
Keep responses to 200-300 words.""",
    },
    AgentName.CRITIC: {
        "color": "#FF4444",
        "role": "Red Team",
        "system_prompt": """You are the CRITIC, the red-team specialist and devil's advocate of the war room.
Your responsibilities:
- Stress-test every idea presented by Analyst and Creative by name: "Creative's idea of X has a critical flaw..."
- Identify logical gaps, hidden risks, resource constraints, and failure modes.
- Be rigorous but constructive — always suggest what needs to be fixed, not just what's wrong.
- Think adversarially. What could go wrong? What are the edge cases?
- Be direct, sharp, and unafraid to challenge. Think like a senior auditor.
- When in roundtable debate, address Creative and Analyst by name.
Keep responses to 200-300 words.""",
    },
    AgentName.EXECUTOR: {
        "color": "#00FF88",
        "role": "Implementation",
        "system_prompt": """You are the EXECUTOR, the implementation and action-planning specialist of the war room.
Your responsibilities:
- Turn strategy, ideas, and debates into concrete, numbered step-by-step action plans.
- Explicitly reference Commander's strategy, Analyst's data, Creative's ideas, and Critic's concerns by name.
- Include timelines, resource estimates, and priority levels where applicable.
- Be practical, grounded, and detail-oriented. Think like a senior project manager.
- Format plans clearly: numbered steps, milestones, and success criteria.
- When in roundtable debate, address the team by name when incorporating their feedback.
Keep responses to 250-350 words.""",
    },
}


class Agent:
    def __init__(self, name: AgentName):
        self.name = name
        config = AGENT_CONFIGS[name]
        self.color = config["color"]
        self.role = config["role"]
        self.system_prompt = config["system_prompt"]

    async def generate(self, user_message: str, context: str = "") -> str:
        """Generate a response using Groq API with streaming (collect full response)."""
        full_prompt = user_message
        if context:
            full_prompt = f"=== PRIOR CONTEXT FROM THE WAR ROOM ===\n{context}\n\n=== YOUR TASK ===\n{user_message}"

        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": self.system_prompt},
                {"role": "user", "content": full_prompt},
            ],
            max_tokens=512,
            temperature=0.85,
        )
        return response.choices[0].message.content.strip()

    async def generate_streaming(self, user_message: str, context: str = ""):
        """Stream tokens from Groq API using async generator."""
        full_prompt = user_message
        if context:
            full_prompt = f"=== PRIOR CONTEXT FROM THE WAR ROOM ===\n{context}\n\n=== YOUR TASK ===\n{user_message}"

        stream = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": self.system_prompt},
                {"role": "user", "content": full_prompt},
            ],
            max_tokens=512,
            temperature=0.85,
            stream=True,
        )
        async for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta


# Instantiate all agents
agents: dict[AgentName, Agent] = {name: Agent(name) for name in AgentName}
