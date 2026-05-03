import json
import asyncio
import traceback
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from models import StartRequest, ErrorEvent
from orchestrator import Orchestrator

app = FastAPI(title="Multi-Agent War Room", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "Multi-Agent War Room Backend"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("[WS] Client connected.")

    async def send(message: str):
        try:
            await websocket.send_text(message)
        except Exception:
            pass

    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
                req = StartRequest(**data)
            except Exception as e:
                await send(json.dumps({"type": "error", "message": f"Invalid request: {str(e)}"}))
                continue

            orchestrator = Orchestrator(send=send)
            try:
                if req.mode == "pipeline":
                    await orchestrator.run_pipeline(req.task)
                elif req.mode == "roundtable":
                    await orchestrator.run_roundtable(req.task)
            except Exception as e:
                tb = traceback.format_exc()
                print(f"[ERROR] Orchestrator failed:\n{tb}")
                await send(json.dumps({"type": "error", "message": f"Orchestrator error: {str(e)}"}))

    except WebSocketDisconnect:
        print("[WS] Client disconnected.")
    except Exception as e:
        print(f"[WS] Unexpected error: {e}")
