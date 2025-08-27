@echo off
cls

echo 开始测试修复后的模块导入...
echo 已修复的问题:
echo 1. 修正了gameann.js中所有分包模块的导入路径
echo 2. 移除了多余的subpackages层级
echo 3. 确保使用正确的相对路径访问分包模块

echo 请在微信开发者工具中查看控制台输出，验证模块导入是否成功
echo 测试文件: test_gameann_import_wx.js

pause