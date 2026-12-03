// Starter tables for `periodic new <kind>`. Each one passes `periodic check` with no warnings.

const ai = `# The Periodic Table of AI Agents
> The building blocks of an agent

key: Year

## Models [blue] | The reasoning engine
- Ll LLM | large language model
- Rm Reasoning model | thinks first
- Em Embeddings | text as vectors
- Ft Fine-tuning | adapt the weights
- Lo LoRA | low-rank adapters | 2021
- Mo Mixture of Experts | sparse experts

## Prompting [orange] | Telling it what to do
- Sp System prompt | sets the role
- Fs Few-shot | learn from examples | 2020
- Ct Chain of thought | step by step | 2022
- So Structured output | answers as JSON
- Pc Prompt caching | reuse the prefix
- Cx Context engineering | curate the window

## Memory [green] | What it knows
- Cw Context window | working memory
- Rg RAG | retrieve, then write | 2020
- Vd Vector database | nearest neighbours
- Rr Reranking | best results first
- Lm Long-term memory | across sessions
- Cm Compaction | summarise old turns

## Tools [red] | How it acts
- Fc Function calling | typed tool use | 2023
- Mc MCP | plug in any tool | 2024
- Cu Computer use | sees and clicks | 2024
- Ce Code execution | runs code safely
- Ws Web search | fresh facts
- Sk Agent Skills | folders of know-how | 2025

## Safety [pink] | Keeping it in bounds
- Gr Guardrails | filter in and out
- Sb Sandbox | contains the blast
- Hl Human in the loop | approves risky steps
- Pi Prompt injection | the top threat
- Ev Evals | test the behaviour
- Tr Tracing | see every step
`;

const stack = `# The Periodic Table of a Web Stack
> What a modern web app is made of

## Languages [yellow] | What you write
- Ht HTML | structure
- Cs CSS | style
- Js JavaScript | behaviour
- Ts TypeScript | JavaScript with types
- Sq SQL | ask the database
- Py Python | scripts and data

## Frameworks [blue] | What you build on
- Re React | components
- Nx Next.js | React on the server
- Vu Vue | approachable UI
- Sv Svelte | compiled away
- Tw Tailwind | utility CSS
- No Node.js | JavaScript servers

## Data [green] | Where state lives
- Pg Postgres | relational
- Rd Redis | in-memory cache
- Sl SQLite | a file database
- Mg MongoDB | documents
- Ob Object storage | files and blobs
- Qu Queue | work for later

## Infrastructure [purple] | Where it runs
- Dk Docker | containers
- [K8s] Kubernetes | runs containers
- Cd CDN | content near users
- Ci CI | builds every push
- Dn DNS | names to addresses
- Fn Serverless | functions on demand

## Quality [red] | Keeping it working
- Ut Unit tests | small and fast
- [E2e] End-to-end tests | like a user
- Lt Linting | catch mistakes early
- Ol Observability | logs and traces
- Ff Feature flags | ship safely
- Ac Accessibility | usable by everyone
`;

const course = `# The Periodic Table of Machine Learning
> A first course, from maths to language models

key: Week

## Maths [blue] | The foundations
- La Linear algebra | vectors, matrices | 1
- Ca Calculus | gradients | 1
- Pr Probability | uncertainty | 2
- St Statistics | from data | 2
- Op Optimisation | find the minimum | 3

## Classic ML [green] | Learning from tables
- Lr Linear regression | fit a line | 3
- Lg Logistic regression | yes or no | 4
- Dt Decision tree | if, then | 4
- Rf Random forest | many trees | 5
- Km k-means | find clusters | 5
- Cv Cross-validation | honest scores | 6

## Deep learning [orange] | Neural networks
- Pe Perceptron | one neuron | 6
- Bp Backpropagation | learn the weights | 7
- Cn CNN | images | 7
- Rn RNN | sequences | 8
- Do Dropout | fewer overfits | 8
- Ad Adam | the default optimiser | 8

## Language models [purple] | Text in, text out
- Tk Tokens | pieces of text | 9
- Em Embeddings | meaning as vectors | 9
- At Attention | what to look at | 10
- Tf Transformer | attention stacked | 10
- Pt Pretraining | predict the next word | 11
- Ft Fine-tuning | specialise it | 11

## Practice [red] | Shipping it
- Ds Datasets | clean and split | 12
- Mt Metrics | what to measure | 12
- Ev Evaluation | test before release | 12
- Dp Deployment | serve the model | 13
- Mn Monitoring | watch for drift | 13
`;

const aiZh = `# AI 智能体元素周期表
> 智能体的基本积木

key: 年份

## 模型 [blue] | 推理引擎
- Ll 大语言模型 | LLM
- Rm 推理模型 | 先想再答
- Em 向量嵌入 | 文本变向量
- Ft 微调 | 调整权重
- Lo LoRA | 低秩适配 | 2021
- Mo 混合专家 | 稀疏激活

## 提示词 [orange] | 告诉它做什么
- Sp 系统提示词 | 设定角色
- Fs 少样本提示 | 照着例子学 | 2020
- Ct 思维链 | 一步一步想 | 2022
- So 结构化输出 | 输出 JSON
- Pc 提示缓存 | 复用前缀
- Cx 上下文工程 | 管好上下文

## 记忆 [green] | 它知道什么
- Cw 上下文窗口 | 工作记忆
- Rg RAG | 先检索再生成 | 2020
- Vd 向量数据库 | 近邻搜索
- Rr 重排序 | 好结果排前面
- Lm 长期记忆 | 跨会话保留
- Cm 上下文压缩 | 总结旧对话

## 工具 [red] | 它怎么动手
- Fc 函数调用 | 结构化调工具 | 2023
- Mc MCP | 接入任何工具 | 2024
- Cu 电脑操作 | 看屏幕点鼠标 | 2024
- Ce 代码执行 | 沙箱里跑代码
- Ws 联网搜索 | 获取新信息
- Sk Agent Skills | 打包的技能 | 2025

## 安全 [pink] | 守住边界
- Gr 护栏 | 过滤输入输出
- Sb 沙箱 | 限制破坏范围
- Hl 人在回路 | 高风险要批准
- Pi 提示注入 | 头号威胁
- Ev 评测 | 测试行为
- Tr 链路追踪 | 看清每一步
`;

const stackZh = `# Web 技术栈元素周期表
> 一个现代 Web 应用由什么组成

## 语言 [yellow] | 用什么写
- Ht HTML | 结构
- Cs CSS | 样式
- Js JavaScript | 交互
- Ts TypeScript | 带类型的 JS
- Sq SQL | 查询数据库
- Py Python | 脚本与数据

## 框架 [blue] | 在什么之上搭
- Re React | 组件化
- Nx Next.js | 服务端 React
- Vu Vue | 渐进式框架
- Sv Svelte | 编译时框架
- Tw Tailwind | 原子化 CSS
- No Node.js | JS 服务端

## 数据 [green] | 状态存在哪
- Pg Postgres | 关系型数据库
- Rd Redis | 内存缓存
- Sl SQLite | 单文件数据库
- Mg MongoDB | 文档数据库
- Ob 对象存储 | 文件与大对象
- Qu 消息队列 | 稍后处理

## 基础设施 [purple] | 在哪里跑
- Dk Docker | 容器
- [K8s] Kubernetes | 编排容器
- Cd CDN | 离用户更近
- Ci 持续集成 | 每次推送都构建
- Dn DNS | 域名解析
- Fn Serverless | 按需运行函数

## 质量 [red] | 让它一直能用
- Ut 单元测试 | 小而快
- [E2e] 端到端测试 | 像用户一样测
- Lt 代码检查 | 尽早发现错误
- Ol 可观测性 | 日志指标链路
- Ff 功能开关 | 安全发布
- Ac 无障碍 | 人人可用
`;

const courseZh = `# 机器学习元素周期表
> 一门入门课，从数学到大模型

key: 周

## 数学 [blue] | 基础
- La 线性代数 | 向量与矩阵 | 1
- Ca 微积分 | 梯度 | 1
- Pr 概率 | 不确定性 | 2
- St 统计 | 从数据推断 | 2
- Op 最优化 | 找最小值 | 3

## 经典机器学习 [green] | 从表格学习
- Lr 线性回归 | 拟合直线 | 3
- Lg 逻辑回归 | 是或否 | 4
- Dt 决策树 | 如果…那么 | 4
- Rf 随机森林 | 很多棵树 | 5
- Km K 均值 | 找出簇 | 5
- Cv 交叉验证 | 诚实的分数 | 6

## 深度学习 [orange] | 神经网络
- Pe 感知机 | 一个神经元 | 6
- Bp 反向传播 | 学习权重 | 7
- Cn 卷积网络 | 处理图像 | 7
- Rn 循环网络 | 处理序列 | 8
- Do Dropout | 减少过拟合 | 8
- Ad Adam | 默认优化器 | 8

## 语言模型 [purple] | 文本进，文本出
- Tk 词元 | 文本的碎片 | 9
- Em 向量嵌入 | 意义变向量 | 9
- At 注意力 | 该看哪里 | 10
- Tf Transformer | 堆叠注意力 | 10
- Pt 预训练 | 预测下一个词 | 11
- Ft 微调 | 让它专精 | 11

## 实践 [red] | 交付上线
- Ds 数据集 | 清洗与划分 | 12
- Mt 指标 | 衡量关键的东西 | 12
- Ev 评估 | 上线前测试 | 12
- Dp 部署 | 提供服务 | 13
- Mn 监控 | 发现漂移 | 13
`;

export const TEMPLATES = {
  en: { ai, stack, course },
  zh: { ai: aiZh, stack: stackZh, course: courseZh },
};
