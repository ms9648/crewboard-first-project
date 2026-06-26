---
description: 특정 이슈에 reviewer+tester 를 즉시 투입해 검증만 수행
---

인자: $ARGUMENTS  (이슈 번호, 예: #14)

pm-orchestration 스킬 §4 검증 게이트 절차를 수행한다.

## 절차

1. 이슈 번호로 이슈 본문·AC·코멘트 전체를 읽는다
   ```bash
   gh issue view <번호> --comments
   ```

2. **reviewer 디스패치** (MODE=code)
   - 필수 입력: 이슈 AC, developer 구현 계획 코멘트, AC-증거 매핑표, 설계 문서
   - VERDICT 수신 → 이슈 코멘트 게시 여부 확인 (reviewer 절차 4단계)

3. VERDICT 판정에 따라 분기:
   - REWORK → PM: 재작업 지시 코멘트 게시 + developer 재디스패치
   - APPROVE → **tester foreground 디스패치** (⚠️ background 금지)
     - FAIL → 결함 코멘트 + developer 재디스패치
     - PASS → PM: AC 최종 대조 (§4 a~e 전 항목)
       → `gh pr ready <N>` + `gh pr review <N> --approve`
       → 사람에게 PR 링크 + 검증 증거 3종 알림
   - ESCALATE → 사람에게 즉시 보고

4. PM 검증 게이트 체크리스트 (상태 전이 전 필수):
   a. REPORT 양식 준수 여부
   b. ARTIFACTS 파일 실제 존재 확인
   c. AC 항목 수 == 판정된 항목 수
   d. 증거 링크가 이슈 코멘트에 게시되었는가
   e. PR Draft 상태 해제 여부 (`gh pr view <N> --json isDraft`)
