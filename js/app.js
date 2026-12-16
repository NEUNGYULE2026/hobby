/**
 * 채널마케팅본부 주간 대시보드 — 프론트엔드 v3.109
 *
 * v3.109 변경 (2026-12-16)
 *  - **수량 탭 헤더 날짜를 매출 탭과 동적 연동**. 기존엔 qty-sales-data의 고정 라벨(집계 시점)이라 시트가 진행하면 매출(시트 progressCut)과 날짜가 어긋남(예 매출 ~12/16 vs 수량 ~12/09). `buildQtyTable(headers)`가 `ms.headers.actualGroup`(='( ~M월 D일) 누적 실적', 매출 탭과 동일 소스)·`targetGroup`+' 수량'을 사용 → 수량 헤더가 항상 매출과 같은 시트 날짜 표시. 시트 헤더 없으면 QTY_SALES 라벨 폴백. ⚠️**라벨은 시트 날짜, 수치는 판매데이터 집계 cut까지**라 판매데이터가 시트보다 뒤처지면 헤더가 앞설 수 있음(진척율 과소) → 판매데이터 갱신 시 재집계로 해소. (표시만, 데이터·집계 무관)
 *
 * v3.108 변경 (2026-12-09)
 *  - **총매출 추세 중고등·ELT 진행월(시트 오버라이드) 복구**. 시트가 그룹형(채널영업팀 + 사업행 영어/수학/국어/교과서/AIDT/B&G/OUP/NETIMES)으로 개편되며 '중고등'·'ELT' 라벨 행이 사라져 `buildTrendOverride`의 `/중고등/`·`/ELT/` 매칭이 실패 → 중고등·ELT 진행월 총매출이 0으로 빠지던 문제 수정. **중고등=영어+수학+국어+교과서+AIDT, ELT=B&G+OUP 사업행 실적 총출고 합산**으로 보정(MID_BIZ/ELT_BIZ Set, 단일 '중고등'/'ELT' 행 없을 때만). 구 평면형 단일 행도 호환. (완결월·출고수량·데이터 무관 — 진행월 총매출 표시 복구만)
 *
 * v3.107 변경 (2026-12-03)
 *  - 수량 표 헤더를 form 그대로 **단행(2단 헤더 폐기)**: 사업|채널|분류|**(12월) 목표 수량**|**( ~12월 02일) 누적 실적**|**진척율(총출고기준)**. 기존 '목표/실적' 그룹 + '총출고(수량)' 하위행 2단 구조 제거(form엔 단행). 헤더 문구는 qty-sales-data의 targetLabel/actualLabel/progressLabel/progressBasis로(=form 헤더 셀 그대로 생성). qty-data v2.3. 수치·구조·집계 불변. (표시만)
 *
 * v3.106 변경 (2026-12-03)
 *  - 수량 표 form 항목 정합: **'기타' 채널 행은 form에 있을 때만 렌더**(buildQtyTable `if (b.etc)`, bizSpan 조건부). OUP는 현재 form에 기타 채널이 없어 총판→온라인→합계로 바로(기존엔 빈 '기타 · -' 행이 잘못 노출됨). qty-sales-data v2.2: 생성 시 form에 '기타' 채널 행 없으면 `etc=null`(강제 생성 제거). 영어·B&G는 기타(지마켓(교구), 직납등) 유지. 수치·집계 불변. (표시만)
 *
 * v3.105 변경 (2026-12-03)
 *  - 수량 표(buildQtyTable) 미세조정: ①**사업·채널 열 폭 축소(13→10%)·분류 열 확대(14→22%)**(colgroup). ②**분류↔목표 경계 세로 실선 추가** — 목표 값 셀에 `.gsep`(기존 목표↔실적·실적↔진척만 있던 것 → 목표 셀 좌측에도) 적용해 본문까지 구분선 연결. ③qty-sales-data v2.1: 실적 그룹 라벨 '( ~12월 02일) 누적 실적'으로(매출 탭과 통일), 생성 파서 헤더행 자동 감지(form 헤더 단행화 대응). 목표·실적 수치·구조 불변. (표시만)
 *
 * v3.104 변경 (2026-12-03)
 *  - 수량 탭 UI 보강: ①**매출/수량 버튼을 가마감 버튼과 같은 행**(.sales-head: 탭 좌·가마감 우)으로 이동, 세그먼트(붙은 토글) 형태로 전환(css v3.52). 가마감 버튼은 매출 탭에서만 노출(수량 탭 전환 시 visibility 숨김). ②form 개정 반영 — `buildQtyTable` **기타 채널에 분류 라벨**(form, 예 '지마켓(교구), 직납등') 있으면 채널+분류 분리 렌더, 없으면 병합. qty-sales-data.js v2(분류 라벨 form 그대로: 온라인 '기타(네이버,자사몰)' 등; 목표·실적 수치 불변). 집계·거래처 매핑 무관(표시만).
 *
 * v3.103 변경 (2026-12-03)
 *  - **월별 매출현황 '매출/수량' 좌측 탭 신설**. 매출 탭=기존 전체(가마감 버튼+계층표+월마감), 수량 탭=루트 `qty-sales-data.js`(QTY_SALES) 렌더(구글시트 미연동). `buildQtyTable()`: 사업(영어/B&G/OUP)×채널[지사·총판/온라인/기타]×분류 계층표(매출 탭 톤&매너: 소계 소프트블루·합계 브랜드블루·진척율), 소계/합계=리프 합 계산, 0·0% → '-'. 월마감 예상매출 합계 **미포함**(수량 탭). 탭 전환 JS(.ms-tab/.ms-pane). QTY_SALES 없으면 탭 미노출(기존 매출표 그대로). 추세/26신간 패널은 탭 하단 공통 유지. **수량 실적=판매로우데이터 수량 집계**(영어=출판중고등+수험영어, B&G/OUP=ELT국내 품목A/B, 납품·수량>0·공급율10제외; 채널=총판[신간=배본≥45·기간본=총판-배본]/온라인[대표거래처+기타C009898·C200502]/기타; 쿠팡 진행월 병합; 12월 MTD 컷 12/02). 목표=form/매줄현황(수량).xlsx. css v3.51(.ms-tab/.qty-table). index.html에 qty-sales-data.js 로드 추가. ※월별 매출현황 계층형 소계 상단 순서(2026-11-19 타담당자 수정) 그대로 유지.
 *
 * v3.102 변경 (2026-12-03)
 *  - **'🆕 26신간 일별 추세' 패널 숨김**(월별 매출현황 영역 하단 접이식). `NEWITEM_HIDDEN=true` 플래그 추가 → `newItemAvailable()`이 즉시 false 반환 → build/bind 모두 차단(패널 미생성). 데이터(NEWITEM_DAILY)·렌더 함수·드롭다운 로직은 전부 보존 → 다시 노출하려면 `NEWITEM_HIDDEN=false`. (표시만, 데이터·집계 무관)
 *
 * v3.101 변경 (2026-12-03)
 *  - 마감예상(버튼) 팝업 '그룹형(팀 세로병합|사업 2열 구분)' 표의 **사업 셀 좌측정렬**: buildCommonContent renderTable에서 캡션에 '마감/예상' 포함된 표만(bizLeft) **2열째(사업, cs=1 텍스트) → td.biz-l 좌측**, 팀(1열째)·합계·반품(cs=2)은 중앙(lbl-c) 유지. '주요 사업 상세'(영어|채널) 표는 캡션 불일치로 **기존 중앙(lbl-c) 그대로**. (세로병합 그룹표라 기존 'vmerge→전부 중앙'을 사업 열만 좌측으로 분기) ②**시트 셀 선두 공백 반영**: Code.gs가 선두공백 보존값 vr(후행만 trim)을 내려주면(v3.25), biz-l·lbl-l 셀을 vr로 렌더(css white-space:pre) → 구글시트에서 공백으로 수동 들여쓰기 가능. vr은 norm·trimRegionCols로 전파, 로직·집계는 전부 v(trim) 사용. ※ Code.gs v3.25 재배포 시 공백 반영 활성화(미배포여도 좌측정렬은 즉시 적용). 데이터·집계 무관(표시만). ※월별 매출현황 계층형 소계 상단 순서(2026-11-19 타담당자 수정) 그대로 유지.
 *
 * v3.100 변경 (2026-12-01)
 *  - 월마감 예상매출 합계 돋보기 팝업: ①**'(공통)' 고정 라벨 제거** — commonTableHTML을 buildCommonContent(_ft0.commonGrid, **true**)로 호출(noLabel). ②**[대괄호] 안 텍스트 볼드** — buildCommonContent에 boldBr(escape 후 `\[([^\]\n]+)\]`→`<strong>[$1]</strong>`) 추가해 renderText·captionHTML에 적용, openReasonModal 비고 텍스트도 줄 위치 무관 전역 [대괄호] 볼드로 확장(기존 줄 시작만). 소괄호()는 영향 없음. (표시만, 데이터 무관)
 *
 * v3.99 변경 (2026-11-26)
 *  - 마감예상/공통 팝업 표(buildCommonContent) **셀 정렬 규칙 추가**: ①세로병합 없는 표(마감예상 '상단')는 **합계 행 이전 내역 행의 구분(=행 첫 텍스트 셀, 병합 cs>1·선두 빈 열 무관) → 좌측+들여쓰기(td.lbl-l, ≈5칸)** ②세로병합 있는 표(주요사업상세 '하단')는 **구분 텍스트 셀 → 중앙(td.lbl-c)**, 그룹 병합셀 포함 ③**값이 '-'(실적없음) → 우측+여백(td.dash, ≈3칸)**. ⚠️구분 셀이 colspan=2 병합이라 '병합→중앙'보다 '구분(첫 텍스트셀)→좌측' 판정을 **우선**해야 함(labelDone 플래그). renderTable vmerge/detail 판정. style.css v3.49 .dash/.lbl-l/.lbl-c. 데이터·집계 무관(표시만). ※월별 매출현황 계층형 소계 상단 순서(2026-11-19 타담당자 수정) 그대로 유지.
 *
 * v3.98 변경 (2026-11-12)
 *  - 매출현황 비고 팝업(openReasonModal) **URL 이미지 지원**: 비고에 http(s) URL이 있으면 해당 URL을 `<img class="reason-img">`로 렌더하고, 이미지 onload 시 자연 크기(뷰포트 88% 한도)에 맞춰 **팝업 폭 자동 조절**(box 인라인 width, .has-image). URL 외 텍스트는 캡션으로 상단 표시. 로드 실패 시 링크 폴백. 박스 재사용 대비 매 호출 시 has-image/인라인폭 리셋. style.css .reason-img/.has-image. (돋보기 노출·클릭 동작은 기존과 동일)
 *
 * v3.97 변경 (2026-11-12)
 *  - 월별 매출현황(2단/계층) **표기 규칙 추가**(measCells): ①한 쪽(목표/실적)의 총출고·반품이 모두 '-'면 **순매출도 '-'**(netC) ②목표·실적(총출고·반품)이 모두 '-'면 **진척율도 '-'**(pctZ) ③값 0.00·진척율 0.0%는 **'-'**(dz, |v|<0.005 / |%|<0.05). fmt2/fmtPct 대신 dz/netC/pctZ 사용(2단·계층·합계·예상마감 공통). 집계/데이터 무관, 표시만. 구 1단 레이아웃은 미사용이라 그대로.
 *
 * v3.96 변경 (2026-10-23)
 *  - 26신간 추세 **26년(구) 추세선 색상 그레이(#8A94A6)→빨강(#D64545)**. 칩 .ni-c1도 빨강 톤. (25구 앰버·26신 블루 유지)
 *
 * v3.95 변경 (2026-10-23)
 *  - 26신간 추세 **단일 라인 → 3계열 YoY**로 전환: ①25년 8/1↑ (구)품목 ②26년 8/1↑ (구)품목 ③26년 8/1↑ (신)품목. x축=3계열 실적일 MM/DD 합집합(8/1~). 데이터 NEWITEM_DAILY 신구조(series[신코드][25old|26old|26new][채널], seriesKeys/seriesLabels/items.oldCode). 칩=계열별 누적(수량/매출 토글 적용), 색=25구 앰버(점선)·26구 그레이(점선)·26신 브랜드블루(실선). newItemValueMap(code,key,ch)/newItemAxis(code,ch)로 재작성. style.css .t-chip.ni-c0/1/2.
 *
 * v3.94 변경 (2026-10-22)
 *  - 26신간 추세: ①품목 드롭다운에 **'전체'** 추가(전 품목 합산, 기본값=전체/전체채널). newItemCodes/newItemFirst/newItemName 헬퍼로 axis·valueMap·칩·차트가 '전체' 지원. ②노출 순서 변경 — **26신간 추세를 기존 추세(총매출/출고수량) 패널 위로 이동**. ③헤더 문구 '26신간 일별 실적 추세'→**'26신간 일별 추세'**.
 *
 * v3.93 변경 (2026-10-22)
 *  - **출고수량 '주요브랜드' 드롭다운 숨김**(renderTrendControls 조건을 `if (false && …)`로 비활성 — 거래처 드롭다운은 유지). 26신간 일별 추세로 대체.
 *  - **'🆕 26신간 일별 실적 추세' 섹션 신설**(추세 패널 아래 별도 접이식). [채널]·[품목] 드롭다운 + [수량]/[매출] 토글(기본 수량) + 일별 라인차트(2026년 단일 라인, YoY 아님). 데이터=trend-data.js NEWITEM_DAILY(손익센터 무관, 26신간 15개 품목, 문서구분 납품, 배본(같은날·동일품목 순수거래처 45곳 이상)인 당일 품목 제외). 채널=전체+지사(채널별거래처_출판 총판)/YES24·알라딘·쿠팡·교보·영풍(master (4분기)계획자료_온라인거래처 대표거래처 통합). x축=선택 품목 최초 납품일~2026-12-31 중 실적 있는 날(채널 합집합, MM/DD). **기능 자체가 2026-12-31까지만 노출**(newItemAvailable가 오늘>end면 섹션 미생성). 매출은 천원 단위 표기. style.css .ni-sel 추가. ※프론트 전용(Code.gs 변경 없음).
 *
 * v3.92 변경
 *  - 월별 매출현황 '계층형(C안 토글)' 렌더 추가 — 시트 개편(M10-W3~, Code.gs v3.23 hier=true) 대응. **팀·사업 2열 분리**(헤더 팀|사업, colgroup/헤더 hier 분기). 기본=팀/소계: 멀티 사업 팀은 **소계 행(팀▶ + 사업 '소계')=토글 부모**, 클릭 시 사업 품목 자식(빈 팀칸 + 사업명) 펼침/접힘(data-grp 매칭). **단일 사업 팀(영업전략팀=저작권/제작팀=리플릿/서비스기획1팀=NELT)=팀+사업 그대로 표시**(토글 없음). 합계·예상마감 행은 라벨 colspan=2. measCells/rowCells 분리. 테이블에 `sales-hier` 클래스 부여. ms.hier 아니면(구 평면 주차) 기존 1열 2단 렌더 그대로. **디자인 정돈(2026-10-21)**: 소계(토글) 행을 다크→**소프트 블루(#E9F1FB)**, **소계 글자색 #1F3A5F**(구 흰색 규칙 고특이도로 덮어 가시화), **소계 행을 사업(품목) 위에 고정**(소계 먼저→클릭 시 아래로 품목 펼침, 2026-11-19 변경), 합계 바탕 #2E2A4D→**#1F5E92(브랜드 블루, 덜 튀게)**, 팀 열 nowrap, 팀|사업 구분선. style.css: .sales-hier .ms-parent/.ms-caret/.ms-child/.c-ms-item(들여쓰기)/.c-ms-biz·구분선·nowrap. Code.gs v3.23+ 재배포 필요.
 *
 * v3.91 변경
 *  - 마감 실적 버튼·팝업 타이틀을 **호출 시트명 그대로**(ms.closingSheet) 표시로 변경(예 비고 셀에 '9월 가마감' → 버튼·제목 '9월 가마감'). closingSheet 없을 때만 '실적 요약' 폴백. 버튼은 escape, 팝업 제목은 openReasonModal textContent. Code.gs 변경 없음(closingSheet 기존 반환값 사용).
 *
 * v3.90 변경
 *  - 월별 매출현황 마감 실적 버튼·팝업 타이틀 '(8월) 마감 실적' → '실적 요약'으로 교체(월 표기 제거 → 월 바뀌어도 수정 불필요). 버튼 라벨 + openReasonModal titleOverride 2곳. 트리거/읽기 로직(closingGrid)은 불변. Code.gs 변경 없음(프론트만).
 *
 * v3.89 변경
 *  - 부서별 주간 보고: 구글시트 개편(이슈사항·사유/해결책 2열 → '이슈/해결책' 1열) 반영. DEPT_HEADERS_DEFAULT 8→7개, renderDeptTable 7컬럼화. 병합 셀은 it.delay+it.upcoming 합쳐 표기(신 시트=delay만, 구 2열 주차도 호환). 줄인 1열만큼 (금주)진행사항 col 폭 확대(19%→34%), 이슈/해결책 19%. 셀 색은 중립(c-issue, 기존 c-delay 빨강 제거 — 해결책까지 빨개지지 않게). 하드코딩 팀 데이터(mkt/production) headers도 7개로. Code.gs 변경 없음(헤더명 매핑이라 '이슈/해결책'→delay 자동, 프론트만 배포).
 *
 * v3.88 변경
 *  - 출고수량 추세 '거래처' 드릴다운 신설(우측 드롭다운, TREND_QTY_DEALER). 노출 조건 = 구분(영어/B&G/OUP) + 채널(오프라인/온라인). 거래처 선택 시 그 거래처 월별 출고수량(26 vs 25)으로 드릴다운(주요브랜드와 동일 방식, 고정축 유지). 기본값 '선택'=채널 합계.
 *    · 오프라인 거래처: (기준)채널별거래처_출판(영어)/_ELT(B&G·OUP) 채널=총판 · 25.1↑ 출고이력 한정, 표시=거래처명.
 *    · 온라인 거래처: master/통합관리.xlsx 손익센터=출판사업(중고등)(영어)/ELT국내(B&G·OUP), 표시=(통합)거래처명(여러 코드 병합).
 *  - 주요브랜드 드롭다운 노출 조건 축소: 기존 '영어(모든 채널)' → '영어 + 채널=전체'일 때만(거래처 드롭다운과 상호배타).
 *  - 헬퍼 trendDealerAvail/trendDrillLabel 추가, 그룹·채널·지표 전환 시 dealer 리셋('선택'), 채널 전환 시 renderTrendControls 재호출(우측 드롭다운 갱신). trendSeries 거래처 분기 우선. Code.gs 변경 없음(프론트만 배포).
 *
 * v3.87 변경
 *  - 총매출 추세 우측 범례에서 'Times = NE Times(B2B+B2C)' 주석 제거(그룹 자체는 유지). 범례 잔존: 중고등·ELT·NELT.
 *  - 총매출 추세 그룹 라벨(선택 칩) 'Times' → 'TIMES'(대문자). 그룹명=데이터 키라 동시 교체: trendCfg groups·buildTrendOverride ov 키(app.js) + TREND_DATA.series·progressDaily25 키(trend-data.js v31). 시트 오버라이드 매칭 정규식 /Times|영업마케팅/i는 대소문자 무시라 그대로 동작.
 *
 * v3.86 변경
 *  - 총매출 추세 'NELT' 그룹 신설(저작권·리플릿 사이, 범례 주석 'NELT = NELT + 엔이튜터'). 손익센터 NELT+엔이튜터 병합, '순매출 기준'(양수+음수 순액, Times와 동일). trendCfg groups·범례(app.js) + TREND_DATA.series·progressDaily25(trend-data.js) 반영. buildTrendOverride에 NELT 분기 추가(반드시 ELT보다 먼저 — 'NELT'⊃'ELT' 오탐 방지). ※NELT/엔이튜터는 종전 어느 그룹에도 미포함(전체서도 제외)이었어서, 신설로 완결월(1~8월) '전체'가 NELT만큼 상향(기존 6개 그룹값은 불변). 진행월(9월*)은 시트에 NELT 행이 없어 폴백 0(전체 진행월엔 미반영). Code.gs 변경 없음(프론트만 배포).
 *
 * v3.85 변경
 *  - 월별 매출현황 진척율 셀 색상 규칙 폐기 → 검정 고정. pctCls가 항상 "" 반환(기존: 100%↑ 초록(.up)/50%↓ 빨강(.down)). CSS(.sales-table td.up/.down)는 잔존하나 클래스 미부여로 미적용. (로직/집계 무관, 표시만 변경)
 *
 * v3.84 변경
 *  - 총매출 추세 그룹 라벨 변경: 중고등영업팀→중고등, ELT영업팀→ELT(트렌드 그룹 키·범례·buildTrendOverride ov키 전부). ※부서별 보고 팀명은 무관(그대로).
 *  - 총매출 추세 '주니어랩' 그룹 신설(맨 끝, 범례 주석 없음). 손익센터 JL(FC)=주니어랩, '총매출 기준'(일반 규칙: A/R송장 순액+나머지 양수)으로 집계, 영업1파트에서 분리. buildTrendOverride에 (영업마케팅팀)CP(주니어랩) 행 총출고→ov["주니어랩"] 매핑(/주니어랩|CP\(/).
 *  - rawdata 9/9 재업로드분 + 컷 9/9로 총매출·출고수량·브랜드·QTY10 전체 재집계. Code.gs 변경 없음(프론트만 배포).
 *
 * v3.83 변경
 *  - 총매출 추세에 'Times' 그룹 추가(ELT영업팀·저작권 사이). trendCfg groups·범례(Times=NE Times(B2B+B2C), 순매출)·buildTrendOverride((영업마케팅팀) Times 행 총출고→ov["Times"]) 반영. 데이터=trend-data.js(손익센터 NE Times(B2B)+(B2C) 순액 집계, 영업1파트에서 분리). ※ rawdata 9/4 재업로드분으로 총매출·출고수량·브랜드·QTY10 전체 9/4 재집계(1~8월 값 소폭 갱신, 25년 포함). Code.gs 변경 없음(프론트만 배포).
 *
 * v3.82 변경
 *  - 월마감 예상매출 합계 돋보기 팝업: 예상마감 표의 개별 팀/파트 비고를 '[팀/파트명] 비고내용' 형태로 전부 노출(ms.forecastTotal.partRemarks 사용, 없으면 구 지사/총판 폴백). openReasonModal 본문에서 '[팀/파트명]' 접두어 볼드(줄 시작). 합계행 시트명→(공통) 그리드(commonTableHTML)는 그대로 하단 유지. ※ Code.gs v3.22와 함께 배포.
 *
 * v3.81 변경
 *  - 월별 매출현황 '개별 팀/파트' 행 비고 팝업 제목을 '[팀/파트명]'으로(reasonCell에 팀명 전달→data-team, 클릭 시 openReasonModal titleOverride='[팀명]'). 팀명=라벨 선두 괄호 그룹 추출(예 '(중고등영업팀) 참고서…'→중고등영업팀). 합계/월마감 예상매출 합계 행은 기존대로(제목 '(증감)주요내역', 지사/총판/(공통) 유지).
 *  - '(8월) 마감 실적' 팝업은 '(공통)' 라벨 제외: buildCommonContent에 2번째 인자 noLabel 추가(true면 상단 '(공통)' 제목 생략). closingHTML만 true로 호출(합계행 시트10 팝업은 '(공통)' 유지).
 *
 * v3.80 변경
 *  - (공통)/마감실적 팝업 표 다듬기(buildCommonContent): ① 영역 내 '빈(병합 포함) 스페이서 행' 제거 → 위·아래 표가 한 테이블로 이어져 셀 간격 일치(예: 매출 표와 (당월)반품 행이 한 표로, 반품이 일반 데이터행). ② 값 없는 셀은 테두리·배경 투명(css v3.43, td:empty) → 반품 행의 빈 달성율/신장율 등 안 보이게. ③ '합계'류 행(합계/소계/총계) 전부 볼드+배경(.sum-row) — 기존 '마지막 행만' 규칙 폐기 → 주요사업상세 중고등/B&G 합계도 OUP 합계처럼 강조, 합계 아닌 마지막 행(반품 등)은 강조 안 함. (세로병합 커버 행은 스페이서 제거에서 보존)
 *
 * v3.79 변경
 *  - (8월) 마감 실적 버튼 신설: 월별 매출현황 표 라벨 행 비고(K)열에 시트명이 있으면(ms.closingGrid) 표 밖 우측 상단에 '(8월) 마감 실적' 버튼 노출(.sales-toolbar/.closing-btn, css v3.42). 클릭 시 openReasonModal(제목 '(8월) 마감 실적')로 그 시트 내용을 (공통) 팝업과 동일 규칙(buildCommonContent)으로 표시. 시트명 없거나 불일치면 버튼 미노출(closingGrid=null). openReasonModal에 titleOverride 인자 추가. ※ Code.gs v3.21과 함께 배포.
 *
 * v3.78 변경
 *  - (공통) 표 정렬 다듬기: ① 헤더(타이틀) 셀 전부 중앙정렬(css v3.40) ② 제목 문구('* 마감 예상' 등)를 표 <caption>으로 렌더해 표 폭에 맞추고, 제목은 중앙·'(단위:억원)' 등 부가표기는 표 우측 끝 고정(cap-title/cap-unit) ③ 합계 등 마지막 행의 텍스트(라벨) 중앙정렬. buildCommonContent: 표 앞 텍스트 런을 그 표의 캡션으로 연결(renderTable 2번째 인자 capRows).
 *
 * v3.77 변경
 *  - (공통) 팝업 표에 시트의 행/열 병합(rowspan/colspan) 그대로 적용 + 병합 셀 상하좌우 중앙정렬(.mg, css v3.39). buildCommonContent가 셀 객체 그리드({v,rs,cs}|null=병합피복) 소비(구형 문자열 배열도 호환). 병합 피복행은 영역 경계로 오인하지 않음(세로병합 유지). 다단 헤더 자동 감지(선두의 숫자 없는 연속 행=헤더). '마감 예상' 등 '*'로 시작하는 문구 행은 표가 아닌 '텍스트(캡션)'로 렌더(붙어 있는 표의 제목). 영역별 열 정리는 병합 확장 기반(colspan 재계산). ※ Code.gs v3.20(readCommonGrid 병합 반영)과 함께 배포.
 *
 * v3.76 변경
 *  - (공통) 팝업(월마감 예상매출 합계 돋보기 등) 렌더 구조 개선: buildCommonContent를 '빈 행 기준 영역 분할'로 변경. 빈 행(1개 이상)을 완전 별개 영역 경계로 삼아, 서로 구조가 다른 표 2개 이상이 한 화면에 와도 각 영역이 독립 열 구조로 렌더(섞임/깨짐 방지). 영역 내부에서만 텍스트↔표를 세분(표 바로 앞 텍스트=캡션). 영역 간에는 간격+구분선(css v3.38: .reason-common-region). 텍스트와 표가 빈 줄 없이 붙어 있으면 같은 영역. (Code.gs readCommonGrid는 내부 빈 행 보존 — 변경 없음)
 *
 * v3.75 변경
 *  - [버그수정] Y축 세분 구간(2.5억/2.5만)이 화면에 반영되지 않던 문제. Chart.js 기본 ticks.maxTicksLimit(11) 때문에 눈금 22개가 자동 솎아져 ≈5억처럼 보였음 → maxTicksLimit을 구간 수(yMax/yStep+2)로 상향해 지정 구간 그대로 표시.
 *
 * v3.74 변경
 *  - 추세 Y축 눈금 구간 세분화: 총매출=2.5억 / 출고수량=2.5만(=25천). 월별은 이 구간 유지, 눈금 22개 초과 시(연누적)만 배수(×2) 확장(총매출 연누적≈20억·출고 연누적≈10만). 차트 높이 360→420px(css v3.37).
 *
 * v3.73 변경
 *  - 추세 차트 Y축 눈금 구간 지정: 총매출=5억 / 출고수량=5만(=50천). 기본 구간으로 눈금이 15개 초과 시(연누적 등) 그 배수로 자동 확장(총매출 연누적≈20억·출고 연누적≈15만), 최댓값은 구간 배수로 정렬(max·stepSize 명시, 기존 suggestedMax 대체). 구간은 고정축(전체 그룹 최대치) 기준이라 그룹 선택과 무관하게 일정 → 비중 비교 유지. 차트 영역 높이 280→360px(css v3.36)로 볼륨감 강화.
 *
 * v3.72 변경
 *  - KPI 세부보기 '지연 로딩': 메인 응답에 세부표(지사/총판/자사몰 등 수백 행)를 싣지 않고, 돋보기 클릭 시에만 ?action=detail&sheet=<시트명> 으로 해당 세부표 1개를 받아 렌더. → 메인 doGet 응답이 크게 가벼워져 새로고침 속도 개선. 받은 세부표는 세션 캐시(DETAIL_CACHE)+카드 객체에 저장해 재클릭 시 즉시. 로딩 중 표시·3회 재시도·다른 카드 열림 시 이전 응답 폐기 처리. openKpiDetail→async, 표 렌더는 renderKpiDetailBody로 분리. 세부보기 버튼 노출은 detailSheet 유무로 판정(구 응답의 k.detail 배열도 호환). Code.gs v3.19와 함께 배포 필요.
 *
 * v3.71 변경
 *  - 새로고침 체감 속도 개선: loadData를 캐시 우선(stale-while-revalidate) 방식으로 변경. 직전 응답을 localStorage(cmkDash:<week>)에 저장하고, 재접속·새로고침 시 캐시를 '즉시' 렌더한 뒤 백그라운드로 최신본을 받아 내용이 바뀐 경우에만 재렌더. 갱신 중에는 새로고침 버튼이 '갱신 중…'으로 표시(비활성). 서버(Apps Script) 자체 응답시간은 그대로지만, 사용자 체감상 새로고침이 즉시 뜸. fetch 실패 시 캐시가 있으면 에러로 덮지 않고 기존 화면 유지.
 *
 * v3.70 변경
 *  - loadData 자동 재시도(최대 3회, 0.7s·1.4s 점증 지연). Apps Script 엔드포인트의 간헐적 404/5xx/네트워크 오류에 대응(URL 정상인데 대시보드만 404 뜨던 현상 완화). 3회 모두 실패 시에만 에러+새로고침 안내.
 *
 * v3.69 변경
 *  - 연누적(라인) 툴팁 mode 'index'+intersect false → 같은 월의 26·25 누적을 한 툴팁에 함께 표시. 막대(월별)는 nearest 유지(개별).
 *
 * v3.68 변경
 *  - 연누적(라인) 값 라벨 겹침 정리(trendValueLabels): 두 선 라벨을 위 선=위쪽·아래 선=아래쪽으로 분리(인덱스별 y비교), 아래 라벨은 X축과 겹치지 않게 chartArea.bottom-12로 clamp. 막대(월별)는 기존 유지.
 *
 * v3.67 변경
 *  - 추세 차트 Y축 고정: 선택(그룹/채널/브랜드)과 무관하게 동일 축 → 그래프 높이로 비중 비교 가능. '전체' 그룹(전체 채널) 최대치×1.08을 suggestedMax로(월별=월 최대, 연누적=최종 누적 최대). 지표(억/천)·기간(월별/연누적)별 별도 상한. beginAtZero. 소형 그룹(리플릿·OUP·브랜드)은 바닥에 붙어 비중 직관.
 *
 * v3.66 변경
 *  - 부서별 주간 보고 헤더 문구 변경: 지연사유→이슈사항, (차주)예정사항→사유/해결책(DEPT_HEADERS_DEFAULT). 팀 카드 배경색 전 팀 통일(팔레트 순환 폐기 → 전부 t-sales 네이비).
 *
 * v3.65 변경
 *  - 총매출 추세 그룹 명칭 변경(조직개편): 영업1파트→중고등영업팀, 영업2파트→ELT영업팀. 그룹명=데이터 조회 키라 함께 변경: trendCfg groups·범례(app.js) + TREND_DATA.series·progressDaily25 키(trend-data.js) + buildTrendOverride ov 키. (출고수량 탭·부서별 보고는 무관)
 *
 * v3.64 변경
 *  - 8월 롤오버 대응: trend-data.js 8개월(1~7월 만월 + 8월*) 재생성(총매출·출고수량·브랜드·QTY10). buildTrendOverride 매출현황 행 매칭을 조직개편 신 팀명으로 확장(중고등영업팀→영업1파트·ELT영업팀→영업2파트, 저작권/리플릿 유지)해 26년 8월* 총출고 오버라이드 복구. (데이터 파일 변경 위주, 로직은 override 매칭만)
 *
 * v3.63 변경
 *  - 증감 팝업 접두어 라벨 변경: (지사)→(중고등-지사), (총판)→(ELT-총판). 볼드 정규식도 신 라벨로 갱신(공통 유지).
 *
 * v3.62 변경
 *  - KPI 세부보기 지연사유 라벨을 하드코딩('지연사유') 대신 **시트 열 이름 그대로**(head[delayIdx]) 사용 — 시트에서 열명 변경 시 자동 반영(예 '지연사유 및 관리현황'). 감지 정규식 /지연\s*사유/는 그대로(부분 일치).
 *
 * v3.61 변경
 *  - KPI 세부보기(openKpiDetail): '지연사유' 열이 있으면 **열은 숨기고** 값이 있는 행은 '정상화 시기'(없으면 마지막 표시열) 셀에 돋보기(.delay-i) 노출 — 월정보 있으면 '월+아이콘', 없으면 아이콘만, 지연사유 없으면 아이콘 없음. 클릭 시 해당 행 아래 펼침(.delay-row), 아코디언(같은 아이콘 재클릭 닫기·다른 아이콘 클릭 시 이전 닫고 열기, 항상 1개). 지연사유 열 없는 시트(총판·자사몰 등)는 기존 렌더 유지. (readDetailSheet가 빈 열 제거하므로 지연사유 미입력 시엔 열 자체가 없어 아이콘 미노출) style.css v3.35.
 *
 * v3.60 변경
 *  - 초기 로딩 시 불완전한 탭 바(팀 탭 주입 전 개요/CEO/의사결정만) 플래시 제거. `.tabs-row`를 CSS로 기본 숨김(visibility:hidden, 공간 유지) → 렌더/에러 완료 시 `revealTabs()`가 `.ready` 부여해 완성된 탭 바만 노출. (style.css v3.34)
 *
 * v3.59 변경
 *  - 부서별 주간 보고 '동적 팀' 렌더(조직 구조 변경 대응). Code.gs teams 배열(팀명별, '팀명-파트명'→파트)을 팔레트 순환 cls로 카드화(renderTeamsDynamic→renderHardcodedTeam 재사용, 파트 있으면 소제목 구분·없으면 solo). 상단 탭도 팀명 기반 동적 생성(renderTeamTabs: 개요·CEO와 의사결정 사이 삽입). index.html 하드코딩 팀 탭 제거. 구 TEAM_SECTIONS/buildTeamSections/resolveDeptTeam·주차게이팅 경로 미사용(정의는 잔존).
 *
 * v3.58 변경
 *  - (고3영어) 근거 팝업(openGonggyoDetail)에 '[출원사별 점유율]' 버튼(.gg-pub-btn, 산정근거 헤더 우측) 추가 → openGonggyoByPub 레이어. 26학년도 고2 선택과목 × 출원사(NE능률·시사·천재·미래엔·비상·동아) 부수/점유율 매트릭스 표(NE능률 강조, 부수0='-', 합계행). 데이터 gonggyo-data.js GONGGYO_BYPUB(원본 rawdata/(출원사별)점유율.xlsx). style.css v3.33.
 *
 * v3.57 변경
 *  - (데이터) 26년 rawdata 7/29 반영. trend-data.js 출고수량(TREND_QTY·TREND_QTY_BRAND) 7월* 진행월 컷 7/22→7/29 재집계(쿠팡 7/29 트림 병합). 완결월 1~6월·QTY10·총매출 불변. 공급율10 팝업 주석 7/22→7/29. (총매출 25년은 progressDaily25로 자동 추종이라 데이터 변경 없음)
 *
 * v3.56 변경
 *  - (공통) 표 가독성 개선. buildCommonContent를 행 타입(표/텍스트) 런 분할로 변경 → 제목(한 칸 행)과 표(여러 칸 행)가 빈 줄 없이 붙어 있어도 자동 분리(표 앞 텍스트는 캡션 .reason-common-cap로 강조). 표는 .reason-common-scroll로 감싸 가로 스크롤, (공통) 있을 때 모달 폭 확장(.has-common, 880px)으로 잘림 방지. (style.css v3.32)
 *
 * v3.55 변경
 *  - 총매출 추세 25년 진행월(7월*) 동기간 컷 자동화. Code.gs progressCut(누적실적 헤더 일자)로 trendSeries가 TREND_DATA.progressDaily25[그룹][day-1] 인덱싱해 y25 최종월 교체. 시트 날짜 바뀌면 자동 추종. 캡션에 '(N월 1~D일 동기간)' 표기. (기존: 25년 7월이 7/9 컷으로 고정돼 26년 7/22과 기간 불일치 → 수정)
 *
 * v3.54 변경
 *  - (공통) 표/텍스트 혼합 렌더. buildCommonTable → buildCommonContent: 빈 행으로 블록 분리 → 여러 칸 채워진 블록=표, 한 칸=텍스트로 자동 구분(블록별 빈 열 제거, 시트 순서 유지). 표만/텍스트만/혼합/null 모두 대응. (Code.gs v3.14·style.css v3.31 연동)
 *
 * v3.53 변경
 *  - (공통)을 텍스트가 아닌 '표'로 렌더. buildCommonTable(forecastTotal.commonGrid) 신설 → (지사)/(총판) 텍스트 하단에 HTML 표(첫 행=헤더, 열 단위 숫자 판정→숫자/%/원 열 우측정렬, 마지막 행 강조) 부착. openReasonModal(text, extraHTML) 2번째 인자로 표 HTML 전달, 텍스트는 .reason-text로 분리. (Code.gs v3.13·style.css v3.30 연동)
 *  - [핫픽스] buildCommonTable(전역 함수)이 renderMonthlySales 지역 변수 nz를 참조해 'nz is not defined' 발생 → 함수 내부에 자체 nz 정의. (escape는 전역이라 무관)
 *
 * v3.52 변경
 *  - (증감)주요내역 팝업: forecastTotal 합계행 비고에 적힌 시트명의 내용을 (지사)/(총판) 하단에 (공통) 섹션으로 부착. 접두어 볼드 정규식에 공통 추가.
 *
 * v3.51 변경
 *  - 출고수량 만월 기준 폐기 → 진행월(7월*) 포함. trend-data.js 재집계(TREND_QTY·TREND_QTY_BRAND·QTY10, 26 최신일 7/22, 25년 7/1~22 동기간 컷). months 1~7월*로 확장(차트 자동 대응). 공급율10 팝업 주석 26년 범위 7/22로 갱신. (app.js 로직 변경은 팝업 주석뿐; 월 확장은 데이터 주도)
 *
 * v3.50 변경
 *  - 출고수량·영어 드롭다운 라벨 '브랜드' → '주요브랜드'.
 *
 * v3.49 변경
 *  - 출고수량 캡션: 🔍 뒤 두 칸(&nbsp;&nbsp;) 띄우고 '· 영어'만 표기. basis에서 영어=중고등+수험·B&G·OUP 정의 제거(영어 라벨만 유지).
 *
 * v3.48 변경
 *  - 출고수량 캡션 정리: 연도 접두(26·25년) 제거, '출판(중고등) 공급율10 제외'→'유가(공급율10%) 제외'(🔍 replace 타깃도 갱신), 중복 '영어=중고등+수험' 제거.
 *
 * v3.47 변경
 *  - 출고수량 표시 단위 만(÷10000)→천(÷1000): trendCfg div 1000·unit '천'. 차트 축·값라벨·칩·캡션 모두 천 부.
 *
 * v3.46 변경
 *  - 출고수량·영어 전용 '브랜드' 드롭다운(우측, 선택/전체/주력품목 브랜드) 신설 → TREND_QTY_BRAND.series[브랜드][채널] 필터. '선택'=미필터(영어 전체), '전체'=주력품목 전 품목, 개별=브랜드(품목번호+구+파생 통합). 채널·기간 동일 적용. 영어일 때만 노출.
 *  - 출고수량 우측 범례(영어=·오프/온라인 정의)를 하단 캡션으로 이동. style.css v3.29(.trend-brand).
 *
 * v3.45 변경
 *  - 추세 총매출/출고수량(#tsegM)·월별/연누적(#tsegP) 탭에 .tseg-nav 부여 → 활성색 진네이비(#123D69). 중간 구분·채널 토글은 기존 브랜드 블루로 구분(style.css v3.28).
 *
 * v3.44 변경
 *  - 추세 기본 구분을 출고수량일 때 '영어'로(trendDefaultGroup) → 기본 선택 = 출고수량/영어/전체(채널)/월별. 우측 범례에서 'B&G=ELT-A·OUP=ELT-B' 줄 삭제.
 *
 * v3.43 변경
 *  - 출고수량 탭에 채널 축(전체/오프라인/온라인) 추가(구분과 기간 사이 #tsegC). TREND_QTY.series[그룹][채널] 중첩 구조, trendSeries가 채널 선택. 채널 분류=거래처코드×master(출판/ELT), 오프라인=총판·온라인=총판 외. 총매출 탭은 채널 토글 숨김.
 *
 * v3.42 변경
 *  - 공급율10 팝업 타이틀 '유가(공급율-10%) 제외 출고수량 (25 vs 26)'로 변경, 레이어 폭 축소(380px)·표 컴팩트 정렬(월 가운데·숫자 tabular 우측, style.css v3.27).
 *
 * v3.41 변경
 *  - 출고수량 캡션 '공급율10 제외' 뒤 🔍 아이콘 → 클릭 시 팝업(openQty10Modal): 제외 물량(출판중고등·공급율10·납품·수량>0) 월별 25 vs 26 비교표. 데이터 = trend-data.js QTY10_DETAIL. style.css v3.26.
 *
 * v3.40 변경
 *  - 출고수량 범례/캡션 문구 '영어=참고서(중고등)+수험영어' → '영어=중고등+수험'.
 *
 * v3.39 변경
 *  - 추세 기본 지표를 총매출→출고수량으로 변경(TREND_QTY 있으면). 토글(.tseg) 활성 탭 브랜드 블루 채움(style.css v3.25).
 *
 * v3.38 변경
 *  - 추세 패널 상위 탭 신설: '총매출'(기존, TREND_DATA·억) / '출고수량'(신규, TREND_QTY·만 부). trendCfg()로 지표별 데이터·그룹·단위·오버라이드 분기, effY26→trendSeries 일반화(출고수량은 오버라이드 없음). 그룹 버튼·범례·캡션은 renderTrendControls가 지표별 동적 구성. 출고수량 그룹=전체/영어/B&G/OUP(납품·매출수량>0, 1~6월 만월).
 *
 * v3.37 변경
 *  - 본부 핵심 과제: 비고 '보류' KPI 카드에 `.kpi-hold`(회색 음영) + '보류' 배지. 내용·수치는 그대로, 표시만 무채색으로 구분(프로젝트 홀딩). style.css v3.22.
 *
 * v3.36 변경
 *  - 마케팅전략팀·제작팀 구글시트 연동(7/8번 섹션). resolveDeptTeam이 주차별로 렌더 객체 결정: M7-W3(703)~ 시트(d.mktTeam·d.productionTeam), M7-W2(702) 하드코딩(MKT_TEAM·PRODUCTION_TEAM), 그 전 미노출. renderTeams(sections, extraTeams)로 일반화, 탭 노출도 resolve 결과 기반. 표 헤더는 하드코딩 headers 재사용.
 *
 * v3.35 변경
 *  - 매출현황 2단 진척율 헤더 아래에 '(총출고 기준)' 보조 라벨(.prog-basis) 추가 — 진척율 산정 기준 명시. style.css v3.21.
 *
 * v3.34 변경
 *  - 매출현황 표 안 제목(h3, 예 '7월 매출현황 (단위: 억)') 제거 — 섹션 헤더 '월별 매출현황'과 중복. tableTitle 변수 제거.
 *
 * v3.33 변경
 *  - 매출현황 2단 헤더 정돈: 그룹 경계 세로 구분선을 팀|목표·목표|실적·실적|진척율 3곳으로(각 그룹 첫 셀·진척율에 .gsep), 목표 컬럼 옅은 음영(.tgt), 하위헤더 보조 톤(.sub). style.css v3.20.
 *
 * v3.32 변경
 *  - 매출현황 2단 구조 렌더(ms.twoTier): 팀/파트 | 목표(총출고·반품·순매출액) | 실적(총출고·반품·순매출액) | 진척율 | 증감사유. 목표/실적 경계 세로 구분선(.gsep, style.css v3.19). 구 1단 레이아웃은 기존 렌더 유지(자동 분기). forecastTotal도 2단 셀. buildTrendOverride는 shipped=실적총출고로 계속 동작.
 *
 * v3.31 변경
 *  - 저작권·리플릿 최신월(7월*)도 실적 연동: buildTrendOverride가 매출현황 행에서 /저작권/(마케팅전략팀 저작권)·/리플릿/(제작팀 리플릿(제작)) 총출고를 추출해 effY26 오버라이드. 시트 총출고 없으면 폴백 0 유지.
 *
 * v3.30 변경
 *  - 추세 구분 토글에 '저작권'·'리플릿' 추가(전체/영업1파트/영업2파트/저작권/리플릿). trend-data.js에 두 그룹 시계열 신설(v6). 칩·차트·effY26은 series 키 기반이라 버튼만 추가하면 자동 반영. 우측 범례는 미변경(그룹명 직관).
 *
 * v3.29 변경
 *  - 하드코딩 팀(마케팅전략팀·제작팀) 주차 게이팅: 드롭다운 주차가 M7-W2(7월 2주차) 이후일 때만 카드·탭 노출(weekSortKey ≥ HARDCODED_MIN_WEEK 702). 이전 주차엔 숨김.
 *  - 텍스트형 KPI 달성율 미니바를 실적 바로 아래로 올림(여백 축소, style.css v3.18).
 *
 * v3.28 변경
 *  - 텍스트형 KPI에 달성율 컴팩트 인라인 미니바(C형) 추가 — 단위 칸(k.unit) 값을 achieveRate로 파싱(0~1이면 ×100), 목표/실적 아래 '달성율 [미니바] %' 한 줄. 값 없으면 미표기. style.css v3.17(.kpi-trate).
 *
 * v3.27 변경
 *  - 텍스트형 KPI 우선순위 상향: 목표/실적이 텍스트면 레이아웃 X(정적)여도 텍스트형 레이아웃으로 렌더(isTextKpi > static). 예: '제작 & 물류 자동화율'.
 *
 * v3.26 변경
 *  - 제작팀(하드코딩) 추가 — js/production-team-data.js(PRODUCTION_TEAM, 파트 없음). renderHardcodedTeam을 파트有/無 모두 지원하도록 일반화. 상단 탭 '제작팀'(#production) 연결(setupNavScroll·index.html). 원본 form/xlsx.
 *
 * v3.25 변경
 *  - 본부 핵심 과제: 목표/실적이 텍스트(수치 아님)인 KPI는 달성률 막대 대신 깔끔한 라벨-값(목표/실적) 레이아웃으로 렌더(isTextKpi, .kpi-textbox). 원문은 Code.gs v3.8의 targetRaw/currentRaw. style.css v3.15.
 *
 * v3.24 변경
 *  - (고3영어/레이아웃 X) '최종 목표' 값(41.7%) 헤드라인 복원. 단계 스텝은 계속 미표기, 📌 배너·근거·선택교과 영업현황 유지. (.kpi-goalrow CSS는 미사용 상태로 잔존)
 *
 * v3.23 변경
 *  - (고3영어/레이아웃 X) 카드 간소화: '최종 목표' 값 헤드라인(41.7%) 제거 → 📌 확정시점 배너로 대체(동일 폰트), 단계 스텝(전략수립/현장영업/채택확정) 삭제. 근거 버튼은 배너 우측 유지. style.css v3.14(.kpi-goalrow).
 *
 * v3.22 변경
 *  - (고3영어) 카드: '최종 목표' 줄 우측에 '근거' 버튼 신설(기존 세부보기=공교육 근거 팝업 연결). 하단 버튼을 '세부보기'→'🔗 선택교과 영업현황'(https://necrm-2026.vercel.app/ _blank)으로 교체.
 *  - style.css v3.13: .gg-basis-btn 추가.
 *
 * v3.21 변경
 *  - 부서별 주간 보고 '기존 폼으로 다운로드' 버튼 숨김(마크업 제거). downloadWeeklyForm 함수·핸들러 가드는 유지(dlBtn null 안전).
 *
 * v3.20 변경
 *  - 상단 탭 변경: 영업1파트·영업2파트 → 수도권세일즈팀(#sales-part1)·마케팅전략팀(#mktstrategy). setupNavScroll config·index.html 탭 동기화.
 *
 * v3.19 변경
 *  - 부서별 주간 보고에 마케팅전략팀(하드코딩) 추가 — js/mkt-team-data.js(MKT_TEAM)를 맨 아래 카드로 append(DI/온라인유통/물류/CS 파트). 원본 form/xlsx.
 *  - renderDeptTable 열 라벨 파라미터화(headers) — 팀별 상이 지원. 마케팅전략팀은 진도율/이슈 사항/사유,해결책 라벨.
 *  - 수도권세일즈팀 열 라벨 문구 교체: 진행사항→(금주)진행사항, 예정사항→(차주)예정사항(DEPT_HEADERS_DEFAULT).
 *
 * v3.18 변경
 *  - 부서별 주간 보고: 파트별 카드 → 팀별 카드로 재편. 수도권세일즈팀 1개 카드 안에서 영업1파트·영업2파트를 볼드 소제목(.part-label)으로 구분. 팀 요약문구(team-summary) 제거(수도권). 탭 앵커(#sales-part1=카드/#sales-part2=영업2파트 소제목) 유지. 지역세일즈팀은 종전대로.
 *
 * v3.17 변경
 *  - (고3영어) 확정시점 배너 하드코딩 문구에서 '· 27학년도 학교별 교과서 채택 · 확정 전' 삭제 → '2026.11 결과 확정'만 표기.
 *
 * v3.16 변경
 *  - 증감사유 팝업: (지사)/(총판) 접두어 볼드 처리(모달 본문 textContent→innerHTML, escape 후 접두어만 <strong>).
 *  - 영업1·영업2 비고 둘 다 있으면 영업1 내용과 (총판) 사이에 빈 줄 1개 확보(_fLines.join '\n'→'\n\n').
 *
 * v3.15 변경
 *  - 증감사유 팝업(모달) 제목 문구 '증감사유' → '(증감)주요내역'(modal-title·aria-label). 표 컬럼 헤더·아이콘 tooltip은 '증감사유' 유지.
 *
 * v3.14 변경
 *  - 증감사유(월마감 예상매출 합계) 비고에서 (지사)/(총판) 접두어 뒤를 공백→줄바꿈으로 변경. 접두어가 한 줄, 비고 내용은 다음 행부터 표시.
 *
 * v3.13 변경
 *  - 추세 캡션 하드코딩 일자('1~8일') 제거 → cutNote가 기간을 단독 소유(일자 변경 시 trend-data.js만 수정). 25년은 '동기간(같은 일자) 컷'으로 일반화.
 *  - (데이터) trend-data.js 재집계: 26년 rawdata 갱신 반영, 6월 컷 6/8→6/10(25년 1~10일 동기간). 1~5월 값 불변.
 *
 * v3.12 변경
 *  - 추세 26년 최종월(현재 진행월) 값을 rawdata 집계 대신 구글시트 매출현황의 파트별 총출고로 동적 교체
 *    (전체=합계 총출고 / 영업1파트·영업2파트=각 파트 총출고). 25년 및 그 외 월은 trend-data.js 그대로.
 *    renderMonthlySales에서 trendLastOverride 설정 → effY26()가 최종월만 교체. 캡션도 26년 최종월 기준 안내.
 *
 * v3.11 변경
 *  - 공교육 팝업 문구: 흐름 라벨 '그대로 목표로 수립'->'유지 목표', 근거 문장 간결화(동일 선택과목 기반 26 고2 실적->27 고3 목표 수립)
 *
 * v3.10 변경
 *  - 공교육 팝업 '근거형'으로 재구성: 26 고2 실적→27 고3 목표 흐름(동일 41.7%) + 한 줄 근거 문장 + 근거 데이터 표만 유지. 요약카드 3개·과목별 막대차트·출처 문구 제거(gonggyoChart 삭제)
 *
 * v3.9 변경
 *  - 공교육 팝업 재구성: 27학년도 목표 = 26 고2 실적 합계 점유율(41.7%)로 일치 → 요약카드 3번째를 '목표−실적 %p'에서 '목표 달성률 100%'로 교체(목표=실적 명시). gonggyo-data.js target 0.42→0.4173 갱신
 *
 * v3.8 변경
 *  - 추세 차트: 막대/라인 위 실적 수치 라벨(억 1자리) 인라인 플러그인 추가
 *  - 추세 패널: 파트 구성 범례 표기(영업1=참고서(영/수/국)+교과서+AIDT, 영업2=B&G+OUP)
 *
 * v3.7 변경
 *  - (고3 영어) 점유율 카드: 세부보기 버튼을 시트 detailSheet 값과 무관하게 하드코딩 노출(isGonggyoKpi: 카드명 패턴 판정) → 공교육 전용 레이어 연결
 *  - 확정시점 배너 텍스트 2026.12 → 2026.11 결과 확정
 *  - 추세 펼침 패널 명칭 '추세 분석' → '추세'
 *  - 추세 월별 막대 25년 색상 #B9CFE0 → #D9A325 (26년 #1F5E92와 명확히 구분)
 *
 * v3.6 변경
 *  - 월별 매출현황 표 라벨 / 컬럼 헤더를 시트에서 동적으로 가져옴 (5월/6월/컬럼명 변경 자동 반영)
 *
 * v3.5
 *  - 핵심 메시지: "— N가지" 카운트 라벨 제거, 1/2/3개에 따라 가로 폭 자동 분배
 *
 * v3.4
 *  - "본부 핵심 지표" → "본부 핵심 과제", "— N개 지표" 카운트 제거
 *  - 월별 매출현황 표 제목/헤더는 시트의 4번 섹션 헤더에서 동적으로 가져옴 (자동 반영)
 *  - 진척율 셀: 비고가 있으면 ⓘ 아이콘 + 마우스 호버 툴팁
 *  - 월별 마감 예상매출 합계 행 추가 (월별 매출현황 합계 바로 아래, 그린 톤)
 *  - 팀별 주요 실적: 시트의 노출설정=Y 인 항목만 표시 (백엔드가 이미 필터링)
 */

const API_URL = "https://script.google.com/macros/s/AKfycbxtCQ7om4h3OZdHgbo26D6CUzXSOfp96KxA4xSP1AX9O-d8CHSuAB1fNoalFNbKfbZp/exec";

const NAV_OFFSET = 140;
let navClickGuard = 0;
let LAST_DATA = null;

const TEAM_SECTIONS = [
  { key: 'sales-part1', team: 'sales', part: '영업1파트', title: '수도권세일즈팀 · 영업1파트', summary: '지사 채권·채널 영업 및 공교육 영업 실행', cls: 't-sales' },
  { key: 'sales-part2', team: 'sales', part: '영업2파트', title: '수도권세일즈팀 · 영업2파트', summary: '총판 채권·채널 영업 실행', cls: 't-sales' },
  { key: 'regional', team: 'regional', part: '', title: '지역세일즈팀', summary: '지역 영업 + 학원 DB 확보 + 공교육 진입', cls: 't-regional' },
];

document.addEventListener("DOMContentLoaded", () => {
  bindTopBar();
  loadInitial();
});

async function loadInitial() {
  const urlParams = new URLSearchParams(location.search);
  const week = urlParams.get("week") || "";
  await loadData(week);
}

function setRefreshing(on) {
  const b = document.getElementById("refresh-btn");
  if (b) { b.textContent = on ? "갱신 중…" : "새로고침"; b.disabled = on; }
}

async function loadData(weekKey) {
  const root = document.getElementById("app");
  const cacheKey = "cmkDash:" + (weekKey || "latest");
  // 1) 캐시가 있으면 '즉시' 렌더(체감 속도 개선). 이후 백그라운드로 최신 데이터를 받아 변경 시에만 교체(stale-while-revalidate).
  let cachedStr = null, hasCache = false;
  try {
    cachedStr = localStorage.getItem(cacheKey);
    if (cachedStr) { const d = JSON.parse(cachedStr); LAST_DATA = d; render(d); hasCache = true; }
  } catch (e) { cachedStr = null; }
  if (!hasCache) root.innerHTML = '<div class="loading">대시보드 데이터를 불러오는 중입니다…</div>';
  if (!API_URL || API_URL.indexOf("Apps-Script") !== -1) {
    if (!hasCache) { root.innerHTML = '<div class="error">API_URL이 설정되지 않았습니다. app.js 의 API_URL 에 Apps Script 웹앱 URL을 입력하세요.</div>'; revealTabs(); }
    return;
  }
  setRefreshing(true);
  // Apps Script 엔드포인트는 배포 직후/구글 부하 시 간헐적 404·5xx·네트워크 오류가 날 수 있어 자동 재시도(최대 3회, 점증 지연)
  const qs = weekKey ? `?week=${encodeURIComponent(weekKey)}` : "";
  const url = `${API_URL}${qs}`;
  const ATTEMPTS = 3;
  let lastErr;
  for (let i = 0; i < ATTEMPTS; i++) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const fresh = await res.text();
      const data = JSON.parse(fresh);
      if (data.error) throw new Error(data.error);
      LAST_DATA = data;
      try { localStorage.setItem(cacheKey, fresh); } catch (e) {}
      if (!hasCache || fresh !== cachedStr) render(data);   // 변경 시에만 재렌더(불필요한 깜빡임·스크롤/패널 상태 리셋 방지)
      setRefreshing(false);
      return;
    } catch (err) {
      lastErr = err;
      if (i < ATTEMPTS - 1) {
        if (!hasCache) root.innerHTML = `<div class="loading">대시보드 데이터를 불러오는 중입니다… (재시도 ${i + 1})</div>`;
        await new Promise(r => setTimeout(r, 700 * (i + 1)));   // 0.7s, 1.4s 대기 후 재시도
      }
    }
  }
  // 전부 실패: 캐시가 있으면 그대로 유지(에러로 덮지 않음), 없으면 에러 표시
  setRefreshing(false);
  if (!hasCache) {
    root.innerHTML = `<div class="error">데이터를 불러오지 못했습니다: ${lastErr.message}<br><span style="font-size:12px;color:var(--text-soft)">잠시 후 '새로고침'을 눌러 주세요.</span></div>`;
    revealTabs();
  }
  console.error(lastErr);
}

function bindTopBar() {
  const select = document.getElementById("week-select");
  const refresh = document.getElementById("refresh-btn");
  select.addEventListener("change", () => {
    const v = select.value;
    if (v) loadData(v);
  });
  refresh.addEventListener("click", () => loadData(select.value || ""));
}

function fillWeekDropdown(weeks, currentKey) {
  const select = document.getElementById("week-select");
  select.innerHTML = "";
  weeks.forEach((w, i) => {
    const opt = document.createElement("option");
    opt.value = w.key;
    opt.textContent = w.label + (i === 0 ? " (최신)" : "");
    if (w.key === currentKey) opt.selected = true;
    select.appendChild(opt);
  });
}

const TEAM_ORDER = ["sales", "regional"];
const TEAM_DISPLAY = {
  sales:    "수도권세일즈팀",
  regional: "지역세일즈팀",
};
const TEAM_META = {
  sales:    { id: "sales",    cls: "t-sales",    summary: "수도권 직영·지사 영업 핵심 실행" },
  regional: { id: "regional", cls: "t-regional", summary: "지역 영업 + 학원 DB 확보 + 공교육 진입" },
};

// 마케팅전략팀·제작팀 노출 규칙(주차키 = 월*100+주):
//  · M7-W2(702) ~ M7-W2: 하드코딩(js/*-team-data.js)
//  · M7-W3(703)~        : 구글시트 7/8번 섹션 연동(d.mktTeam / d.productionTeam)
const HARDCODED_MIN_WEEK = 702;
const SHEET_TEAM_MIN_WEEK = 703;
function weekSortKey(weekKey){
  const m = String(weekKey || "").match(/^M(\d{1,2})-W(\d{1,2})$/i);
  return m ? (parseInt(m[1], 10) * 100 + parseInt(m[2], 10)) : 0;
}

// 렌더할 마케팅전략팀/제작팀 객체 결정: 연동 주차면 시트 데이터, 이전이면 하드코딩, 그 전이면 null.
function resolveDeptTeam(id, name, sheetParts, hardcoded, wk) {
  const headers = (hardcoded && hardcoded.headers) || DEPT_HEADERS_DEFAULT;
  const cls = (hardcoded && hardcoded.cls) || "t-sales";
  if (wk >= SHEET_TEAM_MIN_WEEK) {
    if (!sheetParts || !sheetParts.length) return null;      // 연동 주차인데 시트 비면 미노출
    if (sheetParts.length === 1) return { id, name, cls, headers, items: sheetParts[0].items };
    return { id, name, cls, headers, parts: sheetParts.map((p, i) => ({ part: p.part, id: id + "-" + i, items: p.items })) };
  }
  if (wk >= HARDCODED_MIN_WEEK) return hardcoded || null;     // 하드코딩 주차(M7-W2)
  return null;                                                // 그 이전: 미노출
}

function render(d) {
  fillWeekDropdown(d.weeks || [], d.week);
  const root = document.getElementById("app");

  const messages    = d.messages || [];
  const kpis        = d.kpis || [];
  const sales       = d.monthlySales || { title:"", rows: [], note: "", forecastTotal: null };
  const ceo         = d.ceo || [];
  const decisions   = d.decisions || [];
  // 부서별 주간 보고 — 팀 열 값 기반 동적 팀(Code.gs parseDeptTeamsDynamic). 팀명별 카드, '팀명-파트명'이면 팀 안에서 파트 구분.
  // 팀 영역 배경색은 전 팀 동일(t-sales 네이비)로 통일.
  const teamCards = (Array.isArray(d.teams) ? d.teams : []).map((t, i) => ({
    id: "team-" + i,
    name: t.name,
    cls: "t-sales",
    parts: t.parts || [],
    items: t.items || [],
  }));

  const hasMessages = messages.length > 0;
  const hasKpis     = kpis.length > 0;
  const hasSales    = (sales.rows || []).length > 0;
  const hasCeo      = ceo.length > 0;
  const hasTeams = teamCards.length > 0;
  const hasDecisions = decisions.length > 0;

  const parts = [];
  parts.push(`
    <section class="cover-card">
      <div class="cover-title">${escape(d.cover["보고서 제목"] || "채널마케팅본부 주간 보고")}</div>
      <div class="cover-meta">
        <span><b>보고 기간</b> ${escape(d.cover["보고 기간"] || "")}</span>
        <span><b>보고일</b> ${escape(d.cover["보고일"] || "")}</span>
        <span><b>작성 본부</b> ${escape(d.cover["작성 본부"] || "")}</span>
        <span><b>본부장</b> ${escape(d.cover["본부장"] || "")}</span>
        <span><b>주차</b> ${escape(d.weekLabel || d.week)}</span>
      </div>
    </section>
  `);

  if (hasMessages) {
    parts.push(`<h2 class="section-title" id="overview">핵심 메시지</h2>`);
    parts.push(`<div id="signals" class="signals"></div>`);
  }
  if (hasKpis) {
    // 본부 핵심 지표 → 본부 핵심 과제, 카운트 제거
    parts.push(`<h2 class="section-title" id="kpis-anchor">본부 핵심 과제</h2>`);
    parts.push(`<div id="kpis" class="kpi-grid"></div>`);
  }
  if (hasSales) {
    // 섹션 제목도 시트의 4번 섹션 헤더로
    const salesSectionLabel = escape(sales.title || "월별 매출현황");
    parts.push(`<h2 class="section-title" id="sales-anchor">${salesSectionLabel}</h2>`);
    parts.push(`<div id="monthly-sales"></div>`);
  }
  if (hasCeo) {
    parts.push(`<h2 class="section-title" id="ceo">CEO 지침 응답</h2>`);
    parts.push(`<div id="ceo-block" class="ceo-block"></div>`);
  }
  if (hasTeams) {
    parts.push(`
      <div class="section-head-row" id="teams-head">
        <h2 class="section-title" id="teams-anchor">부서별 주간 보고</h2>
      </div>
    `);
    parts.push(`<div id="teams"></div>`);
  }
  if (hasDecisions) {
    parts.push(`<h2 class="section-title" id="decisions-anchor">의사결정 요청</h2>`);
    parts.push(`<div id="decisions-block" class="decisions-block"></div>`);
  }
  if (parts.length === 1) parts.push('<div class="loading">이번 주차에 등록된 내용이 없습니다.</div>');

  root.innerHTML = parts.join("");

  if (hasMessages)  renderMessages(messages);
  if (hasKpis)      renderKpis(kpis);
  if (hasSales)     renderMonthlySales(sales);
  if (hasCeo)       renderCeo(ceo);
  if (hasTeams)     renderTeamsDynamic(teamCards);
  if (hasDecisions) renderDecisions(decisions);

  const dlBtn = document.getElementById("download-form-btn");
  if (dlBtn) {
    dlBtn.addEventListener("click", () => {
      downloadWeeklyForm(LAST_DATA).catch(err => {
        console.error(err);
        alert("엑셀 변환 중 오류가 발생했습니다: " + err.message);
      });
    });
  }

  renderTeamTabs(teamCards);   // 팀 탭 동적 생성(개요·CEO와 의사결정 사이)
  const navVis = { overview: hasMessages, ceo: hasCeo, "decisions-anchor": hasDecisions };
  teamCards.forEach(tc => { navVis[tc.id] = true; });
  setupNavScroll(navVis);
  revealTabs();   // 렌더 완료 → 완성된 탭 바 노출(플래시 방지)
}

// 탭 바 노출(데이터 로드/렌더 완료 후). 로딩 중에는 CSS(.tabs-row visibility:hidden)로 감춤.
function revealTabs() {
  const tr = document.querySelector(".tabs-row");
  if (tr) tr.classList.add("ready");
}

function renderMessages(messages) {
  const el = document.getElementById("signals");
  if (!el) return;
  // 1/2/3개에 따라 그리드 컬럼 폭 자동 조정
  el.className = "signals count-" + Math.min(messages.length, 3);
  el.innerHTML = messages.map(m => `
    <div class="signal">
      <span class="num">${escape(m.idx)}</span>
      <div class="stitle">${escape(m.title)}</div>
      <p class="sbody">${escape(m.body)}</p>
    </div>
  `).join("");
}

const STATUS_MAP = {
  "정상 진척":         { card: "k-good", badge: "b-good" },
  "전환 가속":         { card: "k-good", badge: "b-good" },
  "페이스 부족":       { card: "k-bad",  badge: "b-bad"  },
  "목표 하향 조정":    { card: "k-warn", badge: "b-warn" },
  "컨설팅 영업 지속":  { card: "k-info", badge: "b-info" },
  "신규 진행":         { card: "k-new",  badge: "b-new"  },
};

function fmtNum(n){ return (n==null) ? "-" : Number(n).toLocaleString("ko-KR"); }

// 목표/실적이 수치가 아니라 텍스트로 들어온 KPI 판정 (숫자 파싱 실패 + 원문 텍스트 존재)
function isTextKpi(k){
  const tText = (k.target == null)  && !!(k.targetRaw  && String(k.targetRaw).trim());
  const cText = (k.current == null) && !!(k.currentRaw && String(k.currentRaw).trim());
  return tText || cText;
}

// 텍스트형 KPI의 달성율(%) — 단위 칸(k.unit) 값 파싱. 0~1이면 ×100(비율), 그 외 그대로(%). 비수치면 null.
function achieveRate(k){
  const raw = (k.unit == null) ? "" : String(k.unit).trim();
  if(!raw) return null;
  let n = parseFloat(raw.replace(/[,%\s]/g, ""));
  if(isNaN(n)) return null;
  if(n <= 1) n = n * 100;
  return Math.round(n);
}

// (고3 영어) 점유율 카드 판정 — 구글시트 detailSheet 값과 무관하게 공교육 레이어를 띄운다.
// 시트 H열(detailSheet)이 '공교육'이거나, 카드명이 고3영어 패턴이면 GONGGYO 전용 레이어로 연결(하드코딩 노출).
function isGonggyoKpi(k){
  if (typeof GONGGYO === "undefined") return false;
  return k.detailSheet === "공교육" || /고\s*3[\s\S]*영어/.test(k.name || "");
}

function stepperHtml(stages, cur) {
  return `<div class="stepper">` + stages.map((s, idx) => {
    const cls = idx < cur ? "done" : (idx === cur ? "cur" : "todo");
    const seg = idx < stages.length - 1 ? `<span class="seg ${idx < cur ? "done" : ""}"></span>` : "";
    return `<span class="step ${cls}"><i></i>${escape(s)}</span>${seg}`;
  }).join("") + `</div>`;
}

function renderKpis(kpis) {
  const el = document.getElementById("kpis");
  if (!el) return;
  el.innerHTML = kpis.map((k, i) => {
    const stageChip = k.stage ? `<span class="kpi-stage">${escape(k.stage)}</span>` : "";
    const isGonggyo = isGonggyoKpi(k);
    // 세부보기 버튼: detail 본문은 지연 로딩되므로 detailSheet(시트명) 유무로 판정. (구 응답 호환: k.detail 배열도 인정)
    const hasDetail = isGonggyo || !!k.detailSheet || !!(k.detail && k.detail.length);
    // 고3영어 카드: 하단 버튼 = '선택교과 영업현황'(외부 링크 _blank). 그 외: 기존 '세부보기'.
    const footBtn = isGonggyo
      ? `<a class="detail-btn" href="https://necrm-2026.vercel.app/" target="_blank" rel="noopener">🔗 선택교과 영업현황</a>`
      : (hasDetail ? `<button class="detail-btn" type="button" data-i="${i}">🔍 세부보기</button>` : "");
    // 고3영어 카드: '최종 목표' 줄 우측 끝 '근거' 버튼 → 기존 세부보기(공교육 근거 팝업) 호출.
    const basisBtn = isGonggyo ? `<button class="gg-basis-btn" type="button" data-detail="${i}">근거</button>` : "";
    let body;
    if (!isTextKpi(k) && k.layout === "static") {
      // 레이아웃 X — 최종목표 값(41.7% 등) + 📌 확정시점 배너. 단계 스텝은 미표기(v3.23~). 근거 버튼은 최종목표 줄 우측.
      // ※ 목표/실적이 텍스트면(isTextKpi) 레이아웃 X여도 정적이 아닌 텍스트형으로 렌더(아래 분기).
      const dueLabel = k.dueLabel || "2026.11 결과 확정";
      body = `
        <div class="kpi-value">
          <span class="now">${fmtNum(k.target)}<span class="unit">${escape(k.unit || "")}</span></span>
          <span class="goal-tag">최종 목표</span>
          ${basisBtn}
        </div>
        <div class="kpi-due">📌 ${escape(dueLabel)}</div>`;
    } else if (isTextKpi(k)) {
      // 목표/실적이 텍스트 → 라벨-값(목표/실적) + (단위칸의 달성율 있으면) 컴팩트 인라인 미니바
      const tv = nlbr(k.targetRaw) || "-";
      const cv = nlbr(k.currentRaw) || "-";
      const ar = achieveRate(k);   // 단위 칸의 달성율(0~1이면 ×100), 없으면 null
      const rateRow = (ar == null) ? "" : `
        <div class="kpi-trate"><span class="kpi-tlab-r">달성율</span><span class="kpi-trate-bar ${ar>=100?"full":""}"><i style="width:${Math.max(0,Math.min(100,ar))}%"></i></span><span class="kpi-trate-pct">${ar}%</span></div>`;
      body = `
        <div class="kpi-textbox">
          <div class="kpi-trow"><span class="kpi-tlab">목표</span><span class="kpi-tval">${tv}</span></div>
          <div class="kpi-trow"><span class="kpi-tlab kpi-tlab-cur">실적</span><span class="kpi-tval">${cv}</span></div>
        </div>${rateRow}`;
    } else {
      const rate = (k.rate == null) ? 0 : k.rate;
      const barW = Math.max(0, Math.min(100, rate));
      body = `
        <div class="kpi-value">
          <span class="now">${fmtNum(k.current)}<span class="unit">${escape(k.unit || "")}</span></span>
          <span class="rate">달성률 ${rate}%</span>
        </div>
        <div class="kpi-bar ${barW>=100?"full":""}"><i style="width:${barW}%"></i></div>
        <div class="kpi-bar-meta"><span>현재 <b>${fmtNum(k.current)}${escape(k.unit||"")}</b></span><span>목표 <b>${fmtNum(k.target)}${escape(k.unit||"")}</b></span></div>`;
    }
    // 비고 '보류' → 회색 음영(현상태 유지, 프로젝트 홀딩 구분). 배지 표기.
    const onHold = k.onHold === true || /보류/.test(String(k.note || ""));
    const holdBadge = onHold ? ` <span class="kpi-hold-badge">보류</span>` : "";
    return `
      <div class="kpi-card${onHold ? " kpi-hold" : ""}">
        <p class="kpi-name">${escape(k.name)}${holdBadge}</p>
        ${body}
        <div class="kpi-foot">${stageChip}${footBtn}</div>
      </div>`;
  }).join("");
  el.querySelectorAll("button.detail-btn").forEach(b => {
    b.addEventListener("click", () => openKpiDetail(kpis[+b.dataset.i]));
  });
  el.querySelectorAll(".gg-basis-btn").forEach(b => {
    b.addEventListener("click", () => openKpiDetail(kpis[+b.dataset.detail]));
  });
}

// 세부 시트 지연 로딩 캐시(시트명 → 2차원 배열). 세션 내 재클릭 시 재요청 방지.
const DETAIL_CACHE = {};
async function fetchDetailSheet(sheetName) {
  if (DETAIL_CACHE[sheetName]) return DETAIL_CACHE[sheetName];
  const url = `${API_URL}?action=detail&sheet=${encodeURIComponent(sheetName)}`;
  const ATTEMPTS = 3;
  let lastErr;
  for (let i = 0; i < ATTEMPTS; i++) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const rows = data.detail || [];
      DETAIL_CACHE[sheetName] = rows;
      return rows;
    } catch (err) {
      lastErr = err;
      if (i < ATTEMPTS - 1) await new Promise(r => setTimeout(r, 500 * (i + 1)));
    }
  }
  throw lastErr;
}

// KPI 세부보기 — 세부 시트 내용을 표로 레이어창에 표시(타이틀 고정 + 본문 세로 스크롤). 세부 본문은 클릭 시 지연 로딩.
async function openKpiDetail(k) {
  if (isGonggyoKpi(k) && typeof Chart !== "undefined") { openGonggyoDetail(); return; }
  let m = document.getElementById("kpi-detail-modal");
  if (!m) {
    m = document.createElement("div");
    m.id = "kpi-detail-modal";
    m.className = "reason-modal";
    m.innerHTML = `
      <div class="reason-modal-backdrop"></div>
      <div class="reason-modal-box" role="dialog" aria-modal="true" aria-label="세부보기">
        <div class="reason-modal-head">
          <span class="reason-modal-title">세부보기</span>
          <button class="reason-modal-close" type="button" aria-label="닫기">&times;</button>
        </div>
        <div class="reason-modal-body"></div>
      </div>`;
    document.body.appendChild(m);
    const close = () => m.classList.remove("open");
    m.querySelector(".reason-modal-backdrop").addEventListener("click", close);
    m.querySelector(".reason-modal-close").addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }
  m.querySelector(".reason-modal-title").textContent = k.name || "세부보기";
  const bodyEl = m.querySelector(".reason-modal-body");
  // 세부 본문 확보: 이미 로딩됐으면 재사용, 아니면 시트명으로 지연 로딩(로딩 표시).
  let rows = k.detail || [];
  const reqToken = (openKpiDetail._token = (openKpiDetail._token || 0) + 1);
  if (!rows.length && k.detailSheet) {
    bodyEl.innerHTML = `<p style="color:var(--text-soft);">세부 내용을 불러오는 중입니다…</p>`;
    m.classList.add("open");
    try {
      rows = await fetchDetailSheet(k.detailSheet);
      k.detail = rows;   // 객체에도 캐시(같은 카드 재클릭 시 즉시)
    } catch (err) {
      if (openKpiDetail._token === reqToken)
        bodyEl.innerHTML = `<p style="color:var(--danger,#c0392b);">세부 내용을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>`;
      return;
    }
    if (openKpiDetail._token !== reqToken) return;  // 로딩 중 다른 카드 열림 → 이 응답 폐기
  }
  renderKpiDetailBody(bodyEl, rows);
  m.classList.add("open");
}

// 세부 표 렌더 + 지연사유 아코디언 배선 (openKpiDetail에서 분리)
function renderKpiDetailBody(bodyEl, rows) {
  rows = rows || [];
  let html;
  if (rows.length) {
    const head = rows[0], rest = rows.slice(1);
    // '지연사유' 열이 있으면: 열은 숨기고, 값이 있는 행은 '정상화 시기' 열에 돋보기 아이콘 → 클릭 시 행 아래 펼침(아코디언)
    const delayIdx = head.findIndex(h => /지연\s*사유/.test(String(h == null ? "" : h)));
    if (delayIdx >= 0) {
      const delayLabel = String(head[delayIdx] == null ? "지연사유" : head[delayIdx]).trim() || "지연사유";  // 시트 열 이름 그대로(예: '지연사유 및 관리현황')
      const keep = head.map((_, i) => i).filter(i => i !== delayIdx);   // 표시 열(지연사유 열 제외)
      let iconCol = head.findIndex(h => /정상화/.test(String(h == null ? "" : h)));
      if (iconCol < 0 || iconCol === delayIdx) iconCol = keep[keep.length - 1];  // 없으면 마지막 표시 열
      const MAG = `<svg class="delay-mag" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.65" y2="16.65"/></svg>`;
      const thead = `<thead><tr>${keep.map(i => `<th>${escape(head[i])}</th>`).join("")}</tr></thead>`;
      const body = rest.map((r, ri) => {
        const delayVal = String(r[delayIdx] == null ? "" : r[delayIdx]).trim();
        const tds = keep.map(i => {
          let cell = escape(String(r[i] == null ? "" : r[i]));
          if (i === iconCol && delayVal) {
            cell = (cell ? cell + " " : "") + `<button class="delay-i" type="button" data-idx="${ri}" aria-label="${escape(delayLabel)} 보기" title="${escape(delayLabel)}">${MAG}</button>`;
          }
          return `<td>${cell}</td>`;
        }).join("");
        const expand = delayVal
          ? `<tr class="delay-row" data-idx="${ri}" hidden><td colspan="${keep.length}"><div class="delay-box"><b>${escape(delayLabel)}</b><br>${escape(delayVal)}</div></td></tr>`
          : "";
        return `<tr>${tds}</tr>${expand}`;
      }).join("");
      html = `<table class="detail-table detail-delay">${thead}<tbody>${body}</tbody></table>`;
    } else {
      html = `<table class="detail-table"><thead><tr>${head.map(h=>`<th>${escape(h)}</th>`).join("")}</tr></thead>`
           + `<tbody>${rest.map(r=>`<tr>${r.map(c=>`<td>${escape(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    }
  } else {
    html = `<p style="color:var(--text-soft);">세부 내용이 없습니다.</p>`;
  }
  bodyEl.innerHTML = html;
  // 돋보기 아코디언: 같은 아이콘 재클릭=닫기, 다른 아이콘 클릭=이전 닫고 새로 열기(항상 1개만)
  bodyEl.querySelectorAll(".delay-i").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = btn.getAttribute("data-idx");
      const row = bodyEl.querySelector(`.delay-row[data-idx="${idx}"]`);
      const wasOpen = row && !row.hidden;
      bodyEl.querySelectorAll(".delay-row").forEach(r => { r.hidden = true; });
      bodyEl.querySelectorAll(".delay-i.on").forEach(b => b.classList.remove("on"));
      if (row && !wasOpen) { row.hidden = false; btn.classList.add("on"); }
    });
  });
}

/* ============================================================
 * 월별 매출현황 — v3.4
 *   - 표 제목/헤더 동적
 *   - 비고 있으면 진척율 셀에 ⓘ 아이콘 + 툴팁
 *   - 월별 마감 예상매출 합계 행 (있으면) 합계 바로 아래에 추가
 * ============================================================ */
/* ============================================================
 * 월별 매출현황 '수량' 탭 — QTY_SALES(루트 qty-sales-data.js) 렌더
 *  구글시트 미연동. 목표=form, 실적=판매로우데이터 수량 집계(추세 방식). 매출 탭과 톤&매너 동일.
 *  계층: 사업(영어/B&G/OUP) × 채널[지사·총판/온라인/기타] × 분류. 소계·합계는 리프 합으로 계산.
 * ============================================================ */
function qtyAvailable() { return typeof QTY_SALES !== "undefined" && QTY_SALES && Array.isArray(QTY_SALES.businesses) && QTY_SALES.businesses.length > 0; }

function buildQtyTable(headers) {
  if (!qtyAvailable()) return "";
  const Q = QTY_SALES;
  const nf = v => (v === null || v === undefined || Number(v) === 0) ? "-" : Number(v).toLocaleString("en-US");
  const pf = (a, t) => { if (!t || Number(t) === 0) return "-"; const p = (Number(a) / Number(t)) * 100; return Math.abs(p) < 0.05 ? "-" : p.toFixed(1) + "%"; };
  const vcells = (t, a) => `<td class="num gsep">${nf(t)}</td><td class="num gsep">${nf(a)}</td><td class="num gsep">${pf(a, t)}</td>`;
  let body = "";
  Q.businesses.forEach(b => {
    const offRows = b.offline || [];
    const hasOffSub = offRows.length >= 2;
    const offSpan = offRows.length + (hasOffSub ? 1 : 0);
    const onSpan = (b.online || []).length + 1;
    const bizSpan = offSpan + onSpan + (b.etc ? 1 : 0) /*기타(form에 있을 때만)*/ + 1 /*합계*/;
    const offT = offRows.reduce((s, x) => s + x.t, 0), offA = offRows.reduce((s, x) => s + x.a, 0);
    const onT = (b.online || []).reduce((s, x) => s + x.t, 0), onA = (b.online || []).reduce((s, x) => s + x.a, 0);
    const totT = offT + onT + (b.etc ? b.etc.t : 0), totA = offA + onA + (b.etc ? b.etc.a : 0);
    let bizDone = false;
    const bizCell = () => { if (bizDone) return ""; bizDone = true; return `<td class="qt-biz tm" rowspan="${bizSpan}">${escape(b.name)}</td>`; };
    // 오프라인(지사/총판)
    offRows.forEach((r, i) => {
      const ch = i === 0 ? `<td class="qt-ch" rowspan="${offSpan}">${escape(b.offLabel)}</td>` : "";
      body += `<tr class="normal">${bizCell()}${ch}<td class="c-ms-biz">${escape(r.분류)}</td>${vcells(r.t, r.a)}</tr>`;
    });
    if (hasOffSub) body += `<tr class="subtotal"><td class="c-ms-biz">소계</td>${vcells(offT, offA)}</tr>`;
    // 온라인
    (b.online || []).forEach((r, i) => {
      const ch = i === 0 ? `<td class="qt-ch" rowspan="${onSpan}">온라인</td>` : "";
      body += `<tr class="normal">${bizCell()}${ch}<td class="c-ms-biz">${escape(r.분류)}</td>${vcells(r.t, r.a)}</tr>`;
    });
    body += `<tr class="subtotal"><td class="c-ms-biz">소계</td>${vcells(onT, onA)}</tr>`;
    // 기타(채널=기타) — form에 '기타' 채널 행이 있을 때만 렌더(없으면 생략, 예 OUP). 분류 라벨 있으면 채널+분류 분리, 없으면 병합
    if (b.etc) {
      const etcLbl = b.etc.분류 ? String(b.etc.분류) : "";
      body += etcLbl
        ? `<tr class="normal">${bizCell()}<td class="qt-ch">기타</td><td class="c-ms-biz">${escape(etcLbl)}</td>${vcells(b.etc.t, b.etc.a)}</tr>`
        : `<tr class="normal">${bizCell()}<td class="qt-ch" colspan="2">기타</td>${vcells(b.etc.t, b.etc.a)}</tr>`;
    }
    // 합계(사업별)
    body += `<tr class="total">${bizCell()}<td class="qt-ch" colspan="2">합계</td>${vcells(totT, totA)}</tr>`;
  });
  // 헤더 날짜는 매출 탭과 동일하게 구글시트 헤더(progressCut 반영, ms.headers)를 따라감(2026-12-16) — 시트 헤더 없으면 form/QTY_SALES 폴백.
  // ⚠️ 라벨 날짜는 시트 기준, 수치는 판매데이터 집계 시점(cut)까지라, 판매데이터가 시트보다 뒤처지면 헤더가 앞설 수 있음(진척율 과소 주의 — 판매데이터 갱신 시 재집계로 해소).
  const H = headers || {};
  const tg = H.targetGroup ? String(H.targetGroup) : "";
  const tgtG = escape(tg ? (/수량/.test(tg) ? tg : tg + " 수량") : (Q.targetLabel || "(12월) 목표 수량"));
  const actG = escape(H.actualGroup ? String(H.actualGroup) : (Q.actualLabel || "누적 실적"));
  const progL = escape(Q.progressLabel || "진척율");
  const progB = escape(Q.progressBasis || "(총출고기준)");
  return `
    <table class="sales-table sales-2tier qty-table">
      <colgroup><col style="width:10%"/><col style="width:10%"/><col style="width:22%"/><col style="width:19%"/><col style="width:19%"/><col style="width:20%"/></colgroup>
      <thead>
        <tr>
          <th class="tm">사업</th>
          <th class="tm">채널</th>
          <th class="tm">분류</th>
          <th class="grp gsep">${tgtG}</th>
          <th class="grp gsep">${actG}</th>
          <th class="num gsep prog-th">${progL}${progB ? `<span class="prog-basis">${progB}</span>` : ""}</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>`;
}

function renderMonthlySales(ms) {
  const el = document.getElementById("monthly-sales");
  if (!el) return;
  const rows = ms.rows || [];
  // 추세 26년 최종월 = 시트 파트별 총출고로 동적 교체 (effY26에서 사용)
  trendLastOverride = buildTrendOverride(rows);
  // 추세 25년 진행월 = 시트 누적실적 헤더 일자까지 동기간 컷(trendSeries에서 progressDaily25 인덱싱)
  trendProgressCut = ms.progressCut || null;
  if (!rows.length) { el.innerHTML = ""; return; }
  const fmt2 = v => (v === null || v === undefined) ? "-" : Number(v).toFixed(2);
  const fmtPct = v => (v === null || v === undefined) ? "-" : `${(Number(v) * 100).toFixed(1)}%`;
  // 진척율 색상 없음(검정 고정) — 과거 100%↑ 초록/50%↓ 빨강 규칙 폐기
  const pctCls = v => "";

  const nz = s => String(s == null ? "" : s).trim();
  function pctCell(v, cls) {
    return `<td class="num ${cls}">${fmtPct(v)}</td>`;
  }

  // ── 증감사유(비고) ──
  // 일반/합계 행: 자기 비고. 월마감 예상매출 합계 행: 마감 예상매출 표의 영업1(지사)·영업2(총판) 비고 합산.
  const _ft0 = ms.forecastTotal || {};
  // 월마감 예상매출 합계 돋보기 팝업 본문 — 예상마감 표의 개별 팀/파트 비고를 '[팀/파트명] 비고내용' 형태로. (구 응답 호환: partRemarks 없으면 지사/총판)
  let forecastReason;
  const _parts = Array.isArray(_ft0.partRemarks) ? _ft0.partRemarks.filter(p => nz(p && p.remark)) : [];
  if (_parts.length) {
    forecastReason = _parts.map(p => `[${nz(p.team)}]\n${nz(p.remark)}`).join('\n\n');
  } else {
    const _fLines = [];
    if (nz(_ft0.part1Remark)) _fLines.push('(중고등-지사)\n' + nz(_ft0.part1Remark));
    if (nz(_ft0.part2Remark)) _fLines.push('(ELT-총판)\n' + nz(_ft0.part2Remark));
    forecastReason = _fLines.join('\n\n');
  }
  const commonTableHTML = buildCommonContent(_ft0.commonGrid, true); // 월마감 예상매출 합계 돋보기 — 시트명 내용 렌더. '(공통)' 라벨 제외(2026-12-01)
  const closingHTML = buildCommonContent(ms.closingGrid, true);  // (8월) 마감 실적 — 표 라벨 행 비고(K)열 시트명 내용. 표 밖 버튼으로 노출. 2번째 인자 true=‘(공통)’ 라벨 제외
  const showReason = rows.some(r => nz(r.remark)) || !!forecastReason || !!commonTableHTML;
  const REASON_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.65" y2="16.65"/></svg>`;
  // 팀/파트명 추출: 라벨 '(중고등영업팀) 참고서…' → '중고등영업팀'(선두 괄호), 없으면 라벨 전체.
  const teamName = label => { const m = String(label || "").match(/^\s*\(([^)]+)\)/); return m ? m[1].trim() : nz(label); };
  function reasonCell(text, withCommon, teamLabel) {
    if (!showReason) return "";
    const t = nz(text);
    const common = withCommon && commonTableHTML;
    if (!t && !common) return `<td class="reason-cell"></td>`;
    const teamAttr = teamLabel ? ` data-team="${escape(teamLabel)}"` : "";  // 개별 팀/파트 행: 팝업 제목을 '[팀/파트명]'으로
    return `<td class="reason-cell"><button class="reason-btn" type="button" data-reason="${escape(t)}"${common ? ' data-common="1"' : ''}${teamAttr} aria-label="비고 보기" title="비고">${REASON_ICON}</button></td>`;
  }

  const h = ms.headers || {};
  const twoTier = !!ms.twoTier;

  let tableHtml;
  if (twoTier) {
    // 신 2단: 팀/파트 | 목표(총출고·반품·순매출액) | 실적(총출고·반품·순매출액) | 진척율 | 증감사유
    // 표기 규칙(2026-11-12): ① 총출고·반품 모두 '-'면 순매출도 '-' ② 목표·실적(총출고·반품) 모두 '-'면 진척율도 '-' ③ 값 0.00·진척율 0.0%는 '-'
    const dz = v => (v == null || Math.abs(Number(v)) < 0.005) ? "-" : Number(v).toFixed(2);           // 0.00/빈값 → '-'
    const netC = (sh, rt, nv) => (sh == null && rt == null) ? "-" : dz(nv);                            // 총출고·반품 모두 빈값 → 순매출 '-'
    const sideEmpty = (sh, rt) => (sh == null && rt == null);
    const pctZ = o => (sideEmpty(o.targetShipped, o.targetReturns) && sideEmpty(o.shipped, o.returns)) ? "-"   // 목표·실적 모두 빈값 → '-'
      : (o.progress == null || Math.abs(Number(o.progress) * 100) < 0.05) ? "-"                        // 0.0% → '-'
      : `${(Number(o.progress) * 100).toFixed(1)}%`;
    const measCells = (o, pcls) =>
      `<td class="num tgt gsep">${dz(o.targetShipped)}</td><td class="num tgt">${dz(o.targetReturns)}</td><td class="num tgt">${netC(o.targetShipped, o.targetReturns, o.targetNet)}</td>`
      + `<td class="num gsep">${dz(o.shipped)}</td><td class="num">${dz(o.returns)}</td><td class="num">${netC(o.shipped, o.returns, o.net)}</td>`
      + `<td class="num gsep ${pcls}">${pctZ(o)}</td>`;
    const rowCells = (o, pcls) => `<td>${escape(o.label)}</td>` + measCells(o, pcls);
    let body;
    if (ms.hier) {
      // 계층형(C안): 팀·사업 2열. 기본=팀/소계(멀티 사업 팀은 소계=토글 부모, 클릭 시 사업 품목 펼침). 단일 사업 팀=팀/사업 그대로. 합계=하단.
      const order = [], byTeam = {};
      rows.forEach(r => { if (r.type === 'total') return; const g = r.group || r.label; if (!byTeam[g]) { byTeam[g] = []; order.push(g); } byTeam[g].push(r); });
      body = "";
      order.forEach(g => {
        const grp = byTeam[g], sub = grp.find(r => r.type === 'subtotal'), items = grp.filter(r => r.type === 'item');
        if (sub) {
          // 멀티 사업 팀: 소계(토글 부모)를 위에 고정 → 사업(품목) 자식 행(기본 숨김)을 그 '아래'에 배치. 소계 클릭 시 아래로 품목 펼침/접힘.
          body += `<tr class="subtotal ms-parent" data-grp="${escape(g)}"><td class="c-ms-tgl"><span class="ms-caret" aria-hidden="true">▶</span>${escape(g)}</td><td class="c-ms-biz">소계</td>${measCells(sub, '')}${reasonCell(sub.remark, false, g)}</tr>`;
          items.forEach(it => { body += `<tr class="ms-child" data-grp="${escape(g)}" hidden><td class="c-ms-team2"></td><td class="c-ms-item">${escape(it.label)}</td>${measCells(it, '')}${reasonCell(it.remark, false, it.label)}</tr>`; });
        } else {
          // 단일 사업 팀: [팀] [사업] 그대로
          items.forEach(it => { body += `<tr class="normal"><td>${escape(g)}</td><td class="c-ms-biz">${escape(it.label)}</td>${measCells(it, '')}${reasonCell(it.remark, false, it.label)}</tr>`; });
        }
      });
      const tot = rows.find(r => r.type === 'total');
      if (tot) body += `<tr class="total"><td colspan="2">${escape(tot.label)}</td>${measCells(tot, '')}${reasonCell(tot.remark, false, '')}</tr>`;
    } else {
      body = rows.map(r => `<tr class="${r.type}">${rowCells(r, r.type === 'normal' ? pctCls(r.progress) : '')}${reasonCell(r.remark, false, r.type === 'total' ? '' : teamName(r.label))}</tr>`).join("");
    }
    if (ms.forecastTotal) {
      const ft = ms.forecastTotal;
      const ftLabelCell = ms.hier ? `<td colspan="2">${escape(ft.label || "월마감 예상매출 합계")}</td>` : `<td>${escape(ft.label || "월마감 예상매출 합계")}</td>`;
      body += `<tr class="forecast-total">${ftLabelCell}${measCells({ targetShipped: ft.targetShipped, targetReturns: ft.targetReturns, targetNet: ft.targetNet, shipped: ft.shipped, returns: ft.returns, net: ft.net, progress: ft.progress }, '')}${reasonCell(forecastReason, true)}</tr>`;
    }
    // colgroup/헤더 — 계층형은 팀+사업 2열, 평면형은 팀/파트 1열
    const cg = ms.hier
      ? (showReason
          ? `<col style="width:12%"/><col style="width:11%"/><col style="width:10%"/><col style="width:8%"/><col style="width:10%"/><col style="width:10%"/><col style="width:8%"/><col style="width:10%"/><col style="width:11%"/><col style="width:10%"/>`
          : `<col style="width:13%"/><col style="width:13%"/><col style="width:11%"/><col style="width:9%"/><col style="width:11%"/><col style="width:11%"/><col style="width:9%"/><col style="width:11%"/><col style="width:12%"/>`)
      : (showReason
          ? `<col style="width:20%"/><col style="width:10%"/><col style="width:9%"/><col style="width:11%"/><col style="width:10%"/><col style="width:9%"/><col style="width:11%"/><col style="width:11%"/><col style="width:9%"/>`
          : `<col style="width:22%"/><col style="width:11%"/><col style="width:10%"/><col style="width:12%"/><col style="width:11%"/><col style="width:10%"/><col style="width:12%"/><col style="width:12%"/>`);
    const sN = escape(h.net || '순매출액'), sS = escape(h.shipped || '총출고'), sR = escape(h.returns || '반품');
    const teamHead = ms.hier
      ? `<th rowspan="2" class="tm">팀</th><th rowspan="2" class="tm">사업</th>`
      : `<th rowspan="2" class="tm">${escape(h.team || '팀 / 파트')}</th>`;
    tableHtml = `
      <table class="sales-table sales-2tier${ms.hier ? ' sales-hier' : ''}">
        <colgroup>${cg}</colgroup>
        <thead>
          <tr>
            ${teamHead}
            <th colspan="3" class="grp gsep">${escape(h.targetGroup || '목표')}</th>
            <th colspan="3" class="grp gsep">${escape(h.actualGroup || '실적')}</th>
            <th rowspan="2" class="num gsep prog-th">${escape(h.progress || '진척율')}<span class="prog-basis">(총출고 기준)</span></th>
            ${showReason ? `<th rowspan="2" class="reason-col">비고</th>` : ""}
          </tr>
          <tr>
            <th class="num sub tgt gsep">${sS}</th><th class="num sub tgt">${sR}</th><th class="num sub tgt">${sN}</th>
            <th class="num sub gsep">${sS}</th><th class="num sub">${sR}</th><th class="num sub">${sN}</th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>`;
  } else {
    // 구 1단: 팀 | 목표매출액 | 총출고 | 반품 | 순매출액 | 진척율 | 증감사유
    const hh = { team: h.team || '팀', target: h.target || '1Q 목표 매출액', shipped: h.shipped || '총출고', returns: h.returns || '반품', net: h.net || '순매출액', progress: h.progress || '진척율' };
    let body = rows.map(r => `
      <tr class="${r.type}">
        <td>${escape(r.label)}</td>
        <td class="num">${fmt2(r.target)}</td>
        <td class="num">${fmt2(r.shipped)}</td>
        <td class="num">${fmt2(r.returns)}</td>
        <td class="num">${fmt2(r.net)}</td>
        ${pctCell(r.progress, r.type === 'normal' ? pctCls(r.progress) : '')}
        ${reasonCell(r.remark, false, r.type === 'total' ? '' : teamName(r.label))}
      </tr>`).join("");
    if (ms.forecastTotal) {
      const ft = ms.forecastTotal;
      body += `
        <tr class="forecast-total">
          <td>${escape(ft.label || "월마감 예상매출 합계")}</td>
          <td class="num">${fmt2(ft.target)}</td>
          <td class="num">${fmt2(ft.shipped)}</td>
          <td class="num">${fmt2(ft.returns)}</td>
          <td class="num">${fmt2(ft.net)}</td>
          ${pctCell(ft.progress, '')}
          ${reasonCell(forecastReason, true)}
        </tr>`;
    }
    const cg = showReason
      ? `<col style="width:27%"/><col style="width:13%"/><col style="width:11%"/><col style="width:11%"/><col style="width:13%"/><col style="width:13%"/><col style="width:12%"/>`
      : `<col style="width:32%"/><col style="width:14%"/><col style="width:12%"/><col style="width:12%"/><col style="width:15%"/><col style="width:15%"/>`;
    tableHtml = `
      <table class="sales-table">
        <colgroup>${cg}</colgroup>
        <thead><tr>
          <th>${escape(hh.team)}</th>
          <th class="num">${escape(hh.target)}</th>
          <th class="num">${escape(hh.shipped)}</th>
          <th class="num">${escape(hh.returns)}</th>
          <th class="num">${escape(hh.net)}</th>
          <th class="num">${escape(hh.progress)}</th>
          ${showReason ? `<th class="reason-col">비고</th>` : ""}
        </tr></thead>
        <tbody>${body}</tbody>
      </table>`;
  }

  // 실적 요약 버튼 — 표 밖(우측). 표 라벨 행 비고(K)열에 시트명이 있을 때만 노출(closingHTML 존재 시). 버튼 문구=그 시트명(ms.closingSheet).
  const closingLabel = (ms.closingSheet && String(ms.closingSheet).trim()) || "실적 요약";
  const closingBar = closingHTML
    ? `<div class="sales-toolbar"><button class="closing-btn" type="button">${escape(closingLabel)}</button></div>`
    : "";

  const hasQty = qtyAvailable();
  const noteHTML = ms.note ? `<div class="sales-note">${escape(ms.note)}</div>` : "";
  let bodyHTML;
  if (hasQty) {
    // 매출/수량 세그먼트 탭(좌) + 가마감 버튼(우)을 한 행(.sales-head)에
    bodyHTML = `
      <div class="sales-head">
        <div class="ms-tabs tseg" role="tablist">
          <button class="ms-tab on" type="button" data-mtab="sales">매출</button>
          <button class="ms-tab" type="button" data-mtab="qty">수량</button>
        </div>
        ${closingBar}
      </div>
      <div class="ms-pane" data-mpane="sales">${tableHtml}${noteHTML}</div>
      <div class="ms-pane" data-mpane="qty" hidden>${buildQtyTable(h)}</div>`;
  } else {
    bodyHTML = `${closingBar}${tableHtml}${noteHTML}`;
  }
  el.innerHTML = `
    <div class="sales-block">
      ${bodyHTML}
      ${buildNewItemExpander()}
      ${buildTrendExpander()}
    </div>
  `;
  // 매출/수량 탭 전환 (가마감 버튼은 매출 탭에서만 노출)
  el.querySelectorAll('.ms-tab').forEach(t => t.addEventListener('click', () => {
    const which = t.getAttribute('data-mtab');
    el.querySelectorAll('.ms-tab').forEach(x => x.classList.toggle('on', x === t));
    el.querySelectorAll('.ms-pane').forEach(p => { p.hidden = p.getAttribute('data-mpane') !== which; });
    const tb = el.querySelector('.sales-head .sales-toolbar');
    if (tb) tb.style.visibility = which === 'sales' ? '' : 'hidden';
  }));

  el.querySelectorAll('.reason-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const team = btn.getAttribute('data-team');
      openReasonModal(
        btn.getAttribute('data-reason'),
        btn.hasAttribute('data-common') ? commonTableHTML : '',
        team ? `[${team}]` : undefined   // 개별 팀/파트 행 → 제목 '[팀/파트명]'
      );
    });
  });
  const closingBtn = el.querySelector('.closing-btn');
  if (closingBtn) closingBtn.addEventListener('click', () => openReasonModal('', closingHTML, closingLabel));
  // 계층형(C안) 소계 행 토글 — 클릭 시 해당 팀 품목(자식) 행 펼침/접힘
  el.querySelectorAll('tr.ms-parent').forEach(tr => {
    tr.addEventListener('click', (e) => {
      if (e.target.closest('.reason-btn')) return;   // 비고 돋보기 클릭은 제외
      const g = tr.getAttribute('data-grp');
      const open = tr.classList.toggle('open');
      const caret = tr.querySelector('.ms-caret'); if (caret) caret.textContent = open ? '▼' : '▶';
      el.querySelectorAll(`tr.ms-child[data-grp="${(window.CSS && CSS.escape) ? CSS.escape(g) : g}"]`).forEach(c => { c.hidden = !open; });
    });
  });
  bindTrendExpander(el);
  bindNewItemExpander(el);
}

// (공통) — 합계행 비고 시트명 내용을 렌더. 셀 객체 그리드({v,rs,cs}|null=병합피복) 소비(구형 문자열 배열도 호환).
//  · 빈 행 = 완전 별개 '영역' 경계(병합 피복행은 경계 아님)
//  · 행이 '*'로 시작하거나 채워진 칸이 1개면 '텍스트(문구/캡션)' — 표로 만들지 않음(표 바로 앞이면 캡션)
//  · 표는 시트의 행/열 병합(rowspan/colspan)을 그대로 적용, 병합 셀은 상하좌우 중앙정렬(.mg)
function buildCommonContent(grid, noLabel) {
  if (!grid || !grid.length) return '';
  const nz = s => String(s == null ? "" : s).trim();
  // 셀 정규화: null=병합 피복, 문자열=구형, 객체={v,rs,cs}
  // vr = 시트 셀의 '선두 공백 보존' 표시값(후행만 제거). Code.gs가 선두공백 있을 때만 내려줌 → 수동 들여쓰기 반영용. 로직/집계는 전부 v(trim) 사용.
  const norm = c => (c == null ? null : (typeof c === 'object' ? { v: nz(c.v), vr: (c.vr != null ? String(c.vr).replace(/\s+$/, '') : null), rs: c.rs || 1, cs: c.cs || 1 } : { v: nz(c), vr: null, rs: 1, cs: 1 }));
  const G = grid.map(r => r.map(norm));
  const numRe = v => { const s = nz(v).replace(/[\s원]/g, ''); return s !== '' && /^-?[\d,]+(\.\d+)?%?$/.test(s); };
  const boldBr = s => s.replace(/\[([^\]\n]+)\]/g, '<strong>[$1]</strong>');   // [대괄호] 안 텍스트 볼드(2026-12-01) — escape 이후 적용
  const nonEmpty = row => row.filter(c => c && c.v !== '');
  const filled = row => nonEmpty(row).length;
  const startsStar = row => { const a = nonEmpty(row); return a.length > 0 && a[0].v.charAt(0) === '*'; };
  const hasCover = row => row.some(c => c === null);
  const blankRow = row => !hasCover(row) && row.every(c => !c || c.v === '');   // 영역 경계(세로병합 피복행 제외)

  // 1) 빈 행 기준 영역 분할
  const regions = [];
  let curRegion = null;
  G.forEach(r => {
    if (blankRow(r)) { curRegion = null; return; }
    if (!curRegion) { curRegion = []; regions.push(curRegion); }
    curRegion.push(r);
  });
  if (!regions.length) return '';

  // 영역별 사용 열 계산(병합 확장) → 빈 열 제거 + colspan 재계산
  const trimRegionCols = rows => {
    const ncol = rows.reduce((m, r) => Math.max(m, r.length), 0);
    const used = new Array(ncol).fill(false);
    rows.forEach(r => r.forEach((c, j) => {
      if (c && c.v !== '') { const cs = Math.min(c.cs, ncol - j); for (let k = 0; k < cs; k++) used[j + k] = true; }
    }));
    const keep = []; for (let j = 0; j < ncol; j++) if (used[j]) keep.push(j);
    const keepSet = new Set(keep);
    return rows.map(r => {
      const out = [];
      for (let j = 0; j < r.length; j++) {
        if (!keepSet.has(j)) continue;
        const c = r[j];
        if (c === null) { out.push(null); continue; }
        let cs = 0; for (let k = j; k < j + c.cs; k++) if (keepSet.has(k)) cs++;
        out.push({ v: c.v, vr: c.vr, rs: c.rs, cs: Math.max(1, cs) });
      }
      return out;
    });
  };

  // 표 캡션(제목 문구) — 표 <caption>으로 렌더(표 폭에 정확히 맞춤). 첫 칸=제목(중앙), 나머지 칸(예: (단위:억원))=표 우측 끝 고정.
  const captionHTML = capRows => {
    if (!capRows || !capRows.length) return '';
    const line = r => {
      const cs = nonEmpty(r); if (!cs.length) return '';
      const left = cs[0].v; const right = cs.slice(1).map(c => c.v).join('  ');
      return `<span class="cap-line"><span class="cap-title">${boldBr(escape(left))}</span>${right ? `<span class="cap-unit">${boldBr(escape(right))}</span>` : ''}</span>`;
    };
    const inner = capRows.map(line).filter(Boolean).join('');
    return inner ? `<caption class="reason-common-cap">${inner}</caption>` : '';
  };
  const renderTable = (rows, capRows) => {
    // 헤더 단수 = 선두의 '숫자 없는' 연속 행(다단 헤더 대응). 최소 1행.
    let headerCount = 0;
    for (const r of rows) { const cs = nonEmpty(r); if (cs.length && cs.every(c => !numRe(c.v))) headerCount++; else break; }
    if (headerCount === 0) headerCount = 1;
    const isSumRow = r => { const a = nonEmpty(r); return a.length > 0 && /합계|소계|총계/.test(a[0].v); };  // '합계'류 행 → 볼드+배경(.sum-row)
    // 이 표에 세로병합(그룹 구분)이 있는지 → '주요 사업 상세'류(하단) 판별. 있으면 구분 텍스트 중앙, 없으면(마감예상류 상단) 합계 위 구분 좌측+들여쓰기.
    const vmerge = rows.some(r => r.some(c => c && c.rs > 1));
    // 그룹표(팀|사업 2열 구분)라도 '마감(예상)' 표만 사업(2열째) 좌측정렬. '주요 사업 상세'(영어|채널)는 기존 중앙 유지.
    const capText = (capRows || []).map(r => (r || []).filter(c => c && c.v !== '').map(c => c.v).join(' ')).join(' ');
    const bizLeft = /마감|예상/.test(capText);
    // cls 규칙(td): ① v==='-'(실적없음) → 우측+여백(dash) ② 숫자 → 우측(num) ③ (마감예상 그룹표) 사업=2열째 텍스트 → 좌측(biz-l) ④ 그 외 그룹표 텍스트(팀/합계/채널) → 중앙(lbl-c) ⑤ 비그룹표 합계 위 구분 → 좌측+들여쓰기(lbl-l) ⑥ 병합 → 중앙(mg)
    const tr = (r, tag, rowCls, detail) => {
      let labelDone = false;   // 행의 '첫 텍스트 셀'(=구분) 1회만 처리 — 선두 빈 열이 있어도 구분을 정확히 지목
      return `<tr${rowCls ? ` class="${rowCls}"` : ''}>` + r.map((c, j) => {
      if (c === null) return '';                      // 병합 피복 → 스킵(HTML rowspan/colspan로 표현)
      const merged = c.rs > 1 || c.cs > 1;
      const isText = c.v !== '' && c.v !== '-' && !numRe(c.v);
      let k = '';
      if (tag === 'td') {
        if (c.v === '-') k = 'dash';                                        // 실적없음 '-' → 우측+여백
        else if (vmerge) {                                                  // 그룹표(세로병합 있음)
          if (numRe(c.v)) k = 'num';                                        // 숫자 → 우측
          else if (c.v === '') k = '';
          else if (bizLeft && j === 1 && c.cs === 1) k = 'biz-l';           // (마감예상) 사업=2열째 단일셀 텍스트 → 좌측+시트공백 반영
          else k = 'lbl-c';                                                 // 팀/합계/반품/주요사업상세 채널 등 → 중앙
        }
        else if (detail && isText && !labelDone) { k = 'lbl-l'; labelDone = true; } // 상단 비그룹표: 합계 위 구분(행 첫 텍스트셀, 병합 cs>1 포함) 좌측+들여쓰기
        else if (merged) k = 'mg';                                          // 그 외 병합 → 중앙
        else if (numRe(c.v)) k = 'num';                                     // 숫자 → 우측
      } else { k = merged ? 'mg' : (numRe(c.v) ? 'num' : ''); }   // 헤더: 기존 유지(숫자여도 중앙)
      const cls = k ? ` class="${k}"` : '';
      const span = (c.rs > 1 ? ` rowspan="${c.rs}"` : '') + (c.cs > 1 ? ` colspan="${c.cs}"` : '');
      const dispV = ((k === 'biz-l' || k === 'lbl-l') && c.vr) ? escape(c.vr) : escape(c.v);  // 좌측 라벨은 시트 선두공백 보존값(vr)으로 렌더
      return `<${tag}${cls}${span}>${dispV}</${tag}>`;
    }).join('') + '</tr>'; };
    const head = rows.slice(0, headerCount).map(r => tr(r, 'th', '', false)).join('');
    let sumSeen = false;
    const body = rows.slice(headerCount).map(r => {
      const sum = isSumRow(r);
      const detail = !sum && !sumSeen;               // 합계 행 이전의 내역 행만 '상단 구분 좌측들여쓰기' 대상
      if (sum) sumSeen = true;
      return tr(r, 'td', sum ? 'sum-row' : '', detail);
    }).join('');
    return `<div class="reason-common-scroll"><table class="reason-common-table">${captionHTML(capRows)}<thead>${head}</thead><tbody>${body}</tbody></table></div>`;
  };
  const renderText = (rows, isCaption) => {
    const lines = rows.map(r => r.filter(c => c && c.v !== '').map(c => c.v).join('  ')).filter(l => l !== '');
    if (!lines.length) return '';
    return `<div class="reason-common-text${isCaption ? ' reason-common-cap' : ''}">${boldBr(escape(lines.join('\n')))}</div>`;
  };

  // 2) 각 영역 독립 렌더: 영역 열 정리 → 행 타입(텍스트/표) 런 분할 → 표 바로 앞 텍스트는 그 표의 캡션(<caption>)으로, 나머지는 텍스트 블록
  const renderRegion = rowsRaw => {
    let rows = trimRegionCols(rowsRaw);
    // 빈(병합 포함) 스페이서 행 제거 — 값 없는 셀만 있고(빈 앵커/피복) 실제 값이 하나도 없는 행. 이러면 위·아래 표가 한 테이블로 이어져 셀 간격이 일치(예: 매출 표 아래 (당월)반품 행). ※ 전부 피복(null)뿐인 세로병합 커버 행은 보존.
    rows = rows.filter(r => !(r.some(c => c !== null) && r.every(c => !c || c.v === '')));
    if (!rows.length) return '';
    const runs = [];
    let cur = null;
    rows.forEach(r => {
      const t = (filled(r) <= 1 || startsStar(r)) ? 'text' : 'table';
      if (!cur || cur.type !== t) { cur = { type: t, rows: [] }; runs.push(cur); }
      cur.rows.push(r);
    });
    const parts = [];
    for (let i = 0; i < runs.length; i++) {
      const s = runs[i];
      if (s.type === 'table') { parts.push(renderTable(s.rows, s._cap)); continue; }
      if (runs[i + 1] && runs[i + 1].type === 'table') { runs[i + 1]._cap = s.rows; continue; }  // 표 앞 텍스트 → 표 캡션
      const h = renderText(s.rows, false); if (h) parts.push(h);
    }
    if (!parts.length) return '';
    return `<div class="reason-common-region">${parts.join('')}</div>`;
  };
  const regionsHTML = regions.map(renderRegion).filter(Boolean).join('');
  // noLabel=true → '(공통)' 제목 제외(예: 마감 실적 팝업). 기본은 '(공통)' 라벨 표시(합계행 시트10 팝업).
  const titleHTML = noLabel ? '' : `<div class="reason-common-title"><strong>(공통)</strong></div>`;
  return `<div class="reason-common">${titleHTML}${regionsHTML}</div>`;
}

// 증감사유 레이어창 — 비고 내용을 표 본문과 동일한 폰트 크기로 표시. extraHTML(공통 표)은 텍스트 하단에 부착.
function openReasonModal(text, extraHTML, titleOverride) {
  let modal = document.getElementById('reason-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'reason-modal';
    modal.className = 'reason-modal';
    modal.innerHTML = `
      <div class="reason-modal-backdrop"></div>
      <div class="reason-modal-box" role="dialog" aria-modal="true" aria-label="(증감)주요내역">
        <div class="reason-modal-head">
          <span class="reason-modal-title">(증감)주요내역</span>
          <button class="reason-modal-close" type="button" aria-label="닫기">&times;</button>
        </div>
        <div class="reason-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);
    const close = () => modal.classList.remove('open');
    modal.querySelector('.reason-modal-backdrop').addEventListener('click', close);
    modal.querySelector('.reason-modal-close').addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
  // 제목: 기본 '(증감)주요내역', 호출 시 titleOverride로 교체(예 '(8월) 마감 실적')
  modal.querySelector('.reason-modal-title').textContent = titleOverride || '(증감)주요내역';
  const box = modal.querySelector('.reason-modal-box');
  const bodyEl = modal.querySelector('.reason-modal-body');
  // 모달 박스 상태 초기화(재사용되므로 이미지/폭 클래스·인라인 폭 리셋)
  box.classList.remove('has-image');
  box.style.width = '';
  // 비고에 http(s) URL이 있으면 → 해당 URL 이미지를 팝업으로 표시(이미지 크기에 맞춰 팝업 자동 리사이즈)
  const urls = String(text || "").match(/https?:\/\/[^\s<>"'\]\)]+/g) || [];
  if (urls.length) {
    const caption = escape(String(text || "").replace(/https?:\/\/[^\s<>"'\]\)]+/g, '').trim());
    bodyEl.innerHTML =
      (caption ? `<div class="reason-text">${caption}</div>` : '') +
      urls.map(u => `<img class="reason-img" src="${escape(u)}" alt="첨부 이미지" data-url="${escape(u)}">`).join('') +
      (extraHTML || '');
    box.classList.add('has-image');
    box.classList.remove('has-common');
    // 이미지 로드 시 자연 크기에 맞춰 팝업 폭 자동 조절(뷰포트 한도 내)
    let maxw = 0;
    bodyEl.querySelectorAll('img.reason-img').forEach(img => {
      img.onload = () => {
        const padH = 36, head = 52;                                    // body 좌우 패딩 + 헤더 높이
        const availW = Math.min(window.innerWidth - 40, 1400) - padH;
        const availH = window.innerHeight * 0.88 - head - padH;
        const nw = img.naturalWidth || 0, nh = img.naturalHeight || 0;
        if (!nw || !nh) return;
        const scale = Math.min(1, availW / nw, availH / nh);
        img.style.width = Math.round(nw * scale) + 'px';
        maxw = Math.max(maxw, Math.round(nw * scale) + padH);
        box.style.width = maxw + 'px';
      };
      img.onerror = () => { img.outerHTML = `<div class="reason-text">이미지를 불러오지 못했습니다: <a href="${escape(img.dataset.url)}" target="_blank" rel="noopener">${escape(img.dataset.url)}</a></div>`; };
    });
    modal.classList.add('open');
    return;
  }
  // 텍스트: HTML 이스케이프 후 (지사)/(총판)/(공통) 접두어만 볼드(개행은 white-space:pre-wrap가 렌더). extraHTML(공통 표)은 그 아래에.
  const boldText = escape(text || "")
    .replace(/\((중고등-지사|ELT-총판|공통)\)/g, '<strong>($1)</strong>')
    .replace(/\[([^\]\n]+)\]/g, '<strong>[$1]</strong>');   // [대괄호] 안 텍스트 볼드(줄 위치 무관, 2026-12-01) — 예: '[팀/파트명]', 본문 내 [강조]
  bodyEl.innerHTML =
    (boldText ? `<div class="reason-text">${boldText}</div>` : '') + (extraHTML || '');
  // (공통) 표가 있으면 모달 폭 확장(표 잘림 방지)
  box.classList.toggle('has-common', !!extraHTML);
  modal.classList.add('open');
}

function buildTeamSections(teams) {
  const sections = [];
  TEAM_SECTIONS.forEach(cfg => {
    const t = teams[cfg.team];
    if (!t || !t.items || !t.items.length) return;
    let items = t.items;
    if (cfg.part) items = items.filter(it => String(it.part || '').trim() === cfg.part);
    else items = items.filter(it => !String(it.part || '').trim());
    if (!items.length) return;
    sections.push({
      id: cfg.key,
      team: cfg.team,
      part: cfg.part,
      cls: cfg.cls,
      title: cfg.title,
      summary: cfg.summary,
      items,
    });
  });
  return sections;
}

function renderCeo(items) {
  const el = document.getElementById("ceo-block");
  if (!el) return;
  el.innerHTML = `
    <table class="ceo-table">
      <thead><tr>
        <th style="width: 22%;">CEO 지침</th>
        <th style="width: 22%;">갭 분석</th>
        <th style="width: 36%;">본부 응답</th>
        <th style="width: 10%;">When</th>
      </tr></thead>
      <tbody>
        ${items.map(c => `
          <tr>
            <td><b>${escape(c.directive)}</b></td>
            <td>${escape(c.gap)}</td>
            <td>${escape(c.answer)}</td>
            <td class="when">${escape(c.when)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function renderTeams(sections, extraTeams) {
  const el = document.getElementById("teams");
  if (!el) return;
  // 팀별로 그룹핑(순서 유지). 파트가 있는 팀은 한 카드 안에서 파트를 소제목으로 구분.
  const order = [];
  const byTeam = {};
  sections.forEach(sec => {
    if (!byTeam[sec.team]) { byTeam[sec.team] = []; order.push(sec.team); }
    byTeam[sec.team].push(sec);
  });
  let html = order.map(teamKey => {
    const secs = byTeam[teamKey];
    const teamName = TEAM_DISPLAY[teamKey] || secs[0].title;
    const cls = secs[0].cls;
    const cardId = secs[0].id;               // 첫 파트 섹션 id를 카드 앵커로(탭 유지)
    const hasParts = secs.some(s => String(s.part || "").trim());
    if (hasParts) {
      // 수도권세일즈팀 등: 요약 제거, 파트를 볼드 소제목(.part-label)으로 구분
      const body = secs.map((s, i) => `
          <div class="part-group"${i > 0 ? ` id="${s.id}"` : ""}>
            <div class="part-label">${escape(s.part)}</div>
            <div class="dept-table-wrap">${renderDeptTable(s.items)}</div>
          </div>`).join("");
      return `
      <section class="team-block" id="${cardId}">
        <header class="team-header ${cls}"><h2>${escape(teamName)}</h2></header>
        <div class="team-body ${cls}">${body}</div>
      </section>`;
    }
    // 파트 없는 팀(지역세일즈 등): 기존과 동일(요약 유지)
    const s = secs[0];
    return `
      <section class="team-block team-block-solo" id="${s.id}">
        <header class="team-header ${cls}"><h2>${escape(teamName)}</h2></header>
        <div class="team-summary">${escape(s.summary)}</div>
        <div class="team-body ${cls}">
          <div class="dept-table-wrap">${renderDeptTable(s.items)}</div>
        </div>
      </section>`;
  }).join("");

  // 마케팅전략팀·제작팀 — resolveDeptTeam이 결정한 객체(시트 연동 또는 하드코딩)를 맨 아래 순서대로 append
  (extraTeams || []).forEach(tm => { if (tm) html += renderHardcodedTeam(tm); });
  el.innerHTML = html;

  el.querySelectorAll(".basis-i").forEach(b => {
    const open = () => openProgressBasis(b.dataset.task, b.dataset.pct, b.dataset.basis);
    b.addEventListener("click", open);
    b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
}

// 하드코딩 팀 렌더 — 파트 있으면 파트 볼드 소제목(.part-label)별 표, 없으면 단일 표. 열 라벨은 tm.headers 사용.
function renderHardcodedTeam(tm) {
  const cls = tm.cls || "t-sales";
  const hasParts = tm.parts && tm.parts.length;
  let body, solo = "";
  if (hasParts) {
    body = tm.parts.map((p, i) => `
          <div class="part-group"${i > 0 ? ` id="${escape(p.id)}"` : ""}>
            <div class="part-label">${escape(p.part)}</div>
            <div class="dept-table-wrap">${renderDeptTable(p.items, tm.headers)}</div>
          </div>`).join("");
  } else {
    body = `<div class="dept-table-wrap">${renderDeptTable(tm.items || [], tm.headers)}</div>`;
    solo = " team-block-solo";
  }
  return `
      <section class="team-block${solo}" id="${escape(tm.id)}">
        <header class="team-header ${cls}"><h2>${escape(tm.name)}</h2></header>
        <div class="team-body ${cls}">${body}</div>
      </section>`;
}

// 동적 팀 렌더 — Code.gs teams 배열(팀명별). 각 팀은 renderHardcodedTeam으로 카드화(파트 있으면 소제목 구분).
function renderTeamsDynamic(teamCards) {
  const el = document.getElementById("teams");
  if (!el) return;
  el.innerHTML = (teamCards || []).map(renderHardcodedTeam).join("");
  el.querySelectorAll(".basis-i").forEach(b => {
    const open = () => openProgressBasis(b.dataset.task, b.dataset.pct, b.dataset.basis);
    b.addEventListener("click", open);
    b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
}

// 팀 탭 동적 생성 — .tabs-inner의 '의사결정 요청' 링크 앞에 팀명 탭 삽입(기존 동적 탭은 제거 후 재생성).
function renderTeamTabs(teamCards) {
  const inner = document.querySelector(".tabs-inner");
  if (!inner) return;
  inner.querySelectorAll("a.team-tab").forEach(a => a.remove());
  const decis = inner.querySelector('a[href="#decisions-anchor"]');
  (teamCards || []).forEach(tc => {
    const a = document.createElement("a");
    a.href = "#" + tc.id;
    a.className = "team-tab";
    a.textContent = tc.name;
    inner.insertBefore(a, decis || null);
  });
}

// 진척율 판단근거 레이어창 (타이틀 고정 + 본문 세로 스크롤)
function openProgressBasis(task, pct, basis) {
  let m = document.getElementById("progress-basis-modal");
  if (!m) {
    m = document.createElement("div");
    m.id = "progress-basis-modal";
    m.className = "reason-modal";
    m.innerHTML = `
      <div class="reason-modal-backdrop"></div>
      <div class="reason-modal-box" role="dialog" aria-modal="true" aria-label="진척율 판단근거">
        <div class="reason-modal-head">
          <span class="reason-modal-title">진척율 판단근거</span>
          <button class="reason-modal-close" type="button" aria-label="닫기">&times;</button>
        </div>
        <div class="reason-modal-pct"></div>
        <div class="reason-modal-body"></div>
      </div>`;
    document.body.appendChild(m);
    const close = () => m.classList.remove("open");
    m.querySelector(".reason-modal-backdrop").addEventListener("click", close);
    m.querySelector(".reason-modal-close").addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }
  m.querySelector(".reason-modal-title").textContent = "진척율 판단근거 — " + (task || "");
  m.querySelector(".reason-modal-pct").textContent = "현재 진척율 " + (pct || 0) + "%";
  m.querySelector(".reason-modal-body").textContent = basis || "";
  m.classList.add("open");
}

// 부서별 주간 보고 기본 헤더(수도권세일즈팀 등). 이슈사항·사유/해결책 2열 → '이슈/해결책' 1열로 통합(시트 개편 2026-10-01).
const DEPT_HEADERS_DEFAULT = ["업무","목적","시작일","종료일","진척율","(금주)진행사항","이슈/해결책"];

// 부서별 주간 보고 — 파트별 표. headers로 열 라벨 커스터마이즈(팀별 상이 가능)
function renderDeptTable(items, headers) {
  const H = headers || DEPT_HEADERS_DEFAULT;
  const cell = s => { const t = String(s == null ? "" : s).trim(); return t ? nlbr(t) : "-"; };
  const rows = (items || []).map(it => {
    const title = String(it.title || "");
    const isStar = it.isStar === true || /^\s*\[★\]\s*/.test(title) || /^\s*★\s*/.test(title);
    const titleClean = title.replace(/^\s*\[★\]\s*/, "").replace(/^\s*★\s*/, "").trim();
    const p = Math.max(0, Math.min(100, Number(it.progress) || 0));
    // 이슈/해결책 1열: delay(이슈)+upcoming(해결책) 병합 — 신 시트는 delay만, 구 시트(2열 주차)는 둘 다 합쳐 표기
    const issue = [it.delay, it.upcoming].map(x => String(x == null ? "" : x).trim()).filter(Boolean).join("\n");
    return `
      <tr class="${isStar ? "is-star" : ""}">
        <td class="c-task">${escape(titleClean)}${isStar ? ' <span class="key-badge">핵심</span>' : ""}</td>
        <td class="c-purpose">${cell(it.purpose)}</td>
        <td class="c-date">${escape(it.startDate || "") || "-"}</td>
        <td class="c-date">${escape(it.endDate || "") || "-"}</td>
        <td class="c-prog"><div class="pgauge"><div class="pgauge-bar"><div class="pgauge-fill ${p >= 100 ? "full" : ""}" style="height:${p}%"></div></div><span class="pgauge-pct">${p}%${(it.progressBasis && String(it.progressBasis).trim()) ? ` <span class="basis-i" role="button" tabindex="0" title="진척율 판단근거" aria-label="진척율 판단근거" data-task="${escape(titleClean)}" data-pct="${p}" data-basis="${escape(it.progressBasis)}">i</span>` : ""}</span></div></td>
        <td class="c-note">${cell(it.progressNote)}</td>
        <td class="c-issue">${issue ? nlbr(issue) : "-"}</td>
      </tr>`;
  }).join("");
  return `
    <table class="dept-table">
      <colgroup>
        <col style="width:12%"/><col style="width:14%"/><col style="width:7%"/><col style="width:7%"/>
        <col style="width:7%"/><col style="width:34%"/><col style="width:19%"/>
      </colgroup>
      <thead><tr>
        <th>${escape(H[0])}</th><th>${escape(H[1])}</th><th class="c-date">${escape(H[2])}</th><th class="c-date">${escape(H[3])}</th>
        <th class="c-prog">${escape(H[4])}</th><th>${escape(H[5])}</th><th>${escape(H[6])}</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function nlbr(s) {
  return escape(String(s == null ? "" : s)).replace(/\n/g, "<br>");
}

function renderItemCard(it) {
  const title = String(it.title || "");
  const isStar = it.isStar === true
    || /^\s*\[★\]\s*/.test(title)
    || /^\s*★\s*/.test(title);
  const titleClean = title
    .replace(/^\s*\[★\]\s*/, "")
    .replace(/^\s*★\s*/, "")
    .trim();
  return `
    <article class="item-card ${isStar ? "is-star" : ""}">
      <div class="item-head">
        <h3>
          ${isStar ? '<span class="star-mark" aria-hidden="true">★</span>' : ""}
          ${escape(titleClean)}
          ${isStar ? '<span class="key-badge">핵심</span>' : ""}
        </h3>
        <div class="progress-wrap">
          <div class="progress-bar"><div class="progress-fill" style="width: ${it.progress}%;"></div></div>
          <span class="progress-pct">${it.progress}%</span>
        </div>
      </div>
      <div class="meta-table">
        ${it.goal   ? `<span class="lab goal">목표</span><span class="val">${escape(it.goal)}</span>`     : ""}
        ${it.fact   ? `<span class="lab fact">실적</span><span class="val">${escape(it.fact)}</span>`     : ""}
        ${it.plan   ? `<span class="lab plan">계획</span><span class="val">${escape(it.plan)}</span>`     : ""}
        ${it.gap    ? `<span class="lab gap">갭</span><span class="val">${escape(it.gap)}</span>`         : ""}
        ${it.action ? `<span class="lab act">액션</span><span class="val">${escape(it.action)}</span>`    : ""}
      </div>
    </article>
  `;
}

function renderDecisions(items) {
  const el = document.getElementById("decisions-block");
  if (!el) return;
  el.innerHTML = `
    <div id="decisions-rows" class="decisions-table">
      <div class="decision-row decision-header" aria-hidden="true">
        <div>우선순위</div><div>타이틀</div><div>본문</div><div>필요 액션</div><div>마감일</div>
      </div>
      ${items.map(d => `
        <div class="decision-row">
          <div><span class="priority-chip ${priorityClass(d.priority)}">${escape(d.priority)}</span></div>
          <div class="decision-title">${escape(d.title)}</div>
          <div class="decision-body">${escape(d.body)}</div>
          <div class="decision-action">${escape(d.action)}</div>
          <div class="decision-due">${escape(d.deadline)}</div>
        </div>
      `).join("")}
    </div>
  `;
}

function priorityClass(priority) {
  const p = String(priority || "").trim();
  if (p === "긴급" || p === "P0" || p === "PO") return "p0";
  if (p === "중요" || p === "P1") return "p1";
  if (p === "참고" || p === "P2") return "p2";
  return "p2";
}

function setupNavScroll(visibleMap) {
  const links = Array.from(document.querySelectorAll(".tabs-inner a[href^='#']"));
  if (!links.length) return;
  links.forEach(link => {
    const id = link.getAttribute("href").slice(1);
    const visible = !visibleMap || visibleMap[id];
    link.style.display = visible ? "" : "none";
    link.onclick = (ev) => {
      const target = document.getElementById(id);
      if (!target) return;
      ev.preventDefault();
      links.forEach(l => l.classList.remove("active"));
      link.classList.add("active");
      navClickGuard = Date.now() + 800;
      const top = target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET + 4;
      window.scrollTo({ top, behavior: "smooth" });
      history.replaceState(null, "", `#${id}`);
    };
  });
  if (!window.__navScrollBound) {
    window.__navScrollBound = true;
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (Date.now() < navClickGuard) return;
        updateActiveTab();
      });
    }, { passive: true });
  }
  updateActiveTab();
}

function updateActiveTab() {
  const links = Array.from(document.querySelectorAll(".tabs-inner a[href^='#']"))
    .filter(a => a.style.display !== "none");
  if (!links.length) return;
  const sections = links
    .map(a => {
      const id = a.getAttribute("href").slice(1);
      const el = document.getElementById(id);
      return el ? { id, el, link: a } : null;
    })
    .filter(Boolean);
  if (!sections.length) return;
  const probe = window.scrollY + NAV_OFFSET + 10;
  let activeIdx = 0;
  for (let i = 0; i < sections.length; i++) {
    const top = sections[i].el.getBoundingClientRect().top + window.scrollY;
    if (top - 1 <= probe) activeIdx = i;
    else break;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
    activeIdx = sections.length - 1;
  }
  links.forEach(l => l.classList.remove("active"));
  sections[activeIdx].link.classList.add("active");
}

function escape(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ============================================================
 * 📥 기존 폼(금주/차주) 엑셀 다운로드 (v3.3 그대로)
 * ============================================================ */
async function downloadWeeklyForm(data) {
  if (!data) throw new Error("표시 중인 데이터가 없습니다.");
  if (typeof ExcelJS === "undefined") throw new Error("엑셀 라이브러리(ExcelJS) 로드 실패");

  const period = (data.cover && data.cover["보고 기간"]) || "";
  const labels = buildWeekLabels(period);
  const teamBlocks = buildTeamBlocks(data.teams || {});
  if (!teamBlocks.length) throw new Error("팀별 주요 실적 데이터가 없습니다.");

  const wb = new ExcelJS.Workbook();
  const sheetName = data.week || "주간보고";
  const ws = wb.addWorksheet(sheetName);

  ws.getColumn(1).width = 9;
  ws.getColumn(2).width = 78;
  ws.getColumn(3).width = 78;

  const hdr = ws.getRow(1);
  hdr.values = ["본부/실", labels.cur, labels.next];
  hdr.height = 32;
  [1, 2, 3].forEach(col => {
    const cell = hdr.getCell(col);
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF4B8" } };
    cell.font = { name: "맑은 고딕", bold: true, color: { argb: "FF000000" }, size: 11 };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.border = thinBorder();
  });

  let rowIdx = 2;
  for (const tb of teamBlocks) {
    const row = ws.getRow(rowIdx);
    row.getCell(2).value = tb.cur;
    row.getCell(3).value = tb.next;
    [2, 3].forEach(col => {
      const cell = row.getCell(col);
      cell.font = { name: "맑은 고딕", size: 10 };
      cell.alignment = { horizontal: "left", vertical: "top", wrapText: true, indent: 1 };
      cell.border = thinBorder();
    });
    const lineCount = Math.max(
      (tb.cur.match(/\n/g) || []).length + 1,
      (tb.next.match(/\n/g) || []).length + 1,
    );
    row.height = Math.max(40, 16 * lineCount);
    rowIdx++;
  }

  const lastRow = rowIdx - 1;
  ws.mergeCells(`A2:A${lastRow}`);
  const aCell = ws.getCell("A2");
  aCell.value = "채널마케팅본부";
  aCell.font = { name: "맑은 고딕", bold: true, size: 12, color: { argb: "FF000000" } };
  aCell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
  aCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF4B8" } };
  for (let r = 2; r <= lastRow; r++) {
    const c = ws.getCell(`A${r}`);
    c.border = thinBorder();
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF4B8" } };
  }
  ws.views = [{ state: "frozen", ySplit: 1, xSplit: 1 }];

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `주간보고_금주차주폼_${sheetName}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function thinBorder() {
  const side = { style: "thin", color: { argb: "FF999999" } };
  return { left: side, right: side, top: side, bottom: side };
}

function buildWeekLabels(period) {
  const m = String(period || "").match(
    /(\d{4})\.(\d{1,2})\.(\d{1,2})\s*~\s*(\d{4})\.(\d{1,2})\.(\d{1,2})/
  );
  if (!m) return { cur: "금주 핵심 업무 및 논의사항", next: "차주 핵심 업무계획" };
  const cs = new Date(+m[1], +m[2] - 1, +m[3]);
  const ce = new Date(+m[4], +m[5] - 1, +m[6]);
  const ns = new Date(cs.getTime() + 7 * 86400000);
  const ne = new Date(ce.getTime() + 7 * 86400000);
  const f = d => `${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  return {
    cur:  `금주 핵심 업무 및 논의사항(${f(cs)}~${f(ce)})`,
    next: `차주 핵심 업무계획(${f(ns)}~${f(ne)})`,
  };
}

function buildTeamBlocks(teams) {
  const blocks = [];
  for (const key of TEAM_ORDER) {
    const t = teams[key];
    if (!t || !t.items || !t.items.length) continue;
    const [cur, next] = buildOneTeam(key, t);
    blocks.push({ key, cur, next });
  }
  return blocks;
}

function buildOneTeam(key, t) {
  const name = TEAM_DISPLAY[key] || t.name || key;
  const order = [];
  const map = new Map();
  t.items.forEach(it => {
    const k = it.part || "";
    if (!map.has(k)) { map.set(k, []); order.push(k); }
    map.get(k).push(it);
  });
  const allEmpty = order.length === 1 && order[0] === "";
  const cur  = [`[${name}]`];
  const next = [`[${name}]`];
  if (allEmpty) {
    t.items.forEach((it, i) => {
      cur.push(fmtCur(i + 1, it));
      next.push(fmtNext(i + 1, it));
    });
    return [cur.join("\n"), next.join("\n")];
  }
  order.forEach(partKey => {
    if (partKey) {
      cur.push("", `[${partKey}]`);
      next.push("", `[${partKey}]`);
    }
    map.get(partKey).forEach((it, i) => {
      cur.push(fmtCur(i + 1, it));
      next.push(fmtNext(i + 1, it));
    });
  });
  return [cur.join("\n"), next.join("\n")];
}

function _cleanInline(s) {
  return String(s || "").replace(/⏎/g, " ").replace(/\n/g, " ").trim();
}

function _displayTitle(it) {
  const t = String(it.title || "").trim();
  if (it.isStar && !/^\[★\]/.test(t)) return `[★] ${t}`;
  return t;
}

function fmtCur(idx, it) {
  const title = _displayTitle(it);
  const pct = (typeof it.progress === "number") ? `(${it.progress}%)` : "";
  let head = `${idx}. ${title}`;
  if (pct) head += ` ${pct}`;
  const cur = _cleanInline(it.progressNote);
  if (cur) head += ` - ${cur}`;
  const lines = [head];
  const delay = _cleanInline(it.delay);
  if (delay) lines.push(` -지연사유 : ${delay}`);
  return lines.join("\n");
}

function fmtNext(idx, it) {
  const title = _displayTitle(it);
  const up = _cleanInline(it.upcoming);
  return up ? `${idx}. ${title} - ${up}` : `${idx}. ${title}`;
}


/* ============================================================
 * 📈 매출 추세 분석 (인라인 펼침) — trend-data.js + Chart.js 필요
 *  기준: 총매출(반품 제외) · AIDT만 순매출 / 26년 전일까지 vs 25년 동기간
 * ============================================================ */
let trendChart = null;
const trendState = { metric: "총매출", g: "전체", ch: "전체", brand: "선택", dealer: "선택", p: "월별" };
// 지표별 기본 구분 그룹 — 출고수량은 '영어', 그 외(총매출)는 '전체'
function trendDefaultGroup(metric) { return metric === "출고수량" ? "영어" : "전체"; }
// 거래처 드롭다운 노출 조건: 출고수량·(영어/B&G/OUP)·(오프라인/온라인)이고 해당 거래처 목록이 존재
function trendDealerAvail(group, ch) {
  if (trendState.metric !== "출고수량") return false;
  if (typeof TREND_QTY_DEALER === "undefined") return false;
  if (["영어", "B&G", "OUP"].indexOf(group) < 0) return false;
  if (["오프라인", "온라인"].indexOf(ch) < 0) return false;
  const lst = ((TREND_QTY_DEALER.lists[group] || {})[ch]) || [];
  return lst.length > 0;
}
// 차트 제목 드릴다운 접미 — 거래처 우선, 없으면 브랜드
function trendDrillLabel() {
  if (trendDealerAvail(trendState.g, trendState.ch) && trendState.dealer && trendState.dealer !== "선택") return " · " + trendState.dealer;
  if (trendState.metric === "출고수량" && trendState.g === "영어" && trendState.ch === "전체" && trendState.brand && trendState.brand !== "선택") return " · " + trendState.brand;
  return "";
}

// 추세 26년 최종월(현재 진행월) 총출고 동적 오버라이드.
// 구글시트 매출현황의 행별 총출고를 그룹별로 매핑: { 전체, 중고등, ELT, Times, 저작권, NELT, 리플릿, 주니어랩 }(억 단위).
// 저작권 = (마케팅전략팀) 저작권 행, 리플릿 = (제작팀) 리플릿(제작) 행, NELT = (있으면) NELT/엔이튜터 행. renderMonthlySales에서 설정. 없으면 trend-data.js 원본 그대로 사용.
let trendLastOverride = null;
// 진행월 컷 일자(구글시트 누적실적 헤더에서 파싱, Code.gs progressCut). 총매출 25년 동기간 컷 자동 추종용.
let trendProgressCut = null;

// 매출현황 rows(ms.rows)에서 그룹별 총출고(shipped) 추출 → 오버라이드 맵 생성.
function buildTrendOverride(rows) {
  if (!Array.isArray(rows) || !rows.length) return null;
  const ov = {};
  let partSum = 0, hasPart = false;
  // 신 그룹형 시트(채널영업팀 + 사업행 '영어/수학/국어/교과서/AIDT/B&G/OUP/NETIMES'…, hier) 대응:
  // 추세 그룹 '중고등'=영어+수학+국어+교과서+AIDT 합, 'ELT'=B&G+OUP 합. 단일 '중고등'/'ELT' 라벨 행이 없을 때 사업행 합으로 보정(2026-12-09).
  const MID_BIZ = new Set(["영어", "수학", "국어", "교과서", "AIDT"]);
  const ELT_BIZ = new Set(["B&G", "OUP"]);
  let midSum = 0, midHas = false, eltSum = 0, eltHas = false;
  rows.forEach(r => {
    const lbl = String(r && r.label != null ? r.label : "");
    const s = Number(r && r.shipped);
    if (!isFinite(s)) return;
    const L = lbl.trim();
    if (MID_BIZ.has(L)) { midSum += s; midHas = true; }   // 그룹형 사업행 합산 → 중고등
    if (ELT_BIZ.has(L)) { eltSum += s; eltHas = true; }   // 그룹형 사업행 합산 → ELT
    if (/중고등|영업\s*1\s*파트/.test(lbl))      { ov["중고등"] = s; partSum += s; hasPart = true; }  // 구 영업1파트/중고등영업팀(평면형 단일 행)
    else if (/NELT|엔이튜터/i.test(lbl))      { if (ov["NELT"] == null) { ov["NELT"] = s; partSum += s; hasPart = true; } }  // ⚠️ ELT보다 먼저('NELT'⊃'ELT' 오탐 방지)
    else if (/ELT|영업\s*2\s*파트/.test(lbl)) { ov["ELT"] = s; partSum += s; hasPart = true; }  // 구 영업2파트/ELT영업팀(평면형 단일 행)
    else if (/Times|영업마케팅/i.test(lbl))   { if (ov["TIMES"] == null) { ov["TIMES"] = s; partSum += s; hasPart = true; } }  // (영업마케팅팀) TIMES / NETIMES
    else if (/주니어랩|CP\(/.test(lbl))    { if (ov["주니어랩"] == null) { ov["주니어랩"] = s; partSum += s; hasPart = true; } }  // CP(주니어랩)=JL(FC)
    else if (/저작권/.test(lbl))          { if (ov["저작권"] == null) ov["저작권"] = s; }
    else if (/리플릿/.test(lbl))          { if (ov["리플릿"] == null) ov["리플릿"] = s; }
    if (r && r.type === "total")          { ov["전체"] = s; }
  });
  // 그룹형: 단일 '중고등'/'ELT' 행이 없으면 사업행 합으로 보정
  if (ov["중고등"] == null && midHas) { ov["중고등"] = midSum; partSum += midSum; hasPart = true; }
  if (ov["ELT"] == null && eltHas)   { ov["ELT"] = eltSum; partSum += eltSum; hasPart = true; }
  // 합계행이 없으면 파트 합으로 전체 보정
  if (ov["전체"] == null && hasPart) ov["전체"] = partSum;
  return Object.keys(ov).length ? ov : null;
}

// 추세 지표(metric)별 설정 — 총매출(TREND_DATA, 억) / 출고수량(TREND_QTY, 만 부)
function trendCfg() {
  if (typeof TREND_QTY !== "undefined" && trendState.metric === "출고수량") {
    return {
      data: TREND_QTY, groups: ["전체", "영어", "B&G", "OUP"], div: 1000, unit: "천", override: false,
      hasChannel: true, channels: (TREND_QTY.channels || ["전체", "오프라인", "온라인"]),
      legend: '<span><b>영어</b> = 중고등+수험</span><span>오프라인=총판 · 온라인=총판 외</span>',
      titleBar: "월별 출고수량 (26 vs 25)", titleCum: "연누적 출고수량 (26 vs 25)",
    };
  }
  return {
    data: TREND_DATA, groups: ["전체", "중고등", "ELT", "TIMES", "저작권", "NELT", "리플릿", "주니어랩"], div: 1, unit: "억", override: true,
    legend: '<span><b>중고등</b> = 참고서(영/수/국) + 교과서 + AIDT</span><span><b>ELT</b> = B&amp;G + OUP</span><span><b>NELT</b> = NELT + 엔이튜터</span>',
    titleBar: "월별 매출 (26 vs 25)", titleCum: "연누적 매출 추이 (26 vs 25)",
  };
}

// 그룹 시계열 반환. 총매출은 최신월을 시트 총출고로 교체(override), 출고수량은 원본 그대로.
// 출고수량(hasChannel)은 series[그룹][채널], 총매출은 series[그룹].
function trendSeries(group, cfg) {
  let s;
  // 우선순위: ① 출고수량·(영어/B&G/OUP)·(오프라인/온라인)·거래처 선택 → 거래처 드릴다운
  //           ② 출고수량·영어·브랜드 선택 → 브랜드 필터  ③ 그 외 → 기존 group[channel]
  if (cfg.hasChannel && trendDealerAvail(group, trendState.ch) && trendState.dealer && trendState.dealer !== "선택"
      && typeof TREND_QTY_DEALER !== "undefined") {
    s = (((TREND_QTY_DEALER.series[group] || {})[trendState.ch]) || {})[trendState.dealer] || {};
  } else if (cfg.hasChannel && group === "영어" && trendState.ch === "전체" && trendState.brand && trendState.brand !== "선택" && typeof TREND_QTY_BRAND !== "undefined") {
    s = (TREND_QTY_BRAND.series[trendState.brand] || {})[trendState.ch] || {};
  } else {
    s = cfg.data.series[group] || {};
    if (cfg.hasChannel) s = s[trendState.ch] || s["전체"] || {};
  }
  const y26 = (s.y26 || []).slice();
  if (cfg.override && trendLastOverride && trendLastOverride[group] != null && y26.length) {
    y26[y26.length - 1] = trendLastOverride[group];
  }
  const y25 = (s.y25 || []).slice();
  // 25년 진행월: 시트 누적실적 일자(progressCut.day)에 맞춰 일자별 누적에서 컷 (총매출만)
  if (cfg.override && cfg.data.progressDaily25 && trendProgressCut && trendProgressCut.day && y25.length) {
    const daily = cfg.data.progressDaily25[group];
    const idx = (cfg.data.progressMonthIdx != null) ? cfg.data.progressMonthIdx : y25.length - 1;
    if (daily && idx >= 0 && idx < y25.length) {
      const v = daily[trendProgressCut.day - 1];
      if (v != null) y25[idx] = v;
    }
  }
  return { y26: y26, y25: y25 };
}

// 추세 차트 값 라벨 — 막대/라인 위에 실적 수치(억, 소수1자리) 표기. 데이터셋 색상과 동일.
const trendValueLabels = {
  id: "trendValueLabels",
  afterDatasetsDraw(chart){
    const ctx = chart.ctx;
    ctx.save();
    ctx.font = "600 10px Pretendard, system-ui, sans-serif";
    ctx.textAlign = "center";
    const ds = chart.data.datasets;
    const dcol = d => (typeof d.borderColor === "string" ? d.borderColor : null) || (typeof d.backgroundColor === "string" ? d.backgroundColor : "#243B53");
    const isLine = chart.config.type === "line";
    const m0 = chart.getDatasetMeta(0), m1 = ds.length > 1 ? chart.getDatasetMeta(1) : null;
    if (isLine && m1 && !m0.hidden && !m1.hidden) {
      // 연누적 라인: 두 선 라벨이 겹치므로 위 선=위쪽 / 아래 선=아래쪽으로 분리, 아래 라벨은 X축과 안 겹치게 clamp
      const bottom = chart.chartArea.bottom;
      const c0 = dcol(ds[0]), c1 = dcol(ds[1]);
      m0.data.forEach((e0, i) => {
        const e1 = m1.data[i]; if (!e1) return;
        const v0 = ds[0].data[i], v1 = ds[1].data[i];
        if (v0 == null || v1 == null) return;
        let up, down, uV, dV, uC, dC;
        if (e0.y <= e1.y) { up = e0; down = e1; uV = v0; dV = v1; uC = c0; dC = c1; }
        else              { up = e1; down = e0; uV = v1; dV = v0; uC = c1; dC = c0; }
        ctx.fillStyle = uC; ctx.textBaseline = "bottom"; ctx.fillText(Number(uV).toFixed(1), up.x, up.y - 6);
        ctx.fillStyle = dC; ctx.textBaseline = "top";
        ctx.fillText(Number(dV).toFixed(1), down.x, Math.min(down.y + 7, bottom - 12));
      });
    } else {
      ds.forEach((d, di) => {
        const meta = chart.getDatasetMeta(di);
        if (meta.hidden) return;
        ctx.fillStyle = dcol(d); ctx.textBaseline = "bottom";
        meta.data.forEach((el, i) => {
          const v = d.data[i];
          if (v == null) return;
          ctx.fillText(Number(v).toFixed(1), el.x, el.y - 3);
        });
      });
    }
    ctx.restore();
  }
};

function trendAvailable() {
  return (typeof TREND_DATA !== "undefined") && (typeof Chart !== "undefined");
}

function buildTrendExpander() {
  if (!trendAvailable()) return "";
  return `
    <div class="trend-exp" id="trend-exp">
      <div class="trend-head" id="trend-head" role="button" tabindex="0" aria-expanded="false">
        <b>📈 추세 — 2026 vs 2025 (연누적·월 YoY)</b>
        <span class="arrow">▼</span>
      </div>
      <div class="trend-body">
        <div class="trend-ctrl">
          ${(typeof TREND_QTY !== "undefined") ? `<div class="tseg tseg-metric tseg-nav" id="tsegM"><button type="button" data-v="총매출">총매출</button><button type="button" data-v="출고수량" class="on">출고수량</button></div>` : ""}
          <div class="tseg" id="tsegG"></div>
          <div class="tseg" id="tsegC"></div>
          <div class="tseg tseg-nav" id="tsegP"><button type="button" data-v="월별" class="on">월별</button><button type="button" data-v="연누적">연누적</button></div>
          <div class="trend-legend" id="trend-legend"></div>
        </div>
        <div class="trend-chips" id="trend-chips"></div>
        <div class="trend-cw"><canvas id="trend-cv"></canvas></div>
        <div class="trend-cap" id="trend-cap"></div>
      </div>
    </div>`;
}

// 지표(metric)에 맞춰 그룹 버튼·범례·캡션을 다시 구성(그룹 버튼은 클릭 바인딩 포함)
function renderTrendControls(exp) {
  const cfg = trendCfg();
  const g = exp.querySelector("#tsegG");
  if (g) {
    g.innerHTML = cfg.groups.map(gr => `<button type="button" data-v="${escape(gr)}"${gr === trendState.g ? ' class="on"' : ''}>${escape(gr)}</button>`).join("");
    g.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
      g.querySelectorAll("button").forEach(x => x.classList.remove("on")); b.classList.add("on");
      trendState.g = b.dataset.v; trendState.brand = "선택"; trendState.dealer = "선택"; renderTrendControls(exp); renderTrendChips(); renderTrendChart();
    }));
  }
  // 채널 토글(출고수량 전용) — 전체/오프라인/온라인
  const ch = exp.querySelector("#tsegC");
  if (ch) {
    if (cfg.hasChannel) {
      if (cfg.channels.indexOf(trendState.ch) < 0) trendState.ch = "전체";
      ch.style.display = "";
      ch.innerHTML = cfg.channels.map(c => `<button type="button" data-v="${escape(c)}"${c === trendState.ch ? ' class="on"' : ''}>${escape(c)}</button>`).join("");
      ch.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
        ch.querySelectorAll("button").forEach(x => x.classList.remove("on")); b.classList.add("on");
        trendState.ch = b.dataset.v; trendState.dealer = "선택"; trendState.brand = "선택";
        renderTrendControls(exp); renderTrendChips(); renderTrendChart();
      }));
    } else {
      ch.innerHTML = ""; ch.style.display = "none";
    }
  }
  // 우측 영역(#trend-legend): 출고수량 → ① 영어+전체채널=주요브랜드 드롭다운 ② (영어/B&G/OUP)+(오프라인/온라인)=거래처 드롭다운 ③ 그 외=비움. 총매출 → 기존 범례
  const lg = exp.querySelector("#trend-legend");
  if (lg) {
    if (false /* 주요브랜드 드롭다운 숨김(2026-10-22) — 26신간 일별 실적 추세로 대체 */ && cfg.hasChannel && trendState.g === "영어" && trendState.ch === "전체" && typeof TREND_QTY_BRAND !== "undefined") {
      const opts = ["선택", "전체"].concat(TREND_QTY_BRAND.brands || []);
      lg.innerHTML = '<span class="trend-brand"><label for="trend-brand-sel">주요브랜드</label><select id="trend-brand-sel">'
        + opts.map(o => `<option value="${escape(o)}"${o === trendState.brand ? ' selected' : ''}>${escape(o)}</option>`).join("")
        + '</select></span>';
      const sel = lg.querySelector("#trend-brand-sel");
      if (sel) sel.addEventListener("change", () => { trendState.brand = sel.value; renderTrendChips(); renderTrendChart(); });
    } else if (cfg.hasChannel && trendDealerAvail(trendState.g, trendState.ch)) {
      const dealers = ((TREND_QTY_DEALER.lists[trendState.g] || {})[trendState.ch]) || [];
      if (dealers.indexOf(trendState.dealer) < 0) trendState.dealer = "선택";
      const opts = ["선택"].concat(dealers);
      lg.innerHTML = '<span class="trend-brand"><label for="trend-dealer-sel">거래처</label><select id="trend-dealer-sel">'
        + opts.map(o => `<option value="${escape(o)}"${o === trendState.dealer ? ' selected' : ''}>${escape(o)}</option>`).join("")
        + '</select></span>';
      const sel = lg.querySelector("#trend-dealer-sel");
      if (sel) sel.addEventListener("change", () => { trendState.dealer = sel.value; renderTrendChips(); renderTrendChart(); });
    } else if (cfg.hasChannel) {
      lg.innerHTML = "";
    } else {
      lg.innerHTML = cfg.legend;
    }
  }
  const cap = exp.querySelector("#trend-cap");
  if (cap) {
    const cutDay = (cfg.override && trendProgressCut && trendProgressCut.month && trendProgressCut.day)
                 ? ` (${trendProgressCut.month}월 1~${trendProgressCut.day}일 동기간)` : "";
    const extra = cfg.override ? " · 26년 최종월은 구글시트 파트별 총출고, 25년 동월은 동기간(같은 일자) 컷" + cutDay
                : (cfg.hasChannel ? " · 오프라인=총판 · 온라인=총판 외" : "");
    const base = String(cfg.data.cutNote || "") + " · 기준: " + String(cfg.data.basis || "") + extra;
    if (trendState.metric === "출고수량" && typeof QTY10_DETAIL !== "undefined") {
      // '공급율10 제외' 문구 뒤에 돋보기 → 제외 물량 월별(25 vs 26) 팝업
      cap.innerHTML = escape(base).replace("유가(공급율10%) 제외",
        '유가(공급율10%) 제외 <button class="cap-detail-btn" type="button" id="qty10-btn" aria-label="유가 제외 상세 보기" title="유가(공급율10%) 제외 상세">🔍</button>&nbsp;&nbsp;· 영어');
      const qb = cap.querySelector("#qty10-btn");
      if (qb) qb.addEventListener("click", openQty10Modal);
    } else {
      cap.textContent = base;
    }
  }
}

// 공급율10 제외 물량 월별(25 vs 26) 팝업 — 손익센터 출판사업(중고등)·납품·매출수량>0
function openQty10Modal() {
  if (typeof QTY10_DETAIL === "undefined") return;
  const q = QTY10_DETAIL, nf = n => Number(n).toLocaleString("ko-KR");
  let t25 = 0, t26 = 0, body = "";
  for (let i = 0; i < 12; i++) {
    const v25 = q.y25[i] || 0;
    const v26 = (i < (q.y26 ? q.y26.length : 0)) ? (q.y26[i] || 0) : null;
    t25 += v25; if (v26 != null) t26 += v26;
    body += `<tr><td>${i + 1}월</td><td class="num">${nf(v25)}</td><td class="num">${v26 == null ? "-" : nf(v26)}</td></tr>`;
  }
  const html = `
    <table class="q10-table">
      <thead><tr><th>월</th><th class="num">2025</th><th class="num">2026</th></tr></thead>
      <tbody>${body}</tbody>
      <tfoot><tr><td>합계</td><td class="num">${nf(t25)}</td><td class="num">${nf(t26)}</td></tr></tfoot>
    </table>
    <p class="q10-note">손익센터 출판사업(중고등) · 유가(공급율10%) · 납품·매출수량&gt;0 (출고수량 집계에서 제외한 물량, 단위: 부). 26년 7월은 7/29까지.</p>`;
  let m = document.getElementById("qty10-modal");
  if (!m) {
    m = document.createElement("div"); m.id = "qty10-modal"; m.className = "reason-modal";
    m.innerHTML = `<div class="reason-modal-backdrop"></div><div class="reason-modal-box q10-box" role="dialog" aria-modal="true" aria-label="유가(공급율-10%) 제외 상세"><div class="reason-modal-head"><span class="reason-modal-title">유가(공급율-10%) 제외 출고수량 (25 vs 26)</span><button class="reason-modal-close" type="button" aria-label="닫기">&times;</button></div><div class="reason-modal-body q10-body"></div></div>`;
    document.body.appendChild(m);
    const close = () => m.classList.remove("open");
    m.querySelector(".reason-modal-backdrop").addEventListener("click", close);
    m.querySelector(".reason-modal-close").addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }
  m.querySelector(".q10-body").innerHTML = html;
  m.classList.add("open");
}

function bindTrendExpander(scope) {
  if (!trendAvailable()) return;
  const exp = scope.querySelector("#trend-exp");
  if (!exp) return;
  if (trendChart) { trendChart.destroy(); trendChart = null; }
  // 매 렌더 시 기본값 초기화. 기본 = 출고수량 / 영어 / 전체(채널) / 월별.
  trendState.metric = (typeof TREND_QTY !== "undefined") ? "출고수량" : "총매출";
  trendState.g = trendDefaultGroup(trendState.metric); trendState.ch = "전체"; trendState.brand = "선택"; trendState.dealer = "선택"; trendState.p = "월별";
  let rendered = false;
  const head = exp.querySelector("#trend-head");
  const toggle = () => {
    exp.classList.toggle("open");
    head.setAttribute("aria-expanded", exp.classList.contains("open") ? "true" : "false");
    if (exp.classList.contains("open") && !rendered) { rendered = true; renderTrendControls(exp); renderTrendChips(); renderTrendChart(); }
  };
  head.addEventListener("click", toggle);
  head.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
  exp.querySelectorAll("#tsegM button").forEach(b => b.addEventListener("click", () => {
    exp.querySelectorAll("#tsegM button").forEach(x => x.classList.remove("on")); b.classList.add("on");
    trendState.metric = b.dataset.v; trendState.g = trendDefaultGroup(b.dataset.v); trendState.ch = "전체"; trendState.brand = "선택"; trendState.dealer = "선택"; renderTrendControls(exp); renderTrendChips(); renderTrendChart();
  }));
  exp.querySelectorAll("#tsegP button").forEach(b => b.addEventListener("click", () => {
    exp.querySelectorAll("#tsegP button").forEach(x => x.classList.remove("on")); b.classList.add("on");
    trendState.p = b.dataset.v; renderTrendChips(); renderTrendChart();
  }));
}

function trendChip(label, cur, prev, unit) {
  const diff = cur - prev, up = diff >= 0;
  const f1 = n => Number(n).toFixed(1);
  const body = (prev > 0)
    ? `${up ? "▲" : "▼"} ${Math.abs(diff / prev * 100).toFixed(1)}% (${f1(cur)} vs ${f1(prev)}${unit})`
    : `${up ? "▲" : "▼"} ${f1(Math.abs(diff))}${unit} (${f1(cur)} vs ${f1(prev)}${unit})`;
  return `<span class="t-chip ${up ? "up" : "down"}">${label} ${body}</span>`;
}

function renderTrendChips() {
  const el = document.getElementById("trend-chips");
  if (!el) return;
  const cfg = trendCfg();
  const { y26, y25 } = trendSeries(trendState.g, cfg);
  const div = cfg.div, sum = a => a.reduce((x, y) => x + y, 0);
  const li = cfg.data.months.length - 1;
  el.innerHTML =
    trendChip("연누적", sum(y26) / div, sum(y25) / div, cfg.unit) +
    trendChip(cfg.data.months[li], (y26[li] || 0) / div, (y25[li] || 0) / div, cfg.unit);
}

function renderTrendChart() {
  const ctx = document.getElementById("trend-cv");
  if (!ctx) return;
  const cfg = trendCfg();
  const { y26, y25 } = trendSeries(trendState.g, cfg);
  const div = cfg.div, unit = cfg.unit;
  const dv = a => a.map(v => v / div);
  const cum = a => a.reduce((acc, v, i) => (acc.push((i ? acc[i - 1] : 0) + v), acc), []);
  const f1 = n => Number(n).toFixed(1);
  // Y축 고정: '전체' 그룹(전체 채널) 최대치를 상한으로 → 그룹/채널/브랜드 선택과 무관하게 동일 축(비중을 높이로 비교). 월별/연누적 각각 별도.
  const refBase = cfg.hasChannel ? ((cfg.data.series["전체"] || {})["전체"] || {}) : (cfg.data.series["전체"] || {});
  let r26 = (refBase.y26 || []).slice();
  if (cfg.override && trendLastOverride && trendLastOverride["전체"] != null && r26.length) r26[r26.length - 1] = trendLastOverride["전체"];
  const r25 = refBase.y25 || [];
  const refMax = 1.08 * (trendState.p === "연누적"
    ? Math.max((cum(dv(r26)).slice(-1)[0]) || 0, (cum(dv(r25)).slice(-1)[0]) || 0)
    : Math.max(0, ...dv(r26), ...dv(r25)));
  // Y축 눈금 구간: 총매출=2.5억 / 출고수량=2.5만(=25천). 월별은 이 구간 유지, 눈금이 22개 초과 시(연누적 등)만 배수(×2)로 확장(2.5→5→10→20 / 25→50→100…). 최댓값은 구간 배수로 정렬.
  const baseStep = (trendState.metric === "출고수량") ? 25 : 2.5;
  let yStep = baseStep;
  while (refMax / yStep > 22) yStep *= 2;
  const yMax = Math.max(yStep, Math.ceil(refMax / yStep) * yStep);
  if (trendChart) { trendChart.destroy(); trendChart = null; }
  const opts = t => ({ responsive: true, maintainAspectRatio: false, layout: { padding: { top: 14 } },
    plugins: { title: { display: true, text: `${t} · ${trendState.g}${(cfg.hasChannel && trendState.ch !== "전체") ? " · " + trendState.ch : ""}${trendDrillLabel()}`, color: "#243B53", font: { size: 13, weight: "600" } },
      legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } },
      tooltip: {
        mode: trendState.p === "연누적" ? "index" : "nearest",   // 연누적(라인): 같은 월의 26·25를 한 툴팁에 모두 표시
        intersect: trendState.p === "연누적" ? false : true,
        callbacks: { label: c => `${c.dataset.label} ${f1(c.parsed.y)}${unit}` } } },
    scales: { x: { grid: { display: false } }, y: { beginAtZero: true, max: yMax, ticks: { stepSize: yStep, maxTicksLimit: Math.round(yMax / yStep) + 2, callback: v => v + unit }, grid: { color: "#EDF2F7" } } } });
  if (trendState.p === "연누적") {
    trendChart = new Chart(ctx, { type: "line", data: { labels: cfg.data.months, datasets: [
      { label: "2026 누적", data: cum(dv(y26)), borderColor: "#1F5E92", backgroundColor: "#1F5E92", borderWidth: 2.5, tension: .25, pointRadius: 3 },
      { label: "2025 누적", data: cum(dv(y25)), borderColor: "#D9A325", backgroundColor: "#D9A325", borderWidth: 2, borderDash: [6, 4], tension: .25, pointRadius: 3 }] },
      options: opts(cfg.titleCum), plugins: [trendValueLabels] });
  } else {
    trendChart = new Chart(ctx, { type: "bar", data: { labels: cfg.data.months, datasets: [
      { label: "2026", data: dv(y26), backgroundColor: "#1F5E92", borderRadius: 3 },
      { label: "2025", data: dv(y25), backgroundColor: "#D9A325", borderRadius: 3 }] },
      options: opts(cfg.titleBar), plugins: [trendValueLabels] });
  }
}

/* ============================================================
 * 26신간 일별 실적 추세 — NEWITEM_DAILY + Chart.js 필요
 *  · [채널] 드롭다운(전체+지사/YES24/알라딘/쿠팡/교보/영풍) × [품목] 드롭다운(26신간 15개)
 *  · [수량]/[매출] 토글(기본 수량). 라인 1개(26년만, YoY 아님)
 *  · x축 = 선택 품목 최초 납품일~2026-12-31 중 실적 있는 날(채널 합집합, MM/DD)
 *  · 기능 자체가 2026-12-31까지만 노출(이후 숨김)
 * ============================================================ */
const NEWITEM_END = "2026-12-31";
const NEWITEM_HIDDEN = true;   // 26신간 일별 추세 패널 숨김(2026-12-03 요청). 다시 노출하려면 false로. 데이터/로직은 그대로 보존.
const newItemState = { ch: "전체", code: null, metric: "수량" };
let newItemChart = null;

function newItemAvailable() {
  if (NEWITEM_HIDDEN) return false;   // 숨김 플래그 ON → 패널 미생성(build·bind 모두 차단)
  if (typeof NEWITEM_DAILY === "undefined" || typeof Chart === "undefined") return false;
  // 기능 유지 기한: 2026-12-31까지만 노출
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const end = new Date((NEWITEM_DAILY.end || NEWITEM_END) + "T23:59:59");
  return today <= end && Array.isArray(NEWITEM_DAILY.items) && NEWITEM_DAILY.items.length > 0;
}

function buildNewItemExpander() {
  if (!newItemAvailable()) return "";
  return `
    <div class="trend-exp newitem-exp" id="newitem-exp">
      <div class="trend-head" id="newitem-head" role="button" tabindex="0" aria-expanded="false">
        <b>🆕 26신간 일별 추세</b>
        <span class="arrow">▼</span>
      </div>
      <div class="trend-body">
        <div class="trend-ctrl">
          <div class="ni-sel"><label for="ni-ch">채널</label><select id="ni-ch"></select></div>
          <div class="ni-sel"><label for="ni-item">품목</label><select id="ni-item"></select></div>
          <div class="tseg tseg-nav" id="ni-metric"><button type="button" data-v="수량" class="on">수량</button><button type="button" data-v="매출">매출</button></div>
        </div>
        <div class="trend-chips" id="newitem-chips"></div>
        <div class="trend-cw"><canvas id="newitem-cv"></canvas></div>
        <div class="trend-cap" id="newitem-cap"></div>
      </div>
    </div>`;
}

function bindNewItemExpander(scope) {
  if (!newItemAvailable()) return;
  const exp = scope.querySelector("#newitem-exp");
  if (!exp) return;
  if (newItemChart) { newItemChart.destroy(); newItemChart = null; }
  // 기본값 초기화
  newItemState.ch = "전체";
  newItemState.code = "전체";
  newItemState.metric = "수량";
  let rendered = false;
  const head = exp.querySelector("#newitem-head");
  const toggle = () => {
    exp.classList.toggle("open");
    head.setAttribute("aria-expanded", exp.classList.contains("open") ? "true" : "false");
    if (exp.classList.contains("open") && !rendered) {
      rendered = true;
      // 채널 드롭다운(전체 + 정의된 채널)
      const chSel = exp.querySelector("#ni-ch");
      const chans = ["전체"].concat(NEWITEM_DAILY.channels || []);
      chSel.innerHTML = chans.map(c => `<option value="${escape(c)}"${c === newItemState.ch ? " selected" : ""}>${escape(c)}</option>`).join("");
      chSel.addEventListener("change", () => { newItemState.ch = chSel.value; renderNewItemChips(); renderNewItemChart(); });
      // 품목 드롭다운
      const itSel = exp.querySelector("#ni-item");
      const itOpts = [{ code: "전체", name: "전체" }].concat(NEWITEM_DAILY.items);
      itSel.innerHTML = itOpts.map(it => `<option value="${escape(it.code)}"${it.code === newItemState.code ? " selected" : ""}>${escape(it.name)}</option>`).join("");
      itSel.addEventListener("change", () => { newItemState.code = itSel.value; renderNewItemChips(); renderNewItemChart(); });
      // 수량/매출 토글
      exp.querySelectorAll("#ni-metric button").forEach(b => b.addEventListener("click", () => {
        exp.querySelectorAll("#ni-metric button").forEach(x => x.classList.remove("on")); b.classList.add("on");
        newItemState.metric = b.dataset.v; renderNewItemChips(); renderNewItemChart();
      }));
      renderNewItemChips(); renderNewItemChart();
    }
  };
  head.addEventListener("click", toggle);
  head.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
}

// 선택 품목(코드) → 대상 품목코드 배열. '전체'면 전 품목.
function newItemCodes(code) {
  return code === "전체" ? (NEWITEM_DAILY.items || []).map(i => i.code) : [code];
}
// 선택 품목명('전체'면 '전체')
function newItemName(code) {
  if (code === "전체") return "전체";
  const it = (NEWITEM_DAILY.items || []).find(i => i.code === code);
  return it ? it.name : "";
}
// 3계열 키/라벨
function newItemKeys() { return NEWITEM_DAILY.seriesKeys || ["25old", "26old", "26new"]; }
function newItemLabels() { return NEWITEM_DAILY.seriesLabels || ["25년(구)", "26년(구)", "26년(신)"]; }

// (code,seriesKey,channel) → {MM-DD: [수량, 매출]} 맵. code/ch '전체'면 합산.
function newItemValueMap(code, key, ch) {
  const map = {};
  const add = rows => (rows || []).forEach(r => {
    const d = r[0]; if (!map[d]) map[d] = [0, 0];
    map[d][0] += r[1]; map[d][1] += r[2];
  });
  newItemCodes(code).forEach(c => {
    const ser = ((NEWITEM_DAILY.series || {})[c] || {})[key] || {};
    if (ch === "전체") (NEWITEM_DAILY.channels || []).forEach(cc => add(ser[cc]));
    else add(ser[ch]);
  });
  return map;
}
// 선택 품목+채널의 x축(3계열 실적일 MM-DD 합집합, 8/1~ 정렬)
function newItemAxis(code, ch) {
  const set = new Set();
  newItemKeys().forEach(k => { const m = newItemValueMap(code, k, ch); Object.keys(m).forEach(d => set.add(d)); });
  return Array.from(set).sort();
}

function renderNewItemChips() {
  const el = document.getElementById("newitem-chips");
  if (!el) return;
  const code = newItemState.code, ch = newItemState.ch;
  const mi = newItemState.metric === "매출" ? 1 : 0;
  const unit = newItemState.metric === "매출" ? "원" : "부";
  const nf = n => Number(Math.round(n)).toLocaleString("ko-KR");
  const keys = newItemKeys(), labels = newItemLabels();
  el.innerHTML = keys.map((k, i) => {
    const m = newItemValueMap(code, k, ch);
    let s = 0; Object.keys(m).forEach(d => s += m[d][mi]);
    return `<span class="t-chip ni-c${i}">${escape(labels[i])} ${nf(s)}${unit}</span>`;
  }).join("");
  const cap = document.getElementById("newitem-cap");
  if (cap) cap.textContent = `${newItemName(code)} · 채널 ${ch} · ${newItemState.metric} 기준 · 8/1~ · YoY(①25년 구품목 ②26년 구품목 ③26년 신품목) · 배본(같은날·동일품목 순수거래처 45곳↑) 제외`;
}

function renderNewItemChart() {
  const ctx = document.getElementById("newitem-cv");
  if (!ctx) return;
  const code = newItemState.code, ch = newItemState.ch;
  const mi = newItemState.metric === "매출" ? 1 : 0;
  const isAmt = newItemState.metric === "매출";
  const div = isAmt ? 1000 : 1;                 // 매출은 천원 단위
  const unit = isAmt ? "천원" : "부";
  const dates = newItemAxis(code, ch);
  const labels = dates.map(d => d.replace("-", "/"));
  const keys = newItemKeys(), lbs = newItemLabels();
  const colors = ["#D9A325", "#D64545", "#1F5E92"];   // 25구(앰버)·26구(빨강)·26신(브랜드블루)
  const dash = [[6, 4], [2, 3], []];
  const f = n => Number(n).toLocaleString("ko-KR", { maximumFractionDigits: isAmt ? 1 : 0 });
  const ds = keys.map((k, i) => {
    const m = newItemValueMap(code, k, ch);
    return {
      label: lbs[i],
      data: dates.map(d => ((m[d] || [0, 0])[mi]) / div),
      borderColor: colors[i], backgroundColor: colors[i],
      borderWidth: i === 2 ? 2.4 : 1.8, borderDash: dash[i],
      tension: .25, pointRadius: labels.length > 40 ? 0 : 2, fill: false, spanGaps: true
    };
  });
  if (newItemChart) { newItemChart.destroy(); newItemChart = null; }
  newItemChart = new Chart(ctx, {
    type: "line",
    data: { labels, datasets: ds },
    options: {
      responsive: true, maintainAspectRatio: false, layout: { padding: { top: 14 } },
      plugins: {
        title: { display: true, text: `${newItemName(code)} · ${ch} · 일별 ${newItemState.metric} (8/1~ YoY)`, color: "#243B53", font: { size: 13, weight: "600" } },
        legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } },
        tooltip: { mode: "index", intersect: false, callbacks: { label: c => `${c.dataset.label} ${f(c.parsed.y)}${unit}` } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 12 } },
        y: { beginAtZero: true, ticks: { callback: v => f(v) + unit }, grid: { color: "#EDF2F7" } }
      }
    }
  });
}

/* ============================================================
 * 공교육 점유율 전용 세부보기 — gonggyo-data.js + Chart.js 필요
 *  26학년도 고2 선택과목 실적(점유율) + 27학년도 목표 42% 한눈에
 * ============================================================ */
function openGonggyoDetail() {
  const g = GONGGYO;
  const pct = v => (v * 100).toFixed(1) + "%";
  const num = n => Number(n).toLocaleString("ko-KR");
  const baseAll = g.rows.reduce((a, r) => a + r.all, 0);
  const baseNe  = g.rows.reduce((a, r) => a + r.ne, 0);
  const baseShare = baseNe / baseAll;

  let m = document.getElementById("gonggyo-modal");
  if (!m) {
    m = document.createElement("div");
    m.id = "gonggyo-modal";
    m.className = "reason-modal";
    m.innerHTML = `
      <div class="reason-modal-backdrop"></div>
      <div class="reason-modal-box gg-box" role="dialog" aria-modal="true" aria-label="공교육 점유율">
        <div class="reason-modal-head"><span class="reason-modal-title"></span>
          <button class="reason-modal-close" type="button" aria-label="닫기">&times;</button></div>
        <div class="gg-body"></div>
      </div>`;
    document.body.appendChild(m);
    const close = () => m.classList.remove("open");
    m.querySelector(".reason-modal-backdrop").addEventListener("click", close);
    m.querySelector(".reason-modal-close").addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }
  m.querySelector(".reason-modal-title").textContent = g.title;
  const rows = g.rows.map(r => ({ ...r, share: r.ne / r.all }));
  m.querySelector(".gg-body").innerHTML = `
    <div class="gg-basis">
      <div class="gg-flow">
        <div class="gg-node"><span class="lbl">26학년도 고2<br>동일 선택과목 실적 점유율</span><span class="val">${pct(baseShare)}</span></div>
        <div class="gg-op"><span class="arr">&rarr;</span><span>유지<br>목표</span></div>
        <div class="gg-node target"><span class="lbl">27학년도 고3<br>점유율 목표</span><span class="val">${pct(g.target)}</span></div>
      </div>
      <p class="gg-msg"><b>동일 선택과목</b> 기반 직전 학년(26학년도 고2)의 실제 점유율(${pct(baseShare)})을 <b>27학년도 3학년 선택과목 점유율 목표</b>로 수립.</p>
    </div>
    <div class="gg-sec-h">산정 근거 &mdash; 26학년도 고2 선택과목 실적<button class="gg-pub-btn" type="button">[출원사별 점유율]</button></div>
    <table class="gg-table">
      <thead><tr><th>선택과목</th><th>출원사(전체)</th><th>NE능률</th><th>점유율</th></tr></thead>
      <tbody>
        ${rows.map(r => `<tr><td>${escape(r.subject)}</td><td>${num(r.all)}</td><td>${num(r.ne)}</td><td>${pct(r.share)}</td></tr>`).join("")}
        <tr class="gg-tot"><td>합계</td><td>${num(baseAll)}</td><td>${num(baseNe)}</td><td>${pct(baseShare)}</td></tr>
      </tbody>
    </table>`;
  const _pb = m.querySelector(".gg-pub-btn");
  if (_pb) _pb.addEventListener("click", openGonggyoByPub);
  m.classList.add("open");
}

/* (출원사별) 26학년도 고2 선택과목 점유율 — 위 근거 팝업의 '[출원사별 점유율]' 버튼용 레이어. 데이터=gonggyo-data.js GONGGYO_BYPUB */
function openGonggyoByPub() {
  if (typeof GONGGYO_BYPUB === "undefined") return;
  const g = GONGGYO_BYPUB;
  const num = n => Number(n).toLocaleString("ko-KR");
  const pctv = v => (v * 100).toFixed(1) + "%";
  const P = g.publishers, NE = 0;   // NE능률 = 첫 열(강조)
  let m = document.getElementById("gonggyo-bypub-modal");
  if (!m) {
    m = document.createElement("div");
    m.id = "gonggyo-bypub-modal";
    m.className = "reason-modal";
    m.innerHTML = `
      <div class="reason-modal-backdrop"></div>
      <div class="reason-modal-box gg-box gg-pub-box" role="dialog" aria-modal="true" aria-label="출원사별 점유율">
        <div class="reason-modal-head"><span class="reason-modal-title"></span>
          <button class="reason-modal-close" type="button" aria-label="닫기">&times;</button></div>
        <div class="gg-body gg-pub-body"></div>
      </div>`;
    document.body.appendChild(m);
    const close = () => m.classList.remove("open");
    m.querySelector(".reason-modal-backdrop").addEventListener("click", close);
    m.querySelector(".reason-modal-close").addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }
  m.querySelector(".reason-modal-title").textContent = g.title;
  const grpHead = P.map((p, i) => `<th colspan="2" class="gg-pub-grp${i === NE ? " ne" : ""}">${escape(p)}</th>`).join("");
  const subHead = P.map((_, i) => `<th class="${i === NE ? "ne" : ""}">부수</th><th class="${i === NE ? "ne" : ""}">점유율</th>`).join("");
  const cellsOf = cells => cells.map((c, i) => {
    const ne = i === NE ? " ne" : "";
    return c[0] ? `<td class="${ne}">${num(c[0])}</td><td class="${ne}">${pctv(c[1])}</td>`
                : `<td class="muted${ne}">-</td><td class="muted${ne}">-</td>`;
  }).join("");
  const body = g.subjects.map(s => `<tr><td>${escape(s.name)}</td>${cellsOf(s.cells)}<td>${num(s.total)}</td></tr>`).join("");
  const totRow = `<tr class="gg-tot"><td>${escape(g.total.name)}</td>${cellsOf(g.total.cells)}<td>${num(g.total.total)}</td></tr>`;
  m.querySelector(".gg-pub-body").innerHTML = `
    <div class="gg-sec-h">${escape(g.title)} <span class="gg-pub-cap">· 부수 / 점유율(=출원사 부수 ÷ 과목 합계)</span></div>
    <div class="gg-pub-scroll">
      <table class="gg-table gg-pub-table">
        <thead>
          <tr><th rowspan="2">(고3) 선택과목</th>${grpHead}<th rowspan="2">합계<br><span class="gg-pub-unit">(부수)</span></th></tr>
          <tr>${subHead}</tr>
        </thead>
        <tbody>${body}${totRow}</tbody>
      </table>
    </div>
    <p class="gg-pub-note">${escape(g.note)}</p>`;
  m.classList.add("open");
}