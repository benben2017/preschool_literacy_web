// 学龄前识字应用 - 网页版
const app = {
    // 汉字数据
    chars: [
        { char: "人", pinyin: "ren", desc: "一个可爱的卡通人物" },
        { char: "口", pinyin: "kou", desc: "微笑的嘴巴" },
        { char: "手", pinyin: "shou", desc: "张开的小手" },
        { char: "水", pinyin: "shui", desc: "蓝色的水流" },
        { char: "日", pinyin: "ri", desc: "带笑脸的太阳" },
        { char: "月", pinyin: "yue", desc: "带笑脸的月亮" },
        { char: "山", pinyin: "shan", desc: "绿色的山" },
        { char: "木", pinyin: "mu", desc: "一棵绿树" },
        { char: "火", pinyin: "huo", desc: "可爱的火焰" },
        { char: "田", pinyin: "tian", desc: "绿色的农田" }
    ],

    // 全局状态
    state: {
        totalStars: 0,
        learnedChars: [],
        currentPage: 'home',
        // 学习状态
        learnChars: [],
        currentLearnIndex: 0,
        // 游戏状态
        gameTargetChar: null,
        gameOptions: [],
        gameRound: 1,
        gameTotalRounds: 5,
        gameCorrectCount: 0,
        gameShowFeedback: false,
        gameSelectedOption: '',
        // 奖励状态
        rewardStars: 0,
        isGameReward: false
    },

    // 音频上下文
    audioContext: null,

    // 初始化
    init() {
        this.loadData();
        this.updateHomeStats();
        this.setupAudio();
    },

    // 设置音频
    setupAudio() {
        try {
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.audioContext = new AudioContext();
            }
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    },

    // 播放简单音效
    playSound(type) {
        if (!this.audioContext) return;
        
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        
        switch(type) {
            case 'click':
                osc.frequency.value = 800;
                gain.gain.value = 0.1;
                osc.start();
                osc.stop(this.audioContext.currentTime + 0.1);
                break;
            case 'success':
                osc.frequency.value = 600;
                gain.gain.value = 0.1;
                osc.start();
                setTimeout(() => osc.frequency.value = 800, 100);
                osc.stop(this.audioContext.currentTime + 0.3);
                break;
            case 'encourage':
                osc.frequency.value = 400;
                gain.gain.value = 0.1;
                osc.start();
                osc.stop(this.audioContext.currentTime + 0.2);
                break;
            case 'reward':
                osc.frequency.value = 523;
                gain.gain.value = 0.1;
                osc.start();
                setTimeout(() => osc.frequency.value = 659, 150);
                setTimeout(() => osc.frequency.value = 784, 300);
                osc.stop(this.audioContext.currentTime + 0.5);
                break;
        }
    },

    // 播放汉字发音（尝试用 Web Speech API）
    playCharPronunciation() {
        const char = this.state.learnChars[this.state.currentLearnIndex];
        if (!char) return;
        
        this.playSound('click');
        
        // 尝试使用 Web Speech API
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(char.char);
            utterance.lang = 'zh-CN';
            utterance.rate = 0.8;
            speechSynthesis.speak(utterance);
        }
    },

    // 加载数据
    loadData() {
        try {
            const totalStars = localStorage.getItem('totalStars');
            const learnedChars = localStorage.getItem('learnedChars');
            
            if (totalStars !== null) {
                this.state.totalStars = parseInt(totalStars);
            }
            if (learnedChars !== null) {
                this.state.learnedChars = JSON.parse(learnedChars);
            }
        } catch (e) {
            console.error('加载数据失败', e);
        }
    },

    // 保存数据
    saveData() {
        try {
            localStorage.setItem('totalStars', this.state.totalStars.toString());
            localStorage.setItem('learnedChars', JSON.stringify(this.state.learnedChars));
        } catch (e) {
            console.error('保存数据失败', e);
        }
    },

    // 更新首页统计
    updateHomeStats() {
        document.getElementById('total-stars').textContent = this.state.totalStars;
        document.getElementById('learned-count').textContent = this.state.learnedChars.length;
    },

    // 切换页面
    goToPage(page) {
        this.playSound('click');
        
        // 隐藏所有页面
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        
        // 显示目标页面
        document.getElementById(`page-${page}`).classList.add('active');
        this.state.currentPage = page;
        
        // 根据页面初始化
        if (page === 'home') {
            this.updateHomeStats();
        } else if (page === 'learn') {
            this.initLearn();
        } else if (page === 'game') {
            this.initGame();
        } else if (page === 'parents') {
            this.initParents();
        }
    },

    // 初始化学习页面
    initLearn() {
        // 过滤已学过的字
        const learnedPinyins = this.state.learnedChars;
        const unlearned = this.chars.filter(c => !learnedPinyins.includes(c.pinyin));
        
        // 如果都学完了，就学全部
        this.state.learnChars = unlearned.length > 0 ? unlearned : [...this.chars];
        this.state.currentLearnIndex = 0;
        
        this.updateLearnDisplay();
        
        // 延迟播放发音
        setTimeout(() => this.playCharPronunciation(), 500);
    },

    // 更新学习页面显示
    updateLearnDisplay() {
        const char = this.state.learnChars[this.state.currentLearnIndex];
        if (!char) return;
        
        document.getElementById('char-img').src = `assets/images/${char.pinyin}.png`;
        document.getElementById('char-display').textContent = char.char;
        document.getElementById('pinyin-display').textContent = char.pinyin;
        document.getElementById('desc-display').textContent = char.desc;
        document.getElementById('learn-progress').textContent = 
            `${this.state.currentLearnIndex + 1} / ${this.state.learnChars.length}`;
        
        const isLast = this.state.currentLearnIndex === this.state.learnChars.length - 1;
        document.getElementById('next-btn').textContent = isLast ? '完成学习' : '下一个';
    },

    // 下一个字
    nextChar() {
        this.playSound('click');
        
        // 标记已学
        const char = this.state.learnChars[this.state.currentLearnIndex];
        if (char && !this.state.learnedChars.includes(char.pinyin)) {
            this.state.learnedChars.push(char.pinyin);
            this.state.totalStars += 1;
            this.saveData();
        }
        
        const nextIndex = this.state.currentLearnIndex + 1;
        
        if (nextIndex >= this.state.learnChars.length) {
            // 完成学习
            this.playSound('reward');
            this.showReward(this.state.learnChars.length, false);
        } else {
            this.state.currentLearnIndex = nextIndex;
            this.updateLearnDisplay();
            setTimeout(() => this.playCharPronunciation(), 300);
        }
    },

    // 初始化游戏页面
    initGame() {
        this.state.gameRound = 1;
        this.state.gameCorrectCount = 0;
        this.generateGameQuestion();
    },

    // 生成游戏题目
    generateGameQuestion() {
        // 随机打乱
        const shuffled = [...this.chars].sort(() => Math.random() - 0.5);
        const target = shuffled[0];
        
        // 选 4 个选项
        const options = shuffled.slice(0, 4).sort(() => Math.random() - 0.5);
        
        this.state.gameTargetChar = target;
        this.state.gameOptions = options;
        this.state.gameShowFeedback = false;
        this.state.gameSelectedOption = '';
        
        // 更新显示
        document.getElementById('target-char').textContent = target.char;
        document.getElementById('game-char-img').src = `assets/images/${target.pinyin}.png`;
        document.getElementById('game-progress').textContent = 
            `第 ${this.state.gameRound} / ${this.state.gameTotalRounds} 轮`;
        document.getElementById('feedback').style.display = 'none';
        
        // 生成选项
        const container = document.getElementById('options-container');
        container.innerHTML = '';
        options.forEach(opt => {
            const div = document.createElement('div');
            div.className = 'option';
            div.textContent = opt.char;
            div.onclick = () => this.selectGameOption(opt.pinyin);
            container.appendChild(div);
        });
    },

    // 选择游戏选项
    selectGameOption(pinyin) {
        if (this.state.gameShowFeedback) return;
        
        this.state.gameShowFeedback = true;
        this.state.gameSelectedOption = pinyin;
        
        const isCorrect = pinyin === this.state.gameTargetChar.pinyin;
        
        // 更新选项样式
        const options = document.querySelectorAll('.option');
        options.forEach((opt, index) => {
            const optPinyin = this.state.gameOptions[index].pinyin;
            if (optPinyin === pinyin) {
                opt.classList.add(isCorrect ? 'correct' : 'wrong');
            }
            if (optPinyin === this.state.gameTargetChar.pinyin) {
                opt.classList.add('correct');
            }
        });
        
        // 显示反馈
        const feedback = document.getElementById('feedback');
        const feedbackText = document.getElementById('feedback-text');
        feedback.style.display = 'block';
        
        if (isCorrect) {
            this.playSound('success');
            feedbackText.textContent = '太棒了！🎉';
            this.state.gameCorrectCount++;
            this.state.totalStars += 2;
            this.saveData();
        } else {
            this.playSound('encourage');
            feedbackText.textContent = '再试试！💪';
        }
        
        // 下一轮
        setTimeout(() => this.nextGameRound(), 1500);
    },

    // 下一轮游戏
    nextGameRound() {
        this.playSound('click');
        
        if (this.state.gameRound >= this.state.gameTotalRounds) {
            // 游戏结束
            this.playSound('reward');
            this.showReward(this.state.gameCorrectCount * 2, true);
        } else {
            this.state.gameRound++;
            this.generateGameQuestion();
        }
    },

    // 显示奖励页面
    showReward(stars, isGame) {
        this.state.rewardStars = stars;
        this.state.isGameReward = isGame;
        
        document.getElementById('reward-stars').textContent = stars;
        document.getElementById('reward-subtitle').textContent = 
            `你完成了${isGame ? '游戏' : '学习'}！`;
        document.getElementById('continue-btn').textContent = 
            isGame ? '再玩一次' : '继续学习';
        
        // 显示星星
        const starsContainer = document.getElementById('stars-reward');
        starsContainer.innerHTML = '';
        const starCount = Math.min(5, Math.floor(stars / 2) + 1);
        for (let i = 0; i < starCount; i++) {
            const span = document.createElement('span');
            span.className = 'star';
            span.textContent = '⭐';
            starsContainer.appendChild(span);
        }
        
        this.goToPage('reward');
    },

    // 继续操作
    continueAction() {
        if (this.state.isGameReward) {
            this.goToPage('game');
        } else {
            this.goToPage('learn');
        }
    },

    // 初始化家长中心
    initParents() {
        // 更新统计
        document.getElementById('stat-stars').textContent = this.state.totalStars;
        document.getElementById('stat-learned').textContent = this.state.learnedChars.length;
        
        // 已学汉字
        const learnedGrid = document.getElementById('learned-chars-grid');
        learnedGrid.innerHTML = '';
        this.chars.filter(c => this.state.learnedChars.includes(c.pinyin)).forEach(c => {
            const div = document.createElement('div');
            div.className = 'char-item learned';
            div.textContent = c.char;
            learnedGrid.appendChild(div);
        });
        
        // 未学汉字
        const unlearnedGrid = document.getElementById('unlearned-chars-grid');
        unlearnedGrid.innerHTML = '';
        this.chars.filter(c => !this.state.learnedChars.includes(c.pinyin)).forEach(c => {
            const div = document.createElement('div');
            div.className = 'char-item unlearned';
            div.textContent = c.char;
            unlearnedGrid.appendChild(div);
        });
    },

    // 重置进度
    resetProgress() {
        if (confirm('确定要重置所有学习进度吗？')) {
            this.state.totalStars = 0;
            this.state.learnedChars = [];
            this.saveData();
            this.initParents();
            alert('已重置学习进度！');
        }
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
