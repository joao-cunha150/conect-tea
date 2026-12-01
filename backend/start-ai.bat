@echo off
rem Servidor da Conect IA para o MODO DEMONSTRACAO (Live Server). As dependencias ficam na raiz do projeto.
cd /d "%~dp0.."
if not exist node_modules (
  echo Instalando dependencias do projeto...
  npm install
)
node backend\ai-server.js
pause
