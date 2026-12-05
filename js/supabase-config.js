/* =========================================================
   Supabase 配置（不填就完全不上传数据，网站照常使用）
   1. 在 Supabase 项目里打开 Settings → API
   2. 复制 Project URL 填到 url
   3. 复制 anon public 那一串 key 填到 anonKey
   4. 保存后重新部署，测试结果会自动写入 quiz_results 表
   ========================================================= */
window.SUPABASE_CONFIG = {
  url: '',
  anonKey: ''
};
