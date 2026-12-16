import { useParams, Link } from "react-router";
import { useEffect, useRef, useState } from 'react';
import { JobType } from '../../types/types';
import Spinner from '../../components/custom/Spinner';
// import { callApexRest } from "../../api/apexRestApi";

import { GET_JOB_DETAIL_QUERY } from "./query";
import { GRAPHQL_ENDPOINT } from '../../features/search/constants';

import JobDetailSection from './JobDetailSection';

export default function JobDetailPage() {
  const [ isLoading, setIsLoading ] = useState(false);
  const { id } = useParams();
  const [ job, setJob ] = useState<JobType | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  async function getJobDetail() {
    try {
      setIsLoading(true);
      if(!id) return;

      const response = await fetch(GRAPHQL_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SF_ACCESS_TOKEN}`,
          'X-Chatter-Entity-Encoding': 'false',
        },
        body: JSON.stringify({
          query: GET_JOB_DETAIL_QUERY,
          variables: {
            id: id,
          },
        }),
      });
      const data = await response.json();
      console.log('graphqlResult ===> ', data);
      if(data.data.uiapi.query.Job__c.edges.length > 0) {
        const jobData = data.data.uiapi.query.Job__c.edges[0].node;
        console.log('jobData ===> ', jobData);
        setJob(jobData as JobType);
      }
      // const resultData = await callApexRest<Jobs>('/react/job/detail', {
      //   method: 'POST',
      //   body: { id },
      // });
      // console.warn(resultData);
      // if(!resultData) return;
      // setJob(resultData);
    } catch (error) {
      console.error('Error fetching job detail:', error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    getJobDetail();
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
    <main className="job-detail-page" ref={mainRef}>
      { isLoading && <Spinner /> }
      <section className="job-detail-hero">
        <video
          className="hero-video"
          src="https://dkbmc-homepage.s3.ap-northeast-2.amazonaws.com/upload/homepage/Resource/video/261113_Renewal/P01_KOEN_main_02-stats_v2.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <Link to="/jobs" className="back-link">
          ← 전체 공고
        </Link>
        <div className="job-detail-heading">
          <div>
            <div className="eyebrow">{job?.position?.label?.value?.toUpperCase() || ''}</div>
            <h1>{job?.name?.value}</h1>
            {/* <p>{job?.summary}</p> */}
          </div>
          {/* <div className="job-detail-number">N° {String(jobs.indexOf(job) + 1).padStart(2, "0")}</div> */}
        </div>
        <div className="job-detail-meta">
          <div>
            <span>경력</span>
            <strong>{job?.experience?.value || ''}</strong>
          </div>
          <div>
            <span>고용 형태</span>
            <strong>{job?.employmentType?.value || ''}</strong>
          </div>
        </div>
      </section>

      <section className="job-detail-body">
        <div className="job-detail-content">
          <img src="/sfsites/c/resource/job_detail_image" className="job-detail-image" alt="" />
          {/* <div className="job-intro">
            <span>THE ROLE</span>
              <p>
                <InnerHtml html={job?.content || ''} />
              </p>
          </div> */}
          <JobDetailSection number="01" title="주요 업무" content={job?.content?.value || ''} />
          <JobDetailSection number="02" title="자격 요건" content={job?.content2?.value || ''} />
          <JobDetailSection number="03" title="우대 사항" content={job?.content3?.value || ''} />
          <section className="job-process reveal">
            <div className="detail-section-heading">
              <span>04</span>
              <h2>합류 여정</h2>
            </div>
            <div className="process-steps">
              {["서류 전형", "1차 면접", "2차 면접", "최종 합격"].map((step, index) => (
                <div key={step}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{step}</strong>
                </div>
              ))}
            </div>
            <p className="process-note">
              포지션에 따라 과제 또는 추가 인터뷰가 진행될 수 있으며, 전형 결과는
              이메일로 개별 안내드립니다.
            </p>
          </section>

          <img src="/sfsites/c/resource/job_detail_image2" className="job-detail-image reveal" alt="" />
        </div>
        <aside className="job-apply-card reveal">
          <span>JOIN THE TEAM</span>
          <h3>함께 새로운 기준을 만들어볼까요?</h3>
          <p>지금 지원하시면 채용팀에서 꼼꼼히 검토 후 연락드리겠습니다.</p>
          <Link to={`/jobs/apply?position=${job?.position?.value ?? ''}`} className="button button-accent">
            이 포지션 지원하기 <span>→</span>
          </Link>
          <Link to={`/inquiry?type=Position`} className="job-question">
            포지션에 대해 문의하기 ↗
          </Link>
        </aside>
      </section>
      <section className="detail-bottom-cta">
        <video
          className="hero-video"
          src="https://dkbmc-homepage.s3.ap-northeast-2.amazonaws.com/upload/homepage/Resource/video/261113_Renewal/P01_KOEN_main_07-footer.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <span className="reveal">DKBMC CAREERS</span>
        <h2 className="reveal" style={{ '--reveal-delay': '100ms' } as React.CSSProperties}>당신의 다음 가능성을<br />DKBMC에서 시작하세요.</h2>
        <Link to="/jobs/apply" className="button button-accent reveal" style={{ '--reveal-delay': '200ms' } as React.CSSProperties}>
          지원하기 <span>→</span>
        </Link>
      </section>
    </main>
  );
}