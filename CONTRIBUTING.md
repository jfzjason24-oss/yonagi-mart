# 给雨夜便利店追加一次测试

由 Agent 维护时，先读 [AGENTS.md](AGENTS.md) 选择工作流程。

每个编号对应一次独立运行。模型和档位相同也可以重复测试。原来的链接和文件会保留。

## 测试前

1. 在[对比页](https://jfzjason24-oss.github.io/yonagi-mart/compare/#prompt)复制完整原文，或直接使用 [prompt.txt](benchmark/prompt.txt)。固定版本为 `rainy-konbini-v1`。请保留末尾独立完成的要求。
2. 用新对话和空白工作目录运行，不向待测模型提供以往作品或实现。尽量保持工具权限、时间预算与输入材料一致。
3. 记录工具显示的模型标识和实际推理档位。总耗时从提交原始请求到该次任务完成，包括工具执行、调试与验收。发布、截图和整理仓库的时间单独计算。无法确认的时间请填 `null`。
4. 保存原始成品。为了方便比较，预览图可在 1440 × 960 视口下截取默认视角，只保留场景画面。不要把桌面、其他标签页、账号或路径截进去。

## 追加记录

用 Node.js 20 或更新版本，在仓库根目录运行脚本，无需安装第三方依赖。可在仓库外准备一个文件夹，或使用被 Git 忽略的 `inbox/`。

| 输入 | 用途 |
| --- | --- |
| `index.html` | 能独立运行的三维网页。若生成的是多文件工程，先在外部打包成单个 HTML，并核对显示效果。 |
| `run.json` | 下面五个实测字段，也可通过命令行传入。 |
| `preview.png` | 可选。缺失时保留直接体验入口。 |
| `prompt.txt` | 可选。提供时会与仓库原文核对，发现差异立即停止。 |

将[空白模板](benchmark/run.example.json)复制到成品目录并命名为 `run.json`。下面的命令会创建被忽略的 `inbox/` 并复制模板。若已有同名记录文件，命令会停止以保留原内容。

```sh
node -e "const fs=require('node:fs');fs.mkdirSync('inbox',{recursive:true});fs.copyFileSync('benchmark/run.example.json','inbox/run.json',fs.constants.COPYFILE_EXCL)"
```

| 字段 | 填写方式 |
| --- | --- |
| `model` | 测试工具记录的模型标识 |
| `effort` | 该次运行实际使用的推理档位 |
| `runner` | 运行工具或平台的名称 |
| `date` | 该次测试日期，格式为 `YYYY-MM-DD` |
| `duration_ms` | 整次任务的正整数毫秒数，未记录时保留 `null` |

将成品另存为 `inbox/index.html`。填好前四个字段后，在仓库根目录执行以下命令。

```sh
node tools/bench.mjs add ./inbox
node tools/bench.mjs check
git status --short
git diff -- README.md benchmark/results.json
```

也可省略 `run.json`，在 `add ./inbox` 后提供 `--model`、`--effort`、`--runner`、`--date`、`--duration-ms` 五项参数。计时单位是毫秒，时间未知时使用 `--duration-ms unknown`。

脚本只复制 HTML 和可选的 PNG。它将新作品放入 `runs/r002/`、`runs/r003/` 等独立目录，在 [results.json](benchmark/results.json) 追加记录，并重新生成 README 中的表格。脚本不联网、不执行新场景，也不会自动提交或推送。

## 发布前检查

- 打开新场景，确认能正常交互。查看预览、文件内容和外部请求。脚本会检查常见邮箱、本机路径、密钥和 PNG 元数据，仍需人工确认画面与文字中没有个人信息。
- 检查本地 Git 作者和提交者，使用公开账号名与 [GitHub 隐私邮箱](https://docs.github.com/en/account-and-profile/reference/email-addresses-reference)。只暂存更新的清单、README 和新增编号目录，复核暂存区后再推送。
- 由 GitHub Pages 从 `main` 分支根目录发布。原作入口是 [站点首页](https://jfzjason24-oss.github.io/yonagi-mart/)，对照入口是 [compare/](https://jfzjason24-oss.github.io/yonagi-mart/compare/)。对比页读取清单，有两条记录后自动开启并排模式。可以先看预览，再点“同时运行”，分别操作两个场景。双场景会占用更多显存。
- 分享页面时，`compare/#run=r001` 定位单条记录。两条真实结果都存在后，可用 `compare/#run=r001&vs=r002` 指定 A、B 两侧，或者直接点“复制链接”。

## 维护约定

- `benchmark/results.json` 是测试数据来源。更正记录后运行 `node tools/bench.mjs sync`，再执行 `node tools/bench.mjs check`。README 的生成区以外可自由编辑。
- 首版根目录的 `index.html` 和 `preview.png` 对应 R001。请勿覆盖老作品、重排编号，或将不同提示词版本混在同一组。
- 提示词与成品使用 SHA-256 校验。仓库里的原文以 UTF-8 保存并带一个 LF 结束符，正文 841 个字符。对比页复制的是正文。
- 记录展示实际结果，不按耗时自动给作品评分。只比较模型时尽量固定档位，只比较档位时尽量固定模型，同时参考交互、细节和动效。
