// 宣告儲存地圖圖片的變數
let mapImg;
// 宣告儲存角色正面圖片（1/front/front.png）的變數
let frontImg;
// 宣告儲存角色待機圖片（1/stop）的變數
let stopImg;
// 宣告儲存向右走動畫圖片（1/walk2，共4張）的陣列
let walkRightImgs = [];
// 宣告儲存向上走動畫圖片（1/up，共2張）的陣列
let walkUpImgs = [];
let peopleSprites = [];
let questionSprite = null;
// 宣告魔法藥水圖示
let magicPotionImg;
let spell1Sound;
let spell2Sound;

// 宣告角色目前的 X 座標
let playerX = 400;
// 宣告角色目前的 Y 座標
let playerY = 420;
// 宣告角色移動速度（像素/每幀）
let playerSpeed = 4;
// 宣告角色目前面向與狀態（'stop'、'right'、'left'、'up'、'down'）
let playerState = 'stop';
// 宣告角色目前的動畫幀索引值
let animFrame = 0;
// 宣告動畫切換的計時器（每幾幀換一張圖）
let animTimer = 0;
// 設定遊戲使用的固定邏輯畫布寬度
const GAME_WIDTH = 800;
// 設定遊戲使用的固定邏輯畫布高度
const GAME_HEIGHT = 600;
// 設定地圖原始圖片尺寸
const MAP_IMAGE_WIDTH = 1917;
const MAP_IMAGE_HEIGHT = 917;
// 依新版地圖比例計算地圖顯示高度
let MAP_HEIGHT = GAME_WIDTH * MAP_IMAGE_HEIGHT / MAP_IMAGE_WIDTH;
// 計算地圖在 800×600 畫布中的上方留白
let MAP_TOP = (GAME_HEIGHT - MAP_HEIGHT) / 2;
// 將原有學院座標依地圖新高度等比例調整
let MAP_Y_SCALE = MAP_HEIGHT / (GAME_WIDTH * 9 / 16);
// 設定縮小後角色顯示寬度
const PLAYER_WIDTH = 80;
// 設定縮小後角色顯示高度
const PLAYER_HEIGHT = 98;

// 宣告遊戲目前的畫面狀態
let gameState = 'intro';
// 宣告目前角色靠近或進入的屋子（科目）物件
let activeHouse = null;
// 宣告已經拒絕詢問的屋子，避免角色停在門口時一直重複跳出視窗
let declinedHouse = null;

// 宣告目前在屋子內作答的題目索引
let currentQIndex = 0;
// 記錄本次進入學院時抽出的題目
let activeQuestions = [];
// 保存各學院尚未出過的題目索引，全部出過後再洗牌
let questionDecks = new Map();
let lastQuestionByHouse = new Map();
let lastQuestionOrderByHouse = new Map();
let usedQuestionIndexesByHouse = new Map();
// 宣告是否顯示提示訊息的布林值
let showHint = false;
// 宣告答題後的回饋訊息（答對或答錯）
let feedbackMsg = '';
// 宣告回饋訊息的顏色
let feedbackColor = '';
// 記錄已經領取過藥水的學院
let potionCollectedHouses = new Set();
// 記錄目前收集到的魔法藥水數量
let potionCount = 0;
let confettiParticles = [];
let confettiActive = false;
// 避免答對後的回饋期間重複提交答案
let answerPending = false;
// 闖關後保存作答紀錄與做錯過的題目詳解
let answerRecords = [];
let wrongAnswerRecords = [];
let victoryView = 'summary';
let victoryPage = 0;

// 音訊相關變數：使用瀏覽器原生 Web Audio 合成音樂與音效，不需要額外音訊檔
let audioContext = null;
let masterGain = null;
let bgmInterval = null;
let bgmStep = 0;
let audioMuted = false;
let bgmStarted = false;

// 宣告地圖上所有屋子（科目）與國一題庫的陣列
let houses = [
  {
    // 科目屋子名稱
    name: '國文館',
    // 魔法圖書館入口的 X 座標
    x: 209,
    // 魔法圖書館入口的 Y 座標
    mapYOffset: 162,
    y: MAP_TOP + 162 * MAP_Y_SCALE,
    // 觸發詢問的感應半徑
    radius: 50,
    // 屋子標示顏色
    color: '#e74c3c',
    // 國一國文練習題庫
    questions: [
      {
        // 題目敘述
        q: '〈論語〉：「學而時習之，不亦說乎？」句中的「說」通哪個字？',
        // 四個選項
        options: ['A. 說', 'B. 悅', 'C. 稅', 'D. 脫'],
        // 正確答案索引（0=A, 1=B, 2=C, 3=D）
        answer: 1,
        // 提示文字
        hint: '想想看學習後感到「高興、愉快」的意思，部首是豎心旁。'
      },
      {
        // 題目敘述
        q: '「破釜沉舟」這個成語主要是用來形容什麼態度？',
        // 四個選項
        options: ['A. 猶豫不決', 'B. 浪費食物', 'C. 下定決心', 'D. 粗心大意'],
        // 正確答案索引
        answer: 2,
        // 提示文字
        hint: '把煮飯的鍋子和渡河的船都弄沉，代表不成功便成仁的決心。'
      },
      {
        q: '「溫故而知新」中的「故」指什麼？',
        options: ['A. 故意', 'B. 故鄉', 'C. 過去學過的知識', 'D. 原因'],
        answer: 2,
        hint: '這句話鼓勵人複習已學過的內容，並從中得到新的理解。'
      },
      {
        q: '「揠苗助長」比喻的行為是什麼？',
        options: ['A. 急於求成而適得其反', 'B. 認真修剪農作物', 'C. 耕耘田地', 'D. 帶動幼苗成長'],
        answer: 0,
        hint: '故事中農夫希望幼苗很快長高，卻拔苗反而害了它。'
      },
      {
        q: '下列哪個詞是形容說話態度和氣的成語？',
        options: ['A. 和顏悅色', 'B. 怒髮衝冠', 'C. 雞飛狗跳', 'D. 語重心長'],
        answer: 0,
        hint: '「和」與「悅」都帶有溫和愉快的意思。'
      },
      {
        q: '「畫蛇添足」通常用來形容什麼？',
        options: ['A. 多此一舉', 'B. 畫得逼真', 'C. 迅速完成', 'D. 分工合作'],
        answer: 0,
        hint: '蛇本來沒有腳，畫蛇的人多畫了腳，反而畫錯。'
      }
    ]
  },
  {
    // 科目屋子名稱
    name: '英文館',
    // 魔法學院入口的 X 座標
    x: 400,
    // 魔法學院入口的 Y 座標
    mapYOffset: 145,
    y: MAP_TOP + 145 * MAP_Y_SCALE,
    // 觸發詢問的感應半徑
    radius: 50,
    // 屋子標示顏色
    color: '#3498db',
    // 國一英文練習題庫
    questions: [
      {
        // 題目敘述
        q: 'My sister and I _____ students at a junior high school.',
        // 四個選項
        options: ['A. am', 'B. is', 'C. are', 'D. be'],
        // 正確答案索引
        answer: 2,
        // 提示文字
        hint: '主詞是「My sister and I」（兩個人），屬於複數主詞喔！'
      },
      {
        // 題目敘述
        q: 'What time _____ your father go to work every morning?',
        // 四個選項
        options: ['A. do', 'B. does', 'C. is', 'D. are'],
        // 正確答案索引
        answer: 1,
        // 提示文字
        hint: '句中有一般動詞 go，且主詞 your father 是第三人稱單數。'
      },
      {
        q: 'Tom _____ breakfast at seven every day.',
        options: ['A. eat', 'B. eats', 'C. eating', 'D. ate'],
        answer: 1,
        hint: '主詞 Tom 是第三人稱單數，描述每天的習慣時，一般動詞要加 s。'
      },
      {
        q: 'There _____ many books on the table.',
        options: ['A. am', 'B. is', 'C. are', 'D. be'],
        answer: 2,
        hint: 'many books 表示複數，there be 句型要使用 are。'
      },
      {
        q: 'Which word is the opposite of "happy"?',
        options: ['A. tired', 'B. sad', 'C. busy', 'D. kind'],
        answer: 1,
        hint: 'happy 的反義詞是表示悲傷、難過的 sad。'
      },
      {
        q: 'We usually _____ lunch at twelve.',
        options: ['A. have', 'B. has', 'C. having', 'D. had'],
        answer: 0,
        hint: '主詞 we 是複數，現在式一般動詞使用原形 have。'
      }
    ]
  },
  {
    // 科目屋子名稱
    name: '數學館',
    // 天文台入口的 X 座標
    x: 128,
    // 天文台入口的 Y 座標
    mapYOffset: 210,
    y: MAP_TOP + 210 * MAP_Y_SCALE,
    // 觸發詢問的感應半徑
    radius: 50,
    // 屋子標示顏色
    color: '#2ecc71',
    // 國一數學練習題庫
    questions: [
      {
        // 題目敘述
        q: '計算 (-5) + (-3) × 2 的結果是多少？',
        // 四個選項
        options: ['A. -16', 'B. -11', 'C. 1', 'D. 16'],
        // 正確答案索引
        answer: 1,
        // 提示文字
        hint: '記得「先乘除後加減」！先算 (-3) × 2 = -6，再加上 -5。'
      },
      {
        // 題目敘述
        q: '若 2x + 5 = 13，則 x 的值是多少？',
        // 四個選項
        options: ['A. 3', 'B. 4', 'C. 5', 'D. 9'],
        // 正確答案索引
        answer: 1,
        // 提示文字
        hint: '先把 +5 移到等號右邊變成 -5，得到 2x = 8，再兩邊同除以 2。'
      },
      {
        q: '長方形長 8 公分、寬 3 公分，周長是多少？',
        options: ['A. 11 公分', 'B. 22 公分', 'C. 24 公分', 'D. 48 公分'],
        answer: 1,
        hint: '長方形周長是兩倍的長加寬，也就是 2 × (8 + 3)。'
      },
      {
        q: '若 3a - 2 = 10，則 a 的值是多少？',
        options: ['A. 2', 'B. 3', 'C. 4', 'D. 6'],
        answer: 2,
        hint: '先移項得到 3a = 12，再兩邊除以 3。'
      },
      {
        q: '一個正方形邊長為 5 公分，其面積是多少？',
        options: ['A. 10 平方公分', 'B. 20 平方公分', 'C. 25 平方公分', 'D. 30 平方公分'],
        answer: 2,
        hint: '正方形面積是邊長乘以邊長，即 5 × 5。'
      },
      {
        q: '計算 18 ÷ 3 + 2 × 4 的結果是多少？',
        options: ['A. 14', 'B. 12', 'C. 10', 'D. 6'],
        answer: 0,
        hint: '先算除法和乘法，再計算加法：6 + 8。'
      }
    ]
  },
  {
    // 科目屋子名稱
    name: '自然館',
    // 魔法實驗室入口的 X 座標
    x: 603,
    // 魔法實驗室入口的 Y 座標
    mapYOffset: 140,
    y: MAP_TOP + 140 * MAP_Y_SCALE,
    // 觸發詢問的感應半徑
    radius: 50,
    // 屋子標示顏色
    color: '#9b59b6',
    // 國一生物（自然）練習題庫
    questions: [
      {
        // 題目敘述
        q: '植物細胞比動物細胞多了細胞壁、葉綠體和什麼構造？',
        // 四個選項
        options: ['A. 細胞膜', 'B. 細胞核', 'C. 大型液胞', 'D. 粒線體'],
        // 正確答案索引
        answer: 2,
        // 提示文字
        hint: '這個構造是用來儲存水分與廢物的，植物的通常特別大。'
      },
      {
        // 題目敘述
        q: '細胞內的「發電廠」，負責產生能量的胞器是什麼？',
        // 四個選項
        options: ['A. 粒線體', 'B. 葉綠體', 'C. 細胞核', 'D. 細胞壁'],
        // 正確答案索引
        answer: 0,
        // 提示文字
        hint: '它能進行呼吸作用，把養分轉換成細胞需要的能量。'
      },
      {
        q: '水在標準大氣壓下沸騰時，溫度約為多少？',
        options: ['A. 0°C', 'B. 50°C', 'C. 100°C', 'D. 150°C'],
        answer: 2,
        hint: '水的沸點比人體體溫高很多，常見答案是攝氏一百度。'
      },
      {
        q: '植物進行光合作用主要需要水、二氧化碳和什麼？',
        options: ['A. 光能', 'B. 氧氣', 'C. 黑暗', 'D. 食鹽'],
        answer: 0,
        hint: '葉綠體利用太陽光提供的能量合成養分。'
      },
      {
        q: '人體的血液從心臟送往全身，主要靠哪個系統運送？',
        options: ['A. 呼吸系統', 'B. 消化系統', 'C.循環系統', 'D. 排泄系統'],
        answer: 2,
        hint: '心臟、血管與血液共同組成負責運送物質的系統。'
      },
      {
        q: '固體加熱後變成液體，這種變化稱為什麼？',
        options: ['A. 凝固', 'B. 蒸發', 'C. 昇華', 'D. 熔化'],
        answer: 3,
        hint: '冰加熱融成水，就是固體變成液體的熔化現象。'
      }
    ]
  },
  {
    // 科目屋子名稱
    name: '社會館',
    // 神秘教室入口的 X 座標
    x: 546,
    // 神秘教室入口的 Y 座標
    mapYOffset: 225,
    y: MAP_TOP + 225 * MAP_Y_SCALE,
    // 觸發詢問的感應半徑
    radius: 50,
    // 屋子標示顏色
    color: '#f39c12',
    // 國一社會（地理/歷史）練習題庫
    questions: [
      {
        // 題目敘述
        q: '通過臺灣嘉義和花蓮的哪一條重要緯線，是熱帶與副熱帶的分界？',
        // 四個選項
        options: ['A. 赤道', 'B. 北回歸線', 'C. 南回歸線', 'D. 本初經線'],
        // 正確答案索引
        answer: 1,
        // 提示文字
        hint: '它的緯度大約是北緯 23.5 度，在嘉義水上設有標誌塔。'
      },
      {
        // 題目敘述
        q: '臺灣目前發現最早的史前文化（使用打製石器、已知用火）是？',
        // 四個選項
        options: ['A. 卑南文化', 'B. 十三行文化', 'C. 長濱文化', 'D. 圓山文化'],
        // 正確答案索引
        answer: 2,
        // 提示文字
        hint: '它位於臺東縣的八仙洞，屬於舊石器時代晚期。'
      },
      {
        q: '臺灣位於哪一個洲？',
        options: ['A. 亞洲', 'B. 歐洲', 'C. 非洲', 'D. 南美洲'],
        answer: 0,
        hint: '臺灣位於東亞，和日本、韓國等地同屬一個洲。'
      },
      {
        q: '臺灣最高的山是哪座？',
        options: ['A. 玉山', 'B. 阿里山', 'C. 大屯山', 'D. 合歡山'],
        answer: 0,
        hint: '玉山的高度超過三千八百公尺，是臺灣最高峰。'
      },
      {
        q: '地圖上的等高線愈密集，表示地形通常？',
        options: ['A. 愈平坦', 'B. 愈陡峭', 'C. 愈炎熱', 'D. 愈乾燥'],
        answer: 1,
        hint: '等高線彼此距離愈近，高度變化愈快，坡度愈陡。'
      },
      {
        q: '目前臺灣的國定假日中，慶祝兒童權利的節日是？',
        options: ['A. 兒童節', 'B. 清明節', 'C. 中秋節', 'D. 端午節'],
        answer: 0,
        hint: '每年四月四日是兒童節。'
      }
    ]
  },
  {
    // 科目屋子名稱
    name: '藝術館',
    // 魔法花園入口的 X 座標
    x: 216,
    // 魔法花園入口的 Y 座標
    mapYOffset: 315,
    y: MAP_TOP + 315 * MAP_Y_SCALE,
    // 觸發詢問的感應半徑
    radius: 50,
    // 屋子標示顏色
    color: '#d35400',
    // 國一藝術練習題庫
    questions: [
      {
        // 題目敘述
        q: '繪畫中，紅色和黃色混合後通常會得到什麼顏色？',
        // 四個選項
        options: ['A. 綠色', 'B. 紫色', 'C. 橙色', 'D. 藍色'],
        // 正確答案索引
        answer: 2,
        // 提示文字
        hint: '紅、黃、藍是常見的色彩基礎色，紅色加黃色會變成暖色。'
      },
      {
        // 題目敘述
        q: '一幅畫中，最能吸引觀者注意的部分稱為什麼？',
        // 四個選項
        options: ['A. 主題或焦點', 'B. 紙張邊緣', 'C. 背面', 'D. 畫框背板'],
        // 正確答案索引
        answer: 0,
        // 提示文字
        hint: '想想看，畫家最希望觀者先看到作品中的哪個部分。'
      },
      {
        q: '繪畫中運用明暗變化，常用來表現物體的什麼效果？',
        options: ['A. 立體感', 'B. 聲音大小', 'C. 氣味', 'D. 重量數字'],
        answer: 0,
        hint: '光線照射物體會形成亮部與暗部，幫助觀者看出形體。'
      },
      {
        q: '版畫製作時，先將圖案雕刻在版面，最後藉由什麼方式轉印？',
        options: ['A. 壓印', 'B. 烘烤', 'C. 浸泡', 'D. 燃燒'],
        answer: 0,
        hint: '版畫是將版面塗墨後，用壓印方式把圖案轉到紙上。'
      },
      {
        q: '音樂中表示速度快慢的是哪個元素？',
        options: ['A. 節奏', 'B. 速度', 'C. 音色', 'D. 力度'],
        answer: 1,
        hint: '速率快慢由速度或速度記號表示。'
      },
      {
        q: '下列哪一項屬於美術作品的基本要素？',
        options: ['A. 點、線、面', 'B. 身高、體重', 'C. 日期、時刻', 'D. 成分、價格'],
        answer: 0,
        hint: '點、線、面是構成圖像與造型的重要元素。'
      }
    ]
  },
  {
    // 科目屋子名稱
    name: '體育館',
    // 魔法訓練場入口的 X 座標
    x: 656,
    // 魔法訓練場入口的 Y 座標
    mapYOffset: 255,
    y: MAP_TOP + 255 * MAP_Y_SCALE,
    // 觸發詢問的感應半徑
    radius: 50,
    // 屋子標示顏色
    color: '#16a085',
    // 國一健康與體育練習題庫
    questions: [
      {
        // 題目敘述
        q: '運動前做暖身操，最主要的目的是什麼？',
        // 四個選項
        options: ['A. 讓身體準備活動', 'B. 立刻感到疲累', 'C. 取代喝水', 'D. 減少睡眠'],
        // 正確答案索引
        answer: 0,
        // 提示文字
        hint: '暖身能讓肌肉和關節逐漸進入運動狀態。'
      },
      {
        // 題目敘述
        q: '長時間運動流汗後，應適時補充什麼？',
        // 四個選項
        options: ['A. 清水', 'B. 糖果', 'C. 油炸食物', 'D. 不用補充'],
        // 正確答案索引
        answer: 0,
        // 提示文字
        hint: '身體流汗會失去水分，記得少量多次補充水分。'
      },
      {
        q: '籃球比賽中，投進三分線外的球得幾分？',
        options: ['A. 1 分', 'B. 2 分', 'C. 3 分', 'D. 4 分'],
        answer: 2,
        hint: '得分名稱已提示答案：三分線外投進可得三分。'
      },
      {
        q: '跳繩活動主要可以鍛鍊哪種能力？',
        options: ['A. 手眼協調與心肺耐力', 'B. 僅僅表演口才', 'C. 視力數字', 'D. 食物保存'],
        answer: 0,
        hint: '跳繩需要節奏、協調，也能讓心肺持續工作。'
      },
      {
        q: '運動時應穿著哪類鞋子較安全？',
        options: ['A. 合適且具防滑效果的運動鞋', 'B. 高跟鞋', 'C. 超大拖鞋', 'D. 光滑皮鞋'],
        answer: 0,
        hint: '合腳、有抓地力的鞋能降低滑倒與扭傷風險。'
      },
      {
        q: '長跑後若感到劇烈胸痛或呼吸困難，應先怎麼做？',
        options: ['A. 停止活動並尋求成人協助', 'B. 加快衝刺', 'C. 再跑一圈', 'D. 不告訴任何人'],
        answer: 0,
        hint: '身體出現危險警訊時，應立即停止並找成人或醫護協助。'
      }
    ]
  },
  {
    // 科目屋子名稱
    name: '生活科技館',
    // 地下密室入口的 X 座標
    x: 603,
    // 地下密室入口的 Y 座標
    mapYOffset: 357,
    y: MAP_TOP + 357 * MAP_Y_SCALE,
    // 觸發詢問的感應半徑
    radius: 50,
    // 屋子標示顏色
    color: '#34495e',
    // 國一生活科技練習題庫
    questions: [
      {
        // 題目敘述
        q: '設計產品時，先了解使用者遇到的問題，屬於哪一個步驟？',
        // 四個選項
        options: ['A. 發現與定義問題', 'B. 直接丟棄作品', 'C. 裝飾成品', 'D. 完全不測試'],
        // 正確答案索引
        answer: 0,
        // 提示文字
        hint: '開始設計前，先弄清楚要解決的需求與問題。'
      },
      {
        // 題目敘述
        q: '製作模型後進行測試，最主要是為了什麼？',
        // 四個選項
        options: ['A. 找出問題並改良', 'B. 讓模型變重', 'C. 避免觀察', 'D. 不再修改'],
        // 正確答案索引
        answer: 0,
        // 提示文字
        hint: '測試可以檢查設計是否符合需求，並發現需要改善的地方。'
      },
      {
        q: '不使用剪刀時，哪個做法最安全？',
        options: ['A. 將剪刀闔上並放回固定位置', 'B. 揮舞剪刀玩耍', 'C. 將剪刀尖端朝向自己', 'D. 把剪刀放在桌邊'],
        answer: 0,
        hint: '工具使用完畢應收妥，避免刀口外露或掉落造成受傷。'
      },
      {
        q: '使用繪圖軟體進行設計時，保存檔案最主要是為了什麼？',
        options: ['A. 留存成果並方便修改', 'B. 刪除所有內容', 'C. 停止電腦運作', 'D. 增加紙張浪費'],
        answer: 0,
        hint: '保存檔案可以保留作品，也能在下次繼續編輯。'
      },
      {
        q: '製作科技作品時，量測尺寸應使用哪種工具較適合？',
        options: ['A. 卡尺或尺', 'B. 鬧鐘', 'C. 電風扇', 'D. 湯匙'],
        answer: 0,
        hint: '尺或卡尺是用來測量長度與厚度的工具。'
      },
      {
        q: '作品測試失敗時，最合理的下一步是什麼？',
        options: ['A. 分析原因並改良設計', 'B. 放棄紀錄', 'C. 誇大成品效果', 'D. 不再檢查'],
        answer: 0,
        hint: '失敗能提供改善線索，應找出問題並修正後再次測試。'
      }
    ]
  }
];

// p5.js 預先載入圖片資源的函式
function preload() {
  // 載入地圖圖片（1張）
  mapImg = loadImage('1/map/magic_academy_map_1917x917.png');
  spell1Sound = loadSound('1/sound/spell1.mp3');
  spell2Sound = loadSound('1/sound/spell2.mp3');
  // 載入正面圖片（寬134、高200，向下移動時會調整顯示尺寸為134x163）
  frontImg = loadImage('1/front/front.png');
  // 載入魔法藥水圖示
  magicPotionImg = loadImage('1/other/magic.png');
  // 載入待機圖片（1/stop 內的1張圖片，寬134、高163）
  stopImg = loadImage('1/stop/cropped-image (2).png');
  // 使用迴圈載入向右行走的4張圖片（1/walk2 內）
  for (let i = 1; i <= 4; i++) {
    // 將每一張 walk2 圖片依序放入陣列
    let walkImageNames = ['walk2.png', 'walk2 (2).png', 'walk2 (3).png', 'walk2 (4).png'];
    walkRightImgs.push(loadImage('1/walk2/' + walkImageNames[i - 1]));
  }
  // 使用迴圈載入向上行走的2張圖片（1/up 內）
  for (let i = 1; i <= 2; i++) {
    // 將每一張 up 圖片依序放入陣列
    let upImageNames = ['up (1).png', 'up (2).png'];
    walkUpImgs.push(loadImage('1/up/' + upImageNames[i - 1]));
  }
  let peopleImageNames = [
    '01_witch_girl.png', '02_wizard_boy.png', '03_library_scholar.png',
    '04_magical_cat.png', '05_guardian_owl.png', '06_fairy.png',
    '07_mysterious_hooded.png', '08_potion_girl.png', '09_alchemist_boy.png',
    '10_quill_scholar.png', '11_adventurer.png', '12_musician.png',
    '13_plant_healer.png', '14_map_explorer.png'
  ];
  for (let imageName of peopleImageNames) {
    peopleSprites.push(loadImage('1/people/' + imageName));
  }
}

// p5.js 初始化設定函式（只會執行一次）
function setup() {
  // 建立填滿瀏覽器視窗的遊戲畫布
  let gameCanvas = createCanvas(windowWidth, windowHeight);
  gameCanvas.elt.style.position = 'fixed';
  gameCanvas.elt.style.left = '0';
  gameCanvas.elt.style.top = '0';
  updateMapLayout();
  // 設定圖片繪製基準點為中心，方便水平翻轉與座標對齊
  imageMode(CENTER);
  // 設定文字對齊方式為水平置中、垂直置中
  textAlign(CENTER, CENTER);
  // 設定預設字體大小
  textSize(18);
}

// 依視窗尺寸調整地圖及其上的學院、角色位置。
function updateMapLayout() {
  if (!width || !height) return;

  let playerMapPosition = Number.isFinite(playerY) && Number.isFinite(MAP_TOP) && MAP_HEIGHT > 0
    ? (playerY - MAP_TOP) / MAP_HEIGHT
    : 0.81;
  let scaleX = width / GAME_WIDTH;
  let scaleY = height / GAME_HEIGHT;

  MAP_HEIGHT = GAME_WIDTH * (scaleX / scaleY) * MAP_IMAGE_HEIGHT / MAP_IMAGE_WIDTH;
  MAP_TOP = (GAME_HEIGHT - MAP_HEIGHT) / 2;
  MAP_Y_SCALE = MAP_HEIGHT / (GAME_WIDTH * 9 / 16);

  for (let house of houses) {
    house.y = MAP_TOP + house.mapYOffset * MAP_Y_SCALE;
  }
  playerY = MAP_TOP + playerMapPosition * MAP_HEIGHT;
}

// 初始化音訊系統。瀏覽器規定音訊只能在使用者操作後啟動。
function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioContext.createGain();
    masterGain.gain.value = audioMuted ? 0 : 0.45;
    masterGain.connect(audioContext.destination);
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  if (!bgmStarted) {
    bgmStarted = true;
    playBgmNote();
    bgmInterval = setInterval(playBgmNote, 620);
  }
}

// 撥放一個短音（頻率單位為 Hz）。
function playTone(frequency, duration, type = 'sine', delay = 0, volume = 0.16) {
  if (!audioContext || audioMuted) return;

  let startTime = audioContext.currentTime + delay;
  let oscillator = audioContext.createOscillator();
  let gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

// 幻想感背景旋律，循環播放。
function playBgmNote() {
  if (!audioContext || audioMuted) return;

  const melody = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23];
  const bass = [130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 146.83, 146.83];
  let i = bgmStep % melody.length;

  playTone(melody[i], 0.48, 'triangle', 0, 0.11);
  playTone(bass[i], 0.58, 'sine', 0, 0.075);
  bgmStep++;
}

// 播放指定的魔法音效檔案。
function playSpellSound(sound) {
  initAudio();
  if (audioMuted || !sound) return;
  if (sound.isPlaying()) {
    sound.stop();
  }
  sound.setVolume(0.45);
  sound.play();
}

// 收集一瓶藥水時播放 spell1 音效。
function playPotionSound() {
  playSpellSound(spell1Sound);
}

// 收集三瓶藥水並闖關成功時播放 spell2 音效。
function playCelebrationSound() {
  playSpellSound(spell2Sound);
}

// 答對或答錯時使用不同的音效組合。
function playAnswerSound(correct) {
  if (correct) {
    playTone(523.25, 0.18, 'sine', 0, 0.18);
    playTone(659.25, 0.18, 'sine', 0.12, 0.18);
    playTone(783.99, 0.28, 'sine', 0.24, 0.20);
  } else {
    playTone(196.00, 0.20, 'triangle', 0, 0.16);
    playTone(174.61, 0.32, 'triangle', 0.16, 0.16);
  }
}

// p5.js 主迴圈繪製函式（每秒約執行60次）
function draw() {
  // 以地圖天空色填滿畫布背景
  background(105, 177, 235);
  // 儲存畫布狀態以套用全螢幕遊戲座標縮放
  push();
  // 將原始遊戲座標縮放至目前視窗尺寸
  scale(width / GAME_WIDTH, height / GAME_HEIGHT);
  // 依地圖原始比例顯示，並將地圖垂直置中
  image(mapImg, GAME_WIDTH / 2, MAP_TOP + MAP_HEIGHT / 2, GAME_WIDTH, MAP_HEIGHT);

  // 如果遊戲處於地圖探索狀態，才允許角色移動並偵測屋子
  if (gameState === 'map') {
    // 呼叫角色移動函式
    movePlayer();
    // 呼叫偵測是否靠近屋子的函式
    checkNearHouse();
  }

  // 繪製角色（包含待機、上下左右動畫與翻轉）
  drawPlayer();

  if (gameState === 'intro') {
    drawIntroBoard();
  }

  // 如果處於「詢問是否進入屋子」狀態
  if (gameState === 'ask') {
    // 繪製詢問進入屋子的對話視窗
    drawAskDialog();
  }

  // 如果處於「問答題」狀態
  if (gameState === 'quiz') {
    // 繪製國一問答遊戲介面
    drawQuizUI();
  }
  if (gameState === 'reward') {
    drawRewardUI();
  }
  if (gameState === 'victory') {
    drawVictoryUI();
  }
  if (confettiActive) {
    drawConfetti();
  }
  if (gameState !== 'intro') {
    // 繪製右上角魔法藥水數量
    drawPotionCounter();
    // 繪製音樂與音效開關
    drawAudioButton();
  }
  // 還原畫布縮放狀態
  pop();
}

// 繪製音訊開關按鈕。
function drawAudioButton() {
  push();
  let horizontalScale = (height / GAME_HEIGHT) / (width / GAME_WIDTH);
  translate(766, 110);
  scale(horizontalScale, 1);
  translate(-766, -110);
  noStroke();
  fill(44, 62, 80, 220);
  rect(749, 93, 34, 34, 8);
  fill(255);
  beginShape();
  vertex(751, 103);
  vertex(759, 103);
  vertex(769, 96);
  vertex(769, 124);
  vertex(759, 117);
  vertex(751, 117);
  endShape(CLOSE);

  noFill();
  stroke(255);
  strokeWeight(2);
  if (audioMuted) {
    line(772, 100, 782, 120);
    line(782, 100, 772, 120);
  } else {
    arc(765, 110, 18, 18, -PI / 3, PI / 3);
    arc(765, 110, 30, 30, -PI / 3, PI / 3);
  }
  pop();
}

// 繪製右上角藥水圖示與收集數量。
function drawPotionCounter() {
  push();
  noStroke();
  fill(44, 62, 80, 220);
  rect(674, 10, 116, 48, 8);
  push();
  translate(700, 34);
  scale((height / GAME_HEIGHT) / (width / GAME_WIDTH), 1);
  image(magicPotionImg, 0, 0, 40, 40);
  pop();
  fill(255);
  textSize(24);
  text(potionCount + '/3', 758, 34);
  pop();
}

// 對話視窗以等比例呈現，避免全螢幕縮放造成變形。
function applyUiAspectCorrection() {
  let horizontalScale = (height / GAME_HEIGHT) / (width / GAME_WIDTH);
  translate(GAME_WIDTH / 2, GAME_HEIGHT / 2);
  scale(horizontalScale, 1);
  translate(-GAME_WIDTH / 2, -GAME_HEIGHT / 2);
}

// 遊戲開始前以黑板介紹玩法。
function drawIntroBoard() {
  push();
  noStroke();
  fill(0, 0, 0, 170);
  rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  applyUiAspectCorrection();

  fill(105, 72, 43);
  rect(72, 35, 656, 530, 18);
  fill(35, 82, 58);
  rect(88, 51, 624, 498, 12);

  textAlign(CENTER, CENTER);
  fill(255, 244, 194);
  textSize(30);
  text('魔法學院冒險規則', GAME_WIDTH / 2, 100);

  textAlign(LEFT, CENTER);
  fill(255);
  textSize(18);
  text('方向鍵：移動角色', 135, 150);
  text('靠近學院後按 Y 或 Enter 進入', 135, 188);
  text('每個學院有三題，請依序作答；答對後自動進入下一題。', 135, 226);
  text('答錯可以重選；需要提示時，點擊精靈查看提示。', 135, 264);
  text('再次進入學院會遇到不同題目。', 135, 302);
  text('完成學院三題可獲得一瓶藥水，每個學院最多一瓶。', 135, 340);
  text('收集三瓶魔法藥水即可闖關成功。', 135, 378);

  noStroke();
  fill(235, 190, 83);
  rect(290, 430, 220, 58, 12);
  fill(40, 55, 42);
  textAlign(CENTER, CENTER);
  textSize(22);
  text('開始遊戲', 400, 459);
  pop();
}

// 繪製獲得魔法藥水後的恭喜視窗。
function drawRewardUI() {
  push();
  noStroke();
  fill(0, 0, 0, 170);
  rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  applyUiAspectCorrection();

  fill(44, 62, 80);
  stroke(241, 196, 15);
  strokeWeight(4);
  rect(150, 165, 500, 270, 20);
  noStroke();
  fill(255, 230, 120);
  textSize(32);
  text('恭喜獲得魔法藥水！', GAME_WIDTH / 2, 220);
  fill(255);
  textSize(22);
  text('完成「' + activeHouse.name + '」的三道題目！', GAME_WIDTH / 2, 275);
  text('目前已收集 ' + potionCount + ' / 3 瓶', GAME_WIDTH / 2, 325);
  fill(235, 190, 83);
  rect(300, 365, 200, 52, 10);
  fill(40, 55, 42);
  textSize(20);
  text('繼續探索', GAME_WIDTH / 2, 391);
  pop();
}

// 啟動一次彩帶灑落動畫。
function startConfetti() {
  const colors = ['#f1c40f', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6'];
  confettiParticles = [];
  for (let i = 0; i < 100; i++) {
    confettiParticles.push({
      x: random(GAME_WIDTH),
      y: random(-220, -10),
      speedX: random(-1.5, 1.5),
      speedY: random(1.5, 4.5),
      rotation: random(TWO_PI),
      rotationSpeed: random(-0.12, 0.12),
      width: random(5, 10),
      height: random(4, 8),
      color: random(colors)
    });
  }
  confettiActive = true;
}

// 更新並繪製彩帶粒子。
function drawConfetti() {
  let remainingParticles = [];
  noStroke();
  for (let particle of confettiParticles) {
    particle.x += particle.speedX;
    particle.y += particle.speedY;
    particle.speedY += 0.025;
    particle.rotation += particle.rotationSpeed;
    if (particle.y < GAME_HEIGHT + 12) {
      remainingParticles.push(particle);
      push();
      translate(particle.x, particle.y);
      rotate(particle.rotation);
      fill(particle.color);
      rect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
      pop();
    }
  }
  confettiParticles = remainingParticles;
  confettiActive = confettiParticles.length > 0;
}

// 記錄作答結果，並保存錯題詳解。
function recordAnswer(subjectName, questionObj, selectedIndex, isCorrect) {
  let recordKey = subjectName + '|' + questionObj.q;
  let record = answerRecords.find(item => item.key === recordKey);

  if (!record) {
    record = {
      key: recordKey,
      subject: subjectName,
      question: questionObj.q,
      selectedIndex: selectedIndex,
      selectedText: questionObj.options[selectedIndex],
      correctIndex: questionObj.answer,
      correctText: questionObj.options[questionObj.answer],
      isCorrect: isCorrect,
      explanation: questionObj.hint
    };
    answerRecords.push(record);
  } else if (isCorrect) {
    record.isCorrect = true;
  }

  if (!isCorrect) {
    record.isCorrect = false;
    let wrongRecord = wrongAnswerRecords.find(item => item.key === recordKey);
    if (!wrongRecord) {
      wrongAnswerRecords.push({
        key: recordKey,
        subject: subjectName,
        question: questionObj.q,
        selectedText: questionObj.options[selectedIndex],
        correctText: questionObj.options[questionObj.answer],
        explanation: questionObj.hint
      });
    } else {
      wrongRecord.selectedText = questionObj.options[selectedIndex];
    }
  }
}

// 繪製收集三瓶藥水後的勝利畫面。
function drawVictoryUI() {
  push();
  noStroke();
  fill(0, 0, 0, 175);
  rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  applyUiAspectCorrection();

  // 外層金色光暈
  for (let i = 5; i > 0; i--) {
    noFill();
    stroke(255, 215, 90, 18 * i);
    strokeWeight(i * 3);
    rect(67 - i * 2, 52 - i * 2, 666 + i * 4, 510 + i * 4, 28);
  }

  // 深紫色魔法卷軸面板，使用多層色塊模擬華麗漸層
  noStroke();
  fill(26, 18, 72);
  rect(70, 55, 660, 500, 24);
  fill(48, 30, 112, 230);
  rect(82, 67, 636, 476, 18);
  fill(86, 52, 150, 100);
  rect(94, 79, 612, 452, 14);

  // 金色內框與角落裝飾
  noFill();
  stroke(255, 215, 90);
  strokeWeight(3);
  rect(100, 85, 600, 440, 12);
  stroke(180, 150, 255);
  strokeWeight(1);
  rect(108, 93, 584, 424, 10);

  noStroke();
  drawVictoryCorner(112, 97, 1);
  drawVictoryCorner(688, 97, -1);
  drawVictoryCorner(112, 513, 1);
  drawVictoryCorner(688, 513, -1);

  // 閃爍星星裝飾
  let twinkle = 170 + 85 * sin(frameCount * 0.08);
  for (let i = 0; i < 12; i++) {
    let angle = i * TWO_PI / 12 + frameCount * 0.008;
    let x = 400 + cos(angle) * (300 - (i % 3) * 12);
    let y = 286 + sin(angle) * 190;
    fill(255, 220, 120, twinkle);
    drawVictoryStar(x, y, 4 + (i % 2), 1.7);
  }

  // 中央魔法徽章
  fill(255, 215, 90, 35);
  ellipse(400, 112, 150, 150);
  fill(45, 27, 104);
  stroke(255, 215, 90);
  strokeWeight(5);
  ellipse(400, 112, 104, 104);
  noStroke();
  fill(255, 239, 158);
  drawVictoryStar(400, 112, 34, 15);

  fill(255, 239, 158);
  textAlign(CENTER, CENTER);
  textSize(38);
  text('闖關成功！', GAME_WIDTH / 2, 173);
  fill(255);
  textSize(21);
  text('恭喜獲得第三瓶魔法藥水', GAME_WIDTH / 2, 205);

  if (victoryView === 'summary') {
    let correctCount = answerRecords.filter(record => record.isCorrect).length;
    textSize(18);
    let stats = [
      ['作答', answerRecords.length + ' 題', 170],
      ['答對', correctCount + ' 題', 400],
      ['做錯', wrongAnswerRecords.length + ' 題', 630]
    ];
    for (let stat of stats) {
      fill(255, 255, 255, 18);
      stroke(255, 215, 90, 150);
      strokeWeight(1);
      rect(stat[2] - 95, 235, 190, 78, 14);
      noStroke();
      fill(255, 215, 90);
      textSize(15);
      text(stat[0], stat[2], 258);
      fill(255);
      textSize(23);
      text(stat[1], stat[2], 292);
    }

    drawVictoryButton(155, 350, 220, 58, '#4a78d0', '查看作答紀錄');
    drawVictoryButton(425, 350, 220, 58, '#c84a70', '查看錯題詳解');
    drawVictoryButton(290, 445, 220, 58, '#f2c64d', '重新開始', true);
  } else if (victoryView === 'records') {
    drawVictoryRecordList(false);
  } else if (victoryView === 'wrong') {
    drawVictoryRecordList(true);
  }
  pop();
}

// 繪製勝利畫面的華麗角落裝飾。
function drawVictoryCorner(x, y, direction) {
  push();
  translate(x, y);
  scale(direction, 1);
  noFill();
  stroke(255, 215, 90);
  strokeWeight(3);
  line(0, 0, 42, 0);
  line(0, 0, 0, 42);
  fill(255, 215, 90);
  noStroke();
  ellipse(0, 0, 10, 10);
  pop();
}

// 繪製勝利徽章與星星裝飾。
function drawVictoryStar(x, y, outerRadius, innerRadius) {
  beginShape();
  for (let i = 0; i < 10; i++) {
    let angle = -PI / 2 + i * PI / 5;
    let radius = i % 2 === 0 ? outerRadius : innerRadius;
    vertex(x + cos(angle) * radius, y + sin(angle) * radius);
  }
  endShape(CLOSE);
}

// 繪製勝利面板按鈕。
function drawVictoryButton(x, y, widthValue, heightValue, colorValue, label, darkText = false) {
  noStroke();
  fill(255, 255, 255, 35);
  rect(x - 5, y - 5, widthValue + 10, heightValue + 10, 16);
  fill(colorValue);
  rect(x, y, widthValue, heightValue, 12);
  stroke(255, 255, 255, 130);
  strokeWeight(1);
  noFill();
  rect(x + 5, y + 5, widthValue - 10, heightValue - 10, 8);
  noStroke();
  fill(darkText ? '#34245d' : '#ffffff');
  textAlign(CENTER, CENTER);
  textSize(18);
  text(label, x + widthValue / 2, y + heightValue / 2);
}

// 顯示闖關後的作答紀錄或錯題詳解。
function drawVictoryRecordList(showWrongOnly) {
  let records = showWrongOnly ? wrongAnswerRecords : answerRecords;
  let pageSize = 4;
  let pageCount = Math.max(1, Math.ceil(records.length / pageSize));
  victoryPage = constrain(victoryPage, 0, pageCount - 1);

  textAlign(CENTER, TOP);
  fill(255);
  textSize(20);
  text(showWrongOnly ? '錯題詳解' : '作答紀錄', 400, 185);

  if (records.length === 0) {
    textSize(18);
    fill(46, 204, 113);
    text(showWrongOnly ? '太棒了，沒有做錯題目！' : '尚無作答紀錄', 400, 260);
  } else {
    let start = victoryPage * pageSize;
    let end = Math.min(start + pageSize, records.length);
    for (let i = start; i < end; i++) {
      let record = records[i];
      let y = 220 + (i - start) * 70;
      textAlign(LEFT, TOP);
      fill(255);
      textSize(14);
      text(record.subject + '：' + record.question, 110, y, 580, 28);

      if (showWrongOnly) {
        fill(255, 180, 180);
        text('你選：' + record.selectedText, 110, y + 30);
        fill(180, 255, 180);
        text('正確：' + record.correctText, 350, y + 30);
        fill(241, 196, 15);
        text('詳解：' + record.explanation, 110, y + 48, 580, 22);
      } else {
        fill(record.isCorrect ? '#2ecc71' : '#ff7675');
        text(record.isCorrect ? '答對' : '曾答錯後答對', 110, y + 34);
        text('正確答案：' + record.correctText, 220, y + 34);
      }
    }
  }

  textAlign(CENTER, CENTER);
  fill(52, 152, 219);
  rect(110, 505, 120, 38, 8);
  fill(231, 76, 60);
  rect(570, 505, 120, 38, 8);
  fill(235, 190, 83);
  rect(340, 505, 120, 38, 8);
  fill(255);
  textSize(16);
  text(victoryPage + 1 + '/' + pageCount, 400, 524);
  text('上一頁', 170, 524);
  text('下一頁', 630, 524);
  fill(40, 55, 42);
  text('返回', 400, 524);
  textAlign(CENTER, CENTER);
}

// 視窗尺寸改變時讓畫布與地圖重新填滿視窗。
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateMapLayout();
}

// 繪製地圖上每個屋子的名稱標示
function drawHouseLabels() {
  // 走訪所有屋子物件
  for (let h of houses) {
    // 儲存目前的繪圖樣式設定
    push();
    // 移除邊框線條
    noStroke();
    // 設定半透明黑色圓角背景框
    fill(0, 0, 0, 150);
    // 繪製科目名稱底框
    rect(h.x - 45, h.y - 60, 90, 28, 8);
    // 設定文字顏色為白色
    fill(255);
    // 設定文字大小為 15
    textSize(15);
    // 在屋子上方顯示科目名稱
    text(h.name, h.x, h.y - 46);
    // 還原繪圖樣式設定
    pop();
  }
}

// 處理鍵盤上下左右移動角色與切換狀態
function movePlayer() {
  // 宣告變數記錄角色這一個影格是否有移動
  let isMoving = false;

  // 如果按下鍵盤右鍵
  if (keyIsDown(RIGHT_ARROW)) {
    // 角色 X 座標往右增加
    playerX += playerSpeed;
    // 將角色狀態設為向右移動
    playerState = 'right';
    // 標記正在移動
    isMoving = true;
  }
  // 否則如果按下鍵盤左鍵
  else if (keyIsDown(LEFT_ARROW)) {
    // 角色 X 座標往左減少
    playerX -= playerSpeed;
    // 將角色狀態設為向左移動
    playerState = 'left';
    // 標記正在移動
    isMoving = true;
  }
  // 否則如果按下鍵盤上鍵
  else if (keyIsDown(UP_ARROW)) {
    // 角色 Y 座標往上減少
    playerY -= playerSpeed;
    // 將角色狀態設為向上移動
    playerState = 'up';
    // 標記正在移動
    isMoving = true;
  }
  // 否則如果按下鍵盤下鍵
  else if (keyIsDown(DOWN_ARROW)) {
    // 角色 Y 座標往下增加
    playerY += playerSpeed;
    // 將角色狀態設為向下移動
    playerState = 'down';
    // 標記正在移動
    isMoving = true;
  }

  // 限制角色不要走出畫布邊界（保留半個角色寬高）
  playerX = constrain(playerX, PLAYER_WIDTH / 2, GAME_WIDTH - PLAYER_WIDTH / 2);
  // 限制角色不要走出畫布上下邊界
  playerY = constrain(playerY, MAP_TOP + PLAYER_HEIGHT / 2, MAP_TOP + MAP_HEIGHT - PLAYER_HEIGHT / 2);

  // 如果角色正在移動
  if (isMoving) {
    // 增加動畫計時器
    animTimer++;
    // 每 8 個影格切換下一張動畫圖
    if (animTimer >= 8) {
      // 重置計時器
      animTimer = 0;
      // 動畫幀數加一
      animFrame++;
    }
  } else {
    // 若沒有按任何方向鍵，角色切換回待機狀態
    playerState = 'stop';
    // 重置動畫幀索引為 0
    animFrame = 0;
  }
}

// 繪製角色圖片（依狀態切換對應圖片與尺寸）
function drawPlayer() {
  // 儲存目前的畫布轉換狀態
  push();
  // 將畫布原點移動到角色的目前座標
  translate(playerX, playerY);
  // 抵銷全螢幕畫布的橫向縮放，避免角色變形
  scale((height / GAME_HEIGHT) / (width / GAME_WIDTH), 1);

  // 如果狀態是向右移動（使用 1/walk2 的 4 張圖）
  if (playerState === 'right') {
    // 取得目前對應的圖片索引（0到3循環）
    let idx = animFrame % walkRightImgs.length;
    // 繪製向右走圖片
    drawPlayerSprite(walkRightImgs[idx]);
  }
  // 如果狀態是向左移動（使用 1/walk2 的 4 張圖做水平翻轉）
  else if (playerState === 'left') {
    // 取得目前對應的圖片索引（0到3循環）
    let idx = animFrame % walkRightImgs.length;
    // 將畫布水平翻轉（X軸乘以-1）
    scale(-1, 1);
    // 繪製翻轉後的向左走圖片
    drawPlayerSprite(walkRightImgs[idx]);
  }
  // 如果狀態是向上移動（使用 1/up 的 2 張圖）
  else if (playerState === 'up') {
    // 取得目前對應的圖片索引（0到1循環）
    let idx = animFrame % walkUpImgs.length;
    // 繪製向上走圖片
    drawPlayerSprite(walkUpImgs[idx]);
  }
  // 如果狀態是向下移動（使用 1/front 的 1 張圖）
  else if (playerState === 'down') {
    // 繪製正面往下走圖片
    drawPlayerSprite(frontImg);
  }
  // 其他情況皆為待機狀態（使用 1/stop 的 1 張圖）
  else {
    // 繪製待機圖片
    drawPlayerSprite(stopImg);
  }

  // 還原畫布轉換狀態
  pop();
}

// 將角色動畫圖片等比例縮放至角色顯示範圍內。
function drawPlayerSprite(sprite) {
  let spriteScale = Math.min(PLAYER_WIDTH / sprite.width, PLAYER_HEIGHT / sprite.height);
  image(sprite, 0, 0, sprite.width * spriteScale, sprite.height * spriteScale);
}

// 偵測角色是否移動到某間屋子前面
function checkNearHouse() {
  // 宣告變數記錄目前是否在某間屋子範圍內
  let nearAny = false;

  // 走訪每一間屋子
  for (let h of houses) {
    // 計算角色與屋子中心的距離
    let d = dist(playerX, playerY, h.x, h.y);
    // 如果距離小於感應半徑
    if (d < h.radius) {
      // 標記在屋子範圍內
      nearAny = true;
      // 如果這間屋子不是剛剛才拒絕進入的那一間
      if (declinedHouse !== h) {
        // 設定目前選中的屋子
        activeHouse = h;
        // 切換遊戲狀態為「詢問是否進入」
        gameState = 'ask';
        // 角色停下改為待機姿勢
        playerState = 'stop';
        // 跳出迴圈
        break;
      }
    }
  }

  // 如果角色已經離開所有屋子的感應範圍
  if (!nearAny) {
    // 清除拒絕進入的紀錄，下次再走近時會重新詢問
    declinedHouse = null;
  }
}

// 繪製「是否進入屋子」的詢問對話框
function drawAskDialog() {
  // 儲存繪圖設定
  push();
  // 繪製半透明全螢幕遮罩
  fill(0, 0, 0, 120);
  // 移除邊框
  noStroke();
  // 填滿整個畫面
  rect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  applyUiAspectCorrection();

  // 繪製白色對話框主體
  fill(255);
  // 設定深灰色邊框
  stroke(50);
  // 設定邊框粗細
  strokeWeight(3);
  // 繪製圓角矩形視窗
  rect(200, 200, 400, 200, 16);

  // 移除邊框繪製文字
  noStroke();
  // 設定文字顏色為深灰
  fill(30);
  // 設定標題字體大小
  textSize(24);
  // 顯示詢問訊息
  text('是否進入「' + activeHouse.name + '」？', 400, 260);
  fill(46, 204, 113);
  rect(250, 315, 120, 48, 10);
  fill(255);
  textSize(20);
  text('進入 (Y)', 310, 339);

  fill(149, 165, 166);
  rect(430, 315, 120, 48, 10);
  fill(255);
  text('取消 (N)', 490, 339);
  pop();
}

function drawQuizUI() {
  // 取得目前要顯示的題目物件
  let qObj = activeQuestions[currentQIndex];

  // 儲存繪圖設定
  push();
  // 繪製深色半透明背景遮罩
  fill(0, 0, 0, 160);
  // 移除邊框
  noStroke();
  // 覆蓋全畫面
  rect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  applyUiAspectCorrection();

  // 繪製問答白色卡片
  fill(255);
  // 設定卡片外框顏色
  stroke(activeHouse.color);
  // 設定外框寬度
  strokeWeight(4);
  // 繪製圓角問答卡片
  rect(80, 60, 640, 480, 18);

  // 移除邊框
  noStroke();
  // 繪製科目頂部標題條
  fill(activeHouse.color);
  // 畫出上方色塊
  rect(80, 60, 640, 60, 14, 14, 0, 0);
  // 設定標題文字白色
  fill(255);
  // 設定標題字體大小
  textSize(24);
  // 顯示科目名稱與目前題號
  text(activeHouse.name + ' － 第 ' + (currentQIndex + 1) + ' / ' + activeQuestions.length + ' 題', 400, 90);

  // 設定題目文字顏色為黑色
  fill(30);
  // 設定題目字體大小
  textSize(20);
  // 繪製題目敘述（指定寬度自動換行）
  text(qObj.q, 120, 135, feedbackMsg ? 260 : 470, 72);
  if (feedbackMsg !== '') {
    fill(255);
    stroke(feedbackColor);
    strokeWeight(2);
    triangle(586, 174, 610, 174, 628, 194);
    rect(394, 128, 226, 56, 14);
    noStroke();
    fill(feedbackColor);
    textSize(17);
    text(feedbackMsg, 507, 156);
  }
  if (questionSprite) {
    let spriteScale = Math.min(68 / questionSprite.width, 84 / questionSprite.height);
    image(questionSprite, 655, 167, questionSprite.width * spriteScale, questionSprite.height * spriteScale);
  }

  // 使用迴圈繪製四個答案選項按鈕
  for (let i = 0; i < 4; i++) {
    // 計算每個選項按鈕的 Y 座標
    let btnY = 220 + i * 48;
    // 設定選項按鈕底色為淺藍灰
    fill(236, 240, 241);
    // 設定按鈕邊框
    stroke(189, 195, 199);
    // 設定邊框粗細
    strokeWeight(1.5);
    // 繪製選項按鈕
    rect(150, btnY, 500, 40, 8);
    // 移除邊框
    noStroke();
    // 設定選項文字顏色
    fill(44, 62, 80);
    // 設定選項文字大小
    textSize(18);
    // 繪製選項文字
    text(qObj.options[i], 400, btnY + 20);
  }

  // 繪製「離開屋子」按鈕（深灰色）
  fill(127, 140, 141);
  // 繪製圓角按鈕
  rect(340, 490, 120, 42, 8);
  // 設定文字為白色
  fill(255);
  // 顯示離開按鈕文字
  text('返回地圖', 400, 511);

  if (!showHint && !answerPending && feedbackMsg === '') {
    fill(100);
    textSize(15);
    text('需要提示？點擊精靈', 400, 464);
  }

  // 如果玩家點擊了提示按鈕
  if (showHint) {
    // 設定提示文字顏色為橘色
    fill(211, 84, 0);
    // 設定提示文字大小
    textSize(13);
    // 顯示提示內容
    text('提示：' + qObj.hint, 120, 438, 560, 44);
  }

  // 還原繪圖設定
  pop();
}

// 處理滑鼠點擊事件（用於點擊對話框與問答按鈕）
function mousePressed() {
  // 任何第一次滑鼠操作都啟動瀏覽器音訊，並符合自動播放政策
  initAudio();

  // 將視窗座標換算為遊戲邏輯畫布座標
  let pointerX = mouseX * GAME_WIDTH / width;
  // 將視窗座標換算為遊戲邏輯畫布座標
  let pointerY = mouseY * GAME_HEIGHT / height;

  if (gameState === 'victory') {
    let horizontalScale = (height / GAME_HEIGHT) / (width / GAME_WIDTH);
    pointerX = GAME_WIDTH / 2 + (pointerX - GAME_WIDTH / 2) / horizontalScale;
    if (victoryView === 'summary') {
      if (pointerX >= 155 && pointerX <= 375 && pointerY >= 350 && pointerY <= 408) {
        victoryView = 'records';
        victoryPage = 0;
      } else if (pointerX >= 425 && pointerX <= 645 && pointerY >= 350 && pointerY <= 408) {
        victoryView = 'wrong';
        victoryPage = 0;
      } else if (pointerX >= 290 && pointerX <= 510 && pointerY >= 445 && pointerY <= 503) {
        restartGame();
      }
    } else {
      if (pointerX >= 110 && pointerX <= 230 && pointerY >= 505 && pointerY <= 543) {
        victoryPage = Math.max(0, victoryPage - 1);
      } else if (pointerX >= 570 && pointerX <= 690 && pointerY >= 505 && pointerY <= 543) {
        victoryPage++;
      } else if (pointerX >= 340 && pointerX <= 460 && pointerY >= 505 && pointerY <= 543) {
        victoryView = 'summary';
        victoryPage = 0;
      }
    }
    return;
  }

  // 右上角靜音／開聲按鈕
  let audioButtonScale = (height / GAME_HEIGHT) / (width / GAME_WIDTH);
  let audioButtonPointerX = 766 + (pointerX - 766) / audioButtonScale;
  if (audioButtonPointerX >= 749 && audioButtonPointerX <= 783 && pointerY >= 93 && pointerY <= 127) {
    audioMuted = !audioMuted;
    if (masterGain) {
      masterGain.gain.setTargetAtTime(audioMuted ? 0 : 0.45, audioContext.currentTime, 0.03);
    }
    return;
  }

  if (gameState === 'intro' || gameState === 'ask' || gameState === 'quiz' || gameState === 'reward') {
    let horizontalScale = (height / GAME_HEIGHT) / (width / GAME_WIDTH);
    pointerX = GAME_WIDTH / 2 + (pointerX - GAME_WIDTH / 2) / horizontalScale;
  }

  if (gameState === 'intro') {
    if (pointerX >= 290 && pointerX <= 510 && pointerY >= 430 && pointerY <= 488) {
      gameState = 'map';
    }
    return;
  }

  if (gameState === 'reward') {
    if (pointerX >= 300 && pointerX <= 500 && pointerY >= 365 && pointerY <= 417) {
      gameState = 'map';
      confettiActive = false;
      confettiParticles = [];
    }
    return;
  }

  // 如果目前在「詢問是否進入屋子」畫面
  if (gameState === 'ask') {
    // 判斷是否點擊「進入」按鈕
    if (pointerX >= 250 && pointerX <= 370 && pointerY >= 315 && pointerY <= 363) {
      // 呼叫進入屋子函式
      enterHouse();
    }
    // 判斷是否點擊「取消」按鈕
    else if (pointerX >= 430 && pointerX <= 550 && pointerY >= 315 && pointerY <= 363) {
      // 紀錄剛剛拒絕了這間屋子
      declinedHouse = activeHouse;
      // 回到地圖狀態
      gameState = 'map';
    }
  }
  // 如果目前在「問答題」畫面
  else if (gameState === 'quiz') {
    if (answerPending) return;
    // 取得目前題目
    let qObj = activeQuestions[currentQIndex];

    // 檢查是否點擊了四個選項的其中之一
    for (let i = 0; i < 4; i++) {
      // 計算選項按鈕的 Y 座標
      let btnY = 220 + i * 48;
      // 判斷滑鼠座標是否在按鈕範圍內
      if (pointerX >= 150 && pointerX <= 650 && pointerY >= btnY && pointerY <= btnY + 40) {
        // 如果選中的是正確答案
        if (i === qObj.answer) {
          playAnswerSound(true);
          recordAnswer(activeHouse.name, qObj, i, true);
          answerPending = true;
          feedbackMsg = '答對了！';
          // 設定訊息為綠色
          feedbackColor = '#27ae60';
          // 1 秒後自動切換到下一題或回到地圖
          setTimeout(nextQuestion, 1000);
        } else {
          playAnswerSound(false);
          playTone(440, 0.08, 'square', 0, 0.06);
          recordAnswer(activeHouse.name, qObj, i, false);
          // 設定答錯訊息
          feedbackMsg = '答錯囉！點我獲取提示';
          // 設定訊息為紅色
          feedbackColor = '#c0392b';
        }
        // 處理完點擊後直接結束函式
        return;
      }
    }

    if (questionSprite) {
      let spriteScale = Math.min(68 / questionSprite.width, 84 / questionSprite.height);
      let spriteWidth = questionSprite.width * spriteScale;
      let spriteHeight = questionSprite.height * spriteScale;
      if (
        pointerX >= 655 - spriteWidth / 2 - 8 && pointerX <= 655 + spriteWidth / 2 + 8 &&
        pointerY >= 167 - spriteHeight / 2 - 6 && pointerY <= 167 + spriteHeight / 2 + 6
      ) {
        showHint = true;
        feedbackMsg = '';
        playTone(659.25, 0.14, 'triangle', 0, 0.10);
        return;
      }
    }

    // 判斷是否點擊「返回地圖」按鈕
    if (pointerX >= 340 && pointerX <= 460 && pointerY >= 490 && pointerY <= 532) {
      // 紀錄離開這間屋子，避免馬上又跳出詢問
      declinedHouse = activeHouse;
      // 切回地圖狀態
      gameState = 'map';
    }
  }
}

// 處理鍵盤單次按下事件（支援用 Y/N 或 Enter 回答是否進入屋子）
function keyPressed() {
  initAudio();

  if (gameState === 'victory') {
    if (victoryView !== 'summary') {
      if (keyCode === ENTER || key === ' ' || key === 'Escape') {
        victoryView = 'summary';
        victoryPage = 0;
      }
    } else if (keyCode === ENTER || key === ' ') {
      restartGame();
    }
    return;
  }

  if (gameState === 'intro') {
    if (keyCode === ENTER || key === ' ') {
      gameState = 'map';
    }
    return;
  }

  if (gameState === 'reward') {
    if (keyCode === ENTER || key === ' ') {
      gameState = 'map';
      confettiActive = false;
      confettiParticles = [];
    }
    return;
  }

  // 如果目前在詢問視窗
  if (gameState === 'ask') {
    // 如果按下 Y 鍵或 Enter 鍵
    if (key === 'y' || key === 'Y' || keyCode === ENTER) {
      // 進入屋子開始作答
      enterHouse();
    }
    // 如果按下 N 鍵或 ESC 鍵
    else if (key === 'n' || key === 'N' || keyCode === ESCAPE) {
      // 紀錄拒絕進入這間屋子
      declinedHouse = activeHouse;
      // 返回地圖狀態
      gameState = 'map';
    }
  }
}

// 進入屋子時初始化問答狀態的函式
function enterHouse() {
  // 從第一題開始
  currentQIndex = 0;
  activeQuestions = drawQuestionsForHouse(activeHouse);
  questionSprite = random(peopleSprites);
  // 預設不顯示提示
  showHint = false;
  // 清空答題回饋訊息
  feedbackMsg = '';
  answerPending = false;
  // 切換遊戲狀態為問答中
  gameState = 'quiz';
  playTone(392.00, 0.14, 'triangle', 0, 0.12);
  playTone(523.25, 0.20, 'triangle', 0.10, 0.12);
}

// 每次進入學院抽出三題；題目輪完後才會重複。
function drawQuestionsForHouse(house) {
  let questionCount = Math.min(3, house.questions.length);
  let usedIndexes = usedQuestionIndexesByHouse.get(house) || new Set();

  let candidates = house.questions
    .map((question, index) => index)
    .filter(index => !usedIndexes.has(index));

  if (candidates.length < questionCount) {
    usedIndexes = new Set();
    candidates = house.questions.map((question, index) => index);
  }

  for (let i = candidates.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  let questions = candidates
    .slice(0, questionCount)
    .map(questionIndex => house.questions[questionIndex]);

  usedQuestionIndexesByHouse.set(house, usedIndexes);
  return questions;
}

// 每次進入同一學院時出不同題目，題庫用完後重新洗牌。
function drawNextHouseQuestion(house) {
  let deck = questionDecks.get(house);
  if (!deck || deck.length === 0) {
    deck = house.questions.map((question, index) => index);
    for (let i = deck.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    let lastQuestion = lastQuestionByHouse.get(house);
    if (deck.length > 1 && deck[0] === lastQuestion) {
      [deck[0], deck[1]] = [deck[1], deck[0]];
    }
  }

  let questionIndex = deck.shift();
  questionDecks.set(house, deck);
  lastQuestionByHouse.set(house, questionIndex);
  return house.questions[questionIndex];
}

// 勝利後重新開始遊戲。
function restartGame() {
  if (spell1Sound && spell1Sound.isPlaying()) {
    spell1Sound.stop();
  }
  if (spell2Sound && spell2Sound.isPlaying()) {
    spell2Sound.stop();
  }
  gameState = 'map';
  activeHouse = null;
  declinedHouse = null;
  currentQIndex = 0;
  activeQuestions = [];
  questionDecks.clear();
  lastQuestionByHouse.clear();
  lastQuestionOrderByHouse.clear();
  usedQuestionIndexesByHouse.clear();
  showHint = false;
  feedbackMsg = '';
  feedbackColor = '';
  answerPending = false;
  answerRecords = [];
  wrongAnswerRecords = [];
  victoryView = 'summary';
  victoryPage = 0;
  potionCollectedHouses.clear();
  potionCount = 0;
  confettiParticles = [];
  confettiActive = false;
  playerX = 400;
  playerY = 420;
  playerState = 'stop';
  animFrame = 0;
  animTimer = 0;
}

// 切換到下一題或完成所有題目後返回地圖
function nextQuestion() {
  // 清空回饋訊息
  feedbackMsg = '';
  answerPending = false;
  // 關閉上一題的提示
  showHint = false;
  // 題目索引加一
  currentQIndex++;
  // 如果這間屋子的所有題目都答完了
  if (currentQIndex >= activeQuestions.length) {
    let usedIndexes = usedQuestionIndexesByHouse.get(activeHouse) || new Set();
    for (let question of activeQuestions) {
      usedIndexes.add(activeHouse.questions.indexOf(question));
    }
    usedQuestionIndexesByHouse.set(activeHouse, usedIndexes);

    let earnedPotion = false;
    if (!potionCollectedHouses.has(activeHouse)) {
      potionCollectedHouses.add(activeHouse);
      potionCount++;
      earnedPotion = true;
    }
    // 紀錄剛剛完成這間屋子，避免立刻又觸發詢問
    declinedHouse = activeHouse;
    if (potionCount >= 3) {
      gameState = 'victory';
      playCelebrationSound();
      startConfetti();
    } else if (earnedPotion) {
      gameState = 'reward';
      playPotionSound();
    } else {
      // 返回地圖探索狀態
      gameState = 'map';
    }
  } else {
    questionSprite = random(peopleSprites);
  }
}

