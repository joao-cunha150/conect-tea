@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Instalando dependencias do servidor de IA...
  npm install
)
node ai-server.js
pause
