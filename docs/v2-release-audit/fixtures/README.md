# 线上旧版升级测试夹具

online-v1-db3-test-fixture.zip只用于本地升级审查，**不是V2部署包，禁止上传到正式Pages**。

该包为本项目2026-11-03实际线上公开静态资源快照，旧版本1.0.0、DB3、80词。24个资源的URL、HTTP响应、SHA256和预缓存revision核对见上级online-observation.json；真实线上只读浏览器版本观察见online-browser.json。许可证原文包含在包中。包不含用户浏览器资料或学习备份。

新检出仓库时，在项目根目录将本ZIP解压到.competition-local/releases/v2-audit-old-site，根目录直接包含index.html。然后构建当前V2，运行新增审查：

```powershell
Expand-Archive -LiteralPath docs/v2-release-audit/fixtures/online-v1-db3-test-fixture.zip -DestinationPath .competition-local/releases/v2-audit-old-site
npm run build:release
npx playwright test e2e/release-audit.spec.ts
```

目录已经存在时先核对资源哈希，不覆盖未知文件。测试会自动用快照生成独立样本并切换本地服务器，不访问原用户浏览器数据，不更改线上网站。

## 完整历史回归的另一份既有夹具

pre-phase078-existing-test-fixture.zip为原published.spec.ts一直使用的旧标准版产物，只读继承保留；来源记录见docs/v2-answer-retry/verification.md，本轮不重新声明它逐字节对应某个历史源码commit。包内24文件的本轮SHA256及ZIP哈希见manifest.json。

完整test:e2e前还需将其解压到.competition-local/releases/phase078-previous-site。已有目录时不要覆盖未知文件，先比对哈希。这使新检出环境不必依赖本机原先未跟踪的测试产物。

```powershell
Expand-Archive -LiteralPath docs/v2-release-audit/fixtures/pre-phase078-existing-test-fixture.zip -DestinationPath .competition-local/releases/phase078-previous-site
npm run build:friends
npm run build:release
npm run test:e2e
```
