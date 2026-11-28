# 心跳退款部！ Doki Doki Refund Club!

> 现实版 DDLC：一场被莫妮卡接管的退款事故
> 非官方同人二创，用代码（[Remotion](https://www.remotion.dev/)）做的约 3 分钟短片。

一次《堡垒之夜》联动的冲动消费：本来零元购就能单买莫妮卡，结果为了不把文学部拆开，花 ¥91.87 把四个人全买了。想退款的那一刻，游戏报 `UE::IoStore::SignatureError … (Pak is invalid)`，验证文件却显示一切正常。最后钱没退成，另外三位部员被亲手删除，只剩莫妮卡。所有金额、报错、余额变化都按真实经过还原。

## 结构

| 幕 | 场景 | 内容 |
|---|---|---|
| 序 | coldOpen / title | 「本片根据真实事件改编」→ 线稿画出四位部员 → 一帧闪过的 Just Monika |
| ACT 1 全员团圆 | shop / purchase | 1,400 V币够单买莫妮卡 → 不想拆散文学部 → PayPro Global 实付 ¥91.87 充 2,400 → 四人全部「已拥有」→ 余额 800 → 全员 Happy Ending |
| ACT 2 理智回笼 | regret | 画面褪色 → 银行扣款通知 → 小账本（下周生活费）→ 决定退掉三人同捆包 → 启动游戏 |
| ACT 3 莫妮卡的警告 | error / verify | 红色「错误」弹窗 + `ESP-INST-` → 启动器验证 100%「未发现任何问题」（文件列表里闪过 `monika.chr`）→ 黑暗中线稿莫妮卡一笔笔画出来：「我检查过了哦」 |
| ACT 4 亲手删除 | struggle / deletion | Steam vs Epic 退款规则 → 冻结银行卡、跨区申诉两个选项被划掉 → 光标自己移到「取消三人同捆包」→ 纱世里、优里、夏树碎成像素 → 退回 1,800，余额 2,600 |
| ACT 5 Just Monika | aftermath / room / justMonika / credits | 结算页 → 莫妮卡的教室 → 满屏 Just Monika. → 真实截图 → 彩蛋报错 `(You are valid ♥)` |

## 渲染

需要 Node 18+ 和 Python 3（带 Pillow，只在重新生成素材时用到）。

```bash
npm install
npm run render          # 先生成配乐，再渲染 out/just-monika.mp4（1920×1080，30fps）
```

其它命令：

```bash
npm run studio          # 在浏览器里预览、逐帧拖动、改文案
npm run audio           # 只重新生成配乐 public/audio/soundtrack.wav
npm run assets          # 用 assets/source/ 里的截图重新裁切 public/img/
npm run gen             # 处理 assets/generated/ 里的 AI 生成图，替换对应的代码绘图（见 docs/image-generation.md）
node scripts/stills.mjs out/stills 560 2700   # 批量导出某几帧做检查
```

Remotion 第一次渲染时会自动下载 Chrome Headless Shell。已经装好的话可以用 `REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render` 指定。

## 代码在哪

- `src/timeline.ts`：唯一的时间轴，包括每个场景的时长、所有台词、点击和音效的时间点。画面和配乐都读这一个文件，所以改了台词或节奏之后重新跑一遍 `npm run render`，打字音和音效会自动对齐。
- `src/scenes/Act1-5.tsx`：五幕的画面。
- `src/components/LineArt.tsx`：手写 SVG 的四人线稿，局部上色（莫妮卡的绿眼睛和红领结、纱世里的红蝴蝶结、优里的紫发卡、夏树的红 X 发夹），带线条描出来的动画和「阴影遮眼 + 发光瞳孔」的表情。
- `src/components/Chibi.tsx`：Q 版小人，只在「删除」一幕出现，作为被销毁时的画面。
- `docs/image-generation.md`：想用 AI 生成图替换代码绘图时的出图清单，包括文件名、尺寸、提示词和参考图。放进 `assets/generated/` 后运行 `npm run gen` 就会自动替换，没放的图继续用代码绘制。
- `src/components/TextBox.tsx`：视觉小说对话框，有三种样式：普通 / 故障 / 莫妮卡。
- `scripts/build-audio.ts` + `scripts/audio/synth.ts`：纯代码合成的原创配乐和音效，包括主旋律、磁带停转、无人机低音、八音盒版主题、打字音。没有用任何现成的音乐。

## 素材与声明

- `assets/source/`：商城截图、Epic 推文截图、两张海报（第二张的订单号已经打码，只保留前 9 位）。
- 恐怖元素控制在 T 级，只用暗红闪屏、画面故障、刘海阴影里发光的眼睛，没有血腥或原作里的过激桥段。
- Doki Doki Literature Club! © Team Salvato；Fortnite、Epic Games © Epic Games。本项目与以上公司无关，仅供个人纪念与交流。
