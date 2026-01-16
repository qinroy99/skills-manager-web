#!/bin/bash

echo "========================================"
echo "  Skills Manager Web版 - 打包工具"
echo "========================================"
echo ""

# 设置版本号
VERSION="1.0.0"
PACKAGE_NAME="SkillsManager-Web-v${VERSION}"

echo "[1] 清理旧文件..."
if [ -d "dist" ]; then
    rm -rf "dist"
    echo "    ✓ 已清理 dist 文件夹"
fi

# 创建 dist 目录
mkdir -p "dist/${PACKAGE_NAME}"
echo "[2] 创建打包目录..."
echo "    ✓ 已创建 dist/${PACKAGE_NAME}"

# 复制文件
echo ""
echo "[3] 复制文件..."
cp index.html "dist/${PACKAGE_NAME}/"
echo "    ✓ index.html"
cp app.js "dist/${PACKAGE_NAME}/"
echo "    ✓ app.js"
cp styles.css "dist/${PACKAGE_NAME}/"
echo "    ✓ styles.css"
cp start.bat "dist/${PACKAGE_NAME}/"
echo "    ✓ start.bat"
cp start.sh "dist/${PACKAGE_NAME}/"
echo "    ✓ start.sh"
cp README.md "dist/${PACKAGE_NAME}/"
echo "    ✓ README.md"
cp 快速开始.md "dist/${PACKAGE_NAME}/"
echo "    ✓ 快速开始.md"
cp 版本说明.md "dist/${PACKAGE_NAME}/"
echo "    ✓ 版本说明.md"
cp 测试示例.md "dist/${PACKAGE_NAME}/"
echo "    ✓ 测试示例.md"
cp 版本对比总结.md "dist/${PACKAGE_NAME}/"
echo "    ✓ 版本对比总结.md"
cp 项目总结.md "dist/${PACKAGE_NAME}/"
echo "    ✓ 项目总结.md"

# 给启动脚本添加执行权限
chmod +x "dist/${PACKAGE_NAME}/start.sh"
echo "    ✓ 已设置执行权限"

# 创建使用说明
echo ""
echo "[4] 创建使用说明..."
cat > "dist/${PACKAGE_NAME}/使用说明.txt" << 'EOF'
Skills Manager Web版 - 便携包
================================

使用方法:
1. Windows 用户: 双击 index.html 或 start.bat
2. Mac/Linux 用户: 双击 index.html 或运行 ./start.sh
3. 推荐使用 Chrome、Edge 或 Firefox 浏览器

版本: 1.0.0
发布日期: 2026-01-16

更多信息请查看 README.md
EOF
echo "    ✓ 使用说明.txt"

# 计算文件大小
echo ""
echo "[5] 计算文件大小..."
SIZE=$(du -sh "dist/${PACKAGE_NAME}" | awk '{print $1}')
echo "    ✓ 总大小: ${SIZE}"

# 创建压缩包
echo ""
echo "[6] 创建压缩包..."
cd dist
tar -czf "${PACKAGE_NAME}.tar.gz" "${PACKAGE_NAME}"
cd ..
echo "    ✓ 已创建压缩包: dist/${PACKAGE_NAME}.tar.gz"

echo ""
echo "========================================"
echo "  打包完成！"
echo "========================================"
echo ""
echo "打包位置: dist/${PACKAGE_NAME}/"
echo "压缩包位置: dist/${PACKAGE_NAME}.tar.gz"
echo ""
echo "分发说明:"
echo "1. 将 ${PACKAGE_NAME}.tar.gz 分发给用户"
echo "2. 用户解压后双击 index.html 即可使用"
echo "3. 无需任何安装或依赖"
echo ""
