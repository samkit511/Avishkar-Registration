@echo off
title AVISHKAR Registration System Setup

echo =====================================================
echo  AVISHKAR Student Registration System - Setup
echo =====================================================
echo.

echo Step 1/4: Installing frontend dependencies...
echo.
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)
echo ✅ Frontend dependencies installed successfully
echo.

echo Step 2/4: Installing backend dependencies...
echo.
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed successfully
echo.

echo Step 3/4: Setting up database...
echo.
call npm run setup-db
if %errorlevel% neq 0 (
    echo ERROR: Failed to setup database
    pause
    exit /b 1
)
echo ✅ Database setup completed successfully
echo.

echo Step 4/4: Populating sample data...
echo.
call npm run seed-db
if %errorlevel% neq 0 (
    echo ERROR: Failed to seed database
    pause
    exit /b 1
)
echo ✅ Sample data populated successfully
echo.
cd ..

echo =====================================================
echo  🎉 Setup completed successfully!
echo =====================================================
echo.
echo To start the application:
echo.
echo 1. Start the backend server:
echo    cd backend
echo    npm run dev
echo.
echo 2. In a new terminal, start the frontend:
echo    npm run dev
echo.
echo Then visit: http://localhost:5173
echo.
echo =====================================================
pause