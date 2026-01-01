from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from routers import code_execution, hints, files, ai_tutor

app = FastAPI(title="Coding Tutor API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:8000", "file://"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(code_execution.router, prefix="/api", tags=["code"])
app.include_router(hints.router, prefix="/api", tags=["hints"])
app.include_router(files.router, prefix="/api", tags=["files"])
app.include_router(ai_tutor.router, prefix="/api", tags=["ai-tutor"])

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.get("/")
async def root():
    return {"message": "Coding Tutor API"}

@app.websocket("/ws/execute")
async def websocket_execute(websocket: WebSocket):
    """WebSocket endpoint for interactive code execution."""
    await websocket.accept()
    
    try:
        from services.websocket_execution import WebSocketExecutionHandler
        handler = None
        
        while True:
            data = await websocket.receive_json()
            
            if data.get("type") == "execute":
                # Start execution
                handler = WebSocketExecutionHandler(
                    websocket,
                    data.get("code", ""),
                    data.get("language", "c")
                )
                # Run in background
                import asyncio
                asyncio.create_task(handler.execute())
                
            elif data.get("type") == "input" and handler:
                # Send input to running process
                await handler.send_input(data.get("content", ""))
                
    except WebSocketDisconnect:
        if handler:
            handler._cleanup()
    except Exception as e:
        try:
            await websocket.send_json({
                "type": "error",
                "content": f"WebSocket error: {str(e)}"
            })
        except:
            pass

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="info")

