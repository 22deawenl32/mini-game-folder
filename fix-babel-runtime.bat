@echo off
cd /d "%~dp0"
mkdir node_modules\@babel 2>nul
mklink /d "node_modules\@babel\runtime" "node_modules\@babel\runtime-corejs3"
echo 符号链接创建完成，请重新编译游戏代码。
pause