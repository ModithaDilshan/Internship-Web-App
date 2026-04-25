@echo off
echo Starting Sales Order Application...

start cmd /k "cd SalesOrderApp.API && dotnet run --urls http://localhost:5000"
start cmd /k "cd SalesOrderApp.Web && npm run dev"

echo Backend: http://localhost:5000/swagger
echo Frontend: http://localhost:5173
pause
