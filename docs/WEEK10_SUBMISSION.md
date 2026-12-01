# 10주차 제출: 멀티 플랫폼 배포 자동화

검증일: 2026-12-02 (KST)

## 제출 링크

- [GitHub Pages 프런트엔드 배포 워크플로우](../.github/workflows/week9-evidence-pages.yml)
- [Cloudflare 배포 검증 워크플로우](../.github/workflows/week10-cloudflare.yml)
- [Docker 빌드·검증·게시 워크플로우](../.github/workflows/container-publish.yml)
- [정기 헬스체크 워크플로우](../.github/workflows/week10-deployment-monitor.yml)
- [Cloudflare 라이브 URL](https://artguard.keunsu2889.workers.dev/)
- [Cloudflare 헬스체크](https://artguard.keunsu2889.workers.dev/health)

## 요구사항과 구현

| 요구사항 | 구현 및 증빙 | 검증 상태 |
| --- | --- | --- |
| GitHub Pages 프런트엔드 자동 배포 | main의 frontend 변경 → Node 빌드 → Pages artifact → deploy-pages. 기존 9주차 증빙 루트는 보존하고 `/ArtGuard/app/`에 앱 배포 | 배포 성공 및 앱·JS·CSS HTTP 200 확인 |
| PR 프리뷰 환경 | Cloudflare Workers Builds에서 GitHub ArtGuard 연결 및 Enable Preview builds 활성화. Preview command는 `npx wrangler preview`, 운영은 main | PR #45 자동 프리뷰 배포 성공, HTTP 200 및 운영과 분리 확인 |
| Docker 배포 파이프라인 전략 | 다단계 이미지, 비루트 실행, HEALTHCHECK, PR smoke test, main GHCR 게시, SHA 고정 배포·롤백 | 기존 자동화 코드 및 아래 전략 문서화 |
| 외부 클라우드 서버리스 자동 배포 | Cloudflare Workers Free + Git 연동. `wrangler.jsonc`의 Worker와 정적 파일 배포 | 최초 배포 및 로그인 제거 후 Git push 자동 재배포 확인 |
| 헬스체크·모니터링 | `/health`, Workers Observability 로그, 매일 HTTP 상태·응답 시간 검사와 Actions artifact | 공개 3개 엔드포인트 HTTP 200 확인. 정기 워크플로우 추가 |

### 실행 결과

- [Pages 배포 성공 실행 (attempt 2)](https://github.com/KTheES/ArtGuard/actions/runs/46602287460/attempts/2)
- [GitHub Pages 프런트엔드 라이브 URL](https://kthees.github.io/ArtGuard/app/)
- [Cloudflare 코드 검증 성공 실행](https://github.com/KTheES/ArtGuard/actions/runs/46602287447)
- [Docker 빌드·게시 성공 실행](https://github.com/KTheES/ArtGuard/actions/runs/46601260005)
- [헬스체크 성공 실행 및 JSON artifact](https://github.com/KTheES/ArtGuard/actions/runs/46602287616)

## PR 프리뷰 실검증 (2026-12-02)

- [검증 PR #45](https://github.com/KTheES/ArtGuard/pull/45)
- [프리뷰 라이브 URL](https://week10-preview-verification-artguard.keunsu2889.workers.dev/)
- [검증한 배포의 고유 URL](https://5381cc0e-artguard.keunsu2889.workers.dev/)
- [Cloudflare 자동 배포 성공 체크](https://github.com/KTheES/ArtGuard/pull/45/checks?check_run_id=142875727061)
- [공개 HTTP 검증 JSON](../reports/week10/preview-verification.json)

PR 브랜치 `week10-preview-verification`의 커밋 `12f2593bcd7449331abccb424d639ff1fd9e6e41` 푸시로 프리뷰가 자동 생성됐다. 프리뷰는 `WEEK 10 · PR PREVIEW` 표시, 운영은 `CREATOR WORKSPACE` 표시를 유지하여 main에 병합하지 않고 변경을 확인할 수 있다. 프리뷰 홈페이지·app.js·health 모두 HTTP 200이며 브라우저에서 로그인 없이 등록 양식을 여는 것까지 확인했다. 실제 파일 저장·탐지는 검증 대상에 포함하지 않는다.

최초 빌드는 `wrangler.jsonc`의 `previews` 블록 누락으로 실패했다. 별도의 프리뷰 환경변수를 추가한 후 테스트 4개 및 Cloudflare 빌드·배포가 성공했다. PR은 제출 증빙을 위해 열린 상태로 보존한다. PR을 닫거나 프리뷰를 삭제하면 주소가 더 이상 유지되지 않을 수 있다.

## 배포 흐름

1. main의 프런트엔드 변경 시 GitHub Actions가 공개 정적 파일을 빌드해 GitHub Pages에 자동 배포한다.
2. 같은 Git 변경을 Cloudflare Workers Builds가 수신한다. Worker 테스트와 정적 빌드 성공 후 `npx wrangler deploy`로 운영에 배포한다. GitHub의 Cloudflare 검증 워크플로우 자체가 Cloudflare에 게시하는 것은 아니다.
3. PR/비운영 브랜치는 Cloudflare preview 명령으로 별도 프리뷰를 생성하도록 설정했다. 운영 main에 병합하기 전에 프리뷰에서 확인한다.
4. 매일 09:23 KST에 공개 홈페이지, `/health`, `/runtime-config.js`를 검사한다. HTTP 실패·잘못된 응답·15초 타임아웃은 작업 실패로 표시하고 JSON을 14일 보관한다. 배포 직후 검사에서는 이전 운영 버전이 응답할 수 있으므로 이 검사만으로 새 commit 배포를 증명하지 않는다.
5. Workers의 Observability는 [설정 파일](../wrangler.jsonc)의 `observability.enabled: true`로 활성화한다. Cloudflare Metrics에서 요청·오류 지표를 확인할 수 있다. 유료 알림 서비스나 요금제 변경은 사용하지 않았다.

## Docker 기반 배포 전략

- [Dockerfile](../frontend/Dockerfile): Node 빌드 단계에서 lint/test/build, 실행 단계에는 결과물만 복사하며 `USER node`로 실행한다.
- PR: 이미지 로컬 빌드 → 컨테이너 실행 → Docker HEALTHCHECK 및 HTTP smoke test. PR에서는 GHCR에 게시하지 않는다.
- main: 같은 검증 통과 후 GHCR에 `latest` 및 `sha-<전체 커밋>` 태그로 게시한다. 기존 `PACKAGES_TOKEN` secret을 사용한다.
- 컨테이너 플랫폼 운영 배포 시에는 검증한 이미지 digest를 고정하여 승격하고 새 컨테이너 health 확인 후 트래픽을 전환한다. 실패 시 이전 정상 digest로 복귀한다. 이는 배포 전략이며 이번 무료 클라우드 실배포는 Workers 서버리스 방식이다.
- Workers 롤백은 Cloudflare Deployments에서 이전 정상 버전을 선택하거나 main 변경을 revert하여 재배포한다. Cloudflare에서 Docker 컨테이너를 유료 실행하지 않는다.

## 앱의 기능 범위와 비용 조건

회원가입·로그인은 제거했다. 이번 배포의 서버리스 기능은 환경변수 기반 Feature Flag 설정 제공과 헬스체크다. 작품 저장·외부 상품 탐지용 Spring/AI 서버는 배포하지 않았다. `/health`의 `backend: not-configured`는 이를 명시한다. 프런트엔드 배포 성공을 전체 작품 보호 서비스 완성으로 표현하지 않는다.

브라우저 내부 저장은 구현하지 않았다. 이를 추가해도 특정 브라우저 안의 저장·조회 기능에 해당하며 클라우드 DB 저장이나 실제 탐지로 볼 수 없다. 이 과제의 배포 자동화 검증과 별개다.

Cloudflare Workers Free를 사용하며 유료 전환, 카드 등록, GCP/AWS 리소스 생성은 하지 않았다. GitHub Actions 및 Packages는 기존 계정의 무료 범위와 지출 차단 설정을 유지한다.
