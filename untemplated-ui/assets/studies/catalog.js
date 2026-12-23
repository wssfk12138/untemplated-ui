// UTF-8 text uses LF for digests. Binary files use their original bytes.
const StudyCatalog = [
  {
    "id": "paper-light",
    "name": "Paper Shaders",
    "kind": "材质",
    "title": "纤维纸面",
    "site": "https://shaders.paper.design/paper-texture",
    "source": "https://registry.npmjs.org/@paper-design/shaders/-/shaders-0.0.84.tgz",
    "license": "Apache-2.0",
    "mode": "WebGL 2 脚本",
    "use": "短笺或封面需要斜光与纤维时，取 paper.js，按 shelf.js 的 paper 初始化。",
    "limit": "只铺纸面，正文另排。无 GPU 留平面纸色。改编自 Paper Shaders，保留 NOTICE。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "LICENSE",
        "form": "原件",
        "sha256": "c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4"
      },
      {
        "file": "NOTICE.txt",
        "fromPath": "NOTICE",
        "form": "原件",
        "sha256": "06cf1515dc4628ae4a10f04f394ce746c6edba1ad0ed5d3f7df7ab1781dfe868"
      },
      {
        "file": "paper.js",
        "fromPath": "dist/shaders/paper-texture.js + shader-mount + noise",
        "form": "打包适配",
        "sha256": "8b1f8497eb15730df6263a699b295ede29d07209e151dba537a74f8814f07852"
      }
    ]
  },
  {
    "id": "easing",
    "name": "Open Props",
    "kind": "材质",
    "title": "缓动与投影",
    "site": "https://open-props.style/",
    "source": "https://registry.npmjs.org/open-props/-/open-props-1.7.23.tgz",
    "license": "MIT",
    "mode": "CSS",
    "use": "从 ease.css 选一条曲线配已有运动距离，或从 shadows.css 选一档浮层阴影。",
    "limit": "属性名在根作用域，先查宿主同名变量。减少动态时跳过非必要位移。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "LICENSE",
        "form": "原件",
        "sha256": "fed3aa342094f6bb33701d09133c159a4c124e509ede255a889dd2c28ec3ab6e"
      },
      {
        "file": "ease.css",
        "fromPath": "easings.min.css",
        "form": "分发构建，去除外部调试映射引用（如有）",
        "sha256": "90dde9ca32e75d2a433c5588f03dafba91eddfb053bdda3ab12e40cfe22e3661"
      },
      {
        "file": "shadows.css",
        "fromPath": "shadows.min.css",
        "form": "分发构建，去除外部调试映射引用（如有）",
        "sha256": "e81abd6f1999d5635bbe1209b4467561dd8c8ba13ba13f2bcc0737b7fa342d65"
      }
    ]
  },
  {
    "id": "mark",
    "name": "Lucide Animated",
    "kind": "动作",
    "title": "收藏反馈",
    "site": "https://lucide-animated.com/",
    "source": "https://github.com/pqoqubbw/icons/tree/0f9920917a5d45d1d263299d56f9015c69c21b70",
    "license": "MIT + 原图许可",
    "mode": "React 源码",
    "use": "书签动作结束后保留选中形状与可访问状态。",
    "limit": "依赖 motion/react 与宿主 cn。保留 Lucide、Feather 和本实现的许可，勿批量拉取图标站。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/pqoqubbw/icons/0f9920917a5d45d1d263299d56f9015c69c21b70/LICENSE",
        "form": "原件",
        "sha256": "b77c01c81935b05f8f5ec43652cd6a29675e1b1b7505ac66cd9ac1f4ef4ac3ef"
      },
      {
        "file": "LUCIDE.txt",
        "fromPath": "https://raw.githubusercontent.com/lucide-icons/lucide/HEAD/LICENSE",
        "form": "原件",
        "sha256": "b495047bd93a9b06913511076f504daba17d5bbeb3e0650f3bb53a4220329c57"
      },
      {
        "file": "bookmark.tsx",
        "fromPath": "icons/bookmark.tsx",
        "form": "原件",
        "sha256": "3cc4e20a194b9c2c329b4603b29ac3eb35e6b3f2e16124d5f936abdf7b2e9918"
      }
    ]
  },
  {
    "id": "title-serif",
    "name": "Adobe 思源宋体",
    "kind": "排印",
    "title": "中文标题",
    "site": "https://source.typekit.com/source-han-serif/cn/",
    "source": "https://raw.githubusercontent.com/adobe-fonts/source-han-serif/release/SubsetOTF/CN/SourceHanSerifCN-SemiBold.otf",
    "license": "OFL 1.1",
    "mode": "WOFF2 子集",
    "use": "需要紧凑标题与衬线细节时，采用 Study Ink。",
    "limit": "演示字集，非全量字体。真实内容查缺字，另配系统宋体。改制仍按 OFL 分发。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/adobe-fonts/source-han-serif/release/LICENSE.txt",
        "form": "原件",
        "sha256": "9ff5bb567e1b92c801fc1069e5fbf992ff8efccacb9db94e5959a5b3ba9bb903"
      },
      {
        "file": "ink.woff2",
        "fromPath": "https://raw.githubusercontent.com/adobe-fonts/source-han-serif/release/SubsetOTF/CN/SourceHanSerifCN-SemiBold.otf",
        "form": "OFL 演示子集，重命名并转换为 WOFF2",
        "sha256": "ae6fb67c2d03a129ef58aef08be8a83f3b0265f73abd183257a059779fefc6ac"
      },
      {
        "file": "CREDIT.txt",
        "fromPath": "",
        "form": "作品与来源说明",
        "sha256": "e028b8854444fe1ccb1c4dc850a736e5ed72319941c00d44df8f6e41e2ea1c60"
      }
    ]
  },
  {
    "id": "hand",
    "name": "霞鹜文楷",
    "kind": "排印",
    "title": "题记与边注",
    "site": "https://github.com/lxgw/LxgwWenKai",
    "source": "https://raw.githubusercontent.com/lxgw/LxgwWenKai/main/fonts/TTF/LXGWWenKai-Regular.ttf",
    "license": "OFL 1.1",
    "mode": "WOFF2 子集",
    "use": "只给短批注用 Study Hand，检查小字号的撇捺。",
    "limit": "避免用于紧密表格。子集外依赖系统回退，改制保留 OFL。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/lxgw/LxgwWenKai/HEAD/OFL.txt",
        "form": "原件",
        "sha256": "4248ee53f0c37edaf4cfabe67ef620f8eef50cb2700d090c59337919d6539f1b"
      },
      {
        "file": "hand.woff2",
        "fromPath": "https://raw.githubusercontent.com/lxgw/LxgwWenKai/main/fonts/TTF/LXGWWenKai-Regular.ttf",
        "form": "OFL 演示子集，重命名并转换为 WOFF2",
        "sha256": "8002c5d0c7cf7cbfe15ca19619c44ca93be64fe6d69c2da6b29c1ef6460bb703"
      },
      {
        "file": "CREDIT.txt",
        "fromPath": "",
        "form": "作品与来源说明",
        "sha256": "7169b00e01e035cc3df0c7ada421b1a4b1406106c85ce27cfd6ddbe4ca472bc9"
      }
    ]
  },
  {
    "id": "body-sans",
    "name": "Noto Sans CJK",
    "kind": "排印",
    "title": "清晰正文",
    "site": "https://github.com/notofonts/noto-cjk",
    "source": "https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf",
    "license": "OFL 1.1",
    "mode": "WOFF2 子集",
    "use": "在中文正文试排 Study Text，同时检查数字、标点、拉丁文字。",
    "limit": "仅为演示字集，长文或多语种另选完整字库和回退，保留 OFL。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/notofonts/noto-cjk/HEAD/Sans/LICENSE",
        "form": "原件",
        "sha256": "6a73f9541c2de74158c0e7cf6b0a58ef774f5a780bf191f2d7ec9cc53efe2bf2"
      },
      {
        "file": "text.woff2",
        "fromPath": "https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf",
        "form": "OFL 演示子集，重命名并转换为 WOFF2",
        "sha256": "445a9920e8af96745ad6d0acf72549ac9b0fd3ab926c2f3639c75b7dafa605bb"
      },
      {
        "file": "CREDIT.txt",
        "fromPath": "",
        "form": "作品与来源说明",
        "sha256": "8155117b381b2516c268c9f78e40daf032766b3f03eb2ccb3a821b4316415310"
      }
    ]
  },
  {
    "id": "sketch",
    "name": "Rough.js",
    "kind": "材质",
    "title": "手绘标注",
    "site": "https://roughjs.com/",
    "source": "https://registry.npmjs.org/roughjs/-/roughjs-4.6.6.tgz",
    "license": "MIT",
    "mode": "浏览器脚本",
    "use": "用 rough.svg 补一处笔划，固定 seed，避免每次切换都跳变。",
    "limit": "图形与文字分层。保持正文、焦点和坐标刻度清晰。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "LICENSE",
        "form": "原件",
        "sha256": "dca9a392272606ac748ac0976a2a1133f14eef841c27beaa51a844d53c56a09d"
      },
      {
        "file": "rough.js",
        "fromPath": "bundled/rough.js",
        "form": "分发构建，去除外部调试映射引用（如有）",
        "sha256": "6853af8619532f3939b156cd16824d2e14f31e71d3df306ad5558eeafacab194"
      },
      {
        "file": "hachure-fill-LICENSE.txt",
        "fromPath": "https://registry.npmjs.org/hachure-fill/-/hachure-fill-0.5.2.tgz",
        "form": "原件",
        "sha256": "5e807b516a9be9229ed459880bf353a336e2d947867247290680d437017be391"
      },
      {
        "file": "points-on-path-LICENSE.txt",
        "fromPath": "https://registry.npmjs.org/points-on-path/-/points-on-path-0.2.1.tgz",
        "form": "原件",
        "sha256": "b6fc1f7f1d96a48bc97176f3dcef959e364c5c17ba44167511de421500a86c6c"
      },
      {
        "file": "points-on-curve-LICENSE.txt",
        "fromPath": "https://registry.npmjs.org/points-on-curve/-/points-on-curve-0.2.0.tgz",
        "form": "原件",
        "sha256": "e9754a00aebde654e80f40bcf41dab667d6a41dfbbd2912bcf14fb07d468bf71"
      },
      {
        "file": "path-data-parser-LICENSE.txt",
        "fromPath": "https://registry.npmjs.org/path-data-parser/-/path-data-parser-0.1.0.tgz",
        "form": "原件",
        "sha256": "e9754a00aebde654e80f40bcf41dab667d6a41dfbbd2912bcf14fb07d468bf71"
      }
    ]
  },
  {
    "id": "panel",
    "name": "Motion Primitives",
    "kind": "动作",
    "title": "切换面板",
    "site": "https://motion-primitives.com/docs/morphing-popover",
    "source": "https://github.com/ibelick/motion-primitives/tree/120f64f6ca60348e251f929e9c81f11ccbe45eda",
    "license": "MIT",
    "mode": "React 源码",
    "use": "观察同一位置切换内容时的进出次序与高度处理。",
    "limit": "依赖 motion/react 和项目工具。宿主补对应焦点、键盘和减少动态处理。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/ibelick/motion-primitives/120f64f6ca60348e251f929e9c81f11ccbe45eda/LICENCE.md",
        "form": "原件",
        "sha256": "f668f5ef3635eb906f10b1eea9a32e449eb6e1a183ab6879ef6d56c0980dd2f3"
      },
      {
        "file": "transition-panel.tsx",
        "fromPath": "components/core/transition-panel.tsx",
        "form": "原件",
        "sha256": "1b3c67058a09a560a034b7fe52ad1c205b589a63ed80055900e8a66830db0be2"
      }
    ]
  },
  {
    "id": "carousel",
    "name": "Embla Carousel",
    "kind": "动作",
    "title": "图片滑动吸附",
    "site": "https://www.embla-carousel.com/docs/examples/predefined",
    "source": "https://registry.npmjs.org/embla-carousel/-/embla-carousel-8.6.0.tgz",
    "license": "MIT",
    "mode": "浏览器脚本",
    "use": "用 EmblaCarousel 组织同一组图片，选择事件同步图名与位置。",
    "limit": "保留上下项按钮，纵向滚动可离开。控件放在可滑区域之外。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/davidjerleke/embla-carousel/v8.6.0/LICENSE",
        "form": "原件",
        "sha256": "992490064b90ec94c302fe5f29dcc14cb44145857064e46f9ffe6c8f511c1093"
      },
      {
        "file": "embla.js",
        "fromPath": "embla-carousel.umd.js",
        "form": "分发构建，去除外部调试映射引用（如有）",
        "sha256": "f05b5dbfe37d79b636b9db74ad04ed5e99b4bce369d781b0fb38b0b2ac619e66"
      }
    ]
  },
  {
    "id": "wait",
    "name": "UI Ball · LDRS",
    "kind": "动作",
    "title": "等待指示",
    "site": "https://uiball.com/ldrs/",
    "source": "https://registry.npmjs.org/ldrs/-/ldrs-1.1.9.tgz",
    "license": "MIT",
    "mode": "自定义元素",
    "use": "在真实等待期间短暂挂载 study-ring，同时说明在等什么。",
    "limit": "操作结束立即卸载。减少动态用文字，避免制造假等待。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "LICENSE",
        "form": "原件",
        "sha256": "a5eec27aa25883d6f33b5b9fa0b49da3be232a46cd0a62819de03926146bc7ea"
      },
      {
        "file": "ring.js",
        "fromPath": "dist/elements/ring.js",
        "form": "打包适配",
        "sha256": "d17ac137d7352b8c55db903b805b2934407f82fd3c2e4cb140f768a162be51bf"
      }
    ]
  },
  {
    "id": "sound",
    "name": "Kenney · Interface Sounds",
    "kind": "动作",
    "title": "界面提示音",
    "site": "https://kenney.nl/assets/interface-sounds",
    "source": "https://kenney.nl/assets/interface-sounds",
    "license": "CC0",
    "mode": "OGG 音频",
    "use": "短点击、成功确认和返回各一声。用户主动启用后再播放。",
    "limit": "默认静音。播放受阻或设备不支持 OGG 时，仍有可见状态。",
    "files": [
      {
        "file": "click_001.ogg",
        "fromPath": "Audio/click_001.ogg",
        "form": "原件",
        "sha256": "ccfb7fa0cccdd9faec0eb16033c732b1e308d139d80f799161495d58f7adcdb9"
      },
      {
        "file": "confirmation_002.ogg",
        "fromPath": "Audio/confirmation_002.ogg",
        "form": "原件",
        "sha256": "33b17a9a9a2397c62b285c52c33a907fdffb476909c99e42dde603f6a7a8b12c"
      },
      {
        "file": "back_001.ogg",
        "fromPath": "Audio/back_001.ogg",
        "form": "原件",
        "sha256": "07db973f79f6ae0f2edc34561e7592e24d0577455919fb602cb8ecc0da991dcf"
      },
      {
        "file": "LICENSE.txt",
        "fromPath": "License.txt",
        "form": "原件",
        "sha256": "407f485c8ba302e31f4b5361c1a88ed56b0e8d16fd36bb16bc4e52b700785390"
      }
    ]
  },
  {
    "id": "drawer",
    "name": "coss ui",
    "kind": "布局与输入",
    "title": "临时抽屉",
    "site": "https://coss.com/ui/docs/components/drawer",
    "source": "https://github.com/cosscom/ui/tree/30e2d2bc4fdfa71087dd9d14cb309323023e7fd2",
    "license": "MIT",
    "mode": "React 源码",
    "use": "用于临时参数和短分支。回看遮罩、方向、焦点与手势分工。",
    "limit": "依赖 Base UI 和组件库的本地工具。高频主操作留在外面。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/cosscom/ui/30e2d2bc4fdfa71087dd9d14cb309323023e7fd2/LICENSE",
        "form": "原件",
        "sha256": "c5fd4e7b2b9cc46c144299257369d50ad025fda76e7d731928c7301810c02227"
      },
      {
        "file": "drawer.tsx",
        "fromPath": "packages/ui/src/components/drawer.tsx",
        "form": "原件",
        "sha256": "5a35d6e90b51ec1722bec3397cb7a8476a0d01bf0c1b75cf07c1f884654fd296"
      }
    ]
  },
  {
    "id": "combo",
    "name": "Adobe React Aria",
    "kind": "布局与输入",
    "title": "组合输入框",
    "site": "https://react-aria.adobe.com/ComboBox",
    "source": "https://github.com/adobe/react-spectrum/tree/0a1095a6a976069c521c96e0fab5d1ee3ec27e35",
    "license": "Apache-2.0",
    "mode": "React Aria 源码",
    "use": "参考输入、筛选、选中和清空之间的状态分离。",
    "limit": "位于 React Aria Components 源树，含内部依赖。实装用宿主匹配版的公共组件接口。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/adobe/react-spectrum/0a1095a6a976069c521c96e0fab5d1ee3ec27e35/LICENSE",
        "form": "原件",
        "sha256": "7dfe6526888bac51759c99f9a51262ba2711a8c12a067f2181609dd9a4066b84"
      },
      {
        "file": "ComboBox.tsx",
        "fromPath": "https://raw.githubusercontent.com/adobe/react-spectrum/0a1095a6a976069c521c96e0fab5d1ee3ec27e35/packages/react-aria-components/src/ComboBox.tsx",
        "form": "原件",
        "sha256": "b0e2f5b41e3a2a7d11b934085fc6f22f72af22926a60401c0a4257d8062bcbe1"
      }
    ]
  },
  {
    "id": "split",
    "name": "Android 官方自适应样例",
    "kind": "布局与输入",
    "title": "列表与详情",
    "site": "https://github.com/android/adaptive-apps-samples/tree/main/CanonicalLayouts",
    "source": "https://github.com/android/adaptive-apps-samples/tree/fd63bdc8ea013a526d8f651c1c52ba1b428bf257",
    "license": "Apache-2.0",
    "mode": "Compose 源码",
    "use": "参考 Android 窗口伸缩时选中项和返回栈如何连续。",
    "limit": "依赖 AndroidX 和完整示例工程。不要只按设备名判断栏数。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/android/adaptive-apps-samples/fd63bdc8ea013a526d8f651c1c52ba1b428bf257/LICENSE.md",
        "form": "原件",
        "sha256": "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30"
      },
      {
        "file": "ListDetailSample.kt",
        "fromPath": "CanonicalLayouts/list-detail-compose/app/src/main/java/com/example/listdetailcompose/ui/ListDetailSample.kt",
        "form": "原件",
        "sha256": "ab6a181421ed8bb2023e243a1a75087d1492fbd2837cce3326c42c9e0eae98e1"
      }
    ]
  },
  {
    "id": "toggle",
    "name": "Uiverse · Galaxy",
    "kind": "布局与输入",
    "title": "滑动开关",
    "site": "https://uiverse.io/",
    "source": "https://github.com/uiverse-io/galaxy/tree/adbd2adde0a299a3956ea288fb444ec01891ca41",
    "license": "MIT",
    "mode": "HTML / CSS 源码",
    "use": "研究 AbanoubMagdy1 的开关位移，抽取时限定样式作用域。",
    "limit": "示例存为文本。补明确标签、键盘焦点、减少动态与禁用态。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/uiverse-io/galaxy/adbd2adde0a299a3956ea288fb444ec01891ca41/LICENSE",
        "form": "原件",
        "sha256": "7feadcd7a611d37a4546c99f63a162bdf65656137828ebcba92e57dccfa368a4"
      },
      {
        "file": "switch.html.txt",
        "fromPath": "https://raw.githubusercontent.com/uiverse-io/galaxy/adbd2adde0a299a3956ea288fb444ec01891ca41/Toggle-switches/AbanoubMagdy1_pink-panda-32.html",
        "form": "原件",
        "sha256": "c30d53337cee0ccb5ff8b9787f5ee6aeabad0c7115547697b4f2bdfe6f585f9d"
      }
    ]
  },
  {
    "id": "bars",
    "name": "Charts.css",
    "kind": "数据",
    "title": "单系列柱形",
    "site": "https://chartscss.org/examples/",
    "source": "https://registry.npmjs.org/charts.css/-/charts.css-1.2.0.tgz",
    "license": "MIT",
    "mode": "CSS",
    "use": "保留真实表格，按共同上限计算正值柱高。",
    "limit": "列名和单位始终可读。缺失不按零处理，多系列先看是否需要另图。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "LICENSE",
        "form": "原件",
        "sha256": "9fb5b4c3525591873b594a923ebe0e85f54715b6880d5fb5230a1b1d719f5521"
      },
      {
        "file": "charts.css",
        "fromPath": "dist/charts.min.css",
        "form": "分发构建，去除外部调试映射引用（如有）",
        "sha256": "ac1c53ef4b6e5b65cdfc86151c3f3832cb4ce23308261f3570f46177b07a1903"
      }
    ]
  },
  {
    "id": "line",
    "name": "Apache ECharts",
    "kind": "数据",
    "title": "多系列趋势",
    "site": "https://echarts.apache.org/examples/zh/index.html",
    "source": "https://registry.npmjs.org/echarts/-/echarts-6.1.0.tgz",
    "license": "Apache-2.0",
    "mode": "浏览器脚本",
    "use": "用 ECharts 共享时轴，颜色之外再用线型和点形区分。",
    "limit": "适合真正需要交互的图表。提供文本概览和数值表，保留 Apache NOTICE 与依赖许可。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "LICENSE",
        "form": "原件",
        "sha256": "634293835b43a6dd2094fa39182a3d9a6b9ca43b7fdb9ac354e8037af2a3093a"
      },
      {
        "file": "NOTICE.txt",
        "fromPath": "NOTICE",
        "form": "原件",
        "sha256": "88c2418a8ab4dba3486b263600ab39e0c78c36142ddfa4167ed3d9c3a2d2ab38"
      },
      {
        "file": "echarts.js",
        "fromPath": "dist/echarts.min.js",
        "form": "分发构建，去除外部调试映射引用（如有）",
        "sha256": "b66b25aeb4df84e33199dc21694014d336d222cbd9deb0e5a7c14bd6aa0d0fd0"
      },
      {
        "file": "D3-LICENSE.txt",
        "fromPath": "licenses/LICENSE-d3",
        "form": "原件",
        "sha256": "e1211892da0b0e0585b7aebe8f98c1274fba15bafe47fa1f4ee8a7a502c06304"
      },
      {
        "file": "zrender-LICENSE.txt",
        "fromPath": "https://registry.npmjs.org/zrender/-/zrender-6.1.0.tgz",
        "form": "原件",
        "sha256": "55ea01207028f76d844678511f29fc800f8a1e67a8a0fe80470128677847ad32"
      },
      {
        "file": "tslib-CopyrightNotice.txt",
        "fromPath": "https://registry.npmjs.org/tslib/-/tslib-2.3.0.tgz",
        "form": "原件",
        "sha256": "0d8f66cd4afb566cb5b7e1540c68f43b939d3eba12ace290f18abc4f4cb53ed0"
      },
      {
        "file": "tslib-LICENSE.txt",
        "fromPath": "https://registry.npmjs.org/tslib/-/tslib-2.3.0.tgz",
        "form": "原件",
        "sha256": "5989359645911c04a140c49d89496b13feca980bbf36d2250a12d3b9d06250d6"
      }
    ]
  },
  {
    "id": "flow",
    "name": "React Flow",
    "kind": "数据",
    "title": "节点与分支",
    "site": "https://reactflow.dev/examples",
    "source": "https://github.com/xyflow/xyflow/tree/a50bf035631cc993177a5d93745363433bba71ab",
    "license": "MIT 核心",
    "mode": "React 源码",
    "use": "关系决定任务时，查看默认节点、连接及视图调整。",
    "limit": "使用开源核心示例，需 @xyflow/react 与宿主样式。简单顺序用列表即可。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/xyflow/xyflow/a50bf035631cc993177a5d93745363433bba71ab/LICENSE",
        "form": "原件",
        "sha256": "023119ac20fb1c8c9930abe0bcd196989a1960388529a96fc43cebf96f07c9ff"
      },
      {
        "file": "Basic.tsx",
        "fromPath": "https://raw.githubusercontent.com/xyflow/xyflow/a50bf035631cc993177a5d93745363433bba71ab/examples/react/src/examples/Basic/index.tsx",
        "form": "原件",
        "sha256": "5086cc20b7dacf05ff6423a99c7a0b7d261ab4c7369afba6e438f41f101b443c"
      }
    ]
  },
  {
    "id": "sidebar",
    "name": "shadcn/ui Blocks",
    "kind": "布局与输入",
    "title": "业务侧栏",
    "site": "https://ui.shadcn.com/blocks",
    "source": "https://github.com/shadcn-ui/ui/tree/c666d3cf934de461faf5ebfb24717cf06ab3bbd5",
    "license": "MIT",
    "mode": "React 源码",
    "use": "提取搜索、层级与主内容之间的空间关系。",
    "limit": "只含布局片段，依赖对应的 registry 组件。窄屏重新考虑主操作位置。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/shadcn-ui/ui/c666d3cf934de461faf5ebfb24717cf06ab3bbd5/LICENSE.md",
        "form": "原件",
        "sha256": "1564074e13439397221ffd522e2e504d56561994a23d371aa5e3ad43e4f5423f"
      },
      {
        "file": "app-sidebar.tsx",
        "fromPath": "https://raw.githubusercontent.com/shadcn-ui/ui/c666d3cf934de461faf5ebfb24717cf06ab3bbd5/apps/v4/registry/bases/aria/blocks/sidebar-01/components/app-sidebar.tsx",
        "form": "原件",
        "sha256": "37c1e9ea51d03759ce5c40716660235369647673b9358dce9a172dae37dd3eca"
      },
      {
        "file": "page.tsx",
        "fromPath": "https://raw.githubusercontent.com/shadcn-ui/ui/c666d3cf934de461faf5ebfb24717cf06ab3bbd5/apps/v4/registry/bases/aria/blocks/sidebar-01/page.tsx",
        "form": "原件",
        "sha256": "1a03adc4fed85ba91f1b5f319cfa492c7a8ee5fb65c7712874063297776bb8a4"
      }
    ]
  },
  {
    "id": "bitmap",
    "name": "方舟像素字体",
    "kind": "像素",
    "title": "像素中文字",
    "site": "https://ark-pixel-font.takwolf.com/playground.html",
    "source": "https://ark-pixel-font.takwolf.com/ark-pixel-12px-monospaced-zh_hans.otf.woff2",
    "license": "OFL 1.1",
    "mode": "完整上游 Web 字体",
    "use": "方舟像素简中等宽 12px，按整数倍试排短标题和页码。",
    "limit": "长正文另选清晰字体。注意字体许可与生成工具许可分开。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/TakWolf/ark-pixel-font/HEAD/LICENSE-OFL",
        "form": "原件",
        "sha256": "3ab41567e68e3988ba1ef16dd2644eca95ca5648ea12e7d46e6287fc0bbe5aee"
      },
      {
        "file": "pixel.woff2",
        "fromPath": "https://ark-pixel-font.takwolf.com/ark-pixel-12px-monospaced-zh_hans.otf.woff2",
        "form": "原件",
        "sha256": "ef20cc30b10e85b39a7196d57253567f5f31cb65a9e7638fa9dfc4a2c8fc6a5f"
      }
    ]
  },
  {
    "id": "bits",
    "name": "Pixelarticons Free",
    "kind": "像素",
    "title": "像素图标",
    "site": "https://pixelarticons.com/free/",
    "source": "https://registry.npmjs.org/pixelarticons/-/pixelarticons-2.4.2.tgz",
    "license": "MIT · 免费集",
    "mode": "16 枚 SVG",
    "use": "按 24px 网格放置图标，触控热区另算。",
    "limit": "仅来自免费包。歧义动作保留动词，独立图标提供可访问名称。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "LICENSE",
        "form": "原件",
        "sha256": "eb113ac5006542496193a0641f8e90dcaf392e5025540ba45c2ee042af3ae51d"
      },
      {
        "file": "chevron-left.svg",
        "fromPath": "svg/chevron-left.svg",
        "form": "原件",
        "sha256": "264dbd0445ec38c10b97f8d7296bf1b0f9b5c68d96a99a140b64f04a509fd30c"
      },
      {
        "file": "chevron-right.svg",
        "fromPath": "svg/chevron-right.svg",
        "form": "原件",
        "sha256": "b4f9b4e2317ac4ff07ac6291eaead2e6c553d3cea8e63163f520843561c3fe8c"
      },
      {
        "file": "book-open.svg",
        "fromPath": "svg/book-open.svg",
        "form": "原件",
        "sha256": "a36417e30abc82e93e37ffa844c791fece78c99e445a7710bf63d37df7199859"
      },
      {
        "file": "bookmark.svg",
        "fromPath": "svg/bookmark.svg",
        "form": "原件",
        "sha256": "444956b195922980bc174394c7638ea63a1c14a4d0ca3e2a6efd54fbc936b314"
      },
      {
        "file": "check.svg",
        "fromPath": "svg/check.svg",
        "form": "原件",
        "sha256": "539e0df8b4519ae07a2d803d10b27be6343819a7912f0c038745cfa65fcd37db"
      },
      {
        "file": "save.svg",
        "fromPath": "svg/save.svg",
        "form": "原件",
        "sha256": "8a2a2bec7634d7aabf33df56cbf48738c307f4bfece1ad6346f32a75552f11db"
      },
      {
        "file": "sun.svg",
        "fromPath": "svg/sun.svg",
        "form": "原件",
        "sha256": "ff5cb5e362f1a3bd145a10ecb58dfa2bbe0f15f56dcf7c08f2a04e2a58bd41b4"
      },
      {
        "file": "moon.svg",
        "fromPath": "svg/moon.svg",
        "form": "原件",
        "sha256": "93b21e16334e65b49bf7c7061dc1f23168e47343a3fbc90ecd9cc75fd089e108"
      },
      {
        "file": "volume.svg",
        "fromPath": "svg/volume.svg",
        "form": "原件",
        "sha256": "c9895ad51fd37398fcace251958991487a57ff2ce0fb0e1368bf5ab0bb94dd64"
      },
      {
        "file": "search.svg",
        "fromPath": "svg/search.svg",
        "form": "原件",
        "sha256": "ed931ec3576a46cc2f10d53b4643a4f19f5e4cec8e7ae943c4f6db81d384b5e5"
      },
      {
        "file": "home.svg",
        "fromPath": "svg/home.svg",
        "form": "原件",
        "sha256": "da320202d53ae29fbdf803838b64e7980f946a1c3622c7b7b76c6a215a1ea7c3"
      },
      {
        "file": "heart.svg",
        "fromPath": "svg/heart.svg",
        "form": "原件",
        "sha256": "6a927c32de0e8277a7cb6172d535f3028834b9b2dea2709ca08413909dee2c02"
      },
      {
        "file": "image.svg",
        "fromPath": "svg/image.svg",
        "form": "原件",
        "sha256": "f2b50c253c8c89472f47ffda753c93df1a8543bb77e5994d4ba409ecade9c20a"
      },
      {
        "file": "pause.svg",
        "fromPath": "svg/pause.svg",
        "form": "原件",
        "sha256": "bb0d7c604ef327a7aaf8191c91d599021775d822a30af8b34e95201972ba1c14"
      },
      {
        "file": "play.svg",
        "fromPath": "svg/play.svg",
        "form": "原件",
        "sha256": "8eec58406f163768ae14decd69026746ec07baedfd90ab49e3832bf9b14aff65"
      },
      {
        "file": "close.svg",
        "fromPath": "svg/close.svg",
        "form": "原件",
        "sha256": "9944c7d86468bffbcabdf3e94e03736b58eb0f8a38dba7844201a048f2d2aa6e"
      }
    ]
  },
  {
    "id": "pixel-key",
    "name": "8bitcn/ui",
    "kind": "像素",
    "title": "按钮与进度",
    "site": "https://www.8bitcn.com/docs/components/button",
    "source": "https://github.com/TheOrcDev/8bitcn-ui/tree/c6258dc3fa5376441aa82b88b5e42b5cf7611bc9",
    "license": "MIT · 代码",
    "mode": "React 源码",
    "use": "对照像素切角和按压落差，检查进度端点。",
    "limit": "组件依赖 UI SDK 和本地兼容层。先补齐主题与依赖，未打包站点图像。",
    "files": [
      {
        "file": "LICENSE.txt",
        "fromPath": "https://raw.githubusercontent.com/TheOrcDev/8bitcn-ui/c6258dc3fa5376441aa82b88b5e42b5cf7611bc9/license.md",
        "form": "原件",
        "sha256": "1f7c401e999345dc159be2023cb7587d72e044f3e736b378dff8828a7060c31e"
      },
      {
        "file": "button.tsx",
        "fromPath": "components/ui/8bit/button.tsx",
        "form": "原件",
        "sha256": "3abdccde474961fb1f40dd0ca2121f361bad53c92de47533ea04fc860813f22e"
      },
      {
        "file": "progress.tsx",
        "fromPath": "components/ui/8bit/progress.tsx",
        "form": "原件",
        "sha256": "6d3f7ecb2e38bfc36e99c8ca7cacec5b53da022806d6d5209026f9b2a518b3d4"
      }
    ]
  },
  {
    "id": "irises",
    "name": "Getty · 梵高《鸢尾花》",
    "kind": "馆藏",
    "title": "蓝紫与橙黄",
    "site": "https://www.getty.edu/art/collection/object/103JNH",
    "source": "https://www.getty.edu/art/collection/object/103JNH",
    "license": "CC0 · 本幅图",
    "mode": "JPEG",
    "use": "梵高《鸢尾花》，1889。学习冷暖比例和白花形成的停顿。",
    "limit": "本幅 Getty 90.PA.20 开放图像，保留馆藏来源。不可据此推论网站其他作品可用。",
    "files": [
      {
        "file": "irises.jpg",
        "fromPath": "https://media.getty.edu/iiif/image/8c255d80-7382-46db-9fa8-892c0d37247e/full/!1200,1200/0/default.jpg",
        "form": "原件",
        "sha256": "d7f2f1df28a66fedf7fd38c1bdeb8a0e3940d2b805067b9cb4a586c8edb01e6f"
      },
      {
        "file": "CREDIT.txt",
        "fromPath": "",
        "form": "作品与来源说明",
        "sha256": "504019cd88f82e9a836fb201e47b0824c50d86250e373fd5d0c48c4359bcc506"
      }
    ]
  },
  {
    "id": "milkmaid",
    "name": "荷兰国立博物馆 ·《倒牛奶的女仆》",
    "kind": "馆藏",
    "title": "侧光与暗面",
    "site": "https://www.rijksmuseum.nl/en/collection/object/The-Milkmaid--42dd0e658c2979aec8e144d2357c55c0",
    "source": "https://www.rijksmuseum.nl/en/collection/SK-A-2344",
    "license": "公有领域 · 本幅图",
    "mode": "JPEG",
    "use": "维米尔《倒牛奶的女仆》，约 1660 年。以窗光和陶罐试配明暗层次。",
    "limit": "仅本幅 Rijksmuseum SK-A-2344 公有领域记录。使用时保留作者与馆藏号。",
    "files": [
      {
        "file": "milkmaid.jpg",
        "fromPath": "https://iiif.micr.io/QkOGy/full/!1200,1200/0/default.jpg",
        "form": "原件",
        "sha256": "85a48dce94bbeaa8c938231137b9ae86537fc596c1011184ff44bc11a178bf69"
      },
      {
        "file": "CREDIT.txt",
        "fromPath": "",
        "form": "作品与来源说明",
        "sha256": "1ef52c68a7565de5ce58386ad31977e68d4bc28f25d408f7d3c99c359f79f93a"
      }
    ]
  },
  {
    "id": "inspiration",
    "name": "控件设计参考",
    "kind": "原创研究",
    "title": "三张控件概念图",
    "site": "",
    "source": "",
    "license": "AI 生成参考",
    "mode": "PNG",
    "use": "像素、油画、玻璃的整体造型探索。核对材质层、轮廓与画风。",
    "limit": "AI 生成的静态参考。文字、可交互状态与按钮应在宿主中重新实现并验证。",
    "files": [
      {
        "file": "oil.png",
        "fromPath": "",
        "form": "AI 生成静态参考",
        "sha256": "9f23daa9fbdd64ca0bfa491a2196b6926402e20af12c9c8e07d02c7f8fed5c05"
      },
      {
        "file": "pixel.png",
        "fromPath": "",
        "form": "AI 生成静态参考",
        "sha256": "e25f8d5ef9f7b9ecc66a358699d96575c95753a3361ba62a07cfca09f95ce4df"
      },
      {
        "file": "glass.png",
        "fromPath": "",
        "form": "AI 生成静态参考",
        "sha256": "b62b9f362e9e042393ddd903b5288d37fdb5a5773f66cfd32f8be5894afb5dc6"
      },
      {
        "file": "CREDIT.txt",
        "fromPath": "",
        "form": "作品与来源说明",
        "sha256": "06b0d618d49a8b619828b448b104cb09f58c317c4313a4b310382843924ee4bc"
      }
    ]
  },
  {
    "id": "lenses",
    "name": "Liquid Glass UI · 光的形状",
    "kind": "原创研究",
    "title": "三景玻璃与光学引擎",
    "site": "https://github.com/bilalgursen/liquid-glass/tree/476bd84cf60d344ce76c76625bfde2ece43bfe4b",
    "source": "https://github.com/bilalgursen/liquid-glass/tree/476bd84cf60d344ce76c76625bfde2ece43bfe4b",
    "license": "MIT 引擎 · AI 生成底景",
    "mode": "WebGL 2 脚本和底景",
    "use": "用 glass.html 对照清透、柔雾与实色，按需取一张底景和一类控件。",
    "limit": "三张 AI 生成 PNG 封装在同名脚本中。引擎按 MIT 保留来源。完整示例用 --offline glass，非系统原生材质。",
    "files": [
      {
        "file": "coast.js",
        "fromPath": "",
        "form": "AI 生成底景，原始 PNG 的无损封装",
        "sha256": "7cd7523f59ad850802a0ab16484aa7aea596b45a82b5902ab51bda326c450a5e"
      },
      {
        "file": "amber.js",
        "fromPath": "",
        "form": "AI 生成底景，原始 PNG 的无损封装",
        "sha256": "343ba8796036657956a1ff883a44c89f2b0acbb720aee8d78bd70edeb75d330c"
      },
      {
        "file": "leaf.js",
        "fromPath": "",
        "form": "AI 生成底景，原始 PNG 的无损封装",
        "sha256": "1dade367875b6a27f49bb57f2afe3587fe6914dcf1ff335ea6abb8605ce21906"
      },
      {
        "file": "LICENSE.txt",
        "fromPath": "LICENSE",
        "form": "原件",
        "sha256": "d2efc5797d974d50e4a7e6270bd6564be163ce3406d58398c5ddbc886e08d669"
      },
      {
        "file": "CREDIT.txt",
        "fromPath": "",
        "form": "作品与来源说明",
        "sha256": "b13c57172288fd276eae145fe22840e7951924dd090c6a324dda390bc7a12bbb"
      },
      {
        "file": "engine.js",
        "fromPath": "src/components/liquid-glass/engine.ts",
        "form": "打包适配",
        "sha256": "b56e6d4b985d86c711afc02f33596994ba715a9d99348ac03c305faf05a4c21d"
      }
    ]
  }
];
if (typeof module!=="undefined" && module.exports) module.exports=StudyCatalog;
