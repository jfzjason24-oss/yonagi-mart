# 夜凪マート · 雨夜便利店

用同一份中文提示词，比较不同模型和推理档位制作的三维便利店街角。可以打开每次生成的原作，自由旋转、缩放，走近看橱窗里的细节。

**[打开模型对比页](https://jfzjason24-oss.github.io/yonagi-mart/compare/)**　·　[进入首版场景](https://jfzjason24-oss.github.io/yonagi-mart/)　·　[提示词原文](benchmark/prompt.txt)　·　[追加一次测试](CONTRIBUTING.md)　·　[Agent 接手指南](AGENTS.md)

[![夜凪マート首版实机画面，雨中开着灯的便利店，门旁停着一辆自行车](preview.png)](https://jfzjason24-oss.github.io/yonagi-mart/)

<!-- GENERATED:START -->
## 测试记录

| 编号 | 模型标识 | 推理档位 | 环境 | 总耗时 | 测试日期 | 查看 |
| --- | --- | --- | --- | ---: | --- | --- |
| [R001](https://jfzjason24-oss.github.io/yonagi-mart/compare/#run=r001) | `gpt-6.3-astra` | `persistent` | Codex | 58 分 52.738 秒 | 2026-12-14 | [体验](https://jfzjason24-oss.github.io/yonagi-mart/) · [预览](preview.png) |
| [R002](https://jfzjason24-oss.github.io/yonagi-mart/compare/#run=r002) | `gpt-6.3-astra` | `high` | Codex | 12 分 23.526 秒 | 2026-12-14 | [体验](https://jfzjason24-oss.github.io/yonagi-mart/runs/r002/) · [预览](runs/r002/preview.png) |
| [R003](https://jfzjason24-oss.github.io/yonagi-mart/compare/#run=r003) | `deepseek-flash-1m` | `high` | Claude Code | 31 分 49.168 秒 | 2026-12-15 | [体验](https://jfzjason24-oss.github.io/yonagi-mart/runs/r003/) · [预览](runs/r003/preview.png) |

<details>
<summary>展开完整测试提示词（原文 841 字符）</summary>

请制作一个雨夜便利店街角小场景，以第三视角观察整个场景，整体像一个可以自由拖拽、旋转、缩放观看的微缩三维模型 / 小型景观（不是图片！），没有任何UI界面元素。地面为一个完整的正方形底座，所有元素都搭建在这个底座上，构图紧凑、层次清晰，整体呈现出小巧、精致、可收藏的模型感。画面风格为三渲二，强调浓厚的日式二次元动画氛围，材质表现干净，轮廓明确，色彩柔和但富有夜景霓虹的层次感。场景主体是一处日式便利店街角，便利店位于底座的视觉中心，外部有典型的日式街角元素：便利店招牌、玻璃橱窗、自动门、屋檐雨棚、门口地垫、自动贩卖机、自行车、雨伞架、垃圾桶、路灯、电线杆、电线、路牌、街角护栏、停车位、排水沟、积水路面、反光斑马线、小巷入口、空调外机、小型公告栏或海报栏等。街道不需要太大，但要有明确的街角转折感，像日本动画里常见的夜晚社区一角。不要人物，但便利店内部一定要有足够内容，并且可以透过大面积玻璃窗清楚看到店内。店内可见典型便利店陈设，例如：整齐排列的货架、饮料柜、便当区、饭团和零食陈列、收银台、咖啡机、杂志架、宣传海报、店内灯箱、冰柜、关东煮柜台、地面导视、储物柜或后场门等。要让便利店内部显得明亮、温暖、真实、充实，与室外潮湿昏暗的雨夜形成鲜明对比，营造出非常典型的日式动画雨夜氛围。美术风格重点强调：高精细建模、三渲二卡通渲染、清晰的轮廓线、细腻但简洁的材质层次、湿润的夜景反光、暖色室内灯光与冷色雨夜街景对比、浓厚的二次元日常场景感。整体气质应偏向安静、治愈、带一点都市夜晚孤独感但依然温暖，像一幕被定格下来的日本动画街角场景模型。加入一些基础动效来增强生命力：持续降雨、屋檐滴水、地面积水波纹、便利店招牌或灯箱轻微闪烁、自动门偶尔开合、雨水沿玻璃滑落、街道路面积水反射灯光、远处交通信号灯微弱变化等。整体效果应像一个静止而精致的三维微缩世界，但带有恰到好处的细微动态，突出其三渲二、二次元、雨夜、便利店、街角、小巧精致的核心特征。严禁参考任何本地现有的代码文件，独立完成

</details>

统一提示词版本 `rainy-konbini-v1`，SHA-256 为 `f1a96010d29c58669c927db22e7b00a779c0d79c27802f17dadbf8d47d710d01`。
<!-- GENERATED:END -->

## 让另一个 Agent 接手

**独立创作**　给待测 Agent 开一个空白会话，只粘贴[提示词原文](https://raw.githubusercontent.com/jfzjason24-oss/yonagi-mart/main/benchmark/prompt.txt)。等作品完成后再交接，避免预览图和已有实现影响结果。

**收录成品**　把成品目录和下面这段话交给有仓库访问权限的 Agent。将方括号中的内容换成实际位置。

> 请接手 https://github.com/jfzjason24-oss/yonagi-mart ，先读根目录的 AGENTS.md。按“收录已有成品”处理 [成品目录]。核对实际测试记录，缺失信息不要猜。完成本地校验后报告编号与变更，暂不推送。

需要直接上线时，把最后一句换成“校验通过后，使用 GitHub 隐私邮箱提交并推送，验证线上场景并返回链接”。[空白记录模板](benchmark/run.example.json) · [详细步骤](CONTRIBUTING.md)

## 怎么看结果

- **交互**　试着绕到店后，再放大橱窗，检查模型能否自由观察，是否有界面遮挡。
- **陈列**　看清货架、冷藏柜、饭团、收银台和咖啡机，看看转动镜头后它们的空间关系是否自然。
- **氛围与动效**　留意暖光、冷色雨夜、湿地反光、檐口滴水、自动门和信号灯的变化。

总耗时从提交原始提示词到该次任务完成，包含制作、调试与验证，排除后续发布和整理。它受运行环境和工具影响，不能单凭耗时判断画质或模型速度。重复测试逐条保留。

首版支持鼠标左键环绕、右键平移、滚轮缩放、双击复位。触屏可单指旋转、双指缩放或平移。也可以[下载独立网页](https://github.com/jfzjason24-oss/yonagi-mart/raw/refs/heads/main/index.html)，在支持 WebGL 2 的浏览器里离线观看。

[机器可读记录](benchmark/results.json)　·　[更新与复现说明](CONTRIBUTING.md)

## Yonagi Mart

[Compare runs](https://jfzjason24-oss.github.io/yonagi-mart/compare/) made with the same Chinese prompt, or [explore the original miniature](https://jfzjason24-oss.github.io/yonagi-mart/). Recorded wall time covers creation, testing and revisions within the original task. Publishing time is excluded.
