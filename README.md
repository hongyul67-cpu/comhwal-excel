# 컴활 1급 실기 · 함수 연습소 (스프레드시트)

컴퓨터활용능력 **1급 실기**의 계산작업(함수)을 **실제 엑셀처럼 직접 입력**하며 연습하는 웹앱입니다.

## 핵심
- 미니 스프레드시트 그리드의 **노란 셀에 들어갈 수식을 직접 타이핑**
- 내장 **수식 엔진이 실제로 계산**해서 채점 — 서로 다른 수식이어도 **결과값이 같으면 정답**
- 오답 시 **모범답안 + 힌트** 제공
- 카테고리별 연습(논리·통계·조건부·찾기참조·문자열·배열수식 등)

## 지원 함수(엔진)
IF·AND·OR·NOT·IFERROR, SUM·AVERAGE·MAX·MIN·MEDIAN, COUNT·COUNTA·COUNTBLANK,
COUNTIF·SUMIF·AVERAGEIF·SUMPRODUCT, ROUND·ROUNDUP·ROUNDDOWN·INT·MOD·TRUNC·ABS·POWER,
LEFT·RIGHT·MID·LEN·UPPER·LOWER·TRIM·CONCATENATE, VLOOKUP·HLOOKUP·INDEX·MATCH·CHOOSE,
RANK·RANK.EQ·LARGE·SMALL, 그리고 배열수식(`=SUM((조건)*범위)` 등).

## 문제 추가
`data/problems.js`의 배열에 `{ grid, target, prompt, answer, hint }`를 추가하면 됩니다.
`answer`(모범답안)를 엔진으로 계산한 값과 학생 입력을 비교하므로, 정답값을 따로 적을 필요가 없습니다.

## 결과 제출 (선생님용)
`result-collector` 방식. 학생에게 아래 형태 링크로 배포하면 결과가 구글시트로 모입니다.
```
https://hongyul67-cpu.github.io/comhwal-excel/?rc=<AppsScript exec URL>&cls=1,2,3&max=40
```

## 실행
`index.html`을 열면 됩니다.


## 웹은 한 문제씩, 여러 문제는 엑셀로 (2026-09-28)
- **여러 명 표 + 채우기 핸들** — `data/fill.js` 가 한 사람짜리 40문제를 여러 명으로 늘리고 `$` 가 꼭 필요한 문제 4개를 더했다
  (91문제 중 49개가 여러 칸). 첫 칸에 수식 → ■ 끌어내리기(두 번 누르면 끝까지). `refshift.js` 는 2급 저장소와 같은 파일.
- **범위별 엑셀 10개** `files/fx/` — 웹과 같은 번호·표·칸 주소. **실전 모의고사 3회** `files/mock/` (45분, 기본·계산·분석·기타 4작업).
- 엑셀 파일은 이 저장소가 아니라 `comhwal2-excel/_src/xlsx-gen/` 스크립트로 굽는다 (README 참고).

## 📖 먼저 배우기 · 그림 (2026-10-01)
- 시작 화면 맨 위 「📖 먼저 배우기」 — 수업 슬라이드 원고(`lesson.js`)의 요점을 그림과 함께 보여 준다(정답을 다 보여 주는 화면).
- 그림은 `figs.js` 한 곳(26장 · 카드 27장 중 25장). 공용 도우미는 `https://hongyul67-cpu.github.io/links/fig.js` (사본 두지 않음).
- 수업 슬라이드 23장이 같은 그림을 쓴다. `slide:'q'` 그림은 퀴즈 답이 되는 이름표를 `?` 로 가린다.
- 그림을 고칠 때: `cards` 는 `lesson.js` 의 제목과 글자까지 같아야 한다. 계산 결과는 엔진으로 다시 확인.
