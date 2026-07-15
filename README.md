# Todo Flow

Todo Flow는 세리프 감성의 카드형 디자인을 적용한 React + TypeScript + Supabase 기반 개인용 할 일 관리 앱입니다. 로그인한 사용자마다 별도의 할 일을 저장하며, 깔끔한 UI로 빠르게 입력하고 관리할 수 있도록 구성되어 있습니다.

## 주요 기능

- 이메일/비밀번호 기반 로그인 및 회원가입
- 할 일 추가, 완료 처리, 삭제
- 카테고리 생성 및 관리
- 검색, 상태 필터, 카테고리 필터, 정렬 기능
- 캘린더 기반 날짜 선택 및 완료 상태 표시
- 전체/완료/완료율/완료한 날 통계 카드
- 완료율 시각화와 CSV 내보내기
- Supabase Auth + Postgres 기반 데이터 저장 및 실시간 갱신

## 디자인 특징

- 전체 앱을 감싸는 따뜻한 종이 톤 배경
- 세리프 제목과 깔끔한 입력 폼 조합
- 카드형 UI로 통계, 입력, 필터, 카테고리, 달력 영역 통일
- 입력창과 선택 요소 대비 개선으로 가독성 상승
- 캘린더와 카테고리 관리 영역도 밝고 읽기 쉽게 구성

## 기술 스택

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Supabase Auth / Postgres / Row Level Security
- Lucide React

## 프로젝트 구조

- src/components: 화면 UI 컴포넌트
- src/context: 인증 상태 관리
- src/hooks: 데이터 조회 및 상태 훅
- src/lib: Supabase 클라이언트 및 CSV 유틸리티
- supabase/migrations: 데이터베이스 스키마 마이그레이션

## 실행 방법

1. 의존성 설치
   ```bash
   npm install
   ```

2. 환경 변수 설정
   프로젝트 루트에 `.env` 파일을 생성하고 아래 값을 입력합니다.
   ```env
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. 개발 서버 실행
   ```bash
   npm run dev
   ```

4. 브라우저에서 접속
   ```text
   http://localhost:5173
   ```

## 빌드

```bash
npm run build
```

## 참고 사항

- Supabase 프로젝트에서 Auth 및 Database 설정이 필요합니다.
- `supabase/migrations` 폴더의 SQL 파일로 카테고리와 할 일 테이블을 구성합니다.
- 현재 디자인은 입력 폼, 통계 카드, 달력, 카테고리 관리 화면을 밝고 읽기 쉽게 맞춰두었습니다.
