import { useState, useMemo, useCallback, useEffect } from "react";
// import { callApexRest } from "../../api/apexRestApi";
import Spinner from "../../components/custom/Spinner";
import Field from "../../components/custom/Field";
import { useSearchParams } from "react-router";
import { PickList, UiapiPickListQuery } from "../../types/types";
import { useConfirm } from "../../components/custom/confirm/confirmContext";

import { CREATE_INQUIRY_MUTATION } from "./query";
import { executeGraphQL } from "../../api/graphqlClient";
import { GetPickListQuery } from '../../api/query';
// import { GRAPHQL_ENDPOINT } from "@/features/search/constants";
// import { formatPickList } from '../../features/search/utils/picklistUtils';

import { createDataSDK } from '@salesforce/platform-sdk';

// type InquiryResponse = {
//   success: boolean;
//   message: string;
// }

export default function InquiryPage() {
  const [searchParams] = useSearchParams();
  const confirm = useConfirm();

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [detail, setDetail] = useState('');
  const [type, setType] = useState(searchParams.get('type') ?? '');
  const [agreement, setAgreement] = useState(false);

  const [inquiryTypes, setInquiryTypes] = useState<PickList[]>([]);

  async function getInquiryTypes() {
    const objectName = 'Inquiry__c', 
          fieldName = 'type__c';

    const sdk = await createDataSDK();
    const result = await sdk.graphql!.query<UiapiPickListQuery>({
      query: GetPickListQuery,
      variables: {
        objectName,
        fieldName,
      },
    });
    console.log('inquiryTypes result:', result);
    const inquiryTypes: PickList[] = result.data?.uiapi?.objectInfos[0]?.fields[0]?.picklistValuesByRecordTypeIDs[0]?.picklistValues || [];
    setInquiryTypes(inquiryTypes);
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
    //   }),
    // })
    // const data = await response.json();
    // console.log('data ===> ', data);
    // const formattedResult = formatPickList(data, fieldName);
    // console.log('formatted Inquiry Types ===> ', formattedResult);
    // setInquiryTypes(formattedResult || []);
  }

  useEffect(() => {
    // let ignore = false;
    getInquiryTypes();
    // callApexRest<PickList[]>('/react/picklist', {
    //     method: 'POST',
    //     body: {
    //       objectName: 'Inquiry__c',
    //       fieldName: 'type__c'
    //     }
    // }).then((resultData) => {
    //   if (!ignore) setInquiryTypes(resultData || []);
    // }).catch((error) => console.error(error));
    return () => {
      // ignore = true;
    };
  }, []);

  const formData = useMemo(() => {
    return { name, email, phone, detail, type, agreement }
  }, [name, email, phone, detail, type, agreement]);

  const graphQLFormData = useMemo(() => {
    return {
      Name: name,
      email__c: email,
      phone__c: phone,
      details__c: detail,
      type__c: type,
      agreement__c: agreement
    }
  }, [name, email, phone, detail, type, agreement]);

  const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if(isLoading) return;
    try {
      const isConfirm = await confirm('문의를 제출 하시겠습니까?');
      if(!isConfirm) return;

      setIsLoading(true);
      const graphQLResult = await executeGraphQL(CREATE_INQUIRY_MUTATION, {
        input: {
          Inquiry__c: graphQLFormData,
        },
      });
      console.log('graphQLResult ===> ', graphQLResult);
      if(graphQLResult) {
        setIsSuccess(true);
      }
      // const resultData = await callApexRest<InquiryResponse>('/react/job_inquiry', {
      //   method: 'POST',
      //   body: formData
      // });

      // console.log(resultData);
      // if(resultData.success) {
      //   setIsSuccess(true);
      // } else {
      //   console.error(resultData.message);
      //   alert(resultData.message);
      // }
    } catch (error) {
      console.error(error);
      alert((error as Error)?.message || '문의 제출 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  return (
    <main className="contact-page">
      { isLoading && <Spinner /> }
      <section className="contact-intro">
        <video
          className="hero-video"
          src="https://dkbmc-homepage.s3.ap-northeast-2.amazonaws.com/upload/homepage/Resource/video/261113_Renewal/P01_KOEN_main_04-stories-hello-dk.mp4"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <div className="eyebrow">CONTACT US</div>
        <h1>
          궁금한 점을
          <br />
          남겨주세요.
        </h1>
        <p>
          채용 과정, 포지션, DKBMC의 일하는 방식까지
          <br />
          무엇이든 편하게 물어보세요.
        </p>
        <div className="contact-info">
          <div>
            <span>RESPONSE TIME</span>
            <strong>평일 기준 1–2일 이내</strong>
          </div>
        </div>
      </section>
      <section className="contact-form-wrap">
        {isSuccess ? (
          <div className="contact-success">
            <div className="success-mark" aria-hidden="true">
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2>문의가 접수되었습니다.</h2>
            <p>확인 후 빠르게 답변드리겠습니다.</p>
            <button className="text-link dark-link" onClick={() => setIsSuccess(false)}>
              새 문의 작성하기 →
            </button>
          </div>
        ) : (
          <form
            className="contact-form"
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmit(event);
            }}
          >
            <h2>채용 문의</h2>
            <Field label="이름" required>
              <input placeholder="이름을 입력해 주세요" onChange={(e) => setName(e.target.value)} required />
            </Field>
            <Field label="이메일" required>
              <input type="email" placeholder="답변받을 이메일을 입력해 주세요" onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="연락처" required>
              <input type="tel" placeholder="연락처를 입력해 주세요" onChange={(e) => setPhone(e.target.value)} required />
            </Field>
            <Field label="문의 유형" required>
              <select required value={type} onChange={(e) => setType(e.target.value)}>
                <option value="" disabled>
                  문의 유형을 선택해 주세요
                </option>
                {inquiryTypes.map((option) => (
                  <option key={option.value} value={option.value ?? ''}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="문의 내용" required>
              <textarea rows={6} placeholder="문의 내용을 입력해 주세요." onChange={(e) => setDetail(e.target.value)} required />
            </Field>
            <label className="check">
              <input type="checkbox" required onChange={(e) => setAgreement(e.target.checked)} />
              <span>개인정보 수집 및 이용에 동의합니다. (필수)</span>
            </label>
            <button className="button button-accent" type="submit">
              문의 보내기 <span>→</span>
            </button>
          </form>
        )}
      </section>
    </main>
  );
}