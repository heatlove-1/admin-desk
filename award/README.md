# 상장 자동 발급 시스템 (웹)

PC용 프로그램 v1.8(award-system)을 설치 없이 주소로 쓰는 웹앱으로 옮긴 것입니다. 제작: SmartVibe

- 명단·직인은 서버로 보내지 않고 브라우저 안에서만 처리합니다.
- `data.js` 문구 틀·용지 양식 값 / `engine.js` 글자 배치와 PDF / `app.js` 화면 동작 / `app.css` 모양
- 고친 뒤에는 `index.html`의 `?v=` 숫자를 올려 주세요.
- 글꼴: 나눔명조·나눔고딕·고운바탕(OFL, `fonts` 폴더의 이용 조건 참고). 궁서·바탕·맑은 고딕은 배포할 수 없어 사용자의 PC에서 읽습니다.
- 라이브러리: pdf-lib, @pdf-lib/fontkit, ExcelJS, fflate(MIT), SheetJS(Apache-2.0)
