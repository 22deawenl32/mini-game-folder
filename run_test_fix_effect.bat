@echo off

REM 运行修复效果测试

REM 检查是否安装了微信开发者工具
where cliapiv2 >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo 错误: 未找到微信开发者工具命令行工具(cliapiv2)。
    echo 请确保已安装微信开发者工具，并将其添加到系统PATH中。
    pause
    exit /b 1
)

REM 启动微信开发者工具并运行测试
cliapiv2 open --project %cd% --compile-type game --upload-debug-runtime

REM 等待开发者工具启动
ping 127.0.0.1 -n 5 >nul

REM 执行测试
cliapiv2 eval "require('./test_entry.js').startTest()"

if %ERRORLEVEL% EQU 0 (
    echo 测试已启动，请在微信开发者工具的控制台查看测试结果。
) else (
    echo 启动测试失败，请手动在微信开发者工具中运行 test_entry.js。
)

pause