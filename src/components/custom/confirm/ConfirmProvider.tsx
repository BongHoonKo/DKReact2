import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../ui/dialog';
import { ConfirmContext, type ConfirmFn, type ConfirmOptions } from './confirmContext';

/**
 * 앱 전체에서 공용으로 쓰는 확인창(Confirm)
 *
 * 동작 흐름:
 * 1. 페이지에서 confirm('...')을 호출
 * 2. options에 내용이 들어가면서 확인창이 열림
 * 3. 사용자가 버튼을 누르면 close(true/false)가 실행됨
 * 4. 기다리고 있던 confirm()의 결과로 true/false가 돌아가고 확인창이 닫힘
 *
 * appLayout.tsx에서 전체를 이 컴포넌트로 감싸 두었기 때문에
 * 확인창은 앱에 딱 하나만 존재하고, 모든 페이지가 이걸 같이 씀
 */
export default function ConfirmProvider({ children }: { children: ReactNode }) {
  // 현재 열려 있는 확인창의 내용. null이면 확인창이 닫힌 상태
  const [options, setOptions] = useState<ConfirmOptions | null>(null);

  // confirm()을 호출한 쪽에 결과(true/false)를 돌려줄 함수를 잠깐 보관하는 곳
  // 화면을 다시 그릴 필요가 없는 값이라 useState 대신 useRef 사용
  const resolveRef = useRef<(value: boolean) => void>(null);

  // 페이지에서 호출하는 confirm 함수
  // 확인창을 열고, 사용자가 버튼을 누를 때까지 기다리는 Promise를 돌려줌
  const confirm = useCallback<ConfirmFn>(input => {
    // 문자열만 받았으면 제목으로 사용, 객체면 그대로 사용
    setOptions(typeof input === 'string' ? { title: input } : input);

    // resolve를 바로 호출하지 않고 보관만 해둠
    // → 나중에 close()에서 호출되는 순간 confirm()의 await가 끝남
    return new Promise<boolean>(resolve => {
      resolveRef.current = resolve;
    });
  }, []);

  // 확인창을 닫으면서 결과를 돌려주는 함수
  // result: 확인 버튼이면 true, 취소/바깥 클릭/ESC면 false
  const close = (result: boolean) => {
    resolveRef.current?.(result); // 기다리던 confirm()에 결과 전달
    resolveRef.current = null; // 한 번 쓴 resolve는 비움
    setOptions(null); // 확인창 닫기
  };

  return (
    // 하위 모든 페이지에서 useConfirm()으로 confirm 함수를 꺼낼 수 있게 공유
    <ConfirmContext.Provider value={confirm}>
      {children}

      {/*
        실제 확인창 UI
        - open: options가 있으면 열림
        - onOpenChange: 바깥 클릭이나 ESC로 닫힐 때 호출됨 → 취소(false)로 처리
      */}
      <Dialog open={options !== null} onOpenChange={open => !open && close(false)}>
        {/* 오른쪽 위 X 버튼은 숨김 (취소 버튼이 따로 있으니까), 스타일은 global.css의 .confirm-* */}
        <DialogContent showCloseButton={false} className="confirm-dialog">
          <div className="eyebrow">CONFIRM</div>
          <DialogTitle className="confirm-title">{options?.title}</DialogTitle>
          {/* 설명은 넘겼을 때만 표시 */}
          {options?.description && (
            <DialogDescription className="confirm-description">{options.description}</DialogDescription>
          )}
          <div className="confirm-actions">
            {/* 취소 → false */}
            <button type="button" className="confirm-cancel" onClick={() => close(false)}>
              {options?.cancelText ?? '취소'}
            </button>
            {/* 확인 → true */}
            <button type="button" className="button button-accent" onClick={() => close(true)}>
              {options?.confirmText ?? '확인'} <span>→</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </ConfirmContext.Provider>
  );
}
