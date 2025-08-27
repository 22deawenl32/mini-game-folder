@echo off
cls

echo ===================================
echo 游戏模块导入测试 - 已修复版本
echo ===================================
echo 此测试将验证gameann.js模块及其依赖的分包模块是否能正确导入
echo 
echo 已修复的问题:
echo 1. 恢复了gameann.js中所有分包模块导入路径的subpackages层级
echo 2. 修复了test_gameann_import_wx.js中直接导入营业逻辑模块的路径
echo 
echo 测试将在微信开发者工具中进行，请查看控制台输出
echo 
echo 测试文件: test_gameann_import_wx.js

echo 按任意键开始测试...
pause > nul

:: 直接启动微信开发者工具
start devtool "%cd%"

pause