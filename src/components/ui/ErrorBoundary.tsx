import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || '알 수 없는 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error) {
    // 프로덕션에서 조용히 복구 가능하도록 로그만 기록
    console.error('[Dear Daeun ErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex h-dvh w-full flex-col items-center justify-center bg-winter-night px-6 text-center text-[#FFF5EF]">
          <p className="font-serif-en text-sm tracking-[0.25em] text-[#F5D69B] uppercase">
            Dear Daeun
          </p>
          <h1 className="font-serif-kr mt-4 text-xl font-normal">
            잠시 마법이 멈추었어요
          </h1>
          <p className="mt-2 max-w-xs text-sm text-[#C9B6CB]">
            화면을 새로고침하면 처음부터 다시 선물을 열어볼 수 있어요.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cinematic-btn mt-6 rounded-full px-6 py-2.5 text-sm text-[#FFF5EF]"
          >
            다시 시작하기
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
