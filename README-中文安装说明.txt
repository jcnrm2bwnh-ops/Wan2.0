林晚晚 Web Girlfriend 1.0
=========================

功能
- 手机优先的聊天界面
- WebLLM 本地 AI：Qwen2.5-0.5B-Instruct-q4f16_1-MLC
- 聊天记录保存在 IndexedDB
- 人物记忆保存在 localStorage
- 无自建服务器、无付费 API
- PWA，可添加到 iPhone 主屏幕

重要限制
- 首次打开需要联网下载网页依赖和 AI 模型。
- 模型推理在支持 WebGPU 的浏览器本机执行。
- 模型文件约数百 MB 至约 1 GB 级别；实际下载量以模型仓库为准。
- iOS Safari 可能因内存、后台回收或存储清理而中断模型或清除缓存。
- 0.5B 模型比较小，中文对话能力有限；它不是云端大模型水平。
- 聊天记录和手动记忆留在浏览器本地，但首次加载模型和静态网页仍会连接 CDN/Hugging Face 下载公开文件。
- 本项目不会把聊天内容发送到 AI 云端 API。浏览器/托管平台仍可能产生普通网页访问日志。
- 不要在共享设备上保存隐私内容；清除 Safari 网站数据会删除聊天和记忆。

部署方式（推荐 GitHub Pages，手机即可操作）
1. 在 Safari 打开 https://github.com 并登录/注册。
2. 创建新仓库，名称例如 wanwan-chat，设为 Public。
3. 进入仓库，点 Add file -> Upload files。
4. 解压本 ZIP，把里面所有文件和 所有文件上传到仓库根目录。
5. 点 Commit changes。
6. 进入仓库 Settings -> Pages。
7. 在 Build and deployment 选择 Deploy from a branch。
8. Branch 选择 main，目录选择 /(root)，保存。
9. 等待 GitHub Pages 发布，打开页面给出的 https://用户名.github.io/wanwan-chat/ 地址。
10. 第一次打开后点右上角齿轮 -> 下载并启动本地 AI，保持 Safari 页面在前台，建议 Wi-Fi 和充电状态。
11. 模型加载完成后即可开始对话。
12. Safari 分享按钮 -> 添加到主屏幕。

重要：必须通过 HTTPS 网站打开，不能直接在“文件”App 中点开 index.html，否则 WebGPU/Service Worker 可能无法工作。

代码说明
- index.html：页面结构
- style.css：聊天界面样式
- app.js：WebLLM 本地推理、聊天记录、记忆
- sw.js：缓存网页外壳
- wanwan-avatar.png：晚晚头像

如果 iPhone Safari 提示 WebGPU 不可用：
- 确认 iOS 已更新，使用 Safari 正常标签页，不要使用无痕浏览。
- 关闭其他大型网页标签，重新打开网站。
- 如果仍失败，说明该设备/浏览器环境无法稳定运行此本地模型；不要改用云端 API，除非你主动改变隐私方案。
