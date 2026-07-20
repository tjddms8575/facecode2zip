export default function PrivacyPolicy() {
  return (
    <div className="px-4 pt-6 pb-10 text-sm text-gray-300 leading-relaxed">
      <h1 className="text-lg font-bold text-white mb-4">개인정보처리방침</h1>

      <p className="text-xs text-gray-500 mb-6">
        ※ 이 페이지는 초안입니다. 실제 서비스 오픈 전에 변호사 또는 개인정보보호 전문가의 검토를 받으세요.
        아래 항목은 최소한의 뼈대이며, 실제 수집 항목·보관 기간·제3자 제공 현황에 맞게 반드시 수정해야 합니다.
      </p>

      <section className="mb-5">
        <h2 className="font-semibold text-white mb-2">1. 수집하는 개인정보 항목</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>얼굴 사진 (관상 분석 상품 이용 시, 분석 목적에 한해 일시적으로 처리)</li>
          <li>생년월일시, 성별 (사주 계산 목적)</li>
          <li>결제 정보 (결제대행사 토스페이먼츠를 통해 처리되며, 당사는 카드번호 등을 직접 저장하지 않습니다)</li>
          <li>서비스 이용 기록, 접속 로그</li>
        </ul>
      </section>

      <section className="mb-5">
        <h2 className="font-semibold text-white mb-2">2. 개인정보의 보관 및 파기</h2>
        <p>
          얼굴 사진은 결제 확정 후 AI 리포트 생성이 완료되면 즉시 파기합니다.
          그 외 정보는 관련 법령에 따른 보관 기간이 없는 한 이용 목적 달성 후 지체 없이 파기합니다.
        </p>
      </section>

      <section className="mb-5">
        <h2 className="font-semibold text-white mb-2">3. 광고 서비스 제공을 위한 정보 처리</h2>
        <p>
          당사는 Google AdSense를 통해 광고를 게재하며, Google을 포함한 제3자 광고 제공업체는
          쿠키를 사용해 이용자의 관심사에 기반한 광고를 게재할 수 있습니다. 이용자는{" "}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noreferrer"
            className="text-brand-400 underline"
          >
            Google 광고 설정
          </a>
          에서 맞춤 광고를 비활성화할 수 있습니다.
        </p>
      </section>

      <section className="mb-5">
        <h2 className="font-semibold text-white mb-2">4. 이용자의 권리</h2>
        <p>이용자는 언제든지 자신의 개인정보 열람, 정정, 삭제, 처리정지를 요청할 수 있습니다.</p>
      </section>

      <section>
        <h2 className="font-semibold text-white mb-2">5. 문의처</h2>
        <p>개인정보 관련 문의: (사업자 이메일/연락처를 입력하세요)</p>
      </section>
    </div>
  );
}
