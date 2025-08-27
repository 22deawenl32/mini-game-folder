@echo off
cls

echo ===================================
echo 模块路径测试
echo ===================================
echo 此测试将直接验证各个分包模块的导入路径是否正确
echo 
echo 测试文件: test_module_paths.js
echo 
echo 按任意键开始测试...
pause > nul

:: 启动微信开发者工具并运行测试
start devtool "%cd%"

pause