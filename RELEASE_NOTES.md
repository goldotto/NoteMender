# NoteMender 跨平台预发行版 1

这是 Linux x64 和 Apple 芯片 Mac 的首个公开测试构建。程序和 Node.js 随包提供，音频环境与模型在组件管理按需安装。

## Linux x64

- 目标系统为 Ubuntu 24.04。解压下载的 `.tar.gz`，进入解压后的 NoteMender 目录，运行 `sh install.sh`。
- 安装后可从应用程序菜单打开 NoteMender。首次识谱按组件管理提示配置 Basic Pitch、CPU 音频环境及所需分轨模型。
- 已在 WSL 2 内的 Ubuntu 24.04.5 用户环境，用实际安装包验证安装、启动、Basic Pitch、四／六轨分离、工程保存、改谱台交接与 MusicXML 导出。桌面环境与设备音频输出待验收。

## macOS 15+，Apple 芯片

- `internal.app.tar.gz` 是供真机测试的应用归档，尚未进行 Developer ID 签名、公证或 Mac 真机验收。
- Apple Metal (MPS) 和 Linux AMD ROCm 为 MuScriptor 试验选项，等待支持硬件上的推理验收。MuScriptor 权重需按官方条款单独授权下载或导入。

## 更新

- Linux 和 macOS 的更新可按系统和架构检查签名清单，下载安装包后手动安装。
- Windows 正式版请使用 [2.5.1 构建 2026112901](https://github.com/goldotto/NoteMender/releases/tag/v2.5.1-build2026112901)。
- 两个下载附件的 SHA-256 见 `SHA256SUMS.txt`。更多安装设置见 [跨平台安装说明](https://github.com/goldotto/NoteMender/blob/v2.5.1-cross-platform.1-build2026120401/docs/%E8%B7%A8%E5%B9%B3%E5%8F%B0%E5%AE%89%E8%A3%85.md)。
