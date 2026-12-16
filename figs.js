/* ══════════════════════════════════════════════════════════════
   컴활 1급 실기 · 스프레드시트 실무 — 그림 모음 (보조03 · 2026-10-01)
   공용 그리기 도우미 links/fig.js 를 쓴다. index.html(📖 먼저 배우기) · 수업 슬라이드가 함께 부른다.

   한 칸의 모양
     키: { cap:'캡션 한 줄', cards:['lesson.js 의 제목(t)'…], slide:true|'q', draw:function(){ … } }
       cards — lesson.js LESSON 의 제목과 **똑같이**. 그 배우기 카드 안에 그림이 나온다
       slide — 그 슬라이드의 그림 칸에도 이 그림을 쓴다. 'q' 면 정답 이름표(ans)를 ? 로 가린다
     순서 = 화면에 나오는 순서.

   그림 내용은 lesson.js 본문(강의 슬라이드 교재에서 옮긴 것)을 그림으로 옮겼다.
   교재 예(p05 → P1305 · DCOUNTA(A2:F11,5,E13:E14) · 전체 평균 78점 · #,##0;[빨강]-#,##0;0.00;@"님" ·
   정렬 순서 · [b3].Row + CurrentRegion.Rows.Count)는 그대로, 나머지 예시 표는 새로 짰다.
   계산 결과는 이 저장소의 engine.js 로 맞춰 봤다(FV 는 엔진에 없어 따로 계산 — 캡션에 「숫자는 예시」).
   부분합 · 피벗 · 목표값 · 매크로 · VLOOKUP 그림은 2급(comhwal2-excel/figs.js)과 같은 그림이다 — 한쪽을 고치면 다른 쪽도.
   ══════════════════════════════════════════════════════════════ */
var FIGS = (function () {
  var F = window.FIG;
  if (!F) return {};
  var C = F.C;
  var t = F.t, box = F.box, line = F.line, arrow = F.arrow;

  /* ═════ 시트 그리기 도우미 (2급 엑셀 figs.js 와 같은 코드) ═════ */
  var MONO = "Consolas,'D2Coding','Malgun Gothic',monospace";
  var FILL = { y: C.yellowL, g: C.greenL, b: C.blueL, r: C.redL, o: C.orangeL, p: C.purpleL, h: C.grayL };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function rect(x, y, w, h, fill, st, sw) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill +
      '" stroke="' + (st || C.grayM) + '" stroke-width="' + (sw || 1) + '"/>';
  }
  /* 고정폭 글자 (수식) */
  function mono(x, y, s, o) { o = o || {}; o.halo = o.halo || false; return '<g font-family="' + MONO + '">' + t(x, y, s, o) + '</g>'; }
  /* 여러 색 글자 한 줄 — parts: [['=A3*'], ['$B$1', C.orange, 1]] (글자, 색, 굵게) */
  function rich(x, y, parts, o) {
    o = o || {};
    var sp = parts.map(function (p) {
      return '<tspan fill="' + (p[1] || C.ink) + '"' + (p[2] ? ' font-weight="700"' : '') + '>' + esc(p[0]) + '</tspan>';
    }).join('');
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 15) + '" text-anchor="' +
      (o.a === 'm' ? 'middle' : (o.a === 'e' ? 'end' : 'start')) + '" dominant-baseline="middle"' +
      (o.mono === false ? '' : ' font-family="' + MONO + '"') + '>' + sp + '</text>';
  }
  /* {'r,c':v} · {'r,c:r2,c2':v} → 칸마다 찾는 함수 */
  function spread(map) {
    var L = [];
    Object.keys(map || {}).forEach(function (k) {
      var m = k.split(':'), a = m[0].split(','), b = (m[1] || m[0]).split(',');
      L.push([+a[0], +a[1], +b[0], +b[1], map[k]]);
    });
    return function (r, c) {
      var v; L.forEach(function (q) { if (r >= q[0] && r <= q[2] && c >= q[1] && c <= q[3]) v = q[4]; }); return v;
    };
  }
  /* 미니 시트
     o.rows 칸 내용(2차원, null·'' = 빈칸) · o.cols 열 머리글(['A','B'…]) 없으면 머리글·행 번호 없이 표만
     o.cw 열 너비(수 또는 배열) · o.rh 행 높이 · o.r0 첫 행 번호 · o.fs 글자 크기
     o.fill {'r,c':'y'} (y 노랑 · g 초록 · b 파랑 · r 빨강 · o 주황 · p 보라 · h 회색)
     o.bold · o.tc(글자색) · o.ans(정답 이름표) — 같은 꼴 · o.head 첫 행을 필드 이름으로 · o.sel [r,c] 선택 칸 */
  function sheet(x, y, o) {
    var rows = o.rows, nc = rows[0].length, cw = o.cw || 56, rh = o.rh || 26, fs = o.fs || 14, r0 = o.r0 == null ? 1 : o.r0;
    var hh = o.cols ? 20 : 0, hw = o.cols ? (o.hw || 24) : 0, i, r, c;
    var W = [], X = [x + hw];
    for (i = 0; i < nc; i++) { W.push(typeof cw === 'number' ? cw : cw[i]); X.push(X[i] + W[i]); }
    var Y0 = y + hh, fill = spread(o.fill), bold = spread(o.bold), tc = spread(o.tc), ans = spread(o.ans), s = '';
    if (o.cols) {
      s += rect(x, y, hw, hh, C.grayL);
      for (i = 0; i < nc; i++) s += rect(X[i], y, W[i], hh, C.grayL) + t(X[i] + W[i] / 2, y + hh / 2 + 0.5, o.cols[i], { a: 'm', size: 13, c: C.sub, halo: false });
      for (r = 0; r < rows.length; r++) s += rect(x, Y0 + r * rh, hw, rh, C.grayL) + t(x + hw / 2, Y0 + r * rh + rh / 2 + 0.5, String(r0 + r), { a: 'm', size: 13, c: C.sub, halo: false });
    }
    for (r = 0; r < rows.length; r++) for (c = 0; c < nc; c++) {
      var hd = o.head && r === 0, f = fill(r, c), v = rows[r][c];
      s += rect(X[c], Y0 + r * rh, W[c], rh, f ? (FILL[f] || f) : (hd ? C.grayL : C.paper));
      if (v != null && v !== '') s += t(X[c] + W[c] / 2, Y0 + r * rh + rh / 2 + 0.5, String(v),
        { a: 'm', size: fs, b: hd || bold(r, c), c: tc(r, c) || C.ink, halo: false, ans: ans(r, c) });
    }
    if (o.sel) s += rect(X[o.sel[1]], Y0 + o.sel[0] * rh, W[o.sel[1]], rh, 'none', C.green, 2.6);
    return {
      s: s, x: function (c) { return X[c]; }, cx: function (c) { return X[c] + W[c] / 2; },
      y: function (r) { return Y0 + r * rh; }, cy: function (r) { return Y0 + r * rh + rh / 2; },
      w: function (c) { return W[c]; }, left: x, top: y, right: X[nc], bottom: Y0 + rows.length * rh, rh: rh
    };
  }
  /* 시트 위 범위 테두리 */
  function frame(sh, r1, c1, r2, c2, col, o) {
    o = o || {};
    var x = sh.x(c1) - 2, y = sh.y(r1) - 2, w = sh.x(c2) + sh.w(c2) - sh.x(c1) + 4, h = sh.y(r2) + sh.rh - sh.y(r1) + 4;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="none" stroke="' + col +
      '" stroke-width="' + (o.w || 2.4) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  /* 수식 입력줄 — [칸 이름] fx 수식 */
  function fxbar(x, y, w, s, o) {
    o = o || {};
    var nb = o.cell ? 46 : 0, out = '';
    if (o.cell) out += box(x, y, nb - 4, 28, { fill: C.paper, c: C.line, w: 1.2, r: 4 }) + t(x + (nb - 4) / 2, y + 14.5, o.cell, { a: 'm', size: 13, c: C.sub, halo: false });
    out += box(x + nb, y, w - nb, 28, { fill: C.paper, c: C.line, w: 1.2, r: 4 }) +
      t(x + nb + 15, y + 14.5, 'fx', { a: 'm', size: 13, b: 1, c: C.sub, halo: false }) + line(x + nb + 30, y + 5, x + nb + 30, y + 23, { c: C.grayM, w: 1 });
    out += Array.isArray(s) ? rich(x + nb + 38, y + 15, s, { size: o.size || 14 }) :
      mono(x + nb + 38, y + 15, s, { size: o.size || 14, ans: o.ans, c: o.c });
    return out;
  }
  /* 둥근 알약 이름표 */
  function pill(x, y, w, s, col, o) {
    o = o || {};
    return box(x, y, w, o.h || 28, { fill: o.fill || C.paper, c: col, w: 1.6, r: (o.h || 28) / 2 }) +
      t(x + w / 2, y + (o.h || 28) / 2 + 0.5, s, { a: 'm', size: o.size || 14, b: o.b == null ? 1 : o.b, c: o.tc || col, halo: false, ans: o.ans });
  }
  function divider(x, y1, y2) { return line(x, y1, x, y2, { c: C.grayM, w: 1.4, dash: '6 5' }); }
  function hdiv(y, x1, x2) { return line(x1 || 14, y, x2 || 466, y, { c: C.grayM, w: 1.4, dash: '6 5' }); }
  function check(x, y, c) { return F.path('M' + (x - 6) + ',' + y + ' l4,5 l9,-10', { c: c || C.green, w: 2.6 }); }
  function cross(x, y, c) { return line(x - 6, y - 6, x + 6, y + 6, { c: c || C.red, w: 2.6 }) + line(x + 6, y - 6, x - 6, y + 6, { c: c || C.red, w: 2.6 }); }

  return {

  /* ─────────── Ⅰ. 기본작업 ─────────── */
  roles: { cards: ['실기가 묻는 네 가지 작업'], slide: true, cap: '생산일보 한 장에서 하는 네 가지 작업',
    draw: function () {
      var s = t(18,26,'생산일보의 하루', {size:17,b:1,c:C.ink});
      [['기본작업','원본 불러오기','일자 · 라인 · 수량',C.blue],['계산작업','양품 금액 구하기','양품 수량 × 단가',C.green],['분석작업','라인별 합계','L1 · L2 비교',C.blue],['기타작업','서식 반복 적용','매크로 기록과 실행',C.green]].forEach(function(x,i){
        var l=14+(i%2)*232, y=46+Math.floor(i/2)*115;
        s+=box(l,y,220,101,{fill:'#f5f8fc',c:x[3],r:10,w:1.4})+t(l+14,y+21,x[0],{c:x[3],b:1,size:15})+t(l+14,y+52,x[1],{c:C.ink,size:18,b:1})+t(l+14,y+79,x[2],{size:15,c:C.sub});
      });
      return F.svg(480,276,s);
    }},
  macroKey: { cards: ['매크로 이름과 바로 가기 키'], slide: true, cap: '이름은 첫 글자부터, 단축키는 기존 명령과 겹치는지부터 확인한다.',
    draw: function() {
      var s=t(15,23,'매크로 이름과 단축키 비교',{size:18,b:1});
      [['검사표_정리2','문자로 시작 · 공백 없음',C.green],['2교대_정리','숫자로 시작',C.red],['Ctrl + S','기존 저장 명령과 충돌',C.red]].forEach(function(row,i){
        var y=45+58*i;
        s+=box(14,y,452,50,{fill:'#f7fafc',c:row[2],r:8,w:1.5})+t(28,y+25,row[0],{size:17,b:1,c:row[2]})+t(188,y+25,row[1],{size:16,c:C.ink});
      });
      return F.svg(480,225,s);
    }},
  query: { cards: ['외부 데이터 가져오기'], slide: 'q',
    cap: 'Microsoft Query — 가져올 열 · 조건 · 정렬을 가져올 때 정한다 (다 가져와서 지우는 것이 아니다)',
    draw: function () {
      var s = '';
      /* 원본 accdb */
      s += F.path('M14,34 v44 a36,9 0 0 0 72,0 v-44', { fill: C.purpleL, c: C.purple, w: 1.6 }) +
        '<ellipse cx="50" cy="34" rx="36" ry="9" fill="' + C.purpleL + '" stroke="' + C.purple + '" stroke-width="1.6"/>';
      s += t(50, 64, '판매', { a: 'm', size: 14, b: 1, halo: false }) + t(50, 104, '.accdb', { a: 'm', size: 13, c: C.purple, b: 1 });
      var a = sheet(100, 16, { head: 1, cw: [52, 48, 48], fs: 13, rh: 22,
        rows: [['제품', '지점', '수량'], ['볼트', '서울', '50'], ['너트', '부산', '30'], ['기어', '서울', '80'], ['축', '서울', '20'], ['핀', '부산', '60']],
        fill: { '1,1': 'b', '3,1': 'b', '4,1': 'b' } });
      s += a.s;
      /* Query 세 가지 */
      var x = 268;
      s += box(x, 16, 198, 124, { fill: C.grayL, c: C.line, w: 1.4, r: 6 }) + t(x + 10, 32, 'Microsoft Query', { size: 13, b: 1, halo: false });
      [['열', '제품 · 수량만'], ['조건', '지점 = 서울'], ['정렬', '수량 내림차순']].forEach(function (v, i) {
        var yy = 58 + i * 28;
        s += F.num(x + 18, yy, String(i + 1), { c: C.blue, r: 10, size: 12 }) + t(x + 34, yy, v[0], { size: 14, b: 1, halo: false }) + t(x + 80, yy, v[1], { size: 14, halo: false });
      });
      s += arrow(250, 80, 266, 80, { c: C.ink, w: 1.8, head: 8 });
      s += arrow(x + 99, 142, x + 99, 168, { c: C.ink });
      var b = sheet(x + 30, 172, { cols: ['A', 'B'], cw: [60, 56], fs: 13, rh: 22, rows: [['제품', '수량'], ['기어', '80'], ['볼트', '50'], ['축', '20']], head: 1, fill: { '1,0:3,1': 'g' } });
      s += b.s + t(x + 30, 290, '시트에 «표»로 들어온다', { size: 13, c: C.sub });
      s += t(14, 184, '[데이터] → 가져오기', { size: 13, b: 1, ans: true }) + t(14, 204, '기타 원본 / 레거시', { size: 13, b: 1, ans: true }) +
        t(14, 224, '→ [Microsoft Query]', { size: 13, b: 1, c: C.blue });
      s += t(14, 258, '필요하면 [표 디자인] →', { size: 13, c: C.sub }) + t(14, 278, '[범위로 변환]', { size: 13, c: C.sub });
      return F.svg(480, 304, s);
    } },

  adv: { cards: ['고급 필터 — 조건을 쓰는 자리'], slide: 'q',
    cap: '고급 필터 — 조건을 같은 행에 쓰면 그리고(AND), 다른 행에 쓰면 또는(OR)',
    draw: function () {
      var sh = sheet(14, 14, { head: 1, cw: [56, 56, 56, 50, 50],
        rows: [['이름', '부서', '급여', 'AND', 'OR'], ['김도윤', '영업', '450', '', ''], ['이서준', '기획', '420', '', ''],
               ['박하은', '영업', '300', '', ''], ['최지안', '인사', '380', '', ''], ['정우진', '영업', '400', '', '']],
        fill: { '0,3': 'b', '0,4': 'o' } });
      var s = sh.s;
      [1, 5].forEach(function (r) { s += check(sh.cx(3), sh.cy(r), C.blue); });
      [1, 2, 3, 5].forEach(function (r) { s += check(sh.cx(4), sh.cy(r), C.orange); });
      s += t(sh.right + 10, sh.cy(0), '✓ = 뽑힌 행', { size: 13, c: C.sub });
      var y = 200;
      s += t(14, y - 14, '같은 행 → 그리고(AND)', { size: 15, b: 1, c: C.blue, ans: true });
      var a = sheet(14, y, { head: 1, cw: [64, 66], rows: [['부서', '급여'], ['영업', '>=400']], fill: { '1,0:1,1': 'b' } });
      s += a.s + t(14, a.bottom + 16, '둘 다 맞아야 → 2명', { size: 13, c: C.sub });
      s += t(250, y - 14, '다른 행 → 또는(OR)', { size: 15, b: 1, c: C.orange });
      var o = sheet(250, y, { head: 1, cw: [64, 66], rows: [['부서', '급여'], ['영업', ''], ['', '>=400']], fill: { '1,0': 'o', '2,1': 'o' } });
      s += o.s + t(384, o.cy(1), '하나만', { size: 13, c: C.sub }) + t(384, o.cy(2), '맞아도 → 4명', { size: 13, c: C.sub });
      s += t(14, 306, '조건 범위 · 결과를 낼 첫 셀은 문제가 지정한 자리 그대로', { size: 14, b: 1 });
      return F.svg(480, 322, s);
    } },

  cf: { cards: ['조건부 서식 — 수식으로 정하기'], slide: true,
    cap: '조건부 서식 — 열 앞에만 $ 를 붙여 =AND($D2>=80,$E2>=80) 이면 행 전체가 칠해진다',
    draw: function () {
      var sh = sheet(14, 20, { cols: ['A', 'B', 'C', 'D', 'E'], cw: [66, 50, 50, 66, 66],
        rows: [['이름', '반', '출석', '필기', '실기'], ['김도윤', '1', '20', '85', '90'], ['이서준', '2', '19', '92', '75'], ['박하은', '1', '20', '80', '80'], ['최지안', '2', '18', '70', '88']],
        head: 1, fill: { '1,0:1,4': 'b', '3,0:3,4': 'b' } });
      var s = sh.s + frame(sh, 1, 0, 4, 4, C.green, { dash: '5 4', w: 2 });
      [1, 3].forEach(function (r) { s += check(sh.right + 16, sh.cy(r), C.blue); });
      [2, 4].forEach(function (r) { s += t(sh.right + 16, sh.cy(r), '–', { a: 'm', c: C.sub }); });
      s += t(sh.left + 24, sh.bottom + 16, '① 범위 A2:E5 를 먼저 선택', { size: 13, c: C.green, b: 1 });
      var y = 232;
      s += t(14, y - 20, '② [새 규칙] → 수식을 사용하여 서식을 지정할 셀 결정', { size: 13, b: 1 });
      s += box(14, y - 4, 262, 36, { fill: C.paper, c: C.ink, w: 1.6, r: 6 }) +
        rich(145, y + 15, [['=AND('], ['$D', C.red, 1], ['2', C.blue, 1], ['>=80,'], ['$E', C.red, 1], ['2', C.blue, 1], ['>=80)']], { a: 'm', size: 16 });
      s += rich(290, y + 4, [['$D $E', C.red, 1], [' 열은 고정', C.red]], { size: 14, mono: false });
      s += rich(290, y + 26, [['2', C.blue, 1], [' 행은 따라 내려간다', C.blue]], { size: 14, mono: false });
      s += t(14, 290, '맞지 않는 행에는 아무 일도 일어나지 않는다', { size: 13, c: C.sub });
      return F.svg(480, 308, s);
    } },

  protect: { cards: ['페이지 설정과 보호'], slide: 'q',
    cap: '셀 잠금은 «표시» 일 뿐 — 시트 보호를 해야 비로소 잠긴다',
    draw: function () {
      var s = '', x0 = 150, y0 = 60, cw = 158, ch = 70;
      function lock(x, y, closed, col) {
        return F.path('M' + (x - 7) + ',' + (y - 2) + ' v-7 a7,7 0 0 1 14,0' + (closed ? ' v7' : ' v-2'), { c: col, w: 2.4 }) +
          box(x - 10, y - 2, 20, 16, { fill: col, c: col, w: 1, r: 3 });
      }
      s += t(x0 + cw / 2, 36, '시트 보호 안 함', { a: 'm', size: 14, b: 1, c: C.sub }) + t(x0 + cw * 1.5 + 4, 36, '[검토] → 시트 보호', { a: 'm', size: 14, b: 1, c: C.blue });
      s += t(20, y0 + ch / 2 - 8, '셀 잠금', { size: 14, b: 1 }) + t(20, y0 + ch / 2 + 12, '켬 (기본값)', { size: 13, c: C.sub });
      s += t(20, y0 + ch * 1.5 - 8 + 6, '셀 잠금', { size: 14, b: 1 }) + t(20, y0 + ch * 1.5 + 12 + 6, '해제', { size: 13, c: C.sub });
      var cells = [[0, 0, '고쳐진다', '잠금은 표시일 뿐', C.red, C.redL, false], [0, 1, '못 고친다', '잠김', C.blue, C.blueL, true],
                   [1, 0, '고쳐진다', '', C.sub, C.grayL, false], [1, 1, '고쳐진다', '입력 칸 열어 둠', C.green, C.greenL, false]];
      cells.forEach(function (c) {
        var x = x0 + c[1] * (cw + 8), y = y0 + c[0] * (ch + 6);
        s += box(x, y, cw, ch, { fill: c[5], c: c[4], w: 1.6 }) + lock(x + 22, y + ch / 2 - 2, c[6], c[4]);
        s += t(x + 42, y + (c[3] ? ch / 2 - 10 : ch / 2), c[2], { size: 15, b: 1, c: c[4], halo: false, ans: c[0] === 0 && c[1] === 0 });
        if (c[3]) s += t(x + 42, y + ch / 2 + 12, c[3], { size: 13, halo: false, c: C.ink });
      });
      s += t(14, 232, '① 셀 서식 [보호] 탭 — 잠금 · 숨김 표시   ② [검토] → [시트 보호]', { size: 13, b: 1 });
      s += t(14, 256, '«암호는 지정하지 마시오» 이면 정말로 비워 둔다', { size: 13, c: C.sub });
      return F.svg(480, 274, s);
    } },

  /* ─────────── Ⅱ. 사용자 지정 서식 ─────────── */
  fourzone: { cards: ['세미콜론 네 구역'], slide: 'q',
    cap: '사용자 지정 서식 — 양수 ; 음수 ; 0값 ; 텍스트 네 구역 (교재의 예)',
    draw: function () {
      var Z = [['#,##0', '양수', '1234', '1,234', C.blue, C.blueL], ['[빨강]-#,##0', '음수', '-1234', '-1,234', C.red, C.redL],
               ['0.00', '0값', '0', '0.00', C.sub, C.grayL], ['@"님"', '텍스트', '홍길동', '홍길동님', C.green, C.greenL]];
      var s = '', W = [96, 128, 70, 90], x = 20;
      Z.forEach(function (z, i) {
        s += box(x, 24, W[i], 36, { fill: z[5], c: z[4], w: 1.6, r: 4 }) + mono(x + W[i] / 2, 43, z[0], { a: 'm', size: 15, b: 1, c: z[4] });
        s += t(x + W[i] / 2, 76, z[1], { a: 'm', size: 14, b: 1, c: z[4], ans: true });
        s += mono(x + W[i] / 2, 118, z[2], { a: 'm', size: 15 });
        s += arrow(x + W[i] / 2, 130, x + W[i] / 2, 150, { c: C.sub, w: 1.4, head: 7 });
        s += box(x + 4, 154, W[i] - 8, 30, { fill: C.paper, c: C.ink, w: 1.2, r: 0 }) + t(x + W[i] - 10, 169, z[3], { a: 'e', size: 15, b: 1, c: i === 1 ? C.red : C.ink, halo: false });
        if (i < 3) s += t(x + W[i] + 7, 43, ';', { a: 'm', size: 24, b: 1 });
        x += W[i] + 14;
      });
      s += t(20, 100, '넣은 값', { size: 13, c: C.sub }) ;
      s += t(20, 206, '조건 · 글꼴 색은 [대괄호] 안에 — [빨강] · [>100]', { size: 14, b: 1 });
      s += t(20, 232, '값 자체는 그대로, 보이는 모습만 바뀐다', { size: 13, c: C.sub });
      return F.svg(480, 250, s);
    } },

  zerohash: { cards: ['0 과 # 은 무엇이 다른가'], slide: 'q',
    cap: '0 은 빈 자리를 0 으로 채우고, # 은 의미 없는 0 을 보이지 않는다',
    draw: function () {
      var sh = sheet(14, 30, { cw: [90, 110, 110, 110], rh: 34, fs: 15,
        rows: [['넣은 값', '#,###', '#,##0', '0.00'], ['0', '', '0', '0.00'], ['7', '7', '7', '7.00'], ['1234', '1,234', '1,234', '1234.00']],
        head: 1, fill: { '1,1': 'r', '1,2': 'g' }, bold: { '0,1:0,3': 1 } });
      var s = sh.s;
      s += t(sh.cx(1), sh.bottom + 20, '↑ 0 이 안 보인다 (빈칸)', { a: 'm', size: 14, b: 1, c: C.red, ans: true });
      s += t(sh.cx(2) + 30, sh.bottom + 46, '↑ 0 이 보인다', { a: 'm', size: 14, b: 1, c: C.green });
      s += t(14, 258, '@ 는 문자가 놓일 자리 — @"님" → 홍길동님', { size: 14, b: 1 });
      return F.svg(480, 276, s);
    } },

  datecode: { cards: ['날짜와 요일 코드'], slide: 'q',
    cap: '날짜 코드 — 같은 글자를 늘려 쓸수록 길게 나온다 (2026-03-18 수요일로)',
    draw: function () {
      var s = t(14, 22, '셀 값: 2026-03-18', { size: 15, b: 1 }) + t(210, 22, '(수요일)', { size: 14, c: C.sub });
      function stair(x, y, rows, col, fill, title) {
        var o = t(x, y, title, { size: 14, b: 1, c: col });
        rows.forEach(function (r, i) {
          var yy = y + 20 + i * 32;
          o += mono(x, yy + 13, r[0], { size: 15, b: 1, c: col }) + arrow(x + 50, yy + 13, x + 66, yy + 13, { c: C.sub, w: 1.2, head: 6 }) +
            box(x + 70, yy, r[2], 26, { fill: fill, c: col, w: 1.2, r: 3 }) + t(x + 78, yy + 13.5, r[1], { size: 14, b: 1, halo: false, ans: r[3] });
        });
        return o;
      }
      s += stair(14, 48, [['m', '3', 30], ['mm', '03', 38], ['mmm', 'Mar', 48], ['mmmm', 'March', 66]], C.blue, C.blueL, '월');
      s += stair(250, 48, [['d', '18', 34], ['dd', '18', 34], ['yyyy', '2026', 52]], C.sub, C.grayL, '일 · 연');
      s += hdiv(206);
      s += stair(14, 222, [['ddd', 'Wed', 48], ['dddd', 'Wednesday', 108]], C.purple, C.purpleL, '요일 — 영문');
      s += stair(250, 222, [['aaa', '수', 30, true], ['aaaa', '수요일', 64]], C.green, C.greenL, '요일 — 한글');
      return F.svg(480, 314, s);
    } },

  /* ─────────── Ⅲ. 계산작업 ─────────── */
  if: { cards: ['IF — 조건 하나로 갈라지기'], slide: 'q',
    cap: 'IF + AND — 세 과목이 모두 70 이상일 때만 «우수», 아니면 공백 문자 ""',
    draw: function () {
      var s = fxbar(14, 12, 452, '=IF(AND(C3>=70,D3>=70,E3>=70),"우수","")', { cell: 'F3', size: 13, ans: true });
      var sh = sheet(14, 56, { cols: ['B', 'C', 'D', 'E', 'F'], r0: 2, cw: [70, 56, 56, 56, 70],
        rows: [['이름', '국어', '영어', '수학', '평가'], ['김도윤', '75', '80', '90', '우수'], ['이서준', '70', '65', '88', ''], ['박하은', '90', '70', '70', '우수']],
        head: 1, fill: { '1,4': 'g', '3,4': 'g', '2,2': 'r' }, tc: { '1,4': C.green, '3,4': C.green, '2,2': C.red }, bold: { '1,4': 1, '3,4': 1, '2,2': 1 } });
      s += sh.s;
      s += F.callout(sh.cx(4) + 20, sh.cy(2), sh.right + 18, sh.cy(2) - 6, '""\n(공백)', { c: C.sub, size: 13 });
      s += t(14, sh.bottom + 22, '이서준 — 영어 65 하나 때문에 «우수» 아님 (AND = 모두)', { size: 14, b: 1, c: C.red });
      s += t(14, sh.bottom + 46, '박하은 — 70 도 «이상» 이라 통과', { size: 14, b: 1, c: C.green });
      s += t(14, sh.bottom + 72, 'OR 로 바꾸면 한 과목만 70 이상이어도 «우수»', { size: 13, c: C.sub });
      return F.svg(480, sh.bottom + 90, s);
    } },

  rankfill: { cards: ['순위와 상 · 하위 — RANK · LARGE · SMALL'], slide: 'q',
    cap: '범위를 $ 로 묶지 않고 아래로 채우면 비교 범위가 함께 밀려 내려가 순위가 틀린다',
    draw: function () {
      var sh = sheet(14, 30, { cols: ['A', 'B'], cw: [62, 50], rh: 24, rows: [['이름', '점수'], ['김한별', '85'], ['이가람', '92'], ['박누리', '78'], ['최다솜', '92'], ['', ''], ['', ''], ['', '']], head: 1 });
      var s = sh.s;
      function panel(x, title, col, rel, res, good) {
        var o = t(x, 20, title, { size: 14, b: 1, c: col });
        for (var k = 0; k < 4; k++) {
          var r1 = rel ? 1 + k : 1, r2 = r1 + 3, bx = x + 8 + k * 38;
          o += box(bx, sh.y(r1) + 2, 22, sh.y(r2) + sh.rh - sh.y(r1) - 4, { fill: col === C.red ? C.redL : C.greenL, c: col, w: 1.4, r: 4 });
          o += F.circle(bx + 11, sh.cy(1 + k), 5, { fill: col, c: col });
          o += t(bx + 11, sh.bottom + 18, res[k], { a: 'm', size: 16, b: 1, c: good[k] ? C.ink : C.red, ans: rel ? false : true });
        }
        return o;
      }
      s += panel(160, '$ 없이 B2:B5', C.red, true, ['3', '1', '2', '1'], [1, 1, 0, 1]);
      s += panel(326, '$B$2:$B$5', C.green, false, ['3', '1', '4', '1'], [1, 1, 1, 1]);
      s += t(160, sh.bottom + 44, '박누리(78) 가 2등?', { size: 13, b: 1, c: C.red }) + t(326, sh.bottom + 44, '제대로 된 순위', { size: 13, b: 1, c: C.green });
      s += t(14, sh.bottom + 72, '● = 그 행의 점수 · 막대 = 그 행 수식이 비교하는 범위', { size: 13, c: C.sub });
      return F.svg(480, sh.bottom + 90, s);
    } },

  sumif: { cards: ['조건이 붙은 집계 — COUNTIF · SUMIF'], slide: 'q',
    cap: 'SUMIF — 조건 범위에서 «1라인» 을 찾고, 같은 행의 합계 범위 값만 더한다',
    draw: function () {
      var sh = sheet(14, 50, { cols: ['A', 'B', 'C'], cw: [66, 70, 66], rows: [['라인', '품목', '생산량'], ['1라인', '기어', '120'], ['2라인', '축', '90'], ['1라인', '베어링', '150'], ['3라인', '기어', '80'], ['1라인', '축', '110']],
        head: 1, fill: { '1,0': 'b', '3,0': 'b', '5,0': 'b', '1,2': 'g', '3,2': 'g', '5,2': 'g' } });
      var s = fxbar(14, 10, 452, [['=SUMIF('], ['A2:A6', C.blue, 1], [',"1라인",'], ['C2:C6', C.green, 1], [')']], { size: 15 }) + sh.s;
      s += frame(sh, 1, 0, 5, 0, C.blue) + frame(sh, 1, 2, 5, 2, C.green);
      var x = 256;
      s += t(x, 78, '① 조건 범위', { size: 15, b: 1, c: C.blue }) + t(x, 100, '여기서 «1라인» 을 찾는다', { size: 14, c: C.sub });
      s += t(x, 136, '② 합계 범위', { size: 15, b: 1, c: C.green }) + t(x, 158, '같은 행의 값을 더한다', { size: 14, c: C.sub });
      s += box(x, 180, 200, 40, { fill: C.greenL, c: C.green, w: 1.6 }) + t(x + 100, 200, 'SUMIF → 380', { a: 'm', size: 16, b: 1, halo: false });
      s += t(14, 252, 'COUNTIF(A2:A6,"1라인") → 3  (개수는 범위 하나)', { size: 14, b: 1, c: C.blue, ans: true });
      return F.svg(480, 270, s);
    } },

  vlookup: { cards: ['표에서 찾아오기 — VLOOKUP · INDEX · MATCH'], slide: 'q',
    cap: 'VLOOKUP — 범위의 첫 열에서 찾고, 그 행에서 범위 안 세 번째 열의 값을 가져온다',
    draw: function () {
      var s = fxbar(14, 8, 452, '=VLOOKUP(E2,$A$2:$C$5,3,0)', { cell: 'F2', size: 14 });
      s += box(38, 46, 64, 28, { fill: C.yellowL, c: C.orange, w: 1.6, r: 4 }) + mono(70, 60.5, 'B-03', { a: 'm', size: 15, b: 1 });
      s += t(110, 60, '← 찾을 값 (E2)', { size: 13, c: C.orange, b: 1 });
      var sh = sheet(14, 90, { cols: ['A', 'B', 'C'], cw: [64, 80, 64],
        rows: [['코드', '부품명', '단가'], ['B-01', '볼트', '120'], ['B-02', '너트', '60'], ['B-03', '와셔', '85'], ['B-04', '핀', '40']],
        head: 1, fill: { '3,0': 'b', '3,1': 'h', '3,2': 'g' }, bold: { '3,0:3,2': 1 } });
      s += sh.s + frame(sh, 1, 0, 4, 2, C.ink, { dash: '5 4', w: 1.8 });
      s += arrow(sh.x(0) + 8, 76, sh.x(0) + 8, sh.cy(3) + 4, { c: C.blue, w: 2.2, head: 9 });
      ['1열', '2열', '3열'].forEach(function (v, i) { s += t(sh.cx(i), sh.bottom + 14, v, { a: 'm', size: 14, b: 1, c: i === 2 ? C.green : C.sub, ans: i === 2 }); });
      s += arrow(sh.cx(0), sh.bottom + 34, sh.cx(2), sh.bottom + 34, { c: C.green, w: 2 });
      s += F.num(sh.cx(1), sh.bottom + 34, '2', { c: C.green, r: 10, size: 12 });
      s += arrow(sh.right + 2, sh.cy(3), 280, sh.cy(3), { c: C.green, w: 2 });
      var x = 270;
      s += F.num(x + 10, 104, '1', { c: C.blue, r: 10, size: 12 }) + t(x + 26, 104, '첫 열에서 B-03 을 찾고', { size: 14 });
      s += F.num(x + 10, 132, '2', { c: C.green, r: 10, size: 12 }) + t(x + 26, 132, '그 행에서 범위 안 3열로', { size: 14 });
      s += F.num(x + 10, 160, '3', { c: C.green, r: 10, size: 12 }) + t(x + 26, 160, '값을 가져온다', { size: 14 });
      s += box(282, sh.cy(3) - 20, 150, 40, { fill: C.greenL, c: C.green, w: 1.6 }) + t(357, sh.cy(3), 'F2 = 85', { a: 'm', size: 17, b: 1, halo: false });
      s += t(14, 302, '0 = 정확히 일치 · 열 번호는 시트가 아니라 범위 안에서 센다', { size: 14, c: C.sub, b: 1, ans: true });
      return F.svg(480, 320, s);
    } },

  indexmatch: { cards: ['표에서 찾아오기 — VLOOKUP · INDEX · MATCH'],
    cap: 'INDEX + MATCH — 찾는 열(부품)이 첫 열이 아니어도, 왼쪽 열(코드)까지 찾아온다',
    draw: function () {
      var sh = sheet(14, 30, { cols: ['A', 'B', 'C'], cw: [58, 66, 50], rows: [['코드', '부품', '재고'], ['P-11', '기어', '40'], ['P-12', '축', '25'], ['P-13', '볼트', '310'], ['P-14', '베어링', '18']], head: 1,
        fill: { '3,1': 'b', '3,0': 'g' }, bold: { '3,0': 1 } });
      var s = sh.s + frame(sh, 1, 1, 4, 1, C.blue) + frame(sh, 1, 0, 4, 0, C.green);
      ['1', '2', '3', '4'].forEach(function (v, i) { s += t(sh.right + 8, sh.cy(i + 1), v + '번째', { size: 13, c: i === 2 ? C.blue : C.sub, b: i === 2 }); });
      var x = 262;
      s += box(x, 36, 204, 64, { fill: C.blueL, c: C.blue, w: 1.6 });
      s += mono(x + 10, 56, 'MATCH("볼트",B2:B5,0)', { size: 14, b: 1, c: C.blue }) + t(x + 10, 82, '→ 3  (세 번째에 있다)', { size: 15, b: 1, halo: false });
      s += arrow(x + 102, 102, x + 102, 124, { c: C.ink });
      s += box(x, 126, 204, 64, { fill: C.greenL, c: C.green, w: 1.6 });
      s += mono(x + 10, 146, 'INDEX(A2:A5, 3)', { size: 14, b: 1, c: C.green }) + t(x + 10, 172, '→ P-13  (세 번째 칸)', { size: 15, b: 1, halo: false });
      s += hdiv(212);
      s += mono(14, 234, '=INDEX(A2:A5,MATCH("볼트",B2:B5,0))', { size: 14, b: 1 });
      s += t(14, 260, '부품(B열)으로 찾아 왼쪽 코드(A열)를 가져왔다 — VLOOKUP 으로는 안 된다', { size: 13, c: C.sub });
      return F.svg(480, 280, s);
    } },

  /* ─────────── Ⅳ. 계산작업 · 심화 ─────────── */
  replace: { cards: ['글자를 자르고 갈아 끼우기'], slide: 'q',
    cap: '교재 문제 — 사원코드 두 번째 자리에 입사년도 끝 두 글자를 넣고 대문자로 (p05 → P1305)',
    draw: function () {
      var s = '';
      function chars(x, y, arr, cols) {
        var o = '';
        arr.forEach(function (c, i) { o += box(x + i * 34, y, 30, 34, { fill: cols && cols[i] ? cols[i] : C.paper, c: C.line, w: 1.4, r: 4 }) + t(x + i * 34 + 15, y + 17.5, c, { a: 'm', size: 18, b: 1, halo: false }); });
        return o;
      }
      s += t(14, 30, '사원코드', { size: 13, c: C.sub, b: 1 }) + chars(100, 13, ['p', '0', '5']);
      s += t(250, 30, '입사년도', { size: 13, c: C.sub, b: 1 }) + chars(330, 13, ['2', '0', '1', '3'], [0, 0, C.orangeL, C.orangeL]);
      s += line(415, 50, 415, 62, { c: C.orange, w: 1.4 }) + t(466, 76, 'RIGHT(B2,2) → "13"', { a: 'e', size: 14, b: 1, c: C.orange });
      s += arrow(118, 52, 118, 96, { c: C.blue, w: 1.8 }) + t(128, 76, '2번째 자리에 끼운다', { size: 13, c: C.blue, b: 1 });
      s += t(14, 118, 'REPLACE', { size: 13, c: C.blue, b: 1 }) + chars(100, 101, ['p', '1', '3', '0', '5'], [0, C.orangeL, C.orangeL, 0, 0]);
      s += arrow(185, 138, 185, 170, { c: C.green, w: 1.8 }) + t(196, 154, 'UPPER — 대문자로', { size: 13, c: C.green, b: 1 });
      s += t(14, 192, '결과', { size: 13, c: C.green, b: 1 }) + chars(100, 175, ['P', '1', '3', '0', '5'], [C.greenL, C.orangeL, C.orangeL, 0, 0]);
      s += hdiv(228);
      s += mono(14, 250, '=UPPER(REPLACE(A2,2,0,RIGHT(B2,2)))', { size: 15, b: 1, ans: true });
      s += t(14, 276, 'MID 는 꺼내 오고, REPLACE 는 정해진 자리를 갈아 끼운다', { size: 13, c: C.sub });
      return F.svg(480, 294, s);
    } },

  fv: { cards: ['날짜 함수와 재무 함수 FV'], slide: 'q',
    cap: 'FV — 정기적으로 넣은 돈의 미래 가치. rate 와 nper 는 같은 단위(월)로 맞춘다 (숫자는 예시)',
    draw: function () {
      var s = t(14, 22, '연이율 6% · 매월 말 10만 원 · 2년', { size: 15, b: 1 });
      for (var i = 0; i < 12; i++) {
        var x = 30 + i * 26;
        s += box(x, 50, 20, 20, { fill: C.blueL, c: C.blue, w: 1.2, r: 3 }) + arrow(x + 10, 72, x + 10, 94, { c: C.blue, w: 1.2, head: 6 });
      }
      s += t(352, 60, '… 24번', { size: 14, b: 1, c: C.blue });
      s += box(24, 98, 330, 34, { fill: C.greenL, c: C.green, w: 1.6, r: 6 }) + t(189, 115.5, '이자가 붙으며 쌓인다', { a: 'm', size: 14, b: 1, halo: false });
      s += arrow(356, 115, 384, 115, { c: C.green });
      s += box(388, 94, 78, 42, { fill: C.green, c: C.green, r: 8, w: 1 }) + t(427, 108, '미래 가치', { a: 'm', size: 13, b: 1, c: '#fff', halo: false }) + t(427, 125, '약 254만', { a: 'm', size: 13, b: 1, c: '#fff', halo: false });
      s += hdiv(152);
      s += mono(14, 176, '=FV(6%/12, 2*12, -100000)', { size: 16, b: 1 });
      var R = [['rate', '기간별 이율', '연이율 ÷ 12 (월납)', C.red], ['nper', '총 납입 횟수', '2년 × 12 = 24', C.red], ['pmt', '정기 적립액', '매월 넣는 돈', C.ink], ['[pv] [type]', '생략 가능', '빼면 0', C.sub]];
      R.forEach(function (r, k) {
        var y = 206 + k * 26;
        s += mono(14, y, r[0], { size: 14, b: 1, c: r[3] }) + t(120, y, r[1], { size: 14, b: 1 }) + t(240, y, r[2], { size: 14, c: C.sub, ans: k === 3 });
      });
      return F.svg(480, 306, s);
    } },

  dfunc: { cards: ['조건을 표로 주는 데이터베이스 함수'], slide: 'q',
    cap: '교재 보기 =DCOUNTA(A2:F11,5,E13:E14) — 5 는 목록의 다섯 번째 필드, 조건은 시트 위의 표',
    draw: function () {
      var cols = ['A', 'B', 'C', 'D', 'E', 'F'], cw = [54, 56, 54, 64, 64, 54];
      var s = fxbar(14, 8, 452, [['=DCOUNTA('], ['A2:F11', C.blue, 1], [','], ['5', C.green, 1], [','], ['E13:E14', C.red, 1], [')']], { size: 15 });
      var a = sheet(14, 48, { cols: cols, cw: cw, r0: 2, rh: 24, fs: 13, head: 1,
        rows: [['이름', '부서', '직급', '입사일', '자격증', '급여'], ['김도윤', '생산', '대리', '2019', '기능사', '380'], ['이서준', '품질', '사원', '2023', '', '300']],
        fill: { '0,4:2,4': 'g' } });
      s += a.s;
      [1, 2, 3, 4, 5, 6].forEach(function (n, i) { s += t(a.cx(i), a.bottom + 14, String(n), { a: 'm', size: 13, b: 1, c: n === 5 ? C.green : C.sub, ans: n === 5 }); });
      s += t(a.cx(2), a.bottom + 34, '⋮  (11행까지)', { a: 'm', size: 14, c: C.sub });
      s += frame(a, 0, 0, 2, 5, C.blue, { w: 2 });
      var b = sheet(14, a.bottom + 50, { cols: cols, cw: cw, r0: 13, rh: 24, fs: 13, rows: [['', '', '', '', '부서', ''], ['', '', '', '', '생산', '']], fill: { '0,4:1,4': 'r' }, bold: { '0,4': 1 } });
      s += b.s + frame(b, 0, 4, 1, 4, C.red, { w: 2 });
      s += t(14, b.bottom + 22, '→ 부서가 «생산» 인 행 가운데 자격증 칸이 비어 있지 않은 수', { size: 13, b: 1 });
      s += t(14, b.bottom + 44, '조건 표는 고급 필터와 같은 규칙 — 같은 행이면 AND, 다른 행이면 OR', { size: 13, c: C.sub });
      return F.svg(480, b.bottom + 62, s);
    } },

  arraymul: { cards: ['배열수식 — 한꺼번에 계산하기'], slide: 'q',
    cap: '배열수식 — 조건을 괄호로 묶으면 참 1 · 거짓 0 이 되고, 곱하면 조건에 맞는 값만 남는다',
    draw: function () {
      var dept = ['영업', '기획', '영업', '인사', '영업'], amt = [120, 90, 150, 80, 110], s = '';
      var X = [20, 110, 196, 262, 350], y0 = 56, rh = 30;
      s += t(X[0], 30, 'B열 부서', { size: 13, b: 1, c: C.sub }) + t(X[1] - 4, 30, '(B="영업")', { size: 13, b: 1, c: C.blue }) +
        t(X[2] + 6, 30, '×', { size: 13, b: 1 }) + t(X[3], 30, 'C열 금액', { size: 13, b: 1, c: C.sub }) + t(X[4], 30, '곱한 값', { size: 13, b: 1, c: C.green });
      dept.forEach(function (d, i) {
        var y = y0 + i * rh, on = d === '영업';
        s += box(X[0], y - 12, 70, 24, { fill: on ? C.blueL : C.paper, c: C.line, w: 1, r: 0, label: d, size: 14, b: 0 });
        s += t(X[1] + 30, y, on ? 'TRUE → 1' : 'FALSE → 0', { a: 'm', size: 13, b: 1, c: on ? C.blue : C.sub });
        s += t(X[2] + 10, y, '×', { a: 'm', size: 15, c: C.sub });
        s += box(X[3], y - 12, 60, 24, { fill: C.paper, c: C.line, w: 1, r: 0, label: String(amt[i]), size: 14, b: 0 });
        s += t(X[3] + 72, y, '=', { a: 'm', size: 15, c: C.sub });
        s += box(X[4], y - 12, 60, 24, { fill: on ? C.greenL : C.grayL, c: on ? C.green : C.line, w: 1, r: 0, label: String(on ? amt[i] : 0), size: 14, b: on ? 1 : 0, lc: on ? C.ink : C.sub });
      });
      s += F.route([[X[4] + 66, y0 - 10], [X[4] + 80, y0 - 10], [X[4] + 80, y0 + 4 * rh + 10], [X[4] + 66, y0 + 4 * rh + 10]], { c: C.green, w: 1.6, head: 7 });
      s += t(X[4] + 88, y0 + 2 * rh - 10, 'SUM', { size: 13, b: 1, c: C.green }) + t(X[4] + 88, y0 + 2 * rh + 10, '380', { size: 16, b: 1, c: C.green });
      s += hdiv(214);
      s += mono(14, 236, '{=SUM((B2:B6="영업")*C2:C6)}', { size: 15, b: 1 }) + t(330, 236, '합계 380', { size: 14, c: C.sub });
      s += mono(14, 262, '{=SUM((B2:B6="영업")*1)}', { size: 15, b: 1 }) + t(330, 262, '개수 3', { size: 14, c: C.sub });
      s += t(14, 290, '기존 배열 방식은 Ctrl + Shift + Enter → { }', { size: 14, b: 1, c: C.red, ans: true });
      return F.svg(480, 308, s);
    } },

  udf: { cards: ['사용자 정의 함수 — 없는 함수를 만든다'], slide: 'q',
    cap: '사용자 정의 함수 — VBA 에서 Function 으로 만들고, 시트에서 보통 함수처럼 부른다 (숫자는 예시)',
    draw: function () {
      var s = box(14, 14, 452, 112, { fill: '#1e293b', c: '#1e293b', r: 8 });
      s += t(26, 32, 'Visual Basic — Module1', { size: 13, c: '#94a3b8', halo: false });
      var L = [['Public Function ', '#93c5fd'], ['fn실지급액(기본급, 상여금)', '#f8fafc']];
      s += rich(26, 58, L, { size: 14 });
      s += rich(46, 82, [['fn실지급액', '#fde68a'], [' = (기본급 + 상여금) * (1 - 0.07)', '#f8fafc']], { size: 14 });
      s += rich(26, 106, [['End Function', '#93c5fd', 1]], { size: 14 });
      s += t(14, 146, '● 결과는 함수 이름(fn실지급액)에 대입한다', { size: 13, b: 1, c: C.orange });
      s += t(14, 170, '● Function 으로 열었으면 End Function 으로 닫는다', { size: 13, b: 1, c: C.red, ans: true });
      var sh = sheet(14, 190, { cols: ['A', 'B', 'C', 'D'], cw: [66, 60, 60, 80], rows: [['이름', '기본급', '상여금', '실지급액'], ['김도윤', '300', '100', '372']], head: 1, fill: { '1,3': 'g' }, bold: { '1,3': 1 }, sel: [1, 3] });
      s += sh.s + fxbar(14, sh.bottom + 10, 452, '=fn실지급액(B2,C2)', { cell: 'D2', size: 15 });
      s += t(310, sh.cy(1), '(300+100)×0.93', { size: 13, c: C.sub });
      return F.svg(480, sh.bottom + 52, s);
    } },

  /* ─────────── Ⅴ. 분석작업 ─────────── */
  sortorder: { cards: ['정렬 — 순서에도 규칙이 있다'], slide: 'q',
    cap: '섞여 있을 때의 정렬 순서 — 공백 셀은 오름차순이든 내림차순이든 늘 맨 끝',
    draw: function () {
      var up = ['숫자', '특수문자', '영문', '한글', '논리값', '오류값'], s = '';
      function row(y, arr, title, col) {
        var o = t(14, y - 22, title, { size: 14, b: 1, c: col });
        arr.forEach(function (v, i) {
          var x = 14 + i * 64;
          o += box(x, y - 14, 56, 30, { fill: C.grayL, c: C.line, w: 1.2, r: 6 }) + t(x + 28, y + 1, v, { a: 'm', size: 13, b: 1, halo: false });
          o += t(x + 60, y + 1, '›', { a: 'm', size: 16, b: 1, c: C.sub });
        });
        o += box(14 + 6 * 64, y - 14, 72, 30, { fill: C.redL, c: C.red, w: 1.6, r: 6 }) + t(14 + 6 * 64 + 36, y + 1, '공백 셀', { a: 'm', size: 13, b: 1, c: C.red, halo: false, ans: true });
        return o;
      }
      s += row(60, up, '오름차순 ▲  (0→9 · ㄱ→ㅎ · A→Z)', C.blue);
      s += row(140, up.slice().reverse(), '내림차순 ▼  (그 반대)', C.purple);
      s += F.path('M' + (14 + 6 * 64 + 36) + ',78 V108', { c: C.red, w: 2, dash: '4 3' });
      s += t(14, 190, '공백만 방향을 따르지 않고 늘 맨 끝에 남는다', { size: 14, b: 1, c: C.red, ans: true });
      s += t(14, 216, '[데이터] → [정렬 및 필터] → [정렬] — 기준을 여러 개 줄 수 있다', { size: 13, c: C.sub });
      return F.svg(480, 234, s);
    } },

  subtotal: { cards: ['부분합 — 정렬이 먼저다'], slide: true,
    cap: '부분합 — 그룹 기준(라인)으로 먼저 정렬하면, 그룹마다 요약 행이 한 번씩 끼워진다',
    draw: function () {
      var a = sheet(14, 44, { head: 1, cw: [58, 52], rows: [['라인', '생산'], ['2라인', '90'], ['1라인', '120'], ['2라인', '60'], ['1라인', '80']] });
      var s = t(14, 24, '① 라인으로 정렬', { size: 14, b: 1, c: C.blue }) + a.s;
      var b = sheet(14, 196, { head: 1, cw: [58, 52], rows: [['라인', '생산'], ['1라인', '120'], ['1라인', '80'], ['2라인', '90'], ['2라인', '60']], fill: { '1,0:2,1': 'b', '3,0:4,1': 'p' } });
      s += arrow(69, a.bottom + 6, 69, 188, { c: C.blue, w: 2 }) + b.s;
      s += divider(150, 20, 340);
      /* 부분합 결과 */
      var x = 204;
      s += t(170, 24, '② [데이터]-[부분합] — 합계', { size: 14, b: 1, c: C.green });
      var c = sheet(x, 44, { head: 1, cw: [98, 56], rows: [['라인', '생산'], ['1라인', '120'], ['1라인', '80'], ['1라인 요약', '200'], ['2라인', '90'], ['2라인', '60'], ['2라인 요약', '150'], ['총합계', '350']],
        fill: { '3,0:3,1': 'g', '6,0:6,1': 'g', '7,0:7,1': 'o' }, bold: { '3,0:3,1': 1, '6,0:6,1': 1, '7,0:7,1': 1 } });
      s += c.s;
      ['1', '2', '3'].forEach(function (v, i) { s += box(172 + i * 0, 60 + i * 30, 22, 22, { fill: C.grayL, c: C.line, w: 1.2, r: 3, label: v, size: 13 }); });
      s += t(172, 160, '요약', { size: 13, c: C.sub }) + t(172, 178, '단추', { size: 13, c: C.sub });
      s += t(170, 318, '정렬을 빼먹으면 1라인 요약이 여러 번 생긴다', { size: 13, b: 1, c: C.red });
      return F.svg(480, 336, s);
    } },

  pivot: { cards: ['피벗 테이블 — 요약해서 보기'], slide: 'q',
    cap: '피벗 테이블 — 필드를 행 · 열 · 값 영역에 끌어다 놓으면 요약표가 된다',
    draw: function () {
      var a = sheet(14, 34, { head: 1, cw: [50, 40, 48], rows: [['라인', '월', '생산'], ['1라인', '9월', '120'], ['2라인', '9월', '90'], ['1라인', '10월', '150'], ['2라인', '10월', '80'], ['1라인', '9월', '30']], fs: 13 });
      var s = t(14, 18, '원본', { size: 14, b: 1 }) + a.s;
      var x = 180, A = [['필터', '', C.sub], ['열', '월', C.purple], ['행', '라인', C.blue], ['값', '합계:생산', C.green]];
      s += t(x, 18, '필드를 끌어다 놓는 곳', { size: 13, b: 1, c: C.sub });
      A.forEach(function (v, i) {
        var bx = x + (i % 2) * 144, by = 34 + Math.floor(i / 2) * 64;
        s += box(bx, by, 136, 54, { fill: C.paper, c: v[2], w: 1.6 }) + t(bx + 8, by + 14, v[0], { size: 13, b: 1, c: v[2], halo: false, ans: i === 3 });
        if (v[1]) s += pill(bx + 12, by + 22, 112, v[1], v[2], { h: 26, size: 13 });
      });
      s += arrow(240, 170, 240, 188, { c: C.ink });
      var p = sheet(160, 194, { cw: [96, 64, 64, 64], rows: [['합계:생산', '9월', '10월', '총합계'], ['1라인', '150', '150', '300'], ['2라인', '90', '80', '170'], ['총합계', '240', '230', '470']],
        fill: { '0,1:0,2': 'p', '1,0:2,0': 'b', '1,1:2,2': 'g', '0,0': 'h', '0,3': 'h', '3,0:3,3': 'h' }, bold: { '0,0:0,3': 1, '3,0:3,3': 1, '1,3:2,3': 1 }, fs: 14 });
      s += p.s;
      s += t(14, 250, '원본을 고치면', { size: 13, c: C.red, b: 1 }) + t(14, 270, '[새로 고침] 해야', { size: 13, c: C.red, b: 1 }) + t(14, 290, '반영된다', { size: 13, c: C.red, b: 1 });
      return F.svg(480, 310, s);
    } },

  goalseek: { cards: ['목표값 찾기 — 거꾸로 가는 계산'], slide: true,
    cap: '목표값 찾기 — 결과(평균 78)를 정해 두고, 그렇게 되는 입력값을 거꾸로 찾는다',
    draw: function () {
      var a = sheet(14, 40, { cols: ['A', 'B'], cw: [72, 60], rows: [['1회', '70'], ['2회', '80'], ['3회', '60'], ['평균', '70']], fill: { '2,1': 'o', '3,1': 'b' } });
      var s = t(14, 22, '찾기 전', { size: 14, b: 1 }) + a.s;
      /* 대화상자 */
      var x = 186, y = 26;
      s += box(x, y, 140, 132, { fill: C.grayL, c: C.line, w: 1.4, r: 6 }) + t(x + 10, y + 16, '목표값 찾기', { size: 13, b: 1, halo: false });
      var R = [['수식 셀', 'B4', C.blue], ['찾는 값', '78', C.green], ['값을 바꿀 셀', 'B3', C.orange]];
      R.forEach(function (r, i) {
        var yy = y + 40 + i * 32;
        s += t(x + 10, yy, r[0], { size: 13, halo: false, c: r[2], b: 1, ans: i === 0 }) + box(x + 88, yy - 11, 44, 22, { fill: C.paper, c: r[2], w: 1.4, r: 3 }) + mono(x + 110, yy, r[1], { a: 'm', size: 13, b: 1 });
      });
      var b = sheet(354, 40, { cols: ['A', 'B'], hw: 20, cw: [44, 50], rows: [['1회', '70'], ['2회', '80'], ['3회', '84'], ['평균', '78']], fill: { '2,1': 'o', '3,1': 'g' }, bold: { '2,1': 1, '3,1': 1 } });
      s += t(354, 22, '찾은 뒤', { size: 14, b: 1, c: C.green }) + b.s;
      s += arrow(328, 92, 350, 92, { c: C.ink });
      s += t(14, 190, '수식 셀 B4 = AVERAGE(B1:B3) — 반드시 수식이 든 칸', { size: 14, c: C.blue, b: 1, ans: true });
      s += t(14, 214, '값을 바꿀 셀 B3 — 수식이 아닌 값이 든 칸 하나', { size: 14, c: C.orange, b: 1 });
      s += t(14, 242, '시나리오는 여러 가정을 저장해 두고 요약 보고서로 견준다', { size: 13, c: C.sub });
      return F.svg(480, 260, s);
    } },

  macrorec: { cards: ['매크로 — 해 둔 일을 다시 시키기'], slide: 'q',
    cap: '매크로 기록 — [기록]과 [기록 중지] 사이에 한 동작이 전부 그대로 저장된다',
    draw: function () {
      var s = '', y = 96;
      s += box(14, y - 22, 80, 44, { fill: C.redL, c: C.red, w: 1.6, r: 22 }) + F.circle(34, y, 7, { fill: C.red, c: C.red }) + t(48, y, '기록', { size: 14, b: 1, c: C.red, halo: false });
      ['A1:D1 선택', '굵게', '채우기 색'].forEach(function (v, i) {
        var x = 104 + i * 82;
        s += box(x, y - 20, 76, 40, { fill: C.blueL, c: C.blue, w: 1.4, r: 6 }) + t(x + 38, y, v, { a: 'm', size: 13, b: 1, halo: false });
      });
      s += box(350, y - 22, 58, 44, { fill: C.ink, c: C.ink, w: 1.6, r: 6 }) + box(358, y - 6, 12, 12, { fill: C.paper, c: C.paper, r: 1, w: 1 }) + t(376, y, '중지', { size: 13, b: 1, c: C.paper, halo: false });
      s += box(414, y - 20, 54, 40, { fill: C.grayL, c: C.line, w: 1.4, r: 6 }) + t(441, y, '열 너비', { a: 'm', size: 13, halo: false, c: C.sub });
      s += t(441, y + 36, '저장 안 됨', { a: 'm', size: 13, c: C.sub });
      s += line(104, 56, 344, 56, { c: C.blue, w: 2 }) + line(104, 50, 104, 62, { c: C.blue, w: 2 }) + line(344, 50, 344, 62, { c: C.blue, w: 2 });
      s += t(224, 38, '이 사이가 매크로에 저장된다', { a: 'm', size: 14, b: 1, c: C.blue });
      s += hdiv(150);
      s += box(14, 164, 452, 44, { fill: C.redL, c: C.red, w: 1.4 });
      s += t(26, 186, '[기록 중지]를 잊으면 뒤의 동작까지 들어간다', { size: 14, b: 1, c: C.red, halo: false, ans: true });
      s += t(14, 232, '이름 첫 글자는 문자 · 공백 없이 · 바로 가기 키 Ctrl+영문 소문자', { size: 13, c: C.sub, ans: true });
      s += t(14, 256, '단추: [삽입]-[도형] 그리기 → 오른쪽 단추 [매크로 지정]', { size: 13, c: C.sub });
      return F.svg(480, 274, s);
    } },

  consol: { cards: ['시나리오 · 데이터 표 · 통합'], slide: 'q',
    cap: '통합 — 서식이 같은 표 여러 개를 하나로 모아 합계(평균 · 개수 …)를 낸다',
    draw: function () {
      var s = '', D = [['1반', '80', '70'], ['2반', '90', '60'], ['3반', '70', '80']];
      D.forEach(function (d, i) {
        var sh = sheet(14 + i * 100, 36, { cw: [44, 44], rh: 24, fs: 13, head: 1, rows: [['과목', '점수'], ['국어', d[1]], ['영어', d[2]]] });
        s += t(14 + i * 100, 22, d[0], { size: 14, b: 1 }) + sh.s;
      });
      s += F.route([[150, 118], [150, 150], [206, 150]], { c: C.ink, w: 1.6, head: 8 }) + F.route([[50, 118], [50, 150], [150, 150]], { c: C.ink, w: 1.6, head: 1 }) + F.route([[250, 118], [250, 150], [210, 150]], { c: C.ink, w: 1.6, head: 1 });
      s += box(314, 30, 152, 104, { fill: C.grayL, c: C.line, w: 1.4, r: 6 }) + t(324, 46, '[데이터] → [통합]', { size: 13, b: 1, halo: false });
      s += t(324, 70, '함수: 합계', { size: 13, halo: false }) + t(324, 92, '참조: 세 표를 추가', { size: 13, halo: false }) + t(324, 114, '레이블: 첫 행 · 왼쪽 열', { size: 13, halo: false });
      var r = sheet(150, 164, { cw: [60, 60], rh: 26, head: 1, rows: [['과목', '합계'], ['국어', '240'], ['영어', '210']], fill: { '1,1:2,1': 'g' }, bold: { '1,1:2,1': 1 } });
      s += r.s + t(284, 202, '하나로 모였다', { size: 14, b: 1, c: C.green, ans: true });
      s += hdiv(258);
      s += t(14, 280, '시나리오 — 가정마다 결과 저장 · 데이터 표 — 값을 바꿔 가며 결과를 표로', { size: 13, c: C.sub });
      return F.svg(480, 298, s);
    } },

  /* ─────────── Ⅵ. 기타작업 ─────────── */
  combo: { cards: ['차트 — 두 가지를 한 그림에'], slide: 'q',
    cap: '혼합 차트 — 단위가 아주 다른 달성률(%)을 보조 축으로 보내야 선이 보인다',
    draw: function () {
      var s = '', V = [120, 150, 90], P = [0.95, 1.1, 0.8];
      function chart(x0, title, sec) {
        var o = t(x0 + 100, 20, title, { a: 'm', size: 14, b: 1, c: sec ? C.green : C.red }), oy = 190, H = 140;
        o += line(x0 + 30, oy, x0 + 200, oy, { c: C.ink, w: 1.4 }) + line(x0 + 30, oy - H, x0 + 30, oy, { c: C.ink, w: 1.4 });
        o += t(x0 + 26, oy - H, '150', { a: 'e', size: 13, c: C.sub }) + t(x0 + 26, oy, '0', { a: 'e', size: 13, c: C.sub });
        if (sec) { o += line(x0 + 200, oy - H, x0 + 200, oy, { c: C.orange, w: 1.4 }) + t(x0 + 204, oy - H, '120%', { size: 13, c: C.orange }) + t(x0 + 204, oy, '0%', { size: 13, c: C.orange }); }
        var pts = [];
        V.forEach(function (v, i) {
          var bx = x0 + 44 + i * 52, h = v / 150 * H;
          o += box(bx, oy - h, 30, h, { fill: C.blueL, c: C.blue, w: 1.2, r: 0 });
          pts.push([bx + 15, sec ? oy - P[i] / 1.2 * H : oy - P[i] / 150 * H]);
        });
        o += F.poly(pts, { c: C.orange, w: 2.4 });
        pts.forEach(function (p) { o += F.circle(p[0], p[1], 4, { fill: C.orange, c: C.orange }); });
        return o;
      }
      s += chart(10, '보조 축 없이', false) + chart(250, '보조 축으로', true);
      s += t(20, 210, '달성률이 바닥에 붙는다', { size: 13, b: 1, c: C.red }) + t(260, 210, '두 계열이 다 보인다', { size: 13, b: 1, c: C.green, ans: true });
      s += box(20, 228, 12, 12, { fill: C.blueL, c: C.blue, w: 1, r: 0 }) + t(38, 234, '매출(억 원) — 묶은 세로 막대형', { size: 13 });
      s += line(20, 256, 32, 256, { c: C.orange, w: 2.4 }) + F.circle(26, 256, 4, { fill: C.orange, c: C.orange }) + t(38, 256, '달성률(95% · 110% · 80%) — 표식이 있는 꺾은선형', { size: 13 });
      return F.svg(494, 274, s);   /* 오른쪽 보조 축 「120%」 글자가 잘려 폭을 넓힘 (12-08 검수) */
    } },

  form: { cards: ['프로시저 ① — 폼이 열릴 때'], slide: 'q',
    cap: '교재의 «자료현황» 폼 — 폼이 뜰 때 UserForm_Initialize 가 날짜 · 목록을 채운다',
    draw: function () {
      var s = box(14, 14, 250, 240, { fill: C.grayL, c: C.line, w: 1.6, r: 6 });
      s += box(14, 14, 250, 26, { fill: C.blueL, c: C.blue, w: 1.6, r: 6 }) + t(24, 27, '자료현황', { size: 14, b: 1, halo: false });
      s += t(26, 60, '판매일자', { size: 13, halo: false }) + box(96, 48, 150, 24, { fill: C.paper, c: C.line, w: 1.2, r: 2 }) + t(104, 60, '(오늘 날짜)', { size: 13, c: C.blue, b: 1, halo: false });
      s += t(26, 92, '제품목록', { size: 13, halo: false }) + box(96, 82, 150, 74, { fill: C.paper, c: C.line, w: 1.2, r: 2 });
      ['(i4)', '(i5)', '… (i13)'].forEach(function (v, i) { s += t(104, 96 + i * 22, v, { size: 13, c: C.blue, halo: false }); });
      s += t(26, 178, '결재형태', { size: 13, halo: false }) + box(96, 166, 150, 24, { fill: C.paper, c: C.line, w: 1.2, r: 2 }) + t(104, 178, '현금 …', { size: 13, c: C.blue, b: 1, halo: false }) +
        box(226, 168, 18, 20, { fill: C.grayL, c: C.line, w: 1, r: 2 });
      ['등록', '조회', '종료'].forEach(function (v, i) { s += box(30 + i * 76, 210, 66, 30, { fill: C.paper, c: C.ink, w: 1.4, r: 4, label: v, size: 13 }); });
      var x = 280;
      s += box(x, 14, 186, 34, { fill: C.orangeL, c: C.orange, w: 1.6, r: 6 }) + mono(x + 93, 31, 'UserForm_Initialize', { a: 'm', size: 13, b: 1, c: C.orange, ans: true });
      s += t(x, 64, '폼이 뜰 때 한 번 실행', { size: 13, c: C.sub });
      s += mono(x, 92, 'txt판매일자 = Date', { size: 13, b: 1 }) + line(246, 60, x - 4, 88, { c: C.blue, w: 1.2 });
      s += mono(x, 126, 'lst제품목록.RowSource', { size: 13, b: 1 }) + mono(x + 16, 146, '= "i4:i13"', { size: 13, b: 1 }) + line(246, 118, x - 4, 128, { c: C.blue, w: 1.2 });
      s += mono(x, 180, 'cmb결재형태.AddItem', { size: 13, b: 1 }) + mono(x + 16, 200, '"현금"', { size: 13, b: 1 }) + line(246, 178, x - 4, 182, { c: C.blue, w: 1.2 });
      s += t(x, 236, '폼을 여는 쪽: 자료현황.Show', { size: 13, c: C.sub });
      return F.svg(480, 270, s);
    } },

  nextrow: { cards: ['프로시저 ② — 등록 · 조회 · 종료'], slide: true,
    cap: '마지막 행 다음 = [b3].Row + [b3].CurrentRegion.Rows.Count — 자료가 늘어도 늘 그다음 행에 적힌다',
    draw: function () {
      var sh = sheet(14, 20, { cols: ['A', 'B', 'C', 'D'], cw: [24, 70, 60, 60], r0: 2, rows: [['', '', '', ''], ['', '일자', '제품', '수량'], ['', '09-01', '볼트', '50'], ['', '09-02', '기어', '20'], ['', '09-03', '축', '35'], ['', '', '', ''], ['', '', '', '']],
        fill: { '1,1:1,3': 'h', '5,1:5,3': 'g' }, bold: { '1,1:1,3': 1 } });
      var s = sh.s + frame(sh, 1, 1, 4, 3, C.blue, { w: 2.2, dash: '5 4' });
      s += t(sh.cx(2), sh.cy(5), '여기에 적는다', { a: 'm', size: 13, b: 1, c: C.green });
      var x = 290;
      s += mono(x, 60, '[b3].Row', { size: 14, b: 1, c: C.ink }) + t(x + 110, 60, '→ 3', { size: 15, b: 1 });
      s += mono(x, 94, 'CurrentRegion', { size: 14, b: 1, c: C.blue }) + mono(x, 114, '.Rows.Count', { size: 14, b: 1, c: C.blue }) + t(x + 110, 114, '→ 4', { size: 15, b: 1, c: C.blue });
      s += t(x, 136, '(제목 줄 포함 4줄)', { size: 13, c: C.sub });
      s += line(x, 152, 466, 152, { c: C.ink, w: 1.4 });
      s += t(x, 174, '3 + 4 = 7행', { size: 17, b: 1, c: C.green });
      s += F.callout(sh.right, sh.cy(5), x - 6, 174, '', { c: C.green });
      s += t(14, 238, '행 번호를 20 처럼 손으로 쓰면 자료가 줄거나 늘 때 엉뚱한 곳에 적힌다', { size: 13, c: C.red, b: 1 });
      s += t(14, 262, '금액: Format(Val(수량)*Val(단가), "currency")', { size: 13, c: C.sub });
      return F.svg(480, 280, s);
    } }

  };
})();
