# PRD: 꼬명이네 가족 — 가족앨범 다이어리

## 1. 프로젝트 개요

가족 구성원 3~4명이 공유하는 비공개 가족앨범 다이어리 웹사이트.
일상의 사진과 글을 기록하고, 감정과 날씨를 이모티콘으로 표현하며, 서로의 기록을 열람한다.

---

## 2. 인증

- 가족 구성원별 개인 비밀번호 방식 (공용 비밀번호 아님)
- 환경 변수 FAMILY_MEMBERS=이름:비번,이름:비번 형식으로 구성원 관리
- 로그인 후 이름이 JWT payload에 포함되어 작성자 식별에 활용

### 2.1 인증 흐름
1. 사용자 접속 → proxy.ts가 쿠키(auth-token)에서 JWT 확인
2. 토큰 없거나 유효하지 않으면 → /login으로 리다이렉트
3. /login에서 이름 선택 + 비밀번호 입력 → Server Action(auth.ts)에서 FAMILY_MEMBERS와 대조
4. 일치 → JWT(payload: { authenticated, name }) 생성 → HTTP-only 쿠키(만료 30일) → / 리다이렉트
5. 불일치 → 에러 메시지 표시
6. getCurrentUser() (lib/auth.ts) → 서버 컴포넌트에서 JWT 파싱하여 현재 사용자 이름 반환

### 2.2 로그인 페이지 (/login)
- 사이드바/탭바 없이 전체 화면 중앙 배치
- "꼬명이네 가족" 제목 크게 표시
- 이름 Select (FAMILY_MEMBERS에서 이름 목록 동적 로드, 비번 미노출)
- 비밀번호 Input (type: password, placeholder: "비밀번호를 입력하세요")
- "들어가기" Button (shadcn Button, variant: default)
- 에러 시 입력 필드 하단에 빨간색 텍스트 표시

### 2.3 작성자 자동 입력 및 접근 제어
- 일기 작성(/new): author_name 필드에 getCurrentUser() 값 자동 입력 (읽기 전용)
- 일기 상세(/diary/[id]): 수정/삭제 버튼은 author_name === currentUser 일 때만 표시
- 수정 페이지(/diary/[id]/edit) 직접 접근: author_name 불일치 시 상세 페이지로 리다이렉트

---

## 3. 레이아웃

### 3.1 PC (768px 이상)
좌측 고정 사이드바(280px) + 우측 메인 콘텐츠 영역
```
┌────────────────────┬──────────────────────────────────────┐
│   사이드바 (280px)  │           메인 콘텐츠 영역            │
│                    │                                      │
│  꼬명이네 가족      │  정렬 / 뷰전환                        │
│  [+ 새 일기 쓰기]   │                                      │
│  🔍 검색           │  ┌──────┐ ┌──────┐ ┌──────┐          │
│  작성자 필터        │  │카드1  │ │카드2  │ │카드3  │          │
│  미니 달력          │  └──────┘ └──────┘ └──────┘          │
│  🌙 다크모드       │                                      │
│                    │  페이지네이션                          │
└────────────────────┴──────────────────────────────────────┘
```

### 3.2 모바일 (768px 미만)
사이드바 숨김. 메인 콘텐츠 전체 화면. 하단 고정 탭바.
```
┌──────────────────────────────┐
│       메인 콘텐츠 영역         │
│                              │
│  ┌──────┐  ┌──────┐         │
│  │카드1  │  │카드2  │         │
│  └──────┘  └──────┘         │
│                              │
├──────────────────────────────┤
│ 🏠홈  🔍검색  ➕작성  📅달력  │
└──────────────────────────────┘
```

### 3.3 사이드바 구성 (위→아래 순서)
1. **사이트 제목** — "꼬명이네 가족". 클릭 시 `/`로 이동. 20px bold
2. **새 일기 작성 버튼** — "+ 새 일기 쓰기". 클릭 시 `/new`. shadcn Button
3. **검색 입력** — shadcn Input. placeholder: "제목으로 검색...". 좌측 돋보기 아이콘. 300ms 디바운스
4. **작성자 필터** — shadcn Select. 기본값 "전체". DB에서 고유 작성자명 목록 동적 조회
5. **미니 달력** — shadcn Calendar. 일기 존재 날짜에 도트(●). 날짜 클릭 필터링. 월 이동 가능
6. **테마 전환** — 최하단. 라이트: 🌙+"다크 모드" / 다크: ☀️+"라이트 모드"

### 3.4 모바일 하단 탭바 구성
| 탭 | 아이콘 | 동작 |
|----|--------|------|
| 홈 | Home | `/`로 이동 |
| 검색 | Search | 검색 모달/바텀시트 (검색+작성자 필터) |
| 작성 | Plus | `/new`로 이동 |
| 달력 | Calendar | 달력 모달/바텀시트 (날짜 필터링) |

---

## 4. 메인 페이지 (/)

### 4.1 상단 컨트롤 바
- 좌측: 정렬 전환 버튼 ("최신순" ↔ "오래된순")
- 우측: 뷰 전환 버튼 (카드형 ↔ 리스트형 아이콘 토글)

### 4.2 카드형 뷰
- 그리드: PC 3열, 태블릿 2열, 모바일 1열
- 카드 구성: 썸네일(본문 첫 이미지, 없으면 플레이스홀더), 제목(1줄 말줄임), 작성자명, 작성일(YYYY.MM.DD), 감정/날씨 이모티콘
- 카드 클릭 → `/diary/[id]`
- shadcn Card 사용

### 4.3 리스트형 뷰
- 한 줄에 하나. 가로 나열: 작성일 | 감정 | 날씨 | 제목(말줄임) | 작성자
- 항목 간 border-bottom
- 클릭 → `/diary/[id]`

### 4.4 뷰 모드 저장
- localStorage에 저장하여 재방문 시 유지

### 4.5 페이지네이션
- 한 페이지 10개
- 하단에 이전/다음 + 페이지 번호 버튼
- URL 쿼리: `/?page=2`
- shadcn Pagination 사용

### 4.6 빈 상태
- 일기 0건: "아직 작성된 일기가 없습니다"
- 검색 결과 0건: "검색 결과가 없습니다"

---

## 5. 일기 작성 페이지 (/new)

작성과 수정은 동일한 DiaryForm 컴포넌트 공유. 수정 모드 시 기존 데이터 pre-fill.

### 5.1 폼 필드 (위→아래 순서)
1. **제목** — shadcn Input. placeholder: "제목을 입력하세요". 필수. 최대 100자
2. **작성자명** — shadcn Input. placeholder: "작성자 이름". 필수. 자유 입력. 최대 20자
3. **감정/날씨 선택** — EmotionPicker + WeatherPicker 가로 나란히 배치. 선택 사항. 다시 클릭 시 해제
4. **본문 에디터** — TiptapEditor. 최소 높이 400px. 상단 서식 툴바
5. **하단 버튼** — 좌: 취소(outline), 우: 저장(default). 저장 중 로딩 스피너+버튼 비활성화

### 5.2 에디터 툴바 버튼
| 버튼 | 기능 | Extension |
|------|------|-----------|
| B | Bold | StarterKit |
| I | Italic | StarterKit |
| S | Strikethrough | StarterKit |
| H1 | 제목 1 | StarterKit (Heading level:1) |
| H2 | 제목 2 | StarterKit (Heading level:2) |
| H3 | 제목 3 | StarterKit (Heading level:3) |
| UL | 순서 없는 목록 | StarterKit (BulletList) |
| OL | 순서 있는 목록 | StarterKit (OrderedList) |
| 인용 | Blockquote | StarterKit |
| ─ | Horizontal Rule | StarterKit |
| 🖼️ | 이미지 업로드 | @tiptap/extension-image + 커스텀 |

### 5.3 이미지 업로드
- **버튼 업로드**: 툴바 이미지 버튼 → 파일 선택 → Storage 업로드 → 커서 위치에 이미지 노드 삽입
- **드래그 앤 드롭**: 에디터 영역에 이미지 드래그 시 점선 테두리 가이드 표시. 드롭 시 업로드 → 삽입
- **복사/붙여넣기**: Ctrl+V(Cmd+V)로 클립보드 이미지 감지 → 업로드 → 삽입
- **업로드 중**: 에디터에 로딩 플레이스홀더(스피너/회색 박스) → 완료 시 실제 이미지로 교체
- **제약**: 1장당 최대 20MB. 허용: JPG, JPEG, PNG, GIF, WebP. 초과 시 토스트 에러

### 5.4 유효성 검사
- 제목, 작성자명, 본문 미입력 시 해당 필드 하단에 빨간 에러 텍스트
- 통과 시 Server Action 호출 → DB 저장 → `/diary/[id]`로 이동

---

## 6. 일기 상세 페이지 (/diary/[id])

### 6.1 페이지 구성 (위→아래)
1. **뒤로가기** — "← 목록으로" 텍스트 버튼 → `/`
2. **메타 정보** — 제목(큰 폰트 bold), 작성자명, 작성일(YYYY년 MM월 DD일), 감정 이모티콘+이름, 날씨 이모티콘+이름
3. **액션 버튼** — 우측 상단. 수정(연필 아이콘→`/diary/[id]/edit`), 삭제(휴지통 아이콘→확인 팝업)
4. **본문** — Tiptap HTML 렌더링. prose 클래스 적용. 이미지는 본문 흐름 내 표시
5. **댓글 영역** — 본문 아래, 이전/다음 글 위. "댓글 N개" 제목 + 목록 + 작성 폼
6. **이전/다음 글** — 하단 좌우. "← 이전 글: [제목]" / "다음 글: [제목] →". 없으면 해당 방향 숨김

### 6.2 댓글 기능
- **목록**: 오래된순(위→아래). 작성자명 + 작성 시간(24시간 이내 "N분 전", 이후 "YYYY.MM.DD") + 내용
- **작성 폼**: 로그인한 계정명 자동 입력. shadcn Textarea (placeholder: "댓글을 남겨보세요..."). 등록 Button
- **삭제**: 본인 댓글만 X 아이콘 표시. 확인 없이 즉시 삭제(낙관적 삭제 + router.refresh())
- **CommentSection** — 'use client'. useTransition으로 로딩 상태 관리. router.refresh()로 서버 데이터 동기화

---

## 7. 일기 수정 (/diary/[id]/edit)

- 기존 데이터를 DiaryForm에 pre-fill (제목, 작성자, 감정, 날씨, 본문 HTML)
- 이미지 추가/삭제 가능
- 저장 버튼 텍스트: "수정 완료"
- 수정 저장 → DB UPDATE → 상세 페이지 이동

---

## 8. 일기 삭제

- 상세 페이지의 삭제 버튼 클릭 → shadcn AlertDialog 확인 팝업
- 팝업 메시지: "이 일기를 삭제하시겠습니까? 삭제된 일기는 복구할 수 없습니다."
- 확인 시: diary_images 조회 → Storage 파일 삭제 → DB 삭제 (CASCADE) → `/`로 이동
- 삭제 중 로딩 스피너

---

## 9. 검색 기능

- 사이드바(PC) / 검색 탭 모달(모바일)에 검색 입력 필드
- 일기 제목(title)에서 키워드 부분 일치 검색
- SQL: `WHERE title ILIKE '%키워드%'`
- 빈 문자열이면 전체 목록
- 300ms 디바운스 적용
- URL 쿼리: `/?search=키워드`

---

## 10. 필터링 기능

### 10.1 날짜별 필터링
- 사이드바 미니 달력(shadcn Calendar)에서 날짜 클릭 → 해당 날짜 일기만 표시
- 일기 존재 날짜에 도트(●) 표시
- 같은 날짜 재클릭 → 필터 해제 (전체 목록 복귀)
- 월 이동(이전/다음 달) 시 도트 재조회
- URL 쿼리: `/?date=YYYY-MM-DD`
- 날짜 기준: KST

### 10.2 작성자별 필터링
- 사이드바 드롭다운(shadcn Select)
- DB에서 `SELECT DISTINCT author_name FROM diaries` 로 작성자 목록 동적 조회
- 특정 작성자 선택 → 해당 작성자 일기만 표시
- "전체" 선택 → 필터 해제
- URL 쿼리: `/?author=이름`

### 10.3 필터 통합
- 검색 + 작성자 + 날짜 필터 동시 적용 가능 (AND 조건)
- URL 예: `/?search=여행&author=아빠&date=2026-04-10&sort=latest&page=1`
- 필터 변경 시 page는 1로 리셋

---

## 11. 테마

- 기본: 라이트 모드
- 사이드바 하단 토글 버튼으로 라이트 ↔ 다크 전환
- next-themes 사용 (attribute="class", defaultTheme="light")
- Tailwind dark: 클래스 활용
- localStorage에 저장하여 재방문 시 유지

---

## 12. 감정 이모티콘 (12종)

| key | emoji | label |
|-----|-------|-------|
| happy | 😊 | 행복 |
| joy | 😆 | 기쁨 |
| love | 😍 | 사랑 |
| calm | 😌 | 평온 |
| thinking | 🤔 | 생각 |
| surprised | 😲 | 놀람 |
| sad | 😢 | 슬픔 |
| angry | 😡 | 화남 |
| tired | 😴 | 피곤 |
| anxious | 😰 | 불안 |
| excited | 🤩 | 신남 |
| grateful | 🥰 | 감사 |

---

## 13. 날씨 이모티콘 (8종)

| key | emoji | label |
|-----|-------|-------|
| sunny | ☀️ | 맑음 |
| partly_cloudy | 🌤️ | 약간 흐림 |
| mostly_cloudy | ⛅ | 대체로 흐림 |
| cloudy | ☁️ | 흐림 |
| rainy | 🌧️ | 비 |
| stormy | ⛈️ | 뇌우 |
| snowy | 🌨️ | 눈 |
| windy | 🌬️ | 바람 |

---

## 14. 데이터베이스

### 14.1 diaries 테이블
```sql
CREATE TABLE diaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  author_name VARCHAR(20) NOT NULL,
  emotion VARCHAR(20),
  weather VARCHAR(20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 14.2 updated_at 트리거
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON diaries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### 14.3 인덱스
```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_diaries_created_at ON diaries(created_at DESC);
CREATE INDEX idx_diaries_author_name ON diaries(author_name);
CREATE INDEX idx_diaries_title ON diaries USING gin(title gin_trgm_ops);
```

### 14.4 diary_images 테이블
```sql
CREATE TABLE diary_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diary_id UUID NOT NULL REFERENCES diaries(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_diary_images_diary_id ON diary_images(diary_id);
```

### 14.5 comments 테이블
```sql
CREATE TABLE comments (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  diary_id    UUID        NOT NULL REFERENCES diaries(id) ON DELETE CASCADE,
  author_name VARCHAR(20) NOT NULL,
  content     TEXT        NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_comments_diary_id ON comments(diary_id);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access" ON comments FOR ALL USING (true) WITH CHECK (true);
```

### 14.6 RLS (모든 접근 허용, 인증은 middleware에서 처리)
```sql
ALTER TABLE diaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access" ON diaries FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE diary_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access" ON diary_images FOR ALL USING (true) WITH CHECK (true);
```

### 14.7 Storage 버킷
```sql
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'diary-images',
  'diary-images',
  true,
  20971520,
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
);

CREATE POLICY "Public read access" ON storage.objects
  FOR SELECT USING (bucket_id = 'diary-images');

CREATE POLICY "Authenticated upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'diary-images');

CREATE POLICY "Authenticated delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'diary-images');
```

---

## 15. Server Actions 시그니처

### 15.1 auth.ts
- `login(password: string)` → { success, error? }
- `logout()` → void

### 15.2 diary.ts
- `getDiaries({ page, limit, sort, search?, author?, date? })` → { diaries, totalCount, totalPages, currentPage }
- `getDiaryById(id)` → DiaryWithImages | null
- `getAdjacentDiaries(currentCreatedAt)` → { prev: {id,title}|null, next: {id,title}|null }
- `createDiary({ title, content, author_name, emotion?, weather?, images[] })` → { id }
- `updateDiary(id, { title, content, author_name, emotion?, weather?, images[] })` → void
- `deleteDiary(id)` → void (diary_images 조회 → Storage 삭제 → DB 삭제)
- `getAuthors()` → string[] (SELECT DISTINCT author_name)
- `getDiaryDates(year, month)` → number[] (해당 월 일기 존재 날짜 목록)

### 15.3 comment.ts
- `getComments(diaryId)` → Comment[] (오래된순)
- `createComment({ diary_id, author_name, content })` → void
- `deleteComment(id)` → void (diary_id 조회 후 revalidatePath)

### 15.4 image.ts
- `uploadImage(formData)` → { public_url, storage_path, file_name, file_size, mime_type }
- `deleteImage(storagePath)` → void

---

## 16. 개발 순서

반드시 아래 순서대로 진행한다. 이전 단계가 완료되어야 다음 단계 시작.

### STEP 1: 설계 단계 — Supabase 연결 및 테이블, 스토리지 버킷 생성
- Next.js 프로젝트 생성 (App Router, TypeScript, Tailwind, src/)
- shadcn/ui 초기화 + 필요 컴포넌트 설치
- 패키지 설치: @supabase/supabase-js, @supabase/ssr, next-themes, date-fns
- .env.local 생성
- Supabase 클라이언트 설정 (client.ts, server.ts)
- SQL 실행: 테이블, 트리거, 인덱스, RLS, Storage 버킷 (14절 전체)
- types/index.ts, constants.ts, utils.ts 생성
- middleware.ts 생성
- auth.ts Server Action 생성
- /login 페이지 생성
- ✅ 완료 기준: Supabase 연결 성공, 로그인 인증 동작, 미인증 시 리다이렉트

### STEP 2: 사이드바 레이아웃 구현
- 루트 layout.tsx (ThemeProvider, 사이드바/탭바 조건 렌더링)
- Sidebar.tsx (280px 고정, 구성 요소 6개 배치, 검색/필터/달력은 UI만)
- MobileTabBar.tsx (하단 고정, 4개 탭)
- ThemeToggle.tsx (next-themes useTheme)
- 반응형: md:이상 사이드바, md:미만 탭바
- ✅ 완료 기준: PC 사이드바+모바일 탭바 정상 표시, 테마 전환 동작

### STEP 3: 앨범 작성 폼 — Tiptap 에디터 및 일기 생성
- Tiptap 패키지 설치: @tiptap/react, @tiptap/starter-kit, @tiptap/extension-image, @tiptap/pm
- TiptapEditor, EditorToolbar 컴포넌트 생성
- EmotionPicker, WeatherPicker 컴포넌트 생성
- DiaryForm 컴포넌트 생성 (작성/수정 공용)
- /new 페이지 생성
- image.ts (uploadImage) 구현
- diary.ts (createDiary) 구현
- 폼 유효성 검사 + 저장 → 상세 페이지 이동
- ✅ 완료 기준: 글 작성, 이미지 버튼 업로드, 이모티콘 선택, DB 저장 동작

### STEP 4: 앨범 작성 폼 — 드래그 앤 드롭, 복사/붙여넣기
- TiptapEditor에 handleDrop 이벤트 핸들러 (이미지 감지 → 업로드 → 삽입)
- 드래그 오버 시각적 피드백 (점선 테두리/하이라이트)
- handlePaste 이벤트 핸들러 (클립보드 이미지 → 업로드 → 삽입)
- 업로드 중 로딩 플레이스홀더 표시 → 완료 시 실제 이미지 교체
- 에러 처리: 크기 초과/형식 불가 시 Toast 안내
- ✅ 완료 기준: 드래그앤드롭, 복사붙여넣기 동작, 에러 토스트 표시

### STEP 5: 다이어리 페이지 — 일기 조회, 메인/상세 페이지
- diary.ts (getDiaries, getDiaryById, getAdjacentDiaries) 구현
- DiaryCard, DiaryListItem, DiaryList, ViewToggle 컴포넌트 생성
- Pagination 컴포넌트 생성
- 메인 페이지(/) 완성: 컨트롤 바 + 목록 + 페이지네이션
- DiaryDetail, DiaryNavigation 컴포넌트 생성
- /diary/[id] 상세 페이지 완성
- ✅ 완료 기준: 카드/리스트 전환, 정렬, 페이지네이션, 상세 보기, 이전/다음 글 이동

### STEP 6: 다이어리 페이지 — 수정/삭제
- diary.ts (updateDiary, deleteDiary) 구현
- /diary/[id]/edit 수정 페이지 (DiaryForm isEditMode=true)
- DeleteDialog 컴포넌트 (shadcn AlertDialog)
- 상세 페이지에 수정/삭제 버튼 추가
- ✅ 완료 기준: 수정 저장, 삭제(Storage 포함) 동작

### STEP 7: 검색 기능
- SearchBar 기능 연결 (디바운스 300ms, URL ?search= 반영)
- diary.ts (getAuthors) 구현
- AuthorFilter 기능 연결 (URL ?author= 반영)
- getDiaries에 search, author WHERE 절 추가
- 모바일 검색 탭 모달 구현
- 검색 결과 없음 UI
- ✅ 완료 기준: 제목 검색, 작성자 필터, 동시 필터 동작

### STEP 8: 날짜별 필터링
- diary.ts (getDiaryDates) 구현
- MiniCalendar 기능 연결 (도트 표시, 날짜 클릭 필터, 월 이동)
- getDiaries에 date WHERE 절 추가
- 모바일 달력 탭 모달 구현
- 모든 필터(search+author+date+sort+page) URL 통합 관리
- ✅ 완료 기준: 달력 도트, 날짜 필터, 전체 필터 조합, KST 정상 표시

### STEP 9: 사진첩 기능

#### DB 테이블 추가 (Supabase SQL)
```sql
CREATE TABLE albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(100) NOT NULL,
  cover_image_url TEXT,
  author_name VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID REFERENCES albums(id) ON DELETE CASCADE,
  caption TEXT,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type VARCHAR(50) NOT NULL,
  author_name VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_photos_album_id ON photos(album_id);
CREATE INDEX idx_photos_created_at ON photos(created_at DESC);
CREATE INDEX idx_albums_created_at ON albums(created_at DESC);

ALTER TABLE albums ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access" ON albums FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access" ON photos FOR ALL USING (true) WITH CHECK (true);
```

#### 라우팅
- /photos : 사진첩 메인 (?tab=albums|dates, 기본 albums)
- /photos/album/[id] : 앨범 상세

#### 사이드바 / 탭바
- 사이드바: 달력 위에 "📷 사진첩" 버튼 추가
- 모바일 탭바: 홈 / 검색 / 작성 / 사진첩 / 달력 (5탭)

#### 사진첩 메인 (/photos)
- "앨범" 탭: 앨범 그리드 (커버 사진 + 제목 + 사진 수). "새 앨범 만들기" 다이얼로그
- "날짜별" 탭: KST 기준 날짜 헤더 + 해당 날짜 사진 그리드
  - photos 테이블 사진 + diary_images 테이블 사진 통합 표시
  - diary_images는 "일기에서" 뱃지 표시

#### 앨범 상세 (/photos/album/[id])
- 앨범 제목 + 사진 수
- "사진 추가" 버튼: multiple 파일 선택, 일괄 업로드
- 각 사진에 캡션 인라인 편집 (클릭 → 입력 → Enter 저장)
- 본인 사진: 호버 시 삭제 버튼 표시
- 앨범 생성자: 앨범 삭제 버튼 표시

#### 사진 뷰어 (PhotoLightbox)
- 사진 클릭 시 라이트박스 오버레이
- 좌/우 화살표 버튼 + 키보드 방향키로 이전/다음
- ESC로 닫기
- 하단에 캡션 + 일기 출처 + 인덱스 표시

#### 업로드 규칙
- Storage 버킷: wediary-images (기존과 동일)
- Storage 경로: photos/{year}/{month}/{uuid}.{ext}
- 1장당 최대 20MB, JPG/PNG/GIF/WebP
- 업로드 완료 시 앨범 커버 자동 갱신

#### 권한
- 앨범 생성: 로그인한 누구나
- 사진 삭제: author_name === currentUser
- 앨범 삭제: album.author_name === currentUser (사진도 Storage에서 함께 삭제)