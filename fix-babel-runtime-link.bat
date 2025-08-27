@echo off
REM 解决 Babel Runtime 模块问题：创建 @babel/runtime 到 @babel/runtime-corejs3 的符号链接
REM 重要：请以管理员身份运行此脚本！

setlocal enabledelayedexpansion

cd /d %~dp0

REM 检查是否以管理员身份运行
net session >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo 错误：请以管理员身份运行此脚本！
    echo 右键点击脚本文件，选择"以管理员身份运行"
    pause
    exit /b 1
)

REM 检查 node_modules 目录是否存在
if not exist node_modules (
    echo 错误：未找到 node_modules 目录，请先安装依赖
    echo 正在尝试自动安装依赖...
    npm install
    if !ERRORLEVEL! NEQ 0 (
        echo 依赖安装失败，请手动运行 npm install
        pause
        exit /b 1
    )
)

REM 检查 @babel/runtime-corejs3 是否安装
if not exist node_modules\@babel\runtime-corejs3 (
    echo 错误：未找到 @babel/runtime-corejs3 依赖
    echo 正在尝试自动安装...
    npm install @babel/runtime-corejs3 --save
    if !ERRORLEVEL! NEQ 0 (
        echo 安装失败，请手动运行 npm install @babel/runtime-corejs3 --save
        pause
        exit /b 1
    )
)

REM 创建 @babel 目录（如果不存在）
if not exist node_modules\@babel (
    echo 创建 @babel 目录...
    mkdir node_modules\@babel
    if !ERRORLEVEL! NEQ 0 (
        echo 创建 @babel 目录失败，请检查权限
        pause
        exit /b 1
    )
)

REM 进入 @babel 目录
cd node_modules\@babel

REM 删除已存在的 runtime 目录或链接
if exist runtime (
    echo 删除已存在的 runtime 目录/链接...
    rmdir /s /q runtime
    if !ERRORLEVEL! NEQ 0 (
        echo 删除失败，请确保没有程序正在使用此目录
        echo 尝试关闭微信开发者工具和其他相关程序后重试
        pause
        exit /b 1
    )
)

REM 创建符号链接
mklink /d runtime runtime-corejs3

if !ERRORLEVEL! EQU 0 (
    echo 符号链接创建成功：@babel/runtime -> @babel/runtime-corejs3
    echo 
    echo 请执行以下步骤：
    echo 1. 清除微信开发者工具缓存
    echo 2. 重新编译项目
    echo 
    echo 验证：符号链接状态
    dir runtime
) else (
    echo 符号链接创建失败，错误代码：!ERRORLEVEL!
    echo 可能的原因：
    echo 1. 权限不足（确保以管理员身份运行）
    echo 2. 文件被占用（关闭微信开发者工具和其他相关程序）
    echo 3. 路径不存在（检查 @babel/runtime-corejs3 是否存在）
    echo 
    echo 故障排除建议：
    echo - 手动删除 node_modules\@babel\runtime 目录（如果存在）
    echo - 关闭所有可能使用该目录的程序
    echo - 再次以管理员身份运行此脚本
)

pause
endlocal