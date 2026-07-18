# 페이스코드2.0 (facecode2)

관상 + 사주 AI 운세 서비스 MVP입니다.
운명세계(destiny-world.app) 벤치마킹 - "엔진 x 고민주제" 상품 카드 구조 + 상세→입력폼→결제→AI리포트 흐름을 차용했습니다.

## 폴더 구조

```
facecode2/
├── .replit                # Replit 실행 설정
├── replit.nix             # Node.js 20 환경
├── package.json           # 루트 - client/server 동시 실행 스크립트
├── server/                # Express 백엔드
│   ├── index.js           # 서버 진입점
│   ├── routes/
│   │   ├── products.js    # 상품 목록/상세 API
│   │   ├── orders.js      # 주문 생성 API (결제 대기 상태)
│   │   ├── payments.js    # 토스페이먼츠 결제 승인 API
│   │   └── reports.js     # 완성된 리포트 조회 API
│   ├── services/
│   │   └── reportGenerator.js  # Claude 프롬프트 생성 + 리포트 생성 (결제 확정 후 호출)
│   └── data/
│       ├── products.js         # 상품 목데이터 (8개 샘플)
│       ├── sajuCalculator.js   # 실제 사주(만세력) 계산 로직
│       ├── hanjaMap.js         # 한자 간지 → 한글 매핑
│       ├── formatSaju.js       # 사주 데이터를 AI 프롬프트용 텍스트로 변환
│       ├── orderStore.js       # 주문(결제 대기) 인메모리 저장소
│       └── reportStore.js      # 완성된 리포트 인메모리 저장소
└── client/                 # React(Vite) 프론트엔드
    └── src/
        ├── App.jsx          # 라우팅
        ├── lib/
        │   └── customerKey.js  # 토스페이먼츠 customerKey 생성/보관
        ├── components/
        │   ├── BottomNav.jsx
        │   └── ProductCard.jsx
        └── pages/
            ├── Home.jsx           # 홈 - 카테고리 필터 + 상품 카드
            ├── ProductDetail.jsx  # 상품 상세 - 감성 카피 + CTA
            ├── InputForm.jsx      # 사진/생년월일 입력 → 주문 생성
            ├── Payment.jsx        # 토스페이먼츠 결제위젯 렌더링
            ├── PaymentSuccess.jsx # 결제 성공 후 서버 승인 요청 → 리포트 생성 대기
            ├── PaymentFail.jsx    # 결제 실패 안내
            ├── Loading.jsx        # 로딩 화면 (데모용)
            ├── Report.jsx         # AI 리포트 결과 화면
            └── MyPage.jsx         # 마이페이지 (리포트 히스토리 자리)
```

## Replit에서 실행하는 법

1. 이 폴더 전체를 Replit에 업로드하거나 GitHub에 올린 뒤 Import
2. Replit 좌측 자물쇠 아이콘(Secrets)에 아래 등록
   - `ANTHROPIC_API_KEY` (`server/.env.example` 참고)
   - `TOSS_SECRET_KEY` (`server/.env.example` 참고, developers.tosspayments.com 에서 발급)
3. `client/.env` 파일을 만들고 `VITE_TOSS_CLIENT_KEY` 등록 (`client/.env.example` 참고)
4. Run 버튼 클릭 → `npm run dev` 실행됨 (client + server 동시 구동)
5. Vite가 5173 포트, Express가 3001 포트에서 실행되며 `/api`는 Vite가 프록시함

## 결제 흐름 (토스페이먼츠 v2 결제위젯)

```
InputForm (사진/생년월일 입력)
  → POST /api/orders          [주문 생성, 상태: pending, 금액은 서버의 product.price 사용]
  → Payment 페이지             [결제위젯 렌더링, widgets.requestPayment() 호출]
  → 토스 결제창                [사용자가 결제수단 선택 후 결제]
  → successUrl(/payment/success) 로 리다이렉트 (paymentKey, orderId, amount 쿼리 파라미터 포함)
  → POST /api/payments/confirm [서버가 금액 재검증 후 토스 결제 승인 API 호출]
  → 결제 승인 성공 시 generateReport() 호출 → AI 리포트 생성
  → /report/:reportId 로 이동
```

**보안 핵심 포인트**
- 결제 금액은 클라이언트가 아니라 항상 서버의 `product.price`를 사용합니다. `/api/payments/confirm`에서
  클라이언트가 보낸 금액과 주문 생성 시 저장된 금액이 다르면 결제를 거부합니다 (위변조 방지).
- AI 리포트는 결제가 실제로 승인된 이후에만 생성됩니다. 주문 생성 단계에서는 리포트를 만들지 않습니다.
- 결제 확정 후에는 얼굴 사진 원본을 서버 메모리에서 즉시 파기합니다 (개인정보 최소 보관).

⚠️ 테스트 시 주의: 이 프로젝트를 만든 샌드박스 환경에서는 `api.tosspayments.com`으로의 아웃바운드
네트워크가 막혀 있어 실제 결제 승인 API 호출까지는 확인하지 못했습니다. 요청 구성(헤더, Basic 인증
인코딩, 금액 검증 로직)은 코드 레벨로 검증했고, `@tosspayments/tosspayments-sdk` v2 위젯 API도
실제 타입 정의를 확인하며 구현했습니다. Replit에서 실제 테스트 키로 최종 확인해보세요.

## 사주 계산 로직 상세

`calculateSaju({ birthDate, birthTime, gender })`는 다음을 반환합니다.

```js
{
  pillars: { year, month, day, time },  // 간지(한글/한자), 오행, 십신
  dayMaster: { korean: "갑", element: "목" },  // 일간(본인을 대표하는 오행)
  fiveElements: { 목: 3, 화: 0, 토: 1, 금: 3, 수: 1 },
  daeyun: [{ ageRange: "7~16세", ganZhi: "을유" }, ...]  // 10년 단위 대운
}
```

- 출생시간이 없으면 시주는 `unreliable: true`로 표시되고, 오행 카운트에서도 자동 제외됩니다.
- 절기(24절기) 기준 월주 계산, 60갑자 순환 기반 일주, 성별에 따른 대운 순행/역행까지
  `lunar-javascript`가 정확히 처리합니다 (직접 천문 계산을 구현할 필요 없음).
- AI(Claude)는 이 계산 결과를 "바꾸지 말고 그대로 근거로 활용"하도록 프롬프트에 명시되어
  있어, 사주 데이터 자체의 오류 가능성을 차단합니다.

## 지금 상태

✅ 완료
- 홈 화면 (카테고리 필터, 상품 카드 가로 스크롤)
- 상품 상세 페이지
- 입력 폼 (사진 업로드 / 생년월일시 / 성별)
- 실제 사주(만세력) 계산 로직 (`server/data/sajuCalculator.js`)
- 사주 데이터를 AI가 읽기 좋은 한글 요약으로 변환 (`server/data/formatSaju.js`)
- 상품 컨텍스트를 반영한 Claude 프롬프트 (`server/services/reportGenerator.js`)
- **토스페이먼츠 v2 결제위젯 연동** (주문 생성 → 결제 → 서버 승인 → 리포트 생성 전체 흐름)
- Claude Vision 연동 리포트 생성 — 실제 anthropic API 호출까지 엔드투엔드 테스트 완료
- 리포트 결과 화면

🚧 TODO (다음 단계에서 채워야 할 부분)
1. **DB 연동**: 현재 주문/리포트는 서버 메모리(Map)에 저장됩니다. 재시작하면 사라짐.
   PostgreSQL(Replit 제공) + 유저 계정 시스템으로 교체 필요.
2. **궁합 상품용 상대방 정보 입력 필드** 추가 (InputForm.jsx에 TODO 표시됨) — 상대방의
   사주도 계산해서 두 사람의 오행/십신을 비교하는 로직 추가 필요.
3. **개인정보처리방침**: 얼굴 사진 저장/파기 정책 명시 (한국 개인정보보호법 대응).
4. **통신판매업 신고** 및 사업자 정보 하단 표기 (전자상거래법 대응).
5. **일간 강약(신강/신약) 판정**: 현재는 오행 개수만 세고 있는데, 정교한 사주 해석을 위해
   월지 기준 득령/득지/득세 판단 로직을 추가하면 십신 해석의 정확도가 올라갑니다.
6. **환불 처리**: 토스페이먼츠 결제취소 API(`/v1/payments/{paymentKey}/cancel`) 연동 및
   환불규정 페이지 작성 (전자상거래법상 필수).
7. **웹훅 연동**: 가상계좌 입금 완료 등 비동기 결제 상태 변경을 반영하려면
   토스페이먼츠 웹훅 등록이 필요합니다.
