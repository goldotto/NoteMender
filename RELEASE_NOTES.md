# NoteMender 2.5.1 · macOS 预发行版 2

适用于 macOS 15 或更新版本、配备 Apple 芯片的 Mac。

- 修复 Apple Metal 在 PyTorch 2.5.1 下启动 MuScriptor 推理时报错的问题。
- 已在云端 Apple 芯片 Mac 上，用官方 MuScriptor Small 对小号与钢琴录音实际出谱。CPU FP32 和 Metal FP16 都生成了 MIDI。两段短录音在测试机器上使用 CPU 更快，「自动判断」继续选择 CPU。
- Demucs 四轨和六轨已在云端 Mac 上用 CPU 完成短片段分轨。MuScriptor Medium 和 Large 的 Mac 推理仍待实测。模型在组件管理中单独授权并下载。

## 安装和更新

下载 DMG 及 SHA256SUMS.txt，核对校验值后将 NoteMender 拖入「应用程序」。更新前保存工程并退出旧版服务，替换应用后可继续使用已有工程、组件和模型。这个预发行版通过下载 DMG 手动更新，未做 Apple Developer ID 签名和公证。首次打开被拦截时，核对来源与校验值，再参照 [Apple 官方说明](https://support.apple.com/102445)。

其他平台请访问 [Windows 正式版](https://github.com/goldotto/NoteMender/releases/tag/v2.5.1-build2026112901) 或 [Ubuntu 24.04 x64 预发行版](https://github.com/goldotto/NoteMender/releases/tag/v2.5.1-cross-platform.1-build2026120401)。
