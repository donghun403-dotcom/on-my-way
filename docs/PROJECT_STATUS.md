# On My Way 프로젝트 상태

## 기준

- 기준일: 2026-12-05 (KST, 웹 중심 전환 진행; 과거 구현·배포 기록의 날짜는 유지)
- 판단 기준: 현재 소스와 작업 트리 → 테스트/CI → Git 커밋·PR → 배포 근거 → 기존 문서
- 인증 안정화 변경은 전용 `fix/omw-auth-stabilization` 브랜치와 PR #9에서만 수행하며, 혼합 worktree와 외부 복구 백업은 수정하지 않는다.

## 다이어리 시작 구조 단순화 — 검증 중 (2026-12-05)

- 범위: 새 종이 다이어리를 펼치듯 목표·계획·가입 입력 없이 오늘의 기록부터 시작한다. 운영 `07eb0fb`에서 분리한 `codex/diary-open-first`에서 진행한다.
- 홈페이지 주 버튼과 기본 다이어리 화면을 `펼치기 → 한 줄 기록 → 필요한 할 일과 목표 추가` 순서로 바꿨다. 감정·사진·꾸미기는 선택 영역에 접고, 목표 없는 계정의 가상 계획과 첫 화면 AI 크레딧 안내를 숨긴다.
- 날짜별 할 일을 계획과 독립적으로 추가·수정·삭제·체크한다. 기존 달력 일정 표시와 날짜 선택을 유지하며, 나중에 상세 계획을 만들어도 먼저 쓴 글·할 일·한 줄 목표는 보존한다. 할 일은 원본 내보내기와 해당 날짜 삭제에도 포함한다.
- 로그인 전 글·할 일·목표·사진을 로그인 후 가져올 수 있다. 기존 계정 글과 할 일을 덮지 않고 합치며, 저장 실패 시 원본을 유지하고 재시도한다. 사진 한도 충돌 시 사진 가져오기 트랜잭션을 취소한다.
- 저장 범위: 로그인 전 기록은 현재 브라우저에 보관한다. 로그인 후 글·할 일·목표는 기존 계정 동기화를 사용하며 사진은 계속 이 브라우저 전용이다. 실제 OAuth·다른 기기 동기화·실결제를 이번 브라우저 검사로 검증했다고 간주하지 않는다.
- 검증 진행: 첫 PC/iPhone 회귀 검사 116개 중 107개 통과·1개 조건부 건너뜀. 꾸미기 종이 색 덮임 2건과 URL 정리 동작에 대한 테스트 기대값 6건을 수정했다. 최종 PC/Android/iPhone 재검사와 기존 PR/운영 배포 검증 대기 중이다.
- Google Play, Toss 계약/결제 활성화, 패키지와 기술 스택은 변경하지 않는다.

## 다이어리 달력 — 날짜별 일정 표시 보완 (2026-12-05)

- 범위: 월간 달력의 일정 유무와 선택 날짜의 일정 목록 표시만 보완한다. 운영 커밋 `d8fe4a7`에서 `codex/diary-date-schedules` 작업 트리를 분리했다.
- 기존 날짜 선택 연결은 정상임을 PC/iPhone에서 확인했다. 일정 0개인 휴식 날짜까지 완료 색상으로 표시하고 월간 일정 일수에 포함하던 오류를 수정했다. 실제 할 일이 있는 날만 `일정 N` 배지·테두리를 표시하며, 완료 색상과 월간 일정 일수도 같은 기준을 사용한다.
- 선택한 날짜의 제목·일정 수·시간·할 일을 명확히 표시하고, 모바일 달력은 일정 개수 중심으로 높이를 줄였다. 날짜 선택 시 목록으로 이동하는 기존 동작과 체크/기록 저장 연결을 유지했다.
- 검증: 다이어리 24개 PC/Android/iPhone 검사 통과 후 휴식일의 완료 색상·진행 배경까지 보완하고 관련 날짜 선택 검사 6개를 다시 실행해 모두 통과했다. 신규 회귀 검사는 서로 다른 날짜의 목록, 휴식일, 월 이동, 완료 상태 분리, 미래 체크 제한, 목록의 실제 화면 내 노출을 확인한다. JS 문법·diff 검사 통과, 모바일/PC 화면 직접 확인. 임시 브라우저의 샘플 일정 기준이며 실계정 데이터 변경은 하지 않았다.
- [PR #115](https://github.com/donghun403-dotcom/on-my-way/pull/115), 병합 `07eb0fb78754f0fdc1349372081c087c666a71b0`, [Production 47505329352](https://github.com/donghun403-dotcom/on-my-way/actions/runs/47505329352) 성공. 19:02 KST Worker `e2a693cf-8aca-4c1b-b793-5541aef06ee4` 활성 100%, 운영 정적 파일 일치와 바인딩 5개, PC/iPhone 달력 검사 2개 통과. Production 단위 523개·브라우저 851개 통과(11개 조건부 건너뜀). Google Play·Toss·데이터 구조·패키지는 변경하지 않았다.

## 다이어리 중심 웹 — 운영 배포 완료 (2026-12-05)

- 이전 단계의 최종 결과: [PR #114](https://github.com/donghun403-dotcom/on-my-way/pull/114) 병합 커밋 `d8fe4a7c5d31e87b545f1e749c9929e26bdd7136`, [Production run 47497990601](https://github.com/donghun403-dotcom/on-my-way/actions/runs/47497990601) 성공. 17:33 KST에 Worker `33153da7-a4ae-4b4f-87f1-06bf45de7291` 배포 및 활성 100% 확인. 아래는 배포 과정 기록이다.

- 사용자가 테스트 웹 검증 후 운영 배포를 요청했다. [PR #114](https://github.com/donghun403-dotcom/on-my-way/pull/114)에서 기존 웹 전환과 다이어리 변경을 함께 검증한 뒤 main의 Production 워크플로로 배포한다.
- 첫 PR 검사에서 누락된 원장 초기화 필드 검증 2건, 사진 스크립트 진입점 1건, 기존 웹 결제 링크 정책 1건, staging 테스트 결제 플래그 기대값 1건이 실패했다. 해당 테스트만 현행 동작에 맞춰 보완했고 관련 37개 검사가 통과했다. 제품 코드와 운영 결제 설정은 변경하지 않았다.
- 브라우저 통합 검사는 기존 대화/가입 테스트가 기본 Today 화면을 가정해 숨겨진 요소를 선택하면서 실패했다. 대화 검사는 Today 탭을 명시하고, 가입 후에는 다이어리 탭과 그날 일정이 실제 보이는지 확인하도록 수정했다. 기능을 숨기거나 검사를 제외하지 않았다. 수정 후 대화·가입 PC/iPhone 46개와 오늘 완료·작은 화면 터치 영역 5개 검사가 통과했다.
- 운영 PAYMENTS_ENABLED=false, Google Play 등록정보·앱 릴리스 유지, Toss 답신 대기. 운영 DB 마이그레이션·실결제·실제 OAuth·AI 공급자 호출은 이번 배포 검증 범위가 아니다. 운영 반영 성공은 Production 워크플로와 공개 도메인 확인 후 확정한다.

## 다이어리 중심 웹 — 구현 및 테스트 웹 반영 (2026-12-05)

- 사용자 확정 범위: 작성한 스케줄을 다이어리 달력에서 확인하고 하나씩 체크하며, 그날 실천·사진·감정·꾸미기를 남긴다. 다이어리를 서비스 첫 화면으로 전환한다. Toss 문의 답신까지 결제 계약 관련 작업은 사용자 지시로 보류한다.
- 작업 위치: `.claude/worktrees/codex-diary-first`, 브랜치 `codex/diary-calendar-first`. 기존 웹 중심 전환 커밋 `54ad881`에서 분리했으며 루트의 다른 소스 변경과 Google Play 등록정보·앱 릴리스는 건드리지 않았다.
- 다이어리를 첫 탭/새 세션의 기본 화면으로 옮겼다. 명시적인 탭 링크와 같은 세션의 마지막 탭을 유지하고, 홈페이지 소개와 기존 회원의 진입 버튼도 다이어리 중심으로 맞췄다.
- 기존 달력을 다이어리로 옮겨 일정 요약·완료 수·감정·스티커·사진 표시를 연결했다. 날짜를 누르면 같은 화면에서 실천 목록과 작성 폼을 연다. 기존 완료 원장·중복 보상 방지를 사용하며 미래 일정은 완료 체크를 막는다. 계획이 없는 계정/날짜도 기록할 수 있다.
- 날짜별 글·감정·다음 행동에 종이 색 4종과 스티커 5종을 더했다. 작성 중 날짜 이동·체크·재렌더링은 초안을 보존하고, 떠나기 전에는 미저장 경고를 표시한다. 자동 완료 기록을 별도의 하루 글로 덮어쓰지 않으며, 기록 순서 차이만으로 저장 검증이 실패하던 문제를 수정했다.
- 사진: 하루 3장, JPEG/PNG/WebP, 원본 장당 10MB 이하. 브라우저에서 최대 1600px JPEG로 줄이고 계정·날짜별 IndexedDB에 이진 바이트로 보관한다. 첨부 즉시 저장·복원·내려받기·개별 삭제·하루 삭제·계정 탈퇴 시 현재 계정 사진 정리를 지원한다. WebKit의 Blob 저장 실패를 재현한 뒤 이진 바이트 저장으로 해결했다. 이미지의 로컬 미리보기만 CSP의 blob 출처에 추가했다.
- **사진의 한계:** 서버 업로드·기기 간 동기화·기존 월간 다이어리 북에 사진 포함은 구현하지 않았다. 첨부 전 UI에 브라우저 전용 저장과 내려받기 필요성을 표시한다. 글·감정·꾸미기는 기존 계정 동기화를 사용한다. 실계정의 다른 기기 동기화는 이번 검사 범위가 아니다.
- 검증: 신규 다이어리 21개(PC Chromium·Android Chromium·iPhone WebKit), 기존 기록/하루 회고/북/감정 UI 87개, 일정·탭·계획 29개, 관련 홈페이지 진입 2개, 손상 복구/이전 기록 보존/시트 7개를 확인했다. 초기 모바일 팝업 잔여 스타일·WebKit 저장·탭 복원 실패는 수정 후 해당 검사를 재실행해 통과했다. 관련 서버 라우팅/CSP 단위 검사 21개와 JS 문법·git diff 검사 통과. 전체 저장소 검사나 실결제/실제 AI 공급자 호출 검증을 뜻하지 않는다.
- 테스트 웹: https://on-my-way-staging.jungslawyer.workers.dev/app.html?tab=memory · Worker 버전 `bb86c87b-4e9f-4aa2-9229-53258d4d3c36`. 기존 staging KV·D1·원장·rate limiter를 유지했으며 health의 5개 바인딩 검사가 통과했다. 운영 웹은 배포하지 않았고, Toss 운영 결제를 켜거나 DB 마이그레이션을 실행하지 않았다.
- 배포 후 PC Chromium/iPhone WebKit의 첫 화면·체크/저장·사진 복원 6개 검사도 모두 통과했다(실패·재시도·건너뜀 0). 배포된 HTML/JS/CSS와 브라우저 저장소를 검사했으며 인증·API는 테스트 응답을 사용했다. 실계정 OAuth와 다른 기기 서버 동기화의 검증을 대신하지 않는다. 소스·검증 산출물은 해당 작업 트리와 `.codex-artifacts/diary-*`에 보관한다. 이번 다이어리 구현·테스트 웹 검증 단계를 완료했으며 운영 배포와 다음 기능은 시작하지 않는다.

## 웹 중심 전환 — 진행 중 (2026-12-05)

- 사용자 결정: 주 서비스는 웹으로 전환한다. Google Play 등록정보·앱 릴리스는 그대로 두며, 다이어리 중심 제품 개편은 웹 전환 이후의 별도 단계다.
- 작업 위치는 `.claude/worktrees/codex-web-primary`의 `codex/web-primary` 브랜치이며, 운영 main `9125110`에서 분리했다. 기존 `feat/meta-sdk-trial-7d` 및 사용자의 미커밋 변경은 보존했다.
- 홈페이지의 주 행동을 ‘웹에서 무료로 시작하기’로 바꾸고 Android 설치는 보조 링크로 유지했다. 일반 로그인은 웹 실행 화면으로 돌아가며, 작성 중인 계획이 있는 로그인은 기존 계획 이어가기 경로를 유지한다.
- Android 설치 배너·웹 사용자의 Play 강제 이동·iPhone/PC 구독 진입 차단을 제거했다. 결제가 활성화되면 잠금 화면·북 안내·드로어·마이페이지가 기존 웹 카드 결제 입구를 함께 사용하며, 네이티브 구매는 기존 Google Play 경로를 사용한다.
- Toss 설정 응답의 `configured`뿐 아니라 `enabled`와 공개 client key를 확인한 후에만 SDK를 연다. 준비되지 않은 결제를 활성화하거나 클라이언트에서 Pro 권한을 만들지 않았다. 웹 실행 페이지의 canonical·공유 URL도 운영 도메인으로 정정했다.
- **사용자 추가 결정:** Toss Payments 연결 요청에 따라 웹에서도 기존 월 3,900원 구독을 유지한다. 무료 웹 베타 선택 질문은 더 이상 대기하지 않는다. 실제 운영 결제와 웹 전환 완료는 계약·키 확인 및 배포 검증 후 판정한다.
- 검증: JavaScript 문법, 가격 정합성 단위 검사 6개, PC Chromium·Android Chromium·iPhone WebKit의 웹 전환/가격/기존 앱 구매 검사 72개, 계획 작성·탭 이동·일정 저장·기록 저장·AI 대화·북 생성 대표 검사 18개가 통과했다. API는 테스트 응답으로 검증했으며 실결제·실제 AI 공급자 호출 성공을 의미하지 않는다. 로컬 브라우저에서도 웹 우선 첫 화면과 계획 만들기 진입을 직접 확인했다. `git diff --check` 통과.
- 샌드박스의 브라우저 캐시 경로 차이와 종료 지연은 정상 로컬 권한에서 같은 검사 범위를 재실행해 종료 코드 0으로 해결했다. 결과 로그는 작업 공간의 `.codex-artifacts/web-primary/`에 보관한다.
- 운영 배포·실결제·실제 OAuth 로그인 완료 검증은 아직 수행하지 않았다. 테스트 서버 배포는 아래 Toss 연결 기록을 따른다.

## 웹 Toss Payments 연결 — 테스트 서버 배포 완료·운영 계약 대기 (2026-12-05)

- 범위: 웹 월 3,900원 구독의 기존 Toss 연동 보완. Google Play 등록정보·앱 릴리스·다이어리 개편·가격·패키지·기술 스택은 변경하지 않았다.
- 구현: 모든 웹 결제 진입점에서 요금·월 자동 갱신·해지·약관을 확인한다. 체험 종료 잠금이 결제 확인창까지 비활성화하던 문제를 수정했다. 승인용 URL 매개변수는 승인 요청 전에 제거한다.
- 서버: 카드 인증 및 정기 청구에 재사용 가능한 멱등 키를 사용하고, 정기 승인·복구 응답의 금액·주문·결제 유형을 검증한다. 같은 승인 재처리로 해지가 풀리거나 기간이 연장되지 않는다. 새 카드 인증은 이전 실패 카드의 빌링키를 재사용하지 않는다.
- 최초 결제: 사용자당 미확인 주문 하나만 허용하는 D1 인덱스와 원자적 처리권 획득을 추가했다. 다른 인증 키로 중복 주문을 만들지 않으며, 로그인된 사용자는 `/api/billing/status`로 자기 주문 결과를 조회·복구한다. Toss `IDEMPOTENT_REQUEST_PROCESSING`은 확정 실패로 처리하지 않는다.
- 사용량: 기존 PR #112의 관련 원장 보완을 재사용해 같은 달 체험→Pro 전환 때 월 크레딧을 지급한다. 기존 Pro에는 배포만으로 크레딧이 다시 지급되지 않도록 거래 이력을 확인한다. Google 구매 권한 관련 변경은 이번에 병합하지 않았다.
- 검증: 관련 단위 검사 136개 통과. PC Chromium·Android Chromium·iPhone WebKit 검사 75개 중 첫 실행 69개 통과, 확인창 잠금과 읽기용 상태 조회에 대한 테스트 기대값을 수정한 뒤 나머지 6개 재검사 통과. JavaScript 문법·git diff 검사 및 Wrangler 4.81.0 Worker dry-run 빌드 통과. 실제 카드·OAuth·AI 공급자 검증을 대신하지 않는다.
- Cloudflare 읽기 확인: 운영 `on-my-way`에는 `TOSS_CLIENT_KEY`·`TOSS_SECRET_KEY` 이름이 없다. `on-my-way-staging`에는 두 이름이 있다. 키 값은 읽거나 기록하지 않았으므로 유효성·MID·계약 상태는 미확인이다. 예전 preview 이름 `on-my-way-pr-3`는 존재하지 않는다.
- 운영 반영 전 필요: Toss 판매자 계정 로그인 → 자동결제 계약·심사와 해당 MID의 키 확인 → 격리 테스트 환경의 카드 인증·승인·중복 요청·결과 복구·해지 검증 → 운영 비밀변수 등록 및 배포 플래그/검증 절차 반영. 운영 결제 플래그는 현재 false다.
- `0004_one_open_initial_subscription.sql`은 로컬 SQLite 검증 후 staging DB에 적용했다. 적용 전 중복 미확인 주문 집계는 0건이었다. staging에 없던 기존 `0002`·`0003` 테이블도 함께 적용했다. 운영 DB는 변경하지 않았다. 미확인 주문을 삭제하거나 새 청구로 우회하지 않는다.
- Toss 로그인 후 확인: 현재 계정은 ‘개발 연동 체험 상점’만 보이고 라이브 키 선택은 비활성이다. 전체상점 홈에는 서비스 신청만 표시되며 신청 첫 단계는 사업자등록번호 입력이다. 운영 MID·자동결제 계약은 확인되지 않았다. 다른 계약 계정이 있는지 질문한 상태이며 계약 신청·서명·키 재발급은 하지 않았다.
- 기존 staging 저장소·바인딩을 배포 메타데이터로 확인하고 운영과 다른 KV·D1·rate limiter를 사용했다. Toss 시크릿 값을 읽거나 복사하지 않고 기존 staging Secret을 유지했다. `APP_ENV=staging`에서도 라이브 키는 서버가 거부하며 staging 결제 설정·검증 워크플로를 테스트 결제 활성 상태로 맞췄다. 확인창에는 테스트 결제·실제 청구 없음 안내를 표시한다.
- 배포: https://on-my-way-staging.jungslawyer.workers.dev · Worker 버전 `77c79038-a0b2-435c-81d5-f532f5589026`. `/api/health`에서 staging·payments=true·필수 바인딩 5개를 확인했다. 운영 도메인은 production·payments=false 유지다. 이는 키 형식/서버 연결 준비 상태이며 Toss 카드 승인 성공을 뜻하지 않는다.
- 이번 추가 검증: auth 및 staging 워크플로 단위 검사 97개, 테스트 결제 안내 브라우저 검사 PC·Android·iPhone 각 1개(총 3개), staging dry-run 빌드 및 실제 배포 후 바인딩 검사 통과. 이전 검사와 중복된 범위를 새 기능 검사 수로 합산하지 않는다.
- 배포된 웹에서 Google OAuth 계정 선택까지 정상 이동했다. 현재 브라우저의 Google 계정이 로그아웃되어 실제 로그인·Toss 카드 등록·승인·해지 검증은 사용자 로그인 후 계속한다. 운영 활성화는 신규 계약/기존 계약 확인 및 운영 심사 완료 이후 진행한다.
- 로그는 `.codex-artifacts/web-primary/`에 저장하고 배포 에셋에서 제외했다. 소스는 `codex/web-primary` 브랜치에 보관한다. PR·운영 배포·실결제는 미수행이며, 다음 재개 지점은 테스트 웹 Google 로그인과 운영 상점 신청 정보 확인이다.

## Google Play 등록정보 개선 실행 (2026-09-24)

- 사용자 전권 위임에 따라 공개 개인정보 처리방침의 결제 처리 안내를 Google Play 구매 검증 흐름으로 정정하고, 동기화 기기 식별값과 AI 응답 저장/외부 보존의 차이를 명시했다. 실제 수집·보존 동작이나 가격·체험 정책을 변경한 것은 아니다.
- 업로드용 문안 4개, 순서가 붙은 실제 UI 스크린샷 7장, 대체 텍스트, 데이터 보안 항목별 재검토표를 로컬 `brand/store/play-upload-20260924/`에 준비했다. PNG 7개 모두 1080×1920 RGB(알파 없음)를 확인했다. brand 산출물은 Git·웹 배포 제외다.
- 현행 공개 앱은 번들형이므로 홈페이지 배포가 설치된 앱까지 갱신한다는 가정을 배제했다. 마지막 성공 릴리스 빌드 `cb3ae517`의 앱 마크업과 새 이미지의 핵심 기능을 대조했다. 실제 공개 versionCode 대응은 Console 접근 후 확인해야 한다.
- Play Console을 다시 열었으나 현재 계정은 여전히 개발자 가입 화면이다. 기존 앱의 개발자 계정 로그인을 요청하고 계정 선택 화면을 남겼다. 신규 계정 생성·권한 확대·데이터 신고 임의 제출은 하지 않았다.
- 개인정보·대화 저장 계약 관련 기존 단위 검사 8개 통과. 공개 페이지의 데스크톱·모바일 화면 검사와 배포는 진행 중이며, 스토어 심사 제출·공개 반영은 아직 완료하지 않았다.

## Google Play 공개 등록정보 추가 점검 (2026-09-24)

- 한국어·대한민국 공개 페이지에서 설치 가능 표시, 전체 설명, 기존 스크린샷 4장(대화→하루 기록→오늘→계획), 새로운 기능, 데이터 보안과 지원 링크를 직접 확인했다. 로컬 새 이미지 8장은 아직 게시되지 않았다.
- 우선 수정: AI 자동 계획 생성이라는 출시 안내를 실제 수동 계획+AI 조정으로 정정, 체험 종료 시점·15크레딧·북 제외·자동 결제 구분 보완, 새 실제 UI 이미지 7장 후보로 교체. 캐릭터·체험 홍보만 있는 8번은 업로드 후보에서 제외했다.
- 데이터 보안의 “수집 없음”과 공개 방침·소스의 계정 및 목표 서버 저장이 맞지 않을 가능성이 높다. 수집/공유 정의와 공급자 처리 조건을 확인해 재신고할 필요가 있으며 기존 제출 초안을 그대로 재사용하지 않도록 주의 문구를 추가했다.
- [점검 결과와 Console 입력용 문안](play-store-review-2026-09-24.md)을 작성했다. 올바른 개발자 Console 접근은 미확인이라 게시·신고 변경은 하지 않았다. 공개 다운로드 구간만으로 신규 유입·전환 원인을 단정하지 않는다.
- 문서 및 로컬 업로드 지침 변경만 수행했다. 제품 코드 변경과 추가 테스트 없음.

## 출시 후 유입 경로 개선 — 실행 (2026-09-24)

- 사용자 승인에 따라 Instagram·Facebook 소개를 실제 앱 기능에 맞춰 저장했다. Facebook에는 출처 태그가 있는 Play 직접 설치 링크와 HTTPS 홈페이지 링크를 추가하고 저장 결과를 확인했다.
- Facebook 상단 “더 알아보기” 행동 버튼을 Play로 연결하고 저장값을 재확인했다. 소유자 SNS 인사이트 기준선은 로컬 `brand/marketing/account.md`에만 기록했다.
- 로그인 후 Instagram 최근 두 게시물의 전체 캡션에 이미 앱·다운로드 안내가 있음을 확인했다. 핵심 문제는 앱 안내 자체의 부재가 아니라 프로필·직접 링크 연결 및 오래된 운영 지침이다. 전체 게시물 18개, 팔로워 8명 확인.
- 홈페이지 한국어 가치 제안·첫 화면 Play 설치 링크, 네이티브 앱 내 설치 링크 숨김, 운영 도메인 canonical/OG/Twitter, 체험 기능 안내 일관성 수정.
- 로컬 brand 지침과 마케팅 플러그인 소스를 Phase 4로 갱신하고 1.0.1 설치 패키지를 재생성했다. brand는 기존 규칙대로 Git·배포 대상에서 제외된다. Cowork 설치 사본 교체는 미확인이다.
- 단위 테스트 503개 통과. 데스크톱·모바일 Chromium의 설치 인계·가격·온보딩 E2E 70개 통과, 기존 조건부 4개 건너뜀. Windows 샌드박스의 테스트 정리 지연으로 동일 범위를 정상 권한에서 재실행해 종료 코드 0을 확인했다. 홈페이지 표시를 브라우저에서도 확인했다.
- [PR #108](https://github.com/donghun403-dotcom/on-my-way/pull/108) 검증 완료: 전체 기기 E2E 838개 통과·기존 조건부 12개 건너뜀(2개 샤드), Cloudflare 미리보기 통합 검사 70개 통과. 2026-09-24 `71bf8c3`으로 main에 병합했다. [운영 배포 run 35943917007](https://github.com/donghun403-dotcom/on-my-way/actions/runs/35943917007)은 배포 후 검증까지 성공했다.
- 운영 홈페이지 HTTP 200, 한국어 가치 설명·Play 설치 링크·운영 canonical·북 제외 체험 안내 반영을 확인했다. 브라우저에서 설치 버튼을 직접 눌러 `com.olivenrich.onmyway`의 실제 Play 페이지로 이동함을 확인했다. 기존 Workers 공유 URL과 “Pro와 동일” 문구는 운영 HTML에서 제거됐다.
- 이 단계의 적용 가능한 진입 경로 개선은 완료했다. 운영 성과 증가 여부는 후속 기간 실측이 필요하다. 아래 기기·계정 접근 대기 항목을 완료로 표시하지 않는다.
- 외부 조치 대기: Instagram 외부 링크는 모바일 앱 전용 편집이라 사용자에게 추가 경로를 전달했다. Play Console은 연결 계정 모두 가입 화면을 표시해 기존 개발자 계정 로그인이 필요하다. 출시 설명 대체 문안을 준비했다.
- 실행 상세·남은 입력: [유입 검토 및 실행 기록](acquisition-review-2026-09-24.md).

## Google Play 출시 후 유입 검토 완료 (2026-09-24, 아래는 실행 전 기록)

- **SNS 추가 검토:** 사용자 제공 Instagram·Facebook 공개 프로필 확인. 팔로워는 각각 8·2명이며, 공개 최신 게시일은 9/8·9/9다. Instagram 공개 화면에는 앱 설명·외부 링크가 보이지 않고, Facebook은 캐릭터 소개와 홈페이지 링크가 있다. 사용자는 유료 광고 미집행을 확인했다. 상세 릴스·전체 캡션·현재 인사이트는 로그인 요구와 브라우저 오류로 미확인이다.
- **종합 진단 보완:** 기존 `brand/marketing/strategy.md`는 Phase 1에서 앱 노출·다운로드 안내를 배제하고 링크 클릭·가입을 측정하지 않도록 되어 있다. 현재 앱 유입 목표와 이 전략의 불일치가 핵심 개선 대상이다. 원본 전략·캐릭터·SNS 설정을 바꾸지 않고, 앱 공개·프로필 연결·실제 사용 시연·채널별 측정의 검토안을 보고서에 추가했다. 공개 관찰은 `brand/marketing/account.md`에도 날짜를 구분해 기록했다.
- 사용자 보고: Google Play 등록 완료, 신규 유입 없음. 이번 단계는 원인 검토와 개선 우선순위 정리만 수행했다.
- 공개 Play 페이지와 운영 홈페이지 HTTP 200 확인. 스토어는 `On My Way - 목표 실행 코치`, `10+ 다운로드`를 표시한다. 이 누적 구간으로 테스트 설치·실제 신규 유입·활성을 구분할 수 없으며 Play Console 실측치는 미확인이다.
- 확인된 문제: 스토어 본문의 수동 계획 안내와 새로운 기능의 AI 자동 변환 약속 불일치, 홈페이지 체험 기능 안내의 모순, 운영 canonical의 예전 Workers 도메인 참조, 채널·고유 사용자·재방문을 판별하기 부족한 현재 이벤트 집계. 관리자 KPI·리텐션은 샘플이며 실제 수치가 아니다.
- 기존 웹→Play 인계는 공개 JavaScript에서도 확인했다. 이미 구현된 기능을 다시 제안하거나 수정하지 않았다. 로컬 최신 스토어 이미지의 실제 게시 여부는 미확인이다.
- 권장 다음 단계는 한 타깃·한 채널의 첫 유입 실험이다. 먼저 Play Console 방문·클릭·설치를 분리해 병목을 확인한다. 포지셔닝, 첫 사용 부담, 짧은 체험의 영향은 실측 전 가설로 유지한다.
- 상세 근거·문안·검증 순서: [유입 검토 보고서](acquisition-review-2026-09-24.md).
- 제품 코드·정책·스토어·배포 변경 없음. 브라우저 연결 실패로 실제 앱 상호작용은 미검증이며 공개 HTTP 응답과 소스·로컬 이미지 검토로 범위를 제한했다. 문서 변경만 수행해 제품 테스트는 실행하지 않았다.

## 런처 아이콘 반영 — 업로드 파일이 vc2로 바뀌었다 (2026-08-04)

PR #83 + run 30835022056. 지금까지의 AAB는 런처 아이콘이 **Capacitor 기본 로봇**이었다
— 네이티브 프로젝트를 커밋하지 않아 `cap add`가 매번 되살렸다. patch-download와 같은
방식의 `patch-launcher-icons.mjs`가 cap add 직후 커밋된 산출물(`mobile/launcher-res/`,
밀도 5종 × PNG 4종 + 어댑티브 XML 2종)로 갈아끼운다. 원본(`brand/`)이 git 밖이라
생성은 로컬(`make-launcher-icons.mjs`), 무결성은 테스트 5건이 잠근다.

어댑티브 구성: 전경 마스코트(안전 영역 61%) + 파스텔 그라데이션 배경 PNG(기본 흰
단색 `@color`를 `@mipmap` 참조로 교체), 레거시 512 타일, 라운드 원형 크롭.

**`on-my-way-0.1.0-vc2.aab`(12.4MB)가 새 업로드 파일이다** — AAB를 직접 열어
`mipmap-*-v4/`의 배경 PNG 5종과 어댑티브 XML의 `@mipmap` 참조, 레거시 아이콘 픽셀까지
확인했다. Play 첫 업로드는 vc1이 아니라 이걸 쓴다(스토어 목록 512 아이콘과 기기
런처가 일치). vc1은 기록으로만 남는다.

같은 날 스토어 그래픽(PR #81)·Play Billing 서버 기반(PR #82)도 머지됐다 — 아래 항목.

## Play Billing 서버 기반 — 스토어 상태의 사본이 생겼다 (2026-08-04)

초안(docs/entitlement-schema-draft.md)의 §2 스키마를 `migrations/0002`로, 수신·검증
경로를 `entitlement-service.mjs`로 구현했다. 토스와 진실의 소유자가 반대라는 §0의
표가 코드 구조를 그대로 결정했다 — 멱등성의 대상이 "우리가 보내는 요청"에서
"스토어가 보내는 통보"(Pub/Sub messageId UNIQUE)로 바뀌었다.

| 조각 | 내용 |
| --- | --- |
| `0002_store_entitlements.sql` | entitlements / store_notifications / entitlement_events / entitlement_refunds. 초안 §2 그대로 |
| RTDN 수신 (`/api/billing/google/rtdn`) | 봉투 파싱 → 멱등 기록 → 상태 전이(§3 매핑) → 이력·환불 기록. verify보다 먼저 온 알림은 행을 만들지 않고 미처리로 남긴다(재처리 인덱스) |
| 검증 (`/api/billing/google/verify`) | 서비스 계정 JWT(RS256, webcrypto) → subscriptionsv2 조회 → 계정 바인딩(같은 토큰을 다른 계정이 내면 409) → acknowledge(3일 자동 환불 방지) |
| 게이트 | `GOOGLE_PLAY_PACKAGE_NAME`·`GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`·`GOOGLE_RTDN_PUSH_TOKEN` 없으면 두 라우트 다 503 — **콘솔 승인 전의 운영 배포에서는 아무 동작도 하지 않는다** |
| 테스트 | 17건 — 매핑 표, 중복 전달, deferred, 전이 이력(source), revoke→환불 기록, JWT 서명 검증, 계정 바인딩 409, 라우트 게이트 |

**의도적으로 하지 않은 것**: user.plan·크레딧 지급 연결(초안 §6 경계 — #40과 같은
형태의 결함이 나는 자리), 지급 키·환불 정책 결정(§5 — 얼마를 잃을 것인가의 선택이라
실결제 라운드에서 명시적으로), RTDN 재처리 배치(행이 생긴 뒤 미처리 알림을 이어받는
경로 — 클라이언트 구매 흐름과 함께).

## 스토어 그래픽 자산 — 등록 화면에 넣을 것이 다 있다 (2026-08-04)

PR #81. `scripts/store-assets.mjs`가 브랜드 원본에서 생성: 아이콘 512(심볼 타일을
자신의 그라데이션으로 풀블리드 연장 — Play가 다시 마스킹하므로 원본 그대로는 이중
라운딩), 피처 1024×500(og 이미지 중앙 크롭, 로고 결합 규칙 미정이라 텍스트 없음),
스크린샷 1080×1920 4장(로컬 서버 + e2e 방식 시드의 실제 UI — 오늘 33% 진행, 달력
완료 이력, 올리 대화, 하루 페이지). 산출물은 `brand/store/`(git 밖)와
`~/Downloads/on-my-way-store-assets/`.

시드에서 배운 것 둘: 체크의 영속 소스는 completionLedger라 체크만 시드하면 저장
코덱이 조작으로 잡아 던지고, getPlanBundle은 상태의 scheduleKey 해시가 계획과 일치할
때만 체크를 이어받는다.

## 릴리스 AAB 체계 — 스토어에 올릴 파일이 손에 있다 (2026-08-04)

PR #79. 셸 측정 루프가 닫힌 구성 C를 그대로 제품 이름으로 굽는 체계다.

| 조각 | 내용 |
| --- | --- |
| `prepare.mjs`의 `release` 구성 | 구성 C와 자구까지 동일, appId `com.olivenrich.onmyway` · appName `On My Way`. **appId는 Play 첫 업로드 순간 영구히 굳는다** |
| `patch-release-signing.mjs` | 생성된 `build.gradle`에 버전·서명 주입. 비밀번호는 파일에 박지 않고 gradle 평가 시점 `System.getenv`로만 — 테스트가 잠근다(6건) |
| `android-release-aab.yml` | 서명된 AAB 빌드. versionCode = `run_number`(Play 단조 증가 요구), 산출물에서 서명 흔적(META-INF)까지 판정 |
| 업로드 키스토어 | openssl PKCS12(개발 머신에 JDK 없음), RSA 4096 · 30년 · 별칭 `upload`. GitHub 시크릿 2개로 등록, 백업은 저장소 밖. Play App Signing 전제라 업로드 전용 — 분실 시 재설정 가능 |

**첫 산출물이 나왔고 검증까지 통과했다** — run 30827401455, `on-my-way-0.1.0-vc1.aab`
(12.3 MB). 로컬에서 서명 인증서를 직접 깠다: `CN=On My Way upload key, O=olivenrich`,
유효 2056년까지. 번들 안 `capacitor.config.json`이 구성 C와 일치하고 웹 에셋 139개가
들어 있다.

`workflow_dispatch`는 워크플로 파일이 기본 브랜치에 있어야 한다는 것을 이번에 배웠다 —
브랜치에서 디스패치하려던 첫 시도가 404였고, 그래서 첫 실행이 머지 뒤가 됐다.

**다음**: 구글 개발자 계정 승인이 나면 Play Console에서 앱 생성 → 내부 테스트 트랙에
이 AAB 업로드 → Play App Signing 등록. 데이터 안전 양식 답안은
`docs/play-store-submission.md`에 준비돼 있다(열린 항목 10개 포함). 결제(Play Billing)는
여전히 코드 0줄 — 출시 관점의 다음 병목이다.

## Capacitor 셸 4회차 — 구성 C가 닫혔다. 셸 측정 루프는 여기서 끝난다 (2026-08-03)

기기 SM-G977N, 앱은 3회차와 같은 빌드. 재빌드 없이 서버만 두 번 배포됐다 —
PR #76(절대 URL + 복귀 허용목록), PR #77(바운스 페이지).

**1차 시도에서 새 사실이 하나 나왔다.** 서버가 셸 복귀 URL(`https://localhost/…`)로
302를 보내면 Capacitor 로컬 서버가 `ERR_CONNECTION_REFUSED`로 거부한다. 직접 이동과
JS `location.replace`는 통과한다 — 대조 셋으로 갈랐다. 그래서 "쿠키는 딥링크가 필요
없다"(C-7)는 유지되지만 **내비게이션은 302로 못 돌아온다.** 서버가 셸 복귀일 때만
바운스 페이지(자기 origin의 한 줄 HTML이 JS로 번들에 넘김)를 내리게 했다(PR #77).
`safeRedirectPath`가 검증한 URL만 쓰므로 열린 리다이렉트 방어는 그대로다.

**2차 시도에서 완주됐다.** 문서가 `https://localhost/app.html?auth=success`로 로드됐고
(performance navigation 항목이 증거 — 앱이 쿼리를 지워 `location.href`에는 없다),
세션은 `kakao/expired`, 전 과정 최상위 액티비티가 앱이었다.

**구성 C 닫힘** — `server.url` 없는 번들 앱에서 API(C-4)·로그인(C-6)·쿠키(C-7)·
재시작 유지(C-8)·복귀(4회차)·다운로드(C-D)가 전부 선다. 구성 A의 심사 위험을 감수할
이유가 없어졌다. 남은 것은 전부 별건이다: 다운로드 파일 이름(blob UUID), 셸 퍼널
CORS(`sendBeacon`은 CapacitorHttp가 못 가로챈다), 인쇄 10번(ADMIN_PASSWORD 필요).
**다음 단계는 셸이 아니라 릴리스 체계다** — 프로덕션 appId·서명 키스토어·AAB.

## Capacitor 셸 3회차 — 스파이크가 가설 A를 기각한 근거 셋이 전부 해소됐다 (2026-08-03)

기기 **SM-G977N (Android 12)**, 빌드 **run 30802536167**. 구성 C —
`server.url` 없이 번들 에셋 + 기본 origin(`https://localhost`) + 절대 URL API +
`CapacitorHttp` + **`CapacitorCookies` 켬**.

### ① 위장을 버리니 로컬 서버 가로채기가 사라졌다

`/api/health`가 프로덕션 워커에서 **200 + `application/json`**으로 돌아온다. B를 깨뜨렸던
가로채기(B-4)가 C에는 없다. B의 `hostname` 위장이 문제를 풀지 않고 **만들고 있었다**는
판단이 확인됐다. 서버 변경 0곳이다.

### ② 쿠키가 실린다 — 이 회차의 전부

로그인을 완주하면 WebView가 실서버 origin에 남는다. 거기서 **번들 페이지로 되돌린 뒤**
(`https://localhost/app.html`) `/api/auth/me`를 물었다.

| | 값 |
| --- | --- |
| 페이지 origin | `https://localhost` |
| API origin | `https://onmyway.olivenrich.com` |
| `/api/auth/me` | **200, `user: kakao/expired`** |

되돌려서 묻는 것이 핵심이다 — 실서버 페이지에서 물으면 동일 출처라 아무것도 증명하지
못한다. **대조를 하나 더 걸었다**: 방금 이동의 잔상일 수 있으므로 `am force-stop`으로
죽이고 다시 띄웠고, 번들 페이지에서 시작한 앱이 같은 답을 돌려줬다.
**네이티브 잼이 세션을 영속화하고 cross-site로 실어 준다.**

### ③ 그래서 스파이크의 결론이 뒤집힌다

`docs/capacitor-spike.md` §1은 가설 A(시스템 브라우저 + 딥링크 복귀)를 기각하며
"쿠키를 손에 넣어도 쓸 곳이 없다"고 적었다. 근거 셋이 **전부 해소됐다.**

| 블로커 | 근거 |
| --- | --- |
| ① 상대 경로가 서버까지 가지 않는다 | **해소** — `apiUrl()`, C-4가 200 + JSON |
| ② 절대 URL로 고쳐도 403이다 | **해소** — `CapacitorHttp`가 `Origin`을 붙이지 않는다(1회차 B-5) |
| ③ 쿠키를 주입해도 붙지 않는다 | **해소** — 이번 C-7 |

**번들 앱이 `server.url` 없이, 웹의 CSRF 방어를 낮추지 않고 성립한다.** 스파이크가
우려한 "보안 자세를 두 군데 바꾸는" 거래는 치르지 않아도 된다. `server.url`의 심사
위험을 감수할 이유도 없어진다.

### 남은 구조적 문제 — 로그인 뒤 앱이 실서버에 주저앉는다

`allowNavigation`에 서버 호스트를 넣었으므로 콜백이 WebView 안에서 끝나는데 **끝난
자리가 실서버 페이지다.** 그 순간부터 사실상 구성 A이고 번들의 의미가 없어진다.

**이번 `allowNavigation`은 측정용이지 출시 형태가 아니다.** C-7을 재려면 세션을 잼에
앉혀야 했다. 출시 형태는 딥링크 복귀이고, **C-7이 통과했으므로 그 경로가 동작한다는
근거가 생겼다** — 실패했다면 만들 필요조차 없었다.

다운로드도 통과했다(199 bytes). 이름은 A′·B·C 전부 blob UUID로 떨어진다.

## Capacitor 셸 2회차 — 1회차의 최대 차단이 뚫렸고, 새 차단 하나를 우리가 만들고 있었다 (2026-08-03)

기기 **SM-G977N (Android 12)**, 빌드 **run 30780890784**, 구성 A′·B 동시 설치.
이번에는 케이블이 데이터를 물어 **USB로 붙었다**(1회차는 무선 디버깅이었다).

### ① `allowNavigation` 한 줄로 provider 3종이 전부 앱 안에 남았다

1회차에서 카카오·네이버·구글 셋 모두 삼성 인터넷으로 이탈했던 것이 뒤집혔다. 최상위
액티비티가 셋 다 `…verifya/.MainActivity`였다(화면이 아니라 `dumpsys`로 판정).

| provider | 1회차 | 2회차 (A′) |
| --- | --- | --- |
| 카카오 | 삼성 인터넷 이탈 | **앱 안** — `accounts.kakao.com/login` |
| 네이버 | 삼성 인터넷 이탈 | **앱 안** — `nid.naver.com/oauth2.0/authorize` |
| 구글 | 삼성 인터넷 이탈 | **앱 안** — `accounts.google.com/v3/signin/identifier` |

**예상이 틀렸다.** 구글이 `disallowed_useragent`로 막을 것으로 적어 뒀는데 로그인 폼이
그대로 떴다. UA에 `; wv)`가 **들어 있는 채로** 통과했으므로 우리를 못 알아봐서가 아니다.
다만 잰 것은 식별 단계 화면이 렌더된다는 것뿐이고 **완주는 미검증**이다 — 자격증명 입력이
필요해 이번 세션에서 진행하지 않았다. 이 경로의 안정성은 우리가 통제하지 못한다.

**와일드카드 판단이 값을 했다.** 카카오가 `kauth` → `accounts`로 리다이렉트했다.
`kauth.kakao.com`만 적었다면 거기서 앱을 벗어났고, 관측은 "WebView에서 OAuth가 안 된다"는
틀린 결론으로 기록됐을 것이다.

### ② 다운로드 — 네이티브 패치는 동작한다. 막고 있던 것은 우리 CSP였다

| | A′ | B |
| --- | --- | --- |
| 파일 생성 | **실패** | **통과** — `/sdcard/Download/…md` 83 bytes |
| 이름 보존 | 측정 불가 | **실패** — blob UUID |
| 내용 | 측정 불가 | **통과** |

B가 끝까지 돈 것이 증거다. **1회차의 실패 원인(`DownloadListener` 부재)은 닫혔다.**

A′만 실패한 이유는 `worker.mjs`의 `connect-src`에 `blob:`이 없어서다. `'self'`는 blob
스킴을 덮지 않으므로, 패치가 주입한 읽기 조각의 `fetch(blob:…)`가 CSP로 거부됐다. B는
로컬 서버가 페이지를 줘서 그 헤더가 붙지 않고, 그래서 통과한다 — **변수 하나만 다른
대조에서 결과가 뒤집혔으므로 원인 판정은 닫힌다.**

**웹에는 증상이 없다.** 브라우저의 `<a download>`는 blob을 `fetch`하지 않고 직접
내려받는다. 네이티브 경로에서만 blob을 읽어야 해서 드러난 결함이다.

**고쳤다**: `connect-src`에 `blob:` 한 토큰을 넣고 `auth-service.test.mjs`가 그것을 지키게
했다. blob URL은 그 페이지가 스스로 만든 것만 열 수 있어 외부로 나가는 통로가 아니다.
테스트가 실제로 잡는지 일부러 빼서 확인했다(`not ok 56`).

**그리고 배포 후 다시 재서 확인했다 (PR #74 머지 → 프로덕션 배포 → 같은 기기).**
기기부터 재면 실패했을 때 원인이 CSP인지 배포 지연인지 갈리지 않으므로 **프로덕션 응답
헤더를 먼저 확인**했고(`connect-src 'self' blob: https://*.tosspayments.com`), 그다음
앱을 재시작해 `exportRecordsFile()`을 불렀다.

| | 배포 전 | 배포 후 |
| --- | --- | --- |
| A′ 파일 생성 | 실패 | **통과** — `/sdcard/Download/d08a2d6e-….md` 152 bytes |
| logcat | `blob 읽기 실패: TypeError: Failed to fetch` | `저장 완료: d08a2d6e-….md (152 bytes)` |
| 내용 | — | **회원 기록이 실제로 들어 있다** (목표 1줄 + `## 2026-08-01` 항목) |

**진단이 끝에서 끝까지 확인됐다.** 이번엔 로그인된 `kakao` 계정으로 쟀기 때문에 파일이
152 bytes이고 실제 데이터가 들어 있다 — B의 83 bytes는 익명 상태의 빈 기록이었다.
**빈 파일이 아니라 실제 기록이 나온다는 것이 여기서 처음 확인됐다.**

남은 결함 하나: **이름이 blob UUID로 떨어진다.** `blob:`에는 `Content-Disposition`이 없어
`URLUtil.guessFileName`이 URL 조각을 쓴다. A′·B 양쪽 모두 그렇다. 파일은 생기고 내용도
열리므로 열람·이동권은 서고, 이름은 다음 단이다.

### 페이월에 대해 — 근거 하나가 사라졌을 뿐이다

1회차가 세운 **"`.md`가 나오지 않으므로 `HARD_PAYWALL_ENABLED`를 켤 수 없다"는 차단은
해소됐다.** 잠긴 유저가 자기 기록을 가져갈 경로가 앱에 실재한다는 것을 확인했다.

**그렇다고 켜도 된다는 뜻은 아니다.** 선행 조건은 원래 세 개였고 나머지 둘이 그대로다 —
`PAYMENTS_ENABLED=true`와 실결제 검증. 그쪽이 훨씬 무겁고, 결제자가 0인 상태에서 켜면
유저 100%가 잠긴다는 2026-07-30의 운영 숫자도 그대로다.

### ③ 측정 방법 정정 — `find /sdcard`는 파일이 있어도 못 찾는다

체크리스트가 지정했던 `adb shell find /sdcard -iname '*.md'`가 파일이 실재하는데도 빈
결과를 냈다. 같은 시점 `ls /sdcard/Download/*.md`는 보여 준다. 1회차 9번의 실패 판정은
근거가 셋이었고 나머지 둘이 독립적으로 같은 결론을 가리켰으므로 **유지된다.** 다만
`find` 하나만 봤다면 거짓 음성이었다. 판정 방법을 `ls`와 MediaStore 조회로 바꿨다.

### ④ 로그인이 완주되고 세션이 선다 — 제품 코드 수정 0곳으로

사용자가 폰에서 카카오 로그인을 완주한 뒤 이어서 쟀다.

| # | 결과 |
| --- | --- |
| 7 | **통과** — `/api/auth/me` 200 `{"user":{…}}`, `usr_jnqNBEje…` / `kakao` / plan `expired`, `authState: "member"`. `document.cookie`는 빈 문자열(`HttpOnly`라 정상) |
| 8 | **통과** — `am force-stop` 후에도 세션 유지, `localStorage` 11키 그대로 |

1회차에서 구성 A가 "가장 나쁜 형태의 성공"(뜨지만 로그인 불가)이었던 것이 닫혔다.
**8번은 1회차와 성격이 다르다** — 그때는 "없던 것이 여전히 없다"를 본 것이고, 이번에는
세션이 실재하는 상태에서 죽였다 살렸으므로 유지 여부가 실제로 갈렸다.

측정 경로를 정직하게 적으면: 자격증명은 사용자가 직접 입력했고, 이 세션은 그 뒤
`/api/auth/kakao/start`를 다시 밟아 **자격증명 없이 왕복이 완주되는 것**을 관측했다.
OAuth 왕복 전체가 WebView 안에서 끝나고 세션 쿠키가 같은 잼에 앉는다는 것이 확인된 것이다.

### 남은 것

**10(인쇄 제품 경로)만 미검증이다.** 계정이 `expired`이고 Pro 승격은
`/api/admin/users/update` → `role === "admin"` 세션 → `ADMIN_PASSWORD`를 요구한다.
비밀번호 입력이 필요한 단계라 진행하지 않았다. 우선순위는 낮다 — 1회차에서
`window.print()`가 신호 없이 죽는 것이 이미 확정됐고, 10번이 추가로 답하는 것은
`document.title`이 갇히지 않는지 하나다.

**다음 회차 후보**: ⓐ CSP 배포 후 A′에서 D를 다시 재기 ⓑ 다운로드 파일 이름 보존
ⓒ 네이버·구글 완주 ⓓ `server.url` 없이 서는 구성(심사 위험 때문에 A는 상한선 측정용이다).

## Capacitor 셸 2회차 준비 — `allowNavigation` 한 줄에 로그인이 걸려 있다 (2026-08-03)

구성 A의 `server.allowNavigation`에 `*.kakao.com` · `*.naver.com` ·
`accounts.google.com`을 넣었다(`mobile/scripts/prepare.mjs`). **이번 회차가 움직인
변수는 이것 하나다** — 서버도 `script.js`도 구성 B도 1회차 그대로다. 3번(절대 URL)은
넣지 않았다. 한 회차에 변수를 둘 움직이면 결과가 어느 쪽 것인지 갈리지 않는다.

**이 한 줄에 로그인 전체가 걸려 있는 이유**: 구성 A는 페이지 origin이 곧 서버 origin이라
스파이크 §1의 블로커 셋(상대 경로 · 403 · `SameSite=Lax`)이 애초에 해당되지 않는다.
1회차에서 A-2 · A-3이 이미 통과했다. A가 실패한 이유는 단 하나, OAuth가 앱 밖으로
나가서 돌아오지 않는 것이었다. 콜백이 WebView 안에서 끝나면 쿠키는 같은 잼에 앉는다 —
**서면 제품 코드 수정 0곳으로 로그인이 선다.**

**예상은 먼저 적어 둔다**: 구글은 실패한다고 본다(WebView 내 OAuth를 정책으로 막는다 —
`disallowed_useragent`). 카카오·네이버는 선다고 본다. 구글도 목록에 넣은 이유는 거절
화면이 WebView **안에서** 뜨는 것과 브라우저로 나가는 것이 서로 다른 관측이기 때문이다.

절차와 빈 기록지는 `docs/capacitor-shell-checklist.md`의 「2회차 (A′)」에 있다. 재는
순서는 ① 다운로드(로그인과 무관하게 잴 수 있고 페이월의 선행 조건) → ② A′-6 provider
3종 → ③ 6이 서야 열리는 7 · 8 · 10이다. 10의 제품 경로에 필요한 Pro 계정은 결제가 꺼져
있으므로 관리자 승격으로 만든다(`/api/admin/users/update`, `auth-service.mjs:1312-1322`).

**아직 관측이 아니다.** APK를 기기에 넣기 전까지 위는 전부 예상이다.

## Capacitor 셸 실기기 1회차 — 페이월을 켤 수 없다는 것이 확정됐다 (2026-08-02)

`docs/capacitor-shell-checklist.md`의 기록지를 채웠다. 소스만 읽고 쓴 스파이크의 §5에
"실기기 없이는 확인 불가능"으로 남아 있던 항목들을 실제로 쟀다.

기기 **SM-G977N (Android 12)**, 빌드 **run 30548479600**, 구성 A·B를 한 대에 동시 설치.
케이블이 데이터를 물지 않아(`adb devices`에 아무것도 안 잡힘) **무선 디버깅**으로 붙었고,
DevTools 화면 대신 `adb forward` + CDP `Runtime.evaluate`로 같은 콘솔을 쳤다.

### ① `.md` 내보내기가 A·B 모두 실패한다 — 이게 이번 회차에서 가장 무겁다

`exportRecordsFile()`은 **예외 없이 끝나고 토스트도 뜨는데 파일이 생기지 않는다.**
앱이 성공했다고 말하는 그 형태다.

| 근거 | 결과 |
| --- | --- |
| `find /sdcard -iname '*.md'` | 없음 |
| `dumpsys DownloadManager` | 기록 자체가 없음 — 다운로드가 시작조차 안 됐다 |
| `logcat` | download·blob 관련 줄 0 |

체크리스트가 `[미검증]`으로 남겨 둔 가설이 확인됐다 — Android WebView는 `blob:` +
`<a download>`를 네이티브 `DownloadListener` 없이 처리하지 않고, Capacitor 기본
`BridgeActivity`는 그것을 붙여 주지 않는다.

**따라서 네이티브 다운로드 처리를 붙이기 전에는 `HARD_PAYWALL_ENABLED`를 켤 수 없다.**
켜면 잠긴 유저가 자기 기록을 가져갈 방법이 앱에 없어지고(열람·이동권), 그 위에 앱이
"내보냈어요"라고 거짓말까지 한다. 플래그를 끈 채 두는 근거가 하나 더 늘었다.

### ② 구성 B의 "수정 0곳" 전제는 깨졌고, 대신 절대 URL 길이 열렸다

`/api/*`는 **상대 경로든 절대 URL이든** 번들 `index.html`로 돌아온다(200 + `text/html`).
위장한 origin 전체를 Capacitor 로컬 서버가 소유하며, `CapacitorHttp`가 켜져 있어도
같은 origin은 구해 주지 않는다. 로그인 시작(`/api/auth/kakao/start`)도 앱 안에 흡수되어
provider 화면에 **도달조차 못 한다** — 게다가 URL만 그 경로로 남아 상대 경로 에셋이
`/api/auth/kakao/assets/…`로 샌다.

대신 **다른 호스트로 나가는 요청은 네이티브로 빠지고 `Origin`을 붙이지 않는다.**
`…workers.dev/api/health`가 기기에서 200 + JSON이었고, 판별자(Origin 없음 200 / 있음 403)는
2026-08-02 데스크톱 curl에서 그대로 유효했다. 즉 위장 origin을 버리고 `script.js`가 API를
절대 URL로 부르게 하면 네이티브 경로로 나가면서 서버의 동일 출처 검사도 통과한다.
**서버 변경은 불필요하다** — 스파이크 §1의 CSRF 방어 완화 거래는 다시 꺼내지 않아도 된다.

### ③ 인증은 세 provider 모두 시스템 브라우저로 이탈한다

카카오·네이버·구글 전부 `location.assign`이 **삼성 인터넷**을 띄운다(`SBrowser…Activity`,
넘어간 URL은 각각 kauth·`nid.naver.com`·`accounts.google.com`). 카카오는 완주까지 해 봤고
**로그인 성공 후에도 브라우저에 머문다** — 앱 WebView는 `authState: anonymous`,
`/api/auth/me`는 200 `{"user":null}`, `document.cookie`는 빈 문자열이다.

구글이 브라우저로 나가는 것 자체는 정상이다(구글이 WebView 내 OAuth를 막는다). 문제는
**돌아올 길이 없다는 것**이다 — 이 셸에는 딥링크 인텐트 필터가 없다. 다음 변형은
`allowNavigation`에 provider 호스트를 넣어 WebView 안에 붙잡아 두는 것이다.

### ④ 인쇄는 조용히 죽는다 — 잡을 신호가 없다

A·B 모두 `window.print()`가 **1ms 안에 반환하고 예외를 던지지 않는다.** 인쇄 창도 안 뜨고,
`beforeprint`도 오지 않고, `matchMedia("print").matches`는 계속 `false`이며, printspooler
액티비티도 print logcat도 없다. **`docs/native-print-bridge.md` §5의 후보 E는 닫힌다** —
인쇄 종료를 "신호 기반"으로 잡자는 안이었는데 잡을 신호가 없다.

### 남은 미검증은 전부 인증에 매달려 있다

8번의 세션 유지 칸은 "유지되는가"가 아니라 "없던 것이 여전히 없다"를 본 것이고
(`localStorage`는 A 4키·B 2키 그대로 살아남았다), 10번의 제품 경로는 Pro 계정이 없어서가
아니라 **로그인이 완주되지 않아** `canCreateDiaryBook()`이 열리지 않아 막혔다.
그래서 다음 회차 순서는 ① 네이티브 다운로드 → ② `allowNavigation` 변형 → ③ 절대 URL이다.

**리드타임 추정은 아직 하지 않는다.** 인증 경로가 서지 않은 상태의 숫자는 근거가 없다.

### 후속 — 네이티브 다운로드 처리를 붙였다 (같은 날)

`mobile/scripts/patch-download.mjs`. `cap add android`가 만든 `MainActivity`를 갈아끼워
WebView에 `DownloadListener`를 심는다. `blob:`은 DownloadManager가 모르는 스킴이라
페이지 안에서 읽어 data URL로 되돌린 뒤 `MediaStore.Downloads`에 쓴다.

**제품 코드는 한 줄도 바꾸지 않았다.** 결함이 "WebView가 blob 다운로드를 흘린다"이므로
고칠 자리가 네이티브다. `script.js`를 고치는 쪽은 구성 A가 실서버를 열기 때문에
프로덕션 배포를 먼저 해야 잴 수 있고, 브라우저에서는 이미 되는 경로에 네이티브 분기를
남긴다.

세 가지를 계약으로 고정했다(`mobile-download-patch.test.mjs`, 7건).

| 고정한 것 | 왜 |
| --- | --- |
| 빈 템플릿이 아니면 **덮어쓰지 않고 실패**한다 | Capacitor가 템플릿에 코드를 넣기 시작했는데 조용히 지우면 원인 모를 버그가 된다 |
| 저장 전에 **현재 페이지 출처를 확인**한다 | `JavascriptInterface`는 WebView의 모든 페이지에 노출된다. 구성 A는 로그인 중 provider 도메인으로 이동한다 |
| blob은 **`CapacitorWebFetch`를 먼저** 집는다 | 구성 B는 전역 `fetch`가 네이티브로 빼돌려져 `blob:`을 못 읽는다 |

테스트가 실제로 잡는지 출처 검사를 일부러 지워 확인했다(`not ok 2`).

**아직 관측이 아니다.** 이 패치는 CI에서만 돌고 산출물이 APK 안으로 사라지므로,
다음 빌드를 기기에 넣어 9번을 다시 재기 전까지는 가설이다. 그때 함께 볼 것:
`blob:`에는 `Content-Disposition`이 없어 `<a download>`가 정한 이름이 살아남지 못할 수
있다 — 파일이 생기는지가 먼저라 이름 보존은 다음 단으로 미뤘다.

### 곁가지 — provider 버튼이 잠긴 채 남는다 (셸과 무관)

구글로 앱을 떠났다 돌아오니 인증 시트의 세 버튼이 전부 `disabled=true`였고 새로고침해야
풀렸다. 그 시점에도 서버는 셋을 `configured:true, visible:true`로 내려주고 있었으므로
클라이언트의 pending 상태다. 웹에서도 재현되는지는 확인하지 않았다.

## 사문 CSS 전수 청소 (2026-08-01)

브랜치 `chore/dead-css-sweep`. `styles.css`의 셀렉터 클래스 849개 중 **144개가 저장소
어디에도 없었다.** 그 클래스만으로 이루어진 규칙 **325개 · 1716줄**을 지웠다
(껍데기만 남은 `@media` 7개 포함). 굵기 이관과 합치면 **19,259 → 16,056줄**이다.

`.ghost-link`는 CSS 잔재와 함께 `today.spec.js`의 **아무것도 검증하지 않던 단언**도
지웠다 — 그 요소는 DOM에 없어 `toBeHidden()`이 항상 통과했다.

### 교훈 하나 — 클래스 이름은 런타임에 조립된다

문자열 검색이 사문이라 판정한 150개 중 **6개가 실제로 살아 있었다.**
`script.js:8402`가 `` `task-row task-${period.theme}` ``로 `task-afternoon` 같은
이름을 만든다. 조립 지점 전수 목록을 `docs/artifacts/dead-css-live-set.md`에 남겼고,
새 조립 지점을 만들면 거기에 추가해야 한다.

### 교훈 둘 — 증거 장치를 둘 이상 둔다

첫 삭제기가 규칙 구간의 시작을 `{`가 있는 줄로 잡아, 여러 줄 셀렉터의 앞부분이 고아로
남아 다음 살아있는 규칙에 들러붙었다(15곳). **죽은 셀렉터가 붙은 것뿐이라 렌더가
동일해 계산값 diff는 0이었다.** 잡아낸 것은 규칙 셀렉터 다중집합 대조다.

같은 버그가 PR #61에도 있어 `main`에 병합 흔적 7곳을 남겼다. 이번에 함께 정리했다.

### 증거

계산값 전수 diff 차이 0(3페이지 × 2폭 × 21종 속성, 노드 6150개), 규칙 다중집합 대조
오삭제 0(3037 → 2712), 구조 검사 통과, `npm test` 458 pass, `font-weight: 900`은 12 그대로,
e2e 8개 스펙 322건 중 311 passed(실패 2건은 `iphone-webkit` 60초 타임아웃으로, 단독
재실행에서 16건 전부 통과).

### 남긴 것

`styles.css`에 셀렉터가 쉼표로 끝나고 블록 없이 `@media`를 삼키는 **CSS 문법 오류 1곳**이
있다. 그 규칙과 뒤따르는 미디어 블록은 브라우저가 무효로 버려 원래부터 적용되지 않는다.
고치면 죽어 있던 스타일이 되살아나 화면이 바뀌므로 별도 작업으로 분리했다.

## 굵기 역할 토큰 이관 완료 — 사문 CSS도 함께 지웠다 (2026-08-01)

브랜치 `feat/final-900-migration`. **`styles.css`의 굵기 이관이 끝났다.**
네 라운드에 걸쳐 237 → 203 → 139 → 90 → **12**. 남은 12곳은 전부 글리프 캐리어다.

마지막 라운드는 성격이 둘로 갈렸다.

- **사문 48곳은 삭제했다.** 클래스가 저장소 어디에도 없어 아무것도 렌더하지 않는
  선언이었다. 그런 것에 역할 토큰을 주는 것은 이관이 아니라 연출이고, 래칫이
  헛수를 지키게 된다. 그 클래스들이 거느린 규칙 **244개 · 1496줄**을 함께 지웠다
  (`styles.css`의 7.8%).
- **살아있는 30곳은 이관했다** — 랜딩 21 · 관리자 8 · script.js 생성 1.
  emphasis 27 · title 2 · display 1.

**래칫을 계약으로 승격했다.** 숫자를 내릴 일이 끝났으므로 `fonts.test.mjs`는 이제
"남은 900은 전부 글리프 사유 주석을 달고 있어야 한다"를 지킨다. 새 900이 들어오면
주석이 없어서 걸리고 실패 메시지가 줄 번호를 지목한다. 테스트가 실제로 작동하는지
일부러 깨서 확인했다 — 통과만 보면 아무것도 안 하는 테스트도 통과한다.

삭제 안전은 계산값 전수 diff로 증명했다 — `scripts/snapshot-computed-styles.cjs`로
세 페이지 × 두 폭, 21종 속성, **6150 노드에서 차이 0**. 관리자에는 e2e 스펙이 없어
이 스냅샷이 유일한 안전망이라 스크립트를 커밋했다.

근거 문서: `docs/artifacts/final-900-classification.md`(42행 분류표),
`docs/artifacts/final-900-deletion-report.md`(삭제 근거와 증거).

**남은 것**: `core-loop-v2.css`의 900 2곳(프로토타입 자체 토큰 체계),
900이 아닌 700·800 리터럴, 그리고 월 경계 결함 — `today.spec.js:6`과 `tap-targets`의
달력 셀이 지난달 날짜로 렌더되며 실패한다. 이 브랜치와 무관하며 `styles.css`만
바꿔가며 대조해 확인했다(삭제 전후 동일하게 실패).

## 앱 표면 900 이관 완료 — 굵기 역할 표의 공백을 닫았다 (2026-08-01)

브랜치 `feat/app-900-migration`. **앱 화면의 900이 끝났다** — 남은 90곳 중 app.html에
렌더되는 것은 글리프 1곳뿐이다(139 → 90, 이관 49 + 글리프 유지 3).

**먼저 정정.** 아래 "실행 화면 900 이관 완료" 항목은 `.execution-page` 계열 66곳을
전수 처리했다고 적었고 그건 사실이지만, 그 범위는 **CSS 셀렉터 접두사**로 잡은 것이지
"앱에 렌더되는가"로 잡은 것이 아니었다. 실제 화면 기준으로 다시 가르니 app.html에
렌더되는 900이 43곳 더 있었다 — `#focusTimer`, 탭바, 마이페이지, 체험·페이월 배너,
그리고 올리 대화 표면 전체. 이번에 그것을 닫았다.

**굵기 역할 표의 공백을 결정으로 바꿨다.** 표가 UI 요소만 상정해 올리 말풍선 본문과
토스트가 어디에도 맞지 않았고 `--weight-title`(700)에 판단 보류로 남아 있었다. 새 역할을
만들지 않고 `--weight-emphasis`(600)의 정의를 "제목은 아니나 강조하는 문구"로 넓혔다.
400과 600 사이에 자리를 만들면 애매한 케이스가 전부 거기로 흘러들기 때문이고, 올리를
700에 두면 올리 목소리가 섹션 제목과 같은 굵기이기 때문이다. 올리 말풍선이 900 → 600으로
두 단계 내려가므로 전후 스크린샷을 `docs/artifacts/app-900-ollie-shots/`에 남겼다.

**측정이 판정을 바꾼 곳 3.** `.card-title span` · `.companion-stats span` ·
`.text-button`은 캐스케이드에서 뒤 규칙에 져서 실제로는 500 · 500 · 700으로 렌더되고
있었다. 셀렉터만 보고 사문으로 넘겼으면 틀렸다 — `.card-title span`의 900은 관리자의
비-compact `card-title`에서 살아 있다.

남은 90곳: 랜딩·온보딩 40, 관리자 9, 글리프 10(5곳 주석 완료), script.js 생성 또는 사문
후보 30, 앱 글리프 1. 분류 근거는 `docs/artifacts/app-900-classification.md`.

## 실행 화면 900 이관 완료 — 굵기 위계 2단계 (2026-07-31)

브랜치 `feat/execution-900-migration`. 타이포 기반 재설계(PR #54)가 남긴 `font-weight: 900`
203개 중 `.execution-page` 계열 66곳을 전수 처리했다 — 이관 64(emphasis 56 · title 5 ·
display 3), 글리프 유지 2("✓" 캐리어, 리터럴 + 주석). 66행 전부 실제 마크업을 근거로
분류했고 그 표가 `docs/artifacts/execution-900-classification.md`에 있다. 잔여는 139개
(다음 단계 몫 137 + 글리프 2)이며 `fonts.test.mjs`의 래칫 테스트가 이 수를 고정한다.

부수 발견: 사문 선언 4곳(`.memory-list-head span` · `.bond-kicker` · `.bond-next-unlock
small` · `.focus-task-copy > span` — DOM 매칭 없음)은 배정대로 옮기되 표에 기록만 남겼다.
삭제는 별도 판단. 실측 스크립트는 `scripts/measure-execution-weights.cjs`로 커밋했다 —
이전 계획의 스크립트가 커밋되지 않아 소실된 전례의 재발 방지.

남은 137개의 분포: 랜딩·온보딩 27, 결제·체험·가격 9, 샘플 북 4, 관리자 7, 롱테일 약 90.
굵기 역할 표의 본문 강조 공백(올리 말풍선·토스트, 700 판단 보류)은 이 시점에 남아 있었고, 위 "앱 표면 900 이관 완료"에서 닫혔다.

## P1 완료 — 무료 티어 폐지와 하드 페이월 (2026-07-30)

브랜치 `feature/hard-paywall-p1`. 영구 무료 티어를 없애고 플랜 상태를 `trial · expired · pro`
세 가지로 줄였다. **차단 동작 전체는 `HARD_PAYWALL_ENABLED` 뒤에 있고 기본값은 꺼짐이다** —
PAYMENTS_ENABLED가 true이고 실결제가 검증되기 전에 켜면 결제할 방법이 없는 유저가 잠긴다.

### 1. 단일 상태 머신 — `resolveEffectivePlan(user, now)`

`plan-policy.mjs`에 두고 **`trialExpiresAt`을 읽는 유일한 지점**으로 삼았다. 플랜 판정이 필요한
곳은 전부 이 함수를 거친다.

| 경유지 | 이전 | 이후 |
| --- | --- | --- |
| `energy-ledger-client.resolveUserPlan` | 자체 판정 (`plan === "pro"`면 무조건 pro) | `resolveEffectivePlan` 위임 |
| `ai-credits-service.resolvePlan` | 자체 판정 (같은 규칙을 두 번째로 구현) | `resolveEffectivePlan` + 체험 크레딧 소진만 추가 판정 |
| `auth-service.publicUser` | 저장된 `user.plan` 그대로 | 판정 결과를 내보냄 |
| 에너지 원장 월 지급 | worker가 넘긴 plan | 같은 판정 결과 |

**여기서 잡은 버그.** 기존 `resolveUserPlan`은 `user.plan === "pro"`면 `currentPeriodEnd`와
`subscriptionStatus`를 보지 않고 즉시 `"pro"`를 돌려줬다. 즉 해지했고 결제 기간도 끝난 계정이
**야간 크론이 돌 때까지 PRO 에너지를 계속 썼다.** 이제 판정이 `currentPeriodEnd`를 직접 보므로
크론이 늦어도 권한이 새지 않는다 (`worker-energy-ledger.test.mjs`의 "해지된 PRO는 기간이 끝나면
크론을 기다리지 않고 라우트에서 막힌다").

### 상태 전이표

| 사건 | 이전 | 이후 |
| --- | --- | --- |
| 가입 | `plan="free"`, 체험은 `/api/ai/trial/start`로 별도 시작 | **`plan="trial"`, 가입 시점에 시작** (머무를 무료 티어가 없다) |
| 체험 만료 | `free` | `expired` |
| 체험 재발급 | 마커(`ai-trial-used:*`)로 차단 | 동일 + 가입 시점에도 마커를 먼저 확인 |
| 결제 | `pro` + `currentPeriodEnd` | 동일 (+ `paymentGraceUntil` 초기화) |
| 해지 | 저장은 기간 끝까지 `pro`, **판정은 즉시 pro로 새어 나감** | 판정이 `currentPeriodEnd`를 봄 → 기간 후 `expired` |
| 결제 실패 1~2회 | `past_due`, `plan="pro"` 유지 (유예 개념 없음) | 동일 + **첫 실패에 3일 유예 창(`paymentGraceUntil`)을 한 번만 연다** |
| 결제 실패 3회 | `payment_failed`, `plan="free"` (즉시 강등) | `payment_failed`, `plan="pro"` 유지 — **차단 시점은 유예 창이 정한다** |
| 구독 갱신 실패 후 유예 종료 | — | `expired` |
| 관리자 강등 | `body.plan === "free" \|\| "trial"` → `free` | `body.plan === "expired"` → `expired` |

유예 창을 첫 실패에만 여는 이유: 재시도마다 다시 열면 실패가 반복되는 계정이 영원히 PRO로 남는다.

### 2. 삭제한 `free` 참조

`PLAN_CONFIG.free`를 지우고 `PLAN_CONFIG.expired`(월 0 · 일 0)를 넣었다. **남은 참조가 없다는 것을
테스트가 지킨다** — `plan-policy.test.mjs`의 "PLAN_CONFIG.free 참조가 소스에 하나도 없다"가 저장소
전체(`*.mjs|js|cjs|html`)를 훑어 `PLAN_CONFIG.free` / `PLAN_CONFIG["free"]` / `data-policy-plan="free"`를
찾는다.

| 파일 | 무엇을 지웠나 |
| --- | --- |
| `plan-policy.mjs` | `PLAN_CONFIG.free` 블록, `PLAN_LABELS.free` |
| `admin.html` | 헬스 카드의 Free 한도, 크레딧 정책 카드의 Free 행, 요금제 필터 `<option value="free">`, 하드코딩 목업 행 2건(`data-plan="free"`) |
| `index.html` | Free 요금제 카드 → **무료 체험 카드**, 비교표 8행의 `Free` 열 → `체험` 열, "종료 후 Free 플랜으로 이어져요" 등 카피 |
| `styles.css` | `.plan-pill.free` → `.plan-pill.expired` |
| `script.js` | `plan \|\| "free"` 폴백 7곳, `usesFreePlan`, 가격표 CTA 라벨, 마이페이지·드로어 배지, 크레딧 부족 안내 문구 |
| `ai-credits-service.mjs` | `resolvePlan`의 `"free"` 반환, `planLimits`의 Free 분기 |
| `auth-service.mjs` | 가입 기본 `plan: "free"`, 강등 4곳 |
| 테스트 6종 | `plan: "free"` 픽스처 → `plan: "expired"` |

`sourcePlan: ["free", ...]`(ai-credits-service)만 남겼다. 예전 요청 레코드에 남아 있는 값을 **읽기만**
하고 새로 만들지는 않는다.

### 3. 체험 기간 — 가입 다음 날 23:59:59.999 KST

`resolveTrialEndsAt(startedAt)`. 경계는 `DEFAULT_TIME_ZONE`으로 잡고, KST에 서머타임이 없어
오프셋을 한 번만 재도 되는 전제를 주석에 남겼다. 결과적으로 **체험 길이는 24~48시간 사이에서
가입 시각에 따라 달라진다** — 밤 11시에 가입한 사람이 한 시간짜리 체험을 받는 일이 없고, 종료
시점을 날짜로 말할 수 있어 가입 화면에 적을 수 있다.

**⚠ 체험 크레딧(`PLAN_CONFIG.pro.trial.credits = 15`)은 값을 바꾸지 않았다. 조정 제안은 아래 "결정이
필요한 것" 참조.**

### 4. 만료 후에도 열려 있는 것 (법적 요건, 타협 불가)

차단 게이트는 `/api/ai/*`에만 붙어 있다. 계정·결제 API는 애초에 그 게이트를 지나지 않으므로
`HARD_PAYWALL_ENABLED`와 무관하게 열린다. 구조가 아니라 실제 응답으로 확인했다
(`auth-service.test.mjs` 3건).

| 통로 | 잠금 화면에서 | 서버 |
| --- | --- | --- |
| 기록 열람 | `#paywallBrowseRecords` — 잠금을 내리고 기록 탭을 열며 복귀 줄이 뜬다 | 게이트 없음 |
| 원본 내보내기 | `#paywallExportRecords` — **`.md` 텍스트** 다운로드, **AI 0회·에너지 0·서버 미경유** | 해당 없음 |
| 탈퇴 | `#paywallDeleteAccount` → `delete-account.html` | `/api/account/delete` 열림 |
| 결제 | `#trialPaywallAction` → 가격표 | `/api/billing/*` 열림 |

경계 원칙은 **무료는 데이터, 유료는 작품**이다. 무료 쪽은 `.md` 하나뿐이고 서식이 없다.
인쇄·PDF는 전부 PRO 전용이라 무료 경로가 없다.

### 5. 잠금 화면 — 요약 한 줄 + 샘플 북

위에서 아래로 ① 체험 기록 요약 한 줄 ② 샘플 북 미리보기 ③ "매달 내 기록이 이런 책이 됩니다" +
결제 CTA ④ 무료 내보내기·탈퇴 경로.

**체험 종료 편지는 폐지했다.** 하루~이틀 기록으로 만든 생성물은 품질이 안 나오고, 차별점이어야 할
북의 인상을 미리 깎는다. 체험의 목적은 애착 형성이 아니라 흥미 유발이다.

그 자리에는 두 가지가 들어간다.

- **요약 한 줄**(`describeTrialFootprint`) — 로컬 데이터만 읽는다. AI 0회이므로 품질 위험도 비용도
  없고, 생성물이 아니라 사실이라 틀릴 수가 없다. 아무것도 없는 계정에는 "0일 0번"을 보여 주지 않는다.
- **샘플 북**(`sample-diary-book.js`) — 가상의 한 달 기록으로 만든 고정 콘텐츠. AI 0회.
  실제 북과 **같은 조판 함수**(`buildDiaryBookPages`)로 그린다 — 둘이 갈라지면 "샘플과 같은 것이
  나온다"는 약속이 조용히 거짓이 된다. 화면에 **"샘플" 배지와 "내 기록으로 만든 책이 아니에요"**를
  함께 띄운다(표시광고법). 노출 위치는 잠금 화면과 기록 탭의 북 진입점 두 곳이다.

### 6. 카피 (표시광고법)

가입 게이트(`#authSheetGateNotice`)와 가격표 체험 카드에 **같은 화면 안에** 세 가지를 명시했다:
종료 시점("가입 다음 날 밤 11시 59분까지"), 종료 후 조건("Pro를 결제해야 AI 기능을 이어서 쓸 수
있어요"), 결제 수단 미수집("지금 결제 수단을 받지 않으니 자동으로 결제되는 일은 없어요").
잠금 화면에는 무료 `.md` 내보내기와 탈퇴 경로를 함께 뒀고, "무료로 내보내기(텍스트)"와
"올리의 북 만들기(PRO)"가 서로 다른 것으로 읽히게 문구를 갈랐다. 요금제 비교표의 북 항목은
"올리의 북 만들기 — 체험: Pro 전용 / Pro: 에너지 10"이다.
`terms.html` 3조도 새 체험 기간·종료 후 조건으로 고쳤다.

### 7. 플랜 판정 전수 점검 (재발 방지)

`plan` / `features` / `getPlanConfig`로 권한을 판정하는 지점 전부. **(a)는 체험이 PRO와 같아도 되는
것이고 (b)는 PRO만이어야 하는 것**이다. 현재 (b)는 북과 인쇄/PDF **둘뿐**이다.

**(b) PRO 전용 — `resolveEffectivePlan(...) === "pro"` 문자열 비교로만**

| 지점 | 판정 | 비고 |
| --- | --- | --- |
| `worker.mjs` `route.proOnly` (diary-book) | `allowsProOnlyFeature(userPlan)` | 예약 전 403, provider 0, 원장 무변경 |
| `energy-ledger.mjs` `reserveEnergy` | `isProOnlyAiAction` + `allowsProOnlyFeature` | 원장 층 방어 |
| `ai-credits-service.mjs` `reserveAiCredits` | 같음 | 레거시 KV 경로 방어 |
| `energy-ledger.mjs` `buildUsageView.diaryBook.allowed` | `allowsProOnlyFeature(plan)` | 클라이언트가 읽는 유일한 근거 |
| `script.js` `canCreateDiaryBook()` | `usage.diaryBook.allowed === true` | usage를 못 읽으면 잠근다 |
| `script.js` `printDiaryBook()` | `canCreateDiaryBook()` | `body.is-printing-book` 진입 자체를 막는다 |

**(a) 체험 = PRO — `features` / `getPlanConfig`를 쓰는 것이 맞는 자리**

| 지점 | 판정 | 왜 체험이 통과해도 되는가 |
| --- | --- | --- |
| `ai-credits-service.mjs` `AI_ACTION_REQUIRED_FEATURE` | `config.features[...]` | `recoveryPlan`·`fullReschedule`은 체험이 PRO를 미리 보는 대상이다 |
| `script.js` `planHasFeature()` | `getPlanConfig(plan).features[...]` | `detailedInsights`·`companionPersonalization` 동일 |
| `script.js` `ensureAiActionAvailable()` | 같음 | 같음 |
| `worker.mjs` `allowPersonalization` | `["pro","trial"].includes(...)` | 대화 개인화는 체험의 핵심 체험 대상 |
| `energy-ledger.mjs` `monthlyGrantAmount` | `plan === "trial"` → 15 | 지급액은 갈라야 한다(체험 15 / PRO 250) |
| `energy-ledger.mjs` `dailySpendLimit` | `getPlanConfig(plan)` | 체험도 하루 30 — 15를 하루에 다 쓸 수 있어야 한다 |

**권한이 아닌 판정** (기록·표시용이라 이 표의 대상이 아니다): `auth-service.mjs`의 구독 수명주기
처리(`subscriptionStatus`·`currentPeriodEnd` 갱신), `ai-credits-service.mjs`의 체험 상태 미러링,
`describeTrial`의 체험 자격 표시.

### 8. 검증

| 대상 | 결과 |
| --- | --- |
| `node --test *.test.mjs` | **368 pass / 0 fail** |
| Playwright desktop-chromium | **184 pass / 0 fail** |
| Playwright mobile-chromium | **180 pass / 0 fail** |

`plan-policy.test.mjs`에 새로 고정한 것: PRO 전용 판정이 `"pro"`에만 참이고 `getPlanConfig("trial")`이
`PLAN_CONFIG.pro`여도 열리지 않는다는 것, 체험 크레딧 15, `PLAN_CONFIG.free` 참조 0, 그리고
**폐지한 편지·무료 북 자격 이름의 저장소 전수 참조 0**.

에너지 흐름은 실제 worker + `EnergyLedgerObject` 경로로 확인했다(OpenAI만 스텁).

| 상황 | 잔량 | 예약 | provider 호출 |
| --- | --- | --- | --- |
| 차단 ON · 만료 계정 · AI 라우트 5종 | 0 유지 | 0 | **0** |
| 차단 OFF · 만료 계정 | 10 → 대화 후 9 | 0 | 1 |
| 체험 계정 · 북 라우트 | **15 유지** | 0 | **0** (403) |
| 만료 계정 · 북 라우트 (차단 OFF) | 10 유지 | 0 | **0** (403) |
| PRO · 북 1권 | 250 → 240 | 0 | 2 |
| PRO · 북 2권 | 240 → 230 | 0 | 2 |
| **PRO · 북 생성 실패** | **250 유지** | 0 | 1 |

### 확정된 것

**① 체험 크레딧은 15로 유지한다.** (20~25로 올리자는 앞선 제안은 철회됐다.)
체험은 **시간**으로 끝나므로 에너지는 벽이 아니다. 예산은 창을 채울 만큼이 아니라 루프를 한 번
보여줄 만큼이면 된다. 매일 축하·위로는 무료라 에너지를 다 쓴 유저도 체크하면 올리가 계속 반응하므로
둘째 날이 비지 않는다. 그리고 체험 크레딧은 전환하지 않는 사람 몫까지 전부 마케팅 비용이고,
다중 provider 우회를 의도적으로 막지 않으므로 1인당 최대 4배로 증폭된다.
대신 채팅 헤더의 남은 에너지 표시를 또렷하게 둬서 유저가 스스로 페이스를 조절할 수 있게 한다.

**② 북은 PRO 전용이다** — 만료·체험 계정이 북을 만들 수 없는 것은 한도의 산술적 결과가 아니라
**정책이다.** 게이트가 유효 플랜 문자열로 막으므로 한도를 올려도 열리지 않는다.

**③ `HARD_PAYWALL_ENABLED`는 4개 wrangler 설정 모두에서 `"false"`다.** 켜지 않았다.
켜기 전 선행 조건: `PAYMENTS_ENABLED=true` + 실결제 검증. 켜는 순간 만료 계정의 월 지급이
`PAYWALL_OFF_EXPIRED_GRANT`(10/4)에서 0으로 바뀐다. 지급은 lazy-grant라 달 중간에 켜면 그 달 이미
받은 몫은 남고 다음 달 첫 요청부터 0이 된다 — **소급 회수는 표시광고법 문제라 하지 않는다.**

### 차단을 켜기 전 확인한 운영 숫자 (2026-07-30, 프로덕션 KV)

| 항목 | 값 |
| --- | --- |
| 가입 계정 | **7** |
| 그중 pro 결제자 | **0** |
| 최근 30일 활성(`lastLoginAt`) | **7** (가장 오래된 가입이 2026-07-16) |
| 유효 플랜 분포 | `expired` **7** — `resolveEffectivePlan` 기준 전원 만료 |
| provider 분포 | naver 3 · google 2 · kakao 2 |
| 체험 이력 있는 계정 | 7 / 7 |

**차단을 지금 켜면 유저 100%가 잠긴다.** 결제자가 0이라 나갈 길이 검증된 사람도 0이다.
플래그를 끈 채 두는 결정의 근거가 이 표다.

반대로 사전 고지 부담은 작다. 대상이 7명이고 그중 결제 관계가 있는 사람은 없다. 저장된 `plan`이
아직 `"free"`인 레코드가 5건 남아 있으나 `PLAN_CONFIG.free`가 없어도 `resolveEffectivePlan`이
`trialExpiresAt`만 보고 `expired`로 판정하므로 마이그레이션 없이 안전하다.

### 체험 재발급 우회 가능 경로

| 경로 | 막히나 | 근거 |
| --- | --- | --- |
| 같은 소셜 계정으로 탈퇴 후 재가입 | **막힌다 (1년)** | `userId`가 `provider:providerUserId`의 HMAC이라 재가입해도 같다. 회원 레코드는 지워져도 `ai-trial-used:<userId>` 마커는 남는다. 가입 시점에 이 마커를 먼저 확인한다 |
| 마커 만료 후(1년) 재가입 | **뚫린다 (의도된 설계)** | `TRIAL_ABUSE_RETENTION_MS = 365일`. 개인정보 최소보유와의 균형이며 기존 결정이다 |
| **다른 소셜 계정 연결** (같은 사람이 카카오→구글) | **뚫린다** | `userId`가 provider별로 갈리므로 다른 계정이 된다. 이메일로 묶는 방법은 있으나 provider마다 이메일 검증 수준이 다르고, 이메일 미제공 계정(Apple 비공개 릴레이)이 있어 오탐이 난다 |
| 같은 계정에서 `/api/ai/trial/start` 반복 | 막힌다 | `startAiTrial`이 `trial.usedAt` + 마커를 본다. 가입이 이미 체험을 시작했으므로 이 라우트는 이제 멱등 응답만 돌려준다 |
| 클라이언트가 `plan`을 위조 | 막힌다 | 서버가 회원 레코드만 보고 판정한다(`worker-ai-credits.test.mjs`의 위조 테스트) |

**가장 현실적인 우회는 다른 소셜 계정이고, 이것은 막지 않기로 확정했다.** 한 사람이
카카오·네이버·구글·애플로 최대 4번 체험을 받을 수 있다.

막지 않는 이유는 두 가지다. ① 오탐 비용이 누락 비용보다 크다 — 이메일로 묶으면 정상 신규 유저가
체험을 못 받는 일이 생기고, provider마다 이메일 검증 수준이 다르며 Apple 비공개 릴레이처럼 이메일이
없는 계정도 있다. ② cross-provider 동일인 판정을 위한 이메일 정규화·보관은 **새로운 처리 목적**이라
개인정보처리방침 개정과 동의 항목이 붙는다. 방어 하나를 위해 처리 범위를 넓히는 거래는 맞지 않는다.

대신 **계측만 넣었다.** `recordTrialStartByProvider`가 KST 일자별로 provider 이름과 횟수만 센다
(`trial-starts:<YYYY-MM-DD>`). 실제로 새로 시작된 건만 세므로 멱등 재호출이 수를 부풀리지 않고,
`userId`·이메일·`providerUserId`를 어떤 형태로도 남기지 않는다 — 남기면 그 자체가 cross-provider
추적이 되어 막지 않기로 한 이유와 모순된다. 이 성질을 `trial-start-metrics.test.mjs`가 고정한다.

### 체험 이력 마커 고지

`ai-trial-used:<userId>`는 탈퇴 후에도 1년 남는다. 목적·항목·보유기간은 처리방침 4장과 탈퇴 화면에
이미 있었으나 **"탈퇴해도 남는다"가 흐릿해** 같은 문서의 "탈퇴 시 삭제" 안내와 모순되게 읽혔다.
두 곳 모두 그 문장을 굵게 명시하고, 그 값으로는 이름·이메일을 되살릴 수 없다는 사실을 덧붙였다.

## C5 완료 — 다이어리 북: 한 달을 한 권으로 (2026-07-29)

브랜치 `feature/ollie-diary-book-c5`. 기준 문서는 같은 커밋에 담은 `docs/ollie-chat-diary-spec.md` v1.5 (4장).

**C3의 "다이어리 북을 준비하고 있어요"가 실제로 만들 수 있는 것이 됐다.** 한 달치 기록(감정·한 줄
기록·올리와의 대화·완료 통계)이 표지가 있는 한 권으로 조판되고, 인쇄 창에서 PDF로 저장된다.

### 범위 — 앱 안 다운로드까지 (발송 제외)

알림톡은 **카카오 비즈니스 채널 개설 + 발신 프로필 + 템플릿 사전 승인**이, 이메일은 발송 도메인의
**SPF·DKIM·DMARC 인증**이 선행돼야 한다. 둘 다 코드로 앞당길 수 없는 외부 절차이고 지금 만들면
검증할 수 없는 코드가 된다. 스펙 4장 「전달 방식」에 결정과 근거를 적고 **C5-1(보류)** 단계로 분리했다.

부수 효과로 얻은 것: 링크 발송은 **서버가 PDF를 보관한다는 뜻**이라 대화 로그 서버 보관과 같은
처리방침 개정(C6) 조건이 붙는다. 클라이언트 생성·기기 저장만 하는 동안에는 그 조건이 생기지 않는다.

### 조판·PDF 방식 — 인쇄용 CSS + `window.print()`, 새 의존성 없음

| 후보 | 왜 안 썼나 |
| --- | --- |
| jsPDF / pdf-lib | 이 앱은 **번들러가 없다**(script.js를 그대로 서빙). 라이브러리 + 한글 폰트 서브셋(수 MB)을 저장소에 통째로 넣어야 한다 |
| html2canvas 계열 | 글자를 **이미지로 굽는다** — 선택·검색이 안 되고 파일이 커지며 확대하면 뭉갠다. 소장용 책에 맞지 않는다 |
| 서버 렌더링 | 스펙 4장이 명시적으로 배제(Workers에서 무거운 PDF 렌더링 회피) |

브라우저 인쇄 파이프라인은 앱의 실제 폰트를 **벡터로** 뽑고 용지·여백 선택권도 유저에게 준다.
대가는 유저가 인쇄 대화상자에서 "PDF로 저장"을 직접 골라야 한다는 것이고, 화면이 그 한 단계를 안내한다.
파일명은 `document.title`을 잠시 바꿔 브라우저 기본값으로 넘긴다.

구현: `#diaryBookPrint`를 `<body>` 직계에 두고, `@media print`에서 `body.is-printing-book`일 때만
`body > *:not(.diary-book-print) { display: none }`. **body 클래스로 게이트했기 때문에 유저가 평소에
Ctrl+P로 앱을 인쇄하는 동작은 영향받지 않는다.**

### 한 권의 구성

표지(올리 일러스트 + AI 제목 + 달 + 목표) → 올리의 머리말 → 그 달의 숫자 → 날짜별 본문 → 올리의 편지.
샘플 북도 같은 함수로 같은 순서를 그린다(`buildDiaryBookPages`).
일러스트는 기존 에셋 3종(`ollie-celebrate` / `ollie-action` / `ollie-comfort`)을 쓴다. 날짜별 항목은
`break-inside: avoid`로 페이지 경계에서 두 동강 나지 않는다.

### AI는 두 번만 부른다

`ai-diary-book.mjs`가 **머리말과 편지를 각각 한 번씩, 동시에** 부른다. 한 번에 둘 다 시키면 요약하는
글과 건네는 말이 서로의 톤에 끌려간다. 말투는 `OLLIE_VOICE_INSTRUCTIONS`를 `ai-companion-chat.mjs`에서
**그대로 가져다 쓴다** — 말투가 두 벌이 되면 같은 올리가 대화에서와 책에서 다른 인격이 된다.
(감정 태그 지침은 대화 전용이라 그 목록에서 빼 대화 쪽 조립부로 옮겼다.)

기록이 적은 달을 초라하게 만들지 않는 것이 이 책의 전제라 지침으로 못 박았다 — "얼마 없지만",
"조금밖에", "아쉽게도" 금지, 숫자를 성적처럼 말하지 않기, 하루뿐인 달도 온전한 이야기로 쓰기,
그리고 **없는 기억을 지어내지 않기**.

한 달치를 통째로 보내면 토큰이 터지므로 클라이언트가 요약해 보내고 서버가 같은 상한으로 다시 자른다
(하이라이트 8·대화 5·턴당 140자). 뽑기는 **고르게 흩어 뽑는다** — 앞쪽만 자르면 올리가 그 달의
초반만 기억하게 된다.

### 비용·권한 — 항상 에너지 10, PRO 전용

**월 1권 무료 엔타이틀먼트는 폐지했다.** 북은 플랜과 무관하게 언제나 `AI_CREDIT_COSTS.diary_book`
= 10을 소비한다.

이유: 에너지 원장은 AI 비용의 **상한 장치**다. 엔타이틀먼트는 그 상한 **밖에서** 발급을 일으켜
판매한 에너지보다 실비가 커지는 구멍을 만든다. 북은 앱에서 가장 비싼 단일 동작이라 그 구멍이 가장 크다.
PRO는 월 250이므로 10은 실질 장벽이 아니고, 회계만 정직해진다. 원장에는 이제 **어떤 종류의 무료
자격도 남아 있지 않다**(`trialLetterUsedAt`·`freeDiaryBookMonthKey` 모두 제거).

**예약 → 커밋 구조는 유지한다.** 실패한 생성이 10을 태우면 안 된다. 실패 시 잔액을 건드린 적이
없으므로 `spend` 거래조차 남지 않는다.

### 북과 인쇄/PDF는 PRO 전용 — 판정은 문자열 비교로만

`resolveEffectivePlan(user, now) === "pro"`일 때만 허용한다(`allowsProOnlyFeature`).
**`features`나 `getPlanConfig`로 판정하면 안 된다** — `getPlanConfig("trial")`은 `PLAN_CONFIG.pro`를
그대로 돌려주므로 체험 계정이 전부 통과한다. 이 함정을 `plan-policy.test.mjs`에 테스트로 고정했다.

게이트는 세 층에 있다.

| 층 | 위치 | 동작 |
| --- | --- | --- |
| 라우트 | `worker.mjs` `route.proOnly` | 예약 전에 403 `PRO_ONLY_ACTION`. provider 호출 0, 원장 무변경 |
| 원장 | `energy-ledger.mjs` `reserveEnergy` | 새 호출 경로가 라우트 게이트를 빠뜨려도 여기서 걸린다 |
| 레거시 KV | `ai-credits-service.mjs` `reserveAiCredits` | 원장 바인딩이 없는 환경의 같은 방어 |

클라이언트는 스스로 판단하지 않고 서버 판정(`usage.diaryBook.allowed`)만 읽는다. PRO가 아니면
북 진입점은 **실제 생성을 시도하지 않고 샘플만 연다**. `printDiaryBook`도 같은 판정으로 막아
`body.is-printing-book` 진입 자체가 불가능하다 — 이 클래스가 붙는 순간 조판된 책이 PDF로 나간다.

이 게이트는 `HARD_PAYWALL_ENABLED`와 **무관하다.** 플래그가 막는 것은 "만료 계정의 잠금"이고 그것은
실결제 검증 전에 켤 수 없다. 북이 PRO 전용인 것은 잠금이 아니라 기능 경계이므로 플래그를 보지 않는다.

### 만료 흐름 완성 (C3의 뒷부분)

보관 안내 문구가 "…다이어리 북을 준비하고 있어요" → **"사라지기 전에 다이어리 북 한 권으로 간직할 수
있어요" + `한 권으로 만들기` 버튼**으로 바뀌었다. 버튼은 만료가 걸린 **그 달을 골라 둔 채** 책 카드로
데려간다 — 무엇을 만들지 유저가 다시 고르게 하면 안내가 이어지지 않는다.

북을 만든 뒤 **원본 정리는 제안하되 강요하지 않는다.** 인라인 확인을 거치고, 지우는 것은 그 달의
**대화 로그만**이다(다이어리 기록은 앱 안에서 계속 쓰인다). 포커스는 취소 쪽에 둔다.

### 생성 전 고지

"이 책에는 그 달의 감정 기록과 올리와 나눈 대화가 그대로 담겨요. 만든 파일은 이 기기에 저장되고
서버에는 올라가지 않아요." — 만들기 버튼 바로 위에 상시 노출한다.

### 검증 근거

| 항목 | 결과 |
| --- | --- |
| `npm test` | **336 pass / 0 fail** (신규 `ai-diary-book.test.mjs` 10건 + 원장·라우트 11건 포함) |
| `diary-book.spec.js` (신규 10건) | desktop / mobile 통과 |
| 실제 PDF | 2026년 6월 · 14일치 기록 + 대화 28마디 → **A4 7쪽** 생성·확인 (표지·머리말·통계·본문·편지) |

에너지 흐름을 실제 worker + EnergyLedger DO 경로로 확인(OpenAI만 스텁):

| 단계 | 차감 | 잔량 | 예약 | provider 호출 |
| --- | --- | --- | --- | --- |
| 시작 | — | 250 | 0 | 0 |
| 1권 (PRO 무료) | 0 | **250 유지** | 0 | 2 |
| 2권 | 10 | **240** | 0 | 2 |
| 3권 (생성 실패) | — | **240 유지** | 0 | 2 |
| 4권 (재시도) | 10 | **230** | 0 | 2 |

한 권 = provider 호출 정확히 2회. 실패한 발급은 재화를 먹지 않고 예약도 남지 않는다.
**전체 0 fail 판정은 CI에 맡긴다.**

### 다음 단계에 남긴 것

- **C5-1 발송**: 알림톡 템플릿 승인 + 이메일 도메인 인증 + 서명 만료 링크. 서버 PDF 보관이 생기므로 C6 처리방침 개정과 함께.
- 90일이 실제로 지난 기록의 **자동 정리**는 아직 `pruneChatLog`(저장 시점)에 맡겨져 있다. 만료 당일 알림은 없다.
- 표지 일러스트는 기존 4종 에셋이다. D트랙에서 새 캐릭터 기준 에셋이 나오면 표지부터 교체할 자리다.

## C3 완료 — 다이어리 통합: 하루 페이지·회고 뷰·부분 삭제 (2026-07-29)

브랜치 `feature/ollie-diary-c3`. 기준 문서는 같은 커밋에 담은 `docs/ollie-chat-diary-spec.md` v1.4
(2장 다이어리 통합 · 4장 저장 범위와 보관 상한 · 7장 개인정보).

**흩어져 있던 그날의 조각을 한 장으로 묶었다.** 감정 기록은 기록 탭 폼에, 대화는 채팅 시트에,
완료율은 상단 pill에 따로 있었고, 지난 날은 평평한 목록으로만 볼 수 있었다. 이제 날짜 하나를 고르면
그날의 마음·한 줄 기록·완료 통계·올리와 나눈 대화가 한 카드에 모인다.

### 화면 — 하루 페이지 (`#dayPage`, 기록 탭)

| 자리 | 내용 |
| --- | --- |
| 날짜 내비 | `‹ / 7월 28일 (화) · 어제 / ›`. 오늘 너머로는 못 가고, **가장 오래된 기록이 과거 경계**다 — 빈 과거로 끝없이 넘어가지 않는다 |
| 보관 안내 | 90일 만료가 가깝거나 500턴에 다가가면 여기에 뜬다 (아래 별도 절) |
| 통계 | `그날의 마음`(감정 배지) · `실행`(완료율). 오늘은 저장 전이어도 현재 진행률을 보여 준다 |
| 한 줄 기록 | 그날의 note. 다이어리를 안 쓴 날에는 "한 줄 기록" 딱지 없이 상황만 설명한다 |
| 대화 | `올리와의 대화 N마디`로 **접어 두고**, 펼치면 그날 전체가 채팅 시트와 같은 말풍선으로 나온다 |
| 저장 위치 고지 | "이 기록은 이 기기에 저장돼요" (아래 별도 절) |
| 부분 삭제 | `이 날 기록 지우기` → 인라인 확인 단계 |

기존 `#memoryList`(차곡차곡 쌓인 기록)와 `#memoryConversationSummary`는 그대로 뒀다. 하루 페이지는
**대체가 아니라 추가**다 — 목록은 훑기용, 하루 페이지는 한 날을 깊게 보는 용도로 역할이 다르다.

### 빈 상태 — 이 화면의 절반

기록이 쌓일수록 가치가 커지는 화면이라 빈 상태를 세 갈래로 나눴다.

| 상황 | 문구 | 길 |
| --- | --- | --- |
| 아무 기록도 없는 유저 | "아직 펼칠 페이지가 없어요" + 이 화면이 나중에 무엇이 되는지 설명 | `오늘의 한 장 남기기` · `올리와 이야기하기` |
| 오늘이 아직 비어 있음 | "오늘 페이지는 아직 비어 있어요" | `오늘의 한 장 남기기` + 가장 가까운 기록으로 이동 |
| 지난 날이 비어 있음 | "이 날은 조용히 지나갔어요 / 비어 있는 날을 굳이 채우지 않아도 괜찮아요" | 가장 가까운 기록으로 이동 |

빈 날을 채우라고 재촉하지 않는 것이 세 번째 문구의 요점이다. 이동 버튼은 거리가 같으면 **지난 날**을
고른다 — 회고는 대개 뒤로 넘긴다.

### 부분 삭제 (스펙 7장 4항)

`이 날 기록 지우기` → 무엇이 지워지는지 명시한 인라인 확인 블록 → `네, 지울게요`. `window.confirm`을
쓰지 않았다. 무엇을 지우는지 문장으로 보여 줘야 하고, 확인 UI 자체가 검증 대상이기 때문이다.
**포커스는 취소 버튼에 둔다** — 엔터가 두 번 눌리는 것만으로 되돌릴 수 없는 삭제가 일어나면 안 된다.

한 날짜에 대해 셋을 함께 지운다:
1. `state.dailyMemories`의 그날 기록 (note·감정·완료율·`conversation` 사본)
2. `omwChatLog.days[날짜]` 턴 전체
3. `omwCompanionEvents`의 그날 `companion_dialogue` — **이 저장소는 서버 동기화 대상이라** 여기 원문이
   남으면 삭제가 삭제가 아니게 된다

확인 단계를 물은 날짜를 함께 기억해서(`dayPageEraseArmed`), 날짜를 넘긴 뒤 남아 있던 확인이 엉뚱한 날을
지우지 못하게 했다. 삭제 이벤트는 개수만 남기고 내용은 남기지 않는다.

### 저장 범위 — 로컬 전용 유지 (스펙 4장 「저장 범위」)

`omwChatLog`는 계정 스코프에는 있지만 **`SERVER_SYNC_STORAGE_KEYS`에는 넣지 않았다.** 서버로 올리는 순간
감정·심리 기록을 우리가 보관하게 되고, 현행 처리방침이 "서비스 서버는 AI 요청 원문을 별도 대화 이력으로
저장하지 않는다"고 명시하고 있어 **처리방침 개정(C6)이 선행돼야 한다.**

대신 회고 뷰가 사실을 밝힌다 — "이 기록은 이 기기에 저장돼요. 기기를 바꾸거나 브라우저 저장소를 비우면
지난 대화는 함께 옮겨지지 않아요." 기기를 넘는 보관은 **C5 다이어리 북**이 맡는다고 스펙에 적었다.

새 유닛 테스트 `chat-log-storage.test.mjs`가 이 계약을 고정한다 — 두 키 목록의 본문을 읽어
`CHAT_LOG_KEY`가 계정 스코프에는 있고 동기화 목록에는 없음을 확인하고, 처리방침의 해당 문장이 그대로인지도
같이 본다. 무심코 한 줄 추가하는 것을 막는 것이 전부다.

### 보관 상한 사전 안내 (스펙 4장 · C5 밑작업)

**조용히 사라지면 그건 정책이 아니라 데이터 손실로 읽힌다.** `readChatRetentionStatus`가 날짜별 잔여일과
총 턴 수를 계산하고, 하루 페이지가 가장 급한 것 하나를 알린다.

| 조건 | 안내 |
| --- | --- |
| 보고 있는 날이 만료 임박(≤14일) | "이 날의 대화 N마디는 D일 뒤 보관 기간(90일)이 끝나 사라져요" |
| 다른 날이 만료 임박 | "7월 25일 (금)의 대화가 D일 뒤 …" + `그 날 보기` |
| 총 450턴 이상 | "대화가 N마디예요. 500마디를 넘으면 오래된 날의 대화부터 정리돼요" |

모든 안내가 "기기를 넘어 간직하는 다이어리 북을 준비하고 있어요"로 끝난다 — 사라진다는 말만 남기면
유저가 할 수 있는 일이 없다. 이 안내가 C5 전환의 진입점이다.

### 스펙 정정 — PRO 월 에너지 250

C2가 남긴 "스펙 300 vs 상수 250" 불일치를 **상수를 진실로 삼아** 해소했다. `plan-policy.mjs`의
`PLAN_CONFIG.pro.monthlyCredits`가 단일 출처이고 문서가 그 값을 설명한다고 5장에 명시했다.
3장(lazy-grant·마이그레이션)과 10장(결정 요약)의 300 참조도 함께 고쳤다.

### 검증 근거

| 항목 | 결과 |
| --- | --- |
| `npm test` | **313 pass / 0 fail** (신규 `chat-log-storage.test.mjs` 5건 포함) |
| `day-page.spec.js` (신규 10건) | desktop / mobile / tablet / iphone-webkit **전부 통과** |
| `records` · `ollie-memory-ux` · `tap-targets` | desktop / mobile / tablet 통과, webkit 단독 통과 |
| `mate.spec.js` | desktop · mobile 각 10/10 |
| `responsive.spec.js` | 18/18 |
| 탭 타깃 | 신규 컨트롤 전부 44×44 이상 (320·390 두 뷰포트) |

**전체 0 fail 판정은 CI에 맡긴다** (`retries=2`, `workers=2`). 이 장비에서는 C2 때 확인한 부하 취약성이
그대로 재현된다 — 4개 스펙을 webkit에서 동시에 돌리면 7건이 떨어지고 **같은 스펙을 단독으로 돌리면
10/10 통과**한다. `today.spec.js:609`(완료 축하)도 동일하게 단독 3/3 통과였고, C2에서 변경 없는 main
워크트리로 재현을 확인한 그 케이스다.

### 다음 단계에 남긴 것

- **서버 보관은 여전히 없다.** 90일/구독 기간 보관과 탈퇴 시 파기를 서버에서 집행하려면 처리방침 개정(C6)이
  먼저고, 그 전까지 기록을 기기 밖으로 옮기는 수단은 C5 다이어리 북뿐이다.
- 치어링 응답은 여전히 `omwChatLog`에 쌓지 않는다(유저가 건 말이 아니라 자동 반응). 하루 페이지에도
  나타나지 않는다.
- 완료 통계는 그날 저장된 `memory.completion`을 쓴다. 기록이 없는 지난 날은 "기록 없음"으로 둔다 —
  날짜→계획 일차 역산으로 소급 계산하는 것은 이번 범위에 넣지 않았다.

## C2 완료 — 올리 대화 시트 멀티턴 (2026-07-29)

브랜치 `feature/ollie-chat-c2`. 기준 문서는 같은 커밋에 담은 `docs/ollie-chat-diary-spec.md` v1.3
(2장 채팅 시트 기준 디자인 · 6·6-1장 대화 품질·안전과 감정 연출).

**한 번에 한 마디씩 답하고 사라지던 시트를 오늘의 대화가 쌓이는 시트로 바꿨다.** 이전 구조는
말풍선이 하나였고 그 자리를 마지막 답이 덮었다. 무엇을 물었는지 남지 않으니 이어서 말할 수 없었고,
대화의 결과는 계획 탭 텍스트박스에 조용히 들어가 유저가 볼 수 없었다.

### 화면 (스펙 2장 그대로)

| 자리 | 내용 |
| --- | --- |
| ① 헤더 | 제목 "올리와 대화해요" + 부제 "오늘 어땠는지 이야기해요". 우측에 **에너지 잔량 상시 표시** |
| ② 기분 칩 | 좋음·보통·힘듦. AI를 부르지 않아 에너지 0. 기존 에너지 체크인(`data-energy`)이 이 자리로 옮겨왔다 |
| ③ 대화 영역 | 올리 좌(표정 + 말풍선), 유저 우(단색 말풍선). 오늘 대화가 쌓이고 여기만 스크롤한다 |
| ④ 액션 칩 | 맥락에 맞을 때만 뜨는 다음 행동 버튼. 계획 탭에 조용히 담던 방식을 대체한다 |
| ⑤ 입력창 | 하단 고정 + "메시지 1개 = 에너지 1". 보낼 수 없으면 충전 안내로 전환된다 |
| ⑥ 다이어리 안내 | 이 대화가 기록 탭의 오늘 페이지로 남는다는 한 줄 |

진입점은 스펙대로 둘이다 — 기록 탭 "올리와 이야기하기", 오늘 탭 치어링의 "이야기 이어가기".
**헤더는 진입점과 무관하게 고정**이고, 맥락은 입력 예시와 올리의 첫 인사로만 드러낸다.

### 저장·컨텍스트

- `omwChatLog` = `{ version, days: { "YYYY-MM-DD": [턴...] } }`. 턴은 `{ role, text, at }` +
  올리 턴의 `headline`·`emotion`·`safety`.
- `ACCOUNT_SCOPED_STORAGE_KEYS`에 `omwChatLog`와 `omwChatConsent`를 함께 등록했다. 대화는 감정 기록에
  준하는 내용이라 계정 격리가 특히 중요하고, **동의도 계정마다 따로 받아야** 하기 때문이다.
- 보관 상한 **90일 또는 500턴**. 90일 지난 날짜를 통째로 버리고, 그래도 넘치면 오래된 날부터 자른다.
- 컨텍스트는 상황 요약 + **최근 6턴**(오늘 대화 한정). 시트에 보이는 범위와 올리가 기억하는 범위가
  같아야 유저가 예측할 수 있다. **이번 말을 로그에 쌓기 전의 6턴**을 보낸다 — 순서를 바꾸면 방금 한
  말이 "이전 대화"에 한 번 더 실린다.
- **이중 방어**: 클라이언트가 6턴·턴당 180자로 자르고, 서버(`normalizeChatHistory`)가 같은 상한에
  총 1,000자 예산까지 더해 다시 자른다. 클라이언트를 믿고 남기는 상한은 상한이 아니다.

### 말투와 안전

- 캐릭터 바이블 §7을 요약하지 않고 그대로 프롬프트에 옮겼다(`OLLIE_VOICE_INSTRUCTIONS`) — 마케팅의
  올리와 앱의 올리가 같은 인격이어야 한다. 훈계 금지·감정 경시 금지·의성어·두 문장 25자·성별 대명사
  미사용까지 포함한다.
- **위기 신호는 예약보다 먼저 거른다.** 잡았다가 되돌리는 방식이면 되돌리기가 실패했을 때 힘든 말을
  꺼낸 대가로 에너지가 사라진다. AI도 부르지 않으므로 이 답에는 모델이 무슨 말을 할지 모르는 구간이
  없다. 고정 응답은 자살예방상담전화 109와 청소년전화 1388을 안내한다.
- `죽겠다`(배고파 죽겠어)처럼 관용구로 훨씬 자주 쓰이는 표현은 패턴에 넣지 않았다. 대신 놓치는 쪽보다
  조금 넉넉히 잡는다 — 오탐의 대가는 다정한 문구 한 번과 에너지 0이다.

### 감정 연출 (emotion 태그 + L1)

- 응답 스키마를 `{ headline, reply, emotion }`으로 확장. `emotion`은 8종 enum strict 검증이고,
  모르는 값은 서버·클라이언트 양쪽에서 평온으로 떨어진다.
- 표정은 **기존 에셋 4종에 매핑**했다(D트랙에서 표정 8종이 나오면 매핑 테이블만 갈아끼우면 된다).
- L1 모션은 CSS만 쓴다: 상시 둥실거림 + 감정별 프리셋(기쁨 통통, 슬픔·피곤 가라앉기, 불안 잔떨림,
  부끄러움 부풀기, 뿌듯함 반짝, 결심 모이기)과 큰 모션 뒤 잔여 반응(잎·물방울).
  `prefers-reduced-motion`에서는 전부 끈다.

### 최초 사용 동의 (스펙 7장 1항)

대화 내용·감정 기록은 민감정보에 준해 다루기로 했으므로 약관 포괄 동의에 묻지 않고 이 기능을 처음 쓸 때
따로 받는다. **동의 전에는 입력창과 대화 영역을 아예 막는다** — "일단 한 마디 해보고 나서 묻는" 순서면
별도 동의의 의미가 없다.

**고지 문구는 C2가 실제로 하는 일에 맞췄다.** 대화 로그는 아직 이 기기(localStorage)에만 있고 서버로
동기화하지 않으므로, "서버 저장소는 국외에 있고 보관 기간은 무료 90일 / Pro 구독 기간"이라고 쓰지
않는다. 그렇게 쓰면 하지도 않는 처리를 고지하는 것이고, 현행 처리방침 3장의 "서비스 서버는 AI 요청
원문을 별도 대화 이력으로 저장하지 않으며"와도 어긋난다. 지금 고지하는 것은 **이 기기 저장 · 최근 90일
보관 · OpenAI 전송(저장 안 함 설정) · 서버 원문 미저장 · 운영자 열람 금지 · 로그아웃·탈퇴 시 파기**다.
서버 보관을 시작하는 시점(C3)에 다시 고지하고 동의를 받는다.

### 검증 중에 잡은 실제 버그 — 더블탭 이중 전송

전송 핸들러가 `disabled`를 **await 뒤에** 걸고 있어서, 더블탭의 두 번째 클릭이 그 틈으로 들어와
첫 클릭이 이미 비운 입력창을 읽고 답 뒤에 "한 줄만 적어도 충분해요"를 덧붙였다. **말풍선이 하나였을
때는 마지막 답이 덮어써서 안 보이던 버그**이고, 대화가 쌓이는 구조로 바뀌면서 드러났다. 요청이 두 번
나가면 에너지도 두 번 나간다.

잠금을 await 앞으로 옮기는 것만으로는 부족했다. 모킹된 503은 즉시 떨어지므로 **첫 클릭의 전체 흐름이
두 번째 클릭보다 먼저 끝나 버리고**, 그때는 이미 잠금이 풀린 뒤라 두 번째 클릭이 빈 입력창을 읽었다.
그래서 채팅 입력창의 표준 동작으로 바꿨다 — **보낼 것이 없으면 보내기 버튼이 잠긴다**(`syncChatSendState`).
전송이 끝나면 입력창이 비므로 버튼은 자동으로 다시 잠기고, 늦게 도착한 클릭은 이벤트 자체가 발생하지
않는다. 빈 말이 대화에 끼어들 경로도 함께 사라진다.

회귀 테스트에 **호출 1회 · 유저 말풍선 1개 · 빈 입력에서 보내기 잠김**을 못 박았다. iphone-webkit에서
재현됐고 직렬 실행에서도 났다 — 부하 flake가 아니었다. 수정 후 3개 프로젝트 × 3회 반복 병렬 90건 통과.

### 검증 근거

- 유닛 **308/308 pass** (신규 `ai-companion-chat.test.mjs` 15건 + 원장 위기 경로 1건).
- Playwright **프로젝트별 분리 실행** (CI 설정 `retries=2, workers=2`):

  | 프로젝트 | 결과 |
  | --- | --- |
  | desktop-chromium | 151 passed / 1 skipped / **0 failed** |
  | mobile-chromium | 147 passed / 5 skipped / **0 failed** |
  | tablet-chromium | 147 passed / 5 skipped / **0 failed** |
  | responsive-chromium | 18 passed / **0 failed** |
  | iphone-webkit | 148 passed / 1 skipped / 3 failed (아래 참조) |

- 최종 확인: `tap-targets` + `mate` + `ollie-memory-ux` + `cheer`를 5개 프로젝트 전체로 **84/84 pass**.
- 대화 시트 스트레스: `mate.spec.js`를 3개 프로젝트 × 3회 반복 병렬로 **90/90 pass**.
- 에너지 차감·환불 수동 확인 (worker + EnergyLedger DO 실제 경유, PRO 250 기준):
  시작 250 → 성공 1회 **249** → AI 실패 **249 유지**(reserved 0, daily.used 그대로) →
  위기 신호 **249 유지**(chargedCredits 0, providerCalls 0) → 성공 1회 더 **248**.
  응답에 실린 잔량과 `/api/ai/usage` 조회 잔량이 매번 일치했다.

### ⚠ 이 장비의 e2e 부하 취약성 (코드 문제가 아님)

**626건을 한 번에 돌리면 40분쯤부터 iphone-webkit 실패가 1 → 3 → 9건으로 계속 늘어난다.** 실패
대상이 매 실행마다 바뀌고(onboarding 리다이렉트, account/state 409·PUT abort, auth 시트 취소,
today 완료 축하) 전부 **단독·직렬 실행에서는 통과**한다. 그중 완료 축하(`today.spec.js:609`)는
**변경이 없는 main 워크트리에서도 6회 중 1회 재현**됐고 같은 조건에서 이 브랜치는 6/6 통과했다 —
즉 브랜치가 만든 회귀가 아니라 원래 있던 취약성이다.

그래서 검증을 **프로젝트별 분리 실행**으로 바꿨다. 짧은 실행에서는 webkit도 148/151을 통과하고,
남은 3건도 단독 실행에서 즉시 통과한다(`tap-targets`는 두 뷰포트 모두 재확인). CI는 `workers=2`에
`retries=2`라 이 취약성에 덜 노출되지만, **테스트 자체를 안정화하는 것은 별도 과제로 남긴다.**

### 스펙과 코드가 갈라진 곳 (C2 범위 밖, 결정 필요)

**스펙 5장은 PRO 월 에너지 300을 확정안으로 적었는데 `plan-policy.mjs`는 250이다.** C2는 대화 기능이라
정책 값을 건드리지 않았고, 화면에는 하드코딩 대신 정책 값을 읽는 자리(`data-policy-field`)를 뒀으므로
정책만 바꾸면 화면·문서가 함께 따라온다. 어느 쪽을 진실로 삼을지 정해야 한다.
→ **C3에서 상수(250)를 진실로 확정하고 스펙 문서를 고쳤다.**

### 다음 단계에 남긴 것

- 대화 로그는 **아직 로컬 전용**이다(`SERVER_SYNC_STORAGE_KEYS` 미등록). 90일/구독 기간 보관과 탈퇴 시
  파기를 서버에서 집행하려면 C3에서 서버 저장을 함께 설계해야 한다.
- 치어링 응답은 `omwChatLog`에 쌓지 않는다. 유저가 건 말이 아니라 자동 반응이기 때문이다. 하루 페이지로
  묶는 것은 C3의 일이다.

## 수동 온보딩 + 올리 치어링 포팅 완료 (2026-07-28)

브랜치 `feature/manual-onboarding-on-main`, main 대비 `34 files, +2,890 / −5,939`.
`feature/manual-onboarding`(main과 갈라진 실험 브랜치)의 결과물을 main 구조 위에 다시 얹는 작업이었다.
브랜치를 병합하는 대신 **의도만 옮기고 코드는 main 규약으로 다시 썼다** — 실험 브랜치는 main이
그 뒤 6개월간 쌓은 v5 완료 원장·크레딧 서비스·계정 스코프 저장소를 모르기 때문이다.

### 단계별 요약

| 단계 | 커밋 | 내용 |
| --- | --- | --- |
| 1 | `1cac5df` | 온보딩을 AI 위저드 → 수동 4단계 빌더(목표 → 리듬 → 할 일 → 마무리)로 교체. 계획은 유저가 직접 만들고 AI를 한 번도 부르지 않는다. |
| 2 | `1cac5df` | 로그인 핸드오프 연결: `onmyway:pending-auth-intent` + 계획 stash로 게스트가 만든 계획이 첫 로그인에 승계된다. |
| 3 | `4afaad2` | 게스트 AI 온보딩 서버 계약 4종과 사장된 클라이언트 코드 제거 (worker 1421 → 549줄, script.js 최상위 선언 94개). |
| 4 | `fd98f39` | 올리 치어링(완료 축하·미완료 위로) 이식. 무차감 + KST 하루 각 1회 서버 상한. 사장된 `/api/ai/goal-plan` 정리. |
| 5 | `698fd41` | 재화 목록·안내 문구를 실제 제공 기능에 맞춤, 날짜 의존 테스트 수리, 문서 정리. 병합 전 리뷰에서 잡은 치어링 상한 TOCTOU 수정. |
| 6 | (PR #29 후속) | 1차 리뷰에서 세션 한도로 검증하지 못한 17건을 직접 검증. 로그인 핸드오프 결함 2건과 치어링 UX·죽은 코드 4건 수정. |

### 병합 전 리뷰에서 잡아 고친 것

- **치어링 하루 상한 TOCTOU** — 확인만 하고 AI를 부른 뒤 기록해서, 겹쳐 들어온 요청이 전부 사전 확인을 통과하고 락 안의 재판정 결과는 버려진 채 200을 돌려주고 있었다. 상한이 동시 요청 수만큼 뚫리고 provider 비용도 중복됐다. 크레딧과 같은 "선점 후 되돌리기"(`claimDailyCheer` / `releaseDailyCheer`)로 바꾸고 동시 요청 회귀 테스트 3종을 추가했다.
- **가짜 회원 레코드 생성** — `getUser(...) || user` 폴백이 관리자 비밀번호 세션(합성 객체, KV 레코드 없음)을 그대로 저장해 `user:admin:password`를 새로 만들었다. 저장된 레코드가 없으면 자리를 잡지 않는다.
- **사라진 기능을 계속 광고하던 카피** — 첫 화면 기능 카드·전환 경로·FAQ·성향 요약 자리표시자와 README의 재화 표·서버 제한 서술. 마크업 회귀 가드를 `onboarding.spec.js`에 추가했다.
- **디버깅 프로브 3종** — 1~2단계에서 만든 `tmp-overflow-repro`·`zz-overflow-probe`·`zz-repro-authintent`가 커밋되지 않은 채 작업 트리에 남아 매 Playwright 실행마다 9개 테스트 × 5개 프로젝트로 돌고 있었다. 삭제했다.

### 2차 리뷰에서 잡아 고친 것 (미검증 17건 직접 확인)

1차 적대적 리뷰는 21건을 올렸고 그중 4건만 검증을 마쳤다 — 검증 에이전트 17개가 세션 한도로 죽었다.
남은 17건을 심각도 순으로 하나씩 확인해 **6건 확인·수정 / 8건 반박 / 3건 확인 후 보류**로 정리했다.

- **로그인 이어가기 토큰을 성공 전에 소비** (`resumeFullPlanActivationAfterAuth`) — 체험 시작(`/api/ai/trial/start`)이 네트워크 오류로 실패하면 의도가 이미 사라진 뒤였다. 온보딩은 저장된 계획으로 결과 화면을 다시 그리지 않으므로 다시 누를 버튼도 없고, `resumeGoal` 파라미터도 `handleAuthQueryParams`가 이미 지운 뒤라 새로고침으로도 못 돌아온다. 성공 경로에서만 소비하도록 바꾸고, 넘겨둔 계획이 남아 있으면 파라미터 없이도 이어가기를 부른다.
- **10분 TTL이 계획의 수명을 결정** — 의도 TTL은 발급 시각 기준이라 소셜 계정을 새로 만들며 문자 인증에 10분을 넘기면 다 만든 계획이 버려졌다. main에서는 폼 상태가 복원돼 그나마 목표 문장이라도 남았지만 수동 빌더는 빈 4단계로 돌아간다. 이어가기 판정만 TTL을 건너뛰게 하고(`ignoreTtl`), 실제 수명 경계는 sessionStorage와 `closeAuthSheet`의 명시적 취소로 남겼다.
- **치어링이 읽던 화면을 끌어감** — `displayCheer` → `showOllieReaction`이 열려 있던 대화 시트를 닫고 말풍선으로 강제 스크롤했다. 치어링은 AI 응답이 도착하는 몇 초 뒤에 저절로 뜨므로 유저가 부른 반응이 아니다. `stealFocus: false`로 내용과 반짝임만 남긴다.
- **`#memoryConversation` 쓰기가 죽은 코드** — 값은 넣지만 숨김을 풀지 않고, `renderMemoryCards`가 `companion_dialogue` 이벤트만 읽어 다음 렌더에 덮어쓴다. 제거했다.
- **삭제된 `#targetDate`를 계속 조회** — `roadmapDeadlineLabel`의 날짜 분기가 도달 불가였고 바로 위 주석이 사실과 달랐다.
- **자리잡기 실패가 형식 없는 500** — `claimDailyCheer`가 `try` 밖에 있어 KV 오류가 그대로 워커 밖으로 나갔다. 크레딧 예약 실패와 같은 모양(`aiErrorBody`)으로 응답하도록 안으로 옮겼다.

반박한 것 중 기록할 만한 것: `recovery_plan`·`reschedule_plan`이 **서버에서** 플랜 기능으로 게이트된다
(`AI_ACTION_REQUIRED_FEATURE` → `reserveAiCredits`의 403). 클라이언트 전용 게이트라는 지적은 사실이 아니고,
따라서 "Free가 한 번에 하루 한도를 다 쓰는 경계"는 커버리지가 빠진 게 아니라 **존재하지 않는다**.

확인했지만 보류: 고아 모듈 `ai-goal-plan.mjs`(386줄, 테스트만 import), 잔존 고아 CSS 12개 선택자군,
`GUEST_PLAN_DRAFTS` 판정. 앞의 둘은 사용자가 정한 정리 범위 밖이고 병합 직전에 죽은 코드를 더 도려내는
위험이 이득보다 크다. 세 번째는 DO 클래스 삭제에 `deleted_classes` 마이그레이션이 필요해 별도 작업이다.

### 검증 근거

- 유닛: `npm test` **261/261, 0 fail / 0 skip**
- 새 회귀 테스트는 수정 전 코드에서 실제로 실패하는 것까지 확인했다 (핸드오프 3/4, 워커 1/1).
- E2E 전체: **545 passed / 9 skipped / 0 failed (34.3m)** — 이 머신에서 8회 시도 만에 처음 나온 0 fail이다.
- 거기까지 온 경위: 2차 리뷰에서 테스트 22개를 더했더니 실패가 1건 → 10건으로 늘었다(10건 중 8건은 손대지 않은 스펙, 내 것 2건은 격리 실행에서 통과). 핸드오프 복구 4종이 하나하나 빌더 4단계를 걷고 페이지를 두세 번 넘기는 무거운 테스트인데 4개 프로젝트에 다 걸었던 게 원인이다. 저장소·내비게이션 계약이라 뷰포트가 아니라 엔진만 다르면 되므로 Chromium 1개 + WebKit 1개로 축소했다(추가 실행 16회 → 8회). 9 skipped가 그것이다.
- **한 번의 0 fail이 플레이크가 사라졌다는 증거는 아니다.** 같은 커밋으로도 1~4건씩 흔들려 온 머신이고, 실패는 늘 순수 타임아웃이었다. 특히 `iphone-webkit`이 경합에 약해서 전 프로젝트 병렬에서는 이 PR 이전부터 있던 `onboarding.spec.js:112`까지 90초 타임아웃으로 떨어지지만, webkit 단독 실행에서는 같은 파일이 12/12 통과한다. 손대지 않은 `origin/main`도 같은 머신에서 5건 실패한다(그중 4건이 이 브랜치가 고친 날짜 폭탄).
- **CI(2 workers, retries=2) 재확인은 그대로 병합 조건이다.**
- 저장소 전체 `goal-analyze`·`goal-preview`·`goal-draft` 참조 **0건** (문서 제외)
- 수동 회귀: 온보딩 4단계 → 가입 게이트 → 로그인 → 체험 시작(서버 권위) → 계획 승계 → 오늘 전부 완료 → 치어링 표시 · 재화 불변
- 치어링 서버 계약: 상한 초과는 AI 호출 전 429, AI 실패는 상한 미소진(재시도 가능), 크레딧 원장 미개시 — `worker-cheer.test.mjs`

### 제거한 계약

| 대상 | 이유 |
| --- | --- |
| `POST /api/ai/goal-analyze` | 온보딩이 유저 입력을 그대로 쓴다 |
| `POST /api/ai/goal-preview` | 게스트 미리보기가 없다 |
| `POST /api/ai/goal-draft/revise` · `/claim` | 게스트 초안 자체가 없다 |
| `POST /api/ai/goal-plan` + `createGoalPlanForUser` | 클라이언트 호출자가 사라졌다 |
| `ai-goal-analysis.mjs` | 자기 테스트만 import하던 고아 모듈 |
| `AI_CREDIT_COSTS`의 `analyze_goal`·`create_plan`·`create_daily_step` | 라우트가 없는데 UI가 광고하고 있었다 |
| `omwFreePlanGenerated` | "무료 계획 1회 제한"이 수동 온보딩에서 무의미 (읽는 곳이 없었다) |

제거한 라우트는 정적 자산으로 폴백하지 않고 **JSON 404**로 끝난다. `guest-ai-routes-removed.test.mjs`가
ASSETS·Durable Object·레이트리미터를 건드리지 않는 것까지 고정한다.

### 의도적으로 보존한 것

| 대상 | 이유 |
| --- | --- |
| `GuestPlanDraftObject` export + `guest-plan-draft-object.mjs` | wrangler 설정 4개가 DO 바인딩과 SQLite 마이그레이션에서 클래스 이름을 참조한다. 지우면 배포가 깨진다. |
| `getGuestAiReadiness` | `/api/health`의 `services.ai`가 쓰고 스테이징 배포가 그 값으로 게이트한다. |
| `env.AI_RATE_LIMITER` | 관리자 로그인 공용 |
| `ai-goal-plan.mjs` | 라우트는 사라졌지만 `GOAL_PLAN_SCHEMA`·`validateGeneratedPlan`을 출력 계약 테스트가 쓴다 |
| KV 유저 레코드의 `goalPlanGeneratedAt` | 기존 계정에 남은 값. 쓰는 곳이 없어 무해하며, 지우면 마이그레이션이 필요하다. |

### 남은 결정 사항

1. **치어링 대상** — 현재 로그인 회원 전체(체험 포함). `docs/pricing-system-v2.md`를 이에 맞게 고쳤다. PRO 전용으로 좁히려면 `handleAiGenerationRequest`의 `isFreeCheer` 분기에 플랜 조건을 더하면 된다.
2. **가격 문서와 구현 불일치** — PRO 가격은 **월 3,900원으로 확정**해 `PLAN_CONFIG.pro.priceKRW` 단일 출처로 통일했다(아래 "PRO 가격 3,900원 확정" 참고). 남은 불일치는 월 에너지(300 vs 250), 계획 다듬기(3 vs 2), 주간 최적화(5 vs 4)이며 `docs/pricing-system-v2.md`의 "미정" 표에 정리했다. 결정 전까지 코드 값이 사실이다.
3. **`create_daily_step`("오늘의 한 걸음 생성")** — 재화 표와 UI에서 뺐다. 기능을 실제로 만들 계획이면 라우트와 함께 되살려야 한다.
4. **Preview 소셜 로그인** — 로컬 검증은 dev login으로만 했다. 병합 전에 Preview에서 카카오·네이버·구글 실제 OAuth 왕복과 게스트 계획 승계를 확인해야 한다. 특히 새 계정 가입에 10분 이상 걸리는 경로를 한 번은 밟아 볼 것(2차 리뷰에서 고친 TTL 경로).
5. **병합 후 정리 후보** — 2차 리뷰에서 죽은 코드로 확인했지만 병합 직전 위험 때문에 남겨 둔 것들. (a) `ai-goal-plan.mjs` 386줄 + `ai-goal-plan.test.mjs`: 지우려면 `ai-output-contract.test.mjs`·`ai-plan-output-policy.test.mjs`가 이 모듈에서 가져오는 `GOAL_PLAN_SCHEMA`·`validateGeneratedPlan` 의존을 먼저 끊어야 한다. (b) styles.css 고아 선택자 12개 군(`.home-page .personality-fields` 등 — app.html의 `app-personality-fields`는 별개 클래스다). (c) `getGuestAiReadiness` 이름이 남은 실체와 맞지 않는다.

다음 사이클 스펙은 `docs/ollie-chat-diary-spec.md`(올리 대화 다이어리 C1~C6)에 있다.

## 성향 넛지 카드 삭제 (2026-07-28)

오늘 탭의 "성향을 입력하면 계획이 더 정교해져요" 카드를 마크업·기능·스타일까지 전부 제거했다
(브랜치 `feature/manual-onboarding-on-main`, 3파일 −54줄 / +0줄).

| 파일 | 제거한 것 |
| --- | --- |
| `app.html` | `#personalityNudgeCard` 섹션(제목·"나중에"·"1분 만에 성향 입력하기") |
| `script.js` | `initializePersonalityNudge()`와 `initializeTrialAccess()`의 호출 2곳, 넛지 전용이라 같이 죽은 `hasPersonalityInfo()`, 버튼 리스너 2개·엘리먼트 참조 3개, `PERSONALITY_NUDGE_DISMISSED_KEY`, `savePersonalityProfileFromSheet()`·`renderPlanFeatureAccess()`의 카드 숨김 줄 |
| `styles.css` | `.personality-nudge-card` 규칙과 모바일·데스크톱 `order` 지정 2곳 |

- **저장 키 `omwPersonalityNudgeDismissed`를 `ACCOUNT_SCOPED_STORAGE_KEYS`에서도 뺐다.** 쓰는 곳도
  읽는 곳도 없어졌으므로 기존 기기에 남은 값은 스코프 밖에 방치돼도 무해하다(마이그레이션 불필요).
- **성향 기능 자체는 유지된다.** `#personalitySheet`와 좌측 메뉴 "성향 설정" 진입점은 그대로다.
  삭제된 것은 오늘 탭에서 그 시트로 유도하던 넛지 카드뿐이다.
- 이에 따라 아래 3A 항목(2026-07-20)의 "오늘 정보 구조 … → 성향 안내"는 더 이상 현재 구조가 아니다.
  지금 오늘 탭은 진행률·올리 통합 요약에서 끝난다.
- 검증: `npm test` 261/261, `node --check script.js` 통과, 로컬 `app.html`에서 넛지 노드 0개·콘솔 에러
  없음, 예전 표시 조건(목표 있음 + 성향 정보 없음)을 재현해도 카드가 뜨지 않는 것까지 확인.

## C1 완료 — 에너지 원장 서버 이전 (2026-07-28)

PR [#30](https://github.com/donghun403-dotcom/on-my-way/pull/30) 병합(`0799745`). 팩 판매 전에 원장을
서버 권위로 옮기는 작업이었고, 아직 돈 주고 산 에너지가 없는 지금이 적기였다.

**스펙의 전제는 이미 해소돼 있었다.** `docs/ollie-chat-diary-spec.md` 3장은 "localStorage 원장을
폐기한다"를 전제로 DO를 제안하지만, 클라이언트는 이미 표시용 캐시였고(`applyUsageFromApiResult`,
로그인 시 `omwOllieEnergy` 삭제) 서버 원장도 예약→확정/원복·requestId 멱등·KST 경계까지 갖춰져 있었다.
**진짜 구멍은 저장·직렬화 계층**이었다: 원장 상태가 KV 유저 레코드 안에 있고 `getUser → 변형 → putUser`의
순수 read-modify-write인데, 직렬화는 `ai-credits-service.mjs`의 모듈 스코프 `Map`(아이솔레이트 안에서만
유효)에 기대고 KV에는 CAS가 없다. 서로 다른 아이솔레이트의 동시 요청 둘이 같은 레코드를 읽고 각자
예약한 뒤 덮어쓰면 **이중 차감**이 된다. Workers에 KV용 CAS가 없으므로 기존 구조 강화로는 못 막는다.
결론은 스펙과 같은 DO이되, 작업의 성격은 "새 원장 신설"이 아니라 "있는 원장의 저장 계층 이전"이었다.

| 파일 | 역할 |
| --- | --- |
| `energy-ledger.mjs` | 순수 로직. 저장소를 주입받아 DO 밖에서도 테스트된다 |
| `energy-ledger-object.mjs` | DO. 모든 연산을 `storage.transaction`으로 감싼다 |
| `energy-ledger-client.mjs` | worker → DO 어댑터. 외부 라우트에 연결하지 않는다 |

- **미터에서 지갑으로.** 기존 "한도 − 사용량" 구조에는 잔액 개념이 없었는데, 팩은 월 리셋과 무관하게
  쌓이고 유효기간이 따로 있어 미터로 표현할 수 없다. 일일 한도는 잔액과 별개의 속도 제한으로 남는다.
- **거래는 append-only** `txn:<seq>` 개별 키. 상태 레코드 안 배열이 아니라서 매 요청의 읽기·쓰기가
  커지지 않고, 이미 쓴 기록을 수정할 수 없어야 감사 기록으로 쓸 수 있다.
- **lazy-grant**(그 달 grant 기록이 없으면 첫 요청에 지급)라 유저별 크론이 없다. 이월하지 않으므로
  새 달 지급 때 지난 달 정기 잔액은 소멸시키되 **구매분은 남긴다**.
- **마이그레이션 단계가 없다.** DO가 비면 첫 접근의 lazy-grant가 플랜 기준으로 재부여한다.
- 결제는 연동하지 않았다. `purchase` 거래 타입과 `orderId` 멱등 자리만 만들어 뒀다.
- 검증: 유닛 286/286, 신규 25건(원장 19 + worker 통합 6). worker 연결만 되돌리면 통합 6건이 전부
  **동작 차이로** 실패하는 것까지 확인했다. Playwright 545 passed / 9 skipped / 0 failed.

### 알려진 부채 — KV read-modify-write가 남아 있는 두 곳

원장은 DO로 옮겼지만 같은 패턴의 코드가 아직 둘 남아 있다. **둘 다 아이솔레이트를 넘는 동시 요청에
원자적이지 않다** — 모듈 스코프 락과 CAS 없는 KV라는 원인이 그대로다.

1. **`ai-credits-service.mjs`의 구 KV 경로** — DO 바인딩이 없을 때의 폴백과 관리자 회원 목록의
   사용량·토큰 지표가 아직 이 경로를 쓴다. 원장 이전이 프로덕션에서 확인되면 정리 대상이다.
2. **치어링 하루 상한**(`claimDailyCheer` / `releaseDailyCheer`) — PR #29에서 TOCTOU를 선점-되돌리기로
   고쳤지만 그것도 KV RMW다. 형태만 나아졌을 뿐 원자성은 없다. **원장과 같은 DO로 옮기는 것이
   후속 후보**다 (유저별 인스턴스가 이미 있으므로 상한 카운터를 그 안에 두면 된다).

## 프로덕션 실사용에서 나온 4건 수정 (2026-07-28)

브랜치 `fix/post-launch-1`.

1. **재로그인 시 방금 만든 계획이 옛 계획으로 덮이던 버그.** 원인은 `switchAccountStorageScope`가
   "계정 스냅샷이 비어 있을 때만" `window.confirm`으로 묻고, 비어 있지 않으면 아무것도 묻지 않고
   계정 스냅샷을 복원한 것이다. 로그아웃 중에 만든 계획은 익명 스냅샷에 남아 있었지만 화면에서는
   사라졌다. 이제 **어느 쪽도 버리지 않고** `onmyway:pending-plan-choice` 표식만 남기고, 계정 상태
   동기화가 끝난 뒤 인앱 시트(`#planChoiceSheet`)로 "방금 만든 계획으로 시작 / 이전 계획 이어가기"를
   묻는다. 고르지 않은 쪽은 `onmyway:plan-choice-backup:<ts>`에 사본으로 남는다. 네이티브 confirm은
   승계 확인까지 포함해 이 경로에서 완전히 사라졌다.
2. **3단계 "가능 시간" 상한이 2단계 입력을 따르지 않던 버그.** `updateTaskBudgetHint()`가 모듈 로드
   시점에 기본값 30분으로 한 번 계산되고 3단계 진입 때 다시 계산되지 않았다(`ensureBuilderTasks`가
   초안을 다시 채우지 않으면 렌더가 일어나지 않는다). 평일 50분을 넣어도 "가능 시간(30분)을 넘어요"가
   떴다. 3단계 진입과 가능 시간·요일 입력 변경 때 다시 계산하고, **선택한 요일에 따라 평일/주말 값 중
   더 빡빡한 쪽**을 기준으로 삼는다(같은 할 일 묶음이 모든 선택 요일에 들어가므로).
3. **완료 축하가 직관적이지 않던 문제.** 폭죽만 터지고 올리의 축하는 올리 탭에 가야 보였다.
   완료한 자리에서 올리가 나타나 "참 잘했어요"(하루 완료는 "오늘 완주") 도장을 찍는 오버레이를
   추가했다(1.8초, 탭하면 즉시 닫힘). AI 축하 문구가 늦게 도착하면 오버레이가 아직 떠 있는 동안만
   그 문구로 갈아 끼운다. **화면을 막지 않는다** — `pointer-events`는 카드에만 살아 있어 축하 중에도
   다음 일정을 바로 체크할 수 있다.
4. **올리와 대화하는데 올리가 화면에 없던 문제.** 원인은 `showOllieReaction`의 기본값
   `stealFocus: true`가 대화 시트를 닫고 올리 탭 말풍선으로 시선을 옮긴 것이다. 보내는 순간부터
   시트가 닫혀 있었다. 시트 안에 올리 이미지와 말풍선(`#companionChatOllie`)을 두고 "생각하는 중"
   표시도 그 안에 넣었으며, 대화 경로의 `showOllieReaction` 호출을 전부 `stealFocus: false`로 바꿨다.
   진입 문구와 시트 제목도 맞췄다 — `data-chat-entry`(adjust/talk/continue/recovery)에 따라 제목·
   플레이스홀더·첫인사가 달라진다. 기록 탭 진입도 같은 시트를 열고 맥락만 바뀐다.

- 회귀 테스트는 1·2번 재현 시나리오를 고정했고 **수정 전 코드에서 실제로 실패하는 것까지 확인**했다
  (2번은 `가능 시간(30분)을 넘어요` 문자열 그대로, 1번은 표식 부재와 시트 미표시로).
- 테스트 헬퍼 변경: `mockAccountExperience`가 `user`를 받으면 `onmyway:active-scope`를 그 계정으로
  미리 심는다. "이미 로그인해서 쓰던 기기"를 뜻하는 테스트에서 부팅 때 익명→계정 전환이 일어나
  계획 선택 시트가 화면을 가리는 것을 막는다. 첫 로그인 승계 자체를 보는 온보딩 테스트는 `user` 없이
  시작하므로 영향받지 않는다. 이제 쓰이지 않는 `acceptStorageMergePrompt`(네이티브 confirm 수락
  헬퍼)는 제거했다.

### 검증 근거

- 유닛: `npm test` **286/286, 0 fail**
- E2E 전체: **577 passed / 9 skipped / 0 failed (14.3m)** — 3회차 실행
- 1·2회차는 각각 5건·1건이 실패했고 **실패 집합이 서로 겹치지 않았다.** 전부 순수 타임아웃
  (`Target page, context or browser has been closed` 포함)이었고 격리 실행에서 해당 스펙이 전부
  통과했다(auth 20/20, onboarding iphone-webkit 13/13). 이 머신의 알려진 경합 플레이크다.
- 1회차 실패 중 **한 건만은 내 테스트 결함이었다** — 완료 오버레이를 체크로 다시 띄운 뒤 카드를
  클릭했는데, webkit이 진입 애니메이션 안정화를 기다리는 사이 1.8초 자동 종료 타이머가 먼저
  끝났다. 클릭 배선이 아니라 머신 속도를 재고 있었다. 타이머와 경쟁하지 않도록 창을 새로 열어
  검사하게 고쳤다.
- 수동 회귀 4건 모두 실제 브라우저(localhost:8765)에서 확인:
  2번은 평일 50분 입력 후 3단계 진입 시 `하루 합계 약 45분 · 이 정도면 충분히 지킬 수 있어요`,
  초과 시 `평일 가능 시간(50분)을 넘어요`, 주말만 선택 시 `주말 가능 시간(20분)을 넘어요`.
  3번은 도장·문구·이미지와 `pointer-events: none`, 자동 종료, 탭 종료, 하루 완주 도장까지.
  4번은 진입별 제목 전환과 전송 중에도 시트가 닫히지 않는 것, 시트 안 "생각하는 중" 표시,
  기록 탭 진입에서 직전 답변 보존까지. 1번은 스코프 전환 뒤 두 계획이 모두 남고 표식이 생기는 것과
  시트가 두 계획을 설명하는 것까지.

## 최신 검증

### 조건 추출 안정화 — 교정기 도입과 프로브 인코딩 사건 (2026-07-27)

- 기준 worktree: `.worktrees/plan-experience-overhaul`, 브랜치 `codex/ollie-core-loop-production`
- `reconcileConditionsWithGoalText()` 추가: 원문에 명시된 요일·시간·기간은 모델 출력과 무관하게 원문이 최종 결정한다. 요일을 콕 집어 말했으면 그 집합으로 **대체**(모델이 지어낸 요일 제거), 부정 표현("수요일은 안 돼요")은 절 단위 창으로 인식해 제외, 원문에 없는 조건은 건드리지 않는다.
- **프로브 인코딩 사건**: "mini가 흔들린다"는 관측 대부분이 잘못된 계측이었다. Git Bash(Windows)의 curl이 한글 본문을 CP949로 보내 서버가 U+FFFD 범벅을 받았고, 모델이 그걸 애써 복원하며 노이즈가 생겼다. 임시 diag 필드로 수신 원문을 찍어 확정했다. **한글 본문 프로브는 반드시 node fetch로 할 것** — curl argv는 코드페이지 변환을 탄다.
- 이 사건 때문에 gpt-5.4 전환(24~44초 실측, 45초 타임아웃 임박)까지 갔다가 mini로 복귀했다. `OPENAI_ANALYZE_MODEL` 탈출구 변수는 worker에 남아 있고 어떤 환경도 설정하지 않는다. effort는 medium, `max_output_tokens` 8000(잘림 방지 여유) 유지.
- 실제 방어 추가: goalText에 U+FFFD가 있으면 400 `INVALID_TEXT_ENCODING`으로 명확히 거절한다(브라우저 fetch는 항상 UTF-8이라 영향 없음).
- 최종 실측(UTF-8, Staging, mini+medium+교정기): 같은 문장 6/6 정확(화·목/60분/주2회/60일), 2.5~3.2초.

### goal-analyze가 구조화된 조건을 반환 (2026-07-26)

- 기준 worktree: `.worktrees/plan-experience-overhaul`, 브랜치 `codex/ollie-core-loop-production`
- `/api/ai/goal-analyze` 응답에 `conditions: { availableDays, sessionMinutes, weeklyFrequency, periodDays }`를 추가했다. 모델 지시: **말하지 않은 항목은 0/빈 배열** — "말하지 않음"이 계약의 일부다.
- `normalizeConditions()`가 모델 출력을 신뢰 경계 밖으로 취급한다: 실제 요일만 통과(월~일 순서로 정규화), 폼 입력과 같은 한계로 클램프(5~180분·주 1~7회·1~730일), 요일만 나열하고 횟수를 안 말했으면 요일 수 = 주당 횟수, `conditions` 자체가 없으면(구버전 응답) 빈 조건으로 강등.
- 클라이언트 우선순위: 서버 conditions > 정규식 도출(폴백) > 폼 기본값. 정규식이 못 잡는 자유 표현("잠들기 전에 꾸준히 책을 읽는 사람이 되고 싶어요" + 화·목 45분)도 이제 계획 요청에 실린다.
- 회귀 가드 2종 모두 수정을 되돌려 **실패 확인**: 숨은 기본값 가드(기존), 서버 conditions 우선 가드(신규 — 목표 문장에 도출 가능한 패턴이 전혀 없는 케이스).
- 검증: 유닛 282/282(신규 4), desktop+responsive 149 passed / 1 skipped, iphone-webkit 13개 파일 133 passed / 0 failed.

### 온보딩 조건 전달 버그와 조정 경로 정리 (2026-07-26)

- 기준 worktree: `.worktrees/plan-experience-overhaul`, 브랜치 `codex/ollie-core-loop-production`
- **"매일 20분"이라고 써도 월/수/금 계획이 나오던 원인을 찾았다.** 3단계 위저드가 숨긴 고급 단계(요일·회당 시간·주당 횟수)의 기본값이 그대로 수집돼 AI에게 전달되고 있었다. Staging 실측 요청 본문: `availableDays: ["월","수","금"], sessionMinutes: 25, weeklyFrequency: 3, periodDays: 90`.
- AI는 이 모순을 정확히 짚었다(`feasibility.status: "constrained"`, "가용 요일이 월/수/금이고 회당 25분이라 30일 연속 '매일' 목표를 그대로 충족하긴 어렵습니다"). 계획이 허술한 게 아니라 우리가 잘못된 조건을 보낸 것이었다. AI 호출은 정상 동작 중이다.
- `applyAnalysisToConditions()`로 2단계 분석 결과(매일/평일/주말/주 N회, 회당 분, 목표 기간)를 조건 입력에 반영했다. 같은 목표로 재측정: `availableDays` 7일 전부, `sessionMinutes` 20, `weeklyFrequency` 7, `periodDays` 30.
- 온보딩의 계획 조정 경로를 정리했다. 버튼식 시작 방식(이대로 시작/요일 바꾸기/시간 줄이기)은 실제 사정을 표현하지 못해 제거했고, 조정안은 AI가 "무리"라고 판단한 경우에만 ⭐ 카드 안에 인라인으로 편다. 계획이 현실적이면 3단계에 조정 UI가 하나도 없다. `scheduleStartPreference` 서버 계약은 유지되며 온보딩은 항상 `as-is`를 보낸다.
- 게스트 미리보기는 서버가 `fullSchedule`을 의도적으로 제거하므로 전체 로드맵 카드가 비어 있었다. 단계를 지어내지 않고 잠금 상태 + 총 기간만 보여주도록 고쳤다.
- 회귀 가드 추가: "2단계에서 정리한 조건이 숨은 기본값 대신 AI 요청에 실린다". 수정을 되돌려 **실패하는 것까지 확인**했다.
- 검증: 유닛 278/278, desktop+responsive 148 passed / 1 skipped, iphone-webkit 13개 파일 132 passed / 0 failed / 0 flaky.

### 온보딩 3단계 시안 반영과 칩·CTA 비율 수정 (2026-07-26)

- 기준 worktree: `.worktrees/plan-experience-overhaul`, 브랜치 `codex/ollie-core-loop-production`
- 3단계(1차 계획 보기)를 시안 구조로 다시 만들었다: 3/3 헤더 · 목표 카드 · 번호 로드맵 스텝퍼 · 첫 7일 미리보기(3일 + 전체 보기) · 가능성 한마디 · "이 계획으로 시작하기" + "조금 바꿀래요". 기존에 기본 화면에 펼쳐져 있던 카드 9종을 조정 패널과 접힌 disclosure 뒤로 옮겼다.
- 일정 시작 방식(`[data-schedule-start]`)은 **기능을 지우지 않고** "조금 바꿀래요" 뒤로만 옮겼다. `/api/ai/goal-draft/claim`에 그대로 전달된다.
- `#roadmapRevisionSummary`는 조정 패널에 넣었다가 새로고침 후 보이지 않는 것을 E2E가 잡아내, 컨트롤이 아닌 결과라는 이유로 본문에 되돌렸다.
- 카테고리 칩: `.home-page .personality-form button`(0,3,0)이 폼 안 모든 버튼에 진한 브랜드 그라데이션을 칠해 칩 7개가 Primary CTA처럼 보이던 문제를 수정했다. 파스텔 알약 + 이모지로 바꾸고 3열 격자를 flex-wrap으로 바꿔 "습관" 한 칸이 남던 것도 없앴다.
- 1단계 CTA: `.builder-actions`의 `justify-content: space-between`을 상속해 332px 트랙 안에서 219px로 줄어 있었다. 프레임을 걷어내고 전체 폭 56px로 고정했다.
- 2단계 빠른 조건 칩(평일 20분 / 수요일 제외 / 첫 달 가볍게)은 요청에 따라 마크업·CSS·스크립트에서 제거했다.
- 검증: 유닛 278/278, desktop+responsive 147 passed / 1 skipped, iphone-webkit 13개 파일 131 passed / 0 failed / 0 flaky. 320/390/768/1440px에서 가로 오버플로 0, 11px 미만 텍스트 0, 44px 미만 탭 타깃 0, 콘솔 오류 0.

### 디자인 토큰 통합과 온보딩 3단계 복원 (2026-07-26)

- 기준 worktree: `.worktrees/plan-experience-overhaul`, 브랜치 `codex/ollie-core-loop-production`
- `styles.css`에 공존하던 토큰 세트 7개를 `:root` 한 곳으로 통합했다. 하드코딩 색 827종 → 5종, `var()` 참조 595 → 2,317.
- 실제 결함 수정:
  - `.execution-page`가 `--font-body: 15px`로 전역 글꼴 패밀리 토큰을 가려, `<body>`의 `font-family`가 무효 처리되고 앱 전체 146개 요소가 Pretendard가 아닌 OS 기본 한글 글꼴로 렌더링되던 문제.
  - 대비 미달 18건(하단 탭 2.54:1, 온보딩 CTA 2.06:1 포함).
  - 11px 미만 텍스트 314개 선언(최소 7px) — 버튼 라벨·폼 legend 등 실제 콘텐츠.
  - 색상 마이그레이션 정규식이 `linear-gradient` 값을 잘못 잘라 배경이 통째로 삭제된 규칙 7개. 흰 글씨만 남아 랜딩 내비게이션이 흰 배경에 흰 글씨로 보이던 문제를 Staging에서 발견해 수정했다.
- 탭 타깃: 독립 컨트롤 전부 44×44. 문장 안 인라인 링크(WCAG 2.5.8 면제)와 `.plan-week-day`(320px에서 7열 × 44px 불가, 실측 266px 가용 / 344px 필요)는 근거와 함께 제외했다.
- 온보딩을 3단계 위저드(목표 이야기하기 → 올리가 정리했어요 → 1차 계획 보기)로 복원했다. `04b6138`을 되살리고 CSS만 토큰 기준으로 다시 썼다. 되돌렸던 이력과 이번 복원 사유는 `docs/core-loop-visual-audit.md`에 기록했다.
- 토큰 체계 문서: `docs/design-tokens.md` 신규.
- 회귀 가드 2종을 추가했고 결함을 되살려 **실패하는 것까지 확인**했다: `app.html` body 글꼴(`core-loop-v2.spec.js`), 탭 타깃 전수 검사(`tap-targets.spec.js`, WebKit 포함).
- 검증: 유닛 278/278, desktop+responsive 147 passed / 1 skipped, iphone-webkit 131 passed / 0 failed.
- Staging 배포 완료. Production은 미배포이며 OAuth A/B 검증과 main PR 리뷰가 남아 있다.

### OMW-02 최초 정기결제 원장 구현

- 기준 worktree: `feat/omw-toss-billing`, 최신 `origin/main` `6c027bd4b5eae68dcae73875d7f39a4bfee0b8cc` 기준
- `migrations/0001_billing_ledger.sql`과 `billing-ledger.mjs`를 추가했다.
- `BILLING_DB`는 Preview·Production 전용 D1 바인딩 이름으로 확정했으며 실제 database ID는 외부 Cloudflare 작업 전까지 기록하지 않는다.
- 최초 승인 주문은 사용자·customerKey·서버 정책 금액·논리 요청 fingerprint·Toss `Idempotency-Key`·paymentKey를 원장에 연결한다.
- raw billing key는 D1·로그·공개 응답에 저장하지 않고 billing account에는 SHA-256 fingerprint만 저장한다.
- Toss 승인 응답의 완료 상태·금액·orderId·customerKey·paymentKey를 검증한 뒤에만 Pro를 부여한다.
- timeout/결과 불명확 상태는 `unknown`으로 저장하며 기존 주문 조회 전 신규 청구를 만들지 않는다.
- 관련 단위 테스트 49개와 문법 검사가 통과했다. 기존 전체 단위 테스트·Worker 라우팅·AI 크레딧 회귀는 최종 검증에서 다시 실행한다.
- 이번 단계 제외: 갱신 전체 통합, 환불·부분 환불, webhook/reconciliation, Sandbox 실계정 검증, Production 활성화, 결제 UI 변경.
- 현재 `PAYMENTS_ENABLED=false`, `ALLOW_DEMO_BILLING=false` 정책은 유지한다.

### PR #10 Preview CI 실패 조사

- Preview Playwright 실패는 결제 원장이나 D1 초기화가 아니라 배포 직후 `/plan-policy.mjs`가 일시적으로 `404`가 되어 동적 import가 실패한 Preview 정적 자산 전파 지연으로 판정했다.
- CI 서버 Playwright와 배포 단계는 성공했고, 시간이 지난 뒤 Preview의 `/app.html`, `/plan-policy.mjs`, `/api/auth/providers`, `/api/health` 응답은 정상화됐다.
- 실패 job은 1회 재실행했으나 같은 pricing policy 동적 import 실패가 재현되어 무한 재실행하지 않았다.
- Preview Playwright 전에 `/plan-policy.mjs`가 `200`이 될 때까지 제한적으로 대기하는 workflow 보호 단계를 추가했다.
- `BILLING_CUSTOMER_MISMATCH`의 깨진 소스 문구를 정상 UTF-8 문구로 복구하고, 불일치 시 Pro를 부여하지 않는 결제 테스트를 추가했다.
- 이번 조사에서도 D1 생성, `BILLING_DB` 연결, Toss Secret 설정, 결제 활성화는 수행하지 않았다.

### Preview 결제 원장 인프라

- Preview 전용 D1 `on-my-way-billing-preview`를 APAC 위치로 생성했다.
- `migrations/0001_billing_ledger.sql`을 원격 적용하고 billing 테이블·index·제약조건을 확인했다.
- PR Preview workflow가 Repository Secret의 Preview D1 식별자를 일반 Actions 단계에서만 읽어 임시 generated Wrangler 설정에 `BILLING_DB`를 연결하도록 했다. 식별자는 로그·PR·문서·정적 assets에 노출하지 않는다.
- `smoke_test_` 가짜 데이터로 계정 격리, 멱등 주문, 상태 전이, event 원장을 검증했다. PASS 후 테스트 데이터는 모두 정리됐다.
- `PAYMENTS_ENABLED=false`를 유지했으며 Preview Toss Test Key 구성만 완료했다. Sandbox 결제, Production D1, Production binding과 Production key 설정은 수행하지 않았다.

### PR #10 최신 Preview 검증 결과

- Preview D1 생성, migration 적용, 원장 smoke test와 테스트 데이터 cleanup은 완료된 상태를 재사용했다. 이번 검증에서 D1을 재생성하거나 migration을 재적용하지 않았다.
- Repository Secret의 Preview D1 식별자를 독립적인 Actions 단계에서 generated Wrangler 설정에 주입했고, `BILLING_DB` binding을 포함한 Preview Worker 배포와 generated 설정 cleanup이 성공했다.
- Preview 정적 자산 readiness와 `/plan-policy.mjs` 응답 확인이 성공했으며, `PAYMENTS_ENABLED=false`에서 일반 앱·인증 흐름과 결제 비활성 경로가 정상 동작했다.
- 이전 Preview Playwright 실패는 외부 폰트 요청 취소, pricing policy module import 취소, 앱 hydration 완료 전 상태를 읽은 테스트 타이밍 문제로 분류했다. 외부 폰트 의존성을 제거하고 pricing policy를 lazy singleton import로 전환했으며, 앱 readiness marker와 hydration 대기를 추가했다.
- 최신 PR Preview CI에서 단위 테스트, JavaScript 문법 검사, CI server Playwright, Preview 배포·URL 확인, Preview Playwright가 모두 성공했다. 브라우저 콘솔 오류와 인증 회귀도 재현되지 않았다.
- Preview Toss Test Key Secret 이름 등록과 동일 테스트 환경 구성 확인을 완료했다. Sandbox 결제, Production key, Production D1·Production binding·결제 활성화는 수행하지 않았다.

### Toss Test Key 구성 게이트

- 현재 자동결제 코드는 Toss Payments SDK v2의 `payment().requestBillingAuth()`와 API 개별 연동 키 쌍을 기준으로 한다. 성공·실패 URL은 `/app.html?billing=success`와 `/app.html?billing=fail`이며, 성공 리다이렉트의 `authKey`·`customerKey`는 서버의 `/api/billing/activate`에서만 처리한다.
- `TOSS_CLIENT_KEY`와 `TOSS_SECRET_KEY`는 각각 `test_ck_...`·`test_sk_...` 또는 `live_ck_...`·`live_sk_...`의 동일 환경·동일 세트여야 한다. Preview에서는 라이브 키를 거부하고, 테스트/라이브 혼용도 거부한다.
- 키 구성과 결제 활성화는 분리했다. 양쪽 테스트 키가 있으면 config 응답은 `configured=true`, `environment=test`를 공개하지만 `PAYMENTS_ENABLED=false`이면 `enabled=false`이고 클라이언트 키·시크릿 키는 공개하지 않는다. health 응답의 결제 상태도 유효한 동일 세트와 활성화 스위치를 함께 통과해야 true가 된다.
- 결제 비활성 테스트에서 Toss fetch 0회, billing account/order 0건, Pro 권한 변경 없음과 키 비노출을 확인했다. 전체 단위 테스트 108/108 및 JavaScript 문법 검사가 통과했다.
- Preview Worker Secret `TOSS_CLIENT_KEY`와 `TOSS_SECRET_KEY` 이름이 존재하고 사용자 측에서 동일 테스트 환경·세트임을 확인했다. 실제 키·MID는 저장소·PR·문서·Codex 대화에 기록하지 않는다.
- Preview 구성 판정은 `configured=true`, `environment=test`, `enabled=false`이며 `PAYMENTS_ENABLED=false`, `ALLOW_DEMO_BILLING=false`를 유지한다. Production Worker에는 Toss key가 없다.
- Toss API 호출, D1 billing account/order/event 생성, Pro 권한 변경은 발생하지 않았다. Sandbox 결제는 수행하지 않았다.

- PR #7은 `d09e508d8a1f34e7af52adda5645eb5b40a3bc68`로 `main`에 병합되었다.
- Preview 정적 자산 수정 PR의 최종 CI에서 단위 테스트, JavaScript 문법 검사, CI 서버 Playwright, Preview 배포와 URL 확인, Preview Playwright가 모두 성공했다.
- Preview의 `/plan-policy.mjs`는 `200 OK`와 JavaScript MIME을 반환하며, 존재하지 않는 `.mjs`, `.js`, `.css` 요청은 HTML fallback 없이 `404`를 반환한다.
- Preview Playwright에서 flaky retry가 관찰되었으므로 출시 준비 단계에서 불안정 테스트 여부를 별도로 추적한다.

## 출시 전략

- 1차 출시 대상은 Android이며, iOS 출시는 Android 사용자 반응을 확인한 뒤 별도 단계로 진행한다.
- Apple 로그인 제품 구현과 자동 테스트는 보존 완료 상태다. Apple Developer 외부 설정과 실제 계정 검증은 iOS 출시 단계로 계획적으로 연기한다.
- Android 1차 출시와 현재 Production·Preview 배포 설정에서는 `APPLE_LOGIN_VISIBLE=false`를 명시해 Apple 로그인 버튼과 시작 API를 비활성화한다. Apple Secret 유무와 관계없이 기본값은 false다.
- `/api/auth/providers`는 Apple의 `configured`와 `visible`을 분리해 반환하며, Android UI는 `visible:false`를 존중해 버튼·빈 공간·키보드 및 스크린리더 접근 대상을 남기지 않는다.
- iOS 출시 전에는 기능 플래그를 true로 전환하고 Apple Developer 설정·Cloudflare Secret·실제 Apple 계정 검증을 별도로 완료해야 한다.
- Apple 상태: 구현 완료 / 자동 테스트 완료 / Android 노출 비활성 / Apple Developer 설정 연기 / 실제 Apple 로그인 연기 / iOS 출시 차단 항목 해당 / Android 출시 차단 항목 아님.

## 인증 안정화 자동 검증

- Preview 정적 자산 수정을 담은 PR #8은 `9bb20959f7d8107885a6ec8fc7427c5cb11263c7`로 `main`에 병합되었으며, 인증 안정화 작업은 이 커밋에서 분리한 `fix/omw-auth-stabilization` 브랜치와 전용 worktree에서 수행한다.
- 백업된 인증 제품 코드 후보는 최신 `main`에 이미 같거나 더 강한 형태로 반영되어 있어 다시 적용하지 않았다. 대신 Preview·Production 동일 Origin 허용, 서버 세션 사용자 기준 AI 요청 제한, 로그아웃 후 계정 데이터 차단과 동일 계정 재로그인 복원을 명시적으로 고정하는 회귀 테스트만 보완했다.
- JavaScript 문법 검사와 전체 단위 테스트, 데스크톱 Chromium의 계정 격리·로그아웃·재로그인·탈퇴 E2E가 성공했다. 지원 브라우저별 인증 회귀에서는 태블릿 Chromium의 페이지 전환 중 `script.js` 요청 취소가 한 번 관찰됐고 해당 테스트 재실행은 성공했다. Apple 변경 head의 단위 테스트, 문법 검사, CI 서버 Playwright, Preview 배포·URL 확인과 Preview Playwright도 모두 성공했다.
- PR #9 Preview에서 Google·Kakao·Naver의 실제 로그인, callback 복귀, 회원 UI, 세션 유지, 로그아웃, 동일 계정 복원, Provider 간 데이터 격리, 로그인 취소·거부, 앱 내부 탈퇴, 기존 세션 무효화와 삭제 대기 재로그인 차단을 확인했다.
- Android 출시용 실제 인증 검증은 완료됐다. Apple 실제 Provider 검증은 실패가 아니라 iOS 출시 단계로 연기했다.

## 인증 화면 복귀 정책

- OAuth 로그인을 취소하면 랜딩 페이지로 강제 이동하지 않고 사용자가 원래 보던 앱 화면으로 복귀할 수 있으며, 비로그인 상태를 유지하는 것이 정상 동작이다.
- 로그아웃 후에도 랜딩 페이지로 강제 이동하지 않고 앱 화면에 남을 수 있다. 비회원 사용이 가능하므로 화면 위치가 아니라 서버 세션 폐기, 보호 API 거부, 회원 데이터 비노출과 익명 저장 범위 전환을 성공 기준으로 삼는다.
- 이 정책을 위해 새로운 화면 이동이나 redirect 코드를 추가하지 않는다.

## Google 실제 Preview 인증 검증

- 검증일: 2026-07-16 (KST)
- PR #9 Preview에서 신규 Google 로그인과 회원 생성, 앱 복귀와 회원 UI 표시, 새로고침 후 세션 유지가 성공했다.
- 로그아웃 후 회원 데이터 비노출, 동일 Google 계정 재로그인 후 데이터 복원, 서로 다른 Google 계정 간 데이터 격리가 성공했다.
- 계정 탈퇴, 탈퇴 후 기존 세션 무효화, 삭제 대기 계정 재로그인 정책을 확인했다.
- 로그인 취소 후 오류나 무한 로딩 없이 원래 앱 화면으로 복귀하고 비로그인 상태가 유지됨을 확인했다.
- 검증 기록에는 Secret, 이메일 주소, 사용자 ID, 토큰을 포함하지 않는다.
- Kakao와 Naver를 포함한 Android 출시 대상 Provider의 필수 실제 인증 시나리오를 모두 확인했다.
- Apple 실제 검증은 iOS 출시 단계로 계획적으로 연기하며 Android 인증 완료 조건에는 포함하지 않는다.

## Kakao 실제 Preview 인증 검증

- 검증일: 2026-07-16 (KST)
- PR #9 Preview의 `/api/auth/providers`에서 Kakao가 설정된 상태로 동작함을 확인했다.
- 카카오 로그인 화면 진입, 실제 카카오 계정 인증, OAuth callback을 통한 Preview 앱 복귀와 회원 로그인 상태 표시가 성공했다.
- 새로고침 후 세션 유지, 로그아웃 후 비로그인 전환과 회원 데이터 비노출, 동일 Kakao 계정 재로그인과 데이터 복원, Google 계정과의 데이터 격리를 확인했다.
- 로그인 취소 후 오류나 무한 로딩 없이 원래 앱 화면으로 복귀함을 확인했다.
- 앱 내부 계정 탈퇴, 기존 세션 무효화와 삭제 대기 중 재로그인 차단 정책을 확인했다.
- Kakao 외부 unlink API는 Android 1차 출시 후 정책 과제로 유지한다. 앱 내부 계정 삭제·세션 폐기·데이터 삭제는 검증 완료됐다.
- 검증 기록에는 Secret, 이메일 주소, 사용자 ID, access token을 포함하지 않는다.
- Apple 실제 Provider 검증은 iOS 출시 단계로 연기했다.

## Naver 실제 Preview 인증 검증

- 검증일: 2026-07-16 (KST)
- PR #9 Preview의 `/api/auth/providers`에서 Google·Kakao·Naver가 모두 설정된 상태로 동작함을 확인했다.
- 신규 Naver 로그인, OAuth callback을 통한 앱 복귀, 회원 UI 표시와 새로고침 후 세션 유지가 성공했다.
- 로그아웃 후 회원 데이터 비노출, 동일 Naver 계정 재로그인과 기존 데이터 복원이 성공했다.
- Google·Kakao·Naver 계정 간 데이터 격리가 성공했다.
- 로그인 취소·거부 후 오류나 무한 로딩 없이 원래 앱 화면으로 복귀함을 확인했다.
- 앱 내부 계정 탈퇴, 탈퇴 후 기존 세션 무효화와 삭제 대기 중 재로그인 차단 정책을 확인했다.
- Naver 외부 연결 해제 API는 Android 1차 출시 후 정책 과제로 유지한다. 앱 내부 계정 삭제·세션 폐기·데이터 삭제는 검증 완료됐다.
- 검증 기록에는 Secret, 이메일 주소, 사용자 ID, access token을 포함하지 않는다.
- Apple 실제 Provider 검증은 iOS 출시 단계로 연기했다.

## Apple 구현 및 자동 검증

- 현재 구현은 Apple authorize `https://appleid.apple.com/auth/authorize`, token `https://appleid.apple.com/auth/token`, callback `/api/auth/callback/apple`을 사용한다. Preview callback은 `https://on-my-way-pr-9.jungslawyer.workers.dev/api/auth/callback/apple`, Production callback은 `https://onmyway.olivenrich.com/api/auth/callback/apple`이다.
- 인가 요청은 일회용 `state`와 `nonce`, `response_type=code`, `response_mode=form_post`, 최소 scope `name email`을 사용한다. callback은 state cookie와 서버 transaction을 대조하고, Apple ID token의 서명·issuer·audience·만료·nonce를 검증한 뒤 이메일이 아닌 `sub`를 Provider 고유 ID로 저장한다.
- 서버는 `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`가 모두 있을 때만 Apple을 configured로 표시한다. 정적 `APPLE_CLIENT_SECRET`은 사용하지 않고 private key로 짧은 수명의 client secret을 서버에서 생성한다.
- Apple token 응답의 refresh token을 서버 계정에만 보관하고 공개 사용자 응답에서는 제외한다. 계정 탈퇴는 Apple revoke endpoint에서 연결 해제가 확인된 뒤에만 내부 identity와 session을 삭제하도록 보완했다.
- 자동 테스트는 Provider 설정 조건, Preview authorize URL과 callback, state 불일치, 로그인 취소, client secret 요청, ID token 검증, 이메일 없는 `sub` 기반 가입·재로그인, 최초 이름·private relay 유지, refresh token 비노출, revoke 실패 시 탈퇴 중단과 성공 시 세션·identity 삭제를 확인한다.
- `APPLE_LOGIN_VISIBLE`은 기본값과 Preview·Production 설정 모두 false다. false이면 Secret이 있어도 UI를 숨기고 로그인 시작 API는 `PROVIDER_DEFERRED`로 거부하며, true일 때만 기존 Apple 구현을 노출할 수 있다.
- Apple Developer 설정과 Cloudflare Secret은 입력하지 않으며, 실제 Apple 계정 로그인·세션·격리·탈퇴·취소 검증은 iOS 출시 단계로 연기한다.
- 문서와 PR에는 Secret, 이메일 주소, 사용자 ID, token 값을 기록하지 않는다.

## 현재 저장소

- 현재 브랜치: `codex/detailed-plan-editor`
- 현재 HEAD: `6bb5b27` `Align account UI with final pricing policy`
- 추적 원격: `origin/codex/detailed-plan-editor` (`ff33b5d`), 로컬 HEAD가 1커밋 앞서고 22커밋 뒤처짐
- `origin/main`: `6245a77` `Implement Free/Pro pricing and AI credit policy (#5)`
- 현재 브랜치는 `origin/main`의 `6245a77`을 포함하지 않는다. 비교 결과 `origin/main` 고유 2커밋, 현재 HEAD 고유 23커밋이다.
- 로컬 `main`: `825321f`, `origin/main`보다 2커밋 뒤처짐
- 현재 혼합 worktree의 미커밋 변경은 2026-07-16에 생성한 저장소 외부 복구 백업에 패치·manifest·변경 분류·검증 보고서로 보존했다. 정확한 로컬 경로는 저장소에 기록하지 않으며, 원본 worktree의 변경은 그대로 유지한다.

### 커밋되지 않은 변경

추적 파일 변경:

`.assetsignore`, `app.html`, `auth-service.test.mjs`, `script.js`, `styles.css`, `tests/e2e/storage-recovery.spec.js`, `tmp/dev-funnel.json`, `worker.mjs`, `wrangler.jsonc`

추적되지 않은 파일·디렉터리:

`.codex-artifacts/`, `.wrangler/preview-dry-run/`, `docs/pr-preview-manual-qa.md`, `outputs/`, `wrangler.preview.jsonc`

변경 내용은 계정별 로컬 저장소 격리, AI API 인증·보안 헤더, 모바일 이미지·스크롤 동작, 정적 자산 제외 규칙, Preview 설정과 관련되어 있다. 서로 다른 단계의 변경이 한 작업 트리에 섞여 있으므로 현재 상태를 완료로 판정하거나 배포 대상으로 사용하지 않는다.

## PR 및 브랜치

### 열린 PR

- PR #6 — `codex/detailed-plan-editor` → `main`, Draft, HEAD `ff33b5d`, 44커밋. PR 설명에는 단위 테스트 52건과 모달 회귀 6건이 기록되어 있으나, 현재 HEAD의 GitHub status와 workflow 조회는 비어 있고 Preview 결과 댓글도 없다.
- PR #6 전체 병합은 권장하지 않는다. 최신 `origin/main`과 충돌·중복되는 결제·배포·오래된 구현이 섞여 있으므로 인증·UX·출시 준비 변경을 단계별로 분리 검토한다.

### 병합된 PR

- PR #5 — `codex/pricing-credits-policy` → `main`, 2026-07-15 병합, 병합 커밋 `6245a77`. Free/Pro 가격·크레딧 정책과 결제 비활성 상태를 포함한다.
- PR #3 — `codex/detailed-plan-editor` → `main`, 2026-07-15 병합, 병합 커밋 `d45d99e`. 배포 경로·계정 동기화·법정 페이지·AI/결제 운영 경계를 포함한다.
- PR #2 — `agent/mori-problem-section` → `main`, 2026-07-12 병합, 병합 커밋 `295f167`. Ollie 브랜딩·소셜 로그인·체험·기본 결제·관리자 흐름을 포함한다.

GitHub PR 전체 조회 결과는 열린 1개와 병합된 3개이며, 별도의 닫힌 미병합 PR은 확인되지 않았다.

### 조사한 브랜치

- 로컬 브랜치 5개: `main`, `codex/detailed-plan-editor`, `agent/mori-problem-section`, `claude/clever-williams-65a954`, `claude/interesting-mendeleev-9976f0`
- 원격 추적 브랜치: `origin/main`, `origin/codex/detailed-plan-editor`, `origin/agent/mori-problem-section`, `origin/cloudflare/workers-autoconfig`

## Worktree 현황

1. 현재 작업 트리 — `codex/detailed-plan-editor`, `6bb5b27`, 미커밋 변경 있음
2. `.claude/worktrees/clever-williams-65a954` — detached HEAD `f0afb59`, `Exclude private files from deployed static assets`
3. `.claude/worktrees/interesting-mendeleev-9976f0` — detached HEAD `633238d`, `Exclude server-only modules from deployed static assets`

두 Claude worktree의 커밋은 현재 브랜치와 `origin/main`의 조상으로 확인되며, 별도 PR은 조회되지 않았다.

## 단계별 작업 상태

| ID | 단계 | 작업 항목 | 상태 | 확인 근거 | 관련 파일·PR | 다음 조치 |
| -- | -- | ----- | -- | ----- | -------- | ----- |
| A1 | 1단계 — 인증 안정화 | Kakao·Naver·Google 가입/로그인, 세션 유지, 로그아웃 | 완료 | PR #9 Preview에서 세 Provider의 실제 로그인·callback·세션 유지·로그아웃·재로그인·Provider 간 격리·취소 처리를 확인했다. | `auth-service.mjs`, `auth-service.test.mjs`, PR #9 | PR #9 최종 자동 검증과 병합 |
| A2 | 1단계 — 인증 안정화 | Apple 로그인 | iOS 단계로 연기 | Apple authorize/token/callback, state·nonce, 동적 client secret, ID token 검증, `sub` 기반 계정과 탈퇴 전 token revoke 구현·자동 테스트를 보존했다. Android·현재 Production은 명시적 기본 false 플래그로 숨긴다. | `auth-service.mjs`, `apple-auth.test.mjs`, `app.html`, `script.js`, `wrangler*.jsonc`, PR #9 | iOS 출시 브랜치에서 플래그 활성화·외부 설정·실계정 검증 |
| A3 | 1단계 — 인증 안정화 | 계정 격리, 탈퇴, 재로그인 정책, 인증 실패 처리와 테스트 | 완료 | 세 Provider의 실제 계정 데이터 격리, 앱 내부 탈퇴, 기존 세션 무효화, 삭제 대기 재로그인 차단과 자동 회귀 테스트를 확인했다. | `auth-service.mjs`, `worker.mjs`, `auth-service.test.mjs`, `apple-auth.test.mjs`, `tests/e2e/storage-recovery.spec.js`, PR #9 | PR #9 최종 자동 검증과 병합 |
| B1 | 2단계 — 결제·구독 | Pricing, 무료 체험, Pro 권한, AI 크레딧 정책 | 진행 중 | PR #5가 `origin/main`에 병합되었고 PR 설명에 85/85 단위·34/34 문법·브라우저 회귀 근거가 있으나 독립적인 최신 CI/Preview status는 없음 | PR #5, `index.html`, `app.html`, `auth-service.mjs` | 병합된 `main` 기준 정책과 현재 PR #6의 중복 범위 비교 |
| B2 | 2단계 — 결제·구독 | 결제 성공·실패, webhook, 환불, 해지·갱신, 중복 결제 방지 | 차단 | 코드에 Toss billing·해지·갱신 경로는 있으나 `PAYMENTS_ENABLED=false`이고 Toss 승인·sandbox 실패/환불·webhook·실결제 검증 근거가 없음 | `auth-service.mjs`, `worker.mjs`, PR #5 | 외부 결제 콘솔·sandbox 검증 전에는 결제 활성화나 재구현을 하지 않음 |
| C1 | 3단계 — 모바일 UX | 오늘·계획·올리·기록 탭과 주요 실행 흐름 | 진행 중 | `app.html`과 `script.js`에 탭·계획·기록·올리 흐름 및 E2E가 존재하고, 현재 작업 트리에 모바일 이미지·스크롤 관련 변경이 미커밋 상태임 | `app.html`, `script.js`, `styles.css`, `tests/e2e/*`, PR #3/#6 | 최신 기준으로 최소 모바일 회귀 범위만 확인 |
| C2 | 3단계 — 모바일 UX | 반응형·접근성·로딩/빈 상태/오류 상태·실기기 UX 검증 | 미확인 | Playwright 회귀 근거는 있으나 기존 Preview 수동 QA 문서의 항목은 모두 `미검증`이며 실제 iPhone/Galaxy/iPad 검증 결과가 없음 | `docs/pr-preview-manual-qa.md`, `tests/e2e/responsive.spec.js`, PR #3 댓글 | 실기기 수동 QA 한 번만 수행하고 결과를 기록 |
| D1 | 4단계 — 출시 준비 | 개인정보처리방침·이용약관·고객지원·계정 탈퇴 라우트 구현 | 완료 | PR #3 검증 댓글에 양 도메인의 `/privacy`, `/terms`, `/support`, `/delete-account` 200 응답과 Preview/Production 회귀 결과가 기록됨 | `privacy.html`, `terms.html`, `support.html`, `delete-account.html`, PR #3 | 법무·사업자 문구의 최종 수동 승인만 별도 확인 |
| D2 | 4단계 — 출시 준비 | 도메인·HTTPS·Preview/Production 배포 경로와 운영 health 검증 | 진행 중 | `origin/main`에 Preview/Production workflow와 production Wrangler 설정이 존재하고, PR #3의 과거 production 성공·도메인 200 근거는 있으나 PR #5 병합 이후 최신 배포 증거는 없음 | `.github/workflows/*`, `wrangler*.jsonc`, PR #3/#6 | `origin/main` 최신 커밋의 CI·Preview·Production 결과를 한 번에 확인 |
| D3 | 4단계 — 출시 준비 | 환경변수 분리, 보안 헤더, 전체 회귀 CI, 앱 아이콘·스토어 자료·롤백 절차 | 진행 중 | 환경변수 이름과 보안 헤더 구현 일부는 존재하지만 현재 보안 헤더 변경·Preview 설정은 미커밋이고, 관련 status 조회가 비어 있음. 스토어 자료·롤백 실행 기록은 확인하지 못함 | `worker.mjs`, `wrangler*.jsonc`, `.assetsignore`, PR #6 | 출시 체크리스트에서 코드 근거와 외부 운영 근거를 분리 |

### 1단계 완료 조건

Android 1차 출시 대상인 Google·Kakao·Naver의 실제 가입·callback·재로그인·세션 유지·로그아웃을 검증하고, 계정 격리·앱 내부 탈퇴·세션 무효화·삭제 대기 재로그인 정책과 로그인 취소를 실제 Preview에서 확인하며 관련 CI가 최신 기준으로 통과해야 한다.

필요한 Android 수동 검증은 PR #9 Preview에서 완료했다. Kakao unlink와 Naver 외부 연결 해제 API는 Android 1차 출시 후속 정책으로 추적하며, 앱 내부 탈퇴·세션 폐기·데이터 삭제는 검증 완료됐다.

다시 수행하면 안 되는 중복 작업: PR #2/#3에 이미 병합된 기본 소셜 로그인·세션·관리자 흐름을 새 브랜치에서 다시 구현하지 않는다. 현재 미커밋 저장소 격리 변경을 별도 계정 격리 구현으로 중복 작성하지 않는다.

### 2단계 완료 조건

가격·체험·Pro 권한·크레딧 원장의 서버 권위 동작을 최신 `main`에서 검증하고, Toss sandbox의 성공·실패·취소·갱신·환불·중복 요청과 탈퇴 연계를 확인한 뒤에만 결제 활성화를 검토한다.

필요한 수동 검증: 결제수단 없는 체험, sandbox 승인/실패/취소, webhook 재전송, 갱신 실패, 환불·해지·탈퇴, 동시 요청 멱등성.

다시 수행하면 안 되는 중복 작업: PR #5의 가격·무료 체험·크레딧 정책을 PR #6 또는 새 브랜치에서 다시 만들지 않는다. 결제 외부 설정을 코드 우회로 대체하지 않는다.

### 3단계 완료 조건

오늘·계획·올리·기록의 핵심 흐름이 지원 viewport에서 접근 가능하고, 로딩·빈 상태·오류·백그라운드 복귀와 화면 회전이 안정적이며 실기기 QA 결과가 남아야 한다.

필요한 수동 검증: iPhone Safari, Galaxy Chrome, iPad Safari, 소형 화면, 키보드·safe area·주소창 변화·홈 화면 추가.

다시 수행하면 안 되는 중복 작업: PR #3/#6과 기존 E2E에 있는 모바일 탭·반응형 회귀를 새 테스트 묶음으로 복제하지 않는다. 미커밋 이미지 preload·스크롤 변경을 검증 전 기능 완료로 간주하지 않는다.

### 4단계 완료 조건

법정·지원 문구 승인, 운영 도메인 HTTPS, 최신 `main`의 CI·Preview·Production 검증, 환경변수·Secret·보안 점검, 회귀 테스트, 아이콘·스토어 자료와 롤백 절차가 모두 확인되어야 한다.

필요한 수동 검증: 법무·사업자 표시, 실제 도메인·health 응답, 운영 Secret/KV/AI 연결, 배포 후 핵심 라우트, 롤백 리허설, 스토어용 화면·설명.

다시 수행하면 안 되는 중복 작업: PR #3에서 이미 검증한 배포 workflow·SPA 라우팅·법정 라우트를 다시 만들지 않는다. `claude/clever-williams-65a954`와 `claude/interesting-mendeleev-9976f0`의 정적 자산 제외 작업을 재실행하거나 새 worktree로 복제하지 않는다.

## 출시 차단 항목

1. Android 인증 수동 게이트는 PR #9 Preview에서 완료됐다. PR #9의 최신 자동 검증과 최종 diff 검토·병합만 남아 있다.
2. Apple 구현·자동 테스트는 보존했고 Android에서는 숨겼다. Apple Developer 설정과 실계정 검증은 Android 차단이 아니라 iOS 출시 차단 항목이다.
3. 결제는 `PAYMENTS_ENABLED=false`이며 Toss sandbox/live 승인·실패·webhook·환불·중복 결제·탈퇴 연계 검증이 남아 있다.
4. PR #6 현재 HEAD와 `origin/main` 최신 커밋에 대해 GitHub status/workflow 조회가 비어 있어 최신 CI·Preview 결과를 완료 근거로 삼을 수 없다.
5. PR #5 병합 이후의 Production 배포 상태와 최신 Preview URL을 확인할 근거가 없다.
6. 실기기 모바일 QA, 법무·사업자 문구 최종 승인, 운영 Secret/KV/AI 상태, SPF/DKIM/DMARC, 스토어 자료와 롤백 기록이 없다.

## 미확인 항목

- iOS 출시 단계의 Apple Developer Services ID·도메인·return URL·private key 설정과 Cloudflare Secret
- iOS 출시 단계의 Apple 실제 callback·세션·계정 격리·탈퇴 token revoke 결과
- 운영 Provider callback과 실제 계정 데이터 격리
- Cloudflare Production의 현재 배포 커밋·health·Secret/KV 상태
- PR #6의 Preview 생성 여부와 최신 Preview 회귀 결과
- 결제 webhook·환불·갱신 실패·동시 요청의 실제 sandbox 결과
- iPhone Safari·Galaxy Chrome·iPad Safari·소형 Android 실기기 결과
- SPF, DKIM, DMARC 및 고객지원 운영 채널
- 앱 아이콘·스토어 스크린샷·설명·심사 자료·롤백 리허설

## 중복 또는 폐기 후보 작업

- `agent/mori-problem-section`: PR #2가 병합되었고 `543b02e`가 `origin/main`의 조상이다. 새 기능 작업 대상으로 취급하지 않는다.
- `claude/clever-williams-65a954` worktree와 `f0afb59`, `claude/interesting-mendeleev-9976f0` worktree와 `633238d`: 두 커밋 모두 현재 브랜치와 `origin/main`의 조상이며 별도 PR이 없어 폐기 후보다. 삭제는 하지 않는다.
- `docs/pr-preview-manual-qa.md`: Draft PR #3을 대상으로 한 미검증 문서라 병합된 PR의 완료 근거로 재사용하지 않는다. 필요하면 최신 Preview 기준으로 한 번만 갱신한다.
- PR #6의 44커밋은 `origin/main` 최신 2커밋을 포함하지 않는다. 동일 내용을 새 브랜치에서 복제하지 말고, 먼저 최신 `main`과의 차이를 검토한다.

## 권장 병합 순서

1. 기준선을 병합된 `origin/main` `6245a77`로 고정하고, 현재 미커밋 변경과 PR #6의 차이를 단계별로 분리한다.
2. PR #6에서 필요한 인증·보안·UX 변경만 최신 `main` 기준으로 재검토하고, 중복·오래된 배포/가격 변경은 제외한다.
3. 인증 안정화의 실제 Provider·계정 정책 검증을 완료한다.
4. 결제는 외부 sandbox 검증과 운영 승인 전까지 비활성으로 유지한다.
5. 모바일 실기기 QA와 출시 준비 체크를 완료한 뒤 최신 `main`에서 Preview → Production 순서로 검증한다.

## 다음에 수행할 단일 작업

PR #9 최신 head의 자동 검증과 diff·리뷰·충돌 상태를 최종 확인한 뒤 조건이 충족되면 Squash merge한다. 인증 병합 후 결제·구독 단계는 최신 `main`의 별도 worktree와 브랜치에서 시작한다.

## 다시 수행하면 안 되는 작업

- PR #2/#3/#5에 이미 병합된 소셜 로그인, 배포 경계, SPA 라우팅, 가격·체험·크레딧 정책을 근거 없이 재구현하지 않는다.
- 최신 `main`을 포함하지 않은 PR #6을 기준으로 새 기능이나 새 브랜치를 계속 쌓지 않는다.
- 현재 상태에서 결제 활성화, Production 재배포, 브랜치 병합·삭제, worktree 삭제를 하지 않는다.
- 실제 Secret·토큰·비밀번호를 코드·로그·문서에 기록하지 않는다.
- 문서 정리 이후에는 위의 단일 다음 작업을 자동으로 시작하지 않는다.

## PR #10 Preview auth/bootstrap stabilization

- Preview initial auth and pricing bootstrap now expose settled state markers, retry one transient browser/network failure, and apply successful results only while the document remains active.
- Navigation-triggered cancellation was reproduced from Playwright diagnostics and separated from real HTTP, MIME, or module errors.
- Preview readiness now requires `/app.html`, `/script.js`, `/plan-policy.mjs`, `/api/health`, and `/api/auth/providers` to return HTTP 200 with the expected content types in two consecutive checks.
- CI server Playwright and Cloudflare Preview Playwright passed after the stabilization. `PAYMENTS_ENABLED=false` remains the repository default. A later Staging-only Toss Sandbox validation completed without enabling Production payments.

## PR #10 final merge readiness (2026-07-19)

- Merged the latest `origin/main` into `feat/omw-toss-billing` without conflicts. The canonical Production workflow and `wrangler.production.jsonc` remain identical to `main`, including `APP_ENV=production`, `PAYMENTS_ENABLED=false`, rollback guards, and external overwrite monitoring.
- The merged result passed all 126 unit tests, JavaScript syntax checks, 137 Chromium project tests, 29 iPhone WebKit core tests, and one full 180-test local Playwright run. The latest-head PR Preview workflow also passed its server Playwright, Preview deploy, readiness, external Preview Playwright, and cleanup stages.
- Staging Toss Sandbox validation confirmed a `DONE` `BILLING` payment for 4,900 KRW, D1 success records, Pro activation, and read-only reconciliation without an additional charge. Staging was restored to `PAYMENTS_ENABLED=false` afterward.
- Production was checked three times through the custom domain and remained `environment=production`, `payments=false`, with account storage, AI, and Google configured; Apple and developer login remained disabled.
- PR #10 remains Draft and Open. Draft removal, merge, Production deployment, Production payment activation, Secret changes, and temporary payment-workflow cleanup were not performed in this step.

## Isolated Staging deployment boundary

- Added `wrangler.staging.jsonc` for the fixed Worker name `on-my-way-staging`. It uses `APP_ENV=staging`, `APPLE_LOGIN_VISIBLE=false`, `ALLOW_DEV_LOGIN=false`, `ALLOW_DEMO_BILLING=false`, and `PAYMENTS_ENABLED=false` by default.
- Added `.github/workflows/staging-deploy.yml`, which runs only by `workflow_dispatch`, generates a temporary config from Staging-only KV/D1 IDs, applies the Staging migration and verifies `billing_accounts`, `billing_orders`, and `billing_events` before deploying the separate Worker, verifies the staging health/provider/static routes, and removes generated files.
- Production `on-my-way`, `onmyway.olivenrich.com`, its OAuth configuration, KV, and `PAYMENTS_ENABLED=false` remain unchanged. PR Preview remains PR-number-scoped and payment-disabled.
- Added `docs/deployment-environments.md` with the fixed workers.dev route boundary, Staging Worker secret names, Google callback template, and external setup order. No Cloudflare KV/D1, Secret, DNS, OAuth callback, or Toss configuration was created in this step.
- ACTION REQUIRED: create Staging-only KV/D1, set protected Staging GitHub IDs, register the Staging Google callback, and set Staging Worker secrets before the manual workflow or any Staging OAuth/Sandbox validation. The workflow applies the billing migration after the D1 is created and stops before Worker deploy if migration or schema verification fails.

## Free/Pro 무료 체험 표시와 결제 전환

- 사용자에게 노출하는 요금제는 Free와 Pro 두 개로 유지하고, 내부 `plan=trial`은 Free 회원의 `무료 체험 중` 상태로만 표시합니다. 체험을 별도 Pro 상품처럼 보이게 하던 문구와 가격표 표기를 제거했습니다.
- Free 회원은 체험 가능 시 `24시간 무료 체험 시작`, 체험 중에는 결제 활성 상태에 따라 `지금 Pro로 전환하기` 또는 비활성 `Pro 결제 준비 중`, 유료 Pro는 비활성 `현재 이용 중` CTA를 봅니다. 체험 중 CTA는 무료 체험을 다시 시작하지 않습니다.
- 체험 중 최초 결제가 성공하면 Toss 승인 시각을 `trialEndedAt`과 Pro 시작 시각으로 기록하고, 다음 결제일을 승인일 기준 한 달 뒤로 계산합니다. 실패한 승인 검증과 결제창 취소는 기존 체험 종료 시각을 바꾸거나 유료 Pro 권한을 부여하지 않습니다.
- 전체 단위 테스트와 가격·온보딩 관련 Chromium/WebKit/태블릿 Playwright 검증이 통과했습니다. 실제 Toss 결제, 배포, Secret 변경은 수행하지 않았고 저장소의 `PAYMENTS_ENABLED=false` 기본값은 유지됩니다.

## Staging Worker Secret 동기화 준비 (2026-07-18)

- `Staging Deploy`는 GitHub Environment `staging`의 `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TOSS_CLIENT_KEY`, `TOSS_SECRET_KEY`를 임시 secrets 파일로 만들어 `on-my-way-staging`에 동기화하도록 준비한다.
- 임시 파일은 Runner 임시 디렉터리에서만 생성하고 배포 성공 여부와 관계없이 삭제하며, 저장소나 artifact에 보관하지 않는다.
- `SESSION_SECRET`은 값 노출 없이 생성·등록했으며 Google·Toss 외부 Secret 4개도 GitHub Environment `staging`에서 이름 존재를 확인했다. 실제 값은 조회하거나 기록하지 않는다.
- `PAYMENTS_ENABLED=false`와 Production 환경 불변을 유지한다.
# 3A 모바일 앱 셸·오늘 탭 개선 (2026-07-20)

- 브랜치: `feat/mobile-ux-stage3-today` (기준 `origin/main` `1d5f907`)
- 상태: 구현·로컬/Preview 전체 회귀 완료, Draft PR #17 생성
- Production 읽기 전용 확인: Google·Kakao·Naver `configured=true`, Apple `visible=false`, `devLoginEnabled=false`, `environment=production`, `payments=false`, `accountStorage=true`, `AI=true`
- 모바일 셸: 60px 단일 행 헤더, 설계 수정은 drawer에서 유지, 크레딧·메뉴 44px 터치 영역, safe-area 하단 4탭 유지
- 오늘 정보 구조: 날짜·목표·남은 일정 → 오늘의 한 걸음 Hero → 최대 3개 일정과 펼침 → 조건부 회복 → 진행률·올리 통합 요약 → 성향 안내
- 기능 호환: 기존 일정 완료·XP 중복 방지·집중 타이머·정렬·계획 이동·회복·계정별 저장 selector와 저장 형식 유지
- 접근성: 일정명과 checkbox 연결, 펼침 `aria-expanded`, 진행 상태 `aria-live`, 44px 터치 영역, 기존 sheet 포커스·탭 `aria-selected` 유지
- 성능: 신규 라이브러리·폰트·대형 이미지 없음, 첫 화면 아래 올리 이미지 lazy loading, 불필요한 이미지 preload 3개 제거
- 검증: `npm test` 126/126, 전체 JavaScript `node --check` 통과, Playwright 188/188 통과
- CI/Preview: `validate-and-preview` 성공, https://on-my-way-pr-17.jungslawyer.workers.dev
- viewport: 320×568, 360×800, 375×812, 390×844, 430×932, 768×1024, 1440×900 가로 overflow 및 주요 화면 검증
- 스크린샷: `docs/artifacts/mobile-ux-stage3-today/{before,after}`
- 미변경: 인증·결제 서버 코드, OAuth, binding, route, custom domain, Production workflow·설정, `PAYMENTS_ENABLED=false`
- 다음 단일 작업: 3B 계획 탭에서 주간 계획 확인·상세·수정의 모바일 정보 구조를 단순화한다.
# 3B 계획 탭 준비 (2026-07-20)

- PR #17은 squash merge되었고 Production workflow `29703530262`가 성공했다.
- Production은 초기 3회와 120초 overwrite 감시 후 양 origin 각 3회 모두 `environment=production`, `payments=false`였다.
- rollback은 실행되지 않았고 Cloudflare Workers Builds 재발은 확인되지 않았다.
- `feat/mobile-ux-stage3-plan` 브랜치를 최신 main `9ab5cd2`에서 생성했다.
- 제품 코드는 변경하지 않았으며 읽기 전용 감사와 구현 계획은 `docs/mobile-ux-stage3-plan-audit.md`에 기록했다.
- 다음 단일 작업: 감사 계획에 따라 계획 탭 홈의 정보 계층과 primary CTA를 모바일 우선으로 단순화한다.
## 2026-07-20 — 3B 모바일 Plan UX 구현

- 기준: `main` `9ab5cd207f46c00f45231a1af00b06d9db5b324e`, 기존 감사 커밋 `4b1725fa07641e7f64da0691966e75ad0d41062c`를 유지했다.
- Plan 홈을 현재 목표, 핵심 지표, 접근 가능한 7일 스트립, 다가오는 일정 3개, 단일 주요 CTA 순서로 단순화했다.
- 날짜 선택은 기존 월간 달력과 `calendarDayDetail` ID를 유지하면서 모바일 bottom sheet, 배경·Escape 닫기, body scroll lock, 초점 이동·복원을 추가했다. 데스크톱은 기존 inline 상세를 유지한다.
- 계획 수정은 현재 계획을 접힌 요약으로 바꾸고, 다중 빠른 선택 6종, 자유 입력, 변경안 생성, pending 제안 확인, 명시적 적용·재수정·기존 유지 흐름으로 정리했다. 제안 생성 전에는 적용·취소 액션을 숨긴다.
- 기존 승인 계약과 저장 ID, 계정 격리, Today/Plan 동기화 로직을 유지했다. 인증·OAuth·결제·Worker·workflow·binding·route·custom domain과 `PAYMENTS_ENABLED`는 변경하지 않았다.
- 검증: `npm test` 126/126, JavaScript 35개 `node --check`, 전체 Playwright 199 passed / 1 skipped.
- 증적: `docs/artifacts/mobile-ux-stage3-plan` 전후 비교 PNG 12개, 총 286,267 bytes, 개별 최대 35,484 bytes. 합성 목표 데이터만 포함하며 추가 압축은 불필요하다.
- Production 사전 확인: `environment=production`, `payments=false`, account storage와 AI 준비, Google·Kakao·Naver visible/configured, Apple과 developer login 비노출.
- 다음 상태: Draft PR과 Preview 검증만 수행하며 merge하지 않는다.

## Stage 3D actual-device QA preparation (2026-07-21)

- Created `qa/mobile-ux-stage3d-device-validation` from main `442d3020d9182cb9042e70b7cd04e0e1d3503ac4` in a separate worktree.
- Production remains healthy and payment-disabled. Staging remains payment-disabled but reports `ai=false`; no Staging `OPENAI_API_KEY` Secret name is configured and no Production Secret was read or copied.
- Actual iPhone Safari and Galaxy Chrome sessions were unavailable, so actual-device, OAuth, keyboard, safe-area, and background-resume checks are `BLOCKED`/`NOT RUN`, not PASS.
- Added the execution checklist and evidence placeholders in `docs/mobile-ux-stage3d-device-qa.md` and `docs/artifacts/mobile-ux-stage3d-device-qa/`. No product code, deployment, environment, authentication, billing, binding, route, or domain was changed.
- Automated regression passed: 130 unit tests, 39 JavaScript syntax checks, and 37 targeted mobile/responsive Playwright tests, with no failures, unrun tests, or skips. The first managed-webServer invocation completed all test bodies but hung during Windows teardown; the unchanged suite exited cleanly with an externally managed local server.
- Stage 3D is not complete and private beta is not approved until both actual devices, provider logins/account isolation, and exactly one Staging AI proposal/application flow pass.

## Stage 3D QA documentation merge and Production verification (2026-07-21)

- PR #22 was squash-merged at approved head `e231899f6e5e0ff278f1a8349aeb45f6bd1b4abe`; main advanced to `4db735a0c1e1d31707f559d91009c5fa673b6022`.
- Production run `29773701977` passed unit, syntax, canonical config, 223/224 release Playwright tests with one existing intentional skip, deploy, initial 3/3 health checks, the exact 120-second overwrite guard, and both-origin 3/3 surveillance. Rollback was skipped and no Workers Builds overwrite recurred.
- Both Production origins remain `environment=production`, `payments=false`, account storage and AI ready, Google/Kakao/Naver configured, Apple hidden, and developer login disabled.
- Staging remains `environment=staging`, `payments=false`, account storage ready, and `ai=false`. No `OPENAI_API_KEY` Secret name is registered. The current guarded workflow does not yet include that name in its validation, temporary secrets file, or post-deploy verification, so it must not be dispatched for AI validation yet.
- Actual iPhone, Galaxy, provider test accounts, and a dedicated Staging OpenAI key remain unavailable or unverified. Stage 3D actual-device QA and private beta approval remain blocked.

## Guarded Staging OpenAI Secret sync (2026-07-21)

- Staging AI remained blocked because `OPENAI_API_KEY` was not part of the guarded Staging Worker Secret delivery path.
- `Staging Deploy` now requires and masks the Staging Environment Secret, includes it in the protected temporary secrets file, verifies its Worker Secret name after deploy, and requires `ai=true` while preserving `payments=false`.
- No Production Secret was queried or copied. No real key registration, Staging deployment, AI call, Production change, or device QA was performed.
- Stage 3D actual-device QA and private beta approval remain blocked.

## Production RUM navigation lifecycle verification (2026-07-20)

- Branch `fix/production-rum-abort-lifecycle` starts from main `2b40962cbb16d6ca318919263387916d51420636` and changes only Playwright diagnostics, its focused unit regression, and the manual verification path in the existing Preview workflow.
- Production evidence shows the document RUM XHR finishes with HTTP 204 before `/index.html` navigates to `/app.html`; the following `resourceType=ping` request is canceled by that committed cross-document navigation, not by CSP or test teardown.
- The helper now accepts that lifecycle only with the exact same-origin POST path, ping resource type, exact Chromium abort reason, a prior 2xx RUM completion for the source document, and a subsequent different main-frame commit. Unrelated request, response, console, and CSP failures remain fatal.
- Unit tests and JavaScript syntax checks pass, and the focused 320x568 Production responsive check passes with two HTTP 204 RUM completions and zero CSP failures. The single manual Production Plan run `29717357116` passed 23 runnable tests with zero failures and zero unrun tests; its one skip is the existing desktop-only mobile-sheet condition. All eight responsive viewports recorded two HTTP 204 RUM completions and zero CSP failures.
- Both Production origins remained `environment=production`, `payments=false`, account storage and AI ready, Google/Kakao/Naver configured, Apple hidden, and developer login disabled in three no-cache checks each. No deploy workflow ran, and 3C audit work was not started in this task.
- Draft PR #20's first Preview run passed unit, syntax, and CI-server Playwright but exposed a first-deploy failure in pinned Wrangler 4.81.0 after asset upload and before workers.dev publication (Cloudflare API code 10007). PR Preview alone now pins current Wrangler 4.112.0, which includes newer `--name` target handling and workers.dev subdomain preflight; no retry or failure ignore was added.
- Production configuration, Worker code, authentication, billing, bindings, routes, domains, and the disabled payment/developer/demo/Apple flags are unchanged.

## Production Cloudflare Analytics CSP hotfix (2026-07-20)

- `fix/production-csp-cloudflare-analytics`를 main `99a2253f25b6bd741124a28064a44d830af656fd`에서 준비해 Production에서 차단된 versioned Cloudflare Web Analytics beacon을 다룬다.
- CSP 변경은 정확한 `/beacon.min.js` source와 trailing-slash version path prefix로 제한한다. Analytics host wildcard나 새 `connect-src` source는 허용하지 않는다.
- 인증·결제·UI·Production 설정·binding·route·custom domain은 변경하지 않았고 모든 Wrangler의 `PAYMENTS_ENABLED=false`를 유지한다.
- unit, syntax, CSP directive 파싱, 명시적 beacon 허용·차단 URL fixture 검증을 통과했다. Draft PR Preview CI를 전체 Playwright 완료의 최종 gate로 사용한다.
- 이 hotfix 병합과 Production 브라우저 검증이 성공할 때까지 3C 감사와 구현은 보류한다.

## 3C 올리·기록 모바일 UX 감사 (2026-07-20)

- PR #20은 squash merge됐고 main `4ba88dfd6319062f4635d100e1ceb45a4a97d324`의 Production workflow `29724706444`가 성공했다. 초기 및 120초 overwrite 감시, 이후 양 origin no-cache 3회 확인 모두 `environment=production`, `payments=false`였고 rollback과 Workers Builds 재발은 없었다.
- `feat/mobile-ux-stage3-ollie-memory`를 최신 main에서 별도 worktree로 만들고 제품 코드를 변경하지 않은 채 올리·기록 탭을 감사했다.
- 합성 데이터로 320×568, 360×800, 375×812, 390×844, 430×932, 768×1024, 1440×900 before 증적을 만들었다. 전 viewport 가로 overflow는 0px였고 기존 mate·records·responsive Playwright 13개가 통과했다.
- 올리 탭에는 현재 대화 CTA가 없어 정책상 주 진입점과 불일치한다. 기록 탭은 대화 카드가 회고보다 먼저 나오며 저장 CTA는 모든 감사 viewport의 첫 화면 밖이다.
- 권장 방향은 4탭을 유지하고, 올리 탭은 상태/인사 → 대화 primary → 관계 요약 → 성장 공개, 기록 탭은 감정 → 한 장면 → 선택 입력 → 저장 → 대화 요약 → 과거/인사이트 공개 순서로 정리하는 것이다.
- selector, `omwCompanionState`, `omwCompanionEvents`, `omwExecutionState.dailyMemories`, account scope와 서버 동기화 형식은 유지해야 한다. 실제 모바일 키보드·safe-area 동작은 실기기 QA 전까지 `Unknown`이다.
- 감사 문서: `docs/mobile-ux-stage3-ollie-memory-audit.md`. 3C 제품 구현과 구현 PR은 시작하지 않았다.
- 다음 단일 작업: 감사 문서의 정보 구조·초점 정책·실기기 QA 계획을 승인한 뒤 별도 구현 단계로 진행한다.

## 3C 올리·기록 모바일 UX 구현 (2026-07-20)

- 브랜치 `feat/mobile-ux-stage3-ollie-memory`에서 감사 커밋 `1174c20a00bbd83d6459555c453391362bd67221`을 유지한 채 제품 구현을 진행했다.
- 올리 탭은 상태/인사 → 대화 primary → 쓰다듬기 secondary → 관계 요약 → 성장/여정 점진 공개로 단순화했다. 기록 탭은 감정 → 한 장면 → 선택 입력 → 저장 → 조건부 실제 대화 요약 → 과거 기록 순서로 재구성했다.
- 기존 ID·selector와 저장 키/schema, 계정 격리, 서버 동기화, XP 중복 방지, Today/Plan 계약을 유지했다. 대화 sheet는 닫기 버튼 초기 초점과 실행 CTA 복원을 Chromium·iPhone WebKit에서 검증했다.
- 검증: unit 130 passed, JavaScript syntax 39개 통과, 3C 전용 24 passed, 전체 Playwright 223 passed / 0 failed / 0 did not run / 기존 의도적 1 skipped. 새 skip·assertion 약화·오류 ignore는 없다.
- 증적: `docs/artifacts/mobile-ux-stage3-ollie-memory/after`에 7개 viewport의 올리·기록 PNG 14개를 생성했다. after 총 4,547,170 bytes, 최대 694,930 bytes이며 합성 데이터만 포함한다.
- 원본 올리 PNG 4개 3,492,093 bytes의 WebP/fallback 최적화는 시각·캐시 회귀를 충분히 검증할 별도 성능 작업으로 보류했다.
- 실제 iPhone Safari·Galaxy Chrome의 키보드·safe-area·주소창 변화 검증은 `Unknown`이며 3D 실기기 QA 항목으로 남긴다.
- 인증·OAuth·결제·무료 체험·Worker/CSP·Production config/workflow·Secret·KV/D1·route·custom domain과 `PAYMENTS_ENABLED=false`는 변경하지 않았다. Production 배포, merge, 3D 시작은 수행하지 않는다.
- Draft PR #21을 생성했다. 구현 head `90b6bfbdeeb0b8b25722a40a7dfb46d7c82a59c6`의 PR Preview run `29735493908`은 unit, syntax, CI server Playwright, Preview deploy/readiness/Playwright와 config cleanup을 통과했으며 Preview는 `environment=preview`, `payments=false`다.

## 3D 실기기 beta blocker 수정 준비 (2026-07-21)

- iPhone 15와 Galaxy Chrome 수동 QA에서 AI 결과 헤더 overflow, Plan CTA의 검은 배경, 전체 계획 날짜 sheet/tabbar 중첩, 올리 성장 여정의 복귀 경로 부재, 로그아웃 잔류, 최초 로그인/회원가입 진입 불명확, 홈 방문 후 기본 계획으로 보이는 문제를 확인했다.
- 가장 큰 계획 무결성 원인은 첫 화면의 로컬 미리보기가 실제 생성 없이 `omwExecutionPlan`을 저장하던 동작과, 새 AI 계획이 이전 목표의 실행 상태 `planText`를 재사용하던 결합이었다. 미리보기는 더 이상 저장하지 않고, 실행 상태는 현재 목표의 schedule key가 일치할 때만 재사용한다.
- 목표 템플릿의 현재 상태·가용 시간·기존 루틴을 실제 AI 요청에 포함한다. 비시험 목표에 시험 전용 `오답 정리`·LC·RC 문구가 섞인 응답은 적용하지 않으며, 긴 planning style은 서버와 화면에서 짧은 유형명으로 제한한다.
- Plan sheet는 모바일에서 body에 장착해 실제 viewport와 tabbar를 기준으로 배치하고 초점·닫기 복원을 유지한다. 앱/올리 복귀, 회원의 저장 계획 CTA, 익명 목표 초안 보존 로그인/회원가입, 로그아웃 후 첫 화면 이동을 추가했다.
- Kakao iPhone 간편로그인 오류는 Kakao 계정 화면이 iCloud Private Relay/VPN 네트워크 정보를 거부한 외부 단계로 확인했다. 앱 callback·Secret·OAuth 설정은 변경하지 않았다.
- 검증: unit 142 passed, 전체 JavaScript syntax 41 files passed. 변경 관련 mobile Chromium 10 passed, iPhone WebKit 10 passed. 전체 Playwright 240개 동시 실행은 로컬 Windows의 10분 제한에서 135개까지 진행된 뒤 종료됐고, 그 과정의 desktop auth navigation/context teardown timeout 3건은 같은 테스트를 workers=1로 단독 실행해 3 passed를 확인했다. 제품 assertion 실패는 없었으며 PR CI가 전체 suite의 최종 gate다.
- Draft PR #24의 첫 CI run `29797572235`에서 768px tablet만 날짜 sheet가 tabbar 아래로 80px가량 내려가는 동일 회귀를 검출했다. sheet portal 범위를 768px까지 확장하고 tablet tabbar의 실제 78px clearance에 맞췄으며, 해당 테스트 1 passed와 mobile Chromium·iPhone WebKit·tablet Chromium Plan spec 12 passed를 확인했다. assertion·retry·ignore는 변경하지 않았다.
- 인증 제공자 설정, 결제·원장, Secret, KV/D1, route, custom domain, Production workflow/config와 `PAYMENTS_ENABLED=false`는 변경하지 않았다. Production 배포와 실제 AI 호출은 수행하지 않았다.

## 로그인 전 AI 계획 미리보기 전환 (2026-07-21)

- 첫 목표 설계 CTA를 `AI 계획 미리보기 만들기`로 바꾸고, 비회원에게 입력한 목표·현재 상태·가용 시간·루틴을 사용하는 실제 AI 결과 중 첫 행동, 첫 주 3개 항목, 오늘 일정 1개만 먼저 보여 주도록 준비했다.
- 전체 일정·저장·24시간 무료 체험은 미리보기를 확인한 뒤 `로그인·회원가입하고 전체 계획 보기`를 선택한 경우에만 이어진다. 로그인 복귀 시 입력과 미리보기를 복원하고, 명시적으로 무료 체험 전체 계획을 생성한 뒤에만 회원 계획을 저장한다.
- 비회원 API는 Cloudflare rate limiter, Staging/Production `OPENAI_API_KEY`, `USERS_KV`, 충분한 길이의 `SESSION_SECRET`, Cloudflare client identity가 모두 있어야 열리며, 비식별 HMAC key와 부분 미리보기만 24시간 보관한다. 같은 actor·같은 입력은 캐시를 재사용하고 다른 입력의 재호출은 24시간 차단한다.
- 기존 회원용 `/api/ai/goal-plan`의 인증, trial, credit reservation/commit, 계획 1개 제한 계약은 변경하지 않았다. 전체 계획을 비회원 응답이나 브라우저 저장소에 미리 저장하지 않는다.
- 검증: unit 144 passed, JavaScript syntax 42개 통과, mobile Chromium·iPhone WebKit 온보딩 4 passed. 실제 OpenAI 호출, Staging/Production 배포, 실기기 재검증은 이번 변경에서 `NOT RUN`이다.

## Pricing confirmation lifecycle 동기화 (2026-07-21)

- Preview desktop pricing 회귀에서 dialog가 닫힌 뒤 shared confirmation promise의 `finally` 정리가 끝나기 전에 재클릭되거나, dialog close 직후 billing-auth 완료 전에 테스트가 결과를 읽는 비동기 경쟁을 확인했다.
- dialog `close` handler가 resolve보다 먼저 shared promise를 해제하도록 하고, 테스트는 sleep 없이 billing-auth 호출 수가 정확히 1이 되는 완료 조건을 기다린 뒤 기존 method·success/fail URL assertion을 그대로 수행한다.
- 검증: 실패 테스트 desktop/mobile Chromium/iPhone WebKit 3 passed, mobile Chromium·iPhone WebKit pricing 전체 16 passed, unit 144 passed, JavaScript syntax 42개 통과. retry·sleep·skip·fixme·ignore와 결제 정책 변경은 없다.

## 온보딩 목표 확인·로그인 취소 복귀 (2026-07-21)

- 목표 카테고리는 더 이상 예시 목표·루틴을 자동 확정하거나 다음 단계로 자동 이동하지 않는다. 카테고리는 `aria-pressed` 선택 상태와 도움말·placeholder·최대 3개 추천만 바꾸며, 추천을 직접 고르거나 목표를 입력한 뒤 `다음 단계`를 명시적으로 눌러야 진행한다.
- 익명 AI 미리보기에서 시작한 전체 계획 로그인에만 10분 유효한 same-origin `sessionStorage` auth intent를 둔다. callback 취소·실패와 provider 화면의 browser back은 목표 초안·부분 미리보기를 유지한 로그인 공급자 chooser로 돌아오며, 다른 provider는 사용자가 직접 선택한다.
- chooser의 명시적 닫기는 기존 AI 미리보기로 복귀하고 intent를 정리한다. OAuth 성공은 초안·미리보기와 회원 UI만 복원하며, 전체 계획 API는 사용자가 후속 CTA를 눌렀을 때만 호출한다.
- OAuth 서버 state 검증·callback URL, 익명 rate/HMAC/24시간 정책, 회원 trial·credit·Free 계획 제한, 결제·Production workflow/config·Secret·KV/D1·route·domain과 `PAYMENTS_ENABLED=false`는 변경하지 않았다.
- 검증: unit 144 passed, JavaScript syntax 42개 통과, 온보딩은 desktop/mobile Chromium/iPhone WebKit/tablet Chromium 각 8 passed, 정확한 320×568·390×844·430×932·768×1024 responsive 4 passed다. 병렬 대형 묶음에서 발생한 기존 mobile 계정·pricing 및 WebKit 자원 timeout은 workers=1 관련 테스트 12 passed로 확인했으며 retry·sleep·skip·fixme·ignore는 추가하지 않았다.

## 앱 메뉴의 앱 구경 진입 정합성 (2026-07-22)

- 앱 메뉴의 `서비스 소개 보기`를 목적이 명확한 `앱 구경하기`로 바꾸고, 홈페이지 첫 화면이 아니라 기존 앱 기능 소개 화면 `index.html#appTour`로 직접 연결했다.
- desktop Chromium, mobile Chromium, iPhone WebKit, tablet Chromium에서 메뉴 클릭, URL, 앱 구경 화면 표시, 목표 설계 화면 비표시를 검증해 4/4 통과했다.
- 로그인·계획·AI·결제·Worker·Production 설정은 변경하지 않았다.

## 계획 생성·검토·실행 UX 통합 (2026-07-22)

- 목표 설계를 목표, 자료·일정, 계획 초안의 3단계로 정리하고 자료 유무·범위, 현재 진도, 가능한 요일·시간, 제외 일정, 선호 시간과 계획 성향을 AI 입력 및 초안 검증에 연결했다.
- AI 계획 항목을 `ACTION`, `REVIEW`, `TIP`, `SYSTEM_RULE`로 구분한다. 첫 7일은 요일별 행동과 근거를 먼저 검토하며, 휴식일 행동·가능 시간 초과·자료 미반영·목표 도메인 혼입은 활성화 전에 거부한다.
- 익명 응답은 부분 미리보기와 24시간 초안 ID만 반환한다. 전체 초안은 Worker 저장소에만 두며 로그인 후 같은 초안을 추가 AI 호출·크레딧 차감 없이 claim하고, 사용자가 명시적으로 저장한 뒤에만 회원 실행 계획으로 전환한다.
- Today는 첫 미완료 행동과 직접 수정을 우선하고 TIP·REVIEW를 별도 정보로 표시하며 SYSTEM_RULE은 일반 일정에서 숨긴다. Plan은 계획 기준, 주간·전체 일정 전환, 개별 일정 편집, AI 조정, 직접 편집, 적용 전 비교와 1회 실행 취소를 제공한다.
- TaskEditSheet는 내용·날짜·시간·예상 시간·분량·완료 기준과 이 일정만·같은 반복 일정의 남은 회차·남은 계획 전체 조정 진입을 구분한다. 날짜 이동과 오늘만 건너뛰기는 완료 기록을 보존하고, 반복 범위 편집은 영향 개수를 먼저 확인한 뒤에만 적용한다. PlanAdjustSheet는 오늘·이번 주·남은 계획 전체 범위를 AI 미리보기 또는 범위 내 개별 직접 편집에 연결한다.
- 기존 실행 계획과 진행 기록은 `appStateVersion=4`에서 보존하며, 새 항목 필드와 편집 이력이 없는 데이터는 읽을 때 안전한 기본값으로 보완한다. 완료 기록은 직접 편집과 AI 제안 생성만으로 변경하지 않는다.
- 인증·결제·Production workflow/config·Secret·KV/D1·route·domain은 변경하지 않았고 `PAYMENTS_ENABLED=false` 정책을 유지한다. 실제 AI 호출과 배포는 이 작업에서 수행하지 않는다.
- 검증: unit 146 passed, JavaScript syntax 42 files passed, 온보딩 desktop/mobile Chromium 16 passed와 iPhone WebKit 8 passed, 최신 Today·Plan 전체 관련 회귀는 desktop Chromium·mobile Chromium·iPhone WebKit 단일 워커에서 35 passed/기존 데스크톱의 모바일 sheet 조건 1 skipped다. 저장 복구 10 passed, 320×568·390×844·430×932·768×1024 responsive 4 passed다. 새 retry·sleep·skip·fixme·오류 ignore는 추가하지 않았다.

## 계획 경험 P0 인수 감사 (2026-07-22)

- 초기 15개 변경 파일의 전체 diff를 독립 검토하고 worktree 밖에 patch로 보존했다. 감사 중 typed plan 검증, 중복 stable task key, 완료 기록 보존, schema-on-read의 즉시 write-back, 동적 HTML 출력, 중복 submit, 익명 draft claim 경계를 P0 범위에서 보완했으며 P1 기능은 추가하지 않았다.
- 익명 전체 draft는 module-scope 메모리가 아니라 기존 `USERS_KV`에 절대 만료 시각 기준 24시간 저장한다. UUID draft ID와 원래 브라우저에만 주는 HttpOnly capability, 로그인 세션을 모두 요구하고, 동일 계정 재시도는 멱등 처리하며 다른 계정·만료·누락 draft를 거부한다.
- 다만 Workers KV에는 cross-isolate compare-and-set 또는 transaction이 없고 현재 draft 단위 잠금도 isolate 내부에서만 유효하다. 서로 다른 isolate의 동시 claim을 원자적으로 한 계정에 제한하려면 Durable Object 또는 D1 transactional table과 새 binding/config가 필요하므로 현재 상태는 배포 `NO-GO`다. 이번 감사에서는 Production binding·migration·config를 변경하지 않았다.
- 익명 미리보기 뒤 목표 입력을 수정해도 24시간 actor cache와 원본 서버 draft 때문에 수정 내용이 전체 draft schedule에 반영되지 않을 수 있다. claim은 추가 AI 호출·크레딧 차감 없이 원본 draft를 확정하므로, 명시적인 draft patch 계약 또는 새 draft 생성 정책이 정해질 때까지 이 흐름도 배포 차단 항목이다.
- 로컬 프로세스와 `.dev.vars`에 `OPENAI_API_KEY`가 없어 실제 OpenAI 호출은 `NOT RUN`이다. Production Secret을 조회하거나 키를 요청·기록하지 않았고, 구조화 입력·출력·timeout·잘못된 JSON·누락 필드·분야 혼입·시간/요일/자료/완료 기록 계약은 mock 기반 단위 테스트로 검증했다.
- 최종 검증은 unit 155/155, JavaScript syntax 42/42, responsive 320–1440px 12/12다. 관련 E2E의 desktop/mobile 구간은 최종 코드에서 모두 통과했고, 병렬 대형 묶음의 iPhone WebKit에서 서로 무관한 click·mock response·전체 test timeout 3건이 발생했다. 같은 3건은 단일 worker에서 3/3, iPhone 관련 전체는 33/33 통과해 로컬 WebKit 자원 경합으로 분류했다. 이후 정상 v3 상태의 원문 read·명시적 v4 write·완료/일기/진행률/확장 필드 보존 fixture도 세 엔진에서 3/3 통과했다. 엔진별 최종 합계는 101 passed와 기존 데스크톱 모바일-sheet 조건 1 skipped다. 대표 9개 화면은 desktop/mobile 각 1장씩 worktree 밖에 캡처했고, 가로 overflow·콘솔 오류·색상만으로 구분되는 상태·44px 닫기 버튼과 sheet 초점 복귀를 확인했다.
- Production workflow/config, OAuth·Secret·KV/D1·route·domain, 인증·결제 코드와 모든 Wrangler의 `PAYMENTS_ENABLED=false`, `ALLOW_DEV_LOGIN=false`, `ALLOW_DEMO_BILLING=false`, `APPLE_LOGIN_VISIBLE=false`는 변경하지 않았다. commit, push, PR, Staging/Production deploy는 수행하지 않았다.

## 계획 경험 P0.1 일관성 보완 (2026-07-23)

- P0 감사의 배포 차단 결함은 Workers KV와 module-scope 잠금만으로는 익명 초안 claim의 cross-isolate 원자성을 보장할 수 없고, 사용자가 초안 조건을 바꾼 뒤에도 수정된 metadata와 이전 AI schedule이 함께 저장될 수 있다는 점이었다.
- 익명 전체 초안의 단일 source of truth를 SQLite-backed `GuestPlanDraftObject`로 옮겼다. 각 UUID draft는 `GUEST_PLAN_DRAFTS.idFromName(draftId)`로 같은 객체에 라우팅되며, claim·revision begin/commit은 Durable Object storage transaction의 read-check-write로 직렬화된다. binding이 없으면 서버는 명시적으로 실패하고 KV나 module-scope 메모리로 fallback하지 않는다.
- claim은 capability, 만료, pending generation, expected revision/input hash, active plan/input hash를 함께 확인한다. 최초 성공자가 `claimedBy`와 stable `claimPlanId`를 확정하고, 같은 계정의 재시도는 같은 계획을 반환하며 다른 계정은 거부한다. 회원 저장 실패 시 초안을 삭제하지 않고 같은 계정이 같은 `claimPlanId`로 idempotent upsert를 재시도한다.
- revision은 `READY → GENERATING(pendingGeneration) → READY(next revision)`으로 진행한다. OpenAI 호출은 transaction 밖에서 수행하고, 검증된 전체 계획만 active input·input hash·plan·preview와 함께 원자적으로 교체한다. AI/JSON/validation 실패 시 pending만 정리하고 이전 active revision을 그대로 유지한다.
- 입력은 서버에서 canonical normalize한 뒤 input schema, prompt, output schema version을 포함해 SHA-256으로 식별한다. actor와 input hash는 서버 HMAC으로 122-bit UUIDv4 형태의 draft ID에 안정적으로 매핑되어 KV 전파 전의 동시 최초 요청도 같은 Durable Object로 모인다. KV actor cache는 전체 초안이나 schedule을 저장하지 않고 actor/input hash, UUID, 버전, 만료 시각만 보관하며 같은 actor의 다른 입력에는 이전 schedule을 반환하지 않는다.
- TTL은 최초 생성 시점부터 절대 24시간이며 조회·revision·claim으로 연장되지 않는다. 모든 요청에서 만료를 재검사하고 410을 반환하며 Durable Object alarm이 만료 데이터를 정리한다.
- 클라이언트는 `activeDraftInput`과 `pendingDraftInput`을 분리한다. 입력 변경은 명시적인 “수정한 조건으로 계획 다시 만들기” 전에는 active plan을 바꾸지 않으며 저장/claim을 막는다. 성공 시 서버 revision을 함께 교체하고, 실패 시 기존 계획을 보존하며, 사용자는 수정 내용을 버릴 수 있다.
- `wrangler.jsonc`, Preview, Staging, Production config에 `GUEST_PLAN_DRAFTS` binding과 `guest-plan-drafts-v1`의 `new_sqlite_classes` migration을 추가했다. 기존 KV, rate limiter, cron, route/domain, 인증·결제 설정과 모든 안전 플래그는 유지했다. 실제 resource 생성과 deploy는 수행하지 않았다.
- Staging 인수에는 Durable Object migration/binding 적용, `USERS_KV`, `AI_RATE_LIMITER`, Staging 전용 `OPENAI_API_KEY`·`SESSION_SECRET`, OAuth provider secret이 필요하다. 자료 없는 운동, 교재/진도 영어, 불가능한 시간 조건, 제외 요일/휴식, AI revision, 실제 OAuth claim, 새로고침 복원, AI 호출·크레딧 무증가를 확인해야 한다.
- 로컬 환경에는 `OPENAI_API_KEY`가 없어 실제 OpenAI 호출은 `NOT RUN`이다. 실제 OAuth 로그인·claim과 Cloudflare SQLite Durable Object runtime 검증도 `NOT RUN`이며 mock/fixture 검증 결과를 실제 Staging 인수 완료로 기록하지 않는다.

## 계획 경험 P0.1 Git 고정 및 로컬 인수 결과 (2026-07-23)

- 작업 전 HEAD `dadd9b3ad738250ab195ce827761004b5545ae7e`의 tracked 21개와 untracked 4개 변경을 검토하고, untracked를 포함한 전체 상태를 worktree 밖 patch로 추가 보존했다. 네 신규 파일은 누락 없이 backend 커밋에 포함됐다.
- 최종 코드 리뷰에서 Worker 종료 뒤 `GENERATING` 상태가 절대 TTL까지 고착될 수 있는 결함을 발견해 90초 generation lease와 transaction 기반 stale recovery를 추가했다. 최초 생성 중단은 안전하게 재시작하고, revision 중단은 기존 active plan/input을 복원한다. revision commit은 generation token·input hash와 함께 idempotency key도 일치해야 한다.
- 로컬 커밋은 backend/typed plan·Durable Object 묶음과 app/onboarding·Today·Plan 묶음으로 분리했다. 각 커밋 뒤 관련 unit·syntax를 확인했고, 테스트 fixture가 production 모듈에 포함되거나 신규 파일이 누락되지 않았다.
- 캐시된 workflow 고정 버전 Wrangler 4.112.0(default/Preview)과 4.81.0(Staging/Production)의 `deploy --dry-run`을 사용했다. 네 config 모두 bundle을 만들고 `GuestPlanDraftObject`, `GUEST_PLAN_DRAFTS`, SQLite migration과 `PAYMENTS_ENABLED=false`를 인식했으며 실제 upload/deploy는 없었다.
- 실제 Miniflare/workerd SQLite Durable Object smoke는 로컬 runtime이 첫 요청 전에 시작되지 않아 `BLOCKED / NOT RUN`이다. 메모리 fixture와 bundle 성공을 실제 SQLite 재시작 복원 성공으로 대체하지 않는다.
- detached clean worktree에서 기존 `node_modules`를 공유하지 않고 `npm ci`를 실행했다. unit은 174/174, tracked JavaScript syntax는 46/46, `git diff --check`와 Wrangler 네 config dry-run은 통과했다. responsive는 12/12 통과했다.
- Playwright 내장 `webServer`는 Windows 종료 단계에서 마지막 테스트 뒤 프로세스가 정체됐다. 별도 PID의 local server와 `E2E_BASE_URL`로 분리하자 단일 mobile 회귀가 1/1 통과하고 서버도 정상 종료됐다. P0 관련 desktop/mobile/iPhone 묶음은 106 passed, 기존 desktop 모바일-sheet 조건 1 skipped, desktop OAuth chooser bootstrap 환경 timeout 1 failed였다. 같은 시나리오는 앞선 desktop run과 이번 mobile/iPhone에서 통과했고 제품 assertion·console 오류는 없었으나 실패를 재실행으로 덮지 않았으므로 clean 전체 E2E는 완전 PASS로 기록하지 않는다.
- 저장소 workflow 감사 결과 feature branch push 자체는 deploy workflow를 시작하지 않지만 Draft PR의 `pull_request` 이벤트는 Preview Worker를 실제 배포하고 SQLite migration config를 적용한다. 외부 Cloudflare Workers Git integration 활성 여부는 저장소만으로 확인할 수 없다. 따라서 push와 Draft PR은 모두 보류하고 로컬 커밋까지만 고정했다.
- 실제 OpenAI 호출, 실제 OAuth 로그인/claim, remote Durable Object migration, Staging/Production 배포는 모두 `NOT RUN`이다. Staging과 Production은 계속 `NO-GO`이며, Staging에서 SQLite binding/migration·실제 AI·OAuth claim·새로고침 복원을 인수하고 clean E2E 환경 timeout을 해소하기 전에는 merge 또는 배포하지 않는다.

## P0.2 Staging guest AI readiness hotfix (2026-07-23)

- Phase A 감사에서 Staging raw config와 generated config에 `AI_RATE_LIMITER`가 없다는 배포 차단 결함을 확인했다. 당시 `/api/health`는 `OPENAI_API_KEY`만 있으면 `ai=true`가 될 수 있었지만 실제 guest preview와 revision API는 limiter 누락으로 503을 반환할 수 있었다.
- `wrangler.staging.jsonc`에 기존 Preview·Production과 같은 5회/60초 정책의 `AI_RATE_LIMITER` 구조와 원격 배포가 불가능한 `0` namespace placeholder를 추가했다. 실제 Staging namespace는 기존 KV/D1 resource identifier convention에 맞춰 GitHub Environment `staging`의 `CLOUDFLARE_STAGING_AI_RATE_LIMITER_NAMESPACE_ID` Secret으로만 주입한다.
- config generator는 Staging namespace가 양의 정수이고 repository에 기록된 Preview·Production namespace와 다를 때만 generated config를 만든다. 원격 리소스가 실제로 격리됐는지는 관리자 확인 전까지 `NOT VERIFIED`다.
- Staging workflow는 generated config의 필수 bindings, 안전 flag, Durable Object migration과 canonical rate-limit 계약을 구조적으로 검증하고 Wrangler 4.81.0 dry-run을 통과한 뒤에만 remote D1 migration과 Worker deploy 단계로 진행한다.
- health와 guest preview/revision은 `OPENAI_API_KEY`, 유효한 `SESSION_SECRET`, `USERS_KV`, `AI_RATE_LIMITER`, `GUEST_PLAN_DRAFTS`를 확인하는 같은 readiness helper를 사용한다. 공개 health 응답은 기존 service boolean만 반환하며 provider 호출이나 limiter token 소비를 하지 않는다.
- raw/generated config, namespace 입력 실패, required binding 누락·중복, preflight 순서, health readiness 및 API fail-closed 일관성 회귀 테스트를 추가했다. 신규 release candidate SHA는 이 hotfix 커밋 후 별도로 기록한다.
- 실제 Staging binding/migration, OpenAI 호출, OAuth 로그인·claim은 모두 `NOT RUN`이다. 외부 Git integration, GitHub Environment Secret 준비, OAuth callback, 원격 리소스 격리와 rollback version은 관리자 확인이 필요하며 Production readiness는 계속 `NO-GO`다.

## P0.3 AI Contract Hardening (2026-07-23)

- Staging deployment `36ce1c0a-f9c0-489d-ab15-45aff707c47c`에서 SQLite Durable Object 배포와 익명 draft 생성·claim·reload 복원은 성공했다. 실제 OpenAI 인수 5회 중 자료 없는 운동 목표, 달성 시간이 부족한 목표, 영어 초안 revision의 3회가 응답 해석 실패했고 나머지 2회만 성공했다.
- 기존 generation과 revision은 이미 Responses API의 strict `json_schema`를 요청했지만, 각각 별도 parser가 `response.status`, `incomplete_details`, refusal, parsed output을 확인하지 않고 `output_text`를 바로 `JSON.parse`했다. 따라서 max token으로 잘린 부분 JSON, refusal, message 누락, schema/domain 거부가 일반 해석 실패로 합쳐질 수 있었다.
- generation과 revision을 하나의 Structured Outputs envelope parser로 통합했다. HTTP → response status → incomplete reason → output/message/content type → refusal → parsed output 또는 정확한 JSON text → local schema → domain 순서로 검증하며, output 배열의 첫 항목을 message로 가정하지 않는다. parsed output이 있으면 text를 다시 파싱하지 않고 markdown fence나 JSON substring 추출 fallback도 사용하지 않는다.
- 오류는 `AI_PROVIDER_TIMEOUT`, `AI_PROVIDER_RATE_LIMITED`, `AI_PROVIDER_UNAVAILABLE`, `AI_OUTPUT_INCOMPLETE_MAX_TOKENS`, `AI_OUTPUT_INCOMPLETE_FILTER`, `AI_OUTPUT_REFUSED`, `AI_OUTPUT_MESSAGE_MISSING`, `AI_OUTPUT_PARSE_FAILED`, `AI_OUTPUT_SCHEMA_INVALID`, `AI_OUTPUT_DOMAIN_INVALID`로 분리했다. 공개 응답은 안전한 code·retryable만 제공하고, 로그에는 correlation/provider request ID, model, status/reason, output/content type, output token·문자 수, schema path/rule, domain code, latency, retry count만 기록한다.
- generation 3,000과 revision 2,800의 `max_output_tokens`는 과거 실패 응답의 status·usage 근거가 없어 임의로 올리지 않았다. 새 안전 로그로 실제 truncation 여부를 먼저 확인하며, 자동 retry도 추가하지 않았다. 기존 credit reservation은 성공 시에만 commit되고 실패 시 release되며, 같은 request ID의 성공·진행 중·release 후 재요청은 추가 provider 호출과 credit을 만들지 않는다.
- revision 실패는 Durable Object의 pending generation만 정리하고 이전 active input·plan·revision·input hash를 유지한다. 클라이언트는 pending input과 저장 CTA를 유지하며 “수정한 조건으로 계획을 다시 만들지 못했어요. 기존 계획은 그대로 유지했어요.”를 표시한다.
- Staging workflow는 exact 40자리 입력 SHA와 checkout 결과를 비교한다. generated config 검증 뒤 Wrangler `4.81.0 deploy --dry-run`으로 bundle을 만들고 `GUEST_PLAN_DRAFTS`와 `AI_RATE_LIMITER` 인식을 확인한 뒤에만 원격 D1 migration과 Worker deploy로 진행한다. 로컬 fixture generated config dry-run은 두 binding과 안전 flag를 인식해 성공했으며 실제 원격 mutation은 없었다.
- 로컬 검증은 전체 unit 198/198, 현재 변경을 포함한 JavaScript syntax 49/49, Structured Outputs·credit/idempotency·Durable Object·workflow fixture와 desktop/mobile Chromium·iPhone WebKit의 revision 실패 보존 시나리오 3/3을 통과했다. Playwright 내장 webServer 종료 정체는 별도 PID server와 `E2E_BASE_URL`로 분리해 테스트 결과와 구분했다. retry·sleep·skip·fixme·오류 ignore는 추가하지 않았다.
- 이번 단계에서 실제 OpenAI 재호출, OAuth A/B, 64개 원격 동시 claim, Staging 재배포, Preview/Production 배포는 모두 `NOT RUN`이다. OAuth·원격 동시성·실기기 mobile은 미완료이며 새 release candidate의 Staging 재인수가 성공할 때까지 Production은 `NO-GO`다.

## P0.3 Staging revalidation (2026-07-23)

- Release candidate `a1fe5c50ffba70236fe49fd3e0d5de4f5d365354`를 feature branch에 일반 fast-forward push하고 새 `Staging Deploy` run `30003740625`로 배포했다. exact checkout, generated config 검증, Wrangler 4.81.0 dry-run과 필수 Durable Object/rate-limit binding 확인이 원격 D1 migration과 Worker deploy보다 먼저 성공했다.
- 배포 후 health는 `environment=staging`, `payments=false`, `accountStorage=true`, `ai=true`였고 Google은 configured, developer login은 disabled, Apple은 hidden 상태였다. Production workflow/config와 Production resource는 변경하거나 조회하지 않았다.
- 첫 실제 provider generation은 1회만 실행했으며 HTTP 502와 `AI_OUTPUT_INCOMPLETE_MAX_TOKENS`로 종료됐다. 일반 parse failure로 합쳐지지 않고 `incomplete_details.reason=max_output_tokens` taxonomy로 분리됐지만 실제 generation 성공 조건을 충족하지 못했으므로 Staging은 `NO-GO`다.
- 실패를 재시도나 다른 시나리오로 덮지 않았다. 나머지 OpenAI 시나리오, OAuth A/B, 403/409/412, 64개 동시 claim, desktop/mobile 인수는 `NOT RUN`이다. 공개 API는 성공 응답의 provider request ID·output token 수를 노출하지 않으므로 해당 성공 telemetry도 이번 실행에서 확인하지 않았다.
- 오류 후 Worker health는 계속 정상이고 `payments=false`가 유지됐다. rollback은 수행하지 않았으며, Preview·Production 배포와 PR 생성도 수행하지 않았다. 다음 RC는 실제 schema를 완결할 수 있는 출력 예산 또는 더 작은 structured contract를 근거 기반으로 조정한 뒤 같은 단일-call 정책으로 재검증해야 한다.

## P0.4 Output Budget and Contract Compaction (2026-07-23)

- P0.3 Staging의 실제 실패는 generation `max_output_tokens=3000`에서 응답이 `incomplete`와 `reason=max_output_tokens`로 끝난 것이었다. 당시 계약은 AI가 첫 7일을 만들면서도 `firstAction`, `weekPlan`, `dashboard`, `todaySchedule`, `firstWeekSchedule`을 중복 반환하고, 각 일정마다 서버 소유 `planId`, task ID, `status`, `scheduledAt`, `recurrenceGroupId`까지 반복 생성하도록 해 출력 예산을 소모했다.
- 실제 제품 구조는 Architecture A다. AI는 요약·실현 가능성·단계·최대 14개 task template·정확히 7일의 template 참조·점검 규칙만 반환한다. 서버가 stable task ID, plan ID, 상태, 반복 그룹을 결정적으로 보강하고, 기존 클라이언트 scheduler가 첫 7일 패턴을 목표 전체 기간으로 확장한다. AI가 전체 30~90일 일정을 직접 반환하거나 제품 일정 수를 줄이지 않는다.
- generation schema는 `goal-plan-blueprint.v2`, prompt는 `goal-plan.prompt.v2`, revision schema는 `plan-revision-blueprint.v2`, prompt는 `plan-revision.prompt.v2`, budget은 `ai-output-budget.v2`로 올렸다. guest input hash와 cache record에 schema·prompt·budget version을 모두 포함해 이전 actor cache를 재사용하지 않는다.
- generation은 6,000 tokens, revision은 4,500 tokens로 분리했고 모델은 `gpt-5.4-mini`로 유지했다. 두 요청 모두 구조 변환에 불필요한 reasoning token을 줄이기 위해 `reasoning.effort=none`, `verbosity=low`를 명시했다. 자동 retry, 부분 JSON 복구, markdown fence 복구, partial plan 저장은 추가하지 않았다.
- 최대 fixture는 generation 4,624 bytes·3,360 characters·35 day-item references, revision 2,783 bytes·1,977 characters·35 references다. 저장소에 tokenizer dependency가 없어 문자 수를 정확한 token 수로 표현하지 않는다. 대신 schema/domain의 item 상한과 generation 48,000 bytes·revision 40,000 bytes의 parsed payload 상한을 독립적으로 강제한다. 실제 token headroom은 다음 Staging 단일 진단 호출의 `usage.output_tokens`로만 판정한다.
- generation과 revision은 각각 bounded output 계약을 가지며 `maxItems`와 동일한 domain 상한을 함께 검증한다. 서버 소유 필드는 AI schema에서 제거했고, 최종 호환 필드는 순수 enrichment 함수가 생성한다. 회원 계획에는 서버가 요청별 UUID plan ID를 부여해 같은 목표 문자열을 사용하는 서로 다른 계정의 stable task key가 충돌하지 않게 했다.
- 안전 로그에는 correlation/provider request ID, model, configured max output, response/incomplete 상태, output/reasoning tokens, output 문자 수, parsed payload bytes, parsed item count, latency, error category만 포함한다. usage가 없으면 `unknown`이며 prompt·목표·자료명·원문 응답·계정·capability·Secret은 기록하지 않는다. 공개 응답에서는 usage·request ID·diagnostics를 제거한다.
- 기존 incomplete/refusal/parse/schema/domain taxonomy와 credit reservation·idempotency·revision 원본 보존 계약은 유지했다. generation 실패는 입력을, revision 실패는 기존 계획을 그대로 보존하며, 실패 응답을 성공 계획과 병합하거나 commit하지 않는다.
- 로컬 fixture·unit·syntax·Playwright·workflow·Wrangler dry-run 검증만 수행했다. 실제 OpenAI 호출, OAuth, remote migration, Staging/Preview/Production 배포는 모두 `NOT RUN`이다. 새 RC를 Staging에 재배포한 뒤 Worker tail을 먼저 연결하고, 자료 없는 운동 목표를 정확히 한 번 생성해 `completed`, validation 성공, provider 1회, parse/schema 오류 0, 실제 output token headroom을 확인하기 전까지 Staging과 Production은 `NO-GO`다.

## P0.4 Staging single diagnostic (2026-07-24)

- Release candidate `0e6f7d3382fb213f92f0b3395811772a059904c0`를 feature branch에 일반 fast-forward push하고 `Staging Deploy` run `30029591339`로 exact SHA를 배포했다. 원격 workflow blob과 로컬 RC가 일치했고, Wrangler 4.81.0 dry-run에서 `GUEST_PLAN_DRAFTS`와 `AI_RATE_LIMITER`를 확인한 뒤에만 D1 migration과 Worker deploy가 실행됐다. D1은 적용할 migration이 없었고 Worker version은 `aad40c5f-9022-40f1-8947-9f9aae9b5bee`다.
- 배포 직후 health는 `environment=staging`, `payments=false`, `accountStorage=true`, `ai=true`였고 Google configured, dev login disabled, Apple hidden 상태였다. Worker tail을 provider 요청 전에 연결한 뒤 자료 없는 합성 운동 목표 generation을 정확히 한 번만 실행했다.
- 단일 provider 호출은 HTTP 200, `response.status=completed`, incomplete reason 없음, error category 없음, retry 0으로 성공했다. `usage.output_tokens=914`, reasoning tokens 0, configured max 6,000이므로 headroom은 `((6000-914)/6000)*100 = 84.77%`다. output은 2,112 characters, parsed payload 3,281 bytes, 10 items였고 strict schema와 domain validation 뒤 READY draft가 commit됐다.
- 공개 응답은 `cached=false`, active revision 1, active input hash, 첫 7일 preview와 stable plan/task ID를 반환했다. preview에는 ACTION·REVIEW·TIP이 정상 분류됐고 자료 없음은 일반 계획 assumption으로 표현됐다. tail에서 raw 목표·입력·plan·이메일·capability·cookie·API key·Authorization 패턴은 모두 0건이었다.
- `P0_4_SINGLE_DIAGNOSTIC_GO`다. OAuth A/B, claim/reclaim, 403/409/412, 64개 동시 claim, 추가 AI 시나리오와 모바일 UX 인수는 이번 단계에서 실행하지 않았다. rollback, Preview/Production deploy, merge, PR, 추가 provider 호출도 수행하지 않았다. 전체 Staging과 Production은 남은 승인된 인수 항목이 완료될 때까지 계속 `NO-GO`다.

## P0.4 Staging full acceptance AI gate (2026-07-24)

- 원격 feature branch와 로컬 HEAD가 RC `0e6f7d3382fb213f92f0b3395811772a059904c0`로 일치했고, 기존 배포의 tail event 5건 모두 Worker version `aad40c5f-9022-40f1-8947-9f9aae9b5bee`에서 발생했다. 공개 health는 `environment=staging`, `payments=false`, `accountStorage=true`, `ai=true`였고 Google configured, dev login disabled, Apple hidden 상태였다. 이번 단계에서는 push, workflow 실행, migration, 재배포, Preview, Production 접근을 하지 않았다.
- 승인된 추가 provider 예산 5회를 재시도 없이 사용했다. 영어 교재 generation은 HTTP 200과 active revision 1로 commit됐고, 제외 요일·휴식 기간 generation도 HTTP 200과 active revision 1로 commit됐다. 달성 불가능한 기간·가용 시간 조합 generation은 provider `completed` 뒤 strict domain validation에서 `AI_OUTPUT_DOMAIN_INVALID`로 거부되어 HTTP 502였으며 draft는 commit되지 않았다. generation output tokens/headroom은 각각 `1,138/81.03%`, `1,143/80.95%`, `1,184/80.27%`였다.
- 영어 draft의 자료 범위·진도 revision과 가용 요일 제거 revision은 각각 HTTP 200, active revision `1→2→3`, active input hash 변경, 7일 preview 유지로 commit됐다. 제거된 요일의 ACTION은 0건이었다. 다만 두 guest draft revision 모두 generation contract를 재사용해 실제 `max_output_tokens=6000`으로 실행됐다. output tokens는 `1,148`과 `1,118`로 작았지만 승인된 revision 계약의 `max_output_tokens=4500` 조건과 일치하지 않으므로 gate 실패다.
- 동일 generation 재요청은 revision되지 않은 성공 draft에서 HTTP 200, `cached=true`, revision 불변이었다. 동일 revision idempotency key 재요청도 HTTP 200, `cached=true`, revision 불변이었다. 두 재요청 뒤 tail의 provider event 수는 계속 5건이어서 provider delta는 0이고, guest 경로는 회원 AI credit ledger를 사용하지 않아 credit delta도 0이다. 이미 revision된 draft에 원래 generation 입력을 다시 보낸 별도 진단은 provider 호출 없이 429로 거부됐으며, 이는 현재 active input과 원래 입력이 달라진 상태에서 initial generation을 재사용할 수 없음을 보여준다.
- provider 응답은 5건 모두 `status=completed`, incomplete reason 없음, reasoning tokens 0, retry 0이었다. parse/schema/incomplete 오류는 0건이지만 domain 오류가 1건이고, 성공 generation은 2/3에 그쳤다. 영어 자료명은 ACTION에 반영됐으나 범위의 의미상 반영은 원문을 저장하지 않는 안전 진단만으로 확정하지 못했다. 날짜별 `scheduledAt`이 비어 있는 7일 template이므로 제외 날짜·휴식 기간 준수도 공개 preview에서 검증할 수 없었다.
- tail에는 목표·자료 원문·AI 응답·전체 plan JSON·이메일·capability·Authorization·API key·Session Secret이 없었다. revision 요청의 표준 tail request metadata에는 cookie 필드가 2건 있었지만 모두 Cloudflare가 redacted한 값이었고 cookie 이름이나 값은 기록하지 않았다. unhandled exception은 0건이었다.
- `STAGING_FULL_ACCEPTANCE_NO_GO`다. AI gate 실패에 따라 OAuth A/B, 403/409/412 claim, 64개 원격 동시 claim, desktop/mobile/iPhone WebKit UX 인수는 모두 `NOT RUN`이다. Draft PR과 Production 배포를 진행하기 전에 달성 불가능 입력의 domain 결과 안정성, guest revision의 4,500 token 계약, 자료 범위의 검증 가능한 반영, 제외 날짜를 표현·검증할 일정 날짜 계약을 보완하고 exact RC로 Staging 인수를 다시 수행해야 한다.

## P0.5 Phase A — Core loop, visual identity, and font reset (2026-07-24)

- Staging 전체 인수와 Production 준비를 중단하고 RC `0e6f7d3382fb213f92f0b3395811772a059904c0`에서 로컬 전용 branch `codex/ollie-core-loop-production`을 만들었다. 작업 전 미커밋 P0.4 진단 18줄은 삭제하거나 restore하지 않고 worktree 밖 patch로 보존했다.
- 기본 제품 경로 통합 전에는 `core-loop-v2.html?experience=core-loop-v2`에 목표+기간 → Roadmap → pending changes → 명시적 revision → Roadmap 고정 → 첫 7일 → Today ACTION → 실행 → 자동 Diary → Ollie 성장 → 회복의 12상태 인터랙티브 fixture를 구현했다. 당시 실제 OpenAI·OAuth·claim·결제·Staging/Preview/Production 호출은 `NOT RUN`이었다.
- Git history 감사에서 `b814cb8`이 외부 CDN의 Jalnan `@font-face`를 추가했고 `1d5f907`이 font source만 제거한 뒤 `"Jalnan"` family 참조는 남긴 사실을 확인했다. 현재 기본 화면은 실제 face가 없는 조용한 body fallback 상태다. `bed3d249`의 3열 SaaS builder와 01/02/03 rail, `c075493`의 자료·일정·성향 form 확장이 native fieldset/radio/checkbox/date/select와 모바일 장문 form 회귀를 만들었다.
- GC Company 공식 페이지가 사용하는 WOFF2를 수정 없이 로컬 asset으로 추가하고 SHA-256과 공식 license URL을 기록했다. display family는 `여기어때 잘난체`, 본문은 기존 Pretendard/Apple SD Gothic Neo/Malgun Gothic stack이며, display/body/numeric token을 분리했다. 대표 제목·Roadmap milestone·Primary CTA·짧은 Ollie 대사·성장 제목에만 브랜드 face를 적용한다.
- font request 200과 `font/woff2`, `document.fonts` load/check, computed family, 실패 warning, fieldset 0px, custom radio, 화면당 primary CTA 1개, AI call map, 실패 시 Roadmap 보존, stable typed item, TaskEditSheet focus return, Diary refresh 복원, punishment 없는 recovery, 320/390/430/1440 overflow와 console 오류를 테스트했다.
- 세 엔진의 기능 E2E는 desktop Chromium 8/8, mobile Chromium 8/8, iPhone WebKit 8/8이 통과했다. 한 테스트에 20개 navigation을 묶었을 때 WebKit의 60초 test timeout이 발생해 assertion을 줄이지 않고 폭·화면별 한 navigation 사례로 분리했고, overflow·console 검증은 각 엔진 20/20으로 통과했다. 기존 모바일 전용 날짜 sheet도 1/1 통과했다. 전체 unit은 기존 기술 계약을 포함해 211/211 통과했다. 승인 검토용 desktop 10장, 390px 8장, 430px 4장, iPhone WebKit 4장을 저장소 밖에 캡처했다.
- Phase A는 시각 승인 요청 단계다. 기본 경로 통합, 실제 strict blueprint/API 연결, backend 상태 연결, push, PR, deploy, migration은 수행하지 않는다. 후속 요청에 `CORE_LOOP_VISUAL_REVIEW_APPROVED`가 정확히 포함되기 전에는 Phase B를 시작하지 않는다.

## P0.5 Phase A.1 — Brand typography and visual polish (2026-07-24)

- 로컬 `core-loop-v2` 프로토타입에 `--font-brand-ui` 역할을 추가했다. display와 UI는 실제 여기어때 잘난체 400 face와 `font-synthesis: none`을 사용하고, 본문·입력·일정 상세·Diary 문장·날짜·시간·집중 숫자는 Pretendard/system 또는 numeric stack을 유지한다.
- Primary·Secondary·주요 text action, 기간·빠른 수정·기분·회복 선택, 하단 탭, 짧은 form label·status badge·요약 제목·올리 대사까지 브랜드 인상을 확장했다. 12px 미만 브랜드 UI, synthetic 800/900, 장문 본문 적용은 두지 않았다.
- 모바일 목표 입력 밀도를 줄여 390×844 첫 viewport에 필수 핵심과 CTA가 함께 보이게 했다. Roadmap·Today 핵심 H1은 320/390/430px에서 최대 2줄이며 버튼 잘림과 수평 overflow가 없다. Roadmap 요약은 하나의 열린 surface로 단순화하고, journey line과 현재 올리를 앞세웠으며 단일 Primary CTA를 첫 viewport에서도 발견할 수 있게 했다.
- 저장소 밖 Phase A.1 폴더에 desktop 7장, mobile 390 5장, mobile 430 3장, iPhone WebKit 3장 등 총 18장 캡처를 생성했다. 캡처 중 console warning/error는 0건이었다.
- 전체 unit 211/211, JavaScript syntax 54/54, desktop Chromium 19/19, mobile Chromium 19/19, iPhone WebKit 19/19가 통과했다. WebKit 동시 실행 자원 경합은 worker를 격리해 원인을 확인했으며 timeout·retry·skip·ignore 설정은 변경하지 않았다.
- 기본 제품 경로, 실제 AI/OAuth/claim, Worker/DO/migration, 결제와 배포 설정은 변경하지 않았다. commit은 새 로컬 commit으로만 생성하며 push, PR, Staging/Preview/Production deploy는 `NOT RUN`이다.

## P0.5 Phase B — Ollie Core Loop 제품 경로 통합·로컬 게이트 (2026-07-24)

- 승인된 목표+기간 중심 흐름을 실제 기본 경로에 연결했다. 최초 결과는 strict `goal-plan-blueprint.v2`의 3–5단계 큰 길이며, 현재 상황·빠른 선택은 입력 중 AI 호출 없이 pending 조건으로 모이고 명시적 반영 때만 revision 1회를 요청한다. 큰 길 고정, 시작 요일 변경, 15분 축소, 첫 7일 확장, Today 실행, 기록, 성장, 회복, 로그인 claim·reload는 provider 호출 0회 계약을 유지한다.
- guest generation은 6,000, guest revision은 4,500 `max_output_tokens`를 사용한다. 달성 시간이 부족한 목표는 거부하지 않고 제약과 검증 가능한 중간 목표를 제안하도록 prompt를 보완했다. strict schema/domain 검증, active/pending revision, capability, absolute TTL, Durable Object claim 원자성, idempotency와 실패 시 기존 active plan 보존은 유지한다.
- `scheduleStartPreference`는 `as-is`, `change-days`, `shorter` 세 값만 허용하며 claim된 회원 계획에 함께 저장한다. 일정 고정 후 AI 없이 기존 stable typed item을 월·수·금 그대로 사용하거나 화·목·토로 결정적으로 재배치하거나 ACTION을 최대 15분으로 줄인다.
- ACTION 완료 즉시 action reference, 완료 시각, 실제 실행 시간, 자동 요약을 가진 기본 기록을 먼저 저장하고 선택 회고를 덧붙인다. 새 `ollieGrowthState`는 첫 ACTION, 3회 ACTION, milestone, 회복을 저장하며 기존 legacy field는 schema-on-read로 읽고 새 필드에만 쓴다. 회복은 5분 축소·내일 이동·휴식·올리 대화 세 갈래로 처리하고 punishment streak나 AI 호출을 만들지 않는다.
- 실제 Goal·Roadmap·Today·Plan·Record·Growth·Recovery 화면에 로컬 `여기어때 잘난체` token을 제한적으로 적용했다. 긴 본문·사용자 입력·일정 상세·날짜·숫자는 기존 neutral stack을 유지한다. font 200/MIME/load/check와 computed family를 검증하고 실패 시 사용자에게 명시적 상태를 보인다.
- worktree 밖 acceptance 폴더에 desktop, mobile Chromium 390, 430, iPhone WebKit, responsive 390/430/1440의 대표 화면 59장을 저장했다. 총 32,424,237 bytes, 최대 1,848,480 bytes이며 저장소에는 포함하지 않았다. 직접 검토에서 하단 navigation·sticky CTA 겹침, 수평 overflow, card clipping, console 오류, 화면당 primary CTA 중복은 없었다.
- unit은 211/211, JavaScript syntax는 53/53, `git diff --check`와 민감정보 패턴 검사는 통과했다. 전체 Playwright 첫 최종 묶음은 466 passed, 기존 모바일 sheet 조건 1 skipped, 기능 assertion이 아닌 두 navigation lifecycle timeout이었다. Provider·취소 시나리오를 assertion 축소 없이 독립 테스트로 분리한 뒤 auth matrix 79건이 통과했고, 마지막 계정 scope 관찰은 trace에서 실제 기대값 반환이 확인된 뒤 poll 외곽 timeout을 제거해 네 browser 4/4 통과했다. 신규 skip·retry·fixme·오류 ignore·timeout 증가는 없다.
- `Olly`, `Oli`, `Olli`, `Olley`, `LOCAL PROTOTYPE`과 사용자 화면의 내부 `ACTION`/`REVIEW`/`TIP` 노출은 0건이다. Production workflow/config, OAuth·Secret, 인증·결제, KV/D1/route/domain은 변경하지 않았고 모든 Wrangler의 `PAYMENTS_ENABLED=false`, `ALLOW_DEV_LOGIN=false`, `ALLOW_DEMO_BILLING=false`, `APPLE_LOGIN_VISIBLE=false`를 유지한다.
- 로컬 실제 OpenAI provider, Staging OAuth A/B, 403/409/412, 64개 동시 claim, Preview, PR, Production은 이 기록 시점에 `NOT RUN`이다. 다음 gate는 exact commit SHA의 guarded Staging 배포와 최대 8회 provider 인수다.

## P0.5 Phase B — Staging AI gate 중단 (2026-07-24)

- exact RC `86cd2e09604bc031d51c089882b7db9efe3127b6`를 `Staging Deploy` run `30076274549`로 배포했다. checkout SHA 검증, unit, syntax, Secret 이름 gate, generated config 검증, Wrangler 4.81.0 dry-run, D1 migration, Worker deploy, readiness와 cleanup이 모두 성공했다. 배포 Worker version은 `58b71fc0-ab98-4938-98f8-1333169590da`이다.
- 배포 후 공개 health를 3회 확인했고 모두 `environment=staging`, `payments=false`, `accountStorage=true`, `ai=true`였다. Google은 configured, dev login은 disabled, Apple은 hidden이었다. Production 접근·배포·변경은 없었다.
- 합성 입력만 사용한 실제 provider 호출은 7회였다. 일반 운동 Roadmap과 영어 교재 Roadmap은 HTTP 200으로 생성됐고, 영어 자료·범위 revision도 revision `1→2`로 저장됐다. 성공 generation과 revision의 동일 요청 재전송은 `cached=true`였고 draft/revision이 증가하지 않았다.
- 달성하기 어려운 목표와 제외 요일 목표 generation은 HTTP 502 `AI_OUTPUT_DOMAIN_INVALID`로 active draft를 저장하지 않았다. 가능 요일 revision도 첫 호출은 같은 domain 오류였고, 실패 뒤 동일 요청 재시도는 cached 응답이 아니라 새 provider 호출로 처리됐다. 따라서 전체 예산 8회 중 1회만 남아 새 RC에서 필수 6개 시나리오를 다시 증명할 수 없다.
- 자료 revision은 자료명과 input hash 변경은 반영됐지만 공개 preview의 ACTION 범위 문자열만으로 `Unit 15~30`의 의미상 반영을 전부 증명하지 못했다. 공개 응답은 provider usage를 노출하지 않으므로 이번 실행에서 generation/revision token headroom도 증명하지 못했다.
- AI gate 실패와 provider 예산 부족 때문에 OAuth A/B, 403/409/412, 64개 동시 claim, desktop/mobile UX, Draft PR, Preview, merge, Production은 `NOT RUN`이다. 보안·인증·결제 완화, retry/skip, 모델·token budget 변경으로 우회하지 않았고 release 상태는 `RELEASE_BLOCKED`이다.

## PRO 가격 3,900원 확정 (2026-07-29)

- PRO 구독 가격을 **월 3,900원**으로 확정하고 `PLAN_CONFIG.pro.priceKRW`를 유일한 출처로 만들었다. 이전에는 정책 4,900원과 문서 2,900원이 갈라져 있었고, 원인은 값이 여러 곳에 하드코딩된 구조였다.
- 청구 경로에서 숫자를 지웠다. `billing-ledger.mjs`의 외부 승인 복구 가드와 그 SQL이 `4900`을 직접 비교하고 있어, 가격을 바꾸면 모든 신규 주문이 복구 대상에서 빠질 상태였다. 정책 값을 읽고 SQL은 bind 파라미터로 바꿨다. Toss 승인 금액(`chargeSubscription`)은 이전부터 정책을 읽고 있었다.
- 화면은 문구를 고치는 대신 정책을 읽게 했다. 결제 확인 다이얼로그(`index.html`·`app.html`)에 `data-policy-field="price-won"`을 두고 `hydratePolicyValues`가 채운다. 정책을 불러오지 못하면 `confirmTrialPaidUpgrade`가 결제 동의를 받지 않고 안내만 한다 — 확인하지 못한 금액으로 동의를 받지 않는다.
- `pricing-consistency.test.mjs`를 추가해 재발을 막는다. 청구 코드의 금액 리터럴, 화면의 가격 하드코딩, 정적 문구·정책 문서와 정책 값의 불일치를 검사한다. 수정 전 코드에서 6건 중 4건이 실패했고, 정책 값만 3,900으로 바꾼 상태에서는 6건 전부와 기존 단위 테스트 4건이 실패했다.
- `docs/pricing-system-v2.md`의 단위 경제를 3,900원 기준으로 다시 계산했다. 표시가는 부가세 포함이므로 공급가액 3,545원이 실매출이고, PG 수수료(가정 3.3%)의 손익 비용은 117원이다. 총마진 60% 목표에서 AI 예산은 1,200원/월, 에너지당 상한은 250 기준 4.80원이다. 이전 판은 표시가를 그대로 매출로 놓아 마진을 약 10% 과대평가하고 있었다.
- 에너지 팩(100/300/1,000 = 990·1,990·4,900원)은 구독과 별개 상품이라 손대지 않았고, 테스트가 그 표를 그대로 고정한다. `docs/wireframe.md`·`plan.md`·`spec.md`의 옛 가격은 "과거 설계 문서" 배너가 붙어 있어 그대로 뒀다. `PROJECT_STATUS.md`의 Staging Sandbox 4,900원 기록도 사실 기록이라 고치지 않았다.
- 결제는 네 Wrangler 설정 모두 `PAYMENTS_ENABLED=false`를 유지한다. 실주문이 없으므로 가격 변경으로 복구 불가능해지는 기존 주문도 없다. 구독자가 있는 상태로 가격을 다시 바꾼다면 복구 가드를 그 시점 주문 금액까지 허용하도록 넓혀야 한다.

## P0 — 체험 크레딧 무한 리필과 멱등성 레코드 소멸 (2026-07-30)

- `POST /api/ai/trial/start`를 반복 호출하면 체험 크레딧이 계속 다시 찼다. 재현: 체험 시작으로 15 → 대화 3회로 12 → 재호출 후 다시 **15**. 인증만 있으면 되고 별도 권한이 필요 없었다.
- 원인은 가드 하나가 빠진 것이다. `worker.mjs`가 `recordTrialStartByProvider`는 `result?.started`로 가드하면서 **원장 `reset`은 `trialLedger && refreshedUser`로만** 가드했다. `startAiTrial`이 올바르게 `started: false, idempotent: true`를 돌려줘도 reset이 실행됐고, `resetLedgerForPlan`이 `lastGrantMonthKey`를 비우고 재지급했다. reset 자체는 필요하다 — 가입 직후 만료 플랜으로 당월 지급이 이미 찍혀 있으면 lazy grant가 다시 돌지 않기 때문이다. 조건만 붙였다.
- 대가로 잃은 것을 적어 둔다: reset이 실패하면 재시도로 복구할 길이 없다. 그 계정은 체험 플랜인데 당월 지급을 못 받은 채 남는다. 안전한 복구는 "이 체험에 대해 지급했는가"를 원장이 알아야 가능하고, 그건 blunt한 reset이 아니라 체험 전용 지급 연산이 할 일이다. 아래 백로그.
- 같은 reset이 `state.requests`를 통째로 비우고 있었다. 그것이 requestId 멱등성의 유일한 근거라, 플랜 전환 한 번에 그때까지 쓴 모든 requestId가 다시 통했다. 재현에서 이미 커밋된 requestId가 409가 아니라 새 예약을 잡고 provider까지 도달했다. 멱등성 보장이 플랜 전환 이벤트에 의존해서는 안 된다. 레코드를 남기고, 진행 중이던 예약만 해제 상태로 맞춘다. 무한 증가는 이 함수가 막을 일이 아니었다 — `loadState`가 부르는 `pruneRequests`가 이미 종료된 요청을 나이순으로 걷어 간다(keep 200).
- 두 결함 모두 회귀 테스트를 붙였고, **각각 해당 수정을 되돌리면 실패하는 것을 확인한 뒤** 커밋했다. 회계 불변식(잔량 유지)과 부수효과 불변식(지급 거래 수 유지, provider 호출 0)을 짝으로 단언한다.
- 이 구멍이 두 번째다. 앞서 `shouldExecute` 결함도 "크레딧이 두 번 빠지지 않는다"는 테스트는 통과하는데 provider는 두 번 불리는 형태였다. 규칙을 `CONTRIBUTING.md`에 남겼다 — 부수효과가 있는 경로는 회계와 부수효과를 반드시 짝으로 단언한다.

### 백로그

- **체험 지급 복구.** reset 실패 시 재시도 경로가 없다. 원장에 "이 체험 회차에 지급했는가"를 남기는 체험 전용 지급 연산이 필요하다. 현재 영향 범위는 0명(프로덕션 가입자 없음)이라 급하지 않다.
- **두 탭·두 기기 연타.** 다섯 AI 라우트 모두 클라이언트가 매 클릭마다 새 requestId를 만들므로, 같은 requestId를 막는 409 게이트가 이것을 잡지 못한다. 한 탭 안의 연타는 `diaryBookInFlight`·`planRevisionRequestPending`·`chatSendInFlight`가 await보다 먼저 잠가 막는다. 여러 탭·기기는 막지 못한다. **비용 누수가 아니라 UX 문제다** — 유저가 두 번 지불하고 결과물을 두 개 받는다. 서버에 행동별 중복 창을 두는 것이 답이지만 이번 범위 밖.
- ~~**무료 치어링 하루 1회 상한(W2).**~~ **완료 (2026-07-30)** — 아래 「W2」 절.

## 결제 방식 확정 — 스토어 IAP만, 웹 결제 미도입 (2026-07-30)

- **PRO 가격은 3,900원/월로 확정한다.** 스토어 수수료 15% 기준 순수익 **3,013원**, 총마진 약 **48%**다. 마진 목표를 60%에서 48%로 조정한 것으로 기록한다 — 스토어 수수료가 PG보다 구조적으로 크기 때문이고, **가격은 재검토하지 않는다.**
- **웹 결제(토스페이먼츠)는 도입하지 않는다.** 구글 플레이와 애플 IAP만 쓴다. 플랫폼 의존이 이 결정의 유일한 실질 리스크이며, **애플 반려가 2회 누적되면 토스를 재검토한다.**
- 수수료 15%는 목표치이고 아직 확정된 값이 아니다. 애플은 Small Business Program 신청이 필요한데 아직 신청하지 않았고(미신청 시 1년차 30%), 구글의 2026-06-30 개편(서비스 10% + 플레이 결제 5%)은 현재 미국·영국·EEA만 적용이라 한국 적용은 별도 공지를 기다려야 한다. 30%가 되면 총마진은 33.3%로 내려간다. 근거와 민감도는 `docs/pricing-system-v2.md` §2.
- **AI 예산 1,200원/월은 15% 기준에서 유지된다.** 48% 상한까지 여유는 11원으로 빠듯하지만 음수가 아니다. 에너지당 상한(250 기준 4.80원)도 그대로다.

### 원칙 — 페이월과 결제는 같은 표면에 있어야 한다

잠그는 화면과 낼 수 있는 화면이 갈라지면 유저는 막다른 길을 만난다. 웹에서 잠그고 앱에서만 결제하게 두면 그 자체가 이탈 지점이 된다. 표면별 역할을 이 원칙에서 유도한다.

| 표면 | 하는 일 |
| --- | --- |
| 웹 | 계획 빌더 · 기록 열람 · `.md` 내보내기 · **PRO면 전체 사용** |
| 앱 | 체험 · **결제** · 전체 사용 |

웹은 결제 표면이 아니므로 페이월도 웹의 주 표면이 아니다. 체험과 결제가 앱에 함께 있다.

### 출시 순서

**구글 플레이 먼저, 애플 나중.** 구글의 수수료 개편 적용과 심사 리스크가 애플보다 낮다.

### 코드 정리 방침

토스 결제 코드(`auth-service.mjs`의 결제 4라우트, `billing-ledger.mjs`, D1 스키마와 마이그레이션, `PAYMENTS_ENABLED`)는 **지금 지우지 않는다.** 절반만 걷어낸 상태를 오래 두는 것이 더 나쁘다. IAP 설계가 확정되면 한 PR로 교체하고, 그때까지 git 히스토리가 보관 역할을 한다. 네 환경 모두 `PAYMENTS_ENABLED=false`이고 실주문이 0건이라 방치 비용은 없다.

`binding-health.mjs`의 `BILLING_DB` 조건부 불변식도 그대로 둔다. 주석만 남겨 두었다 — 웹 결제용으로 만든 것이고 스토어 IAP용으로 재정의될 예정이라는 것.

## W2 — 무료 치어링 하루 1회 상한을 EnergyLedger DO로 (2026-07-30)

### 무엇이 문제였나

축하·위로 치어링은 크레딧을 쓰지 않는다. 그래서 상한만 KV 유저 레코드(`user.cheerLog`)의
read-modify-write로 걸고, 직렬화를 `withAiCreditUserLock`에 맡겼다. 그 락은 모듈 스코프
`Map`이라 **한 아이솔레이트 안에서만** 유효한데 Workers는 colo마다 아이솔레이트가 따로 뜬다.
KV에는 CAS가 없어 그 구조로는 막을 방법이 없다 — 크레딧 차감을 DO로 옮긴 것과 같은 이유다.

크레딧과 다른 점이 하나 있어서 더 나빴다. **이 상한이 묶는 것은 재화가 아니라 provider
호출이다.** 새면 화면 숫자가 아니라 실제 AI 비용이 샌다.

### 무엇을 했나

- 원장 상태에 `dailyCheer: { key, celebrate, comfort }`를 두고 `/cheer-claim`·`/cheer-release`
  두 연산을 추가했다. 크레딧 차감과 같은 `storage.transaction` 안이고 유저당 단일 실행이다.
- **치어링도 원장 필수로 전환했다.** 원장 바인딩이 없으면 무료 치어링도 503이다.
  전에는 "재화를 안 쓰니 원장이 없어도 된다"고 열어 뒀는데, 그러면 원장 장애 시에 유료
  대화는 막히고 **상한 없는 무료 AI만 열려 있는 최악의 조합**이 된다. 규칙으로 고정한다:
  **AI를 부르는 모든 경로는 원장을 통과한다.**
- KV 구현(`checkDailyCheerAllowance`/`claimDailyCheer`/`releaseDailyCheer`)은 지웠다. 남겨
  두면 폴백으로 되살아나고, 되살아나는 순간 colo 간 상호배제가 없는 상태로 조용히 돌아간다.
  기존 레코드의 `user.cheerLog`는 읽는 코드가 없어 그대로 둔다 — 유일한 사본을 지우는
  일회성 스크립트 자체가 사고 경로다.

### 설계에서 한 판단 셋

1. **`state.daily` 안이 아니라 별도 필드.** `resetLedgerForPlan`이 `state.daily`를 통째로
   비우므로, 그 안에 뒀다면 **정당한 플랜 전환 한 번에 오늘 쓴 치어링이 되살아난다.**
   전환을 반복하면 상한이 사라진다 — 체험 크레딧 무한 리필(#40)과 같은 형태다.
   상한 보장이 플랜 전환 이벤트에 의존해서는 안 된다.
2. **한도 도달에 예외를 던지지 않는다.** `reserveEnergy`는 크레딧 소진에 던지지만 이쪽은
   `claimed: false`를 돌려준다. 근거는 빈도다 — 크레딧 소진은 드물고 치어링 상한은 활성
   유저가 **매일 정상적으로** 도달한다. 예외로 만들면 워커의 catch가 정상 동작을 AI 실패로
   기록해 진짜 실패가 묻힌다.
3. **막힘 문구는 올리 목소리다**(캐릭터 바이블 7장). 짧고 솔직하게 무엇이 막혔는지 말하고,
   할 수 있는 일을 주고, 위로가 아니라 사실로 끝낸다: "지금은 올리를 부를 수 없어요.
   조금 뒤에 다시 시도해 주세요 — 에너지는 하나도 쓰지 않았어요." 마지막 절이 이 순간
   유저에게 가장 중요한 정보다.

### 테스트

회계·부수효과 짝으로 단언한다(`CONTRIBUTING.md`). 부수효과는 결과가 아니라 **provider 호출
카운터**로 센다. 다섯 가지 되돌림으로 각 테스트가 실제로 결함을 잡는지 확인했다:

| 되돌린 것 | 깨진 테스트 |
| --- | --- |
| `resetLedgerForPlan`이 `dailyCheer`도 비움 | 플랜 전환이 오늘 치어링을 되살리지 않는다 |
| 원장 게이트에 `&& !isFreeCheer` 복원 | 원장 없으면 치어링도 503 / 문구 검사 |
| `claimCheer`가 항상 자리를 내줌 | 상한·동시성·provider 호출 카운터 등 6종 |
| `normalizeLedgerState`에서 `dailyCheer` 제거 | 기존 레코드 왕복 + 지속성 8종 |
| `loadState`에서 `rollDailyCheer` 제거 | KST 자정 경계에 슬롯이 다시 열린다 |

기존 레코드 호환은 양방향으로 고정했다. 빈 값만 단언하면 "정규화가 통째로 빠진" 경우와
구분되지 않는다 — 그때도 기본값이 나오기 때문이다.

## 체험 앵커 이동 — 확정된 설계와 수락한 리스크 (2026-07-30)

체험 시작 기준을 **가입 시점 → 첫 AI 사용 시점**으로 옮긴다. 웹에서 가입하고 앱을 나중에
설치하면 그 사이에 체험이 흘러가고, 최악의 경우 앱을 켜기도 전에 끝난다. 웹에 결제가
없으므로 그 유저는 낼 방법도 없이 잠긴다.

### 확정된 결정

| # | 결정 | 근거 |
| --- | --- | --- |
| ① | 네 번째 플랜 값 `trial_pending`을 **명시적으로** 추가한다. `trialStartedAt`이 빈 것으로 구분하고 `expired` 라벨을 공유하는 방식은 쓰지 않는다. | 공유 라벨 + 필수 부가검사는 빠뜨려도 조용하다. 오늘 잡은 결함이 모두 그 형태였다. 또한 "가입했지만 안 써 본 사람"과 "체험을 다 쓴 사람"은 퍼널의 다른 단계라 분리 계측되어야 한다. |
| ② | 앵커와 지급을 **예약 전에 함께** 세우고, 첫 요청이 실패해도 되돌리지 않는다. 예약은 기존 로직대로 풀리고 크레딧 15는 남는다. | 종료가 다음 날 23:59이라 몇 분 손실은 무의미하다. 되돌림 경로를 만들지 않는 것이 그 경로의 버그를 없애는 유일한 방법이다 — 오늘 찾은 결함 둘이 모두 되돌림·리셋 경로에 있었다. |
| ③ | `grantTrialCredits`는 수정하지 않는다. 호출 위치만 첫 AI 요청 경로로 옮기고 `started` 가드도 따라간다. | 회차 키의 성질(회차당 1회)은 앵커가 어디든 같다. |
| ④ | 체험 남용 마커도 첫 사용 시점으로 옮긴다. **가입만 하고 안 쓴 계정이 탈퇴·재가입으로 체험을 재수령하는 경로는 열어 둔다.** | provider 다중 우회를 막지 않기로 한 결정과 일관된다. 마커를 가입 시점에 두면 웹에서 가입하고 나중에 설치한 사람이 체험을 영구히 잃어 앵커 이동의 목적 자체가 무너진다. |
| ⑤ | **서버측 표면(surface) 판정을 만들지 않는다.** OAuth `state`와 세션 스키마를 건드리지 않는다. 웹에서 AI UI를 노출하지 않는 클라이언트 차단만 한다. | 아래 「수락한 리스크」. |

### 수락한 리스크 — 웹에서 체험을 시작할 수 있다

API를 직접 부르면 웹에서도 체험을 시작할 수 있다. 막지 않는다.

**얻는 것이 체험 15크레딧뿐이고 앱을 설치해도 똑같이 받을 수 있어서 위조할 동기가 없다.**
막으려면 OAuth `state`에 표면을 실어 세션에 각인하고 AI 라우트가 그 값을 보게 해야 하는데,
provider 4개의 `state` 처리와 세션 스키마 변경, 기존 세션 마이그레이션 결정이 따라온다.
훔칠 것이 없는 문을 잠그려고 자물쇠를 넷 다는 셈이다.

**범위를 정확히 적는다: 앱 셸이 아직 없다.** Capacitor 설정도, `android`/`ios` 프로젝트도,
네이티브 의존성도 없다(`package.json`의 dependencies는 비어 있다). 그래서 오늘 **모든 표면이
웹이고**, "웹에서 체험 시작"은 예외 경로가 아니라 **유일하게 존재하는 경로다.** 클라이언트
차단은 막을 대상이 생기는 앱 셸 PR에서 붙인다 — 지금은 구분할 근거 자체가 없어서 쓸 코드가 없다.

**재검토 조건:** 앱 출시 후 웹발 체험 소비가 유의미하게 관측되면 ⑤를 다시 본다.
계측은 퍼널의 `trial_start`로 하되, 표면 구분이 없으므로 앱 설치 수 대비 체험 시작 수의
괴리로 간접 판단한다.

### 순서

**PR-A(`trial_pending` 단독) → PR-B(앵커 이동 ②③④).** PR-A는 이 값에 들어오는 계정이
사실상 없는 동안 모든 게이트가 새 값을 배우게 한다. ②③④는 쪼갤 수 없다 — ②만 내면 앵커는
첫 사용인데 지급은 가입 시점이라 체험이 시작되기 전에 크레딧이 들어오고, ④만 빼면 체험 없는
계정에 남용 마커가 찍힌다. 둘 다 앞뒤가 안 맞는 중간 상태다.

## 타이포그래피 기반 공사 완료 — Pretendard self-host와 굵기 축 (2026-07-31)

브랜치 `feat/ui-ux`. 기준 문서 `docs/typography-foundation-design.md`,
실측 근거는 `docs/artifacts/typography-foundation-measurements.md`.

### 무엇이 문제였는지

`styles.css`의 `--font-body`가 `"Pretendard Variable", "Pretendard", …` 이름을
가리켰지만, 그 이름을 실제로 로드하는 `@font-face`가 저장소에 없었다. 브라우저는
이름이 일치하는 로컬/네트워크 글꼴을 못 찾으면 조용히 다음 폴백으로 넘어가므로,
본문 전체가 OS 기본 한글 글꼴(Windows: Noto Sans KR/맑은 고딕, macOS: Apple SD
Gothic Neo)로 렌더링되고 있었다. 에러도 콘솔 경고도 없었다.

### 왜 기존 테스트가 못 잡았는지

기존 가드는 토큰의 **문자열**만 검사했다 — `--font-body`가 `"Pretendard"`를
포함하는지만 보고, 그 이름을 실제로 로드하는 `@font-face`가 있는지는 보지 않았다.
선언된 이름이 맞으면 통과했으므로 글꼴 파일이 아예 없는 상태도 그대로 통과시켰다.
반대로 이전 제목 글꼴("여기어때 잘난체")은 실제 woff2 응답까지 검증하는 테스트가
있었다 — 같은 저장소 안에서 검증 강도가 비대칭이었다.

### 무엇을 바꿨는지

- Pretendard Variable **dynamic subset**을 self-host했다(woff2 92개, 2,957,724바이트
  ≈ 2.82MB). 이전 제목 글꼴(414,464바이트)과 그 참조를 7개 파일(`styles.css`,
  `assets/fonts/yeogieottae-jalnan2.woff2` 삭제, `assets/fonts/README.md`,
  `script.js`, `core-loop-v2.css`, `core-loop-v2.html`, `core-loop-v2.js`)에서
  제거했다.
- 글꼴 가족 토큰(`--font-body` / `--font-numeric` / `--font-brand-display` /
  `--font-brand-ui`)을 전부 Pretendard 하나로 통일했다. 제목과 본문은 이제 글꼴
  가족이 아니라 **굵기**로 구분한다.
- `--weight-*` 축을 신설했다: `--weight-body`(400) / `--weight-emphasis`(600,
  라벨·메타·칩·탭) / `--weight-title`(700, 섹션·카드 제목) / `--weight-display`(800,
  화면 제목·큰 숫자·주요 CTA). 지적된 4개 화면(온보딩 조건 입력·1차 계획 보기, 앱
  오늘 탭·계획 탭)을 실측해 `font-weight: 900` 34곳을 이 축으로 이관했다
  (237 → **203** 잔량). 이후 재검토에서 그중 30곳을 `--weight-title`에서
  `--weight-emphasis`로 재분류했다. **남은 203개는 A·B 단계로 넘긴다** — 4개 화면
  밖이라 실측하지 않았고, 렌더링을 보지 않은 채 일괄 변환하지 않았다.
- 법적 고지 4개 페이지(`legal.css`)도 같은 글꼴로 맞추고, 가드(`fonts.test.mjs`의
  하드코딩 글꼴 스택·6단계 굵기 검사)를 그 파일까지 넓혔다.

### 실측 — 첫 화면이 실제로 받는 subset

92개 dynamic subset 중 첫 로드 시 실제로 내려받는 것은 일부다(390×844, 캐시 없는
새 컨텍스트, `document.fonts.ready` 이후 `PerformanceResourceTiming` 기준).

| 화면 | 내려받은 subset | 합계 |
| --- | --- | --- |
| `/index.html` | **10개** | 259,052 B (약 253 KB) |
| `/app.html` | **12개** | 309,504 B (약 302 KB) |

두 화면 모두에서 공통으로 쓰이는 subset.91·subset.90 두 개만 `<link rel="preload">`
했다 — 추측으로 늘리지 않았다.

### 글꼴 전환이 탭 타깃을 깨뜨렸다가 고쳐진 일

Pretendard의 한글 자폭이 이전 폴백 글꼴보다 좁다. 히트 영역이 글자 폭을 따라가던
푸터 법적 링크(`.footer-legal-links a`)의 `::after` 오버레이가 44 → **38.03px**로
내려가 `tests/e2e/tap-targets.spec.js` **8건이 실패**했다. 계획 단계에서는 예상하지
못했고, 실측 단계가 없었다면 그대로 놓쳤을 종류의 회귀다. `::after`에
`min-width: 44px`를 추가해 글자 폭과 무관하게 만들었다 — 8건 모두 통과로 돌아왔다.

### 검증

`npm test` **454 pass / 0 fail**. 전체 e2e **764 passed / 0 failed / 12 skipped**.

## 온보딩 할 일 카드의 시간·삭제 버튼 디자인 복구 (2026-08-01)

- `story-flow`의 포괄 입력 규칙이 96px 시간 필드에 큰 여백과 글자를 강제해
  한국어 시간의 분 표시가 잘리던 문제를 수정했다. 데스크톱 시간 열을 120px로 넓히고
  시간 입력만 카드용 여백·글자 크기를 복구했다.
- `personality-form`의 CTA 규칙이 삭제 버튼을 28×52px 그라데이션 막대로 만들던 충돌을
  카드 범위에서 해제해 다시 28×28px 원형 X 버튼으로 표시한다.
- 759px 이하에서는 카드가 제목 / 시간·분량 / 완료 기준의 2열 구조로 바뀌어 좁은 중간
  화면에서도 시간과 할 일이 서로 잘리지 않는다.

### 검증

- Chromium `ko-KR`, 768px: `오전 07:00` 전체 표시 및 X 버튼 28×28px 확인
- Chromium `ko-KR`, 667px: 시간·분량 2열 전환과 전체 시간 표시 확인
- `npx playwright test tests/e2e/onboarding.spec.js -g "할 일을 모두 비우면" --project=desktop-chromium`: **1 passed**

## 결과 화면 이해 카드 비율 수정 (2026-08-01)

- 결과 화면에서 표시되는 이해 카드 4개를 데스크톱 3열(`3 + 1`)에서 2열(`2 + 2`)로 바꿔 빈 공간 없이 균형 있게 배치했다.
- 759px 이하의 기존 1열 배치는 유지했다.

### 검증

- Chromium 958px: 2열 × 2행, 카드 너비 353px로 동일, 가로 넘침 0px 확인
- Chromium 430px: 기존 1열 × 4행 유지, 가로 넘침 0px 확인
- `npx playwright test tests/e2e/responsive.spec.js -g "320x568 수동 빌더 결과 화면" --project=responsive-chromium --workers=1`: **1 passed**

## 오늘 진행률 숫자·게이지 겹침 수정 (2026-08-01)

- 오늘 진행률의 숫자 열이 72px로 고정돼 `100%` 텍스트가 게이지 안으로 11.4px 침범하던 문제를 수정했다.
- 숫자 열을 최소 100px로 확보하고 내용이 더 넓으면 자동 확장되도록 해 진행률 자릿수가 바뀌어도 게이지와 분리되게 했다.

### 검증

- Chromium 1440px·430px·320px: `100%`와 게이지 사이 16.6px 간격, 가로 넘침 0px 확인
- `npx playwright test tests/e2e/today.spec.js -g "모바일 첫 화면" --project=mobile-chromium --workers=1`: **1 passed**

## 오늘 일정 도구 기본 노출 (2026-08-01)

- Today 카드의 `일정 도구`를 기본으로 열어 시간순·우선순위 전환과 `모두 완료`를 바로 사용할 수 있게 했다.
- 네이티브 `<details>` 구조는 유지해 사용자가 원하면 다시 접을 수 있으며, 별도 JS 상태는 추가하지 않았다.
- 기본 닫힘을 전제로 summary를 먼저 클릭하던 E2E 준비 동작 4곳을 제거했다.

### 검증

- 일정 완료·기록·축하 흐름과 320~430px 모바일 화면 관련 Playwright 테스트: **7 passed**

## 결과 화면 이해 카드 내부 정렬 수정 (2026-08-01)

- 2×2 카드의 박스 크기와 overflow는 정상이었지만, 같은 행의 긴 카드에 높이를 맞추는 과정에서 짧은 카드의 내부 grid 행까지 늘어나 제목과 본문 사이가 불균일해지던 문제를 수정했다.
- 카드 내부에 `align-content: start`를 적용해 문장 길이와 관계없이 제목과 본문을 같은 위쪽 기준선에 모았다.

### 검증

- Chromium 958px·768px·430px: 모든 카드 제목 상단 12px, 본문 상단 30px, 가로·세로 overflow 0px 확인
- `npx playwright test tests/e2e/responsive.spec.js -g "320x568 수동 빌더 결과 화면" --project=responsive-chromium --workers=1`: **1 passed**

## 모바일 7일 미리보기·할 일 입력 폭 수정 (2026-08-01)

- `첫 7일 미리보기`의 일정 문구에 남아 있던 `nowrap + ellipsis`를 제거하고 긴 문구와 공백 없는 문구도 행 높이를 늘려 전부 줄바꿈하도록 바꿨다.
- 모바일 할 일 카드의 두 열을 `minmax(0, 1fr)`로 고정하고 입력칸에 `min-width: 0`과 `max-width: 100%`를 직접 적용했다. 실기기의 네이티브 `time` 입력이 고유 너비를 유지해 분량 칸 위로 돌출하는 경우에도 각 입력이 자기 열 안에 머문다.
- 320px 결과 화면 회귀 테스트에 긴 일정 문구의 줄바꿈·클리핑 없음·7일 펼침 상태 검증을 추가했다.

### 검증

- Chromium·WebKit 320/360/390/430px: 시간·분량 입력 모두 동일 폭, 12px 간격, 각 label 내부 유지, 문서 가로 넘침 0px
- Chromium·WebKit 320/360/390/430px: 펼친 7개 일정 모두 `white-space: normal`, 최대 내부 overflow 0px, 긴 문구 줄바꿈 확인
- 인앱 브라우저 390px: 시간·분량 125px 동일 폭과 12px 간격, 7일 전체 문구 줄바꿈, 문서 가로 넘침 0px
- `E2E_BASE_URL=http://127.0.0.1:8768 npx playwright test tests/e2e/responsive.spec.js -g "320x568 수동 빌더 결과 화면" --project=responsive-chromium --workers=1`: **1 passed**

## 블록 없이 매달린 셀렉터가 삼킨 @media 수정 (2026-08-01)

- 사문 CSS 삭제가 셀렉터 목록의 마지막 줄을 지우면서 `{`와 선언까지 함께 가져가, 앞의 두 줄이 쉼표로 끝난 채 매달려 있었다. CSS 파서는 `{`를 만날 때까지 프렐류드를 읽으므로 **뒤따르는 `@media`를 셀렉터의 일부로 삼키고** 무효한 규칙이라 통째로 버렸다. CSSOM에 해당 규칙이 없는 것으로 확인했다.
- 그래서 온보딩 뒤로가기 버튼(`.wizard-back`, `index.html` 2곳)의 **키보드 포커스 아웃라인이 사라져 있었다.** 키보드 사용자만 겪는 손실이라 눈으로 보는 검증으로는 잡히지 않았다.
- 함께 매달려 있던 `.analysis-question-controls`는 사문이라 되살리지 않았고, 삼켜졌던 `@media (max-width: 430px)`는 안이 비어 껍데기째 지웠다.
- `fonts.test.mjs`에 계약 테스트를 넣었다. 프렐류드가 `@`로 시작하지 않는데 안에 `@`가 들어 있으면 at-rule을 삼킨 것이다. 고치기 전에 먼저 실패(14942줄 지목)하는 것을 확인한 뒤 통과시켰다.

### 검증

- CDP `CSS.forcePseudoState`로 `:focus-visible` 강제: 전 `auto 1px rgb(16,16,16)`(브라우저 기본) → 후 `solid 3px rgb(63,99,148) / offset 2px`(`--brand-solid`, 앱의 다른 포커스 링과 동일)
- 비포커스 computed-style 스냅샷 3페이지 × 2폭: **6100 노드 차이 0** — 변화가 포커스 링 하나로 국한
- 같은 검사로 `legal.css`·`core-loop-v2.css`를 훑어 둘 다 깨끗함을 확인 — 이 결함은 한 곳뿐이었다
- `npm test`: **459 passed**
- `E2E_BASE_URL=http://127.0.0.1:8778 npx playwright test tests/e2e/onboarding.spec.js tests/e2e/tap-targets.spec.js tests/e2e/responsive.spec.js --workers=1`: **70 passed**

### 남는 교훈

셀렉터 목록에서 한 줄을 지울 때 삭제 범위는 **쉼표 경계**이지 줄 경계가 아니다. 그리고 이런 결함은 렌더링이 조용히 달라지는 종류라, 눈으로 보는 검증만으로는 절대 잡히지 않는다.

## worktree e2e 포트 격리 (2026-08-02)

- `playwright.config.js`가 `baseURL`과 `webServer.url`에 `8765`를 하드코딩하고 있었다. 포트를 정하는 자리가 셋인데 둘이 굳어 있으니 갈라진다. `PORT=8899`를 줘도 `serve-local.cjs`만 8899에 붙고 Playwright는 8765를 테스트했다.
- 더 나쁜 쪽은 두 번째다. 다른 worktree가 8765를 쓰고 있으면 `reuseExistingServer: !CI`가 **아무 경고 없이** 남의 서버에 붙어 남의 HTML을 테스트했다. 재사용 분기는 `DEBUG=pw:webserver` 뒤에서만 로그를 남긴다. 결함의 증상은 "테스트가 실패한다"가 아니라 **"통과도 실패도 무의미해진다"**였다.
- 이건 이론이 아니었다. 이 저장소의 과거 계획 문서 **5개**가 각자 이 문제를 수동으로 우회하고 있었다 — "이 worktree는 8768을 쓴다", "8765는 다른 워크트리 것이니 절대 건드리지 마라". 그 우회가 필요한 이유를 없앴다.
- 포트를 한 번만 정하고(`PORT` → `E2E_PORT` → `8765`) 함께 움직여야 하는 세 곳(`use.baseURL`·`webServer.url`·서버에 넘기는 `env.PORT`)에 같은 값을 쓴다. `reuseExistingServer`는 항상 `false`다. 사용법은 아래 「작업 관행」 항목에 있다.
- **CI는 영향이 없다.** e2e 두 곳 모두 `E2E_BASE_URL`을 주므로 `webServer`가 아예 구성되지 않고, 그러면 `reuseExistingServer`는 읽히지도 않는다. 이 변경은 로컬 개발 전용이다.
- `webServer.env`가 `process.env`를 대체하면 서버가 `PATH` 없이 뜬다. Playwright 소스에서 `{ ...DEFAULT_ENVIRONMENT_VARIABLES, ...process.env, ...options.env }` 병합인 것을 확인했다(`playwright/lib/runner/index.js`).

### 검증

- `PORT=8899`로 실제 e2e 1건 **통과**. 8765에는 아무것도 떠 있지 않았으므로, 세 값이 갈라져 있었다면 Playwright가 8765를 기다리다 타임아웃으로 죽었을 것이다 — 통과 자체가 일원화의 증거다.
- 8899에 가짜 서버를 띄우고 같은 명령을 돌리니 `already used`로 **실패**(exit 1). 예전 설정이라면 말없이 그 가짜 서버를 테스트했다. 이쪽이 이번 수정의 핵심 증거다.
- `npm test`: **468 passed** (기존 459 + 신규 `playwright-port-isolation.test.mjs` 9)
- PR #68 CI 4건 전부 통과 후 머지(`1b8697d`).

### 남는 교훈

로컬 e2e가 "그냥 통과"할 때 무엇을 통과한 것인지 물어야 한다. 이 결함은 실패를 만들지 않고 **결과의 의미만 지웠기 때문에** 오래 살아남았다. 그리고 계획 문서 5개가 같은 우회를 반복하고 있었다면 그건 개별 실수가 아니라 도구의 결함이라는 신호다.

## 게스트 AI 생성 경로 사문 청소 (2026-08-02)

- 2026-07-28(`4afaad2`)에 게스트 AI 온보딩 라우트를 전부 걷어냈지만 **그 라우트만 쓰던 코드가 남았다.** 테스트는 계속 통과했다 — 자기 테스트가 자기를 살아있게 만들었기 때문이다. 그렇게 9일을 버텼다.
- 지운 것: `ai-goal-plan.mjs`(386줄, 진입점 7곳에서 도달 불가·export 6개 전부 소비자 0), `ai-plan-output-policy.mjs`의 goal-plan 심볼 6개(423줄), 그 삭제로 함께 죽은 `DOMAIN_RULES` 21개, 그리고 위를 겨냥하던 테스트(`ai-plan-output-policy.test.mjs` 25블록 중 22개).
- 경계는 **생성/revision**이다. `ai-plan-revision.mjs`는 `worker.mjs:503`과 `serve-local.cjs:306`에서 살아 있어 손대지 않았다.
- `DOMAIN_RULES`는 삭제 전 상태로도 재서 갈랐다. **21개는 이번 삭제로 죽었고 4개(`PLAN_INPUT_HASH_MISMATCH`, `GOAL_BLUEPRINT_REST_ACTION`, `GOAL_BLUEPRINT_UNAVAILABLE_DAY`, `GOAL_BLUEPRINT_DAILY_DURATION`)는 원래부터 등록만 돼 있던 부채다.** 후자는 이번 범위에서 뺐다.

### 검증

- 진입점 도달성: 삭제 후 고아 0. 삭제 전 상태에서는 계약 테스트가 `ai-goal-plan.mjs`를 지목하며 실패하는 것을 먼저 확인했다.
- 서버 표면: 라우트 10개의 상태코드와 응답 키가 **전후 차이 0**. 제거된 게스트 라우트는 404, 살아있는 `plan-revision`·`companion-chat`은 401로 그대로다.
- `npm test`: **436 passed**. 사문 테스트가 빠져 468에서 줄었다.
- 규칙 이름이 동적으로 조립되는 곳이 없음을 확인한 뒤에 `DOMAIN_RULES`를 건드렸다.

### 재발 방지

`module-reachability.test.mjs`를 넣었다. **"테스트가 참조한다"를 살아있음의 근거로 치지 않는다** — 진짜 진입점(`worker.mjs`, `serve-local.cjs`, 클라이언트 4개, 배포 스크립트)에서 도달할 수 있어야 살아있는 것이다. 동적 `import()`도 따라간다(`serve-local.cjs`가 그렇게 쓴다). fixture는 제외하되, 어느 테스트도 안 쓰는 fixture는 별도 검사로 잡는다.

### 남긴 것과 그 근거

- ~~**`GuestPlanDraftObject`(531줄 + 테스트 887줄).**~~ → **아래 「게스트 초안 Durable Object 제거」에서 해결했다(2026-08-02).**
- **문서의 릴리스 서술이 2026-07-24에서 멈춰 있다.** `RELEASE_BLOCKED`와 AI 게이트 4개 항목(달성 불가능 입력의 domain 안정성, guest revision 4,500 token, 자료 범위 검증, 제외 날짜 계약)은 **나흘 뒤 삭제된 기능**을 가리킨다. 이번 조사에서 그 기록을 두 번 사실로 믿고 헛짚었다. 실제 제품 방향은 그 뒤 PRO 가격 확정·스토어 IAP·EnergyLedger·Core Loop v2로 옮겨갔다.

## 게스트 초안 Durable Object 제거 (2026-08-02)

- 라우트는 2026-07-28(`4afaad2`)에 사라졌는데 클래스와 바인딩이 남아, **아무것도 지키지 않으면서 스테이징 배포 조건만 하나 더 걸고 있었다.** `/api/health`의 `services.ai` 판정이 이 바인딩을 요구했고 배포 워크플로가 그 값으로 게이트했다.
- `guest-plan-draft-object.mjs`(531줄), 테스트(887줄), fixture, `worker.mjs`의 import·export·readiness 검사, wrangler 설정 4개의 바인딩을 걷어냈다.

### 데이터 손실이 없다는 근거

- **Production 최초 성공 배포는 2026-07-30**으로 게스트 라우트 제거(07-28) **이후**다. Production은 게스트 초안을 한 번도 만든 적이 없다.
- Staging은 2026-07-26에 만들었지만 초안은 **절대 24시간 TTL**이라 전부 만료됐다.

### migration을 다루는 방식

Cloudflare migration은 **태그가 붙은 누적 로그**다. 이미 적용된 `guest-plan-drafts-v1`은 그대로 두고 `guest-plan-drafts-v2-deleted`(`deleted_classes`)를 **덧붙였다.** 과거 태그를 빼면 원격이 적용한 것을 로컬이 선언하지 않는 상태가 되어 배포가 거부된다. 클래스를 export하지 않으면서 migration에만 남겨도 마찬가지라 **코드·바인딩·migration을 함께** 옮겨야 한다.

배포 검증기(`.github/scripts/staging-config.mjs`)는 태그마다 **"무엇을 하는가"**(`new_sqlite_classes` / `deleted_classes`)를 선언하게 바꿨다. 전에는 모든 태그가 클래스를 만든다고 가정해서, 삭제 migration을 표현할 방법이 없었다.

### 검증

- `wrangler deploy --dry-run` **4개 설정 전부 성공** — 여기서 migration 체인이 유효한지 판정된다
- 서버 표면(라우트 10개 × 상태코드·응답 키) **전후 차이 0**
- `npm test`: **418 passed**
- `deleted_classes` 태그를 빼보니 계약 테스트 **2건이 잡는다**(원복 후 0건) — 공허한 검사가 아니다

### 남는 것

**정정(2026-08-02):** 이 자리에 "실제 클래스 삭제는 다음 배포 때 적용된다, 이 변경 자체는 배포하지 않았다"고 적었지만 **틀렸다.** `production.yml`은 `push: branches: [main]`이라 **머지되는 순간 Production에 자동 배포된다.** PR #71 머지(`698f708`)와 함께 run `30721411251`이 돌아 성공했고, `deleted_classes`는 그때 Production에 적용됐다. 아래 「Production 자동 배포 확인」 참고.

`wrangler.jsonc`는 확장자와 달리 **순수 JSON이어야 한다.** 검증기와 `jq`가 `JSON.parse`로 읽으므로 주석을 넣으면 배포가 깨진다(`binding-health.test.mjs`에 이미 적혀 있고, 이번에 주석을 넣었다가 테스트 14건이 무관해 보이는 곳까지 무너지며 확인했다).

## Staging 배포 — 게스트 초안 DO 제거 반영 (2026-08-02)

- `698f708c03a2a430c383ac51ed1a437f38004d6e`를 run `30721628457`로 Staging에 배포했다. 배포된 Worker version은 `5bffbf33-3bd9-4ac0-886a-73eb262cc2fe`이다.
- 직전 Staging 배포는 `3f2ca3a`(2026-07-26)였다. 이번 배포는 그 사이 쌓인 **171커밋·247파일(+29,931/−14,674)**을 함께 실어 보냈다 — 온보딩 전면 개편(#54), 게스트 AI 라우트 제거와 사문 청소(#69·#71), 계획 캘린더 우선 UI(#59), font-weight 900 이관 3단계, 타이포그래피 기반 공사가 포함된다.
- **`deleted_classes` migration이 적용됐다.** 배포 로그의 바인딩 표에 `env.ENERGY_LEDGER (EnergyLedgerObject)` 하나만 남았고, 공개 health의 `bindings`에도 `GUEST_PLAN_DRAFTS`가 없다. `services.ai`는 그 바인딩 없이 `true`를 유지한다 — 의도한 결과다.

### 워크플로는 실패로 끝났지만 배포는 성공이다

- 단계 16 `Deploy isolated Staging Worker`는 성공했고, 실패한 것은 단계 19 `Verify resolved Worker bindings`다. 오류는 `health 응답에 bindings가 없습니다 — 배포본이 검증기보다 오래됐습니다`였다.
- 원인은 **전파 경쟁**이다. 단계 18 `Wait for stable Staging endpoints`가 통과한 뒤에도 검증기가 이전 버전을 읽었다. 단계 20 `Verify Staging routes, AI, and disabled billing`은 그 실패로 건너뛰어졌다.
- 건너뛴 단계 20의 판정 기준을 직접 실행해 **7건 전부 통과**를 확인했다: `environment=staging`, `services.accountStorage=true`, `services.ai=true`, `services.payments=false`, providers 4개(kakao·naver·google·apple), `GUEST_PLAN_DRAFTS` 없음, `ENERGY_LEDGER` 있음.

### 검증기 수정

`checkBindingInvariants`는 "읽기 실패"만 재시도하고 불변식 위반은 즉시 실패시켰다. 낡은 배포본이 우연히 통과하는 창을 막으려는 **옳은 선택**이지만, "배포본이 낡았다"는 판정 자체가 위반으로 분류돼 재시도 없이 떨어졌다.

낡음은 위반과 성질이 다르다 — 위반은 다시 읽어도 그대로지만 낡음은 전파가 끝나면 사라진다. 그래서 판정에 `stale` 표시를 붙이고 **그 경우에만** 다시 읽게 했다. 진짜 위반은 여전히 첫 판정에서 즉시 실패한다.

검증:
- 처음 2회만 낡은 응답을 주는 서버로 재시도가 도는 것을 확인(2회 재시도 후 통과)
- 항상 `USERS_KV=false`를 주는 서버로 **0초 만에 즉시 실패**하는 것을 확인 — 재시도가 위반을 덮지 않는다
- 살아있는 Staging에 대고 실행해 통과(exit 0)
- `npm test`: 419 passed

## Production 자동 배포 확인 — 게스트 초안 DO 제거 (2026-08-02)

- **`production.yml`은 `push: branches: [main]`이다.** main에 머지되는 순간 Production이 자동 배포된다. 앞선 두 기록에서 "Production 배포는 하지 않았다", "다음 배포 시점에 적용된다"고 적은 것은 **틀렸다** — 머지 시점에 이미 적용됐다. 그 두 줄은 정정했다.
- PR #71 머지(`698f708c03a2a430c383ac51ed1a437f38004d6e`)와 함께 run `30721411251`이 돌아 **성공**했다. `deleted_classes` migration은 2026-08-01 22:30에 Production에 적용됐다.
- PR #72 머지(`5e166c3`)도 같은 경로로 자동 배포됐다.

### 배포 후 Production health (직접 확인)

```
환경: production | paymentsEnabled: false
bindings: USERS_KV=true ENERGY_LEDGER=true AI_RATE_LIMITER=true BILLING_DB=false ASSETS=true
services: accountStorage=true, ai=true, payments=false
```

`GUEST_PLAN_DRAFTS`가 **없고** `ENERGY_LEDGER`는 있다. `services.ai`는 그 바인딩 없이 `true`를 유지한다 — 의도한 결과다. `PAYMENTS_ENABLED=false`도 그대로다.

`BILLING_DB=false`는 Staging(`true`)과 다르지만 위반이 아니다. 이 불변식은 `paymentsEnabled === true`일 때만 `BILLING_DB`를 요구한다.

### 이 사실이 뜻하는 것

**main에 머지하는 것이 곧 Production 배포다.** 이 저장소의 다른 기록들은 "Staging 인수 뒤 Production 승인" 절차를 전제로 쓰여 있지만, 실제 배선은 자동이다. 배포 게이트는 머지 전 CI이지 머지 후 승인 단계가 아니다. 위험한 변경을 머지할 때 이 점을 전제로 판단해야 한다.

## 작업 관행

- **worktree에서 `gh pr merge --delete-branch`를 쓰지 마라.** 로컬 브랜치를 지우려고 베이스를
  체크아웃하는데, `main`이 주 체크아웃에 잡혀 있으면
  `fatal: 'main' is already used by worktree at ...`로 실패한다. **머지 자체는 이미 끝난 뒤라**
  실패 메시지만 보고 머지가 안 됐다고 오해하기 쉽다(#66이 그랬다). worktree에서는
  `--delete-branch` 없이 머지하고, 원격 브랜치는 `git push origin --delete`로 따로 지워라.
- **스택 PR을 머지할 때 `--delete-branch`를 쓰지 마라.** 베이스 브랜치가 사라지면 그 위에
  쌓은 PR이 자동으로 닫히고, **닫힌 PR은 베이스를 바꿀 수 없다.** #44가 그렇게 없어졌다
  (같은 내용을 main 위로 리베이스해 #45로 다시 열어야 했다). 스택을 정리하려면 머지한 뒤
  다음 PR을 main으로 리베이스하고, 브랜치 삭제는 그 다음이다.

- **worktree에서 e2e를 돌릴 때는 `PORT`로 포트를 갈라라.** `playwright.config.js`가 포트를
  `PORT`(없으면 `E2E_PORT`, 그것도 없으면 8765) 하나에서 뽑아 `baseURL`·`webServer.url`·
  서버에 넘기는 `env.PORT`에 함께 쓴다. 예: `PORT=8899 npx playwright test`.

  그전에는 설정이 8765를 하드코딩해서 두 가지가 깨져 있었다. (1) `PORT=8899`를 줘도
  `serve-local.cjs`만 8899에 붙고 Playwright는 8765를 테스트했다. (2) 다른 worktree가 8765를
  쓰고 있으면 `reuseExistingServer: !CI`가 **아무 경고 없이** 남의 서버에 붙어 남의 HTML을
  테스트했다 — 재사용 분기가 `DEBUG=pw:webserver` 뒤에서만 로그를 남기기 때문이다. 통과·실패가
  전부 무의미해진다. worktree를 23개 굴리는 저장소에서 이건 기본 상태였다.

  그래서 `reuseExistingServer`를 **항상 `false`로** 두었다. 포트를 명시했는지로 재사용을
  허용해 볼 수도 있었지만, `.claude/launch.json`이 gitignore라 worktree 사이에서 **그대로
  복사되고**(이 저장소에서 실제로 8765인 채 복사돼 있었다) 명시했다는 사실이 "내 서버"임을
  보장하지 못한다. 이제 포트가 겹치면 Playwright가 `already used`로 크게 실패한다.
  이미 띄워 둔 서버에 붙이려면 예전처럼 `E2E_BASE_URL`로 **명시한다**(CI가 쓰는 경로이고,
  이 값을 주면 `webServer` 자체가 뜨지 않는다).

  회귀는 `playwright-port-isolation.test.mjs`가 고정한다(`npm test`에 포함).
