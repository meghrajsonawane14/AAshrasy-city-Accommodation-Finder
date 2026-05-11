@echo off
echo Starting AAshray ML Recommender...
cd /d "%~dp0"

REM Create venv if not exists
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate venv
call venv\Scripts\activate.bat

REM Install dependencies
echo Installing dependencies...
pip install -r requirements.txt --quiet

REM Start Flask app
echo.
echo ✅ ML Recommender running on http://localhost:5001
echo Press Ctrl+C to stop
echo.
python app.py
