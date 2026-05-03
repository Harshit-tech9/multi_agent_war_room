@echo off
echo ====================================================
echo  Installing Multi-Agent War Room Dependencies
echo ====================================================

echo.
echo [1/2] Installing Python backend dependencies...
cd /d d:\NewFolder\BD101\war_room_app\backend
python -m pip install fastapi==0.111.0 "uvicorn[standard]==0.29.0" websockets==12.0 httpx==0.27.0 groq==0.9.0 pydantic==2.7.1 python-dotenv==1.0.1

echo.
echo [2/2] Installing Node.js frontend dependencies...
cd /d d:\NewFolder\BD101\war_room_app\frontend
call npm install

echo.
echo ====================================================
echo  All dependencies installed successfully!
echo  
echo  NEXT STEPS:
echo  1. Set your GROQ_API_KEY in backend\.env
echo  2. Run the backend:  cd backend && uvicorn main:app --reload --port 8000
echo  3. Run the frontend: cd frontend && npm run dev
echo ====================================================
pause
