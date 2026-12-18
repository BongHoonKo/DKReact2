import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router";
import Field from "../../components/custom/Field";

import { createDataSDK } from '@salesforce/platform-sdk';
import { PickList, JobPosition, UiapiQuery } from "../../types/types";
// import { callApexRest } from "../../api/apexRestApi";
import { executeGraphQL } from "../../api/graphqlClient";
import { CREATE_JOB_APPLICATION_MUTATION, GET_JOB_POSITIONS_QUERY } from "./query";
// import { GRAPHQL_ENDPOINT } from '../../features/search/constants';

import Spinner from "../../components/custom/Spinner";

import { useConfirm } from "../../components/custom/confirm/confirmContext";

export default function JobApplyPage() {
  const confirm = useConfirm();
  const [ searchParams ] = useSearchParams();
  const positionId = searchParams.get('position');

  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [positions, setPositions] = useState<PickList[]>([]);
  const [selectedPosition, setSelectedPosition] = useState(positionId || '');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [experience, setExperience] = useState('');
  const [agreement, setAgreement] = useState(false);

  const formData = useMemo(() => {
    return {
      position: selectedPosition,
      name, email, phone, reason, experience, agreement, 
    }
  }, [selectedPosition, name, email, phone, reason, experience, agreement]);

  const grapQLFormData = useMemo(() => {
    const positionName = positions.find((item) => item.value === selectedPosition)?.label ?? '';
    return {
      Name: `${name} - ${positionName}`,
      name__c: name,
      Email__c: email,
      Phone__c: phone,
      Reason__c: reason,
      agreement__c: agreement,
      Self_Introduction__c: experience,
      position__c: selectedPosition,
      Application_Type__c: '지원서',
    }
  }, [
    positions, selectedPosition, name, email, phone, reason, experience, agreement
  ]);

  async function getPositions() {
    const sdk = await createDataSDK();
    const result = await sdk?.graphql!.query<UiapiQuery<'Job_Positions__c', JobPosition>>({
      query: GET_JOB_POSITIONS_QUERY,
    });
    console.log('positions result:', result);
    const positions: PickList[] = result?.data?.uiapi?.query?.Job_Positions__c?.edges?.map(edge => {
      return {
        value: edge.node.value,
        label: edge.node.label.value,
      }
    }) || [];
    setPositions(positions);
    // setPositions();
    // const response = await fetch(GRAPHQL_ENDPOINT, {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${import.meta.env.VITE_SF_ACCESS_TOKEN}`,
    //     'X-Chatter-Entity-Encoding': 'false',
    //   },
    //   body: JSON.stringify({
    //     query: GET_JOB_POSITIONS_QUERY,
    //   }),
    // });
    // const data = await response.json();
    // console.log('data ===> ', data);
    // if(data.data.uiapi.query.Job_Positions__c.edges.length > 0) {
    //   const positions = data.data.uiapi.query.Job_Positions__c.edges.map((edge: any) => ({
    //     value: edge.node.value,
    //     label: edge.node.label.value,
    //   }));
    //   setPositions(positions);
    // }
  }

  useEffect(() => {
    // let ignore = false;
    // callApexRest<PickList[]>('/react/job/positions', {
    //   method: 'POST',
    // }).then(resultData => {
    //   console.log('resultData ===> ', resultData);
    //   if(!ignore) setPositions(resultData || []);
    // }).catch(error => console.error(error));
    // return () => {
    //   ignore = true;
    // };

    getPositions();
  }, []);

  const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if(isLoading) return;
    try {
      const isConfirm = await confirm('지원서를 제출 하시겠습니까?');
      if(!isConfirm) return;

      setIsLoading(true);

      const graphQLResult = await executeGraphQL(CREATE_JOB_APPLICATION_MUTATION, {
        input: {
          Job_Application__c: grapQLFormData,
        },
      });

      console.log('graphQLResult ===> ', graphQLResult);
      if(graphQLResult) {
        setSubmitted(true);
      }
      return;
      // console.log('formData ===> ', formData);
      // const resultData = await callApexRest<Response>('/react/job/submit', {
      //   method: 'POST',
      //   body: formData,
      // });
      // console.log('resultData ===> ', resultData);
      // if(resultData?.success) {
      //   setSubmitted(true);
      //   window.scrollTo({ top: 0, behavior: "smooth" });
      // } else {
      //   alert(resultData?.message);
      //   console.error(resultData.message);
      // }
    } catch (error) {
      console.error(error);
      alert((error as Error)?.message || '지원서 제출 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, [formData, grapQLFormData]);

  if (submitted) {
    return (
      <main className="form-page success-page">
        <div className="success-mark" aria-hidden="true">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <div className="eyebrow dark">APPLICATION COMPLETE</div>
        <h1>지원이 완료되었습니다.</h1>
        <p>
          소중한 시간을 내어 지원해 주셔서 감사합니다.
          <br />
          검토 후 입력하신 이메일로 안내드리겠습니다.
        </p>
        {/* <button className="button button-dark" onClick={() => setSubmitted(false)}>
          지원서 다시 보기
        </button> */}
      </main>
    );
  }

  return (
    <main className="form-page">
      { isLoading && <Spinner /> }
      <div className="form-heading">
        <div className="eyebrow dark">APPLY TO DKBMC</div>
        <h1>
          새로운 가능성을
          <br />
          들려주세요.
        </h1>
        <p>지원자님의 경험과 생각을 편하게 알려주세요.</p>
      </div>
      <form className="application-form" onSubmit={handleSubmit}>
        <section className="form-section">
          <div className="form-section-title">
            <span>01</span>
            <h2>지원 정보</h2>
          </div>
          <div className="form-grid">
            <Field label="지원 포지션" required>
              <select value={selectedPosition} onChange={(e) => setSelectedPosition(e.target.value)} required>
                <option value="" disabled>
                  포지션을 선택해 주세요
                </option>
                {positions.map((position) => (
                  <option key={position.value} value={position.value ?? ''}>{position.label}</option>
                ))}
                {/* <option value="talentpool">인재풀 등록</option> */}
              </select>
            </Field>
            <Field label="이름" required>
              <input placeholder="이름을 입력해 주세요" onChange={(e) => setName(e.target.value)} required />
            </Field>
            <Field label="이메일" required>
              <input type="email" placeholder="example@email.com" onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="연락처" required>
              <input type="tel" placeholder="010-0000-0000" onChange={(e) => setPhone(e.target.value)} required />
            </Field>
          </div>
        </section>
        <section className="form-section">
          <div className="form-section-title">
            <span>02</span>
            <h2>경험과 생각</h2>
          </div>
          <Field label="DKBMC에 지원한 이유를 알려주세요." required>
            <textarea
              rows={5}
              placeholder="지원 동기와 함께하고 싶은 이유를 작성해 주세요."
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </Field>
          <div className="form-section-title"></div>
          <Field label="가장 자신 있게 소개할 수 있는 경험은 무엇인가요?" required>
            <textarea
              rows={5}
              placeholder="본인의 역할과 성과를 중심으로 작성해 주세요."
              onChange={(e) => setExperience(e.target.value)}
              required
            />
          </Field>
          <label className="check">
            <input type="checkbox" required onChange={(e) => setAgreement(e.target.checked)} />
            <span>개인정보 수집 및 이용에 동의합니다. (필수)</span>
          </label>
        </section>
        <section className="form-section">
          {/* <div className="form-section-title">
            <span>03</span>
            <h2>자료 첨부</h2>
          </div>
          <Field label="이력서">
            <input className="file-input" type="file" accept=".pdf,.doc,.docx" />
          </Field>
          <div className="form-section-title"></div>
          <Field label="포트폴리오">
            <input className="file-input" type="file" accept=".pdf,.zip" />
          </Field> */}
        </section>
        <button className="button button-accent form-submit" type="submit">
          지원서 제출하기 <span>→</span>
        </button>
      </form>
    </main>
  );
}