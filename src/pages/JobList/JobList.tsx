import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { callApexRest } from "../../api/apexRestApi";
import { createDataSDK } from '@salesforce/platform-sdk';

// Components
import Spinner from '../../components/custom/Spinner';

import { JobType, PickList, Jobs, UiapiQuery, UiapiPickListQuery } from '../../types/types';

// Constants
const PAGE_SIZE = 10;
// import { ALL_CATEGORY, GRAPHQL_ENDPOINT } from '../../features/search/constants';
import { ALL_CATEGORY } from '../../features/search/constants';

// Queries
import { GET_JOB_LIST_QUERY } from './query';
import { GetPickListQuery } from '../../api/query';

// Utils
// import { formatPickList } from '../../features/search/utils/picklistUtils';

export default function JobList() {
   /* -------------------------------------------------------------- */
  const [ isLoading, setIsLoading ] = useState(false);

  // Category 관련
  const [ categories, setCategories ] = useState<PickList[]>([]);
  const [ selectedCategory, setSelectedCategory ] = useState<string>('');

  // Job 관련
  const [ jobs, setJobs ] = useState<JobType[]>([]);
  const [ totalCount, setTotalCount ] = useState(0);

  // Pagination 관련
  const [ pageNumber, setPageNumber ] = useState(0);
  const [ endCursor, setEndCursor ] = useState<string | null>(null);
  const [ hasMore, setHasMore ] = useState(true);

  // Refs
  const sentinelRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  /* -------------------------------------------------------------- */

  type JobListResponse = {
    jobs: Jobs[];
    totalCount: number;
  }
  
  async function getJobList2(page: number) {
    setIsLoading(true);
    const startedAt = performance.now();
    try {
      const resultData = await callApexRest<JobListResponse>('/react/job/list', {
        method: 'POST',
        body: { pageSize: PAGE_SIZE, pageNumber: page, category: selectedCategory },
      });
      console.log(
        `%cApex Class Method ${((performance.now() - startedAt) / 1000).toFixed(3)}s`,
        'color:#fff;background:#e8590c;font-weight:700;padding:2px 6px;border-radius:4px;',
      );
      console.log('resultData ===> ', resultData);
      // const newJobs = resultData?.jobs || [];
      // const total = resultData?.totalCount || 0;
  
      // setJobs(prev => (page === 1 ? newJobs : [...prev, ...newJobs]));
      // setTotalCount(total);
      // setPageNumber(page);
      // setHasMore(newJobs.length === PAGE_SIZE && (page - 1) * PAGE_SIZE + newJobs.length < total);
    } catch(error) {
      console.error('Error fetching job list:', error);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  }

  async function getJobList(page: number) {
    try {
      setIsLoading(true);
      const startedAt = performance.now();
      const sdk = await createDataSDK();
      const result = await sdk?.graphql!.query<UiapiQuery<'Job__c', JobType>>({
        query: GET_JOB_LIST_QUERY,
        variables: {
          pageSize: PAGE_SIZE,
          after: page > 1 ? endCursor : null,
          where: {
            "category__c": selectedCategory ? { "eq": selectedCategory } : null
          }
        }
      });
      console.log('jobList result:', result);
      // const response = await fetch(GRAPHQL_ENDPOINT, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${import.meta.env.VITE_SF_ACCESS_TOKEN}`,
      //     'X-Chatter-Entity-Encoding': 'false',
      //   },
      //   body: JSON.stringify({
      //     query: GET_JOB_LIST_QUERY,
      //     variables: {
      //       pageSize: PAGE_SIZE,
      //       after: page > 1 ? endCursor : null,
      //       where: {
      //         "category__c": selectedCategory ? { "eq": selectedCategory } : null
      //       }
      //     },
      //   }),
      // });
      // const data = await response.json();
      // console.log('graphqlResult ===> ', data);
      console.log(
        `%cgraphql ${((performance.now() - startedAt) / 1000).toFixed(3)}s`,
        'color:#fff;background:#0085c9;font-weight:700;padding:2px 6px;border-radius:4px;',
      );

      const connection = result?.data?.uiapi?.query?.Job__c;
      if(!connection) return;
      const { pageInfo, totalCount, edges } = connection;
      const formattedResult = edges.map((edge: any) => (edge.node as JobType));
      console.log('formattedResult ===> ', formattedResult);
      
      setJobs(prev => (page === 1 ? formattedResult : [...prev, ...formattedResult]));
      setTotalCount(totalCount || 0);
      setPageNumber(page);
      setHasMore(pageInfo?.hasNextPage || false);
      setEndCursor(pageInfo?.endCursor || null);
    } catch(error) {
      console.error('Error fetching job list:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function getCategories() {
    try {
      const objectName = 'Job__c', 
            fieldName = 'category__c';

      const sdk = await createDataSDK();
      const result = await sdk?.graphql!.query<UiapiPickListQuery>({
        query: GetPickListQuery,
        variables: {
          objectName,
          fieldName,
        },
      });
      console.log('categories result:', result);
      const categories: PickList[] = result?.data?.uiapi?.objectInfos[0]?.fields[0]?.picklistValuesByRecordTypeIDs[0]?.picklistValues || [];
      setCategories([ALL_CATEGORY, ...(categories || [])]);
      // const response = await fetch(GRAPHQL_ENDPOINT, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${import.meta.env.VITE_SF_ACCESS_TOKEN}`,
      //   },
      //   body: JSON.stringify({
      //     query: GetPickListQuery,
      //     variables: {
      //       objectName,
      //       fieldName,
      //     },
      //   })
      // });

      // const json = await response.json();
      // console.log('json ===> ', json);
      // const formattedResult = formatPickList(json, fieldName);
      // console.log('formatted Categories ===> ', formattedResult);
      // setCategories([ALL_CATEGORY, ...(formattedResult || [])]);
    } catch(error) {
      console.error('Error fetching categories:', error);
    }
  }

  // Connected Callback
  useEffect(() => {
    getCategories();

    // Reveal Animation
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

  useEffect(() => {
    getJobList(1);
    getJobList2(1);
  }, [selectedCategory]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || pageNumber < 1) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          getJobList(pageNumber + 1);
          getJobList2(pageNumber + 1);
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, selectedCategory, pageNumber]);


  return (
    <main ref={mainRef}>
      {isLoading && <Spinner />}
      <section className="page-hero">
        <video
          className="hero-video"
          src="https://dkbmc-homepage.s3.ap-northeast-2.amazonaws.com/upload/homepage/Resource/video/261113_Renewal/P01_KOEN_main_03-feature.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <div className="eyebrow dark">OPEN POSITIONS</div>
        <h1>
          당신의 다음 도전이
          <br />
          <em>DKBMC</em>에서 시작됩니다.
        </h1>
        <p>서로 다른 관점과 경험이 모여 더 큰 가능성을 만듭니다.</p>
      </section>
      <section className="jobs-section">
        <div className="jobs-toolbar reveal">
          <h2>진행 중인 채용 <strong>{totalCount}</strong></h2>
          <div className="filter-list" aria-label="직군 필터">
            {categories.map((item) => (
              <button
                key={item.value}
                className={selectedCategory === item.value ? "filter active" : "filter"}
                onClick={() => setSelectedCategory(item.value ?? '')}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="job-list">
          {jobs.map((job) => (
            <Link to={`/jobs/${job.id}`} className="job-row" key={job.id}>
              <div className="job-team">{job.category?.label}</div>
              <div className="job-main">
                <h3>{job.name?.value}</h3>
                <p>{job.description?.value}</p>
                <div className="job-meta">
                  {/* <span>{job.location}</span> */}
                  <span>{job.experience?.label}</span>
                  <span>{job.employmentType?.label}</span>
                </div>
              </div>
              <span className="round-button" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
        </div>
        {hasMore && <div ref={sentinelRef} className="job-list-sentinel" aria-hidden="true" />}
        {/* <div className="talent-pool">
          <div>
            <span>찾는 포지션이 없나요?</span>
            <h3>인재풀에 등록해 주세요.</h3>
            <p>적합한 포지션이 열리면 가장 먼저 연락드릴게요.</p>
          </div>
          <button
            className="button button-dark">
            인재풀 등록하기 <span>→</span>
          </button>
        </div> */}
      </section>
    </main>
  );
}


// const result = await callApexRest<PickList[]>('/react/picklist', {
      //   method: 'POST',
      //   body: {
      //     objectName: 'Job__c',
      //     fieldName: 'category__c',
      //   },
      // });
  
      // console.log(result);
      // setCategories([ALL_CATEGORY, ...(result || [])]);