@echo off
chcp 65001 > nul
rem AD 도우미(바탕화면 비서 + 한글 변환)를 exe 하나로 만듭니다 (파이썬이 있는 윈도우 PC에서 한 번 실행)
cd /d "%~dp0"
python -m pip install pywin32 pillow windnd pypdf pyinstaller
python desk_avatar.py --selftest
pyinstaller --onefile --noconsole --name AD-Hangul-Helper --hidden-import win32timezone --hidden-import windnd --hidden-import pypdf --hidden-import desk_tools --hidden-import desk_tidy --add-data "..\assets\avatar;avatar" hangul_helper.py
echo.
echo dist 폴더에 AD-Hangul-Helper.exe 가 만들어졌습니다. 이 파일만 나눠 주면 됩니다(파이썬 설치 불필요).
pause
