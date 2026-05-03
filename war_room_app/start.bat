@echo off
echo ====================================================
echo  Multi-Agent War Room — Starting All Services
echo ====================================================
echo.
echo Starting FastAPI Backend on http://localhost:8000
echo Starting React Frontend on http://localhost:5173
echo.
echo Open two separate terminals and run:
echo.
echo Terminal 1 (Backend):
echo   cd d:\NewFolder\BD101\war_room_app\backend
echo   uvicorn main:app --reload --port 8000
echo.
echo Terminal 2 (Frontend):
echo   cd d:\NewFolder\BD101\war_room_app\frontend
echo   npm run dev
echo.
pause
