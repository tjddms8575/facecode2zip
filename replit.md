# 페이스코드2.0 (facecode2)

관상 + 사주 AI 운세 서비스 MVP.  
React(Vite) 프론트엔드 + Express 백엔드 구조.

## 프로젝트 구조

```
facecode2/
├── package.json        # 루트 — concurrently로 client + server 동시 실행
├── server/             # Express 백엔드 (포트 3001)
│   ├── index.js
│   ├── routes/         # products, orders, payments, reports
│   ├── services/       # reportGenerator.js (Claude 연동)
│   └── data/           # 사주 계산, 상품 목데이터, 인메모리 저장소
└── client/             # React(Vite) 프론트엔드 (포트 5000)
    └── src/
        ├── App.jsx
        ├── components/
        └── pages/      # Home, ProductDetail, InputForm, Payment, Report 등
```

## 실행 방법

워크플로 **Start application** (`npm run dev`) 을 실행합니다.  
- Vite 개발 서버: 포트 **5000** (Replit 웹뷰)  
- Express API 서버: 포트 **3001** (`/api` 경로는 Vite가 프록시)

## 필수 Secrets (Replit 자물쇠 아이콘에 등록)

| 키 | 설명 |
|---|---|
| `ANTHROPIC_API_KEY` | Claude AI 리포트 생성 (console.anthropic.com) |
| `TOSS_SECRET_KEY` | 토스페이먼츠 서버 시크릿 키 (developers.tosspayments.com) |
| `VITE_TOSS_CLIENT_KEY` | 토스페이먼츠 클라이언트 키 (빌드 시 번들에 포함) |

> `VITE_TOSS_CLIENT_KEY`는 `client/vite.config.js`의 `define` 옵션을 통해  
> `process.env`에서 읽어 `import.meta.env.VITE_TOSS_CLIENT_KEY`로 주입됩니다.  
> 별도 `client/.env` 파일 없이 Replit Secrets만으로 동작합니다.

## 결제 흐름 요약

```
InputForm → POST /api/orders → Payment(토스위젯) → successUrl
→ POST /api/payments/confirm(서버 금액 재검증 + 토스 승인 API)
→ generateReport(Claude Vision) → /report/:reportId
```

## 주요 TODO (다음 단계)

- **DB 연동**: 현재 주문/리포트는 서버 메모리에만 저장 — 재시작 시 소멸
- **궁합 상품** 입력 필드 추가 (InputForm.jsx에 TODO 표시)
- **환불 처리**: 토스페이먼츠 결제취소 API 연동
- **웹훅**: 가상계좌 입금 완료 처리
- **개인정보처리방침** 및 통신판매업 신고 표기

## User preferences

- 프로젝트 언어: 한국어 코드베이스 / 코멘트 혼용
