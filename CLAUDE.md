# 프로젝트: 꼬명이네 가족 (Family Diary)

## 기술 스택
- Next.js 14+ (App Router) / TypeScript
- Tailwind CSS + shadcn/ui
- Supabase PostgreSQL + Storage (Seoul region)
- Tiptap 에디터 (ProseMirror 기반)
- next-themes (테마 전환)
- date-fns (날짜 처리)
- 백엔드 로직은 Server Actions로 처리

## 폴더 구조
- src/app/              : 페이지 라우트 (App Router)
- src/components/layout/ : Sidebar, MobileTabBar, ThemeToggle
- src/components/diary/  : DiaryCard, DiaryListItem, DiaryList, DiaryDetail, DiaryForm, DiaryNavigation, DeleteDialog, CommentSection
- src/components/editor/ : TiptapEditor, EditorToolbar, ImageUpload
- src/components/sidebar/: MiniCalendar, SearchBar, AuthorFilter
- src/components/common/ : EmotionPicker, WeatherPicker, Pagination, ViewToggle
- src/components/photos/ : AlbumCard, AlbumCreateDialog, AlbumDetailClient, PhotoGrid, PhotoLightbox, DateGroupedPhotos, PhotosPageClient
- src/lib/supabase/      : client.ts (브라우저), server.ts (서버)
- src/lib/actions/       : diary.ts, auth.ts, image.ts, photos.ts, comment.ts
- src/lib/constants.ts   : 감정(12종)/날씨(8종) 이모티콘 상수
- src/lib/utils.ts       : 날짜 포맷, HTML 파싱 유틸
- src/types/index.ts     : TypeScript 타입 정의
- src/middleware.ts      : 인증 미들웨어

## 라우팅
- /              : 메인 페이지 (일기 목록, 카드/리스트 전환, 페이지네이션)
- /login         : 로그인 (구성원별 비밀번호)
- /new           : 새 일기 작성
- /diary/[id]    : 일기 상세
- /diary/[id]/edit : 일기 수정
- /photos        : 사진첩 (앨범 탭 / 날짜별 탭, ?tab=albums|dates)
- /photos/album/[id] : 앨범 상세 (사진 그리드 + 업로드 + 캡션)

## 환경 변수 (.env.local)
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY
- FAMILY_MEMBERS (이름:비번,이름:비번 형식 — 가족 구성원별 비밀번호)
- AUTH_SECRET (JWT 서명용, 32자 이상)

## DB 테이블
- diaries : id(UUID PK), title(VARCHAR 100), content(TEXT, HTML), author_name(VARCHAR 20), emotion(VARCHAR 20, nullable), weather(VARCHAR 20, nullable), created_at(TIMESTAMPTZ), updated_at(TIMESTAMPTZ, 트리거 자동갱신)
- diary_images : id(UUID PK), diary_id(FK→diaries, CASCADE), storage_path(TEXT), public_url(TEXT), file_name(VARCHAR 255), file_size(INTEGER), mime_type(VARCHAR 50), created_at(TIMESTAMPTZ)
- comments : id(UUID PK), diary_id(FK→diaries, CASCADE), author_name(VARCHAR 20, NOT NULL), content(TEXT, NOT NULL), created_at(TIMESTAMPTZ)
- albums : id(UUID PK), title(VARCHAR 100), cover_image_url(TEXT, nullable), author_name(VARCHAR 20), created_at(TIMESTAMPTZ)
- photos : id(UUID PK), album_id(UUID, nullable FK→albums CASCADE), caption(TEXT, nullable), storage_path(TEXT), public_url(TEXT), file_name(VARCHAR 255), file_size(INTEGER), mime_type(VARCHAR 50), author_name(VARCHAR 20), created_at(TIMESTAMPTZ)
- Storage 버킷: wediary-images (Public, 20MB 제한) — 경로: photos/{year}/{month}/{uuid}.ext

## 인증 방식
- 가족 구성원별 개인 비밀번호 (공용 아님)
- 환경 변수 FAMILY_MEMBERS=이름:비번,이름:비번 형식으로 관리
- 로그인: 이름 선택(Select) + 비밀번호 입력 → JWT 발급 (payload에 name 포함)
- JWT → HTTP-only 쿠키(auth-token) 저장 (maxAge 30일)
- proxy.ts에서 모든 요청 쿠키 검증, 미인증 시 /login 리다이렉트
- lib/auth.ts의 getCurrentUser()로 서버에서 현재 사용자 이름 조회
- 일기 작성 시 author_name 자동 입력 (읽기 전용)
- 수정/삭제 버튼은 author_name === currentUser 일 때만 표시
- 수정 페이지 직접 접근 시에도 author_name 불일치면 상세 페이지로 리다이렉트

## 코딩 규칙
- TypeScript strict 모드
- 컴포넌트 파일: PascalCase (DiaryCard.tsx)
- 유틸/액션 파일: camelCase (diary.ts)
- 'use client'는 클라이언트 훅/이벤트 사용 시에만
- 'use server'는 Server Action 파일 상단에
- 스타일은 Tailwind 유틸리티 클래스만 사용
- shadcn/ui 컴포넌트 최대한 활용
- 주석은 한국어로 작성

## 날짜/시간 규칙
- DB: UTC로 저장 (TIMESTAMPTZ)
- 화면: KST(UTC+9)로 변환하여 표시
- 상세 페이지: "2026년 04월 10일" / 목록: "2026.04.10"
- 날짜 필터 SQL: (created_at AT TIME ZONE 'Asia/Seoul')::date = '날짜'
- date-fns + ko locale 사용

## 이미지 업로드 규칙
- Storage 버킷: diary-images (Public)
- 경로: {year}/{month}/{uuid}.{ext}
- 최대: 20MB / 허용: JPG, PNG, GIF, WebP
- 원본 그대로 저장 (리사이징 없음)
- 일기당 이미지 수 제한 없음
- 에디터 내 드래그앤드롭, 복사/붙여넣기, 툴바 버튼 업로드 지원

## 반응형 브레이크포인트
- 모바일 (0~767px): 사이드바 숨김, 하단 탭바(홈/검색/작성/달력), 카드 1열
- 태블릿 (768~1023px): 좌측 사이드바(280px), 카드 2열
- PC (1024px+): 좌측 사이드바(280px), 카드 3열

## 절대 하지 말 것
- 인라인 style 속성 사용 금지 (Tailwind만)
- any 타입 사용 금지
- 하드코딩된 색상값 금지 (Tailwind 테마/CSS 변수 사용)
- 클라이언트에서 SUPABASE_SERVICE_ROLE_KEY 접근 금지
- 이미지를 base64로 DB 저장 금지 (Storage만 사용)
- 전체 데이터 한번에 fetch 금지 (서버 사이드 페이지네이션 필수)
- XSS 검증 없이 dangerouslySetInnerHTML 사용 금지

## 자주 쓰는 명령어
- 개발 서버: npm run dev
- 빌드: npm run build
- shadcn 컴포넌트 추가: npx shadcn@latest add [컴포넌트명]
- 타입 체크: npx tsc --noEmit
@AGENTS.md
