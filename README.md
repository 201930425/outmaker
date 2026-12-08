# 아웃메이커 (OUTMAKER)

야구를 소재로 한 카드 전투 게임입니다.

## 실행 및 검증

Node.js가 설치된 환경에서 이 폴더를 기준으로 실행합니다. 게임 실행에는 외부 패키지가 필요하지 않습니다.

```sh
node server.cjs
```

브라우저에서 http://127.0.0.1:4173 을 엽니다.

```sh
node check-rules.cjs
```

## 폴더 구성

- `dist/`: 브라우저에서 직접 실행하는 게임 원본입니다. 빌드 산출물이 아니므로 Git에 포함합니다.
- `server.cjs`: 로컬 개발 서버입니다.
- `check-rules.cjs`: 카드, 아이템, 전투 진행 규칙 검증입니다.
- `docs/balance/`: 카드·아이템 기획 엑셀과 타자 패턴을 추가한 확장본입니다.
- `tools/spreadsheets/`: 기획 엑셀 생성 및 업데이트 스크립트입니다. 별도 `@oai/artifact-tool` 환경이 필요하며 게임 실행에는 사용하지 않습니다. 실행 결과는 `docs/balance/`에 저장됩니다.
- `.openai/hosting.json`: 기존 정적 호스팅 연결 설정입니다.
