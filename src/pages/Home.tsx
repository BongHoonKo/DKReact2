import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

// import { GRAPHQL_ENDPOINT } from "../features/search/constants";
import { UiapiTotalCountQuery } from '../types/types';
import { createDataSDK } from '@salesforce/platform-sdk';

// import { callApexRest } from "../api/apexRestApi";

interface Value {
  number: string;
  title: string;
  description: string;
  icon: "ai" | "organization" | "verified";
}

interface Numbers {
  label: string;
  value: number;
}

const values: Value[] = [
  {
    number: "01",
    title: "AI부터 데이터까지",
    description: "Agentforce 인증 파트너로서 AI · 데이터 자격증 150개 이상을 보유하고, 구축을 넘어 AI 도입까지 지원합니다.",
    icon: "ai",
  },
  {
    number: "02",
    title: "Salesforce 전문 조직",
    description: "2010년부터 480건 이상의 프로젝트를 수행한 Salesforce 전문 팀입니다.",
    icon: "organization",
  },
  {
    number: "03",
    title: "검증된 전문성",
    description: "Salesforce 자격증 600개 이상을 보유한 숙련된 전문 인력이 함께합니다.",
    icon: "verified",
  },
] as const;

const numbers: Numbers[] = [
  {
    label: "함께하는 동료",
    value: 200,
  },
  {
    label: "누적 프로젝트",
    value: 480,
  },
  {
    label: "Salesforce 자격증",
    value: 600,
  },
] as const;

function CountUp({ value, duration = 1500 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let frameId = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.round(value * eased));
          if (progress < 1) frameId = requestAnimationFrame(tick);
        };
        frameId = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [value, duration]);

  return <em ref={ref}>{count}</em>;
}

function ValueIcon({ icon }: { icon: (typeof values)[number]["icon"] }) {
  const accent = "var(--lime)";
  const tint = "#e2f0f8";

  return (
    <svg
      className="mx-auto my-7 block h-[150px] w-full max-w-[160px] text-[var(--navy)]"
      viewBox="0 0 160 128"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {icon === "ai" && (
        <>
          <path
            d="M64 33V21l-7-7m23 19V17m16 16V21l7-7M64 95v12l-7 7m23-19v16m16-16v12l7 7M49 49H35l-8-8m22 23H27m22 15H35l-8 8m84-38h14l8-8m-22 23h22m-22 15h14l8 8"
            stroke={accent}
          />
          <g fill={tint} stroke={accent}>
            <circle cx="55" cy="12" r="3" />
            <circle cx="80" cy="14" r="3" />
            <circle cx="105" cy="12" r="3" />
            <circle cx="55" cy="116" r="3" />
            <circle cx="80" cy="114" r="3" />
            <circle cx="105" cy="116" r="3" />
            <circle cx="25" cy="39" r="3" />
            <circle cx="24" cy="64" r="3" />
            <circle cx="25" cy="89" r="3" />
            <circle cx="135" cy="39" r="3" />
            <circle cx="136" cy="64" r="3" />
            <circle cx="135" cy="89" r="3" />
          </g>
          <rect x="49" y="33" width="62" height="62" rx="14" fill={tint} />
          <rect x="57" y="41" width="46" height="46" rx="9" stroke={accent} />
          <path
            d="M80 48c2 10 6 14 16 16-10 2-14 6-16 16-2-10-6-14-16-16 10-2 14-6 16-16Z"
            fill={accent}
            stroke={accent}
          />
        </>
      )}
      {icon === "organization" && (
        <>
          <path d="M80 52v26m-44 0V67h88v11" stroke={accent} />
          <rect x="53" y="18" width="54" height="34" rx="8" fill={tint} />
          <circle cx="67" cy="35" r="4" fill={accent} stroke="none" />
          <path d="M78 32h17m-17 7h12" />
          <g fill={tint}>
            <rect x="18" y="78" width="36" height="32" rx="7" />
            <rect x="62" y="78" width="36" height="32" rx="7" />
            <rect x="106" y="78" width="36" height="32" rx="7" />
          </g>
          <path d="M29 91h14m-14 7h8m36-7h14m-14 7h8m36-7h14m-14 7h8" />
          <circle cx="80" cy="67" r="4" fill={accent} stroke="var(--paper)" />
        </>
      )}
      {icon === "verified" && (
        <>
          <path
            d="m57 71-13 37 16-5 10 12 9-32Z"
            fill={tint}
            stroke={accent}
          />
          <path
            d="m103 71 13 37-16-5-10 12-9-32Z"
            fill={tint}
            stroke={accent}
          />
          <circle cx="80" cy="52" r="36" fill={tint} />
          <circle cx="80" cy="52" r="27" fill="var(--paper)" stroke={accent} />
          <path d="m68 52 8 8 16-16" stroke={accent} strokeWidth="4" />
        </>
      )}
    </svg>
  );
}

export default function HomePage() {
  const [totalCount, setTotalCount] = useState(0);
  const mainRef = useRef<HTMLElement>(null);

  async function getTotalCount() {
    const totalCountQuery = `
      query getJobTotalCount {
        uiapi {
          query {
            Job__c {
              totalCount
            }
          }
        }
      }
    `;

    const sdk = await createDataSDK();
    const result = await sdk.graphql!.query<UiapiTotalCountQuery<'Job__c', { totalCount: number }>>({
      query: totalCountQuery,
    });
    console.log('totalCount result:', result);
    setTotalCount(result.data?.uiapi.query.Job__c.totalCount || 0);

    // const response = await fetch(GRAPHQL_ENDPOINT, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${import.meta.env.VITE_SF_ACCESS_TOKEN}`,
    //   },
    //   body: JSON.stringify({ query: totalCountQuery }),
    // });
    // const data = await response.json();
    // console.log('totalCount data:', data);
    // setTotalCount(data?.data?.uiapi?.query?.Job__c?.totalCount || 0);
  }

  useEffect(() => {
    // callApexRest<string>('/react/totalCount', {
    //   method: 'POST',
    //   body: {
    //     objectName: 'Job__c',
    //     whereClause: '',
    //   },
    // }).then((result) => {
    //   console.log('getTotalCount result:', result);
    //   setTotalCount(parseInt(result) || 0);
    // });
    getTotalCount();
  }, []);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;

    const targets = root.querySelectorAll<HTMLElement>('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <main ref={mainRef}>
      <section className="hero">
        <video
          className="hero-video"
          src="https://dkbmc-homepage.s3.ap-northeast-2.amazonaws.com/upload/homepage/Resource/video/261113_Renewal/P01_KOEN_main_01-hero.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="hero-content">
          <div className="eyebrow">DKBMC CAREERS</div>
          <h1 className="title">
            고객의 IT 환경을
            <br />
            <em>재조정</em>합니다.
          </h1>
          <p>
            Salesforce 솔루션을 중심으로 DKBMC의 확장 솔루션들을 통해<br />
            고객의 IT환경을 재조정합니다.
          </p>
          <div className="hero-actions">
            <Link to="/jobs" className="button button-accent">
              채용 공고 보기 <span>→</span>
            </Link>
            <Link to="/inquiry" className="text-link">
              채용팀에 문의하기 <span>↗</span>
            </Link>
          </div>
        </div>
        <div className="hero-stat">
          <strong><CountUp value={totalCount} /></strong>
          <span>지금 열려 있는 포지션</span>
        </div>
        <div className="scroll-note">SCROLL TO EXPLORE</div>
      </section>

      <section className="intro section">
        <div className="section-label reveal">WHY DKBMC</div>
        <div className="intro-copy">
          <h2 className="reveal" style={{ '--reveal-delay': '100ms' } as React.CSSProperties}>
            우리가 일하는 방식이
            <br />
            <span>결국 세상을 바꾼다고 믿습니다.</span>
          </h2>
          <p className="reveal" style={{ '--reveal-delay': '200ms' } as React.CSSProperties}>
            고객의 변화에 맞춰 최적화된 솔루션을 제시하고<br/>
            고객 성공에 가치를 더하는 디지털 파트너, DKBMC
          </p>
        </div>
      </section>

      <section className="values section">
        {values.map((value, index) => (
          <article
            className="value-card reveal"
            key={value.number}
            style={{ '--reveal-delay': `${index * 120}ms` } as React.CSSProperties}
          >
            <span>{value.number}</span>
            {/* <div className="value-shape" aria-hidden="true">
              <i />
            </div> */}
            <ValueIcon icon={value.icon} />
            <h3>{value.title}</h3>
            <p>{value.description}</p>
          </article>
        ))}
      </section>

      <section className="numbers">
        { numbers.map(item => (
          <div key={item.value}>
            <strong><CountUp value={item.value} />+</strong>
            <span>{item.label}</span>
          </div>
        )) }
      </section>

      <section className="cta section">
        <video
          className="hero-video"
          src="https://dkbmc-homepage.s3.ap-northeast-2.amazonaws.com/upload/homepage/Resource/video/261113_Renewal/P01_KOEN_main_05-solutions-services.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <div className="section-label reveal">JOIN US</div>
        <h2 className="reveal" style={{ '--reveal-delay': '100ms' } as React.CSSProperties}>
          다음 변화의 시작에
          <br />
          당신이 필요합니다.
        </h2>
        <Link to="/jobs" className="button button-accent reveal" style={{ '--reveal-delay': '200ms' } as React.CSSProperties}>
          나에게 맞는 포지션 찾기 <span>→</span>
        </Link>
      </section>
    </main>
  );
}
