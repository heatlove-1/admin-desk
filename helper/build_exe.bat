@echo off
chcp 65001 > nul
rem 한글 도우미를 exe 하나로 만듭니다 (파이썬이 있는 윈도우 PC에서 한 번 실행)
cd /d "%~dp0"
python -m pip install pywin32 pyinstaller
pyinstaller --onefile --name "AD_한글도우미" hangul_helper.py
echo.
echo dist 폴더에 AD_한글도우미.exe 가 만들어졌습니다. 이 파일만 나눠 주면 됩니다(파이썬 설치 불필요).
pause
