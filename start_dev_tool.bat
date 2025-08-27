@echo off
 echo 正在启动微信开发者工具...
 echo 请确保微信开发者工具已安装并添加到系统PATH中

 rem 启动微信开发者工具并打开项目
 start "微信开发者工具" "C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat" open --project "%cd%"

 echo 项目已启动，请在开发者工具中打开控制台查看测试结果
 echo 测试脚本: test_subpackage_resources.js
 pause