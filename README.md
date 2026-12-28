# On My Way

On My Way는 목표를 실행 가능한 일정으로 나누고, 기록과 AI 동행 기능으로 계속 이어가도록 돕는 웹 앱입니다. 정적 화면은 Cloudflare Workers Assets로 제공하고, 인증·계정 동기화·AI·결제 API는 Worker가 처리합니다.

## 출시 상태

- 운영 배포는 `main`과 `wrangler.production.jsonc`만 사용합니다.
- Preview와 운영 Worker 및 KV namespace는 분리되어 있습니다.
- Google 로그인은 운영 환경에서 별도로 수동 확인해야 하며, 다른 OAuth 공급자는 각 공급자 콘솔 설정이 필요합니다.
- AI 호출에는 Worker Secret `OPENAI_API_KEY`가 필요합니다.
- 무료 다이어리와 Pro 월간 이용권을 제공합니다. 구독 자격과 각 기능별 이용 횟수를 서버에서 확인합니다.
- Toss Payments 연동 코드는 일부 존재하지만 운영 결제는 `PAYMENTS_ENABLED=false`로 비활성화되어 있습니다. 문서에 적힌 가격은 정책 목표이며 결제가 활성화되었다는 뜻이 아닙니다.
- 현재 앱 상태는 단일 목표·계획 모델입니다. 계획은 유저가 직접 만들기 때문에 생성 횟수 제한이 없으며, Pro 다중 목표·활성 계획 UX는 아직 별도 구현이 필요합니다.

## 확정 요금제

무료 다이어리는 기간 제한 없이 이용할 수 있습니다. 목표와 활성 계획은 각각 1개까지입니다.

Pro 월간 이용권은 월 3,900원입니다. 구독 기간에 추가 속지와 문구 상자, 올리 대화, 일정 추천과 계획 조정, 다이어리 북 제작을 이용할 수 있습니다. 목표와 활성 계획 개수에는 제한이 없습니다. AI 기능은 각각 독립적인 일간·월간 한도가 있으며 기능별 추가 결제는 없습니다.

[요금제 정책](plan-policy.mjs)과 [월간 이용권 및 기능별 이용 기준](docs/pricing-and-credits.md)을 참고하세요.

## 로컬 확인

```bash
npm ci
npm test
npm run test:e2e
```

이 저장소에는 현재 별도의 lint, typecheck, production build 스크립트가 없습니다. CI는 Node 단위·통합 테스트, JavaScript 문법 검사와 Playwright E2E를 실행합니다. 없는 검사를 성공했다고 보고하지 않습니다.

## 배포

- PR Preview: `.github/workflows/pr-preview.yml`, `wrangler.preview.jsonc`
- 운영: `.github/workflows/production.yml`, `wrangler.production.jsonc`
- 일반 `wrangler.jsonc`는 운영 도메인을 소유하지 않습니다.

배포 기준점과 Cloudflare Branch Control 설정은 [배포 정책](docs/deployment.md)을 따릅니다. Secret은 저장소에 커밋하지 말고 각 Worker 환경에 별도로 등록합니다.

## 문서

- [월간 이용권 및 기능별 이용 기준](docs/pricing-and-credits.md)
- [AI 아키텍처](docs/ai-architecture.md)
- [회원·관리자·결제 운영 설정](docs/account-billing-setup.md)
- [인증 설정](docs/auth-setup.md)
- [배포 정책](docs/deployment.md)
- [PR Preview 수동 QA](docs/pr-preview-manual-qa.md)

## 보안 원칙

- 클라이언트가 보낸 `plan`, 가격, 이용 횟수은 신뢰하지 않습니다.
- 서버가 인증된 사용자, 확정 action과 중앙 정책을 기준으로 기능별 이용 가능 여부를 판단합니다.
- API 키, OAuth secret, Toss secret과 세션 secret을 브라우저 코드나 Git에 넣지 않습니다.
- 분석 이벤트에 목표 원문, AI 프롬프트, 전화번호, 이메일 같은 개인정보를 포함하지 않습니다.
