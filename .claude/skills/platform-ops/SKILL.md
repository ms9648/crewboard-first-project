---
name: platform-ops
description: >
  GitHub Projects v2 보드 운영 규약. 이슈 생성·상태 전이·PR 조작의
  표준 gh CLI 명령, 보드 모델, 식별자를 정의한다.
  보드 조작이 필요한 모든 상황에서 참조한다.
---

# 플랫폼 연동 규약 — GitHub (github.com)

## 1. 보드 모델 (Projects v2)

| 필드 | 타입 | 값 |
|------|------|----|
| Status | 단일 선택 | `Backlog` `Todo` `In Progress` `Review` `Testing` `Blocked` `Done` |
| Phase | 단일 선택 | `기획` `설계` `구현` `테스트` `문서` `운영` |
| Priority | 단일 선택 | `P0` `P1` `P2` |
| Agent | 단일 선택 | `planner` `architect` `designer` `developer` `tester` `reviewer` `doc-writer` |
| Rework | 숫자 | 재작업 횟수 (3 도달 시 ESCALATE) |

상태 전이 허용 경로 (이외 전이는 금지):

```
Backlog → Todo → In Progress → Review → Testing → Done
                     ↑            │         │
                     └── REWORK ──┴─ FAIL ──┘
任意 상태 → Blocked → (해소 시) 직전 상태 복귀
```

> **PR과 상태의 관계**: PR(Draft)은 developer가 REPORT와 함께 생성하고 **Review 전이 시 존재**.
> Review+Testing 동안 열려 있으며, **사람이 GitHub에서 머지한 시점에 Done 전이**.
> Done 전이는 PM이 머지 확인(§7.4) 후 수행 — 머지 이전에는 절대 Done으로 올리지 않는다.

## 2. 이슈 템플릿 (.github/ISSUE_TEMPLATE/task.md)

```markdown
## 목적
(이 작업이 왜 필요한가 — 1~2문장)

## 작업 내용
(무엇을 하는가)

## 수용 기준 (AC)        ← 이 섹션이 비어 있으면 PM 은 디스패치하지 않는다
- [ ] AC1: Given … When … Then …
- [ ] AC2: …

## 참조
- 설계: docs/20-design/…
- 관련 이슈: #…

## 산출물 위치 규약
- (예: src/main/java/…, docs/30-test/TR-<번호>.md)
```

## 3. gh CLI 표준 조작

```bash
# ── 보드 현황 읽기 (세션 시작 루틴) ──────────────────────────────────────
gh project item-list 2 --owner ms9648 --format json \
  | jq '[.items[] | {title, status: .status, number: .content.number}]'

# ── 이슈 생성 (PM 전용) ─────────────────────────────────────────────────
# ⚠️ 3단계 1쌍. item-add 누락 = 보드 누락 = G2(SSOT) 위반.
#    gh issue create 만으로는 Projects v2 보드에 안 올라온다.
#    아래 세 줄은 분리 실행 금지.
URL=$(gh issue create --title "..." --body-file /tmp/issue-body.md \
  --label "phase:구현" --milestone "<MS>")
ITEM_ID=$(gh project item-add 2 --owner ms9648 --url "$URL" --format json | jq -r '.id')
# 신규 이슈의 초기 Status = Backlog (Todo 승격은 /cb:plan-sprint 가 수행)
gh project item-edit --id "$ITEM_ID" --project-id PVT_kwHOApzjFM4Bbvod \
  --field-id PVTSSF_lAHOApzjFM4BbvodzhWd9Qo --single-select-option-id 32397ec8

# ── 상태 전이 (PM 전권) ──────────────────────────────────────────────────
gh project item-edit --id <ITEM_ID> --project-id PVT_kwHOApzjFM4Bbvod \
  --field-id PVTSSF_lAHOApzjFM4BbvodzhWd9Qo --single-select-option-id <OPTION_ID>

# ── 에이전트 보고/증거 게시 (서브에이전트는 코멘트만 허용) ─────────────────
gh issue comment <번호> --body-file /tmp/report.md

# ── developer: 브랜치 push + Draft PR 생성 ──────────────────────────────
git push origin <feature-브랜치>
gh pr create --draft \
  --title "<type>(#이슈번호): 요약" \
  --body-file /tmp/pr-body.md \
  --base main
# PR 본문은 §7.5.2 템플릿 사용, Closes #이슈번호 포함
# 재작업 시: 새 PR 생성 금지 — 같은 브랜치에 push 하면 기존 PR 이 자동 갱신됨

# ── PM: 검증 완료 후 PR 승인 ─────────────────────────────────────────────
# Draft → Ready (검증 증거 3종 체크리스트 채운 후)
gh pr ready <PR번호>
# PM 정식 승인 (GitHub에 검증 흔적 기록)
gh pr review <PR번호> --approve \
  --body "검증 종합: reviewer APPROVE(#코멘트링크), tester PASS(docs/30-test/TR-N.md), AC 대조 완료"

# ── PM: 머지 재확인 (Discord 웹훅 수신 후 즉시 실행) ─────────────────────
gh pr view <PR번호> --json state,mergedAt
# state == "MERGED" 확인 후에만 Done 전이 + 이슈 close

# ── 이슈 close (PM 전권, Done 전이와 동시에) ──────────────────────────────
gh issue close <번호> --comment "검증 완료. 증거: <코멘트 링크>"
```

## 이 프로젝트의 식별자

> 부트스트랩 Step 4 완료 후 아래 값을 채운다. PM 이 매번 조회하지 않도록.

| 항목 | 값 |
|------|-----|
| Owner | ms9648 |
| Repository | crewboard-first-project |
| Project Number | 2 |
| Project ID (PID) | PVT_kwHOApzjFM4Bbvod |
| Status Field ID | PVTSSF_lAHOApzjFM4BbvodzhWd9Qo |
| Backlog Option ID | 32397ec8 |
| Todo Option ID | 1726c16f |
| In Progress Option ID | a29b0a65 |
| Review Option ID | 5189abe7 |
| Testing Option ID | a6cf216f |
| Blocked Option ID | 2d792cb1 |
| Done Option ID | 08d78cbc |
| Phase Field ID | PVTSSF_lAHOApzjFM4BbvodzhWd9xU |
| Priority Field ID | PVTSSF_lAHOApzjFM4BbvodzhWd9xc |
| Agent Field ID | PVTSSF_lAHOApzjFM4BbvodzhWd9yU |
| Rework Field ID | PVTF_lAHOApzjFM4BbvodzhWd9qw |
