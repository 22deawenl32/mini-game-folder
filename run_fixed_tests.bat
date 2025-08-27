@echo off
cls
echo 开始运行修复后的cpmj分包模块导入测试...
echo.
node test_cpmj_subpackage_entry.js
if %ERRORLEVEL% NEQ 0 (
    echo 测试失败
) else (
    echo 测试完成
)
pause