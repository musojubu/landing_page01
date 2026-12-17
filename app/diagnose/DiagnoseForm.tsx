'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DiagnoseForm({ defaultUrl, email, dailyLimit }: { defaultUrl: string; email: string; dailyLimit: number }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const keywords = [f.get('k1'), f.get('k2')].map((v) => String(v || '').trim()).filter(Boolean);
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: f.get('url'), brand: f.get('brand'), industry: f.get('industry') || null, keywords, sendEmail: f.get('sendEmail') === 'on' }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || '진단을 시작하지 못했습니다.');
      router.push(`/report/${j.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '진단을 시작하지 못했습니다.');
      setBusy(false);
    }
  }

  return (
    <form className="card f" onSubmit={onSubmit}>
      <div className="fld">
        <label htmlFor="url">웹사이트 주소<em>*</em></label>
        <input id="url" name="url" type="text" inputMode="url" defaultValue={defaultUrl} placeholder="https://우리브랜드.kr" required />
      </div>
      <div className="row2">
        <div className="fld">
          <label htmlFor="brand">브랜드명<em>*</em></label>
          <input id="brand" name="brand" type="text" placeholder="예: SeekAI" required maxLength={60} />
          <small className="muted">AI 답변에서 찾을 이름입니다. 한글·영문 이름이 다르면 대표 이름을 적어 주세요.</small>
        </div>
        <div className="fld">
          <label htmlFor="industry">업종</label>
          <select id="industry" name="industry" defaultValue="">
            <option value="">선택 안 함</option>
            <option>B2B SaaS</option>
            <option>제조·산업재</option>
            <option>컨설팅·전문 서비스</option>
            <option>이커머스·D2C</option>
            <option>뷰티·화장품</option>
            <option>건강기능식품</option>
            <option>교육</option>
            <option>병원·의료</option>
            <option>기타</option>
          </select>
        </div>
      </div>
      <div className="fld">
        <label htmlFor="k1">고객이 AI에게 물어볼 만한 주제 (최대 2개)</label>
        <div className="row2">
          <input id="k1" name="k1" type="text" maxLength={40} placeholder="예: 중소기업 협업툴" />
          <input id="k2" name="k2" type="text" maxLength={40} placeholder="예: 비건 선크림" aria-label="두 번째 주제" />
        </div>
        <small className="muted">“○○ 추천해줘” 질문에 우리 브랜드가 나오는지 확인합니다. 비워두면 업종으로 질문합니다.</small>
      </div>
      <label className="agree">
        <input type="checkbox" name="sendEmail" defaultChecked />
        <span>결과 보고서(PDF)를 {email || '로그인 이메일'}로 받기</span>
      </label>
      {error ? <p className="alert" role="alert">{error}</p> : null}
      <button className="btn pri" type="submit" disabled={busy}>{busy ? '진단을 시작하는 중…' : '자동 진단 시작'}</button>
      <p className="tiny muted">하루 {dailyLimit}회까지 무료로 진단할 수 있습니다. AI 답변은 질문 시점과 환경에 따라 달라질 수 있습니다.</p>
    </form>
  );
}
