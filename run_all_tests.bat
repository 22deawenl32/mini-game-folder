@echo off
cls
echo 开始运行所有测试...
echo 请确保微信开发者工具已启动

echo.
echo 正在运行综合测试...
call node test_all_fixes.js

echo.
echo 测试完成，请查看控制台输出
pause