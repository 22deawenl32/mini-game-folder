@echo off

echo 开始测试sub-cook分包...
echo.

node test_cook_subpackage.js

if %ERRORLEVEL% EQU 0 (
    echo.
    echo sub-cook分包测试完成！
) else (
    echo.
    echo sub-cook分包测试失败！
)

pause