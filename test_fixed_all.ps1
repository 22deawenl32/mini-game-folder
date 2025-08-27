Write-Host "==================================="
Write-Host "游戏模块导入测试 - 已修复版本"
Write-Host "==================================="
Write-Host "此测试将验证gameann.js模块及其依赖的分包模块是否能正确导入"
Write-Host ""
Write-Host "已修复的问题:" 
Write-Host "1. 恢复了gameann.js中所有分包模块导入路径的subpackages层级"
Write-Host "2. 修复了test_gameann_import_wx.js中直接导入营业逻辑模块的路径"
Write-Host ""
Write-Host "测试将在微信开发者工具中进行，请查看控制台输出"
Write-Host ""
Write-Host "测试文件: test_gameann_import_wx.js"
Write-Host ""
Write-Host "按任意键开始测试..."
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')

# 启动微信开发者工具并运行测试
# 注意：这里假设微信开发者工具已添加到系统 PATH
# 如果没有，请使用完整路径
Start-Process -FilePath "devtool" -ArgumentList "$PSScriptRoot" -Wait

Write-Host "测试完成，请查看微信开发者工具控制台输出"
Write-Host "按任意键退出..."
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')