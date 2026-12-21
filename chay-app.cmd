@echo off
rem Chay app o che do phat trien. Tu dat Node moi (C:\Program Files\nodejs) len dau PATH,
rem vi may con Node 16 cu o C:\Program Files (x86)\nodejs dung truoc trong PATH he thong.
set "PATH=C:\Program Files\nodejs;%PATH%"
cd /d "%~dp0"
echo Node dang dung:
node -v
echo.
echo Giao dien: http://localhost:5173/   May chu luu tien do: cong 3001 (SQLite, file data\progress.db)
echo Bam Ctrl+C de dung ca hai.
echo.
npm run dev
