# V3-04 本机升级验证

[Chrome 测试记录](upgrade-result.json) · [课程方案](README.md)

## 实测路径

在 Windows 上从 V3-02 提交 `ebf354f` 导出工作区并重新构建旧生产包。依赖锁与当前一致。测试在同一回环来源切换两个生产目录，以各自真实生成的 `sw.js` 响应。旧应用通过页面操作真实生成 5 张 FSRS 卡和 1 次评分，留下正式词性反馈会话、演示新词题目及 B2 等级选择。旧 SW 激活后才开始升级。

1. 保留一个持有真实 IndexedDB v4 连接的同源标签。发现新版 SW 正在等待时确认页面还使用旧入口。点击原有「更新」按钮，再进入新版入口。看到旧连接阻塞提示后关闭该标签，重试读取，正式库升级到 v5。
2. 执行正式库和演示库 v4 → v5 比对。学习根状态、ID、评分、词性、偏好和选级保持一致，新语法答题存储为空。浏览器缓存切换到新版入口并清理旧入口。
3. 导入旧应用真实导出的备份 v3/存储 4。演示库拒绝正式备份。正式库预览并确认恢复后，业务内容保持一致，并发 revision 递增。
4. 把服务暂时切回旧生产包，使用旧 SW 更新。旧应用显示数据库版本过新的提示，原 v5 快照不变。切回新版、关闭 Chrome，再以同一测试配置目录断网重开。原词性反馈、演示在途题目和新语法目录均可读取。

测试使用独立 Chrome 配置目录和合成练习记录。

## 复跑

在当前集成工作树构建生产包。旧版构建只需准备一次，以下命令应从集成工作树运行。旧、新依赖锁一致时可共享现成依赖目录。若锁不一致，按旧版锁单独安装。

```powershell
$workspace = (Get-Location).Path
$old = Join-Path $workspace '.competition-local/v3-04-v4-ebf354f'
$archive = Join-Path $workspace '.competition-local/v3-04-v4-ebf354f.zip'
if (-not (Test-Path -LiteralPath (Join-Path $old 'dist/sw.js'))) {
  New-Item -ItemType Directory -Force -Path $old | Out-Null
  git archive --format=zip -o $archive ebf354f
  tar.exe -xf $archive -C $old
  $oldLock = (Get-FileHash -LiteralPath (Join-Path $old 'package-lock.json')).Hash
  if ($oldLock -ne (Get-FileHash -LiteralPath package-lock.json).Hash) {
    throw '旧版依赖锁不同'
  }
  $oldModules = Join-Path $old 'node_modules'
  if (-not (Test-Path -LiteralPath $oldModules)) {
    New-Item -ItemType Junction -Path $oldModules -Target (Join-Path $workspace 'node_modules') | Out-Null
  }
  Push-Location $old
  try { npm run build } finally { Pop-Location }
}
npm run build
$env:WORTLY_V4_BUILD = (Resolve-Path -LiteralPath (Join-Path $old 'dist')).Path
npm run test:e2e -- e2e/grammar-upgrade.spec.ts --workers=1
```
