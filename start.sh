#!/bin/bash

echo "========================================"
echo "  Skills Manager Web版 - 启动器"
echo "========================================"
echo ""

# 检查 Python3 是否安装
if command -v python3 &> /dev/null; then
    echo "[信息] 检测到 Python3 环境"
    echo "[信息] 正在启动本地服务器..."
    echo ""
    echo "访问地址: http://localhost:8000"
    echo "按 Ctrl+C 停止服务器"
    echo ""
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "[信息] 检测到 Python 环境"
    echo "[信息] 正在启动本地服务器..."
    echo ""
    echo "访问地址: http://localhost:8000"
    echo "按 Ctrl+C 停止服务器"
    echo ""
    python -m http.server 8000
else
    echo "[错误] 未检测到 Python 环境"
    echo "[信息] 正在尝试用默认浏览器打开..."
    echo ""

    # 检测操作系统并使用相应命令打开
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        open index.html
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        xdg-open index.html
    else
        echo "[错误] 无法自动打开，请手动用浏览器打开 index.html"
    fi
fi
