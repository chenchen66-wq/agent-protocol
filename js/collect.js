/* =========================================================
   把匿名的测试结果写入 Supabase
   - 没有配置 URL / anonKey 时，什么都不做
   - 上传失败不会影响页面正常使用
   ========================================================= */
(function () {
  var cfg = window.SUPABASE_CONFIG || {};
  if (!cfg.url || !cfg.anonKey) return;

  var endpoint = cfg.url.replace(/\/+$/, '') + '/rest/v1/quiz_results';

  document.addEventListener('quiz:result', function (event) {
    var d = event.detail || {};
    fetch(endpoint, {
      method: 'POST',
      headers: {
        'apikey': cfg.anonKey,
        'Authorization': 'Bearer ' + cfg.anonKey,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        agent_id: d.agent_id,
        agent_name: d.agent_name,
        agent_role: d.agent_role,
        match_pct: d.match_pct,
        scores: d.scores,
        toxicity: d.toxicity,
        skipped_optional: !!d.skipped_optional
      })
    }).catch(function () {
      /* 静默失败：网络或权限问题都不打断用户 */
    });
  });
})();
