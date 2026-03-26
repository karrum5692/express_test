/**
 * =============================================
 * Step 7: DELETE 요청 처리하기
 * =============================================
 *
 * DELETE 요청으로 데이터를 삭제하는 방법을 배웁니다.
 *
 * 삭제 방식:
 *   Hard Delete → 데이터를 배열에서 완전히 제거 (splice)
 *   Soft Delete → deleted 플래그만 추가 (복구 가능)
 *
 * 실행 방법: node steps/step7-delete.js
 *
 * 테스트: curl -X DELETE http://localhost:8080/api/subscriptions/1
 */

import express from "express";

const app = express();
const PORT = 8888; // port충돌로 수정

app.use(express.json());

// 임시 데이터
let subscriptions = [
  {
    id: 1,
    service: "Netflix",
    price: 9900,
    cycle: "monthly",
    startDate: "2024-01-01",
  },
  {
    id: 2,
    service: "YouTube Premium",
    price: 14900,
    cycle: "monthly",
    startDate: "2024-01-15",
  },
  {
    id: 3,
    service: "Spotify",
    price: 10900,
    cycle: "monthly",
    startDate: "2024-02-01",
  },
  {
    id: 4,
    service: "Disney+",
    price: 9900,
    cycle: "monthly",
    startDate: "2024-03-01",
  },
  {
    id: 5,
    service: "ChatGPT Plus",
    price: 22000,
    cycle: "monthly",
    startDate: "2024-04-01",
  },
];

// 목록 조회 (완성됨)
app.get("/api/subscriptions", (req, res) => {
  res.json({
    success: true,
    count: subscriptions.length,
    data: subscriptions,
  });
});

// ─────────────────────────────────────────────
// TODO 1: 단일 삭제 (Hard Delete)
// ─────────────────────────────────────────────
// DELETE /api/subscriptions/:id
//
app.delete("/api/subscriptions/:id", (req, res) => {
  // 순서:
  // 1) req.params.id → Number로 변환
  // 2) subscriptions.findIndex()로 해당 ID의 인덱스를 찾으세요
  //    - 없으면 → 404 + { success: false, message: '구독을 찾을 수 없습니다' }
  // 3) 삭제 전에 해당 데이터를 변수에 저장 (응답용)
  // 4) subscriptions.splice(index, 1)로 배열에서 제거
  // 5) 응답: { success: true, message: '구독이 삭제되었습니다', data: 삭제된데이터 }
  const id = Number(req.params.id);
  const index = subscriptions.findIndex((sub) => sub.id === id);

  if (index === -1) {
    return res
      .status(404)
      .json({ success: false, message: "구독을 찾을 수 없습니다" });
  }

  const deleted = subscriptions[index];
  subscriptions.splice(index, 1);

  res.json({ success: true, message: "구독이 삭제되었습니다", data: deleted });
});

// ─────────────────────────────────────────────
// TODO 2: 여러 항목 삭제
// ─────────────────────────────────────────────
// DELETE /api/subscriptions
//

app.delete("/api/subscriptions", (req, res) => {
  // 요청 본문: { "ids": [1, 2, 3] }
  //
  // 순서:
  // 1) req.body에서 ids를 꺼내세요
  const { ids } = req.body;
  // 2) ids가 배열이 아니거나 비어있으면
  //    → 400 + { success: false, message: 'ID 배열을 제공해주세요' }

  if (!Array.isArray(ids) || ids.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "ID 배열을 제공해주세요" });
  }

  // 3) ids를 순회하면서 각각 찾아서 삭제
  //    - 찾은 것 → deletedItems 배열에 추가 후 splice
  //    - 못 찾은 것 → notFoundIds 배열에 추가

  const deletedItems = [];
  const notFoundIds = [];

  ids.forEach((id) => {
    const idx = subscriptions.findIndex((sub) => sub.id === id);

    if (idx !== -1) {
      deletedItems.push(subscriptions[idx]);
      subscriptions.splice(idx, 1);
    } else {
      notFoundIds.push(id);
    }
  });

  // 4) 응답: { success: true, message: 'N개 항목이 삭제되었습니다', deleted: [...], notFound: [...] }
  //

  res.json({
    success: true,
    message: `${deletedItems.length}개 항목이 삭제되었습니다`,
    deleted: deletedItems,
    notFound: notFoundIds,
  });
});
// 테스트:
//   curl -X DELETE http://localhost:8888/api/subscriptions \
//     -H "Content-Type: application/json" \
//     -d '{"ids": [1, 2, 999]}'

// ─────────────────────────────────────────────
// 서버 시작
// ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
