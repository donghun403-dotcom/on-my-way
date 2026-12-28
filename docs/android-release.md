# On My Way Android 배포

## 운영 순서

1. PR에서 웹 테스트와 Android 번들 검사를 실행한다. Android 검사는 별도 서명 키 없이 실제 AAB를 만들고 웹 파일을 대조한다.
2. main으로 병합하면 Production에서 웹 배포와 사후 검증을 진행한다. 검증을 통과한 push의 커밋이 최신 main일 때만 Android release AAB가 같은 커밋을 사용한다.
3. 기존 com.olivenrich.onmyway 앱과 업로드 키를 유지한다. 실행 번호가 versionCode가 되고 기본 버전명은 0.2.실행번호다. 빌드 결과에 서명된 AAB를 30일간 보관한다.
4. production 환경에서 AAB의 SHA-256, Play 운영 트랙, 업로드 응답, main 최신 여부를 확인한 후 심사에 제출한다. 기존 Play에 동일한 앱 내용이 있으면 제출을 생략한다. 심사 중인 변경, 초안, 단계적 출시, 중지된 버전은 자동으로 교체하지 않는다. Play 심사와 관리형 게시가 적용될 수 있으므로 제출 결과와 스토어 공개를 구분한다.
5. 웹에 짧은 간격으로 변경이 쌓일 때도 매번 앱 파일을 만든다. [Google Play API 이용 지침](https://developers.google.com/android-publisher/api_usage)에 따라 자동 제출은 최소 48시간 간격으로 묶는다. 이는 이 저장소의 운영 설정이다. 직전 자동 제출 후 48시간이 지나지 않았거나 Google에서 기존 심사 중이라고 응답하면 그 커밋에 대기 표시를 남긴다. 매일 한국 시간 06:23에 최신 main의 대기 상태만 확인하고, 운영 성공을 재확인한 후 다시 시도한다. 중간 커밋은 새 커밋으로 대체한다. 사용자가 관리하는 초안, 출시 중단 상태, 권한 오류는 임의로 해소하지 않는다.
6. 제출이 실패해도 웹 배포는 유지된다. 기존 심사가 완료되거나 자격 증명을 설정한 후, 최신 main과 같은 실행에서 실패한 publish 작업만 다시 실행한다. 더 오래된 빌드로 되돌리지 않는다. 새 main이 있다면 그 배포 상태를 확인한다.

## 최초 연결과 복구

- 기존 GitHub Actions 서명 설정 ANDROID_UPLOAD_KEYSTORE_BASE64 및 ANDROID_UPLOAD_KEYSTORE_PASSWORD를 유지한다.
- Google Play Android Developer API가 활성화된 게시용 서비스 계정에 On My Way 앱만 조회하고 프로덕션에 출시할 수 있는 권한이 필요하다. 구독 검증용 Cloudflare 키와 분리한다. 관리자, 재무, 주문 관리 권한을 추가할 필요가 없다.
- GitHub 저장소의 Settings → Environments → production → Environment secrets에 GOOGLE_PLAY_PUBLISHER_JSON을 등록한다. 서비스 계정 JSON 원문은 이 입력란에만 넣는다. 코드, 로그, 채팅, 빌드 결과물에 넣지 않는다. production 환경의 배포 브랜치는 main만 허용하는 구성을 권장한다.
- 수동 실행은 기본적으로 서명된 파일만 만든다. 수동으로 제출하려면 main과 ‘Google Play에 제출’을 선택한다. 해당 main의 Production push 성공을 다시 확인한다. 스토어에 더 큰 versionCode가 이미 있으면 충돌을 해결하기 전까지 제출하지 않는다.
- 발행 중 웹과 앱을 동시에 되돌리는 기능은 없다. 웹은 기존 Production 복구 절차를 따르고, 이미 공개한 앱은 수정한 상위 버전으로 다시 제출한다.
- 앱 안의 사진은 로컬 저장소에 남는다. 앱을 삭제하거나 저장 데이터를 지우지 말고 같은 앱을 업데이트한다. 브라우저에서 저장한 사진이 앱으로 복사되지는 않는다.

[Google API 연결](https://developers.google.com/android-publisher/getting_started) · [Play 변경 제출](https://developers.google.com/android-publisher/api-ref/rest/v3/edits/commit) · [Android 배포 실행](https://github.com/donghun403-dotcom/on-my-way/actions/workflows/android-release-aab.yml)
