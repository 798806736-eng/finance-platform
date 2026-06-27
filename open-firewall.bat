@echo off
netsh advfirewall firewall add rule name="NextJS-3000" dir=in action=allow protocol=tcp localport=3000
if %errorlevel% equ 0 (
    echo ✅ 防火墙规则已添加，局域网可正常访问 http://172.16.72.54:3000
) else (
    echo ❌ 添加失败，请以管理员身份运行此脚本
)
pause
