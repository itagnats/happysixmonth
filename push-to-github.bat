@echo off
REM ============================================================
REM  Push Dumpling Fortune to GitHub
REM  1. Create an EMPTY public repo on github.com first
REM     (no README / license / gitignore).
REM  2. Paste its URL on the line below (between the quotes).
REM  3. Save this file, then double-click it.
REM ============================================================

set REPO_URL=https://github.com/YOUR-USERNAME/dumpling-fortune.git

REM --- a commit message (change anytime you re-run to update) ---
set COMMIT_MSG=Update Dumpling Fortune

REM ============================================================
REM  You normally don't need to edit anything below this line.
REM ============================================================

cd /d "%~dp0"

echo.
echo === Checking for Git ===
git --version >nul 2>&1
if errorlevel 1 (
  echo Git is not installed. Get it from https://git-scm.com/download/win
  echo then run this file again.
  pause
  exit /b 1
)

if "%REPO_URL%"=="https://github.com/YOUR-USERNAME/dumpling-fortune.git" (
  echo.
  echo  ^!^!  Please edit this file and set REPO_URL to your own repo first.
  echo      Open push-to-github.bat in Notepad and change the REPO_URL line.
  pause
  exit /b 1
)

echo.
echo === Preparing repository ===
if not exist ".git" (
  git init
  git branch -M main
)

REM make sure the remote points at your repo
git remote remove origin >nul 2>&1
git remote add origin %REPO_URL%

echo.
echo === Staging and committing ===
git add .
git commit -m "%COMMIT_MSG%"

echo.
echo === Pushing to GitHub ===
git push -u origin main

echo.
echo === Done ===
echo If this was the first push, now go to your repo on github.com:
echo   Settings ^> Pages ^> Source: "Deploy from a branch" ^> Branch: main / (root) ^> Save
echo Your site will be live at:
echo   https://YOUR-USERNAME.github.io/dumpling-fortune/
echo.
pause
