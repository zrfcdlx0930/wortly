---
name: Wortly
description: 面向中文德语初学者的轻量学习应用，以温和的视觉支持每日一小步。
colors:
  brand: '#31b985'
  canvas: '#f7f9f5'
  surface: '#ffffff'
  ink: '#25362f'
  muted: '#64736b'
  reward: '#f3b94f'
  brand-deep: '#176a4c'
  brand-soft: '#e5f5ec'
  error: '#9c4032'
  error-soft: '#fff0eb'
  border: '#dfe6df'
  primary-hover: '#43c491'
  secondary: '#edf1eb'
  secondary-hover: '#dfe8df'
  disabled-bg: '#e9ede7'
  disabled-text: '#66716a'
  reward-soft: '#fbf1d9'
  progress-track: '#d3e4d9'
  demo-label-bg: '#f9edcf'
  demo-label-text: '#69501d'
typography:
  headline:
    fontFamily: "'Nunito Sans Variable', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
    fontSize: 'clamp(1.5625rem, 4vw, 2.125rem)'
    fontWeight: 800
    lineHeight: 1.35
    letterSpacing: '-0.025em'
  title:
    fontFamily: "'Nunito Sans Variable', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
    fontSize: '1.125rem'
    fontWeight: 800
    lineHeight: 1.5
  body:
    fontFamily: "'Nunito Sans Variable', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
    fontSize: '0.9375rem'
    fontWeight: 400
    lineHeight: 1.65
  word:
    fontFamily: "'Nunito Sans Variable', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
    fontSize: 'clamp(2.625rem, 8vw, 3.625rem)'
    fontWeight: 850
    lineHeight: 1.35
    letterSpacing: '-0.025em'
  button:
    fontFamily: "'Nunito Sans Variable', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
    fontSize: '0.9375rem'
    fontWeight: 800
    lineHeight: 1.4
rounded:
  card: '24px'
  control: '14px'
  nav: '22px'
  nav-item: '15px'
  compact-card: '18px'
  grammar: '12px'
  field: '10px'
  demo-label: '5px'
spacing:
  inline: '10px'
  compact-grid: '14px'
  mobile-grid: '16px'
  page-mobile: '22px'
  grid: '24px'
  page-desktop: '32px'
components:
  button-primary:
    backgroundColor: '{colors.brand}'
    textColor: '{colors.ink}'
    typography: '{typography.button}'
    rounded: '{rounded.control}'
    padding: '12px 22px'
  button-primary-hover:
    backgroundColor: '{colors.primary-hover}'
  button-secondary:
    backgroundColor: '{colors.secondary}'
    textColor: '{colors.ink}'
    typography: '{typography.button}'
    rounded: '{rounded.control}'
    padding: '12px 22px'
  button-secondary-hover:
    backgroundColor: '{colors.secondary-hover}'
  button-quiet:
    backgroundColor: 'transparent'
    textColor: '{colors.brand-deep}'
    typography: '{typography.button}'
    rounded: '{rounded.control}'
    padding: '12px 22px'
  button-quiet-hover:
    backgroundColor: '{colors.brand-soft}'
  button-disabled:
    backgroundColor: '{colors.disabled-bg}'
    textColor: '{colors.disabled-text}'
  word-card:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    rounded: '{rounded.card}'
    padding: '26px 30px 16px'
  demo-label:
    backgroundColor: '{colors.demo-label-bg}'
    textColor: '{colors.demo-label-text}'
    rounded: '{rounded.demo-label}'
    padding: '2px 7px'
  progress:
    backgroundColor: '{colors.progress-track}'
    rounded: '{rounded.grammar}'
    height: '8px'
  nav-item-active:
    backgroundColor: '{colors.brand-soft}'
    textColor: '{colors.brand-deep}'
    rounded: '{rounded.nav-item}'
  goal-select:
    backgroundColor: '#f3f5ef'
    textColor: '{colors.muted}'
    rounded: '{rounded.field}'
    padding: '12px 15px'
  grammar-details:
    backgroundColor: '#f3f6f0'
    textColor: '{colors.ink}'
    rounded: '{rounded.grammar}'
    padding: '0 16px'
---

# Design System: Wortly

## Overview

**Creative North Star: "一个词，一小步。"**

Wortly 用暖白画布、薄荷绿主操作和大圆角卡片，为中文母语的德语初学者提供轻松、清楚的学习界面。视觉围绕回想单词、查看释义、确认记忆与继续学习展开，保留适当留白，减少阅读和操作负担。

轻游戏化来自连续学习的暖黄标记、明确的进度与鼓励式反馈。柔和阴影帮助区分可阅读的内容块与浮动导航；不使用吉祥物。中文解释与德语词形各有层级，操作和学习内容始终清晰可见。

**Key Characteristics:**

- 暖白与薄荷绿构成日常学习的主体，深绿承担辅助强调。
- 大圆角、适当留白与柔和阴影形成温和的卡片界面。
- 移动优先，兼顾中文解释和德语词形的可读性。
- 演示标记、禁用状态和文字反馈让当前能力边界可见。

本文件记录既有设计及阶段07.2的共享控件精修。来源为 `src/styles/tokens.css`、`src/styles/app.css`、`src/styles/fonts.css` 及现有组件；本轮没有新增字体、素材或复杂动画依赖。`.impeccable/design.json`为旧工具侧快照，本轮未修复或声称其同步。操作型界面以任务清晰为主，保留薄荷绿、暖白与轻量趣味。

## Colors

整体以低对比的浅色表面承托清晰的深色文字，薄荷绿指向下一步，暖黄色表达积累。

### Primary

- **薄荷绿（brand）**：主要学习按钮与完成标记的品牌色。
- **深绿（brand-deep）**：辅助链接、图标、词卡冠词、进度填充及键盘焦点。
- **浅薄荷（brand-soft）**：今日任务、已选导航、安静按钮悬停和完成提示底色。

### Secondary

- **暖黄（reward）与浅暖黄（reward-soft）**：连续学习的已完成日期与承载区域，用于轻量鼓励。
- **温和错误色（error / error-soft）**：未记住词汇时的反馈文字和背景，必须同时显示解释文字。

### Neutral

- **暖白（canvas）与纯白（surface）**：页面画布与卡片表面。
- **深墨绿（ink）与灰绿（muted）**：正文、主按钮文字与次要说明。
- **淡灰绿（border）**：设置分组、词库底部信息和记录说明的细分隔线。
- 按钮悬停、禁用、演示标签和进度轨道使用 frontmatter 中的对应状态值。

主按钮保持薄荷绿底配深墨绿字；当前组合的既有验证对比度约为 5.10:1，不替换为白字。

## Typography

拉丁字符使用自托管的 **Nunito Sans Variable**，只加载 Latin 与 Latin Ext 两个字符集，字重文件支持 200–1000，采用 `font-display: swap`。中文依次回退到 PingFang SC、Microsoft YaHei、系统无衬线字体，不依赖在线字体服务。

- **页面标题（headline）**：流式字号与紧凑字距，控制中文标题在窄屏上的换行。
- **区域标题（title）**：用于任务、复习、记录与设置区域，保持明显但不过大的层级。
- **正文（body）**：中文解释采用舒展行高；常见辅助说明使用 12–13px。
- **德语词形（word）**：词卡中心的大字号标题，冠词单列在上，德语内容标记 `lang="de"`。长词允许换行，避免横向溢出。
- **按钮（button）**：较粗字重，强调操作名称。移动端极窄答题按钮缩为 14px。

字号使用 rem 跟随根字号。以默认 16px 根字号计算，桌面页面标题为 30px，今日任务数量为 48px，记录统计为 40px；手机今日数量为 52px，记录统计为 38px。这些数字强调仅用于对应统计区域。空状态所有计数为 0，未采集的正确率用“暂无数据”，不显示百分比或填充进度条。

## Layout

页面最小宽度为 320px。1024px 起页头和主体最大宽度为 1184px，页头高 64px，主体内边距为 16px 32px。桌面应用为页头、可滚动主体、导航三行，主体和导航分别占位。较小窗口或字号增大时保留主体滚动，不裁切内容。桌面词卡最大宽度为 720px，隐藏主导航。

首页桌面为 1.15:1 双列，间距为 16px：左侧今日任务，右侧复习与连续学习。记录页为 0.8:1.2 双列，左侧汇总和空状态入口，右侧三个维度；设置为三列卡片。词库桌面四列，900px 及以下两列，640px 及以下一列。

桌面导航宽 440px，外边距为 8px auto 16px，不覆盖主体。手机仍为正常文档滚动与固定底部导航，底部留白 132px。640px 及以下首页、记录、词库、设置均为单栏，保持原按钮最小高度 48px，不缩小字体来强求首屏。手机页面水平内边距为 22px，360px 及以下为 16px；导航考虑安全区域。答题按钮保持双列，极窄屏缩减间距与内边距。

## Elevation & Depth

色面划分与柔和阴影共同构成层级。今日任务和连续学习主要依靠浅色块分区，白色复习卡、主题卡、词卡和设置面板使用低强度阴影；悬浮导航和离线提示使用更明显的阴影与堆叠层级。

- **内容卡片**：`0 4px 20px rgb(37 54 47 / 5%)`，主按钮为`0 3px 8px rgb(23 106 76 / 12%)`。
- **底部导航**：`0 5px 35px rgb(37 54 47 / 12%)`，层级为 10。
- **离线提示**：`0 6px 38px rgb(37 54 47 / 18%)`，层级为 20。

## Shapes

主体卡片使用24px圆角，按钮14px，导航容器22px，紧凑主题入口与反馈框18px，手机主题卡20px。进度轨道、语法说明、字段与小标签使用更小圆角。4/8/12/16/24/32px是共享间距令牌，局部排版保留实际需要的值。

每日完成点和完成页标记为圆形；图标采用现有 Phosphor 图形，与文字共同表达操作或状态。边框只在字段和需要分组的信息处出现，不给所有卡片统一添加边框。

## Components

### Buttons

按钮默认最小高度为 48px，水平图标与文字间距为 10px。主按钮使用薄荷绿与深墨绿，次按钮使用灰绿底，安静按钮使用透明底与深绿字。悬停分别切换对应背景色；禁用状态使用专门的灰绿配色与不可操作光标。

按下时下移1px并缩放至0.985。标准过渡180ms，位移采用 `cubic-bezier(0.16, 1, 0.3, 1)`。键盘焦点统一为深绿3px外轮廓，偏移4px。动作使用原生button，页面跳转使用链接；图标不能替代可读名称。次按钮、禁用背景和奖励底色使用共享语义令牌，选择框/文件选择器沿用原生交互。

### Cards / Containers

白色卡片承载复习、词库、记录说明、设置与词卡；任务和连续天数以对应浅色背景区分。具体容器内边距依用途变化，维持现有响应式值。词卡桌面为 `26px 30px 16px`，手机为 `22px 22px 12px`。

### Labels / Progress

演示标签为浅暖黄底深棕字，不可省略其演示含义。进度条高8px（首页6px），以深绿填充浅绿轨道，使用260ms scaleX过渡，避免驱动布局；progressbar语义及限制后的数值保持不变。首页进度来自已持久化的当天首次完成数，不能把候选浏览当成学习。

正式空记录显示灰绿“未开始”标签，数据已连接本机IndexedDB。隔离演示、候选预览与正式记录分开，80词仍draft。未知正确率显示“暂无数据”，不以0%替代。周日期轮廓只标识今天，不表示今天已经学习。

### Inputs / Fields

设置已有每日目标、本机JSON备份恢复及设备德语声音选择；本轮只统一其外观。原生字段保持可见标签、清晰焦点及禁用状态。备份预览/确认不删除，长设置说明与恢复内容允许滚动，不通过裁切强求一屏。

### Navigation

主导航包含学习、主题词库、学习记录三项，图标上、文字下。未选项为灰绿文字，悬停显示浅底；当前项使用浅薄荷底、深绿字与粗体。设置入口在页头。路由切换将焦点交给主内容，键盘可通过跳转链接直接进入主体。

### Word Card / Feedback / Details

词卡以冠词和德语词形为中心，翻卡按钮显示或收起中文释义、复数、双语例句与基础语法。语法使用原生 `details` / `summary`，支持键盘展开。翻卡前答题按钮禁用，翻卡后可选择记住与未记住；反馈同时包含颜色、图标和文字，并使用状态播报。演示结束提供重新体验与返回入口。

翻卡采用220ms轻量透视替换，反馈200ms，完成勾号260ms，语法正文180ms。没有整页加载动画、粒子或持续跳动。支持尺寸插值时原生details展开渐变，其他浏览器保留直接展开。系统减少动效时禁用动画、过渡和按钮按压变形，状态文字/图标/颜色仍可见。

朗读按钮在词形旁可换行，固定最小宽度避免状态变化挤动词形；点击立即显示“准备中”，收到设备onstart后显示“朗读中”，结束恢复“朗读”。请求期间禁用并以同步锁防重入，超时/错误显示可见降级说明，状态对辅助技术播报。不能把UI反馈说成设备启动时间已经缩短，也不自动翻卡、作答或评分。

## Do's and Don'ts

### 外观主题（阶段07.2收尾）

浅色延续暖白与薄荷，深色使用#141a17画布、#1d2722表面、#e8f1eb主文字、#b0c0b5辅助文字和#64d6a4操作色。薄荷主按钮文字独立为#10291e，不随普通文字变浅；焦点为#8aebc0，错误/奖励表面和文字分别映射。所有卡片、语法、状态提示、导航、设置与恢复预览共享语义色，3D结构不改，仅光泽映射主题。

设置的独立外观选项为浅色/深色/跟随系统，默认跟随系统。用户选择存于本浏览器LocalStorage，不改变学习数据库或JSON备份。前置同源脚本尽早应用外观；系统原生启动画面、安装弹窗无法由页面完整控制。普通页面不再提供演示入口，比赛/开发使用独立/competition页面，路由和数据隔离保持。

### 阶段07.2增量：共享3D词卡

候选预览、新词与FSRS回忆卡复用FlipCardSurface，保留词卡内容，白色主体使用真实双面rotateY与背面隐藏，480ms阻尼回弹；替代共享词卡原先220ms局部替换，早期独立三词样板维持原动效。翻卡按钮与来源说明在旋转主体外，焦点稳定；朗读、语法和链接不触发整卡翻转。隐藏面同时hidden/inert/aria-hidden。

正常文档高度跟随当前面，动画时短暂按自然高度占位，展开后不裁切。精细鼠标最多2.5度倾斜、低强度薄荷光泽，触屏只保留点击翻面与原生纵向滚动。减少动效/动画API不可用时立即显示。原生动画不向业务发完成事件，不改变学习/FSRS行为，无新增动画依赖。实现和截图见docs/phase072-flip3d/。

### 阶段 02 候选内容预览

复用既有词卡与动效，不增加视觉世界。主题卡显示真实候选/已发布数量，以文字标注待人工审核；没有伪造学习进度。主题详情列表在桌面横向对齐词形与状态，手机纵向排列，保留完整中文释义。

候选词卡显示“内容预览模式”和 draft 状态。正面为适用冠词与德语原形，翻面显示中文、词形和双语例句；动词在原生 details 中呈现两列六人称表，介词显示支配格与语境。待核实值用文字、候选值和原因表达，来源/审核说明另以 details 收起。候选预览没有答题反馈或学习进度；上一词/下一词仅代表浏览位置。

候选词卡沿用桌面最大宽度和手机单栏。8 主题列表、双例句、展开变位与来源说明可能超过一屏，保留自然滚动；不裁切也不压缩字号。320px 与 390px 的词形、格说明和待核实原因允许折行。

### Do:

- **Do** 保留暖白、薄荷绿、大圆角、适当留白和柔和阴影的既有组合。
- **Do** 让德语词形、中文解释、主要操作和状态反馈各有明确层级。
- **Do** 保留可见键盘焦点、原生按钮与展开语义，并尊重减少动效偏好。
- **Do** 在演示数据、词卡样板和未实现设置旁明确显示当前状态。
- **Do** 默认保持统一未开始状态，未知正确率显示“暂无数据”，不伪装为已持久化记录。
- **Do** 按现有断点适配到 320px，避免长德语词和固定导航遮挡内容。

### Don't:

- **Don't** 添加吉祥物或借用他人受保护品牌资产。
- **Don't** 将薄荷绿主按钮的深色文字替换为白色。
- **Don't** 仅靠颜色表达答题反馈、选中状态或操作意义。
- **Don't** 将演示统计、待开放词库和禁用设置包装成已接入的正式功能。
- **Don't** 增加当前实现中不存在的色阶、排版比例或组件约束并称其为既有规范。
