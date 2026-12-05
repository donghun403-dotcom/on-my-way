-- 결과가 불명확할 때 새 카드 인증으로 중복 청구를 만들지 않는다.
-- 기존 중복 주문이 있다면 마이그레이션을 중단하고 Toss 조회로 먼저 정리한다.
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_initial_subscription
  ON billing_orders (user_id)
  WHERE purpose = 'initial_subscription' AND status IN ('created', 'pending', 'unknown');
