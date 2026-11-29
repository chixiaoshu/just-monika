# 心跳退款部！ Doki Doki Refund Club!

> 现实版 DDLC：一场被莫妮卡接管的退款事故
> 非官方同人二创，用代码（[Remotion](https://www.remotion.dev/)）做的约 3 分钟短片。

一次《堡垒之夜》联动的冲动消费：原本可以用已有 V 币单买莫妮卡。为了让文学部到齐，又花 ¥91.87 充值。想退款时，游戏报 `UE::IoStore::SignatureError … (Pak is invalid)`，启动器的文件验证却显示无异常。最后退回 1,800 V 币，现金没退成，文学部只剩莫妮卡。片中的界面重现与角色对白包含剧情演绎。

## 结构

| 幕 | 场景 | 内容 |
|---|---|---|
| 序 | coldOpen / title | 「根据真实经历改编」→ 全彩四人依次亮相 → 故障画面短暂只留下莫妮卡 |
| ACT 1 全员团圆 | shop / purchase | 1,400 V币够单买莫妮卡 → 不想拆散文学部 → PayPro Global 实付 ¥91.87 充 2,400 → 四人全部「已拥有」→ 余额 800 → 全员 Happy Ending |
| ACT 2 理智回笼 | regret | 画面褪色 → 银行扣款通知 → 小账本（下周生活费）→ 决定退掉三人同捆包 → 启动游戏 |
| ACT 3 莫妮卡的警告 | error / verify | 启动报错 → 验证显示未发现异常 → `monika.chr` 串台 → 线稿莫妮卡从黑暗中现身 |
| ACT 4 亲手删除 | struggle / deletion | 想过冻结银行卡、发邮件 → 放弃退现金 → 点击「取消三人同捆包」→ 纱世里、优里、夏树碎成像素 → 退回 1,800，余额 2,600 |
| ACT 5 Just Monika | aftermath / room / justMonika / credits | 结算页 → 莫妮卡的教室 → 满屏 Just Monika. → 真实截图 → 彩蛋报错 `(You are valid ♥)` |

## 渲染

需要 Node 18+ 和 Python 3（带 Pillow，只在重新生成素材时用到）。

```bash
npm ci
npm run render          # 先生成配乐，再渲染 out/just-monika.mp4（1920×1080，60fps）
```

其它命令：

```bash
npm run studio          # 在浏览器里预览、逐帧拖动、改文案
npm run audio           # 只重新生成配乐 public/audio/soundtrack.wav
npm run assets          # 用 assets/source/ 里的截图重新裁切 public/img/
npm run gen             # 处理 assets/generated/ 里的 AI 生成图，替换对应的代码绘图（见 docs/image-generation.md）
node scripts/stills.mjs out/stills 1120 5400  # 按 60fps 输出帧号导出画面
```

Remotion 第一次渲染时会自动下载 Chrome Headless Shell。已经装好的话可以用 `REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render` 指定。

### 本地 EXT-07 素材

克隆后可直接用上面的命令渲染。工程会使用仓库现有的截图、线稿和 Q 版素材。渲染时如果检测到本地替换素材，则在对应镜头使用替换素材。

有额外的转台、简中商城截图、教室图、文学部合照和 Q 版贴纸时，把它们放在 `assets/ext07/`。可用 `--import-from` 从同一目录按原始文件名导入，文件名见 `scripts/prepare_ext07.py`。转台处理需要 FFmpeg 和 `libvpx-vp9`。转换结果写入 `public/img/ext07/`。

```bash
uv run --no-project --with pillow python scripts/prepare_ext07.py
```

如果有片头四人 RGBA 拼图和故障段肖像，可分别放在 `assets/generated/ext07-title-club.png` 和 `assets/generated/ext07-monika-chair-style.png`。只处理片头时可加 `--title-only`。这批本地输入及其导出文件保存在 Git 忽略的目录。

## 代码在哪

- `src/timeline.ts`：唯一的时间轴，包括每个场景的时长、所有台词、点击和音效的时间点。画面和配乐都读这一个文件，所以改了台词或节奏之后重新跑一遍 `npm run render`，打字音和音效会自动对齐。
- `src/scenes/Act1-5.tsx`：五幕的画面。
- `src/components/LineArt.tsx`：手写 SVG 的四人线稿，局部上色（莫妮卡的绿眼睛和红领结、纱世里的红蝴蝶结、优里的紫发卡、夏树的红 X 发夹），带线条描出来的动画和「阴影遮眼 + 发光瞳孔」的表情。
- `src/components/Chibi.tsx`：Q 版小人，只在「删除」一幕出现，作为被销毁时的画面。
- `docs/image-generation.md`：想用 AI 生成图替换代码绘图时的出图清单，包括文件名、尺寸、提示词和参考图。放进 `assets/generated/` 后运行 `npm run gen` 就会自动替换，没放的图继续用代码绘制。
- `src/components/TextBox.tsx`：视觉小说对话框，有三种样式：普通 / 故障 / 莫妮卡。
- `scripts/build-audio.ts` + `scripts/audio/synth.ts`：纯代码合成的原创配乐和音效，包括主旋律、磁带停转、无人机低音、八音盒版主题、打字音。没有用任何现成的音乐。

## 素材与声明

- `assets/source/`：原版商城、Epic 宣传截图与事后海报。EXT-07 取用事后海报的单人裁图。
- `assets/ext07/`：简中商城、完整教室画面、文学部合照、Q 版贴纸源、三张储物柜头像和四段角色透明转台。转台用于购物及储物柜镜头，三个 Q 版角色用于像素删除。
- 恐怖元素控制在 T 级，只用暗红闪屏、画面故障、刘海阴影里发光的眼睛，没有血腥或原作里的过激桥段。
- Doki Doki Literature Club! © Team Salvato；Fortnite、Epic Games © Epic Games。本项目与以上公司无关，仅供个人纪念与交流。
