# 图像生成需求清单

视频里有几处小图是代码画的：四人的线稿胸像、删除场景里的 Q 版小人、储物柜里三张联动皮肤卡。这份清单列出可以用 AI 生成图替换的每一张图：放在哪、多大、怎么写提示词。

**替换是自动的，也可以只做一部分**：没生成的图，视频里继续用代码绘制。

---

## 一、使用流程（3 步）

1. 按下面的清单出图，用表里的**文件名**保存到 `assets/generated/`。`.png` / `.jpg` / `.webp` 都可以，例如 `assets/generated/line_monika.png`。
2. 运行：
   ```bash
   pip install pillow      # 只需装一次
   npm run gen             # 自动拆层、抠图，生成 public/img/gen/ 和 src/generated-manifest.json
   ```
3. 用 `npm run studio` 预览，满意后 `npm run render` 出片。

想撤回某张图：把它从 `assets/generated/` 删掉，再跑一次 `npm run gen` 即可。

---

## 二、总览（按优先级）

| 优先级 | 文件名 | 内容 | 视频里出现的位置 | 画布 | 背景 |
|---|---|---|---|---|---|
| ★★★ | `line_monika` | 莫妮卡线稿胸像（微笑） | 00:07 标题合照、00:40 Happy End、**01:27 黑暗中现身**、01:46 光标自己移动时的残影、02:52 片尾 | 1200×1600（3:4） | 纯白 |
| ★★★ | `line_monika_creepy` | 同一张图，阴影遮住眼睛、瞳孔发光 | 00:06 闪屏、01:09 闪屏、**01:31「你刚刚，是想退掉谁呢？」** | 1200×1600 | 纯白 |
| ★★ | `line_sayori` | 纱世里线稿胸像 | 00:07 标题合照、00:40 Happy End | 1200×1600 | 纯白 |
| ★★ | `line_yuri` | 优里线稿胸像 | 同上 | 1200×1600 | 纯白 |
| ★★ | `line_natsuki` | 夏树线稿胸像 | 同上 | 1200×1600 | 纯白 |
| ★★ | `chibi_sayori` | 纱世里 Q 版全身 | 01:54 被删除、碎成像素 | 960×1360 | 纯绿 #00FF00 或透明 |
| ★★ | `chibi_yuri` | 优里 Q 版全身 | 01:57 被删除 | 960×1360 | 纯绿或透明 |
| ★★ | `chibi_natsuki` | 夏树 Q 版全身 | 02:00 被删除 | 960×1360 | 纯绿或透明 |
| ★ | `line_monika_closed` | 同一张图，闭眼笑 | 莫妮卡眨眼、02:54 片尾闭眼 | 1200×1600 | 纯白 |
| ★ | `tile_miku` | 初音未来上半身 | 01:53 储物柜、02:10 结算页 | 800×960（5:6） | 纯绿或透明 |
| ★ | `tile_kafka` | 卡芙卡上半身 | 同上 | 800×960 | 纯绿或透明 |
| ★ | `tile_perlica` | 佩丽卡上半身 | 同上 | 800×960 | 纯绿或透明 |

建议先做莫妮卡的两张。它们出场最多，也最显眼。

---

## 三、A 组：线稿胸像（局部上色）

这是整片的统一画风：**黑白线稿，只有几个部位有颜色**。

`npm run gen` 会把每张线稿拆成三层：**线条 / 上色部位 / 人物底色**。拆开以后，线条在黑暗场景里可以变成浅粉色，绿眼睛仍然是绿的；标题合照里四个人重叠的地方，后面的线条也不会透出来。所以下面几条规范比较重要。

### 统一规范

- **画布**：3:4，建议 1200×1600。更大也可以，只要比例相同。
- **背景**：纯白 `#FFFFFF`，不要纸纹、阴影、渐变、网点、边框。
- **线条**：黑色、干净、线宽统一，类似动画原画清稿。外轮廓略粗，内部线略细。**不要灰色大面积填充或排线阴影**（creepy 版除外），否则会被当成线条，变成一大块黑。
- **上色**：只给下表里的部位上色，颜色要**鲜艳、饱和**，太淡会被当成白色丢掉。其他部位全部留白，包括皮肤、头发和衣服。
- **构图（四张要一致）**：正面胸像，看向镜头。头顶在画面上方约 15–20% 处，两眼连线约在 43% 高度，下巴约在 60%，肩膀和胸口一直延伸到画面底边被裁掉。
- **轮廓线要闭合**：头发和肩膀外缘不要断开，否则人物底色层会缺失。
- 不要文字、签名、水印。

| 角色 | 只允许上色的部位 |
|---|---|
| 莫妮卡 | 翠绿色眼睛、红色领结。白色大蝴蝶结保持留白 |
| 纱世里 | 天蓝色眼睛、头顶左侧的红色蝴蝶结、红色领结 |
| 优里 | 紫色眼睛、刘海两侧的紫色发卡、红色领结 |
| 夏树 | 粉色眼睛、刘海上的红色 X 形发夹、两侧小发束上的红色小丝带、红色领结 |

### 提示词

英文提示词对大多数模型效果更稳定。`{…}` 部分按角色替换。

**通用正向（四人共用）**
```
clean anime line art, black ink lineart on a pure white background, front-facing bust portrait, looking at the viewer,
centered, head near the top, shoulders and chest cropped by the bottom edge, 3:4 portrait,
consistent bold line weight, closed outlines, no shading, no screentone, no gray fill,
monochrome line art with spot color ONLY on: {SPOT_PARTS}; everything else left white,
school uniform: blazer, white collared shirt, red neck ribbon bow, knit vest,
{CHARACTER}
```

**通用负向**
```
full color, colored hair, colored skin, shading, gradient, gray fill, crosshatching, screentone, paper texture,
background, scenery, sketchy lines, text, watermark, signature, frame, border, extra people,
blood, gore, wounds, rope, horror makeup
```

**`line_monika`**
- SPOT_PARTS：`emerald green eyes, red neck ribbon`
- CHARACTER：`Monika from Doki Doki Literature Club, gentle closed-mouth smile, very long coral-brown hair in a high ponytail tied with a large white ribbon bow (bow left uncolored), long side locks framing the face down to the chest, side-swept bangs with one strand between the eyes, a small ahoge`

**`line_monika_creepy`**（T 级恐怖：只靠氛围，不要血腥）
- 在 `line_monika` 那张图上做**局部重绘**（只改眼睛和额头），其他像素保持不动，这样视频切换时不会跳。
- 额外描述：`the upper face is shadowed by dense manga hatching lines falling from the bangs, irises glowing bright green with tiny pinpoint pupils, the exact same calm gentle smile, unsettling but not violent`
- 额外负向：`blood, tears of blood, bleeding eyes, wounds, rope, hanging, broken neck, sharp teeth, gore, horror monster`

**`line_monika_closed`**
- 同样在 `line_monika` 上局部重绘眼睛：`eyes closed in a happy upward curve (^ ^), same smile`

**`line_sayori`**
- SPOT_PARTS：`sky-blue eyes, big red bow, red neck ribbon`
- CHARACTER：`Sayori from Doki Doki Literature Club, short slightly messy strawberry-blonde bob hair, a big red bow on the top left of her head, bright cheerful open-mouth smile`

**`line_yuri`**
- SPOT_PARTS：`violet eyes, two small purple hair clips, red neck ribbon`
- CHARACTER：`Yuri from Doki Doki Literature Club, very long straight hair (left uncolored), straight bangs, long side locks falling past the chest, two small purple hair clips at the bangs, shy gentle smile with a light blush`

**`line_natsuki`**
- SPOT_PARTS：`pink eyes, red X-shaped hair clips, tiny red ribbons, red neck ribbon`
- CHARACTER：`Natsuki from Doki Doki Literature Club, short pink bob hair, small locks on both sides tied with tiny red ribbons, red X-shaped hair clips on the bangs, pouting tsundere expression with a tiny fang`

> 线稿里的头发不要上色。纱世里的发色、优里的紫发、夏树的粉发都留白，只靠发型和发饰区分人物。

---

## 四、B 组：Q 版全身（只在「删除」时出现）

用在 01:54 / 01:57 / 02:00。每个人只在一个 250×300 的小格子里停留约 1 秒，然后碎成像素飞走。**辨识度比细节重要**：头大、轮廓清楚、标志色明显。

- **画布**：960×1360，人物完整站立，脚贴近底边，左右居中。
- **背景**：纯绿 `#00FF00`（脚本自动抠图），能直接出透明 PNG 更好。这三个人身上没有绿色，用绿幕很安全。
- **画风**：Q 版约 2.5 头身，平涂动画色，深色干净描边，简单赛璐珞阴影，地面不要投影。

**通用正向**
```
cute chibi, 2.5 heads tall, full body standing, flat anime colors, clean dark outlines, simple cel shading,
solid pure green background (#00FF00), no ground shadow, centered, whole body visible,
school uniform: grey blazer, white shirt, red neck ribbon, orange knit vest, navy pleated skirt,
{CHARACTER}
```
**通用负向**：`background objects, scenery, text, watermark, multiple characters, cropped feet, green clothing, blood, gore`

- `chibi_sayori`：`Sayori from Doki Doki Literature Club, short strawberry-blonde hair, big red bow, sky-blue eyes, waving one hand, big happy smile`
- `chibi_yuri`：`Yuri from Doki Doki Literature Club, very long straight purple hair, purple hair clips, violet eyes, hands clasped in front, shy smile, blush`
- `chibi_natsuki`：`Natsuki from Doki Doki Literature Club, short pink bob, red X hair clips, small red ribbons, pink eyes, hands on hips, pouting`

---

## 五、C 组：储物柜里的联动皮肤卡

现在这三张卡是带「?」的剪影。画面上出现在 01:53 的储物柜和 02:10 的结算页。

- **画布**：800×960（5:6），上半身，裁到腰部。脸大约在画面上方 30% 处。卡片底部 22% 会被名字条盖住，重要内容不要放在下面。
- **背景**：纯绿或透明。卡片本身有底色渐变：初音未来青绿、卡芙卡紫红、佩丽卡浅蓝。
- **参考**：照着你储物柜里这三款皮肤实际的样子找参考图，出来的效果最贴合。

```
{CHARACTER} upper-body portrait, three-quarter view, anime game-art style, clean soft lighting,
solid pure green background (#00FF00), no text, no frame
```
- `tile_miku`：`Hatsune Miku, long teal twin tails`
- `tile_kafka`：`Kafka from Honkai: Star Rail, wine-red hair, sunglasses on head`
- `tile_perlica`：`Perlica from Arknights: Endfield`

> 初音未来有绿色头发，所以这张最好直接出**透明背景**；不行的话用纯白背景，别用绿幕，否则头发会被一起抠掉。

---

## 六、参考图去哪找

- **`assets/source/shop_screenshot.jpg`**（仓库里已有）：四人《堡垒之夜》皮肤的正面立绘，制服细节最准，可以直接当 img2img 或角色参考图用。
- **DDLC 游戏内立绘**：搜 `DDLC Monika sprite`、`DDLC Sayori sprite` 等。发型和发饰以这个为准。
- 别拿带血或恐怖内容的同人图当参考，免得生成出越界的东西。这次联动是 T 级，视频也保持 T 级。

## 七、保持一致的小技巧

1. 先把 `line_monika` 定稿，再用它当画风和构图参考去生成另外三人。可以用 ControlNet（lineart / openpose），或者在提示词里写 `same art style and framing as the reference`。
2. `creepy` 和 `closed` 两个变体一定要用局部重绘，只改眼睛。
3. 每出一张就跑一次 `npm run gen`，然后在 `npm run studio` 里拖到对应时间点看效果，不用等全部做完。

## 八、交付前自查

- [ ] 文件名和上表完全一致，放在 `assets/generated/`
- [ ] 线稿：背景纯白；线是黑的；没有灰色大块；上色部位够鲜艳；轮廓闭合
- [ ] Q 版和皮肤卡：背景是纯绿（四个角颜色一样），或者本身就是透明 PNG
- [ ] 四张胸像的头顶、眼睛、下巴高度大致对齐
- [ ] 跑完 `npm run gen`，`public/img/gen/` 里出现对应文件（线稿会生成 `line_` / `spot_` / `fill_` 三张）

---

## 附：`npm run gen` 做了什么

`scripts/prepare_generated.py`：

- **线稿**：按 3:4 底部对齐缩放到 1200×1600，然后拆成三层：
  - 暗且不饱和的像素是**线条**，视频里可以改成任意颜色；
  - 饱和的像素是**上色**，保持原色；
  - 从画面四周往里灌水填充，碰到线条为止，剩下的区域就是**人物底色**，用来遮住后面的东西。
- **Q 版 / 皮肤卡**：已经透明就直接用；四角是纯绿就抠绿幕并去掉边缘的绿色溢色；四角是白色，就把和边缘连通的白色当成背景去掉。
- 最后写入 `src/generated-manifest.json`，视频代码按它判断每张图是用生成图还是用代码绘制。
