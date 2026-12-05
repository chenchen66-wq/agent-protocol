/* =========================================================
   AGENT PROTOCOL — 交互与匹配算法
   ========================================================= */
(function () {
  'use strict';

  var TOTAL = QUESTIONS.length;
  var STATE = { idx: 0, answers: new Array(TOTAL).fill(null), scores: null, ranked: null, busy: false, haoyi: null, skipHaoyi: false };

  function el(id) { return document.getElementById(id); }

  /* ---------------- 屏幕切换 ---------------- */
  function showScreen(name) {
    ['screenIntro', 'screenQuiz', 'screenResult'].forEach(function (id) {
      var node = el(id);
      if (node) node.classList.toggle('is-active', id === name);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- 首页轮播特工名 ---------------- */
  var cycleTimer = null;
  function startCycle() {
    var nameNode = el('cycleName');
    var roleNode = el('cycleRole');
    if (!nameNode) return;
    var i = 0;
    stopCycle();
    cycleTimer = setInterval(function () {
      i = (i + 1) % AGENTS.length;
      var a = AGENTS[i];
      nameNode.textContent = a.name;
      roleNode.textContent = ROLES[a.role].en;
      roleNode.style.color = ROLES[a.role].color;
      nameNode.classList.remove('pulse');
      void nameNode.offsetWidth;
      nameNode.classList.add('pulse');
    }, 1200);
  }
  function stopCycle() {
    if (cycleTimer) { clearInterval(cycleTimer); cycleTimer = null; }
  }

  /* ---------------- 进度条 ---------------- */
  function buildSegments() {
    var bar = el('segBar');
    bar.innerHTML = '';
    bar.style.gridTemplateColumns = 'repeat(' + TOTAL + ', 1fr)';
    for (var i = 0; i < TOTAL; i++) {
      var s = document.createElement('span');
      s.className = 'seg';
      bar.appendChild(s);
    }
  }
  function updateSegments() {
    var segs = el('segBar').children;
    for (var i = 0; i < segs.length; i++) {
      segs[i].className = 'seg' +
        (STATE.answers[i] !== null ? ' done' : '') +
        (i === STATE.idx ? ' cur' : '');
    }
  }

  /* ---------------- 题目渲染 ---------------- */
  function renderOptions(q, selected) {
    var html = q.options.map(function (o, i) {
      var isHaoyi = o.hy !== undefined;
      var strong = isHaoyi ? o.hy >= 2 : Math.abs(o.v) === 1;
      var tag = isHaoyi
        ? '瘤子 · ' + (o.hy === 3 ? '高' : (o.hy === 2 ? '较高' : (o.hy === 1 ? '中' : '低')))
        : ((o.v < 0 ? 'A' : 'B') + ' · ' + (strong ? '强' : '偏'));
      var meter;
      if (isHaoyi) {
        meter = '<span class="opt-meter opt-meter-3">';
        for (var m = 0; m < 3; m++) meter += '<i class="' + (m < o.hy ? 'on' : '') + '"></i>';
        meter += '</span>';
      } else {
        meter = '<span class="opt-meter' + (strong ? ' is-full' : '') + '"><i></i><i></i></span>';
      }
      return '<button class="option' + (selected === i ? ' selected' : '') + '" type="button" data-idx="' + i + '">' +
        '<span class="opt-key">' + (i + 1) + '</span>' +
        '<span class="opt-body">' +
          '<span class="opt-tag">' + tag + '</span>' +
          '<span class="opt-text">' + o.t + '</span>' +
        '</span>' +
        meter +
      '</button>';
    }).join('');

    if (q.axis === 'haoyi') {
      html += '<button class="option option-skip" type="button" data-skip="1">' +
        '<span class="opt-key">5</span>' +
        '<span class="opt-body">' +
          '<span class="opt-tag">选做</span>' +
          '<span class="opt-text">不做这 3 题，直接看结果（不生成瘤子程度）。</span>' +
        '</span>' +
      '</button>';
    }

    el('options').innerHTML = html;
    Array.prototype.forEach.call(el('options').children, function (btn) {
      btn.addEventListener('click', function () {
        if (btn.getAttribute('data-skip')) skipHaoyi();
        else answer(parseInt(btn.getAttribute('data-idx'), 10));
      });
    });
  }

  function renderQuestion() {
    var q = QUESTIONS[STATE.idx];
    var ax = AXIS_MAP[q.axis];

    el('qCounterNum').textContent = String(STATE.idx + 1).padStart(2, '0');
    el('qCounterTotal').textContent = String(TOTAL).padStart(2, '0');
    el('qAxisTag').textContent = ax ? (ax.name + ' // ' + ax.en) : '瘤子程度 // TOXICITY';
    el('qAxisPoles').textContent = ax ? (ax.neg.label + '  ／  ' + ax.pos.label) : '团队 ／ 自我';
    el('sceneText').textContent = q.scene;
    el('btnBack').disabled = STATE.idx === 0;
    el('btnBack').classList.toggle('is-disabled', STATE.idx === 0);

    renderOptions(q, STATE.answers[STATE.idx]);

    var card = el('qCard');
    card.classList.remove('enter');
    void card.offsetWidth;
    card.classList.add('enter');

    updateSegments();
  }

  function answer(index) {
    if (STATE.busy) return;
    STATE.answers[STATE.idx] = index;
    updateSegments();

    var picked = el('options').children[index];
    if (picked) picked.classList.add('selected');

    if (STATE.idx < TOTAL - 1) {
      STATE.busy = true;
      setTimeout(function () {
        STATE.idx++;
        STATE.busy = false;
        renderQuestion();
      }, 180);
    } else {
      finish();
    }
  }

  function skipHaoyi() {
    if (STATE.busy) return;
    STATE.skipHaoyi = true;
    finish();
  }

  function goBack() {
    if (STATE.busy || STATE.idx === 0) return;
    STATE.idx--;
    renderQuestion();
  }

  /* ---------------- 计分 ---------------- */
  function computeScores() {
    var sums = {};
    AXES.forEach(function (ax) { sums[ax.key] = 0; });
    QUESTIONS.forEach(function (q, i) {
      if (q.axis === 'haoyi') return;
      var idx = STATE.answers[i];
      if (idx === null || idx === undefined) return;
      sums[q.axis] += q.options[idx].v;
    });

    var scores = {};
    AXES.forEach(function (ax) {
      var count = QUESTIONS.filter(function (q) { return q.axis === ax.key; }).length;
      scores[ax.key] = sums[ax.key] / count;
    });
    return scores;
  }

  /* 瘤子程度：三道选做题的毒度权重之和，0–100，不参与英雄匹配 */
  function computeHaoyi() {
    var total = 0, max = 0;
    QUESTIONS.forEach(function (q, i) {
      if (q.axis !== 'haoyi') return;
      max += 3;
      var idx = STATE.answers[i];
      if (idx === null || idx === undefined) return;
      total += q.options[idx].hy || 0;
    });
    return max ? Math.round(total / max * 100) : 0;
  }

  function similarity(user, agent) {
    var dot = 0, nu = 0, na = 0, l1 = 0;
    AXES.forEach(function (ax) {
      var x = user[ax.key];
      var y = agent.p[ax.key];
      dot += x * y;
      nu += x * x;
      na += y * y;
      l1 += Math.abs(x - y);
    });
    var cos = dot / (Math.sqrt(nu * na) || 1);
    var closeness = 1 - l1 / 12;           // L1 最大值为 12
    return 0.62 * cos + 0.38 * closeness;  // 方向相似 + 距离接近
  }

  /* ---------------- 位置倾向与匹配 ---------------- */
  function roleAffinity(s) {
    var raw = {
      duelist: 0.50 * s.edge + 0.35 * s.guts - 0.15 * s.rally,
      initiator: 0.30 * s.insight + 0.30 * s.rally + 0.25 * s.edge + 0.15 * s.judgment,
      controller: 0.30 * s.tempo + 0.25 * s.insight + 0.20 * s.rally - 0.25 * s.edge,
      sentinel: -0.35 * s.edge - 0.30 * s.guts + 0.25 * s.tempo + 0.10 * s.insight + 0.10 * s.judgment
    };
    var out = {};
    Object.keys(raw).forEach(function (k) {
      out[k] = Math.max(0, Math.min(1, (raw[k] + 1) / 2));
    });
    return out;
  }

  /* 位置闸门：行为信号与位置冲突时降权，避免「第一个进点却匹配哨卫」 */
  function rolePenalty(role, s) {
    var entry = (s.edge + s.guts) / 2;
    if (entry >= 0.45) {
      if (role === 'sentinel') return 0.30;
      if (role === 'controller') return 0.72;
    }
    if (entry <= -0.35 && role === 'duelist') return 0.55;
    if (s.edge <= -0.55 && s.guts <= -0.30 && s.tempo >= 0.45 && role === 'duelist') return 0.45;
    return 1;
  }

  function rankAgents(scores, roleAff) {
    return AGENTS.map(function (agent) {
      var trait = (similarity(scores, agent) + 1) / 2;
      var final = (0.58 * trait + 0.42 * roleAff[agent.role]) * rolePenalty(agent.role, scores);
      return {
        agent: agent,
        raw: final,
        pct: Math.round(Math.max(40, Math.min(98, 42 + 56 * final)))
      };
    }).sort(function (a, b) { return b.raw - a.raw; });
  }

  /* ---------------- 文案生成 ---------------- */
  function sign(v) { return v >= 0 ? 'pos' : 'neg'; }

  function buildReasons(scores, agent) {
    var matches = AXES.map(function (ax) {
      var u = scores[ax.key];
      var g = agent.p[ax.key];
      var agree = (u >= 0 && g >= 0) || (u < 0 && g < 0);
      return { ax: ax, u: u, g: g, agree: agree, weight: Math.abs(u) * Math.abs(g) };
    })
    .filter(function (m) { return m.agree && Math.abs(m.u) > 0.15; })
    .sort(function (a, b) { return b.weight - a.weight; })
    .slice(0, 3);

    var out = matches.map(function (m) {
      return REASON_TEXT[m.ax.key][sign(m.u)].replace('{A}', agent.name);
    });

    if (out.length < 2) {
      out.push('你和 ' + agent.name + ' 在整体行为取向上接近，属于同一类节奏的执行者。');
    }

    var clash = AXES.map(function (ax) {
      return { ax: ax, u: scores[ax.key], g: agent.p[ax.key] };
    })
    .filter(function (m) { return Math.abs(m.u) >= 0.4 && m.u * m.g < 0; })
    .sort(function (a, b) { return Math.abs(b.u) - Math.abs(a.u); })[0];

    if (clash) {
      out.push(FRICTION_TEXT[clash.ax.key][sign(clash.u)].replace('{A}', agent.name));
    }
    return out;
  }

  function dominant(profile) {
    var best = { axis: AXES[0], value: 0 };
    AXES.forEach(function (ax) {
      if (Math.abs(profile[ax.key]) > Math.abs(best.value)) {
        best = { axis: ax, value: profile[ax.key] };
      }
    });
    return best;
  }

  /* ---------------- 图形 ---------------- */
  function radarSVG(scores, color) {
    var size = 300, cx = 150, cy = 150, R = 104, n = AXES.length;
    var angle = function (i) { return -Math.PI / 2 + i * 2 * Math.PI / n; };
    var pt = function (i, r) { return [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))]; };
    var out = '<svg viewBox="0 0 300 300" class="radar" role="img" aria-label="六维人格雷达图">';

    [0.25, 0.5, 0.75, 1].forEach(function (k) {
      var pts = AXES.map(function (_, i) {
        var p = pt(i, R * k);
        return p[0].toFixed(1) + ',' + p[1].toFixed(1);
      }).join(' ');
      out += '<polygon points="' + pts + '" fill="none" stroke="rgba(236,232,225,' + (k === 1 ? 0.3 : 0.1) + ')" stroke-width="1"/>';
    });

    AXES.forEach(function (ax, i) {
      var p = pt(i, R);
      out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="rgba(236,232,225,.1)"/>';
      var lp = pt(i, R + 28);
      var anchor = Math.abs(lp[0] - cx) < 6 ? 'middle' : (lp[0] > cx ? 'start' : 'end');
      out += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4).toFixed(1) + '" text-anchor="' + anchor +
        '" fill="#9aa6a2" font-size="11" font-family="Rajdhani, sans-serif" letter-spacing="2">' + ax.name + '</text>';
    });

    var poly = AXES.map(function (ax, i) {
      var r = R * (0.12 + 0.88 * ((scores[ax.key] + 1) / 2));
      var p = pt(i, r);
      return p[0].toFixed(1) + ',' + p[1].toFixed(1);
    }).join(' ');
    out += '<polygon points="' + poly + '" fill="' + color + '2e" stroke="' + color + '" stroke-width="2" stroke-linejoin="round"/>';

    AXES.forEach(function (ax, i) {
      var r = R * (0.12 + 0.88 * ((scores[ax.key] + 1) / 2));
      var p = pt(i, r);
      out += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2" fill="' + color + '"/>';
    });

    out += '</svg>';
    return out;
  }

  function sigilSVG(agent, size) {
    var role = ROLES[agent.role];
    var c = role.color;
    var gid = 'grad-' + agent.id;
    return '<svg viewBox="0 0 160 160" width="' + size + '" height="' + size + '" class="sigil" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + c + '" stop-opacity=".85"/>' +
      '<stop offset="100%" stop-color="' + c + '" stop-opacity=".05"/></linearGradient></defs>' +
      '<polygon points="80,4 147,42 147,118 80,156 13,118 13,42" fill="url(#' + gid + ')" opacity=".24" stroke="' + c + '" stroke-width="1.4"/>' +
      '<polygon points="80,18 134,49 134,111 80,142 26,111 26,49" fill="none" stroke="' + c + '" stroke-opacity=".55" stroke-width=".9"/>' +
      '<text x="80" y="98" text-anchor="middle" font-family="Rajdhani, sans-serif" font-size="60" font-weight="700" fill="' + c + '">' + agent.name[0] + '</text>' +
      '<text x="80" y="126" text-anchor="middle" font-family="Rajdhani, sans-serif" font-size="8" letter-spacing="4" fill="' + c + '" opacity=".85">' + role.en + '</text>' +
      '</svg>';
  }

  function axisBars(scores) {
    return AXES.map(function (ax) {
      var v = scores[ax.key];
      var pct = Math.round((v + 1) / 2 * 100);
      var width = Math.abs(v) * 50;
      var left = v >= 0 ? 50 : 50 - width;
      var fill = v >= 0 ? 'var(--red)' : 'var(--teal)';
      return '<div class="axis-row">' +
        '<div class="axis-head">' +
        '<span class="pole neg">' + ax.neg.label + '</span>' +
        '<span class="axis-name">' + ax.name + ' <em>' + ax.en + '</em></span>' +
        '<span class="pole pos">' + ax.pos.label + '</span>' +
        '</div>' +
        '<div class="axis-track">' +
        '<span class="axis-mid"></span>' +
        '<span class="axis-fill" style="left:' + left + '%;width:' + width + '%;background:' + fill + '"></span>' +
        '</div>' +
        '<div class="axis-value' + (v >= 0 ? ' align-pos' : ' align-neg') + '">' + pct + '<small>%</small> ' + (v >= 0 ? ax.pos.label : ax.neg.label) + '</div>' +
        '</div>';
    }).join('');
  }

  /* ---------------- 结果页 ---------------- */
  function renderResult() {
    var scores = STATE.scores;
    var ranked = STATE.ranked;
    var top = ranked[0];
    var agent = top.agent;
    var role = ROLES[agent.role];
    var reasons = buildReasons(scores, agent);

    var roleOrder = ['duelist', 'initiator', 'controller', 'sentinel'];
    var roleMatrix = roleOrder.map(function (r) {
      var best = ranked.filter(function (x) { return x.agent.role === r; })[0];
      return { key: r, aff: Math.round(40 + 58 * STATE.roleAff[r]), best: best };
    }).sort(function (a, b) { return b.aff - a.aff; });

    var roleCards = roleMatrix.map(function (r, i) {
      var info = ROLES[r.key];
      var bestAgent = r.best ? r.best.agent : null;
      var bestPct = r.best ? r.best.pct : 0;
      return '<div class="role-card' + (i === 0 ? ' is-top' : '') + '" style="--rc:' + info.color + '">' +
        '<div class="role-card-head">' +
          '<span class="role-card-name">' + info.name + '</span>' +
          '<em>' + info.en + '</em>' +
          '<b>' + r.aff + '%</b>' +
        '</div>' +
        '<div class="role-card-track"><i style="width:' + r.aff + '%"></i></div>' +
        '<div class="role-card-best">最佳特工 <strong>' + (bestAgent ? bestAgent.name : '—') + '</strong>' +
          '<span>' + bestPct + '%</span></div>' +
        '</div>';
    }).join('');

    var entrySignal = (scores.edge + scores.guts) / 2;
    var gateNote;
    if (entrySignal >= 0.45) {
      gateNote = '检测到强突前信号：哨卫类特工的匹配权重已降到 30%，因此不会出现「第一个进点却匹配守点角色」的结果。';
    } else if (entrySignal <= -0.35) {
      gateNote = '检测到强布防信号：决斗者类特工的匹配权重已降低，优先推荐能守住阵地的位置。';
    } else {
      gateNote = '你的突前与布防信号比较均衡，四个位置保留完整权重，按行为相似度排序。';
    }

    var hy = STATE.haoyi;
    var hasHaoyi = hy !== null && hy !== undefined;
    var hyVerdict = !hasHaoyi ? ''
      : hy >= 80 ? '瘤子程度拉满。压力、单摸、让队友当皮蛋，三件套齐全。'
      : hy >= 55 ? '瘤子程度偏高。逆风时你容易先怪队友，也不太愿意为团队让位置。'
      : hy >= 30 ? '偶尔发作。大部分时候愿意配合，但逆风会有自己的小算盘。'
      : '团队之光。你更愿意补位、鼓励，进点时也肯先拉枪线。';
    var hyTagsHTML = QUESTIONS.map(function (q, i) {
      if (q.axis !== 'haoyi') return '';
      var idx = STATE.answers[i];
      if (idx === null || idx === undefined) return '';
      return '<span>' + q.options[idx].label + '</span>';
    }).join('');

    var haoyiPanel = !hasHaoyi ? '' :
      '<section class="panel">' +
        '<div class="panel-head"><span>TOXICITY INDEX</span><span class="panel-sub">瘤子程度</span></div>' +
        '<div class="haoyi-main">' +
          '<div class="haoyi-num"><b>' + hy + '</b><span>/ 100</span></div>' +
          '<p class="haoyi-verdict">' + hyVerdict + '</p>' +
        '</div>' +
        '<div class="haoyi-track"><i style="width:' + hy + '%"></i></div>' +
        '<div class="haoyi-tags">' + hyTagsHTML + '</div>' +
        '<p class="haoyi-note">这一项由最后 3 道选做题决定，不影响特工匹配度。</p>' +
      '</section>';

    var altCards = roleMatrix.slice(1, 3).map(function (r, i) {
      var a2 = r.best.agent;
      var r2 = ROLES[a2.role];
      var d2 = dominant(a2.p);
      return '<div class="alt-card">' +
        '<div class="alt-rank">0' + (i + 2) + '</div>' +
        '<div class="alt-body">' +
        '<div class="alt-name">' + a2.name + '<span>' + r.best.pct + '%</span></div>' +
        '<div class="alt-role" style="color:' + r2.color + '">' + r2.name + ' / ' + r2.en + ' 位置最佳</div>' +
        '<div class="alt-reason">' + a2.title + ' · 同样偏「' + (d2.value >= 0 ? d2.axis.pos.label : d2.axis.neg.label) + '」</div>' +
        '</div></div>';
    }).join('');

    var rankRows = ranked.map(function (item, i) {
      var a3 = item.agent;
      var r3 = ROLES[a3.role];
      return '<div class="rank-row' + (i === 0 ? ' is-top' : '') + '">' +
        '<span class="rank-no">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="rank-name">' + a3.name + '</span>' +
        '<span class="rank-role" style="color:' + r3.color + '">' + r3.name + '</span>' +
        '<span class="rank-track"><i style="width:' + item.pct + '%;background:' + r3.color + '"></i></span>' +
        '<span class="rank-pct">' + item.pct + '%</span>' +
        '</div>';
    }).join('');

    var tags = agent.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('');
    var reasonLis = reasons.map(function (r) { return '<li>' + r + '</li>'; }).join('');

    el('resultBody').innerHTML =
      '<div class="report-head">' +
        '<div class="report-title">MATCH REPORT <span>// 匹配完成</span></div>' +
        '<div class="report-meta">AGENTS ' + AGENTS.length + ' · AXES 6 · CONFIDENCE <b>HIGH</b></div>' +
      '</div>' +

      '<article class="hero-card" style="--role:' + role.color + '">' +
        '<div class="hero-portrait" style="--rc:' + role.color + '" data-initial="' + agent.name[0] + '">' +
          '<img src="assets/agents/' + agent.id + '.png" alt="' + agent.name + ' 特工海报" onerror="this.parentNode.classList.add(\'is-missing\');this.remove()">' +
        '</div>' +
        '<div class="hero-main">' +
          '<div class="hero-role"><i></i>推荐位置 · ' + role.name + ' / ' + role.en + '</div>' +
          '<h2 class="hero-name">' + agent.name + '</h2>' +
          '<div class="hero-title">' + agent.title + '</div>' +
          '<blockquote class="hero-quote">「' + agent.quote + '」</blockquote>' +
          '<p class="hero-summary">' + agent.summary + '</p>' +
          '<div class="hero-tags">' + tags + '</div>' +
        '</div>' +
        '<div class="hero-score">' +
          '<div class="score-num">' + top.pct + '<small>%</small></div>' +
          '<div class="score-label">MATCH RATE</div>' +
          '<div class="score-bar"><i style="width:' + top.pct + '%"></i></div>' +
          '<div class="score-note">推荐位置：<b>' + role.name + '</b></div>' +
        '</div>' +
      '</article>' +

      haoyiPanel +

      '<div class="result-grid">' +
        '<section class="panel">' +
          '<div class="panel-head"><span>PERSONALITY RADAR</span><span class="panel-sub">六维人格雷达</span></div>' +
          radarSVG(scores, role.color) +
        '</section>' +
        '<section class="panel">' +
          '<div class="panel-head"><span>AXIS BREAKDOWN</span><span class="panel-sub">维度分布</span></div>' +
          '<div class="axis-list">' + axisBars(scores) + '</div>' +
        '</section>' +
      '</div>' +

      '<section class="panel">' +
        '<div class="panel-head"><span>WHY THIS AGENT</span><span class="panel-sub">匹配依据</span></div>' +
        '<ul class="reason-list">' + reasonLis + '</ul>' +
      '</section>' +

      '<div class="result-grid">' +
        '<section class="panel">' +
          '<div class="panel-head"><span>ALTERNATIVES</span><span class="panel-sub">其他位置的最佳选择</span></div>' +
          '<div class="alt-list">' + altCards + '</div>' +
        '</section>' +
        '<section class="panel">' +
          '<div class="panel-head"><span>POSITION MATRIX</span><span class="panel-sub">位置矩阵</span></div>' +
          '<div class="role-grid">' + roleCards + '</div>' +
          '<p class="role-note">' + gateNote + '</p>' +
        '</section>' +
      '</div>' +

      '<section class="panel">' +
        '<div class="panel-head"><span>FULL RANKING</span><span class="panel-sub">' + AGENTS.length + ' 位特工完整匹配度</span></div>' +
        '<div class="rank-list">' + rankRows + '</div>' +
      '</section>' +

      '<div class="result-actions">' +
        '<button class="btn-primary" id="btnRetake">重新测试</button>' +
        '<button class="btn-outline" id="btnCopy">复制结果</button>' +
      '</div>' +

      '<p class="fine-print">本测试为非官方同人作品，与 Riot Games 无关。特工立绘素材版权归 Riot Games 所有（经 valorant-api.com 获取）。匹配度基于行为偏好相似度计算，不代表能力评价。</p>';

    el('btnRetake').addEventListener('click', startQuiz);
    el('btnCopy').addEventListener('click', copyResult);
  }

  function copyResult() {
    var top = STATE.ranked[0];
    var text = '我的无畏契约特工原型是 ' + top.agent.name + '（' + top.agent.title + '），匹配度 ' + top.pct + '%。';
    var done = function () { toast('结果已复制到剪贴板'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }

  function legacyCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('复制失败，请手动选择'); }
    document.body.removeChild(ta);
  }

  var toastTimer = null;
  function toast(msg) {
    var t = el('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------------- 流程 ---------------- */
  function startQuiz() {
    STATE.idx = 0;
    STATE.answers = new Array(TOTAL).fill(null);
    STATE.scores = null;
    STATE.ranked = null;
    STATE.haoyi = null;
    STATE.skipHaoyi = false;
    STATE.busy = false;
    stopCycle();
    buildSegments();
    renderQuestion();
    showScreen('screenQuiz');
  }

  function finish() {
    if (STATE.busy) return;
    STATE.busy = true;
    STATE.scores = computeScores();
    STATE.roleAff = roleAffinity(STATE.scores);
    STATE.ranked = rankAgents(STATE.scores, STATE.roleAff);
    STATE.haoyi = STATE.skipHaoyi ? null : computeHaoyi();
    renderResult();
    showScreen('screenResult');

    var best = STATE.ranked[0];
    document.dispatchEvent(new CustomEvent('quiz:result', {
      detail: {
        agent_id: best.agent.id,
        agent_name: best.agent.name,
        agent_role: best.agent.role,
        match_pct: best.pct,
        scores: STATE.scores,
        toxicity: STATE.haoyi,
        skipped_optional: STATE.skipHaoyi
      }
    }));
  }

  /* ---------------- 首页滚动词条 ---------------- */
  function buildNameStrip() {
    var strip = el('nameStrip');
    if (!strip) return;
    var names = AGENTS.map(function (a) {
      return '<span>' + a.name + '</span><i>/</i>';
    }).join('');
    strip.innerHTML = '<div class="strip-track">' + names + names + names + '</div>';
  }

  /* ---------------- 事件绑定 ---------------- */
  function bind() {
    buildNameStrip();
    el('btnStart').addEventListener('click', startQuiz);
    el('btnAbout').addEventListener('click', openAbout);
    el('btnAbout2').addEventListener('click', openAbout);
    el('btnAboutClose').addEventListener('click', closeAbout);
    el('aboutModal').addEventListener('click', function (e) {
      if (e.target === el('aboutModal')) closeAbout();
    });
    el('brandHome').addEventListener('click', function (e) {
      e.preventDefault();
      showScreen('screenIntro');
      startCycle();
    });

    el('btnBack').addEventListener('click', goBack);

    document.addEventListener('keydown', function (e) {
      if (el('aboutModal').classList.contains('is-open')) {
        if (e.key === 'Escape') closeAbout();
        return;
      }
      if (!el('screenQuiz').classList.contains('is-active')) return;
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        e.preventDefault();
        answer(parseInt(e.key, 10) - 1);
      }
      if (e.key === '5' && QUESTIONS[STATE.idx] && QUESTIONS[STATE.idx].axis === 'haoyi') {
        e.preventDefault();
        skipHaoyi();
      }
      if (e.key === 'Backspace' || e.key === 'ArrowLeft') { e.preventDefault(); goBack(); }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopCycle();
      else if (el('screenIntro').classList.contains('is-active')) startCycle();
    });
  }

  function openAbout() {
    el('aboutModal').classList.add('is-open');
    el('aboutModal').setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }
  function closeAbout() {
    el('aboutModal').classList.remove('is-open');
    el('aboutModal').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  document.addEventListener('DOMContentLoaded', function () {
    bind();
    startCycle();
  });
})();
