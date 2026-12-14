# ConstructScope

**[打开在线演示](https://zhuolinli-jolin.github.io/ConstructScope-demo/?lang=zh)** · [打开模型内部](https://zhuolinli-jolin.github.io/ConstructScope-demo/?lang=zh&view=inside) · [措辞实验](https://zhuolinli-jolin.github.io/ConstructScope-demo/?lang=zh&view=wording) · [离线版](https://github.com/ZhuolinLi-Jolin/ConstructScope-demo/releases/tag/v0.1.1)

[English](README.md) · v0.1.1 · Live Demo

<img src="docs/images/qr-zh.png" alt="扫码打开中文版" width="150">

[下载演示二维码（SVG）](docs/images/qr-zh.svg) · [高清 PNG](docs/images/qr-zh.png)

**两种身份最可能选同一个答案，模型内部有什么不同？**

ConstructScope 帮助问卷设计者比较受访者身份、措辞和选项顺序如何影响模型的回答，再逐层查看词汇读出的差异。三个报告均来自 **Qwen3.5-4B 的真实实验**。

## 从一道题开始

点击上方「打开在线演示」即可体验。离线时，解压下载包，用浏览器打开 [web/index.html](web/index.html)，点击右上角「中文」。无需安装软件、申请密钥或下载模型。

> 总的来说，孩子学会独立思考比学会礼貌更重要。

在 **S05** 中，两种身份下排名第一的选项都是「同意」。将两种选项顺序下的归一化概率取平均，工人家长为 **32.54%**，工程师家长为 **43.60%**。

![S05 的回答与第 21 层词汇差异](docs/images/explorer.png)

1. 点击**打开模型内部**。在第 21 层点选 *doubted* 或 *reasoned*，查看两种选项顺序下的概率差。
2. 切换到**跨题身份差异**，观察哪些词反复出现。再选**扣除身份基线**，减去其余 14 题的平均差异。
3. 点击**播放**，观察 32 层的排名变化。进入完整报告，比较回答分布和概念投影信号。

这些词反映提示结束位置的相对概率差异。第 21 层是在查看数据后选出的案例。工程师的提示语还包含团队管理职责。

## 当提示语重复量表中的词

用 *support / oppose* 表达多数人的态度时，赞成组和反对组的平均同意度相差 **0.43 分**。换成量表里出现的 *agree / disagree*，分差为 **0.79 分**。点击图中的任意一行，可以对照完整提示语。两条横线分别表示各自分差的 95% 置信区间。

![两种措辞的分差与区间](docs/images/wording.png)

## 设计问卷与查看报告

- **设计研究**支持编辑模板、导入 CSV、检查措辞和预览提示语。刷新前下载 `study.json` 保存设计。
- **研究报告**支持切换组别、题目和选项顺序，导入结果，导出 CSV、SVG 和 PNG。
- **方法与数据**提供三份实测结果。网页回放已有实验，新问卷需要另行运行模型。

## 本地构建与验证

在仓库根目录使用 Node.js 22 执行以下命令，无需安装依赖。

```sh
node build.cjs
node --test
```

[数据来源](docs/data_sources.md) · [实验设计](docs/experiments.md) · [计算方法](docs/methodology.md) · [复现步骤](docs/reproducibility.md) · [适用范围](docs/limitations.md)

[版本记录](CHANGELOG.md) · [引用信息](CITATION.cff) · [使用条款](NOTICE.md)
