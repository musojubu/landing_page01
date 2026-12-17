'use client';
import { useEffect } from 'react';
import { CHECK_ITEMS } from './check-items';

/** 원본 index.html의 스크립트(헤더, 스크롤 등장 효과, 자가진단 점수, 탭, 신청 폼)를 그대로 옮겼습니다. */
export default function LandingClient() {
  useEffect(() => {
    const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
    const ac = new AbortController();
    const on = { signal: ac.signal };
    document.documentElement.classList.add('js');

    // header
    const hdr = document.querySelector('header')!;
    const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true, signal: ac.signal });
    onScroll();
    const mb = $('menuBtn'), mn = $('mnav');
    mb.addEventListener('click', () => { const o = mn.classList.toggle('open'); mb.setAttribute('aria-expanded', String(o)); }, on);
    mn.addEventListener('click', (e) => { if ((e.target as HTMLElement).tagName === 'A') { mn.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); } }, on);

    // reveal
    const rvs = document.querySelectorAll('.rv');
    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io!.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      rvs.forEach((el) => io!.observe(el));
    } else rvs.forEach((el) => el.classList.add('in'));

    // self check
    const sum = (k?: string) => CHECK_ITEMS.filter((i) => !k || i.k === k).reduce((a, i) => a + i.w, 0);
    const max = { SEO: sum('SEO'), GEO: sum('GEO') };
    const calc = () => {
      const got = { SEO: 0, GEO: 0 };
      CHECK_ITEMS.forEach((i) => { if ($<HTMLInputElement>(i.id).checked) got[i.k] += i.w; });
      const seo = Math.round((got.SEO / max.SEO) * 100), geo = Math.round((got.GEO / max.GEO) * 100);
      const tot = got.SEO + got.GEO, n = CHECK_ITEMS.filter((i) => $<HTMLInputElement>(i.id).checked).length;
      $('sTotal').textContent = String(tot);
      $('sSeo').style.width = seo + '%'; $('sSeoT').textContent = seo + '점';
      $('sGeo').style.width = geo + '%'; $('sGeoT').textContent = geo + '점';
      $('verdict').textContent = n === 0 ? '항목을 체크하면 결과가 나타납니다.'
        : tot >= 80 ? '기반이 잘 갖춰져 있습니다. 이제 실제 AI 답변 속 인용·추천 점유율을 측정해 볼 단계입니다.'
        : tot >= 50 ? '기본기는 있지만 AI가 브랜드를 인용하기엔 빈 곳이 있습니다. 체크하지 못한 항목부터 보완해 보세요.'
        : 'AI가 우리 브랜드를 읽고 인용하기 어려운 상태일 가능성이 큽니다. 무료 자동 진단으로 우선순위를 확인해 보세요.';
    };
    $('items').addEventListener('change', calc, on);
    calc();

    // tabs
    const tabs = [...document.querySelectorAll<HTMLElement>('[role=tab]')];
    const sel = (t: HTMLElement) => tabs.forEach((b) => { const yes = b === t; b.setAttribute('aria-selected', String(yes)); b.tabIndex = yes ? 0 : -1; $(b.getAttribute('aria-controls')!).hidden = !yes; });
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => sel(b), on);
      b.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; sel(n); n.focus(); } }, on);
    });

    // package buttons -> memo
    const normUrl = (v: string) => { v = v.trim(); if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v; return v; };
    document.querySelectorAll<HTMLElement>('[data-pkg]').forEach((a) => a.addEventListener('click', () => {
      const memo = $<HTMLTextAreaElement>('memo');
      if (!memo.value) memo.value = `관심 패키지: ${a.dataset.pkg}\n`;
    }, on));

    // lead form -> /api/apply
    const f = $<HTMLFormElement>('leadForm');
    const val = (id: string) => $<HTMLInputElement>(id).value;
    const isUrl = (v: string) => { try { return /\./.test(new URL(normUrl(v)).hostname); } catch { return false; } };
    const rules: Record<string, (v: string) => boolean> = {
      company: (v) => v.trim().length > 0,
      website: (v) => isUrl(v),
      industry: (v) => !!v,
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    };
    const check = (id: string) => { const ok = rules[id](val(id)); $(id).closest('.fld')!.classList.toggle('err', !ok); $(id).setAttribute('aria-invalid', String(!ok)); return ok; };
    Object.keys(rules).forEach((id) => {
      $(id).addEventListener('blur', () => { if (val(id)) check(id); }, on);
      $(id).addEventListener('input', () => { if ($(id).closest('.fld')!.classList.contains('err')) check(id); }, on);
    });
    const agree = $<HTMLInputElement>('agree');
    agree.addEventListener('change', () => $('agreeL').classList.toggle('err', !agree.checked), on);
    const alertBox = (msg: string) => {
      let p = f.querySelector<HTMLElement>('.fail');
      if (!p) { p = document.createElement('p'); p.className = 'note fail'; p.style.color = '#DC2626'; p.setAttribute('role', 'alert'); f.insertBefore(p, $('submitBtn')); }
      p.textContent = msg;
    };
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).filter((id) => !check(id));
      $('agreeL').classList.toggle('err', !agree.checked);
      if (bad.length) { $(bad[0]).focus(); return; }
      if (!agree.checked) { agree.focus(); return; }
      $<HTMLInputElement>('website').value = normUrl(val('website'));
      const data = { company: val('company').trim(), website: val('website'), industry: val('industry'), email: val('email').trim(), memo: $<HTMLTextAreaElement>('memo').value.trim(), agree: true, hp: val('hp') };
      const btn = $<HTMLButtonElement>('submitBtn'); btn.disabled = true; btn.textContent = '전송 중…';
      try {
        const r = await fetch('/api/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(String(r.status));
        f.querySelector('.fail')?.remove();
        $('doneMsg').textContent = `${data.company}의 신청이 접수되었습니다. 영업일 기준 24시간 이내에 ${data.email}로 간이 진단 리포트(PDF)를 보내드립니다.`;
        f.classList.add('sent');
        f.reset();
      } catch {
        alertBox('전송에 실패했습니다. 잠시 후 다시 시도하거나 contact@seekai.kr로 문의해 주세요.');
      } finally { btn.disabled = false; btn.textContent = '무료 AI 노출 진단 신청하기'; }
    }, on);
    $('againBtn').addEventListener('click', () => { f.classList.remove('sent'); $('company').focus(); }, on);

    return () => { ac.abort(); io?.disconnect(); };
  }, []);
  return null;
}
