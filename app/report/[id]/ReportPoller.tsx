'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const STEPS = ['웹사이트에 접속하는 중', 'robots.txt · llms.txt · 사이트맵 확인', '구조화 데이터와 메타 태그 분석', 'AI에게 브랜드를 물어보는 중', '보고서 만드는 중'];

export default function ReportPoller({ id, brand, url }: { id: string; brand: string; url: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t1 = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 9000);
    const t2 = setInterval(async () => {
      const r = await fetch(`/api/diagnose/${id}`, { cache: 'no-store' }).catch(() => null);
      const j = r?.ok ? await r.json() : null;
      if (j && (j.status === 'done' || j.status === 'error')) router.refresh();
    }, 3000);
    return () => {
      clearInterval(t1);
      clearInterval(t2);
    };
  }, [id, router]);

  return (
    <div className="card center" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <h1>{brand} 진단 중입니다</h1>
      <p className="muted">{url}</p>
      <ol className="steps">
        {STEPS.map((s, i) => <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''}>{s}</li>)}
      </ol>
      <p className="tiny muted">보통 1~2분 걸립니다. 이 창을 닫아도 진단은 계속되고, 끝나면 메일로 보고서를 보내드립니다.</p>
    </div>
  );
}
