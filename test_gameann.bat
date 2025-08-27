@echo off
cls

REM 切换到批处理文件所在目录
cd %~dp0

REM 运行gameann.js模块导入测试
node test_gameann_import.js

REM 检查测试结果
if %ERRORLEVEL% EQU 0 (
    echo 测试通过!
) else (
    echo 测试失败!
)

pause