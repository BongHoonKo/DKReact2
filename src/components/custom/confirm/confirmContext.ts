import { createContext, useContext } from 'react';

/**
 * 확인창에 넘길 수 있는 옵션
 * - title: 확인창 제목 (필수)
 * - description: 제목 아래 설명 문구
 * - confirmText: 확인 버튼 문구 (기본값 "확인")
 * - cancelText: 취소 버튼 문구 (기본값 "취소")
 */
export type ConfirmOptions = {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
};

/**
 * confirm 함수의 모양
 * - 문자열만 넘기면 그 문자열이 제목이 됨: confirm('제출할까요?')
 * - 객체로 넘기면 설명/버튼 문구까지 지정 가능: confirm({ title, description, ... })
 * - 사용자가 확인을 누르면 true, 취소/바깥 클릭/ESC면 false로 끝나는 Promise를 돌려줌
 */
export type ConfirmFn = (options: ConfirmOptions | string) => Promise<boolean>;

/**
 * confirm 함수를 앱 전체에 공유하기 위한 Context
 * ConfirmProvider가 여기에 실제 confirm 함수를 넣어주고,
 * 각 페이지에서는 아래 useConfirm()으로 꺼내 씀
 */
export const ConfirmContext = createContext<ConfirmFn | null>(null);

/**
 * 페이지/컴포넌트에서 confirm 함수를 꺼내 쓰는 훅
 *
 * 사용 예:
 *   const confirm = useConfirm();
 *   if (!(await confirm('지원서를 제출할까요?'))) return;
 *
 * ConfirmProvider 바깥에서 쓰면 confirm 함수가 없으므로 에러를 던짐
 * (지금은 appLayout.tsx 전체를 감싸고 있어서 모든 페이지에서 사용 가능)
 */
export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm은 ConfirmProvider 안에서만 사용할 수 있습니다.');
  return confirm;
}
