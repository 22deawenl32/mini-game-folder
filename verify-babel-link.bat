@echo off
REM 验证 Babel Runtime 符号链接是否正确创建

cd /d %~dp0

REM 检查 node_modules\@babel 目录是否存在
if not exist node_modules\@babel (
    echo 错误：未找到 node_modules\@babel 目录
    pause
    exit /b 1
)

cd node_modules\@babel

REM 检查 runtime 符号链接是否存在
if not exist runtime (
    echo 错误：未找到 runtime 符号链接
    pause
    exit /b 1
)

REM 检查符号链接目标是否正确
for /f "tokens=2 delims=[]" %%a in ('dir /al ^| findstr "runtime"') do (
    set link_target=%%a
)

if "%link_target%" == "runtime-corejs3" (
    echo 符号链接验证成功：@babel/runtime -> @babel/runtime-corejs3
    echo 符号链接目标：%link_target%
) else (
    echo 符号链接验证失败：目标不正确
    echo 实际目标：%link_target%
    echo 预期目标：runtime-corejs3
)

pause