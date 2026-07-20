import { useEffect, useRef } from "react";

export default function AdBanner() {
  const insRef = useRef(null);

  useEffect(() => {
    try {
      if (
        insRef.current &&
        !insRef.current.getAttribute("data-adsbygoogle-status")
      ) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (err) {
      console.error("애드센스 로드 오류:", err);
    }
  }, []);

  return (
    <ins
      ref={insRef}
      className="adsbygoogle"
      style={{ display: "block", textAlign: "center" }}
      data-ad-layout="in-article"
      data-ad-format="fluid"
      data-ad-client="ca-pub-6471327376468278"
      data-ad-slot="2759842627"
    />
  );
}
