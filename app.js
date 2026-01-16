/**
 * Skills Manager - Web版
 * 纯前端实现，使用 File System Access API + IndexedDB
 */

// ==================== IndexedDB 数据库管理 ====================
class DB {
    constructor(dbName = 'SkillsManagerDB', version = 1) {
        this.dbName = dbName;
        this.version = version;
        this.db = null;
    }

    async open() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // 创建配置存储
                if (!db.objectStoreNames.contains('config')) {
                    db.createObjectStore('config', { keyPath: 'id' });
                }

                // 创建目录存储
                if (!db.objectStoreNames.contains('directories')) {
                    db.createObjectStore('directories', { keyPath: 'id', autoIncrement: true });
                }
            };
        });
    }

    async get(storeName, key) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(key);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getAll(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async put(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async delete(storeName, key) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(key);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async clear(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.clear();

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
}

// ==================== 全局状态 ====================
let db = new DB();
let projectDirHandle = null;
let allSkills = [];
let allScopes = [];
let allSources = [];
let currentConfig = {
    enabledSkills: [],
    favoriteSkills: [],
    customSources: []
};

// 默认源配置
const defaultSources = [
    { id: 'codebuddy', name: 'CodeBuddy', path: '.codebuddy/skills', type: 'project' },
    { id: 'cursor', name: 'Cursor', path: '.cursor/skills', type: 'project' },
    { id: 'github-copilot', name: 'GitHub Copilot', path: '.github/copilot/skills', type: 'project' },
    { id: 'anthropic', name: 'Anthropic', path: '.anthropic/skills', type: 'project' },
    { id: 'custom', name: 'Custom Skills', path: 'skills', type: 'project' }
];

// 筛选器状态
let currentFilter = {
    search: '',
    scope: 'all',
    status: 'all'
};

// ==================== 初始化 ====================
window.onload = async function () {
    try {
        // 打开数据库
        await db.open();

        // 加载配置
        await loadConfig();

        // 设置事件监听
        setupEventListeners();

        // 检查是否支持文件系统访问 API
        checkFileAPISupport();

        updateStatus('就绪 - 请选择项目目录');
    } catch (error) {
        console.error('初始化失败:', error);
        updateStatus('初始化失败: ' + error.message);
    }
};

function checkFileAPISupport() {
    if ('showDirectoryPicker' in window) {
        document.getElementById('selectDirBtn').style.display = 'inline-block';
    } else {
        document.getElementById('selectDirBtn').style.display = 'none';
        alert('您的浏览器不支持文件系统访问 API。请使用最新版 Chrome、Edge 或 Firefox。');
    }
}

// ==================== 配置管理 ====================
async function loadConfig() {
    try {
        const config = await db.get('config', 'main');
        if (config) {
            currentConfig = config.data;
            console.log('配置已加载:', currentConfig);
        }
    } catch (error) {
        console.error('加载配置失败:', error);
    }
}

async function saveConfig() {
    try {
        await db.put('config', {
            id: 'main',
            data: currentConfig,
            updatedAt: new Date().toISOString()
        });
        console.log('配置已保存');
    } catch (error) {
        console.error('保存配置失败:', error);
    }
}

// ==================== 事件监听 ====================
function setupEventListeners() {
    document.getElementById('selectDirBtn').addEventListener('click', selectProjectDirectory);
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    document.getElementById('filterScope').addEventListener('change', handleFilter);
    document.getElementById('filterStatus').addEventListener('change', handleFilter);
    document.getElementById('refreshBtn').addEventListener('click', refreshSkills);
    document.getElementById('closeDetail').addEventListener('click', closeDetail);
    document.getElementById('manageSourcesBtn').addEventListener('click', openSourcesModal);
    document.getElementById('addSourceBtn').addEventListener('click', addSource);
}

// ==================== 目录选择 ====================
async function selectProjectDirectory() {
    try {
        updateStatus('正在选择目录...');

        // 使用 File System Access API 选择目录
        projectDirHandle = await window.showDirectoryPicker();

        // 显示目录信息
        const dirInfo = document.getElementById('directoryInfo');
        const dirText = document.getElementById('currentDirText');
        dirText.textContent = `📁 当前目录: ${projectDirHandle.name}`;
        dirInfo.classList.remove('hidden');

        // 隐藏欢迎屏幕，显示技能列表
        document.getElementById('welcomeScreen').classList.add('hidden');
        document.getElementById('skillsList').classList.remove('hidden');

        // 扫描 skills
        await scanAllSkills();

        updateStatus(`已加载 ${allSkills.length} 个 skills`);
    } catch (error) {
        if (error.name === 'AbortError') {
            updateStatus('用户取消选择目录');
        } else {
            console.error('选择目录失败:', error);
            updateStatus('选择目录失败: ' + error.message);
        }
    }
}

// ==================== 技能扫描 ====================
async function scanAllSkills() {
    updateStatus('正在扫描 skills...');

    allSkills = [];
    allScopes = [];

    // 合并默认源和自定义源
    const sources = [...defaultSources, ...(currentConfig.customSources || [])];

    for (const source of sources) {
        const skills = await scanSkillsDirectory(source);
        if (skills.length > 0) {
            allScopes.push({
                id: source.id,
                name: source.name,
                path: source.path,
                type: source.type
            });

            allSkills = allSkills.concat(skills);
        }
    }

    // 渲染数据
    renderSkills();
    renderScopeFilter();

    updateStatus(`扫描完成: 找到 ${allSkills.length} 个 skills`);
}

async function scanSkillsDirectory(source) {
    const skills = [];
    const skillsPath = source.path;
    const pathParts = skillsPath.split('/').filter(p => p);

    try {
        // 递归获取目录句柄
        let currentDir = projectDirHandle;
        for (const part of pathParts) {
            try {
                currentDir = await currentDir.getDirectoryHandle(part);
            } catch (e) {
                // 目录不存在，跳过
                return [];
            }
        }

        // 遍历目录
        for await (const entry of currentDir.values()) {
            if (entry.kind === 'directory') {
                // 读取 SKILL.md 文件
                try {
                    const skillFileHandle = await entry.getFileHandle('SKILL.md');
                    const skillFile = await skillFileHandle.getFile();
                    const skillContent = await skillFile.text();

                    // 解析 YAML Frontmatter
                    const skillData = parseSkillMD(skillContent, entry.name, source.id);

                    // 应用配置
                    skillData.enabled = currentConfig.enabledSkills.includes(skillData.id);
                    skillData.favorite = currentConfig.favoriteSkills.includes(skillData.id);

                    skills.push(skillData);
                } catch (e) {
                    // 没有 SKILL.md 文件，跳过
                    console.log(`跳过 ${entry.name}: 没有 SKILL.md`);
                }
            }
        }
    } catch (error) {
        console.error(`扫描目录 ${skillsPath} 失败:`, error);
    }

    return skills;
}

// ==================== YAML Frontmatter 解析 ====================
function parseSkillMD(content, skillId, sourceId) {
    let name = skillId;
    let description = '';
    let bodyContent = content;

    // 检查是否有 YAML frontmatter
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (frontmatterMatch) {
        const frontmatter = frontmatterMatch[1];
        bodyContent = content.slice(frontmatterMatch[0].length);

        // 解析 YAML 简单键值对
        const nameMatch = frontmatter.match(/^name:\s*(.+)$/m);
        const descMatch = frontmatter.match(/^description:\s*(.+)$/m);

        if (nameMatch) {
            name = nameMatch[1].trim().replace(/^["']|["']$/g, '');
        }
        if (descMatch) {
            description = descMatch[1].trim().replace(/^["']|["']$/g, '');
        }
    }

    return {
        id: skillId,
        name: name,
        description: description || '暂无描述',
        content: bodyContent.trim(),
        source_id: sourceId,
        source_name: defaultSources.find(s => s.id === sourceId)?.name || sourceId,
        enabled: true,
        favorite: false,
        last_modified: new Date().toISOString()
    };
}

// ==================== 渲染函数 ====================
function renderSkills() {
    const container = document.getElementById('skillsList');
    const filteredSkills = filterSkills();

    if (filteredSkills.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>没有找到匹配的 skills</h3>
                <p>尝试调整搜索条件或筛选器</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredSkills.map(skill => `
        <div class="skill-card ${skill.enabled ? '' : 'disabled'}" data-id="${skill.id}">
            <div class="skill-header">
                <div class="skill-name">${skill.name}</div>
                <span class="skill-badge">${skill.source_name}</span>
            </div>
            <div class="skill-scope">${skill.id}</div>
            <div class="skill-description">${skill.description || '暂无描述'}</div>
            <div class="skill-actions">
                <button class="btn ${skill.enabled ? 'btn-danger' : 'btn-success'}"
                        onclick="toggleSkill('${skill.id}', ${!skill.enabled})">
                    ${skill.enabled ? '禁用' : '启用'}
                </button>
                <button class="btn ${skill.favorite ? 'btn-warning' : 'btn-secondary'}"
                        onclick="toggleFavorite('${skill.id}', ${!skill.favorite})">
                    ${skill.favorite ? '★ 已收藏' : '☆ 收藏'}
                </button>
                <button class="btn btn-primary" onclick="viewDetail('${skill.id}')">
                    查看详情
                </button>
            </div>
        </div>
    `).join('');
}

function renderScopeFilter() {
    const select = document.getElementById('filterScope');
    select.innerHTML = '<option value="all">所有作用域</option>';
    allScopes.forEach(scope => {
        const option = document.createElement('option');
        option.value = scope.id;
        option.textContent = scope.name;
        select.appendChild(option);
    });
}

function filterSkills() {
    return allSkills.filter(skill => {
        // 搜索过滤
        if (currentFilter.search) {
            const search = currentFilter.search.toLowerCase();
            const matchName = skill.name.toLowerCase().includes(search);
            const matchDesc = skill.description.toLowerCase().includes(search);
            const matchId = skill.id.toLowerCase().includes(search);
            if (!matchName && !matchDesc && !matchId) return false;
        }

        // 作用域过滤
        if (currentFilter.scope !== 'all' && skill.source_id !== currentFilter.scope) {
            return false;
        }

        // 状态过滤
        if (currentFilter.status === 'enabled' && !skill.enabled) return false;
        if (currentFilter.status === 'disabled' && skill.enabled) return false;
        if (currentFilter.status === 'favorite' && !skill.favorite) return false;

        return true;
    });
}

// ==================== 技能操作 ====================
async function toggleSkill(skillId, enabled) {
    const skill = allSkills.find(s => s.id === skillId);
    if (!skill) return;

    skill.enabled = enabled;

    if (enabled) {
        if (!currentConfig.enabledSkills.includes(skillId)) {
            currentConfig.enabledSkills.push(skillId);
        }
    } else {
        currentConfig.enabledSkills = currentConfig.enabledSkills.filter(id => id !== skillId);
    }

    await saveConfig();
    renderSkills();
    updateStatus(`Skill ${enabled ? '已启用' : '已禁用'}`);
}

async function toggleFavorite(skillId, favorite) {
    const skill = allSkills.find(s => s.id === skillId);
    if (!skill) return;

    skill.favorite = favorite;

    if (favorite) {
        if (!currentConfig.favoriteSkills.includes(skillId)) {
            currentConfig.favoriteSkills.push(skillId);
        }
    } else {
        currentConfig.favoriteSkills = currentConfig.favoriteSkills.filter(id => id !== skillId);
    }

    await saveConfig();
    renderSkills();
    updateStatus(`Skill ${favorite ? '已收藏' : '已取消收藏'}`);
}

function viewDetail(skillId) {
    const skill = allSkills.find(s => s.id === skillId);
    if (!skill) return;

    const detailView = document.getElementById('skillDetail');
    const content = document.getElementById('skillDetailContent');
    const listView = document.getElementById('skillsList');

    content.innerHTML = `
        <h2>${skill.name}</h2>
        <p><strong>ID:</strong> ${skill.id}</p>
        <p><strong>描述:</strong> ${skill.description || '暂无描述'}</p>
        <p><strong>来源:</strong> ${skill.source_name || 'unknown'}</p>
        <p><strong>状态:</strong> ${skill.enabled ? '已启用' : '已禁用'}</p>
        <p><strong>收藏:</strong> ${skill.favorite ? '是' : '否'}</p>
        <p><strong>最后修改:</strong> ${new Date(skill.last_modified).toLocaleString('zh-CN')}</p>
        <hr style="margin: 1rem 0;">
        <h3>内容</h3>
        <div class="skill-detail-content">${escapeHtml(skill.content) || '暂无内容'}</div>
    `;

    listView.classList.add('hidden');
    detailView.classList.remove('hidden');
}

function closeDetail() {
    const detailView = document.getElementById('skillDetail');
    const listView = document.getElementById('skillsList');

    detailView.classList.add('hidden');
    listView.classList.remove('hidden');
}

async function refreshSkills() {
    updateStatus('刷新中...');
    await scanAllSkills();
    updateStatus('刷新成功');
}

// ==================== 筛选和搜索 ====================
function handleSearch(e) {
    currentFilter.search = e.target.value;
    renderSkills();
}

function handleFilter(e) {
    const target = e.target;
    if (target.id === 'filterScope') {
        currentFilter.scope = target.value;
    } else if (target.id === 'filterStatus') {
        currentFilter.status = target.value;
    }
    renderSkills();
}

// ==================== 源管理 ====================
function openSourcesModal() {
    document.getElementById('sourcesModal').classList.remove('hidden');
    renderSourcesList();
}

function closeSourcesModal() {
    document.getElementById('sourcesModal').classList.add('hidden');
}

function renderSourcesList() {
    const container = document.getElementById('sourcesList');
    const allSourcesList = [...defaultSources, ...(currentConfig.customSources || [])];

    container.innerHTML = allSourcesList.map(source => {
        const isCustom = currentConfig.customSources?.some(s => s.id === source.id);
        return `
            <div class="source-item">
                <div class="source-info">
                    <strong>${source.name}</strong>
                    <small>${source.path}</small>
                    ${isCustom ? '<span class="badge">自定义</span>' : ''}
                </div>
                ${isCustom ? `
                    <button class="btn btn-danger btn-sm"
                            onclick="removeSource('${source.id}')">
                        删除
                    </button>
                ` : ''}
            </div>
        `;
    }).join('');
}

async function addSource() {
    const name = prompt('请输入源名称：');
    if (!name) return;

    const path = prompt('请输入源路径（相对于项目根目录）：\n例如: .custom/skills');
    if (!path) return;

    const sourceId = 'custom_' + Date.now();

    if (!currentConfig.customSources) {
        currentConfig.customSources = [];
    }

    currentConfig.customSources.push({
        id: sourceId,
        name: name,
        path: path,
        type: 'project'
    });

    await saveConfig();
    renderSourcesList();
    await scanAllSkills();
    alert('源已添加');
}

async function removeSource(sourceId) {
    if (!confirm('确定要删除这个源吗？')) return;

    currentConfig.customSources = currentConfig.customSources.filter(s => s.id !== sourceId);
    await saveConfig();
    renderSourcesList();
    await scanAllSkills();
    alert('源已删除');
}

// ==================== 工具函数 ====================
function updateStatus(message) {
    document.getElementById('statusBar').textContent = message;
    console.log(message);
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
