---
description: 스프린트 계획 — 마일스톤 잔여 이슈를 Todo 로 승격
---

인자: $ARGUMENTS  (마일스톤 이름 또는 번호)

platform-ops 스킬(§7)의 gh CLI 를 사용해 보드를 조작한다.

## 절차

1. 지정 마일스톤의 Backlog 이슈를 우선순위(Priority 필드) + 의존관계 순으로 읽는다
   ```bash
   gh project item-list 2 --owner ms9648 --format json \
     | jq '[.items[] | select(.status == "Backlog")]'
   ```

2. 이번 스프린트에 포함할 이슈 후보를 우선순위·의존관계·팀 역량으로 정렬해
   **Todo 승격안**을 사람에게 제시한다
   - 표 형식: 이슈번호 / 제목 / Priority / 의존 이슈 / 예상 난이도

3. **[사람 확인]** 사람이 승격 목록을 확정하면 보드 Status 를 Backlog → Todo 로 전이한다
   ```bash
   gh project item-edit --id <ITEM_ID> --project-id PVT_kwHOApzjFM4Bbvod \
     --field-id PVTSSF_lAHOApzjFM4BbvodzhWd9Qo --single-select-option-id 1726c16f
   ```

4. 승격된 이슈 목록을 요약 보고하고 `/cb:work-start` 실행을 안내한다
