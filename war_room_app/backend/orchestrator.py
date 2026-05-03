import json
import asyncio
from typing import Callable, Awaitable
from agents import agents, Agent
from models import (
    AgentName,
    AgentStatus,
    InteractionType,
    AgentStatusEvent,
    AgentMessageEvent,
    PipelineStepEvent,
    SessionStartEvent,
    SessionEndEvent,
)

SendFn = Callable[[str], Awaitable[None]]


def _serialize(event) -> str:
    data = event.model_dump()
    # Normalize enum values to strings for JSON serialization
    return json.dumps(data, default=lambda o: o.value if hasattr(o, "value") else str(o))


class Orchestrator:
    def __init__(self, send: SendFn):
        self.send = send
        self.context_log: list[str] = []

    def _build_context(self) -> str:
        return "\n\n".join(self.context_log)

    async def _set_status(self, agent: AgentName, status: AgentStatus):
        await self.send(_serialize(AgentStatusEvent(agent=agent, status=status)))

    async def _pipeline_step(self, step: int, label: str):
        await self.send(_serialize(PipelineStepEvent(step=step, total=7, label=label)))

    async def _stream_agent_message(
        self,
        from_agent: AgentName,
        to_agent: AgentName | None,
        interaction_type: InteractionType,
        user_message: str,
    ) -> str:
        """Stream an agent's response token by token and accumulate the full text."""
        await self._set_status(from_agent, AgentStatus.THINKING)
        await asyncio.sleep(0.3)

        context = self._build_context()
        agent: Agent = agents[from_agent]

        await self._set_status(from_agent, AgentStatus.SPEAKING)

        full_text = ""

        # Send initial empty message to open the message slot on the frontend
        open_event = {
            "type": "agent_message_start",
            "from_agent": from_agent.value,
            "to_agent": to_agent.value if to_agent else None,
            "interaction_type": interaction_type.value,
        }
        await self.send(json.dumps(open_event))

        async for token in agent.generate_streaming(user_message, context):
            full_text += token
            token_event = {"type": "agent_message_token", "token": token}
            await self.send(json.dumps(token_event))

        # Send a final complete event
        end_event = {
            "type": "agent_message_end",
            "from_agent": from_agent.value,
            "to_agent": to_agent.value if to_agent else None,
            "interaction_type": interaction_type.value,
            "text": full_text,
        }
        await self.send(json.dumps(end_event))
        await self._set_status(from_agent, AgentStatus.IDLE)

        return full_text

    async def run_pipeline(self, task: str):
        """
        Pipeline: User -> Commander -> Analyst -> Creative -> Critic -> Commander -> Executor -> Commander
        7 Steps total.
        """
        self.context_log = []

        await self.send(_serialize(SessionStartEvent(mode="pipeline", task=task)))

        # Step 1 — Commander: Strategic Briefing
        await self._pipeline_step(1, "Strategic Briefing")
        commander_brief = await self._stream_agent_message(
            AgentName.COMMANDER,
            AgentName.ANALYST,
            InteractionType.DELEGATION,
            f"The user has brought this mission to the war room:\n\"{task}\"\n\nProvide a strategic briefing: define the mission scope, key objectives, and delegate specific research questions to Analyst.",
        )
        self.context_log.append(f"[COMMANDER - Briefing]:\n{commander_brief}")

        # Step 2 — Analyst: Research
        await self._pipeline_step(2, "Research & Analysis")
        analyst_report = await self._stream_agent_message(
            AgentName.ANALYST,
            AgentName.CREATIVE,
            InteractionType.REPORT,
            "Based on Commander's briefing above, conduct a thorough research analysis. Provide evidence-based insights, identify key patterns, risks, and opportunities relevant to this mission.",
        )
        self.context_log.append(f"[ANALYST - Research Report]:\n{analyst_report}")

        # Step 3 — Creative: Ideation
        await self._pipeline_step(3, "Creative Ideation")
        creative_ideas = await self._stream_agent_message(
            AgentName.CREATIVE,
            AgentName.CRITIC,
            InteractionType.HANDOFF,
            "Based on Commander's briefing and Analyst's research above, propose 3-5 bold, unconventional ideas or approaches to solve this mission. Be specific and imaginative.",
        )
        self.context_log.append(f"[CREATIVE - Ideas]:\n{creative_ideas}")

        # Step 4 — Critic: Red Team Review
        await self._pipeline_step(4, "Red Team Review")
        critic_review = await self._stream_agent_message(
            AgentName.CRITIC,
            AgentName.COMMANDER,
            InteractionType.REVIEW,
            "Review the Analyst's research and Creative's ideas above. Stress-test each idea, identify critical flaws, risks, and gaps. Be specific about which ideas are weakest and what must be fixed.",
        )
        self.context_log.append(f"[CRITIC - Red Team Review]:\n{critic_review}")

        # Step 5 — Commander: Synthesis
        await self._pipeline_step(5, "Strategic Synthesis")
        commander_synthesis = await self._stream_agent_message(
            AgentName.COMMANDER,
            AgentName.EXECUTOR,
            InteractionType.DELEGATION,
            "Synthesize all the team's input above. Address Critic's concerns directly, identify the best path forward incorporating Creative's strongest ideas and Analyst's key data. Then delegate to Executor: provide clear strategic direction for building the action plan.",
        )
        self.context_log.append(f"[COMMANDER - Synthesis]:\n{commander_synthesis}")

        # Step 6 — Executor: Action Plan
        await self._pipeline_step(6, "Action Plan")
        executor_plan = await self._stream_agent_message(
            AgentName.EXECUTOR,
            AgentName.COMMANDER,
            InteractionType.REPORT,
            "Based on Commander's synthesis and the full team context above, build a detailed, numbered step-by-step action plan. Include phases, priorities, resource requirements, and success criteria. Address the concerns Critic raised.",
        )
        self.context_log.append(f"[EXECUTOR - Action Plan]:\n{executor_plan}")

        # Step 7 — Commander: Final Summary
        await self._pipeline_step(7, "Final Executive Summary")
        final_summary = await self._stream_agent_message(
            AgentName.COMMANDER,
            None,
            InteractionType.SUMMARY,
            "Deliver the final executive summary for this war room session. Synthesize the mission, key insights from Analyst, the chosen strategy from Creative, how Critic's concerns were resolved, and Executor's action plan into a decisive, inspiring closing directive.",
        )
        self.context_log.append(f"[COMMANDER - Final Summary]:\n{final_summary}")

        await self.send(_serialize(SessionEndEvent(mode="pipeline")))

    async def run_roundtable(self, task: str):
        """
        Roundtable: 3 debate rounds where Analyst, Creative, Critic, Executor respond to each other,
        then Commander delivers executive summary.
        """
        self.context_log = []
        await self.send(_serialize(SessionStartEvent(mode="roundtable", task=task)))

        # Commander opens the roundtable
        await self._pipeline_step(1, "Roundtable Opening")
        opening = await self._stream_agent_message(
            AgentName.COMMANDER,
            None,
            InteractionType.BRIEFING,
            f"Open this roundtable war room session. The mission is:\n\"{task}\"\n\nBriefly introduce the mission and invite the team to debate. Address each agent by name and give them a specific angle to argue from.",
        )
        self.context_log.append(f"[COMMANDER - Opening]:\n{opening}")

        # Round 1 — Initial positions
        await self._pipeline_step(2, "Round 1: Initial Positions")
        r1_analyst = await self._stream_agent_message(
            AgentName.ANALYST,
            None,
            InteractionType.DISCUSSION,
            "This is Round 1 of the roundtable. State your initial research-based position on this mission. Reference Commander's framing.",
        )
        self.context_log.append(f"[ANALYST - Round 1]:\n{r1_analyst}")

        r1_creative = await self._stream_agent_message(
            AgentName.CREATIVE,
            None,
            InteractionType.DISCUSSION,
            "This is Round 1 of the roundtable. State your bold, innovative position. Build on or contrast with Analyst's opening position.",
        )
        self.context_log.append(f"[CREATIVE - Round 1]:\n{r1_creative}")

        r1_critic = await self._stream_agent_message(
            AgentName.CRITIC,
            None,
            InteractionType.DISCUSSION,
            "This is Round 1. Challenge both Analyst's and Creative's positions. Be specific about what's flawed and why.",
        )
        self.context_log.append(f"[CRITIC - Round 1]:\n{r1_critic}")

        r1_executor = await self._stream_agent_message(
            AgentName.EXECUTOR,
            None,
            InteractionType.DISCUSSION,
            "This is Round 1. Given all the above debate, outline what you see as the most practical actionable path. Reference Analyst, Creative, and Critic by name.",
        )
        self.context_log.append(f"[EXECUTOR - Round 1]:\n{r1_executor}")

        # Round 2 — Direct rebuttals
        await self._pipeline_step(3, "Round 2: Direct Rebuttals")
        r2_analyst = await self._stream_agent_message(
            AgentName.ANALYST,
            None,
            InteractionType.DISCUSSION,
            "Round 2: Rebuttal. Respond directly to Critic's critique and Creative's ideas by name. Provide additional evidence to strengthen your position or update it based on the debate.",
        )
        self.context_log.append(f"[ANALYST - Round 2]:\n{r2_analyst}")

        r2_creative = await self._stream_agent_message(
            AgentName.CREATIVE,
            None,
            InteractionType.DISCUSSION,
            "Round 2: Rebuttal. Respond to Critic's challenges and Analyst's data by name. Refine your ideas or propose new bold alternatives.",
        )
        self.context_log.append(f"[CREATIVE - Round 2]:\n{r2_creative}")

        r2_critic = await self._stream_agent_message(
            AgentName.CRITIC,
            None,
            InteractionType.DISCUSSION,
            "Round 2: Rebuttal. Have Analyst and Creative adequately addressed your concerns? What remains unresolved? What new risks do their rebuttals introduce? Name them specifically.",
        )
        self.context_log.append(f"[CRITIC - Round 2]:\n{r2_critic}")

        r2_executor = await self._stream_agent_message(
            AgentName.EXECUTOR,
            None,
            InteractionType.DISCUSSION,
            "Round 2: Update your action plan based on the full Round 1 debate and Round 2 rebuttals. What changes based on Critic's unresolved concerns and Creative's refinements?",
        )
        self.context_log.append(f"[EXECUTOR - Round 2]:\n{r2_executor}")

        # Round 3 — Convergence
        await self._pipeline_step(4, "Round 3: Convergence")
        r3_analyst = await self._stream_agent_message(
            AgentName.ANALYST,
            None,
            InteractionType.DISCUSSION,
            "Round 3 — Convergence. What is the one strongest data-backed conclusion from this debate? Find common ground with Creative and address Critic's final concerns by name.",
        )
        self.context_log.append(f"[ANALYST - Round 3]:\n{r3_analyst}")

        r3_creative = await self._stream_agent_message(
            AgentName.CREATIVE,
            None,
            InteractionType.DISCUSSION,
            "Round 3 — Convergence. What is your final, refined bold idea after this debate? Acknowledge Critic's valid points and show how Analyst's data supports your evolved idea.",
        )
        self.context_log.append(f"[CREATIVE - Round 3]:\n{r3_creative}")

        r3_critic = await self._stream_agent_message(
            AgentName.CRITIC,
            None,
            InteractionType.DISCUSSION,
            "Round 3 — Convergence. Are you satisfied with the team's evolution? State what has been adequately resolved and what single concern absolutely must be addressed in execution.",
        )
        self.context_log.append(f"[CRITIC - Round 3]:\n{r3_critic}")

        r3_executor = await self._stream_agent_message(
            AgentName.EXECUTOR,
            None,
            InteractionType.DISCUSSION,
            "Round 3 — Convergence. Deliver your final, consolidated action plan incorporating insights from all 3 rounds. Make it definitive, numbered, and ready to execute.",
        )
        self.context_log.append(f"[EXECUTOR - Round 3]:\n{r3_executor}")

        # Commander Final Summary
        await self._pipeline_step(5, "Executive Summary")
        final_summary = await self._stream_agent_message(
            AgentName.COMMANDER,
            None,
            InteractionType.SUMMARY,
            "Deliver the final executive summary for this roundtable session. You have witnessed 3 intense rounds of debate. Synthesize Analyst's data, Creative's best ideas, Critic's resolved concerns, and Executor's final action plan into an authoritative, decisive executive directive.",
        )
        self.context_log.append(f"[COMMANDER - Executive Summary]:\n{final_summary}")

        await self.send(_serialize(SessionEndEvent(mode="roundtable")))
