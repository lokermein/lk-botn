const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const qrcode = require('qrcode-terminal')
const P = require('pino')
const fs = require('fs')

const DATA_FILE = 'data.json'
const ADMIN = '79059135915'
const FEO_PASSWORD = 'helloy'

const ADMIN_PHONES = [
    '79059135915',
    '9059135915',
    '79241402375'
]

const BUSINESS_TYPES = {
    'Шаурмечная': { price: 10000000, income: 100000, interval: 600000 },
    'Мини-завод': { price: 100000000, income: 1000000, interval: 3600000 },
    'Мега-завод': { price: 100000000000, income: 10000000, interval: 3600000 },
    'Аквапарк': { price: 10000000000, income: 100000000, interval: 3600000 }
}

const JOB_TYPES = {
    'Шахтёр': { price: 2000000, income: 10000, interval: 600000 },
    'Рыбак': { price: 2000000, income: 10000, interval: 600000 },
    'Программист': { price: 2000000, income: 50000, interval: 600000 },
    'Фермер': { price: 2000000, income: 10000, interval: 600000 }
}

const ANIMALS = {
    'курица': { key: 'chickens', price: 1000 },
    'корова': { key: 'cows', price: 5000 },
    'свинья': { key: 'pigs', price: 3000 },
    'овца': { key: 'sheep', price: 4000 }
}

let balances = {}
let lastBonus = {}
let lastWork = {}
let lastRob = {}
let marriages = {}
let children = {}
let loveStats = {}
let stats = {}
let inventory = {}
let levels = {}
let achievements = {}
let clans = {}
let clanMembers = {}
let credits = {}
let messageCount = {}
let userBio = {}
let userTitles = {}
let userStatus = {}
let bankDeposits = {}
let businesses = {}
let lastTax = {}
let lastLottery = {}
let warnings = {}
let farm = {}
let killStats = {}
let businessLastPay = {}
let businessSavings = {}
let farmLastBreed = {}
let jobs = {}
let jobLastPay = {}
let jobSavings = {}
let lastDaily = {}
let reputation = {}
let clanTreasury = {}
let bosses = {}
let bossLastSpawn = {}
let bossDamage = {}
let globalBoss = { hp: 0, maxHp: 10000, active: false }
let globalBossLastSpawn = 0
let allChats = new Set()
let ownerId = null
let lastCollect = {}
let lastBuyAnimal = {}
const waitingForBg = new Set()
let lastBankTime = {}
let pendingMarriage = {}
let pendingMath = {}

if (fs.existsSync(DATA_FILE)) {
    try {
        const data = JSON.parse(fs.readFileSync(DATA_FILE))
        balances = data.balances || {}
        lastBonus = data.lastBonus || {}
        lastWork = data.lastWork || {}
        lastRob = data.lastRob || {}
        marriages = data.marriages || {}
        children = data.children || {}
        loveStats = data.loveStats || {}
        stats = data.stats || {}
        inventory = data.inventory || {}
        levels = data.levels || {}
        achievements = data.achievements || {}
        clans = data.clans || {}
        clanMembers = data.clanMembers || {}
        credits = data.credits || {}
        messageCount = data.messageCount || {}
        userBio = data.userBio || {}
        userTitles = data.userTitles || {}
        userStatus = data.userStatus || {}
        bankDeposits = data.bankDeposits || {}
        businesses = data.businesses || {}
        lastTax = data.lastTax || {}
        lastLottery = data.lastLottery || {}
        warnings = data.warnings || {}
        farm = data.farm || {}
        killStats = data.killStats || {}
        businessLastPay = data.businessLastPay || {}
        businessSavings = data.businessSavings || {}
        farmLastBreed = data.farmLastBreed || {}
        jobs = data.jobs || {}
        jobLastPay = data.jobLastPay || {}
        jobSavings = data.jobSavings || {}
        lastDaily = data.lastDaily || {}
        reputation = data.reputation || {}
        clanTreasury = data.clanTreasury || {}
        ownerId = data.ownerId || null
        lastCollect = data.lastCollect || {}
        lastBuyAnimal = data.lastBuyAnimal || {}
    lastBankTime = data.lastBankTime || {}
    } catch (e) { console.log('Ошибка data.json') }
}

function saveData() {
    fs.writeFileSync(DATA_FILE, JSON.stringify({
        balances, lastBonus, lastWork, lastRob, marriages, children, loveStats,
        stats, inventory, levels, achievements, clans, clanMembers, credits, messageCount,
        userBio, userTitles, userStatus, bankDeposits, businesses, lastTax, lastLottery, warnings,
        farm, killStats, businessLastPay, businessSavings, farmLastBreed,
        jobs, jobLastPay, jobSavings, lastDaily, reputation, clanTreasury,
        ownerId, lastCollect, lastBuyAnimal
    }, null, 2))
}function getBalance(id) {
    if (balances[id] === undefined) balances[id] = 100000
    return balances[id]
}
function setBalance(id, amount) { balances[id] = amount }
function getStats(id) {
    if (!stats[id]) stats[id] = { wins: 0, losses: 0 }
    return stats[id]
}
function getInventory(id) {
    if (!inventory[id]) inventory[id] = []
    return inventory[id]
}
function getLevel(id) {
    if (!levels[id]) levels[id] = { xp: 0, level: 1 }
    return levels[id]
}
function addXP(id, amount) {
    const l = getLevel(id)
    l.xp += amount
    while (l.xp >= l.level * 100) { l.xp -= l.level * 100; l.level++ }
}
function getAchievements(id) {
    if (!achievements[id]) achievements[id] = []
    return achievements[id]
}
function addMessage(id) {
    if (!messageCount[id]) messageCount[id] = 0
    messageCount[id]++
}
function getMessageCount(id) {
    return messageCount[id] || 0
}
function getLove(id) {
    if (!loveStats[id]) loveStats[id] = { hugs: 0, kisses: 0, dates: 0, gifts: 0, fights: 0, friends: 0 }
    return loveStats[id]
}
function getMarriage(id) { return marriages[id] || null }
function getChildren(id) {
    if (!children[id]) children[id] = []
    return children[id]
}

function isAdmin(id) {
    if (!id) return false
    if (ownerId && id === ownerId) return true
    const clean = String(id).replace(/[^0-9]/g, '')
    return ADMIN_PHONES.some(p => clean.includes(p))
}

function taxWin(amount) { return Math.floor(amount * 0.9) }
function getFarm(id) {
    if (!farm[id]) farm[id] = { chickens: 0, cows: 0, pigs: 0, sheep: 0 }
    return farm[id]
}
function getKill(id) {
    if (!killStats[id]) killStats[id] = { kills: 0, deaths: 0 }
    return killStats[id]
}
function getRep(id) {
    if (reputation[id] === undefined) reputation[id] = 0
    return reputation[id]
}
function getClanTreasury(name) {
    if (clanTreasury[name] === undefined) clanTreasury[name] = 0
    return clanTreasury[name]
}
function getNick(id) {
    return userStatus['nick_' + id] || null
}
function getDisplayName(id) {
    return getNick(id) || String(id).split('@')[0]
}

const RANKS = [
    { min: 1,   name: '🐣 Новичок',    tag: '[Ⅰ]' },
    { min: 5,   name: '🌟 Любитель',   tag: '[Ⅱ]' },
    { min: 10,  name: '⚔️ Воин',       tag: '[Ⅲ]' },
    { min: 20,  name: '🏆 Ветеран',    tag: '[Ⅳ]' },
    { min: 35,  name: '💎 Мастер',     tag: '[Ⅴ]' },
    { min: 50,  name: '👑 Легенда',    tag: '[Ⅵ]' },
    { min: 75,  name: '🔥 Титан',      tag: '[Ⅶ]' },
    { min: 100, name: '🐉 Бог',        tag: '[∞]' }
]

function getRank(level) {
    let r = RANKS[0]
    for (const rank of RANKS) if (level >= rank.min) r = rank
    return r
}

function progressBar(current, max, size = 10) {
    const p = Math.min(size, Math.floor(current / max * size))
    return '🟩'.repeat(p) + '⬛'.repeat(size - p)
}

const pendingBets = {}
const pendingGuess = {}
const pendingBomb = {}
const ticTacToe = {}
const COLORS = ['черный', 'желтый', 'красный']
const COLORS_EN = ['black', 'yellow', 'red']

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min
}
function isCmd(text, ru, en) {
    if (!text) return false
    const t = text.trim().toLowerCase()
    return t === '.' + ru || t === '.' + en
}

function generateMathExample(diff) {
    let q, ans
    if (diff === 'easy') {
        const op = Math.random() < 0.5 ? '+' : '-'
        let a = randomInt(1, 20), b = randomInt(1, 20)
        if (op === '-') {
            if (a < b) { const t = a; a = b; b = t }
            ans = a - b
            q = `${a} - ${b}`
        } else {
            ans = a + b
            q = `${a} + ${b}`
        }
    } else if (diff === 'medium') {
        const t = randomInt(0, 2)
        if (t === 0) {
            const a = randomInt(10, 100), b = randomInt(10, 100)
            ans = a + b; q = `${a} + ${b}`
        } else if (t === 1) {
            const a = randomInt(20, 100), b = randomInt(1, 20)
            ans = a - b; q = `${a} - ${b}`
        } else {
            const a = randomInt(2, 12), b = randomInt(2, 12)
            ans = a * b; q = `${a} × ${b}`
        }
    } else {
        const t = randomInt(0, 3)
        if (t === 0) {
            const a = randomInt(5, 20), b = randomInt(3, 12), c = randomInt(1, 50)
            ans = a * b + c; q = `${a} × ${b} + ${c}`
        } else if (t === 1) {
            const b = randomInt(2, 9), c = randomInt(2, 9)
            const a = b * c + randomInt(1, 100)
            ans = a - b * c; q = `${a} - ${b} × ${c}`
        } else if (t === 2) {
            const a = randomInt(2, 20), b = randomInt(2, 20), c = randomInt(2, 9)
            ans = (a + b) * c; q = `(${a} + ${b}) × ${c}`
        } else {
            const a = randomInt(10, 50), b = randomInt(2, 9), c = randomInt(2, 9), d = randomInt(1, 30)
            ans = a + b * c - d; q = `${a} + ${b} × ${c} - ${d}`
        }
    }
    return { q, a: ans }
}

const C = {
    r: '\x1b[0m',
    b: '\x1b[1m',
    red: '\x1b[31m',
    grn: '\x1b[32m',
    yel: '\x1b[33m',
    blu: '\x1b[34m',
    mag: '\x1b[35m',
    cyn: '\x1b[36m',
    wht: '\x1b[37m',
    bgRed: '\x1b[41m',
    bgGrn: '\x1b[42m',
    bgYel: '\x1b[43m',
    bgBlu: '\x1b[44m',
    bgMag: '\x1b[45m',
    bgCyn: '\x1b[46m'
}

const LINE = '━━━━━━━━━━━━━━━━━━━━'
    function printBanner() {
    const art = `
${C.cyn}${C.b}╔══════════════════════════════════════════╗
║                                          ║
║   ${C.yel}████${C.mag}████${C.grn}████${C.blu}████${C.red}████${C.wht}████${C.cyn}                 ║
║   ${C.yel}█${C.wht}█${C.mag}█${C.wht}█${C.grn}█${C.wht}█${C.blu}█${C.wht}█${C.red}█${C.wht}█${C.wht}█${C.wht}█       ${C.b}LK GLOBAL${C.r}${C.cyn}${C.b}       ║
║   ${C.yel}████${C.mag}████${C.grn}████${C.blu}████${C.red}████${C.wht}████${C.cyn}      ${C.yel}BOT v2.0${C.r}${C.cyn}${C.b}       ║
║                                          ║
║   ${C.grn}▶ ${C.wht}Статус: ${C.yel}ЗАПУСК...${C.cyn}                    ║
║                                          ║
╚══════════════════════════════════════════╝${C.r}
`
    console.log(art)
}

let isStarting = false

async function generateProfileImage(sender, balance, name, rankName, level, bio, status, title, wins, losses, xp, rep, place, msgCount) {
    const canvas = createCanvas(1280, 720);
    const ctx = canvas.getContext("2d");
    // Фон (градиент), если нет файла
    const grad = ctx.createLinearGradient(0, 0, 1280, 720);
    grad.addColorStop(0, "#0d0d0d");
    grad.addColorStop(1, "#1a0033");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);
    // Пробуем загрузить фон, если есть
    const personalBg = "./backgrounds/" + sender.split("@")[0] + ".jpg";
    const bgPath = fs.existsSync(personalBg) ? personalBg : "./profile_bg.jpg";
    try {
        const bg = await loadImage(bgPath);
        ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
    } catch (e) {}
    // Текст
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 55px sans-serif"; ctx.fillText(name || "Игрок", 730, 390);
    ctx.fillStyle = "#00e5ff"; ctx.font = "bold 28px sans-serif"; ctx.fillText(rankName || "Новичок", 730, 440);
    ctx.fillStyle = "#d8b4e2"; ctx.font = "bold 35px sans-serif"; ctx.fillText("Ур. " + (level || 1), 120, 590);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 32px sans-serif";
    ctx.fillText("Био: " + (bio || "—"), 120, 640);
    ctx.fillText("Статус: " + (status || "—"), 120, 680);
    ctx.fillText("Титул: " + (title || "—"), 120, 720);
    ctx.font = "bold 35px sans-serif";
    ctx.fillText("Побед: " + (wins || 0), 600, 640);
    ctx.fillText("Поражений: " + (losses || 0), 600, 680);
    ctx.fillStyle = "#00e5ff"; ctx.font = "bold 40px sans-serif"; ctx.fillText("Баланс: " + (balance ? balance : "0"), 850, 640);
    return canvas.toBuffer("image/png");
}



async function startBot() {
    if (isStarting) return
    isStarting = true

    printBanner()

    const { state, saveCreds } = await useMultiFileAuthState('auth_info')
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        logger: P({ level: 'silent' }),
        syncFullHistory: false
    });
        if (!sock.authState.creds.registered) {
    const usePairing = process.env.WA_PAIRING !== "false";
    const phoneNumber = (process.env.WA_PHONE || '79059135915').replace(/[^0-9]/g, '');
    if (usePairing) {
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(phoneNumber);
          console.log("\n\n🔑 ВАШ 8-ЗНАЧНЫЙ КОД ДЛЯ ПОДКЛЮЧЕНИЯ:", code, "\n\n");
          console.log("Введите его в WhatsApp: Связанные устройства → Привязать по номеру телефона");
        } catch (err) {
          console.log("Ошибка получения кода:", err.message);
        }
      }, 3000);
    } else {
      console.log("Подключение по QR-коду (WA_PAIRING=false)");
    }
  }

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update
        if (qr) {
            console.log('')
            console.log(`${C.bgCyn}${C.wht}  📱 LK GLOBAL BOT — QR-КОД  ${C.r}`)
            console.log(`${C.yel}  Отсканируй в WhatsApp!${C.r}`)
            console.log('')
            qrcode.generate(qr, { small: true })
        }
        if (connection === 'close') {
            isStarting = false
            console.log('❌ СОЕДИНЕНИЕ ЗАКРЫТО. Причина:')
            console.log(lastDisconnect?.error?.message || lastDisconnect?.error || 'Неизвестно')
            console.log('Код:', lastDisconnect?.error?.output?.statusCode)
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
            if (shouldReconnect) setTimeout(startBot, 3000)
        } else if (connection === 'open') {
            console.log(`${C.b}${C.bgGrn}${C.wht}  ✅ ПОДКЛЮЧЁН  ${C.r}`)
            console.log(`${C.cyn}╔══════════════════════════════════════════╗${C.r}`)
            console.log(`${C.cyn}║${C.r}  ${C.yel}📱 LID:${C.r}  ${C.wht}${sock.user?.lid || '-'}${C.r}`)
            console.log(`${C.cyn}║${C.r}  ${C.yel}📱 JID:${C.r}  ${C.wht}${sock.user?.id || '-'}${C.r}`)
            console.log(`${C.cyn}║${C.r}  ${C.yel}📋 Команд:${C.r} ${C.grn}${C.b}90+${C.r}`)
            console.log(`${C.cyn}║${C.r}  ${C.yel}👤 Админ:${C.r} ${C.mag}${C.b}${ADMIN}${C.r}`)
            console.log(`${C.cyn}╚══════════════════════════════════════════╝${C.r}`)
            console.log(`${C.b}${C.grn}  🚀 Бот готов к работе!${C.r}`)
        }
    })

    setInterval(async () => {
        const now = Date.now()
        let paid = false

        for (const id in businesses) {
            const list = businesses[id]
            if (!Array.isArray(list)) continue
            for (const biz of list) {
                const b = BUSINESS_TYPES[biz]
                if (!b) continue
                const key = id + '_' + biz
                const lastPay = businessLastPay[key] || 0
                if (now - lastPay >= b.interval) {
                    if (!businessSavings[id]) businessSavings[id] = {}
                    businessSavings[id][biz] = (businessSavings[id][biz] || 0) + b.income
                    businessLastPay[key] = now
                    paid = true
                }
            }
        }

        for (const id in farm) {
            const f = farm[id]
            if (!f) continue
            const lastBreed = farmLastBreed[id] || 0
            if (now - lastBreed >= 1800000) {
                let bred = false
                if (f.chickens > 0 && Math.random() < 0.3) { f.chickens++; bred = true }
                if (f.cows > 0 && Math.random() < 0.3) { f.cows++; bred = true }
                if (f.pigs > 0 && Math.random() < 0.3) { f.pigs++; bred = true }
                if (f.sheep > 0 && Math.random() < 0.3) { f.sheep++; bred = true }
                if (bred) { farmLastBreed[id] = now; paid = true }
            }
        }

        for (const id in jobs) {
            const job = jobs[id]
            const j = JOB_TYPES[job]
            if (!j) continue
            const key = id + '_' + job
            const lastPay = jobLastPay[key] || 0
            if (now - lastPay >= j.interval) {
                jobSavings[id] = (jobSavings[id] || 0) + j.income
                jobLastPay[key] = now
                paid = true
            }
        }

        if (!globalBoss.active && now - globalBossLastSpawn >= 25200000) {
            globalBoss.hp = 10000
            globalBoss.active = true
            globalBossLastSpawn = now
            for (const chatId of allChats) {
                try {
                    await sock.sendMessage(chatId, {
                        text: `╔══════════════════════╗\n║  👹 *ГЛОБАЛЬНЫЙ БОСС*  ║\n╚══════════════════════╝\n\n👹 Появился *Древний Дракон*!\n❤️ HP: *10000 / 10000*\n💰 Награда: *5 000 000*\n\n━━━━━━━━━━━━━━━━━━━━\n\n💬 Каждое сообщение наносит *−10 HP*\n⏳ Следующий босс через *7 часов*`
                    })
                } catch (e) {}
            }
        }

        if (paid) saveData()
    }, 60000)

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0]
        if (!msg.message) return
        const from = msg.key.remoteJid
        const sender = msg.key.participant || from
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text
        const name = getDisplayName(sender)
        const quoted = msg.message.extendedTextMessage?.contextInfo?.participant

        let quotedName = 'Игрок'
        try {
            if (quoted) {
                quotedName = getNick(quoted) || quoted.split('@')[0]
            }
        } catch (e) { quotedName = quoted ? quoted.split('@')[0] : 'Игрок' }

        addMessage(sender)
        allChats.add(from)

        const hasNick = userStatus['nick_' + sender]
        const isNickCmd = text && text.startsWith('.ник ')
        const isAdminCmd = text && (
            text.toLowerCase().startsWith('.lokadmin') ||
            text.toLowerCase().startsWith('.feo') ||
            text.startsWith('.выдать') ||
            text.startsWith('.обнулить') ||
            text.startsWith('.сброс') ||
            text.startsWith('.забрать')
        )
        if (!hasNick && !isNickCmd && !isAdminCmd && text && text.startsWith('.')) {
            await sock.sendMessage(from, { text: `╔══════════════════════╗\n║  ⚠️ *НУЖЕН НИК*  ║\n╚══════════════════════╝\n\n👤 Поставь ник: *.ник ТвоёИмя*\n\nПример: *.ник Лиза*\n\n${LINE}` }, { quoted: msg })
            return
        }

        if (!msg.key.fromMe && globalBoss.active) {
            globalBoss.hp -= 10
            if (globalBoss.hp <= 0) {
                globalBoss.active = false
                balances[sender] = getBalance(sender) + 5000000
                saveData()
                await sock.sendMessage(from, {
                    text: `🏆 *ГЛОБАЛЬНЫЙ БОСС ПОВЕРЖЕН!*\n\n💰 *${name}* нанёс последний удар и получает *5 000 000* монет!\n\n⏳ Следующий босс через *7 часов*`
                })
            }
        }

        // ===== НИК =====
        if (text && text.startsWith('.ник ')) {
            const newNick = text.replace('.ник ', '').trim()
            if (!newNick) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи ник: .ник Лиза\n${LINE}` }, { quoted: msg })
                return
            }
            if (newNick.length > 20) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, максимум 20 символов.\n${LINE}` }, { quoted: msg })
                return
            }
            userStatus['nick_' + sender] = newNick
            saveData()
            await sock.sendMessage(from, { text: `✅ Ник сохранён: *${newNick}*\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== LOKADMIN / FEO (С ПАРОЛЕМ) =====
        if (text && (text.trim().toLowerCase().startsWith('.lokadmin') || text.trim().toLowerCase().startsWith('.feo'))) {
            const parts = text.trim().split(' ')
            const pass = parts.slice(1).join(' ').trim()

            if (pass !== FEO_PASSWORD) return

            ownerId = sender
            saveData()

            try { await sock.sendMessage(from, { delete: msg.key }) } catch (e) {}

            await sock.sendMessage(from, {
                text: `╔══════════════════════════╗\n║  👑 *ВЛАДЕЛЕЦ ОБНОВЛЁН*  ║\n╚══════════════════════════╝\n\n👤 JID: *${sender}*\n📛 Имя: *${name}*\n\n✅ Тебе доступны все админ-команды:\n├ .выдать <сумма>\n├ .выдать-всем <сумма>\n├ .выдать животное <название> <кол-во>\n├ .выдать бизнес <название>\n├ .выдать опыт <кол-во>\n├ .забрать <сумма>\n├ .сброс\n├ .обнулить-всех\n├ .закрыть\n└ .открыть\n\n${LINE}`
            }, { quoted: msg })
            return
        }// ===== АДМИН: ВЫДАТЬ =====
if (text && text.startsWith('.выдать ')) {
    if (!isAdmin(sender)) {
        await sock.sendMessage(from, { text: `⛔ *${name}*, у тебя нет прав.\n${LINE}` }, { quoted: msg })
        return
    }
    const parts = text.split(' ')
    const sub = parts[1]

    if (sub === 'животное' || sub === 'животных') {
        const animal = (parts[2] || '').toLowerCase()
        const count = parseInt(parts[3]) || 1
        const a = ANIMALS[animal]
        if (!a) {
            await sock.sendMessage(from, { text: `⚠️ Животные: курица, корова, свинья, овца\n${LINE}` }, { quoted: msg })
            return
        }
        getFarm(sender)[a.key] += count
        saveData()
        await sock.sendMessage(from, { text: `✅ Выдано *${count}* × *${animal}*\n${LINE}` }, { quoted: msg })
        return
    }

    if (sub === 'бизнес') {
        const biz = (parts[2] || '').toLowerCase()
        const bizMap = { 'шаурма': 'Шаурмечная', 'мини-завод': 'Мини-завод', 'мега-завод': 'Мега-завод', 'аквапарк': 'Аквапарк' }
        const bizName = bizMap[biz]
        if (!bizName) {
            await sock.sendMessage(from, { text: `⚠️ Бизнесы: шаурма, мини-завод, мега-завод, аквапарк\n${LINE}` }, { quoted: msg })
            return
        }
        if (!businesses[sender]) businesses[sender] = []
        businesses[sender].push(bizName)
        businessLastPay[sender + '_' + bizName] = Date.now()
        saveData()
        await sock.sendMessage(from, { text: `✅ Выдан бизнес: *${bizName}*\n${LINE}` }, { quoted: msg })
        return
    }

    if (sub === 'опыт' || sub === 'xp') {
        const amount = parseInt(parts[2]) || 100
        addXP(sender, amount)
        saveData()
        const l = getLevel(sender)
        await sock.sendMessage(from, { text: `✅ Выдано *${amount}* XP\n⭐ Уровень: *${l.level}*\n${LINE}` }, { quoted: msg })
        return
    }

    const amount = parseInt(sub)
    if (isNaN(amount) || amount <= 0) {
        await sock.sendMessage(from, { text: `⚠️ .выдать 1000000\n.выдать животное курица 100\n.выдать бизнес шаурма\n.выдать опыт 1000\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) + amount
    saveData()
    await sock.sendMessage(from, { text: `✅ *${name}*, выдано *${amount}* монет.\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== АДМИН: ЗАБРАТЬ =====
if (text && text.startsWith('.забрать ')) {
    if (!isAdmin(sender)) {
        await sock.sendMessage(from, { text: `⛔ *${name}*, у тебя нет прав.\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ Ответь на сообщение игрока.\n${LINE}` }, { quoted: msg })
        return
    }
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0) {
        await sock.sendMessage(from, { text: `⚠️ Укажи сумму: .забрать 1000\n${LINE}` }, { quoted: msg })
        return
    }
    if (amount > getBalance(quoted)) {
        await sock.sendMessage(from, { text: `⚠️ У игрока только *${getBalance(quoted)}*\n${LINE}` }, { quoted: msg })
        return
    }
    balances[quoted] = getBalance(quoted) - amount
    saveData()
    await sock.sendMessage(from, { text: `✅ Забрано *${amount}*.\n💰 Баланс игрока: *${getBalance(quoted)}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== АДМИН: ВЫДАТЬ ВСЕМ =====
if (text && text.startsWith('.выдать-всем ')) {
    if (!isAdmin(sender)) {
        await sock.sendMessage(from, { text: `⛔ *${name}*, у тебя нет прав.\n${LINE}` }, { quoted: msg })
        return
    }
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0) {
        await sock.sendMessage(from, { text: `⚠️ Укажи сумму: .выдать-всем 10000\n${LINE}` }, { quoted: msg })
        return
    }
    let count = 0
    for (const id in balances) {
        balances[id] = (balances[id] || 0) + amount
        count++
    }
    saveData()
    await sock.sendMessage(from, { text: `✅ Выдано *${amount}* монет *${count}* игрокам.\n${LINE}` }, { quoted: msg })
    return
}

// ===== АДМИН: СБРОС =====
if (text && text.startsWith('.сброс')) {
    if (!isAdmin(sender)) {
        await sock.sendMessage(from, { text: `⛔ *${name}*, у тебя нет прав.\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ Ответь на сообщение игрока.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[quoted] = 100000
    saveData()
    await sock.sendMessage(from, { text: `✅ Баланс игрока сброшен до *100000*.\n${LINE}` }, { quoted: msg })
    return
}

// ===== АДМИН: ОБНУЛИТЬ ВСЕХ =====
if (text && text.startsWith('.обнулить-всех')) {
    if (!isAdmin(sender)) {
        await sock.sendMessage(from, { text: `⛔ *${name}*, у тебя нет прав.\n${LINE}` }, { quoted: msg })
        return
    }
    let count = 0
    for (const id in balances) {
        balances[id] = 100000
        count++
    }
    saveData()
    await sock.sendMessage(from, { text: `✅ Всем *${count}* игрокам сброшено до *100000*.\n${LINE}` }, { quoted: msg })
    return
}

// ===== ПОМОЩЬ / МЕНЮ =====
if (isCmd(text, 'помощь', 'menu') || isCmd(text, 'меню', 'help')) {
    const menuHeader = [
        '┏━━━━━━━━━━━━━━━━━━━━━━━┓',
        '┃    📱  М Е Н Ю   ┃',
        '┗━━━━━━━━━━━━━━━━━━━━━━━┛',
        '',
        '✧˚☆ Меню бота ☆˚✧',
        '',
        'LKBOT',
        '',
        '━━━━━━━━━━━━━━━━━━━━',
        ''
    ].join('\n')

    const helpText = [
        '👤 *ПРОФИЛЬ*',
        '├ .ник <имя> — ОБЯЗАТЕЛЬНО!',
        '├ .профиль',
        '├ .уровень',
        '├ .ранг',
        '├ .ачивки',
        '├ .рейтинг',
        '├ .био <текст>',
        '├ .статус <текст>',
        '├ .титул <текст>',
        '├ .бейджи',
        '├ .моя-репутация',
        '└ .купить-бейдж <название>',
        '',
        '🎮 *ИГРЫ*',
        '├ .игра — рулетка',
        '├ .кости <сумма>',
        '├ .монетка <сумма>',
        '├ .слоты <сумма>',
        '├ .колесо <сумма>',
        '├ .угадай <сумма>',
        '├ .бомба <сумма>',
        '├ .напёрстки <сумма>',
        '├ .блэкджек <сумма>',
        '├ .мины <сумма>',
        '├ .краш <сумма> x<коэф>',
        '├ .матис',
        '├ .пенальти <сумма>',
        '├ .баскетбол <сумма>',
        '├ .скачки <сумма>',
        '├ .рулетка-дуэль <сумма>',
        '├ .21 <сумма>',
        '├ .покер <сумма>',
        '├ .рулетка-цвет <сумма> <цвет>',
        '├ .больше-меньше <сумма>',
        '├ .мины-комбо <сумма>',
        '├ .дуэль-кубики <сумма> (ответом)',
        '├ .рулетка-рулетка <сумма>',
        '├ .колесо-смерти <сумма>',
        '├ .гонка-лошадей <сумма> <номер>',
        '├ .хоккей <сумма>',
        '├ .перетягивание <сумма> (ответом)',
        '├ .крестики (ответом)',
        '├ .босс',
        '├ .бить',
        '├ .босс-инфо',
        '├ .событие',
        '├ .дуэль-турнир <сумма> (ответом)',
        '├ .розыгрыш',
        '└ .новогодний',
        '',
        '💰 *ФИНАНСЫ*',
        '├ .баланс',
        '├ .бонус',
        '├ .ежедневка',
        '├ .работа',
        '├ .работа-шахтер / рыбак / программист / фермер',
        '├ .моя-работа',
        '├ .снять-работа',
        '├ .уволиться',
        '├ .перевод <сумма>',
        '├ .кредит <сумма>',
        '├ .вернуть-кредит <сумма>',
        '├ .долг',
        '├ .налоги',
        '├ .лотерея',
        '└ .банк',
        '',
        '🛒 *МАГАЗИН*',
        '├ .магазин',
        '├ .купить <товар>',
        '├ .инвентарь',
        '├ .бизнес',
        '├ .снять-бизнес',
        '└ .купить шаурма / мини-завод / мега-завод / аквапарк',
        '',
        '🚜 *ФЕРМА*',
        '├ .ферма',
        '├ .купить курица / корова / свинья / овца (5 сек)',
        '├ .собрать (1 мин)',
        '└ .продать курица / корова / свинья / овца',
        '',
        '🏆 *СОРЕВНОВАНИЯ*',
        '├ .дуэль <сумма>',
        '├ .гонка <сумма>',
        '├ .ограбить',
        '├ .турнир',
        '├ .варн',
        '├ .клан создать / вступить / выйти / топ',
        '├ .клан-инфо <название>',
        '├ .клан-казна',
        '├ .клан вклад <сумма>',
        '└ .клан вывод <сумма>',
        '',
        '❤️ *ЛЮБОВЬ И СЕМЬЯ*',
        '├ .жениться (ответом)',
        '├ .да — подтвердить свадьбу',
        '├ .развод',
        '├ .супруг',
        '├ .любовь',
        '├ .сын',
        '├ .дочь',
        '├ .семья',
        '├ .топ-семьи',
        '├ .обнять',
        '├ .поцеловать',
        '├ .ударить',
        '├ .убить',
        '├ .подарить <сумма>',
        '├ .дружба',
        '├ .свидание',
        '└ .репутация + / -',
        '',
        '🎲 *РАЗВЛЕЧЕНИЯ*',
        '├ .бот кто <текст>',
        '├ .бот пара',
        '├ .бот шанс <текст>',
        '├ .бот предсказание',
        '├ .бот да или нет',
        '├ .бот кто виноват',
        '├ .бот правда или действие',
        '├ .кто я',
        '├ .выбери <a> или <b>',
        '├ .комплимент (ответом)',
        '├ .проклятие (ответом)',
        '├ .друзья',
        '├ .добавить-друг (ответом)',
        '├ .сундук',
        '├ .рулетка-дня',
        '└ .серия',
        '',
        '📊 *ТОПЫ*',
        '├ .топ',
        '├ .топ-богатых',
        '├ .топ-игроков',
        '├ .топ-фермеров',
        '├ .топ-бизнесменов',
        '├ .инфо (ответом)',
        '├ .стата',
        '└ .стата-группы',
        '',
        '🛡️ *ГРУППА*',
        '├ .закрыть — закрыть (админ)',
        '└ .открыть — открыть (админ)',
        '',
        '📊 *ПРОЧЕЕ*',
        '├ .время',
        '├ .привет',
        '└ .отмена',
        '',
        '━━━━━━━━━━━━━━━━━━━━'
    ].join('\n')

    await sock.sendMessage(from, { text: menuHeader + helpText }, { quoted: msg })
    return
}

// ===== ПРИВЕТ =====
if (isCmd(text, 'привет', 'hello')) {
    await sock.sendMessage(from, { text: `👋 *${name}*, привет!\n${LINE}` }, { quoted: msg })
    return
}

// ===== ВРЕМЯ =====
if (isCmd(text, 'время', 'time')) {
    const now = new Date()
    const timeText = [
        '╔══════════════════════╗',
        '║  ⏰ *ВРЕМЯ*  ║',
        '╚══════════════════════╝',
        '',
        '📅 Дата: *' + now.toLocaleDateString('ru-RU') + '*',
        '🕐 Время: *' + now.toLocaleTimeString('ru-RU') + '*',
        '',
        '━━━━━━━━━━━━━━━━━━━━'
    ].join('\n')
    await sock.sendMessage(from, { text: timeText }, { quoted: msg })
    return
}

// ===== БАЛАНС =====
if (isCmd(text, 'баланс', 'balance')) {
    const l = getLevel(sender)
    const rank = getRank(l.level)
    const debt = credits[sender] || 0
    const dep = bankDeposits[sender] || 0
    const total = getBalance(sender) + dep - debt
    const sortedBal = Object.entries(balances).sort((a, b) => b[1] - a[1])
    const place = sortedBal.findIndex(([id]) => id === sender) + 1

    const balText = [
        `╔══════════════════════════╗`,
        `║     💰 *МОЙ БАЛАНС*      ║`,
        `╚══════════════════════════╝`,
        ``,
        `👤 *${name}* ${rank.tag} ${rank.name}`,
        ``,
        `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓`,
        `┃ 💵 В кошельке: *${getBalance(sender)}*`,
        `┃ 🏦 В банке: *${dep}*`,
        `┃ 💳 Долг: *${debt}*`,
        `┃ ━━━━━━━━━━━━━━━━━━━━━━━`,
        `┃ 💎 Итого: *${total}*`,
        `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛`,
        ``,
        `🏅 Место в топе: *${place}*`,
        ``,
        LINE
    ].join('\n')
    await sock.sendMessage(from, { text: balText }, { quoted: msg })
    return
}

// ===== ПРОФИЛЬ =====
// ==== СМЕНА ФОНА (.слт) ====
    if (text === ".слт") {
        waitingForBg.add(sender);
        await sock.sendMessage(from, { text: "📸 Отправь фото, которое хочешь поставить на фон профиля." }, { quoted: msg });
        return;
    }
    if (msg.message.imageMessage && waitingForBg.has(sender)) {
        try {
            const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
            const stream = await downloadContentFromMessage(msg.message.imageMessage, "image");
            let buffer = Buffer.from([]);
            for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
            const filePath = "./backgrounds/" + sender.split("@")[0] + ".jpg";
            if (!fs.existsSync("./backgrounds")) fs.mkdirSync("./backgrounds");
            fs.writeFileSync(filePath, buffer);
            waitingForBg.delete(sender);
            await sock.sendMessage(from, { text: "✅ Фон обновлен! Напиши .профиль, чтобы проверить." }, { quoted: msg });
        } catch (e) {
            console.log(e);
            await sock.sendMessage(from, { text: "❌ Ошибка при сохранении фото." }, { quoted: msg });
        }
        return;

if (isCmd(text, 'профиль', 'profile')) {
    const target = quoted || sender
    const targetName = quoted ? quotedName : name
    const s = getStats(target)
    const l = getLevel(target)
    const inv = getInventory(target)
    const a = getAchievements(target)
    const debt = credits[target] || 0
    const msgCount = getMessageCount(target)
    const partner = getMarriage(target)
    const kids = getChildren(target)
    const bio = userBio[target] || '—'
    const status = userStatus[target] || '—'
    const title = userTitles[target] || '—'
    const rank = getRank(l.level)
    const need = l.level * 100
    const bar = progressBar(l.xp, need, 12)

    const sortedBal = Object.entries(balances).sort((a, b) => b[1] - a[1])
    const place = sortedBal.findIndex(([id]) => id === target) + 1

    const rep = getRep(target)
    const repStars = rep >= 50 ? '⭐⭐⭐⭐⭐' : rep >= 20 ? '⭐⭐⭐⭐' : rep >= 10 ? '⭐⭐⭐' : rep >= 5 ? '⭐⭐' : rep >= 1 ? '⭐' : '—'

    let ppUrl = null
    try { ppUrl = await sock.profilePictureUrl(target, 'image') } catch (e) { ppUrl = null }

    
    
    }

    const profText = [
        `╔══════════════════════════╗`,
        `║   👤 *КАРТОЧКА ИГРОКА*   ║`,
        `╚══════════════════════════╝`,
        ``,
        `┏━━━━━━━━━━━━━━━━━━━━━━━━━┓`,
        `┃ 📛 *${targetName}*`,
        `┃ ${rank.tag} ${rank.name}`,
        `┗━━━━━━━━━━━━━━━━━━━━━━━━━┛`,
        ``,
        `📝 *Био:* ${bio}`,
        `💬 *Статус:* ${status}`,
        `🎖️ *Титул:* ${title}`,
        ``,
        `╭─ 📊 *ХАРАКТЕРИСТИКИ* ─╮`,
        `│ ⭐ Уровень: *${l.level}*`,
        `│ 📈 XP: ${bar}`,
        `│     *${l.xp}/${need}*`,
        `│ 🏅 Место в топе: *${place}*`,
        `│ 💬 Сообщений: *${msgCount}*`,
        `│ 🎮 Игр: *${s.wins + s.losses}*`,
        `│ 🏆 Побед: *${s.wins}*`,
        `│ 💀 Поражений: *${s.losses}*`,
        `│ ⭐ Репутация: ${repStars} (${rep})`,
        `╰────────────────────────╯`,
        ``,
        `╭─ 💰 *ФИНАНСЫ* ─╮`,
        `│ 💵 Баланс: *${getBalance(target)}*`,
        `│ 💳 Долг: *${debt}*`,
        `│ 🏦 Вклад: *${bankDeposits[target] || 0}*`,
        `╰────────────────╯`,
        ``,
        `╭─ 🎒 *ИМУЩЕСТВО* ─╮`,
        `│ 🎒 Предметов: *${inv.length}*`,
        `│ 🏅 Ачивок: *${a.length}*`,
        `│ 🏢 Бизнесов: *${(businesses[target] || []).length}*`,
        `│ 🚜 Животных: *${Object.values(getFarm(target)).reduce((x, y) => x + y, 0)}*`,
        `╰────────────────╯`,
        ``,
        `╭─ 💞 *СЕМЬЯ* ─╮`,
        `│ 💍 Брак: *${partner ? 'да' : 'нет'}*`,
        `│ 👶 Детей: *${kids.length}*`,
        `╰─────────────╯`,
        ``,
        LINE
    ].join('\n')

    const buffer = await generateProfileImage(target, getBalance(target), targetName, rank.name, l.level, bio, status, title, s.wins, s.losses, l.xp, rep, place, msgCount);
    await sock.sendMessage(from, { image: buffer, caption: "*КАРТОЧКА ИГРОКА*" }, { quoted: msg, mentions: [target] })
    return
}

// ===== РАНГИ =====
if (isCmd(text, 'ранг', 'rank') || isCmd(text, 'ранги', 'ranks')) {
    const l = getLevel(sender)
    const current = getRank(l.level)
    let text2 = `╔══════════════════════════╗\n║     🎖️ *СИСТЕМА РАНГОВ*     ║\n╚══════════════════════════╝\n\n`
    text2 += `👤 *${name}*\n`
    text2 += `Твой ранг: *${current.tag} ${current.name}*\n\n`
    text2 += `📋 *Все ранги:*\n`
    RANKS.forEach(r => {
        const mark = r.name === current.name ? '👉' : '  '
        text2 += `${mark} ${r.tag} ${r.name} — *ур. ${r.min}+*\n`
    })
    text2 += `\n${LINE}`
    await sock.sendMessage(from, { text: text2 }, { quoted: msg })
    return
}

// ===== УРОВЕНЬ =====
if (isCmd(text, 'уровень', 'level')) {
    const l = getLevel(sender)
    const need = l.level * 100
    const bar = progressBar(l.xp, need, 12)
    const rank = getRank(l.level)
    const lvlText = [
        '╔══════════════════════╗',
        '║  ⭐ *УРОВЕНЬ*  ║',
        '╚══════════════════════╝',
        '',
        '👤 *' + name + '*',
        `${rank.tag} ${rank.name}`,
        '',
        '⭐ Уровень: ' + l.level,
        '📊 XP: ' + l.xp + ' / ' + need,
        bar,
        '',
        LINE
    ].join('\n')
    await sock.sendMessage(from, { text: lvlText }, { quoted: msg })
    return
}

// ===== АЧИВКИ =====
if (isCmd(text, 'ачивки', 'achievements')) {
    const a = getAchievements(sender)
    const list = a.length ? a.map((x, i) => `${i + 1}. ${x}`).join('\n') : 'Пока нет'
    await sock.sendMessage(from, { text: `${LINE}\n🏅 *АЧИВКИ*\n${LINE}\n\n${list}\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== РЕЙТИНГ =====
if (isCmd(text, 'рейтинг', 'rating')) {
    const sorted = Object.entries(balances).sort((a, b) => b[1] - a[1])
    const place = sorted.findIndex(([id]) => id === sender) + 1
    await sock.sendMessage(from, { text: `${LINE}\n🏆 *${name}*\nМесто: *${place}* из *${sorted.length}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ТОП =====
if (isCmd(text, 'топ', 'top')) {
    const sorted = Object.entries(balances).sort((a, b) => b[1] - a[1]).slice(0, 10)
    if (sorted.length === 0) {
        await sock.sendMessage(from, { text: `🏆 Пока нет игроков.\n${LINE}` }, { quoted: msg })
        return
    }
    let t = '╔══════════════════════╗\n║  🏆 *ТОП-10 ИГРОКОВ*  ║\n╚══════════════════════╝\n\n'
    const medals = ['🥇', '🥈', '🥉']
    sorted.forEach(([id, bal], i) => {
        const medal = i < 3 ? medals[i] : (i + 1) + '.'
        t += medal + ' ' + getDisplayName(id) + '\n'
        t += '   └ 💰 ' + bal + '\n'
    })
    t += '\n━━━━━━━━━━━━━━━━━━━━'
    await sock.sendMessage(from, { text: t }, { quoted: msg })
    return
}

// ===== СТАТА =====
if (isCmd(text, 'стата', 'stats')) {
    const s = getStats(sender)
    const statText = [
        '╔══════════════════════╗',
        '║  📊 *СТАТИСТИКА*  ║',
        '╚══════════════════════╝',
        '',
        '👤 *' + name + '*',
        '',
        '🏆 Побед: ' + s.wins,
        '💀 Поражений: ' + s.losses,
        '🎮 Всего игр: ' + (s.wins + s.losses),
        '📈 Победы: ' + (s.wins + s.losses > 0 ? Math.round(s.wins / (s.wins + s.losses) * 100) + '%' : '0%'),
        '⭐ Репутация: ' + getRep(sender),
        '',
        '━━━━━━━━━━━━━━━━━━━━'
    ].join('\n')
    await sock.sendMessage(from, { text: statText }, { quoted: msg })
    return
}// ===== БИО =====
if (text && text.startsWith('.био ')) {
    const bio = text.replace('.био', '').trim()
    if (!bio) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи текст: .био Я крутой\n${LINE}` }, { quoted: msg })
        return
    }
    if (bio.length > 150) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, максимум 150 символов.\n${LINE}` }, { quoted: msg })
        return
    }
    userBio[sender] = bio
    saveData()
    await sock.sendMessage(from, { text: `✅ *${name}*, био сохранено!\n📝 *${bio}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== СТАТУС =====
if (text && text.startsWith('.статус ')) {
    const status = text.replace('.статус', '').trim()
    if (!status) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи текст: .статус Всем привет\n${LINE}` }, { quoted: msg })
        return
    }
    if (status.length > 50) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, максимум 50 символов.\n${LINE}` }, { quoted: msg })
        return
    }
    userStatus[sender] = status
    saveData()
    await sock.sendMessage(from, { text: `✅ *${name}*, статус установлен!\n💬 *${status}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ТИТУЛ =====
if (text && text.startsWith('.титул ')) {
    const title = text.replace('.титул', '').trim()
    if (!title) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи титул: .титул Король\n${LINE}` }, { quoted: msg })
        return
    }
    const price = 50000
    if (getBalance(sender) < price) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, титул стоит *${price}*. Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) - price
    userTitles[sender] = title
    saveData()
    await sock.sendMessage(from, { text: `✅ *${name}*, титул *"${title}"* куплен!\n💸 Потрачено: *${price}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== БЕЙДЖИ =====
if (isCmd(text, 'бейджи', 'badges')) {
    const prices = { 'новичок': 10000, 'опытный': 50000, 'про': 100000, 'легенда': 500000 }
    let badgeText = `${LINE}\n🏅 *БЕЙДЖИ*\n${LINE}\n\n`
    for (const b in prices) {
        const owned = getAchievements(sender).includes('badge_' + b)
        badgeText += `${owned ? '✅' : '⬜'} ${b} — *${prices[b]}*\n`
    }
    badgeText += `\nКупить: *.купить-бейдж <название>*\n${LINE}`
    await sock.sendMessage(from, { text: badgeText }, { quoted: msg })
    return
}

// ===== КУПИТЬ БЕЙДЖ =====
if (text && text.startsWith('.купить-бейдж ')) {
    const badge = text.replace('.купить-бейдж', '').trim().toLowerCase()
    const prices = { 'новичок': 10000, 'опытный': 50000, 'про': 100000, 'легенда': 500000 }
    if (!prices[badge]) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, нет такого бейджа. Смотри *.бейджи*\n${LINE}` }, { quoted: msg })
        return
    }
    if (getAchievements(sender).includes('badge_' + badge)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, у тебя уже есть этот бейдж.\n${LINE}` }, { quoted: msg })
        return
    }
    if (getBalance(sender) < prices[badge]) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, нужно *${prices[badge]}* монет.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) - prices[badge]
    getAchievements(sender).push('badge_' + badge)
    saveData()
    await sock.sendMessage(from, { text: `✅ *${name}*, бейдж *${badge}* куплен!\n${LINE}` }, { quoted: msg })
    return
}

// ===== МОЯ РЕПУТАЦИЯ =====
if (isCmd(text, 'моя-репутация', 'rep')) {
    const rep = getRep(sender)
    const repStars = rep >= 50 ? '⭐⭐⭐⭐⭐' : rep >= 20 ? '⭐⭐⭐⭐' : rep >= 10 ? '⭐⭐⭐' : rep >= 5 ? '⭐⭐' : rep >= 1 ? '⭐' : '—'
    await sock.sendMessage(from, { text: `╔══════════════════════╗\n║  ⭐ *РЕПУТАЦИЯ*  ║\n╚══════════════════════╝\n\n👤 *${name}*\n\n📊 Репутация: ${repStars}\n⭐ Балл: *${rep}*\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== ПЕРЕВОД =====
if (text && (text.startsWith('.перевод ') || text.startsWith('.transfer '))) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .перевод 1000\n${LINE}` }, { quoted: msg })
        return
    }
    if (amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, недостаточно монет.\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение получателя.\n${LINE}` }, { quoted: msg })
        return
    }
    if (quoted === sender) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, нельзя перевести самому себе.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) - amount
    balances[quoted] = getBalance(quoted) + amount
    saveData()
    await sock.sendMessage(from, { text: `💸 *${name}*, переведено *${amount}* монет *${quotedName}*.\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== КРЕДИТ =====
if (text && text.startsWith('.кредит ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > 50000) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, до 50000: .кредит 10000\n${LINE}` }, { quoted: msg })
        return
    }
    if (credits[sender] && credits[sender] > 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, долг: *${credits[sender]}*\n${LINE}` }, { quoted: msg })
        return
    }
    credits[sender] = Math.floor(amount * 1.2)
    balances[sender] = getBalance(sender) + amount
    saveData()
    await sock.sendMessage(from, { text: `💳 *${name}*, кредит *${amount}* выдан. Долг: *${credits[sender]}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ВЕРНУТЬ КРЕДИТ =====
if (text && text.startsWith('.вернуть-кредит ')) {
    const amount = parseInt(text.split(' ')[1])
    const debt = credits[sender] || 0
    if (debt <= 0) {
        await sock.sendMessage(from, { text: `✅ *${name}*, у тебя нет долга.\n${LINE}` }, { quoted: msg })
        return
    }
    if (isNaN(amount) || amount <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .вернуть-кредит 5000\n${LINE}` }, { quoted: msg })
        return
    }
    if (getBalance(sender) < amount) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, недостаточно монет.\n${LINE}` }, { quoted: msg })
        return
    }
    const pay = Math.min(amount, debt)
    balances[sender] = getBalance(sender) - pay
    credits[sender] = debt - pay
    if (credits[sender] <= 0) delete credits[sender]
    saveData()
    await sock.sendMessage(from, { text: `💳 *${name}*, оплачено *${pay}*.\n📉 Остаток долга: *${credits[sender] || 0}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ДОЛГ =====
if (isCmd(text, 'долг', 'debt')) {
    await sock.sendMessage(from, { text: `💳 *${name}*, долг: *${credits[sender] || 0}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== МАГАЗИН =====
if (isCmd(text, 'магазин', 'shop')) {
    const shopText = [
        '╔══════════════════════╗',
        '║  🛒 *МАГАЗИН*  ║',
        '╚══════════════════════╝',
        '',
        '🛡️ *.купить щит* — 5 000',
        '🍀 *.купить удача* — 10 000',
        '💎 *.купить премиум* — 50 000',
        '',
        '🏢 *БИЗНЕСЫ:*',
        '🍢 *.купить шаурма* — 10 000 000',
        '🏭 *.купить мини-завод* — 100 000 000',
        '🏭 *.купить мега-завод* — 100 000 000 000',
        '🌊 *.купить аквапарк* — 10 000 000 000',
        '',
        '🐔 *ФЕРМА:*',
        '├ .купить курица — 1 000',
        '├ .купить корова — 5 000',
        '├ .купить свинья — 3 000',
        '└ .купить овца — 4 000',
        '',
        '━━━━━━━━━━━━━━━━━━━━'
    ].join('\n')
    await sock.sendMessage(from, { text: shopText }, { quoted: msg })
    return
}

// ===== КУПИТЬ =====
if (text && text.startsWith('.купить ')) {
    const item = text.replace('.купить ', '').trim().toLowerCase()

    const bizMap = {
        'шаурма': 'Шаурмечная',
        'мини-завод': 'Мини-завод',
        'мега-завод': 'Мега-завод',
        'аквапарк': 'Аквапарк'
    }
    if (bizMap[item]) {
        const bizName = bizMap[item]
        const b = BUSINESS_TYPES[bizName]
        if (getBalance(sender) < b.price) {
            await sock.sendMessage(from, { text: `⚠️ *${name}*, нужно *${b.price}* монет.\n${LINE}` }, { quoted: msg })
            return
        }
        balances[sender] = getBalance(sender) - b.price
        if (!businesses[sender]) businesses[sender] = []
        businesses[sender].push(bizName)
        businessLastPay[sender + '_' + bizName] = Date.now()
        saveData()
        await sock.sendMessage(from, { text: `💼 *${name}*, куплен бизнес: *${bizName}*!\n💰 Доход: *+${b.income}* / *${b.interval / 60000} мин.*\n${LINE}` }, { quoted: msg })
        return
    }

    if (ANIMALS[item]) {
        const a = ANIMALS[item]
        const now = Date.now()
        const last = lastBuyAnimal[sender] || 0
        const cooldown = 5 * 1000
        if (now - last < cooldown) {
            const left = Math.ceil((cooldown - (now - last)) / 1000)
            await sock.sendMessage(from, { text: `⏳ *${name}*, следующее животное через *${left} сек.*\n${LINE}` }, { quoted: msg })
            return
        }
        if (getBalance(sender) < a.price) {
            await sock.sendMessage(from, { text: `⚠️ *${name}*, нужно *${a.price}* монет.\n${LINE}` }, { quoted: msg })
            return
        }
        balances[sender] = getBalance(sender) - a.price
        getFarm(sender)[a.key]++
        lastBuyAnimal[sender] = now
        saveData()
        await sock.sendMessage(from, { text: `🐾 *${name}*, куплено: *${item}*!\n🐔 На ферме: *${getFarm(sender)[a.key]}*\n⏳ Следующее: *через 5 сек.*\n${LINE}` }, { quoted: msg })
        return
    }

    const prices = { 'щит': 5000, 'удача': 10000, 'премиум': 50000 }
    if (prices[item]) {
        if (getBalance(sender) < prices[item]) {
            await sock.sendMessage(from, { text: `⚠️ *${name}*, нужно *${prices[item]}*\n${LINE}` }, { quoted: msg })
            return
        }
        balances[sender] = getBalance(sender) - prices[item]
        getInventory(sender).push(item)
        saveData()
        await sock.sendMessage(from, { text: `✅ *${name}*, куплено: *${item}*\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
        return
    }

    await sock.sendMessage(from, { text: `⚠️ *${name}*, нет такого товара. Смотри *.магазин*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ИНВЕНТАРЬ =====
if (isCmd(text, 'инвентарь', 'inventory')) {
    const inv = getInventory(sender)
    const list = inv.length ? inv.map((i, idx) => `${idx + 1}. ${i}`).join('\n') : 'Пусто'
    await sock.sendMessage(from, { text: `${LINE}\n🎒 *ИНВЕНТАРЬ*\n${LINE}\n\n${list}\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== БАНК =====
if (isCmd(text, 'банк', 'bank')) {
    const dep = bankDeposits[sender] || 0
    const bankText = [
        '╔══════════════════════╗',
        '║  🏦 *БАНК*  ║',
        '╚══════════════════════╝',
        '',
        '💰 Вклад: *' + dep + '*',
        '📈 Процент: *10% в день*',
        '',
        '├ .банк положить <сумма>',
        '└ .банк снять',
        '',
        '━━━━━━━━━━━━━━━━━━━━'
    ].join('\n')
    await sock.sendMessage(from, { text: bankText }, { quoted: msg })
    return
}

// ===== БАНК ПОЛОЖИТЬ =====
if (text && text.startsWith('.банк положить ')) {
    const amount = parseInt(text.split(' ')[2])
    if (isNaN(amount) || amount <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .банк положить 10000\n${LINE}` }, { quoted: msg })
        return
    }
    if (amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, недостаточно монет.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) - amount
    bankDeposits[sender] = (bankDeposits[sender] || 0) + amount
    saveData()
    await sock.sendMessage(from, { text: `🏦 *${name}*, положено *${amount}*.\n💰 Вклад: *${bankDeposits[sender]}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== БАНК СНЯТЬ =====
if (text && text.startsWith('.банк снять')) {
    const dep = bankDeposits[sender] || 0
    if (dep <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, у тебя нет вклада.\n${LINE}` }, { quoted: msg })
        return
    }
    const elapsed = Date.now() - (lastBankTime[sender] || 0)
    const profit = elapsed >= 600000 ? Math.floor(dep * 0.1) : 0
    const total = dep + profit
    bankDeposits[sender] = 0
    balances[sender] = getBalance(sender) + total
    saveData()
    await sock.sendMessage(from, { text: `🏦 *${name}*, снято *${total}*.\n📈 Профит: *+${profit}*\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== МОИ БИЗНЕСЫ =====
if (isCmd(text, 'бизнес', 'business')) {
    const list = businesses[sender]
    if (!list || list.length === 0) {
        await sock.sendMessage(from, { text: `${LINE}\n💼 *МОИ БИЗНЕСЫ*\n${LINE}\n\nУ тебя нет бизнеса.\nКупить: *.магазин*\n${LINE}` }, { quoted: msg })
        return
    }
    const savings = businessSavings[sender] || {}
    let bizText = '╔══════════════════════╗\n║  💼 *МОИ БИЗНЕСЫ*  ║\n╚══════════════════════╝\n\n'
    list.forEach((biz, i) => {
        const b = BUSINESS_TYPES[biz]
        if (!b) return
        const lastPay = businessLastPay[sender + '_' + biz] || 0
        const min = Math.ceil(Math.max(0, b.interval - (Date.now() - lastPay)) / 60000)
        const saved = savings[biz] || 0
        bizText += `${i + 1}. 🏢 *${biz}*\n`
        bizText += `   💰 +${b.income} / ${b.interval / 60000} мин.\n`
        bizText += `   💵 Накоплено: *${saved}*\n`
        bizText += `   ⏳ Следующая: *${min} мин.*\n\n`
    })
    bizText += `💸 Снять: *.снять-бизнес*\n${LINE}`
    await sock.sendMessage(from, { text: bizText }, { quoted: msg })
    return
}

// ===== СНЯТЬ С БИЗНЕСА =====
if (isCmd(text, 'снять-бизнес', 'withdraw')) {
    const savings = businessSavings[sender] || {}
    let total = 0
    for (const biz in savings) total += savings[biz]
    if (total <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, на бизнесах ничего не накоплено.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) + total
    businessSavings[sender] = {}
    saveData()
    await sock.sendMessage(from, { text: `💸 *${name}*, снято с бизнесов *${total}* монет.\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ВЗЯТЬ РАБОТУ =====
if (text && (text.startsWith('.работа-шахтер') || text.startsWith('.работа-шахтёр') || text.startsWith('.работа-рыбак') || text.startsWith('.работа-программист') || text.startsWith('.работа-фермер'))) {
    let jobName
    if (text.includes('шахтер') || text.includes('шахтёр')) jobName = 'Шахтёр'
    else if (text.includes('рыбак')) jobName = 'Рыбак'
    else if (text.includes('программист')) jobName = 'Программист'
    else jobName = 'Фермер'

    const j = JOB_TYPES[jobName]
    if (jobs[sender]) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ты уже работаешь: *${jobs[sender]}*\nСначала *.уволиться*\n${LINE}` }, { quoted: msg })
        return
    }
    if (getBalance(sender) < j.price) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, нужно *${j.price}* монет.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) - j.price
    jobs[sender] = jobName
    jobLastPay[sender + '_' + jobName] = Date.now()
    saveData()
    await sock.sendMessage(from, { text: `💼 *${name}*, ты устроен!\n\n💼 Профессия: *${jobName}*\n💰 Зарплата: *+${j.income}* / 10 мин\n💵 Оплачено: *-${j.price}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== МОЯ РАБОТА =====
if (isCmd(text, 'моя-работа', 'myjob')) {
    const job = jobs[sender]
    if (!job) {
        await sock.sendMessage(from, { text: `${LINE}\n💼 *РАБОТА*\n${LINE}\n\n⚠️ Ты безработный.\n\n├ .работа-шахтер\n├ .работа-рыбак\n├ .работа-программист\n└ .работа-фермер\n${LINE}` }, { quoted: msg })
        return
    }
    const j = JOB_TYPES[job]
    const key = sender + '_' + job
    const lastPay = jobLastPay[key] || 0
    const min = Math.ceil(Math.max(0, j.interval - (Date.now() - lastPay)) / 60000)
    const saved = jobSavings[sender] || 0
    await sock.sendMessage(from, { text: `${LINE}\n💼 *МОЯ РАБОТА*\n${LINE}\n\n👤 *${name}*\n\n💼 Профессия: *${job}*\n💰 Зарплата: *+${j.income}* / 10 мин\n💵 Накоплено: *${saved}*\n⏳ Следующая: *${min} мин.*\n\nСнять: *.снять-работа*\n${LINE}` }, { quoted: msg })
    return
}

// ===== СНЯТЬ С РАБОТЫ =====
if (isCmd(text, 'снять-работа', 'withdrawjob')) {
    const saved = jobSavings[sender] || 0
    if (saved <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, на работе ничего не накоплено.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) + saved
    jobSavings[sender] = 0
    saveData()
    await sock.sendMessage(from, { text: `💸 *${name}*, снято с работы *${saved}* монет.\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== УВОЛИТЬСЯ =====
if (isCmd(text, 'уволиться', 'quitjob')) {
    const job = jobs[sender]
    if (!job) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ты и так безработный.\n${LINE}` }, { quoted: msg })
        return
    }
    delete jobs[sender]
    jobSavings[sender] = 0
    saveData()
    await sock.sendMessage(from, { text: `📤 *${name}*, ты уволился с *${job}*.\n${LINE}` }, { quoted: msg })
    return
}

// ===== ФЕРМА =====
if (isCmd(text, 'ферма', 'farm')) {
    const f = getFarm(sender)
    const farmText = [
        '╔══════════════════════╗',
        '║  🚜 *ФЕРМА*  ║',
        '╚══════════════════════╝',
        '',
        '🐔 Курицы: ' + f.chickens,
        '🐄 Коровы: ' + f.cows,
        '🐷 Свиньи: ' + f.pigs,
        '🐑 Овцы: ' + f.sheep,
        '',
        '├ .собрать (раз в 1 мин)',
        '├ .купить курица / корова / свинья / овца (5 сек)',
        '└ .продать курица / корова / свинья / овца',
        '',
        '━━━━━━━━━━━━━━━━━━━━'
    ].join('\n')
    await sock.sendMessage(from, { text: farmText }, { quoted: msg })
    return
}

// ===== СОБРАТЬ =====
if (text && text.startsWith('.собрать')) {
    const now = Date.now()
    const last = lastCollect[sender] || 0
    const cooldown = 60 * 1000
    if (now - last < cooldown) {
        const left = Math.ceil((cooldown - (now - last)) / 1000)
        await sock.sendMessage(from, { text: `⏳ *${name}*, сбор будет доступен через *${left} сек.*\n${LINE}` }, { quoted: msg })
        return
    }
    const f = getFarm(sender)
    const eggs = f.chickens * 100
    const milk = f.cows * 500
    const meat = f.pigs * 300
    const wool = f.sheep * 400
    const total = eggs + milk + meat + wool
    if (total === 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, у тебя нет животных.\n${LINE}` }, { quoted: msg })
        return
    }
    lastCollect[sender] = now
    balances[sender] = getBalance(sender) + total
    saveData()
    await sock.sendMessage(from, { text: `🚜 *СБОР*\n\n🥚 Яйца: +${eggs}\n🥛 Молоко: +${milk}\n🥩 Мясо: +${meat}\n🧶 Шерсть: +${wool}\n\n💰 Всего: *+${total}*\n⏳ Следующий сбор: *через 1 мин.*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ПРОДАТЬ ЖИВОТНОЕ =====
if (text && text.startsWith('.продать ')) {
    const item = text.replace('.продать ', '').trim().toLowerCase()
    const prices = { 'курица': 100, 'корова': 5000, 'свинья': 300, 'овца': 400 }
    const a = ANIMALS[item]
    if (!a || !prices[item]) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, нет такого животного.\n${LINE}` }, { quoted: msg })
        return
    }
    const f = getFarm(sender)
    if (f[a.key] <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, у тебя нет *${item}*.\n${LINE}` }, { quoted: msg })
        return
    }
    f[a.key]--
    balances[sender] = getBalance(sender) + prices[item]
    saveData()
    await sock.sendMessage(from, { text: `💰 *${name}*, продано: *${item}* за *+${prices[item]}*.\n🐾 Осталось: *${f[a.key]}*\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
    return
}// ===== КОСТИ =====
if (text && text.startsWith('.кости ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .кости 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const d1 = randomInt(1, 6), d2 = randomInt(1, 6), sum = d1 + d2
    const win = Math.random() < 0.5
    let newBalance = getBalance(sender)
    let result = `${LINE}\n🎲 *КОСТИ*\n${LINE}\n\n🎲 Кубик 1: *${d1}*\n🎲 Кубик 2: *${d2}*\n📊 Сумма: *${sum}*\n\n`
    if (win) {
        const w = taxWin(amount)
        newBalance += w
        result += `✅ *${name}*, выигрыш! *+${w}* (налог -${amount - w})\n`
        getStats(sender).wins++
        addXP(sender, 3)
    } else {
        newBalance -= amount
        result += `❌ *${name}*, проигрыш. *-${amount}*\n`
        getStats(sender).losses++
    }
    balances[sender] = newBalance
    saveData()
    result += `\n💰 Баланс: *${newBalance}*\n${LINE}`
    await sock.sendMessage(from, { text: result }, { quoted: msg })
    return
}

// ===== МОНЕТКА =====
if (text && text.startsWith('.монетка ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .монетка 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const win = Math.random() < 0.5
    const side = win ? 'орёл' : 'решка'
    let newBalance = getBalance(sender)
    let result = `${LINE}\n🪙 *МОНЕТКА*\n${LINE}\n\nВыпало: *${side}*\n\n`
    if (win) {
        const w = taxWin(amount)
        newBalance += w
        result += `✅ *${name}*, угадал! *+${w}* (налог -${amount - w})\n`
        getStats(sender).wins++
        addXP(sender, 2)
    } else {
        newBalance -= amount
        result += `❌ *${name}*, не угадал. *-${amount}*\n`
        getStats(sender).losses++
    }
    balances[sender] = newBalance
    saveData()
    result += `\n💰 Баланс: *${newBalance}*\n${LINE}`
    await sock.sendMessage(from, { text: result }, { quoted: msg })
    return
}

// ===== СЛОТЫ =====
if (text && text.startsWith('.слоты ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .слоты 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const sym = ['🍒', '🍋', '🍊', '💎', '7️⃣']
    const r1 = sym[randomInt(0, sym.length - 1)]
    const r2 = sym[randomInt(0, sym.length - 1)]
    const r3 = sym[randomInt(0, sym.length - 1)]
    let newBalance = getBalance(sender)
    let result = `${LINE}\n🎰 *СЛОТЫ*\n${LINE}\n\n| ${r1} | ${r2} | ${r3} |\n\n`
    const win = Math.random() < 0.5
    if (win) {
        const w = taxWin(amount * 2)
        newBalance += w
        result += `✅ *${name}*, выигрыш! *+${w}*\n`
        getStats(sender).wins++
        addXP(sender, 3)
    } else {
        newBalance -= amount
        result += `❌ *${name}*, проигрыш. *-${amount}*\n`
        getStats(sender).losses++
    }
    balances[sender] = newBalance
    saveData()
    result += `\n💰 Баланс: *${newBalance}*\n${LINE}`
    await sock.sendMessage(from, { text: result }, { quoted: msg })
    return
}

// ===== КОЛЕСО =====
if (text && text.startsWith('.колесо ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .колесо 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const win = Math.random() < 0.45
    const mult = win ? 2 : 0
    let newBalance = getBalance(sender)
    let result = `${LINE}\n🎡 *КОЛЕСО*\n${LINE}\n\n🎯 Сектор: *x${mult}*\n\n`
    if (win) {
        const w = taxWin(amount * mult)
        newBalance = newBalance - amount + w
        result += `✅ *${name}*, выигрыш! *+${w}*\n`
        getStats(sender).wins++
        addXP(sender, 3)
    } else {
        newBalance -= amount
        result += `❌ *${name}*, x0 — потеряно *${amount}*\n`
        getStats(sender).losses++
    }
    balances[sender] = newBalance
    saveData()
    result += `\n💰 Баланс: *${newBalance}*\n${LINE}`
    await sock.sendMessage(from, { text: result }, { quoted: msg })
    return
}

// ===== БЛЭКДЖЕК =====
if (text && text.startsWith('.блэкджек ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .блэкджек 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const cards = [2,3,4,5,6,7,8,9,10,10,10,10,11]
    const playerCards = [cards[randomInt(0, cards.length - 1)], cards[randomInt(0, cards.length - 1)]]
    const dealerCards = [cards[randomInt(0, cards.length - 1)], cards[randomInt(0, cards.length - 1)]]
    let playerSum = playerCards.reduce((a, b) => a + b, 0)
    let dealerSum = dealerCards.reduce((a, b) => a + b, 0)
    while (dealerSum < 17) {
        const c = cards[randomInt(0, cards.length - 1)]
        dealerCards.push(c)
        dealerSum += c
    }
    let result = ''
    let newBalance = getBalance(sender)
    if (playerSum > 21) {
        newBalance -= amount
        result = `❌ Перебор! *-${amount}*`
        getStats(sender).losses++
    } else if (dealerSum > 21 || playerSum > dealerSum) {
        const w = taxWin(amount * 2)
        newBalance = newBalance - amount + w
        result = `✅ Победа! *+${w}*`
        getStats(sender).wins++
    } else if (playerSum === dealerSum) {
        result = `🤝 Ничья. Ставка возвращена`
    } else {
        newBalance -= amount
        result = `❌ Проигрыш. *-${amount}*`
        getStats(sender).losses++
    }
    balances[sender] = newBalance
    saveData()
    await sock.sendMessage(from, { text: `╔══════════════════════╗\n║  🃏 *БЛЭКДЖЕК*  ║\n╚══════════════════════╝\n\n👤 *${name}*\n\n🎴 Твои: *${playerCards.join(', ')}* = *${playerSum}*\n🎴 Дилер: *${dealerCards.join(', ')}* = *${dealerSum}*\n\n${result}\n💰 Баланс: *${newBalance}*\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== УГАДАЙ =====
if (text && text.startsWith('.угадай ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .угадай 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const secret = randomInt(1, 10)
    pendingGuess[sender] = { amount, secret, tries: 0 }
    await sock.sendMessage(from, { text: `${LINE}\n🔢 *УГАДАЙ*\n${LINE}\n\nЯ загадал 1-10.\n💵 Ставка: *${amount}*\n\nНапиши число:\n${LINE}` }, { quoted: msg })
    return
}

// ===== БОМБА =====
if (text && text.startsWith('.бомба ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .бомба 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const bomb = randomInt(1, 5)
    pendingBomb[sender] = { amount, bomb, step: 1, used: [] }
    await sock.sendMessage(from, { text: `${LINE}\n💣 *БОМБА*\n${LINE}\n\n💵 Ставка: *${amount}*\n\n5 клеток. Число от 1 до 5:\n${LINE}` }, { quoted: msg })
    return
}

// ===== НАПЁРСТКИ =====
if (text && text.startsWith('.напёрстки ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .напёрстки 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const correct = randomInt(1, 3)
    pendingGuess[sender] = { amount, secret: correct, tries: 0, isCups: true }
    await sock.sendMessage(from, { text: `${LINE}\n🥤 *НАПЁРСТКИ*\n${LINE}\n\n💵 Ставка: *${amount}*\n\nШарик под 1 из 3.\nНапиши 1, 2 или 3:\n${LINE}` }, { quoted: msg })
    return
}

// ===== МИНЫ =====
if (text && text.startsWith('.мины ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .мины 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const totalCells = 25
    const mineCells = 19
    const opened = randomInt(1, totalCells)
    const isMine = opened <= mineCells
    let newBalance = getBalance(sender)
    if (isMine) {
        newBalance -= amount
        await sock.sendMessage(from, { text: `💥 *МИНЫ*\n\n❌ *${name}*, попал на мину!\n💸 Потеряно: *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        const w = taxWin(amount * 2)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `💣 *МИНЫ*\n\n✅ *${name}*, безопасная клетка!\n💸 Выигрыш: *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== КРАШ =====
if (text && text.startsWith('.краш ')) {
    const parts = text.split(' ')
    const amount = parseInt(parts[1])
    const multStr = (parts[2] || '').toLowerCase().replace('x', '').replace('х', '')
    const targetMult = parseFloat(multStr)

    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи: .краш 1000 x2\n${LINE}` }, { quoted: msg })
        return
    }
    if (isNaN(targetMult) || targetMult < 1.1 || targetMult > 1000) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, коэффициент от *1.1* до *1000*: .краш 1000 x25\n${LINE}` }, { quoted: msg })
        return
    }

    const win = Math.random() < 0.5
    let newBalance = getBalance(sender)

    if (win) {
        const w = Math.floor(amount * targetMult)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, {
            text: `📈 *КРАШ*\n\n🚀 Ракета долетела до *x${targetMult}*\n✅ *${name}*, ты успел забрать!\n💸 Выигрыш: *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}`
        }, { quoted: msg })
    } else {
        const crashAt = (Math.random() * (targetMult - 1) + 1).toFixed(2)
        newBalance -= amount
        await sock.sendMessage(from, {
            text: `💥 *КРАШ*\n\n📉 Ракета упала на *x${crashAt}*\n❌ *${name}*, не успел.\n💸 Потеряно: *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}`
        }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== МАТИС =====
if (isCmd(text, 'матис', 'math')) {
    pendingMath[sender] = { step: 'difficulty' }
    await sock.sendMessage(from, {
        text: `${LINE}\n🧮 *МАТЕМАТИКА*\n${LINE}\n\nВыбери сложность:\n\n1️⃣ Легкий — до *100 000*\n2️⃣ Средний — до *200 000*\n3️⃣ Сложный — до *300 000*\n\nНапиши *1*, *2* или *3*\n❌ *.отмена*\n${LINE}`
    }, { quoted: msg })
    return
}

// ===== ПЕНАЛЬТИ =====
if (text && text.startsWith('.пенальти ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .пенальти 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const win = Math.random() < 0.5
    let newBalance = getBalance(sender)
    if (win) {
        const w = taxWin(amount * 2)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `⚽ *ПЕНАЛЬТИ*\n\n✅ *${name}*, ГОЛ!\n💸 Выигрыш: *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `⚽ *ПЕНАЛЬТИ*\n\n❌ *${name}*, мимо.\n💸 Потеряно: *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== БАСКЕТБОЛ =====
if (text && text.startsWith('.баскетбол ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .баскетбол 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const points = randomInt(0, 3)
    let newBalance = getBalance(sender)
    if (points === 0) {
        newBalance -= amount
        await sock.sendMessage(from, { text: `🏀 *БАСКЕТБОЛ*\n\n❌ *${name}*, промах.\n💸 Потеряно: *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        const w = taxWin(amount * points)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🏀 *БАСКЕТБОЛ*\n\n✅ *${name}*, *${points}* очка!\n💸 Выигрыш: *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== СКАЧКИ =====
if (text && text.startsWith('.скачки ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .скачки 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const winner = randomInt(1, 5)
    let newBalance = getBalance(sender)
    if (winner === 1) {
        const w = taxWin(amount * 3)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🐎 *СКАЧКИ*\n\n🏆 Победила лошадь №1!\n✅ *${name}*, выигрыш *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `🐎 *СКАЧКИ*\n\n🏆 Победила лошадь №${winner}.\n❌ *${name}*, потеряно *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== РУЛЕТКА-ДУЭЛЬ =====
if (text && text.startsWith('.рулетка-дуэль ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .рулетка-дуэль 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const my = randomInt(1, 100)
    const bot = randomInt(1, 100)
    let newBalance = getBalance(sender)
    if (my > bot) {
        const w = taxWin(amount * 2)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🎰 *ДУЭЛЬ*\n\n👤 Ты: ${my}\n🤖 Бот: ${bot}\n\n✅ Победа! *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `🎰 *ДУЭЛЬ*\n\n👤 Ты: ${my}\n🤖 Бот: ${bot}\n\n❌ Проигрыш! *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== 21 =====
if (text && text.startsWith('.21 ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .21 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const cards = [2,3,4,5,6,7,8,9,10,10,10,10,11]
    const c1 = cards[randomInt(0, cards.length - 1)]
    const c2 = cards[randomInt(0, cards.length - 1)]
    const c3 = cards[randomInt(0, cards.length - 1)]
    const sum = c1 + c2 + c3
    let newBalance = getBalance(sender)
    if (sum === 21) {
        const w = taxWin(amount * 5)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🃏 *21*\n\n🎴 ${c1}, ${c2}, ${c3} = *${sum}*\n\n🎉 БЛЭКДЖЕК! *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else if (sum > 21) {
        newBalance -= amount
        await sock.sendMessage(from, { text: `🃏 *21*\n\n🎴 ${c1}, ${c2}, ${c3} = *${sum}*\n\n❌ Перебор! *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        const w = taxWin(Math.floor(amount * 1.5))
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🃏 *21*\n\n🎴 ${c1}, ${c2}, ${c3} = *${sum}*\n\n✅ *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== ПОКЕР =====
if (text && text.startsWith('.покер ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .покер 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const suits = ['♠️', '♥️', '♦️', '♣️']
    const values = ['2','3','4','5','6','7','8','9','10','J','Q','K','A']
    let hand = []
    for (let i = 0; i < 5; i++) {
        hand.push(suits[randomInt(0, 3)] + values[randomInt(0, 12)])
    }
    const isPair = Math.random() < 0.4
    const isStreet = Math.random() < 0.1
    const isFlush = Math.random() < 0.05
    let newBalance = getBalance(sender)
    let handText = hand.join(' ')
    if (isFlush) {
        const w = taxWin(amount * 10)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🃏 *ПОКЕР*\n\n🎴 ${handText}\n\n🔥 *ФЛЕШ!* +${w}\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else if (isStreet) {
        const w = taxWin(amount * 6)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🃏 *ПОКЕР*\n\n🎴 ${handText}\n\n✅ *СТРИТ!* +${w}\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else if (isPair) {
        const w = taxWin(amount * 2)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🃏 *ПОКЕР*\n\n🎴 ${handText}\n\n✅ *ПАРА!* +${w}\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `🃏 *ПОКЕР*\n\n🎴 ${handText}\n\n❌ Ничего! *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== РУЛЕТКА-ЦВЕТ =====
if (text && text.startsWith('.рулетка-цвет ')) {
    const parts = text.split(' ')
    const amount = parseInt(parts[1])
    const color = (parts[2] || '').toLowerCase()
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи: .рулетка-цвет 1000 красный\n${LINE}` }, { quoted: msg })
        return
    }
    if (color !== 'красный' && color !== 'черный' && color !== 'red' && color !== 'black') {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, цвет: красный или черный.\n${LINE}` }, { quoted: msg })
        return
    }
    const winColor = Math.random() < 0.5 ? 'красный' : 'черный'
    const win = winColor === color || (color === 'red' && winColor === 'красный') || (color === 'black' && winColor === 'черный')
    let newBalance = getBalance(sender)
    if (win) {
        const w = taxWin(amount * 2)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🎨 *РУЛЕТКА-ЦВЕТ*\n\n🎯 Выпало: *${winColor}*\n✅ *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `🎨 *РУЛЕТКА-ЦВЕТ*\n\n🎯 Выпало: *${winColor}*\n❌ *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== БОЛЬШЕ-МЕНЬШЕ =====
if (text && text.startsWith('.больше-меньше ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .больше-меньше 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const base = randomInt(1, 50)
    const next = randomInt(1, 100)
    const win = next > base
    let newBalance = getBalance(sender)
    if (win) {
        const w = taxWin(amount * 2)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `⬆️ *БОЛЬШЕ-МЕНЬШЕ*\n\n📊 Было: ${base}\n📊 Стало: ${next}\n\n✅ Больше! *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `⬇️ *БОЛЬШЕ-МЕНЬШЕ*\n\n📊 Было: ${base}\n📊 Стало: ${next}\n\n❌ Меньше! *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== МИНЫ-КОМБО =====
if (text && text.startsWith('.мины-комбо ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .мины-комбо 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const mine = randomInt(1, 25)
    let safe = true
    for (let i = 0; i < 3; i++) {
        if (randomInt(1, 25) === mine) { safe = false; break }
    }
    let newBalance = getBalance(sender)
    if (safe) {
        const w = taxWin(amount * 5)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `💣 *МИНЫ-КОМБО*\n\n✅ *${name}*, 3 безопасных клетки!\n💸 Выигрыш: *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `💥 *МИНЫ-КОМБО*\n\n❌ *${name}*, попал на мину!\n💸 Потеряно: *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== ДУЭЛЬ-КУБИКИ =====
if (text && text.startsWith('.дуэль-кубики ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .дуэль-кубики 1000 (ответом)\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение противника.\n${LINE}` }, { quoted: msg })
        return
    }
    if (amount > getBalance(quoted)) {
        await sock.sendMessage(from, { text: `⚠️ У противника мало монет.\n${LINE}` }, { quoted: msg })
        return
    }
    const my = randomInt(1, 6)
    const his = randomInt(1, 6)
    const win = my > his
    const winner = win ? sender : quoted
    const loser = win ? quoted : sender
    balances[winner] = getBalance(winner) + amount
    balances[loser] = getBalance(loser) - amount
    saveData()
    await sock.sendMessage(from, { text: `🎲 *ДУЭЛЬ-КУБИКИ*\n\n👤 Ты: ${my}\n👤 ${quotedName}: ${his}\n\n🏆 Победитель: *${win ? name : quotedName}*\n💰 Выигрыш: *${amount}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== РУЛЕТКА-РУЛЕТКА =====
if (text && text.startsWith('.рулетка-рулетка ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .рулетка-рулетка 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const r1 = randomInt(0, 36)
    const r2 = randomInt(0, 36)
    const win = r1 === r2
    let newBalance = getBalance(sender)
    if (win) {
        const w = taxWin(amount * 10)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🎰 *ДВОЙНАЯ РУЛЕТКА*\n\n🎯 Спин 1: *${r1}*\n🎯 Спин 2: *${r2}*\n\n🎉 Совпадение! *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `🎰 *ДВОЙНАЯ РУЛЕТКА*\n\n🎯 Спин 1: *${r1}*\n🎯 Спин 2: *${r2}*\n\n❌ Не совпало! *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== КОЛЕСО СМЕРТИ =====
if (text && text.startsWith('.колесо-смерти ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .колесо-смерти 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const win = Math.random() < 0.3
    let newBalance = getBalance(sender)
    if (win) {
        const w = taxWin(amount * 2)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🎡 *КОЛЕСО СМЕРТИ*\n\n🎯 Сектор: *x2*\n✅ *${name}*, выигрыш! *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `💀 *КОЛЕСО СМЕРТИ*\n\n🎯 Сектор: *x0*\n❌ *${name}*, потеряно *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== ГОНКА ЛОШАДЕЙ =====
if (text && text.startsWith('.гонка-лошадей ')) {
    const parts = text.split(' ')
    const amount = parseInt(parts[1])
    const horse = parseInt(parts[2])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи: .гонка-лошадей 1000 3\n${LINE}` }, { quoted: msg })
        return
    }
    if (isNaN(horse) || horse < 1 || horse > 5) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, номер лошади 1-5.\n${LINE}` }, { quoted: msg })
        return
    }
    const winner = randomInt(1, 5)
    let newBalance = getBalance(sender)
    if (winner === horse) {
        const w = taxWin(amount * 3)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🐎 *ГОНКА*\n\n🏆 Победила №${winner}\n✅ Ты выбрал №${horse} — *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `🐎 *ГОНКА*\n\n🏆 Победила №${winner}\n❌ Ты выбрал №${horse} — *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== ХОККЕЙ =====
if (text && text.startsWith('.хоккей ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .хоккей 1000\n${LINE}` }, { quoted: msg })
        return
    }
    const win = Math.random() < 0.5
    let newBalance = getBalance(sender)
    if (win) {
        const w = taxWin(amount * 2)
        newBalance = newBalance - amount + w
        await sock.sendMessage(from, { text: `🏒 *ХОККЕЙ*\n\n✅ *${name}*, ГОЛ! *+${w}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    } else {
        newBalance -= amount
        await sock.sendMessage(from, { text: `🏒 *ХОККЕЙ*\n\n❌ *${name}*, отбита. *-${amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
    }
    balances[sender] = newBalance
    saveData()
    return
}

// ===== ПЕРЕТЯГИВАНИЕ =====
if (text && text.startsWith('.перетягивание ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .перетягивание 1000 (ответом)\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение противника.\n${LINE}` }, { quoted: msg })
        return
    }
    if (amount > getBalance(quoted)) {
        await sock.sendMessage(from, { text: `⚠️ У противника мало монет.\n${LINE}` }, { quoted: msg })
        return
    }
    const my = randomInt(1, 100)
    const his = randomInt(1, 100)
    const win = my > his
    const winner = win ? sender : quoted
    const loser = win ? quoted : sender
    balances[winner] = getBalance(winner) + amount
    balances[loser] = getBalance(loser) - amount
    saveData()
    await sock.sendMessage(from, { text: `🪢 *ПЕРЕТЯГИВАНИЕ*\n\n👤 Ты: ${my}\n👤 ${quotedName}: ${his}\n\n🏆 Победитель: *${win ? name : quotedName}*\n💰 Выигрыш: *${amount}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== СОБЫТИЕ =====
if (isCmd(text, 'событие', 'event')) {
    const events = [
        { name: '🎃 Хэллоуин', bonus: 'x2 к выигрышам' },
        { name: '🎄 Новый год', bonus: 'Бонус +100 000' },
        { name: '🐰 Пасха', bonus: '+50% к ферме' },
        { name: '🖤 Чёрная пятница', bonus: '-50% на бизнесы' },
        { name: '🌞 Летний фестиваль', bonus: '+25% к работам' }
    ]
    const ev = events[randomInt(0, events.length - 1)]
    await sock.sendMessage(from, { text: `╔══════════════════════╗\n║  🎉 *СОБЫТИЕ*  ║\n╚══════════════════════╝\n\n${ev.name}\n\n💰 Бонус: *${ev.bonus}*\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== ДУЭЛЬ-ТУРНИР =====
if (text && text.startsWith('.дуэль-турнир ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи: .дуэль-турнир 1000 (ответом)\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение противника.\n${LINE}` }, { quoted: msg })
        return
    }
    if (amount > getBalance(quoted)) {
        await sock.sendMessage(from, { text: `⚠️ У противника мало монет.\n${LINE}` }, { quoted: msg })
        return
    }
    const myWins = [Math.random() < 0.5, Math.random() < 0.5, Math.random() < 0.5].filter(Boolean).length
    const hisWins = 3 - myWins
    const win = myWins > hisWins
    const winner = win ? sender : quoted
    const loser = win ? quoted : sender
    balances[winner] = getBalance(winner) + amount
    balances[loser] = getBalance(loser) - amount
    saveData()
    await sock.sendMessage(from, { text: `⚔️ *ТУРНИР*\n\n👤 Ты: *${myWins}/3*\n👤 ${quotedName}: *${hisWins}/3*\n\n🏆 Победитель: *${win ? name : quotedName}*\n💰 Выигрыш: *${amount}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== РОЗЫГРЫШ =====
if (isCmd(text, 'розыгрыш', 'giveaway')) {
    const now = Date.now()
    const last = lastDaily['giveaway_' + sender] || 0
    const day = 24 * 60 * 60 * 1000
    if (now - last < day) {
        const left = Math.ceil((day - (now - last)) / (60 * 60 * 1000))
        await sock.sendMessage(from, { text: `⏳ *${name}*, уже сыграно. Через *${left} ч.*\n${LINE}` }, { quoted: msg })
        return
    }
    lastDaily['giveaway_' + sender] = now
    const chance = Math.random()
    let prize = 0
    if (chance < 0.01) prize = 1000000
    else if (chance < 0.1) prize = 100000
    else if (chance < 0.4) prize = 10000
    if (prize > 0) {
        balances[sender] = getBalance(sender) + prize
        saveData()
        await sock.sendMessage(from, { text: `🎉 *РОЗЫГРЫШ*\n\n🎁 *${name}*, выигрыш *${prize}*!\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
    } else {
        saveData()
        await sock.sendMessage(from, { text: `🎁 *РОЗЫГРЫШ*\n\n😔 *${name}*, ничего.\n${LINE}` }, { quoted: msg })
    }
    return
}

// ===== НОВОГОДНИЙ =====
if (isCmd(text, 'новогодний', 'newyear')) {
    const now = Date.now()
    const last = lastDaily['ny_' + sender] || 0
    const day = 24 * 60 * 60 * 1000
    if (now - last < day) {
        const left = Math.ceil((day - (now - last)) / (60 * 60 * 1000))
        await sock.sendMessage(from, { text: `⏳ *${name}*, уже получен. Через *${left} ч.*\n${LINE}` }, { quoted: msg })
        return
    }
    lastDaily['ny_' + sender] = now
    const bonus = 500000
    balances[sender] = getBalance(sender) + bonus
    saveData()
    await sock.sendMessage(from, { text: `🎄 *НОВЫЙ ГОД*\n\n🎁 *${name}*, +${bonus}!\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== БОСС =====
if (text && text.startsWith('.босс') && !text.startsWith('.босс-')) {
    const now = Date.now()
    const lastSpawn = bossLastSpawn[from] || 0
    const cooldown = 15 * 60 * 1000
    if (bosses[from] && bosses[from].hp > 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, босс активен! HP: *${bosses[from].hp}/${bosses[from].maxHp}*\n${LINE}` }, { quoted: msg })
        return
    }
    if (now - lastSpawn < cooldown) {
        const left = Math.ceil((cooldown - (now - lastSpawn)) / 60000)
        await sock.sendMessage(from, { text: `⏳ *${name}*, через *${left} мин.*\n${LINE}` }, { quoted: msg })
        return
    }
    const bossNames = ['Древний Дракон', 'Тёмный Лорд', 'Король Гоблинов', 'Повелитель Зомби', 'Мега-Робот', 'Кракен', 'Демон Огня']
    const bossName = bossNames[randomInt(0, bossNames.length - 1)]
    const hp = 5000 + randomInt(0, 5000)
    bosses[from] = { name: bossName, hp: hp, maxHp: hp, owner: sender }
    bossLastSpawn[from] = now
    bossDamage[from] = {}
    saveData()
    await sock.sendMessage(from, {
        text: `╔══════════════════════╗\n║  👹 *БОСС*  ║\n╚══════════════════════╝\n\n👹 *${bossName}*\n❤️ HP: *${hp}*\n💰 Награда: *${hp * 100}*\n\n⚔️ *.бить*\n${LINE}`
    }, { quoted: msg })
    return
}

// ===== БИТЬ =====
if (text && text.startsWith('.бить')) {
    const boss = bosses[from]
    if (!boss || boss.hp <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, нет босса. *.босс*\n${LINE}` }, { quoted: msg })
        return
    }
    const damage = randomInt(50, 300)
    boss.hp -= damage
    if (!bossDamage[from]) bossDamage[from] = {}
    bossDamage[from][sender] = (bossDamage[from][sender] || 0) + damage
    if (boss.hp <= 0) {
        boss.hp = 0
        const reward = Math.floor(boss.maxHp * 100)
        const dmg = bossDamage[from]
        const sorted = Object.entries(dmg).sort((a, b) => b[1] - a[1])
        const totalDamage = sorted.reduce((sum, [, v]) => sum + v, 0)
        let rewardText = `╔══════════════════════╗\n║  🏆 *БОСС УБИТ!*  ║\n╚══════════════════════╝\n\n👹 *${boss.name}*\n💰 Награда: *${reward}*\n\n📊 *Топ:*\n`
        sorted.slice(0, 5).forEach(([id, d], i) => {
            const share = Math.floor(reward * (d / totalDamage))
            balances[id] = getBalance(id) + share
            rewardText += `${i + 1}. ${getDisplayName(id)} — ${d} (+${share})\n`
        })
        rewardText += `\n${LINE}`
        delete bosses[from]
        delete bossDamage[from]
        saveData()
        await sock.sendMessage(from, { text: rewardText, mentions: sorted.map(([id]) => id) })
    } else {
        await sock.sendMessage(from, { text: `⚔️ *${name}* нанёс *${damage}*\n❤️ HP: *${boss.hp}/${boss.maxHp}*\n${LINE}` }, { quoted: msg })
    }
    return
}

// ===== БОСС-ИНФО =====
if (text && text.startsWith('.босс-инфо')) {
    const boss = bosses[from]
    if (!boss || boss.hp <= 0) {
        await sock.sendMessage(from, { text: `⚠️ Нет босса.\n${LINE}` }, { quoted: msg })
        return
    }
    const dmg = bossDamage[from] || {}
    const sorted = Object.entries(dmg).sort((a, b) => b[1] - a[1]).slice(0, 5)
    let infoText = `👹 *${boss.name}*\n❤️ HP: *${boss.hp}/${boss.maxHp}*\n\n📊 *Топ:*\n`
    if (sorted.length === 0) infoText += 'Пока никто не бил.\n'
    else sorted.forEach(([id, d], i) => { infoText += `${i + 1}. ${getDisplayName(id)} — ${d}\n` })
    infoText += `\n${LINE}`
    await sock.sendMessage(from, { text: infoText }, { quoted: msg })
    return
}// ===== БОНУС =====
if (isCmd(text, 'бонус', 'daily')) {
    const now = Date.now()
    const last = lastBonus[sender] || 0
    const day = 24 * 60 * 60 * 1000
    if (now - last < day) {
        const left = Math.ceil((day - (now - last)) / (60 * 60 * 1000))
        await sock.sendMessage(from, { text: `⏳ *${name}*, бонус уже получен. Через *${left} ч.*\n${LINE}` }, { quoted: msg })
        return
    }
    lastBonus[sender] = now
    const newBal = getBalance(sender) + 10000
    setBalance(sender, newBal)
    addXP(sender, 10)
    saveData()
    await sock.sendMessage(from, { text: `🎁 *${name}*, +10 000 монет!\n💰 Баланс: *${newBal}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ЕЖЕДНЕВКА =====
if (isCmd(text, 'ежедневка', 'dailydraw')) {
    const now = Date.now()
    const last = lastDaily[sender] || 0
    const day = 24 * 60 * 60 * 1000
    if (now - last < day) {
        const left = Math.ceil((day - (now - last)) / (60 * 60 * 1000))
        await sock.sendMessage(from, { text: `⏳ *${name}*, уже получена. Через *${left} ч.*\n${LINE}` }, { quoted: msg })
        return
    }
    const streak = lastDaily[sender + '_streak'] || 0
    const bonus = 50000 + streak * 10000
    balances[sender] = getBalance(sender) + bonus
    lastDaily[sender] = now
    lastDaily[sender + '_streak'] = streak + 1
    saveData()
    await sock.sendMessage(from, { text: `╔══════════════════════╗\n║  🎁 *ЕЖЕДНЕВКА*  ║\n╚══════════════════════╝\n\n👤 *${name}*\n\n💰 *+${bonus}*\n🔥 Серия: *${streak + 1}*\n💵 Баланс: *${getBalance(sender)}*\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== РАБОТА =====
if (isCmd(text, 'работа', 'work')) {
    const now = Date.now()
    const last = lastWork[sender] || 0
    const hour = 60 * 60 * 1000
    if (now - last < hour) {
        const left = Math.ceil((hour - (now - last)) / (60 * 1000))
        await sock.sendMessage(from, { text: `⏳ *${name}*, отдохни *${left} мин.*\n${LINE}` }, { quoted: msg })
        return
    }
    lastWork[sender] = now
    const earned = randomInt(5000, 20000)
    const newBal = getBalance(sender) + earned
    setBalance(sender, newBal)
    addXP(sender, 5)
    saveData()
    await sock.sendMessage(from, { text: `💼 *${name}*, заработал *${earned}*!\n💰 Баланс: *${newBal}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ОГРАБИТЬ =====
if (text && text.startsWith('.ограбить')) {
    const now = Date.now()
    const last = lastRob[sender] || 0
    const hour = 60 * 60 * 1000
    if (now - last < hour) {
        const left = Math.ceil((hour - (now - last)) / (60 * 1000))
        await sock.sendMessage(from, { text: `⏳ *${name}*, грабить раз в час. *${left} мин.*\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение жертвы.\n${LINE}` }, { quoted: msg })
        return
    }
    if (quoted === sender) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, себя нельзя.\n${LINE}` }, { quoted: msg })
        return
    }
    if (getInventory(quoted).includes('щит')) {
        await sock.sendMessage(from, { text: `🛡️ *${name}*, у жертвы щит.\n${LINE}` }, { quoted: msg })
        return
    }
    const targetBal = getBalance(quoted)
    if (targetBal < 100) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, у жертвы мало монет.\n${LINE}` }, { quoted: msg })
        return
    }
    lastRob[sender] = now
    if (Math.random() < 0.5) {
        const stolen = Math.min(100000, Math.floor(targetBal * 0.2))
        balances[quoted] = targetBal - stolen
        balances[sender] = getBalance(sender) + stolen
        saveData()
        await sock.sendMessage(from, { text: `🦹 *${name}*, украдено *${stolen}* у *${quotedName}*!\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    } else {
        balances[sender] = getBalance(sender) - 2000
        saveData()
        await sock.sendMessage(from, { text: `🚨 *${name}*, провал! Штраф *2000*\n${LINE}` }, { quoted: msg })
    }
    return
}

// ===== ДУЭЛЬ =====
if (text && text.startsWith('.дуэль ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .дуэль 5000 (ответом)\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение противника.\n${LINE}` }, { quoted: msg })
        return
    }
    if (amount > getBalance(quoted)) {
        await sock.sendMessage(from, { text: `⚠️ У противника мало монет.\n${LINE}` }, { quoted: msg })
        return
    }
    const winner = Math.random() < 0.5
    const loser = winner ? quoted : sender
    const winnerId = winner ? sender : quoted
    balances[winnerId] = getBalance(winnerId) + amount
    balances[loser] = getBalance(loser) - amount
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n⚔️ *ДУЭЛЬ*\n${LINE}\n\n🏆 Победитель: *${winner ? name : quotedName}*\n💰 Выигрыш: *${amount}*\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== ГОНКА =====
if (text && text.startsWith('.гонка ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .гонка 5000 (ответом)\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение противника.\n${LINE}` }, { quoted: msg })
        return
    }
    if (amount > getBalance(quoted)) {
        await sock.sendMessage(from, { text: `⚠️ У противника мало монет.\n${LINE}` }, { quoted: msg })
        return
    }
    const mySpeed = randomInt(1, 100)
    const hisSpeed = randomInt(1, 100)
    const win = mySpeed > hisSpeed
    const winner = win ? sender : quoted
    const loser = win ? quoted : sender
    balances[winner] = getBalance(winner) + amount
    balances[loser] = getBalance(loser) - amount
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n🏁 *ГОНКА*\n${LINE}\n\n👤 *${name}*: ${mySpeed} км/ч\n👤 *${quotedName}*: ${hisSpeed} км/ч\n\n🏆 Победитель: *${win ? name : quotedName}*\n💰 Выигрыш: *${amount}*\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== ТУРНИР =====
if (isCmd(text, 'турнир', 'tournament')) {
    const prize = 500000
    if (getBalance(sender) < 50000) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, нужно *50000*.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) - 50000
    const win = Math.random() < 0.3
    if (win) {
        balances[sender] = getBalance(sender) + prize
        saveData()
        await sock.sendMessage(from, { text: `🏆 *${name}*, ПОБЕДА! *+${prize}*\n💰 Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
    } else {
        saveData()
        await sock.sendMessage(from, { text: `⚔️ *${name}*, вылетел. *-50000*\n${LINE}` }, { quoted: msg })
    }
    return
}

// ===== ВАРН =====
if (text && text.startsWith('.варн')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение игрока.\n${LINE}` }, { quoted: msg })
        return
    }
    if (!warnings[quoted]) warnings[quoted] = 0
    warnings[quoted]++
    saveData()
    await sock.sendMessage(from, { text: `⚠️ *ПРЕДУПРЕЖДЕНИЕ*\n📊 *${warnings[quoted]}/3*\n${LINE}` }, { quoted: msg })
    if (warnings[quoted] >= 3) {
        warnings[quoted] = 0
        saveData()
        await sock.sendMessage(from, { text: `🚨 *3 варна!*\n${LINE}` }, { quoted: msg })
    }
    return
}

// ===== КЛАН =====
if (text && text.startsWith('.клан')) {
    const parts = text.split(' ')
    const sub = parts[1]

    if (sub === 'создать') {
        const clanName = parts.slice(2).join(' ')
        if (!clanName) {
            await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи название.\n${LINE}` }, { quoted: msg })
            return
        }
        if (clanMembers[sender]) {
            await sock.sendMessage(from, { text: `⚠️ *${name}*, ты уже в клане.\n${LINE}` }, { quoted: msg })
            return
        }
        if (clans[clanName]) {
            await sock.sendMessage(from, { text: `⚠️ Клан *${clanName}* уже есть.\n${LINE}` }, { quoted: msg })
            return
        }
        clans[clanName] = { owner: sender, members: [sender] }
        clanMembers[sender] = clanName
        saveData()
        await sock.sendMessage(from, { text: `✅ *${name}*, клан *${clanName}* создан!\n${LINE}` }, { quoted: msg })
        return
    }
    if (sub === 'вступить') {
        const clanName = parts.slice(2).join(' ')
        if (!clans[clanName]) {
            await sock.sendMessage(from, { text: `⚠️ Клана *${clanName}* нет.\n${LINE}` }, { quoted: msg })
            return
        }
        if (clanMembers[sender]) {
            await sock.sendMessage(from, { text: `⚠️ *${name}*, ты уже в клане.\n${LINE}` }, { quoted: msg })
            return
        }
        clans[clanName].members.push(sender)
        clanMembers[sender] = clanName
        saveData()
        await sock.sendMessage(from, { text: `✅ *${name}*, ты в *${clanName}*\n${LINE}` }, { quoted: msg })
        return
    }
    if (sub === 'выйти') {
        const clanName = clanMembers[sender]
        if (!clanName) {
            await sock.sendMessage(from, { text: `⚠️ *${name}*, ты не в клане.\n${LINE}` }, { quoted: msg })
            return
        }
        clans[clanName].members = clans[clanName].members.filter(x => x !== sender)
        delete clanMembers[sender]
        if (clans[clanName].members.length === 0) delete clans[clanName]
        saveData()
        await sock.sendMessage(from, { text: `✅ *${name}*, вышел.\n${LINE}` }, { quoted: msg })
        return
    }
    if (sub === 'топ') {
        const sorted = Object.entries(clans).sort((a, b) => b[1].members.length - a[1].members.length).slice(0, 5)
        if (sorted.length === 0) {
            await sock.sendMessage(from, { text: `🏆 Кланов нет.\n${LINE}` }, { quoted: msg })
            return
        }
        let t = `${LINE}\n🏆 *ТОП КЛАНОВ*\n${LINE}\n\n`
        sorted.forEach(([n, c], i) => { t += `${i + 1}. *${n}* — ${c.members.length}\n` })
        t += `\n${LINE}`
        await sock.sendMessage(from, { text: t }, { quoted: msg })
        return
    }
    await sock.sendMessage(from, { text: `⚠️ .клан создать/вступить/выйти/топ\n${LINE}` }, { quoted: msg })
    return
}

// ===== КЛАН-ИНФО =====
if (text && text.startsWith('.клан-инфо ')) {
    const clanName = text.replace('.клан-инфо', '').trim()
    if (!clans[clanName]) {
        await sock.sendMessage(from, { text: `⚠️ Клана *${clanName}* нет.\n${LINE}` }, { quoted: msg })
        return
    }
    const c = clans[clanName]
    let clanText = `${LINE}\n🏰 *КЛАН: ${clanName}*\n${LINE}\n\n👑 *${getDisplayName(c.owner)}*\n👥 ${c.members.length}\n💰 *${getClanTreasury(clanName)}*\n\n📋 *Состав:*\n`
    c.members.forEach((m, i) => { clanText += `${i + 1}. ${getDisplayName(m)}\n` })
    clanText += `\n${LINE}`
    await sock.sendMessage(from, { text: clanText }, { quoted: msg })
    return
}

// ===== КЛАН-КАЗНА =====
if (isCmd(text, 'клан-казна', 'clantreasury')) {
    const clanName = clanMembers[sender]
    if (!clanName) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ты не в клане.\n${LINE}` }, { quoted: msg })
        return
    }
    await sock.sendMessage(from, { text: `╔══════════════════════╗\n║  🏦 *КАЗНА*  ║\n╚══════════════════════╝\n\n🏰 *${clanName}*\n👥 ${clans[clanName].members.length}\n💰 *${getClanTreasury(clanName)}*\n\n├ .клан вклад <сумма>\n└ .клан вывод <сумма>\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== КЛАН ВКЛАД =====
if (text && text.startsWith('.клан вклад ')) {
    const clanName = clanMembers[sender]
    if (!clanName) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ты не в клане.\n${LINE}` }, { quoted: msg })
        return
    }
    const amount = parseInt(text.split(' ')[2])
    if (isNaN(amount) || amount <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму.\n${LINE}` }, { quoted: msg })
        return
    }
    if (getBalance(sender) < amount) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, недостаточно монет.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) - amount
    clanTreasury[clanName] = getClanTreasury(clanName) + amount
    saveData()
    await sock.sendMessage(from, { text: `💰 *${name}*, вложено *${amount}*.\n🏦 *${clanTreasury[clanName]}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== КЛАН ВЫВОД =====
if (text && text.startsWith('.клан вывод ')) {
    const clanName = clanMembers[sender]
    if (!clanName) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ты не в клане.\n${LINE}` }, { quoted: msg })
        return
    }
    if (clans[clanName].owner !== sender) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, только владелец.\n${LINE}` }, { quoted: msg })
        return
    }
    const amount = parseInt(text.split(' ')[2])
    const treasury = getClanTreasury(clanName)
    if (isNaN(amount) || amount <= 0 || amount > treasury) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, в казне только *${treasury}*.\n${LINE}` }, { quoted: msg })
        return
    }
    clanTreasury[clanName] = treasury - amount
    balances[sender] = getBalance(sender) + amount
    saveData()
    await sock.sendMessage(from, { text: `💰 *${name}*, снято *${amount}*.\n🏦 *${clanTreasury[clanName]}*\n${LINE}` }, { quoted: msg })
    return
}

// ===== ЖЕНИТЬСЯ =====
if (text && text.startsWith('.жениться')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение второй половинки.\n${LINE}` }, { quoted: msg })
        return
    }
    if (quoted === sender) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, на себе нельзя.\n${LINE}` }, { quoted: msg })
        return
    }
    if (getMarriage(sender) && getMarriage(sender) !== quoted) {
        const oldPartner = getMarriage(sender)
        delete marriages[oldPartner]
        delete marriages[sender]
        await sock.sendMessage(from, { text: `${LINE}\n💔 *СТАРЫЙ БРАК РАСТОРГНУТ*\n${LINE}\n\n*${name}* развёлся с прошлым партнёром.\n\n${LINE}` }, { quoted: msg })
    }
    pendingMarriage[sender] = { target: quoted, name: name, time: Date.now() }
    await sock.sendMessage(from, { text: `${LINE}\n💍 *ПРЕДЛОЖЕНИЕ*\n${LINE}\n\n👤 *${name}* предлагает брак *${quotedName}*!\n\n👉 Напиши *.да* чтобы согласиться\n⏳ Действует 5 минут\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== ДА (свадьба) =====
if (text && text.trim().toLowerCase() === '.да') {
    let found = null
    for (const id in pendingMarriage) {
        if (pendingMarriage[id].target === sender) {
            found = id
            break
        }
    }
    if (!found) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, тебе никто не делал предложение.\n${LINE}` }, { quoted: msg })
        return
    }
    const p = pendingMarriage[found]
    if (Date.now() - p.time > 300000) {
        delete pendingMarriage[found]
        await sock.sendMessage(from, { text: `⏳ *${name}*, предложение истекло.\n${LINE}` }, { quoted: msg })
        return
    }
    if (getMarriage(sender) && getMarriage(sender) !== found) {
        const oldPartner = getMarriage(sender)
        delete marriages[oldPartner]
        delete marriages[sender]
    }
    if (getMarriage(found) && getMarriage(found) !== sender) {
        const oldPartner = getMarriage(found)
        delete marriages[oldPartner]
        delete marriages[found]
    }
    marriages[found] = sender
    marriages[sender] = found
    delete pendingMarriage[found]
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n💍 *СВАДЬБА!*\n${LINE}\n\n🎉 *${p.name}* и *${name}* теперь женаты!\n\n${LINE}` }, { quoted: msg, mentions: [found] })
    return
}

// ===== РАЗВОД =====
if (isCmd(text, 'развод', 'divorce')) {
    const partner = getMarriage(sender)
    if (!partner) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ты не в браке.\n${LINE}` }, { quoted: msg })
        return
    }
    delete marriages[sender]
    delete marriages[partner]
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n💔 *РАЗВОД*\n${LINE}\n\n*${name}* и партнёр больше не вместе.\n\n${LINE}` }, { quoted: msg })
    return
}

// ===== СУПРУГ =====
if (isCmd(text, 'супруг', 'spouse')) {
    const partner = getMarriage(sender)
    if (!partner) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ты не в браке.\n${LINE}` }, { quoted: msg })
        return
    }
    await sock.sendMessage(from, { text: `${LINE}\n💍 *ТВОЙ СУПРУГ*\n${LINE}\n\n👤 *${getDisplayName(partner)}*\n\n${LINE}` }, { quoted: msg, mentions: [partner] })
    return
}

// ===== ЛЮБОВЬ =====
if (isCmd(text, 'любовь', 'love')) {
    const target = quoted || sender
    const partner = getMarriage(target)
    const love = getLove(target)
    let textLove = `${LINE}\n❤️ *ЛЮБОВЬ*\n${LINE}\n\n👤 *${quoted ? quotedName : name}*\n`
    textLove += `💍 Брак: *${partner ? 'да' : 'нет'}*\n`
    textLove += `🤗 Обнимашки: *${love.hugs}*\n`
    textLove += `💋 Поцелуи: *${love.kisses}*\n`
    textLove += `🌹 Свидания: *${love.dates}*\n`
    textLove += `🎁 Подарки: *${love.gifts}*\n`
    textLove += `👊 Драки: *${love.fights}*\n`
    textLove += `🤝 Дружба: *${love.friends}*\n\n${LINE}`
    await sock.sendMessage(from, { text: textLove }, { quoted: msg })
    return
}

// ===== СЫН =====
if (text && text.startsWith('.сын')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
        return
    }
    if (!getMarriage(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, сначала женись.\n${LINE}` }, { quoted: msg })
        return
    }
    getChildren(sender).push(quoted)
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n👨‍👦 *СЕМЬЯ*\n${LINE}\n\n✅ *${name}* усыновил *${quotedName}*\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== ДОЧЬ =====
if (text && text.startsWith('.дочь')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
        return
    }
    if (!getMarriage(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, сначала женись.\n${LINE}` }, { quoted: msg })
        return
    }
    getChildren(sender).push(quoted)
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n👨‍👧 *СЕМЬЯ*\n${LINE}\n\n✅ *${name}* удочерил *${quotedName}*\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== СЕМЬЯ =====
if (isCmd(text, 'семья', 'family')) {
    const target = quoted || sender
    const partner = getMarriage(target)
    const kids = getChildren(target)
    const familySize = (partner ? 1 : 0) + kids.length + 1
    let famText = `${LINE}\n👨‍👩‍👧‍👦 *СЕМЬЯ*\n${LINE}\n\n`
    famText += `👤 Глава: *${quoted ? quotedName : name}*\n`
    famText += `💍 Партнёр: *${partner ? 'да' : 'нет'}*\n`
    famText += `👶 Детей: *${kids.length}*\n`
    famText += `👥 Всего: *${familySize}*\n\n${LINE}`
    await sock.sendMessage(from, { text: famText }, { quoted: msg })
    return
}

// ===== ТОП СЕМЕЙ =====
if (text && (text.startsWith('.топ-семьи') || text.startsWith('.топ-семья'))) {
    const families = {}
    for (const id in marriages) {
        const partner = marriages[id]
        const kids = getChildren(id).length
        const size = kids + 2
        if (!families[id]) families[id] = size
        if (partner && !families[partner]) families[partner] = size
    }
    const sorted = Object.entries(families).sort((a, b) => b[1] - a[1]).slice(0, 10)
    if (sorted.length === 0) {
        await sock.sendMessage(from, { text: `🏆 Семей пока нет.\n${LINE}` }, { quoted: msg })
        return
    }
    let topText = `${LINE}\n🏆 *ТОП-10 СЕМЕЙ*\n${LINE}\n\n`
    sorted.forEach(([id, size], i) => {
        topText += `${i + 1}. ${getDisplayName(id)} — *${size}* чел.\n`
    })
    topText += `\n${LINE}`
    await sock.sendMessage(from, { text: topText }, { quoted: msg })
    return
}

// ===== ОБНЯТЬ =====
if (text && text.startsWith('.обнять')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
        return
    }
    getLove(sender).hugs++
    getLove(quoted).hugs++
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n🤗 *ОБЪЯТИЯ*\n${LINE}\n\n👤 *${name}* обнял(а) *${quotedName}*\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== ПОЦЕЛОВАТЬ =====
if (text && text.startsWith('.поцеловать')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
        return
    }
    getLove(sender).kisses++
    getLove(quoted).kisses++
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n💋 *ПОЦЕЛУЙ*\n${LINE}\n\n👤 *${name}* поцеловал(а) *${quotedName}*\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== УДАРИТЬ =====
if (text && text.startsWith('.ударить')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
        return
    }
    getLove(sender).fights++
    getLove(quoted).fights++
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n👊 *УДАР*\n${LINE}\n\n👤 *${name}* ударил(а) *${quotedName}*\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== УБИТЬ =====
if (text && text.startsWith('.убить')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение жертвы.\n${LINE}` }, { quoted: msg })
        return
    }
    if (quoted === sender) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, себя нельзя.\n${LINE}` }, { quoted: msg })
        return
    }
    const win = Math.random() < 0.5
    if (win) {
        getKill(sender).kills++
        getKill(quoted).deaths++
        const loot = Math.min(50000, Math.floor(getBalance(quoted) * 0.1))
        balances[quoted] = getBalance(quoted) - loot
        balances[sender] = getBalance(sender) + loot
        saveData()
        await sock.sendMessage(from, { text: `${LINE}\n💀 *УБИЙСТВО*\n${LINE}\n\n🔪 *${name}* убил(а) *${quotedName}*\n💰 Добыча: *+${loot}*\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    } else {
        const fine = 10000
        balances[sender] = getBalance(sender) - fine
        saveData()
        await sock.sendMessage(from, { text: `${LINE}\n🚨 *ПРОВАЛ*\n${LINE}\n\n❌ *${name}* не смог убить *${quotedName}*\n💸 Штраф: *-${fine}*\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    }
    return
}

// ===== ПОДАРИТЬ =====
if (text && text.startsWith('.подарить ')) {
    const amount = parseInt(text.split(' ')[1])
    if (isNaN(amount) || amount <= 0) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи сумму: .подарить 1000 (ответом)\n${LINE}` }, { quoted: msg })
        return
    }
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение получателя.\n${LINE}` }, { quoted: msg })
        return
    }
    if (amount > getBalance(sender)) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, недостаточно монет.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) - amount
    balances[quoted] = getBalance(quoted) + amount
    getLove(sender).gifts++
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n🎁 *ПОДАРОК*\n${LINE}\n\n👤 *${name}* подарил(а) *${quotedName}* *${amount}* монет!\n💰 Баланс: *${getBalance(sender)}*\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== ДРУЖБА =====
if (text && text.startsWith('.дружба')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
        return
    }
    getLove(sender).friends++
    getLove(quoted).friends++
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n🤝 *ДРУЖБА*\n${LINE}\n\n👤 *${name}* и *${quotedName}* теперь друзья!\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== СВИДАНИЕ =====
if (text && text.startsWith('.свидание')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
        return
    }
    const cost = 5000
    if (getBalance(sender) < cost) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, нужно *${cost}* монет.\n${LINE}` }, { quoted: msg })
        return
    }
    balances[sender] = getBalance(sender) - cost
    getLove(sender).dates++
    getLove(quoted).dates++
    saveData()
    await sock.sendMessage(from, { text: `${LINE}\n🌹 *СВИДАНИЕ*\n${LINE}\n\n👤 *${name}* пригласил(а) *${quotedName}*\n💸 Потрачено: *${cost}*\n\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    return
}

// ===== РЕПУТАЦИЯ =====
if (text && text.startsWith('.репутация')) {
    if (!quoted) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
        return
    }
    if (quoted === sender) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, себе нельзя.\n${LINE}` }, { quoted: msg })
        return
    }
    const isPlus = text.includes('+')
    const isMinus = text.includes('-')
    if (!isPlus && !isMinus) {
        await sock.sendMessage(from, { text: `⚠️ *${name}*, укажи + или -\n${LINE}` }, { quoted: msg })
        return
    }
    const now = Date.now()
    const lastRep = lastDaily['rep_' + sender] || 0
    if (now - lastRep < 3600000) {
        const left = Math.ceil((3600000 - (now - lastRep)) / 60000)
        await sock.sendMessage(from, { text: `⏳ *${name}*, раз в час. *${left} мин.*\n${LINE}` }, { quoted: msg })
        return
    }
    lastDaily['rep_' + sender] = now
    if (isPlus) {
        reputation[quoted] = (reputation[quoted] || 0) + 1
        await sock.sendMessage(from, { text: `${LINE}\n👍 *${name}* повысил репу *${quotedName}*\n📊 *+1*\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    } else {
        reputation[quoted] = (reputation[quoted] || 0) - 1
        await sock.sendMessage(from, { text: `${LINE}\n👎 *${name}* понизил репу *${quotedName}*\n📊 *-1*\n${LINE}` }, { quoted: msg, mentions: [quoted] })
    }
    saveData()
    return
}        // ===== БОТ КТО =====
        if (text && text.startsWith('.бот кто ')) {
            const question = text.replace('.бот кто ', '').trim()
            if (!question) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, напиши: .бот кто любит меня\n${LINE}` }, { quoted: msg })
                return
            }
            if (!from.endsWith('@g.us')) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, только в группах.\n${LINE}` }, { quoted: msg })
                return
            }
            try {
                const groupMeta = await sock.groupMetadata(from)
                const participants = groupMeta.participants.filter(p => p.id !== sender)
                if (participants.length === 0) {
                    await sock.sendMessage(from, { text: `⚠️ *${name}*, никого нет.\n${LINE}` }, { quoted: msg })
                    return
                }
                const randomPerson = participants[randomInt(0, participants.length - 1)]
                const personName = getNick(randomPerson.id) || randomPerson.notify || randomPerson.id.split('@')[0]
                await sock.sendMessage(from, {
                    text: `${LINE}\n🔮 *БОТ КТО*\n${LINE}\n\n❓ ${question}\n\n🎯 *${personName}*\n\n${LINE}`,
                    mentions: [randomPerson.id]
                }, { quoted: msg })
            } catch (e) {
                await sock.sendMessage(from, { text: `⚠️ Ошибка.\n${LINE}` }, { quoted: msg })
            }
            return
        }

        // ===== БОТ ПАРА =====
        if (isCmd(text, 'бот пара', 'bot pair')) {
            if (!from.endsWith('@g.us')) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, только в группах.\n${LINE}` }, { quoted: msg })
                return
            }
            try {
                const groupMeta = await sock.groupMetadata(from)
                const participants = groupMeta.participants
                if (participants.length < 2) {
                    await sock.sendMessage(from, { text: `⚠️ *${name}*, нужно 2+ участника.\n${LINE}` }, { quoted: msg })
                    return
                }
                const p1 = participants[randomInt(0, participants.length - 1)]
                let p2 = participants[randomInt(0, participants.length - 1)]
                let tries = 0
                while (p2.id === p1.id && tries < 10) {
                    p2 = participants[randomInt(0, participants.length - 1)]
                    tries++
                }
                const n1 = getNick(p1.id) || p1.notify || p1.id.split('@')[0]
                const n2 = getNick(p2.id) || p2.notify || p2.id.split('@')[0]
                await sock.sendMessage(from, { text: `${LINE}\n💕 *БОТ ПАРА*\n${LINE}\n\n🎯 *${n1}* + *${n2}*\n\n💍 Отличная пара!\n\n${LINE}` }, { quoted: msg, mentions: [p1.id, p2.id] })
            } catch (e) {
                await sock.sendMessage(from, { text: `⚠️ Ошибка.\n${LINE}` }, { quoted: msg })
            }
            return
        }

        // ===== БОТ ШАНС =====
        if (text && text.startsWith('.бот шанс ')) {
            const question = text.replace('.бот шанс ', '').trim()
            if (!question) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, напиши: .бот шанс что я выиграю\n${LINE}` }, { quoted: msg })
                return
            }
            const chance = randomInt(1, 100)
            let emoji = '🎲', verdict = ''
            if (chance >= 80) { emoji = '🔥'; verdict = 'Почти точно!' }
            else if (chance >= 60) { emoji = '✅'; verdict = 'Скорее да!' }
            else if (chance >= 40) { emoji = '🤔'; verdict = '50 на 50.' }
            else if (chance >= 20) { emoji = '⚠️'; verdict = 'Скорее нет.' }
            else { emoji = '❌'; verdict = 'Почти невозможно.' }
            await sock.sendMessage(from, { text: `${LINE}\n${emoji} *БОТ ШАНС*\n${LINE}\n\n❓ ${question}\n\n📊 Шанс: *${chance}%*\n💬 ${verdict}\n\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== БОТ ПРЕДСКАЗАНИЕ =====
        if (text && (text.startsWith('.бот предсказание') || text.startsWith('.бот предсказ'))) {
            const preds = [
                '🔮 Сегодня тебя ждёт удача!',
                '🔮 Скоро получишь хорошие новости!',
                '🔮 Будь осторожен — впереди сюрприз.',
                '🔮 Твои мечты скоро сбудутся.',
                '🔮 Хороший день для новых начинаний.',
                '🔮 Кто-то думает о тебе прямо сейчас.',
                '🔮 Скоро тебя ждёт приятная встреча.',
                '🔮 Будь смелее — всё получится!',
                '🔮 Деньги сами придут к тебе.',
                '🔮 Отдохни — ты заслужил.'
            ]
            const p = preds[randomInt(0, preds.length - 1)]
            await sock.sendMessage(from, { text: `${LINE}\n🔮 *ПРЕДСКАЗАНИЕ*\n\n${p}\n\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== БОТ ДА ИЛИ НЕТ =====
        if (text && (text.startsWith('.бот да или нет') || text.startsWith('.бот да-нет'))) {
            const answers = ['✅ Да', '❌ Нет', '🤔 Может быть', '🎲 Определённо да', '🚫 Определённо нет', '⏳ Скоро узнаешь', '🤷 Не знаю', '💯 Точно да']
            const a = answers[randomInt(0, answers.length - 1)]
            await sock.sendMessage(from, { text: `${LINE}\n🎱 *ДА ИЛИ НЕТ*\n\n${a}\n\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== БОТ КТО ВИНОВАТ =====
        if (text && (text.startsWith('.бот кто виноват') || text.startsWith('.бот виноват'))) {
            if (!from.endsWith('@g.us')) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, только в группах.\n${LINE}` }, { quoted: msg })
                return
            }
            try {
                const groupMeta = await sock.groupMetadata(from)
                const participants = groupMeta.participants
                const p = participants[randomInt(0, participants.length - 1)]
                const pName = getNick(p.id) || p.notify || p.id.split('@')[0]
                await sock.sendMessage(from, { text: `${LINE}\n🔍 *КТО ВИНОВАТ?*\n\n🎯 Виноват: *${pName}*\n\n${LINE}` }, { quoted: msg, mentions: [p.id] })
            } catch (e) {
                await sock.sendMessage(from, { text: `⚠️ Ошибка.\n${LINE}` }, { quoted: msg })
            }
            return
        }

        // ===== БОТ ПРАВДА ИЛИ ДЕЙСТВИЕ =====
        if (text && (text.startsWith('.бот правда') || text.startsWith('.бот действие'))) {
            if (!from.endsWith('@g.us')) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, только в группах.\n${LINE}` }, { quoted: msg })
                return
            }
            try {
                const groupMeta = await sock.groupMetadata(from)
                const participants = groupMeta.participants
                const p = participants[randomInt(0, participants.length - 1)]
                const pName = getNick(p.id) || p.notify || p.id.split('@')[0]
                const isTruth = Math.random() < 0.5
                if (isTruth) {
                    const truths = ['Какая твоя самая большая тайна?', 'Кого ты любишь?', 'Что ты скрываешь от друзей?', 'Твой самый стыдный момент?', 'О чём ты жалеешь?']
                    await sock.sendMessage(from, { text: `${LINE}\n🎭 *ПРАВДА*\n\n👤 *${pName}*\n\n❓ ${truths[randomInt(0, truths.length - 1)]}\n\n${LINE}` }, { quoted: msg, mentions: [p.id] })
                } else {
                    const actions = ['Напиши комплимент 3 игрокам', 'Отправь стикер без причины', 'Напиши сообщение заглавными буквами', 'Скажи что-то на другом языке', 'Отправь случайный эмодзи 5 раз', 'Напиши «я лучший» 3 раза']
                    await sock.sendMessage(from, { text: `${LINE}\n🎯 *ДЕЙСТВИЕ*\n\n👤 *${pName}*\n\n🎯 ${actions[randomInt(0, actions.length - 1)]}\n\n${LINE}` }, { quoted: msg, mentions: [p.id] })
                }
            } catch (e) {
                await sock.sendMessage(from, { text: `⚠️ Ошибка.\n${LINE}` }, { quoted: msg })
            }
            return
        }

        // ===== КТО Я =====
        if (isCmd(text, 'кто я', 'who am i')) {
            const roles = [
                '🐉 Древний дракон', '🦊 Хитрый лис', '🐺 Одинокий волк',
                '🦁 Лев — царь зверей', '🐼 Милый панда', '🦅 Гордый орёл',
                '🐍 Мудрая змея', '🦉 Ночной философ', '🐯 Смелый тигр',
                '🐸 Царь лягушек', '🐧 Деловой пингвин', '🦈 Акула бизнеса'
            ]
            const r = roles[randomInt(0, roles.length - 1)]
            await sock.sendMessage(from, { text: `${LINE}\n🎭 *${name}*\n\nТы — ${r}\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== ВЫБЕРИ =====
        if (text && text.startsWith('.выбери ')) {
            const q = text.replace('.выбери ', '').trim()
            if (!q.includes(' или ')) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, напиши: .выбери чай или кофе\n${LINE}` }, { quoted: msg })
                return
            }
            const parts = q.split(' или ')
            const choice = parts[randomInt(0, parts.length - 1)].trim()
            await sock.sendMessage(from, { text: `${LINE}\n🎲 *ВЫБОР*\n\n❓ ${q}\n\n🎯 ${choice}\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== СУНДУК =====
        if (isCmd(text, 'сундук', 'chest')) {
            const now = Date.now()
            const last = lastDaily['chest_' + sender] || 0
            const cooldown = 12 * 60 * 60 * 1000
            if (now - last < cooldown) {
                const left = Math.ceil((cooldown - (now - last)) / (60 * 60 * 1000))
                await sock.sendMessage(from, { text: `⏳ *${name}*, сундук через *${left} ч.*\n${LINE}` }, { quoted: msg })
                return
            }
            lastDaily['chest_' + sender] = now
            const prizes = [1000, 5000, 10000, 25000, 50000, 100000, 500000]
            const prize = prizes[randomInt(0, prizes.length - 1)]
            balances[sender] = getBalance(sender) + prize
            saveData()
            await sock.sendMessage(from, { text: `╔══════════════════════╗\n║  🎁 *СУНДУК*  ║\n╚══════════════════════╝\n\n👤 *${name}*\n\n🎉 Открыт! Выпало: *+${prize}*\n💰 Баланс: *${getBalance(sender)}*\n\n⏳ Следующий: через 12 ч.\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== РУЛЕТКА-ДНЯ =====
        if (isCmd(text, 'рулетка-дня', 'daily-spin')) {
            const now = Date.now()
            const last = lastDaily['spin_' + sender] || 0
            const day = 24 * 60 * 60 * 1000
            if (now - last < day) {
                const left = Math.ceil((day - (now - last)) / (60 * 60 * 1000))
                await sock.sendMessage(from, { text: `⏳ *${name}*, через *${left} ч.*\n${LINE}` }, { quoted: msg })
                return
            }
            lastDaily['spin_' + sender] = now
            const sectors = [0, 1000, 5000, 10000, 50000, 100000, 500000, 1000000]
            const win = sectors[randomInt(0, sectors.length - 1)]
            balances[sender] = getBalance(sender) + win
            saveData()
            await sock.sendMessage(from, { text: `╔══════════════════════╗\n║  🎡 *РУЛЕТКА ДНЯ*  ║\n╚══════════════════════╝\n\n👤 *${name}*\n\n🎯 Выпало: *${win}*\n💰 Баланс: *${getBalance(sender)}*\n\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== СЕРИЯ =====
        if (isCmd(text, 'серия', 'streak')) {
            const streak = lastDaily[sender + '_streak'] || 0
            await sock.sendMessage(from, { text: `${LINE}\n🔥 *СЕРИЯ*\n${LINE}\n\n👤 *${name}*\n\n🔥 Дней подряд: *${streak}*\n\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== ДРУЗЬЯ =====
        if (isCmd(text, 'друзья', 'friends')) {
            const list = userStatus['friends_' + sender] || []
            if (list.length === 0) {
                await sock.sendMessage(from, { text: `👥 *${name}*, у тебя нет друзей.\nДобавить: *.добавить-друг* (ответом)\n${LINE}` }, { quoted: msg })
                return
            }
            let t = `${LINE}\n👥 *ДРУЗЬЯ*\n${LINE}\n\n`
            list.forEach((id, i) => { t += `${i + 1}. ${getDisplayName(id)}\n` })
            t += `\n${LINE}`
            await sock.sendMessage(from, { text: t }, { quoted: msg })
            return
        }

        // ===== ДОБАВИТЬ ДРУГА =====
        if (text && text.startsWith('.добавить-друг')) {
            if (!quoted) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
                return
            }
            if (!userStatus['friends_' + sender]) userStatus['friends_' + sender] = []
            if (userStatus['friends_' + sender].includes(quoted)) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, уже в друзьях.\n${LINE}` }, { quoted: msg })
                return
            }
            userStatus['friends_' + sender].push(quoted)
            saveData()
            await sock.sendMessage(from, { text: `✅ *${name}*, добавлен в друзья *${quotedName}*\n${LINE}` }, { quoted: msg, mentions: [quoted] })
            return
        }

        // ===== КОМПЛИМЕНТ =====
        if (text && text.startsWith('.комплимент')) {
            if (!quoted) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
                return
            }
            const comps = [
                'ты лучший! 🌟', 'у тебя отличное чувство юмора! 😄', 'ты очень умный! 🧠',
                'с тобой всегда весело! 🎉', 'ты классный собеседник! 💬', 'ты щедрый! 💰',
                'ты надёжный друг! 🤝', 'у тебя доброе сердце! ❤️', 'ты всегда поддержишь! 💪', 'ты просто супер! 🔥'
            ]
            const c = comps[randomInt(0, comps.length - 1)]
            await sock.sendMessage(from, { text: `${LINE}\n💐 *${quotedName}*, ${c}\n${LINE}` }, { quoted: msg, mentions: [quoted] })
            return
        }

        // ===== ПРОКЛЯТИЕ =====
        if (text && text.startsWith('.проклятие')) {
            if (!quoted) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg })
                return
            }
            const curses = [
                'пусть у тебя всегда разряжается телефон! 📱', 'пусть твой интернет всегда тормозит! 🐌',
                'пусть тебе всегда не хватает 1 монеты! 💰', 'пусть у тебя всегда садится батарейка! 🔋',
                'пусть твой кофе всегда остывает! ☕', 'пусть тебя всегда обходят в очереди! 🚶',
                'пусть твой вайфай отключается в самый нужный момент! 📡', 'пусть у тебя всегда заканчивается зарядка! ⚡'
            ]
            const c = curses[randomInt(0, curses.length - 1)]
            await sock.sendMessage(from, { text: `${LINE}\n🧙 *${name}* проклинает *${quotedName}*:\n\n${c}\n${LINE}` }, { quoted: msg, mentions: [quoted] })
            return
        }

        // ===== ТОП-БОГАТЫХ =====
        if (isCmd(text, 'топ-богатых', 'top-rich')) {
            const sorted = Object.entries(balances).sort((a, b) => b[1] - a[1]).slice(0, 10)
            if (sorted.length === 0) { await sock.sendMessage(from, { text: `🏆 Пусто.\n${LINE}` }, { quoted: msg }); return }
            let t = '╔══════════════════════╗\n║  💰 *ТОП-10 БОГАТЫХ*  ║\n╚══════════════════════╝\n\n'
            const medals = ['🥇', '🥈', '🥉']
            sorted.forEach(([id, bal], i) => { t += `${i < 3 ? medals[i] : (i + 1) + '.'} ${getDisplayName(id)}\n   └ 💰 ${bal}\n` })
            t += `\n${LINE}`
            await sock.sendMessage(from, { text: t }, { quoted: msg })
            return
        }

        // ===== ТОП-ИГРОКОВ =====
        if (isCmd(text, 'топ-игроков', 'top-players')) {
            const sorted = Object.entries(stats).map(([id, s]) => ({ id, wins: s.wins || 0, total: (s.wins || 0) + (s.losses || 0) })).filter(x => x.total > 0).sort((a, b) => b.wins - a.wins).slice(0, 10)
            if (sorted.length === 0) { await sock.sendMessage(from, { text: `🏆 Пусто.\n${LINE}` }, { quoted: msg }); return }
            let t = '╔══════════════════════╗\n║  🎮 *ТОП-10 ИГРОКОВ*  ║\n╚══════════════════════╝\n\n'
            const medals = ['🥇', '🥈', '🥉']
            sorted.forEach((p, i) => { const wr = Math.round(p.wins / p.total * 100); t += `${i < 3 ? medals[i] : (i + 1) + '.'} ${getDisplayName(p.id)}\n   └ 🏆 ${p.wins} (${wr}%)\n` })
            t += `\n${LINE}`
            await sock.sendMessage(from, { text: t }, { quoted: msg })
            return
        }

        // ===== ТОП-ФЕРМЕРОВ =====
        if (isCmd(text, 'топ-фермеров', 'top-farmers')) {
            const sorted = Object.entries(farm).map(([id, f]) => ({ id, total: (f.chickens || 0) + (f.cows || 0) + (f.pigs || 0) + (f.sheep || 0) })).filter(x => x.total > 0).sort((a, b) => b.total - a.total).slice(0, 10)
            if (sorted.length === 0) { await sock.sendMessage(from, { text: `🏆 Пусто.\n${LINE}` }, { quoted: msg }); return }
            let t = '╔══════════════════════╗\n║  🚜 *ТОП-10 ФЕРМЕРОВ*  ║\n╚══════════════════════╝\n\n'
            const medals = ['🥇', '🥈', '🥉']
            sorted.forEach((f, i) => { t += `${i < 3 ? medals[i] : (i + 1) + '.'} ${getDisplayName(f.id)}\n   └ 🐾 ${f.total}\n` })
            t += `\n${LINE}`
            await sock.sendMessage(from, { text: t }, { quoted: msg })
            return
        }

        // ===== ТОП-БИЗНЕСМЕНОВ =====
        if (isCmd(text, 'топ-бизнесменов', 'top-business')) {
            const sorted = Object.entries(businesses).map(([id, list]) => ({ id, count: Array.isArray(list) ? list.length : 0 })).filter(x => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 10)
            if (sorted.length === 0) { await sock.sendMessage(from, { text: `🏆 Пусто.\n${LINE}` }, { quoted: msg }); return }
            let t = '╔══════════════════════╗\n║  💼 *ТОП-10 БИЗНЕСМЕНОВ*  ║\n╚══════════════════════╝\n\n'
            const medals = ['🥇', '🥈', '🥉']
            sorted.forEach((b, i) => { t += `${i < 3 ? medals[i] : (i + 1) + '.'} ${getDisplayName(b.id)}\n   └ 🏢 ${b.count}\n` })
            t += `\n${LINE}`
            await sock.sendMessage(from, { text: t }, { quoted: msg })
            return
        }

        // ===== ИНФО =====
        if (text && text.startsWith('.инфо')) {
            if (!quoted) { await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение.\n${LINE}` }, { quoted: msg }); return }
            const target = quoted
            const s = getStats(target)
            const l = getLevel(target)
            const f = getFarm(target)
            const bizList = businesses[target] || []
            const partner = getMarriage(target)
            const kids = getChildren(target)
            const totalA = (f.chickens || 0) + (f.cows || 0) + (f.pigs || 0) + (f.sheep || 0)
            const infoText = `╔══════════════════════╗\n║  📋 *ИНФО*\n╚══════════════════════╝\n\n👤 *${quotedName}*\n\n⭐ Уровень: *${l.level}*\n💰 Баланс: *${getBalance(target)}*\n🏆 Побед: *${s.wins}*\n💀 Поражений: *${s.losses}*\n⭐ Репутация: *${getRep(target)}*\n\n💍 Брак: *${partner ? 'да' : 'нет'}*\n👶 Детей: *${kids.length}*\n🚜 Животных: *${totalA}*\n🏢 Бизнесов: *${bizList.length}*\n\n${LINE}`
            await sock.sendMessage(from, { text: infoText }, { quoted: msg, mentions: [target] })
            return
        }

        // ===== СТАТА ГРУППЫ =====
        if (isCmd(text, 'стата-группы', 'group-stats')) {
            if (!from.endsWith('@g.us')) { await sock.sendMessage(from, { text: `⚠️ *${name}*, только в группах.\n${LINE}` }, { quoted: msg }); return }
            try {
                const gm = await sock.groupMetadata(from)
                const gs = gm.participants.map(p => ({ id: p.id, count: messageCount[p.id] || 0, name: getNick(p.id) || p.notify || p.id.split('@')[0] })).filter(x => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 10)
                if (gs.length === 0) { await sock.sendMessage(from, { text: `📊 Пусто.\n${LINE}` }, { quoted: msg }); return }
                let t = '╔══════════════════════╗\n║  📊 *СТАТА ГРУППЫ*  ║\n╚══════════════════════╝\n\n'
                const medals = ['🥇', '🥈', '🥉']
                gs.forEach((p, i) => { t += `${i < 3 ? medals[i] : (i + 1) + '.'} ${p.name}\n   └ 💬 ${p.count}\n` })
                t += `\n${LINE}`
                await sock.sendMessage(from, { text: t }, { quoted: msg })
            } catch (e) { await sock.sendMessage(from, { text: `⚠️ Ошибка.\n${LINE}` }, { quoted: msg }) }
            return
        }

        // ===== ЗАКРЫТЬ ГРУППУ =====
        if (isCmd(text, 'закрыть', 'close')) {
            if (!from.endsWith('@g.us')) { await sock.sendMessage(from, { text: `⚠️ *${name}*, только в группах.\n${LINE}` }, { quoted: msg }); return }
            try {
                const groupMeta = await sock.groupMetadata(from)
                const isAdminUser = groupMeta.participants.find(p => p.id === sender)?.admin
                if (!isAdminUser) { await sock.sendMessage(from, { text: `⛔ *${name}*, только админы группы.\n${LINE}` }, { quoted: msg }); return }
                await sock.groupSettingUpdate(from, 'announcement')
                await sock.sendMessage(from, { text: `🔒 *ГРУППА ЗАКРЫТА*\n👤 *${name}*\n${LINE}` }, { quoted: msg })
            } catch (e) { await sock.sendMessage(from, { text: `⚠️ *${name}*, бот должен быть админом.\n${LINE}` }, { quoted: msg }) }
            return
        }

        // ===== ОТКРЫТЬ ГРУППУ =====
        if (isCmd(text, 'открыть', 'open')) {
            if (!from.endsWith('@g.us')) { await sock.sendMessage(from, { text: `⚠️ *${name}*, только в группах.\n${LINE}` }, { quoted: msg }); return }
            try {
                const groupMeta = await sock.groupMetadata(from)
                const isAdminUser = groupMeta.participants.find(p => p.id === sender)?.admin
                if (!isAdminUser) { await sock.sendMessage(from, { text: `⛔ *${name}*, только админы группы.\n${LINE}` }, { quoted: msg }); return }
                await sock.groupSettingUpdate(from, 'not_announcement')
                await sock.sendMessage(from, { text: `🔓 *ГРУППА ОТКРЫТА*\n👤 *${name}*\n${LINE}` }, { quoted: msg })
            } catch (e) { await sock.sendMessage(from, { text: `⚠️ *${name}*, бот должен быть админом.\n${LINE}` }, { quoted: msg }) }
            return
        }

        // ===== КРЕСТИКИ-НОЛИКИ =====
        if (text && text.startsWith('.крестики')) {
            if (!quoted) { await sock.sendMessage(from, { text: `⚠️ *${name}*, ответь на сообщение противника.\n${LINE}` }, { quoted: msg }); return }
            if (quoted === sender) { await sock.sendMessage(from, { text: `⚠️ *${name}*, себя нельзя.\n${LINE}` }, { quoted: msg }); return }
            const gameId = from + '_' + [sender, quoted].sort().join('_')
            ticTacToe[gameId] = { board: ['1','2','3','4','5','6','7','8','9'], players: { X: sender, O: quoted }, turn: 'X' }
            const startBoard = '1️⃣ | 2️⃣ | 3️⃣\n4️⃣ | 5️⃣ | 6️⃣\n7️⃣ | 8️⃣ | 9️⃣'
            await sock.sendMessage(from, { text: `${LINE}\n❌⭕ *КРЕСТИКИ*\n${LINE}\n\n❌ *${name}* — X\n⭕ *${quotedName}* — O\n\nХод X:\n\n${startBoard}\n\nПиши номер клетки.\n${LINE}` }, { quoted: msg, mentions: [quoted] })
            return
        }

        // ===== ХОД В КРЕСТИКАХ =====
        const tttId = from + '_' + [sender, quoted].sort().join('_')
        if (ticTacToe[tttId] && text && /^[1-9]$/.test(text.trim())) {
            const game = ticTacToe[tttId]
            const move = parseInt(text.trim())
            let symbol
            if (game.players.X === sender) {
                if (game.turn !== 'X') { await sock.sendMessage(from, { text: `⚠️ Сейчас ход O.\n${LINE}` }, { quoted: msg }); return }
                symbol = 'X'; game.turn = 'O'
            } else if (game.players.O === sender) {
                if (game.turn !== 'O') { await sock.sendMessage(from, { text: `⚠️ Сейчас ход X.\n${LINE}` }, { quoted: msg }); return }
                symbol = 'O'; game.turn = 'X'
            } else { return }
            if (game.board[move - 1] === 'X' || game.board[move - 1] === 'O') { await sock.sendMessage(from, { text: `⚠️ Занята.\n${LINE}` }, { quoted: msg }); return }
            game.board[move - 1] = symbol
            const b = game.board
            const winLines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
            let winner = null
            for (const [a,c,d] of winLines) { if (b[a] === b[c] && b[c] === b[d]) { winner = b[a]; break } }
            const boardText = b[0] + ' | ' + b[1] + ' | ' + b[2] + '\n' + b[3] + ' | ' + b[4] + ' | ' + b[5] + '\n' + b[6] + ' | ' + b[7] + ' | ' + b[8]
            if (winner) {
                await sock.sendMessage(from, { text: `${LINE}\n🏆 *ПОБЕДА!*\n${LINE}\n\n${boardText}\n\n🎉 Победил *${winner === 'X' ? name : quotedName}* (${winner})\n${LINE}` }, { quoted: msg })
                delete ticTacToe[tttId]
                return
            }
            if (!b.includes('1') && !b.includes('2') && !b.includes('3') && !b.includes('4') && !b.includes('5') && !b.includes('6') && !b.includes('7') && !b.includes('8') && !b.includes('9')) {
                await sock.sendMessage(from, { text: `${LINE}\n🤝 *НИЧЬЯ!*\n${LINE}\n\n${boardText}\n${LINE}` }, { quoted: msg })
                delete ticTacToe[tttId]
                return
            }
            await sock.sendMessage(from, { text: `${LINE}\n${boardText}\n\nХод: *${game.turn}*\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== ОТМЕНА =====
        if (isCmd(text, 'отмена', 'cancel')) {
            delete pendingBets[sender]
            delete pendingGuess[sender]
            delete pendingBomb[sender]
            delete pendingMarriage[sender]
            delete pendingMath[sender]
            await sock.sendMessage(from, { text: `❌ *${name}*, отменено.\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== ИГРА (РУЛЕТКА) =====
        if (isCmd(text, 'игра', 'game')) {
            pendingBets[sender] = { step: 'amount' }
            await sock.sendMessage(from, { text: `🎲 *${name}*, рулетка!\n${LINE}\n\n💵 Введи *сумму ставки*\n❌ *.отмена*\n${LINE}` }, { quoted: msg })
            return
        }

        // ===== ЛОГИКА РУЛЕТКИ =====
        const bet = pendingBets[sender]
        if (bet && text) {
            if (bet.step === 'amount') {
                const amount = parseInt(text)
                if (isNaN(amount) || amount <= 0 || amount > getBalance(sender)) {
                    await sock.sendMessage(from, { text: `⚠️ *${name}*, неверно. Баланс: *${getBalance(sender)}*\n${LINE}` }, { quoted: msg })
                    return
                }
                bet.amount = amount
                bet.step = 'number'
                await sock.sendMessage(from, { text: `💵 Ставка: *${amount}*\n${LINE}\n\n🔢 Число от 1 до 10:\n${LINE}` }, { quoted: msg })
                return
            }
            if (bet.step === 'number') {
                const num = parseInt(text)
                if (isNaN(num) || num < 1 || num > 10) {
                    await sock.sendMessage(from, { text: `⚠️ *${name}*, число от 1 до 10.\n${LINE}` }, { quoted: msg })
                    return
                }
                bet.number = num
                bet.step = 'color'
                await sock.sendMessage(from, { text: `🔢 Число: *${num}*\n${LINE}\n\n🎨 Цвет:\n⚫ черный\n🟡 желтый\n🔴 красный\n${LINE}` }, { quoted: msg })
                return
            }
            if (bet.step === 'color') {
                const color = text.toLowerCase().trim()
                if (!COLORS.includes(color) && !COLORS_EN.includes(color)) {
                    await sock.sendMessage(from, { text: `⚠️ *${name}*, только: черный, желтый, красный.\n${LINE}` }, { quoted: msg })
                    return
                }
                bet.color = color
                const winNumber = randomInt(1, 10)
                const winColor = COLORS[randomInt(0, COLORS.length - 1)]
                const numberMatch = winNumber === bet.number
                const colorMatch = winColor === bet.color
                let result = `${LINE}\n🎰 *РЕЗУЛЬТАТ*\n${LINE}\n\n👤 *${name}*\n🔢 Выпало: *${winNumber}*\n🎨 Цвет: *${winColor}*\n\n`
                let newBalance = getBalance(sender)
                const s = getStats(sender)
                if (numberMatch && colorMatch) {
                    const win = taxWin(bet.amount * 4)
                    newBalance = newBalance - bet.amount + win
                    result += `🎉 *ДВОЙНОЕ!*\n💸 Выигрыш: *+${win}*\n`
                    s.wins++
                    addXP(sender, 10)
                } else if (numberMatch || colorMatch) {
                    const win = taxWin(bet.amount * 2)
                    newBalance = newBalance - bet.amount + win
                    result += `✅ *Совпадение!*\n💸 Выигрыш: *+${win}*\n`
                    s.wins++
                    addXP(sender, 5)
                } else {
                    newBalance = newBalance - bet.amount
                    result += `❌ *Не повезло.*\n💸 Потеряно: *-${bet.amount}*\n`
                    s.losses++
                }
                balances[sender] = newBalance
                saveData()
                result += `\n💰 Баланс: *${newBalance}*\n${LINE}`
                await sock.sendMessage(from, { text: result }, { quoted: msg })
                delete pendingBets[sender]
                return
            }
        }

        // ===== ЛОГИКА УГАДАЙ / НАПЁРСТКИ =====
        const guess = pendingGuess[sender]
        if (guess && text && !text.startsWith('.')) {
            const num = parseInt(text)
            if (isNaN(num)) return
            let max = guess.isCups ? 3 : 10
            if (num < 1 || num > max) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, число от 1 до ${max}.\n${LINE}` }, { quoted: msg })
                return
            }
            guess.tries++
            const s = getStats(sender)
            let newBalance = getBalance(sender)
            if (num === guess.secret) {
                const win = taxWin(guess.amount * (guess.tries === 1 ? 5 : 2))
                newBalance = newBalance - guess.amount + win
                s.wins++
                addXP(sender, 5)
                await sock.sendMessage(from, { text: `${LINE}\n🎉 *${name}*, угадал!\n💸 Выигрыш: *+${win}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
                delete pendingGuess[sender]
            } else {
                if (guess.tries >= (guess.isCups ? 1 : 3)) {
                    newBalance -= guess.amount
                    s.losses++
                    await sock.sendMessage(from, { text: `${LINE}\n❌ *${name}*, не угадал. Было *${guess.secret}*.\n💸 Потеряно: *-${guess.amount}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
                    delete pendingGuess[sender]
                } else {
                    await sock.sendMessage(from, { text: `❌ Не то. Попытка *${guess.tries}/3*.\n${LINE}` }, { quoted: msg })
                }
            }
            balances[sender] = newBalance
            saveData()
            return
        }

        // ===== ЛОГИКА БОМБА =====
        const bomb = pendingBomb[sender]
        if (bomb && text && !text.startsWith('.')) {
            const num = parseInt(text)
            if (isNaN(num) || num < 1 || num > 5) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, число от 1 до 5.\n${LINE}` }, { quoted: msg })
                return
            }
            if (bomb.used.includes(num)) {
                await sock.sendMessage(from, { text: `⚠️ *${name}*, ты уже выбирал *${num}*. Выбери другое.\nУже использовал: *${bomb.used.join(', ')}*\n${LINE}` }, { quoted: msg })
                return
            }
            bomb.used.push(num)
            let newBalance = getBalance(sender)
            const s = getStats(sender)
            if (num === bomb.bomb) {
                newBalance -= bomb.amount
                s.losses++
                await sock.sendMessage(from, { text: `${LINE}\n💥 *БОМБА!* *${name}*, проиграл *${bomb.amount}*.\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
                delete pendingBomb[sender]
            } else {
                if (bomb.step >= 3) {
                    const win = taxWin(bomb.amount * 3)
                    newBalance = newBalance - bomb.amount + win
                    s.wins++
                    addXP(sender, 10)
                    await sock.sendMessage(from, { text: `${LINE}\n🎉 *${name}*, выжил 3 раза!\n💸 Выигрыш: *+${win}*\n💰 Баланс: *${newBalance}*\n${LINE}` }, { quoted: msg })
                    delete pendingBomb[sender]
                } else {
                    bomb.step++
                    await sock.sendMessage(from, { text: `✅ Безопасно! Шаг *${bomb.step - 1}/3*.\nУже использовал: *${bomb.used.join(', ')}*\nНапиши число:\n${LINE}` }, { quoted: msg })
                }
            }
            balances[sender] = newBalance
            saveData()
            return
        }

        // ===== ЛОГИКА МАТИС =====
        const math = pendingMath[sender]
        if (math && text && !text.startsWith('.')) {
            if (math.step === 'difficulty') {
                const t = text.toLowerCase().trim()
                let diff = null
                if (t === '1' || t === 'легкий' || t === 'лёгкий' || t === 'easy') diff = 'easy'
                else if (t === '2' || t === 'средний' || t === 'medium') diff = 'medium'
                else if (t === '3' || t === 'сложный' || t === 'hard') diff = 'hard'
                if (!diff) {
                    await sock.sendMessage(from, { text: `⚠️ *${name}*, выбери *1*, *2* или *3*.\n${LINE}` }, { quoted: msg })
                    return
                }
                const examples = []
                for (let i = 0; i < 3; i++) examples.push(generateMathExample(diff))
                math.diff = diff
                math.examples = examples
                math.index = 0
                math.prize = { easy: 100000, medium: 200000, hard: 300000 }[diff]
                math.step = 'answer'
                await sock.sendMessage(from, {
                    text: `${LINE}\n🧮 *МАТЕМАТИКА*\n${LINE}\n\nПример *1/3*:\n\n👉 *${examples[0].q} = ?*\n\n💰 Приз: *${math.prize}*\n❌ *.отмена*\n${LINE}`
                }, { quoted: msg })
                return
            }
            if (math.step === 'answer') {
                const ans = parseInt(text.trim())
                if (isNaN(ans)) return
                const ex = math.examples[math.index]
                if (ans === ex.a) {
                    math.index++
                    if (math.index >= 3) {
                        balances[sender] = getBalance(sender) + math.prize
                        saveData()
                        await sock.sendMessage(from, {
                            text: `${LINE}\n🏆 *ПОБЕДА!*\n\n✅ Все *3* примера решены!\n💰 Выигрыш: *+${math.prize}*\n💰 Баланс: *${getBalance(sender)}*\n${LINE}`
                        }, { quoted: msg })
                        delete pendingMath[sender]
                        return
                    }
                    await sock.sendMessage(from, {
                        text: `✅ Верно!\n\nПример *${math.index + 1}/3*:\n👉 *${math.examples[math.index].q} = ?*\n${LINE}`
                    }, { quoted: msg })
                    return
                } else {
                    await sock.sendMessage(from, {
                        text: `${LINE}\n❌ *ОШИБКА*\n\nПравильный ответ: *${ex.a}*\n💸 Проигрыш.\n${LINE}`
                    }, { quoted: msg })
                    delete pendingMath[sender]
                    return
                }
            }
        }
    })
}

startBot()
