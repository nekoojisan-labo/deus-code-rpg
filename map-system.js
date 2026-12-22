// ==========================================
// マップシステム (Map System)
// ==========================================

class MapSystem {
    constructor() {
        this.currentMap = 'shinjuku_center_plaza';
        this.maps = {};
        this.mapImages = {};
        this.spriteImages = {};
        this.objectImages = {};
        this.assetVersion = '20261114-side-regen';
        this.baseWidth = 800;
        this.baseHeight = 450;
        this.camera = { x: 0, y: 0 };
        this.npcSpriteMap = {
            'カイト': 'assets/characters/sprites/kaito_walk.png',
            'アカリ': 'assets/characters/sprites/akari_walk.png',
            'リク': 'assets/characters/sprites/riku_walk.png',
            'ヤミ': 'assets/characters/sprites/yami_walk.png',
            '感情を失った市民': 'assets/characters/sprites/npc_citizen_male_walk.png',
            '街の住民': 'assets/characters/sprites/npc_citizen_female_walk.png',
            '家族': 'assets/characters/sprites/npc_resident_walk.png',
            'おばあさん': 'assets/characters/sprites/npc_elder_walk.png',
            '住人': 'assets/characters/sprites/npc_resident_walk.png',
            '冒険者A': 'assets/characters/sprites/npc_worker_walk.png',
            '冒険者B': 'assets/characters/sprites/npc_priest_walk.png',
            '老神主': 'assets/characters/sprites/npc_priest_walk.png',
            'パトロールドローン': 'assets/enemies/enemy_patrol_drone.png',
            '暴走ドローン': 'assets/enemies/enemy_corrupted_drone.png',
            'セキュリティドローン': 'assets/enemies/enemy_security_drone.png',
            'ガードロボ': 'assets/enemies/enemy_guard_robo.png',
            'アーク・プライム': 'assets/enemies/enemy_ark_prime.png',
            'シャドウエンティティ': 'assets/enemies/enemy_shadow_entity.png',
            'データスパイダー': 'assets/enemies/enemy_data_spider.png',
            'クイーンスパイダー': 'assets/enemies/enemy_queen_spider.png',
            'グリッチスピリット': 'assets/enemies/enemy_glitch_spirit.png',
            'ファントム': 'assets/enemies/enemy_phantom.png',
            'データドラゴン': 'assets/enemies/enemy_data_dragon.png',
            'ネクロマンサー': 'assets/enemies/enemy_necromancer.png',
            'スケルトンナイト': 'assets/enemies/enemy_skeleton_knight.png',
            'ダークバット群': 'assets/enemies/enemy_dark_bats.png',
            'デーモンロード': 'assets/enemies/enemy_demon_lord.png',
            '深淵の支配者': 'assets/enemies/enemy_abyss_ruler.png',
            'アルコン・デウス': 'assets/enemies/enemy_archon_deus.png',
            'リヴァイアサン・コア': 'assets/enemies/enemy_leviathan_core.png',
            '真・デウス': 'assets/enemies/enemy_true_deus.png',
            '武器商人リョウ': 'assets/characters/sprites/merchant_weapon_walk.png',
            '防具商人サクラ': 'assets/characters/sprites/merchant_armor_walk.png',
            'アイテム商人ユウキ': 'assets/characters/sprites/merchant_item_walk.png',
            '魔法商人ミコト': 'assets/characters/sprites/merchant_magic_walk.png',
            '宿屋の主人': 'assets/characters/sprites/innkeeper_walk.png',
            '銀行員': 'assets/characters/sprites/banker_walk.png',
            'ギルドマスター': 'assets/characters/sprites/guildmaster_walk.png',
            '闇商人': 'assets/characters/sprites/dark_merchant_walk.png',
            // ★店の呼び込み・案内人: 絵文字でなく実スプライトで表示（汎用NPCを流用・店内の店主とは別絵・同一マップ内は重複回避）
            '武器店の呼び込み': 'assets/characters/sprites/npc_worker_walk.png',
            '防具店の呼び込み': 'assets/characters/sprites/npc_citizen_male_walk.png',
            '道具店の呼び込み': 'assets/characters/sprites/npc_citizen_female_walk.png',
            '魔法店の呼び込み': 'assets/characters/sprites/npc_priest_walk.png',
            '宿屋の案内人': 'assets/characters/sprites/npc_citizen_male_walk.png',
            '銀行の案内人': 'assets/characters/sprites/npc_worker_walk.png',
            'ギルド案内人': 'assets/characters/sprites/npc_priest_walk.png',
            '闇市の案内人': 'assets/characters/sprites/npc_worker_walk.png',
            '御神体': 'assets/objects/sacred_relic.png',
            '郵便ポスト': 'assets/objects/post_box.png'
        };
        this.walkSprite = { frameWidth:72, frameHeight:92, frames:4, fps:7, frameSequence:[0,1,2,3], idleFrame:0, rows:{down:0,left:1,right:2,up:3} };
        // 待機シート(*_idle.png・tools/generate_idle_sprites.py): 歩行シートと同じ並び・寸法の呼吸4コマ。停止中に実時間で回す。
        this.idleSprite = { frames: 4, cycleMs: 1200 };
        // 1枚絵(敵・ドローン)の描画側の動き。hover=上へ浮く(沈まない) / breathe=下端固定で縦だけ伸縮。
        this.ambientMotion = { hoverPeriodMs: 1800, hoverAmplitudePx: 3, breathePeriodMs: 1600, breatheScale: 0.02 };
        this.hoverSpritePaths = new Set();
        this.npcMotion = {
            citizenSpeed: 48,
            hostileSpeed: 64,
            maxDeltaMs: 50,
            defaultRoamRadius: 30,
            defaultWait: [650, 1700],
            bodySize: 22,
            separation: 28,
            playerSeparation: 30
        };
        this.tileSize = 32;
        this.mapWidth = 25;
        this.mapHeight = 19;
        
        // マップデータ定義
        this.initializeMaps();
        this.applyScreenMapOverrides();
        this.applyShopImageMapOverrides();
        this.removeLegacyMapDuplicates();
        this.applyObjectLayerDefinitions();
        this.initializeNPCMotionControllers();
        this.preloadMapImages();
        this.preloadSpriteImages();
        this.preloadObjectImages();
        setTimeout(() => this.preloadAdjacentMapImages(this.currentMap), 250);
        
        // デバッグ: 利用可能なマップをログ出力
        console.log('Available maps:', Object.keys(this.maps));
        
        // NPCとイベント
        this.npcs = [];
        this.events = [];
        
        // マップ遷移エフェクト
        this.transitioning = false;
        this.transitionCooldownMs = 700;
        this.transitionCooldownUntil = 0;
        this._lastNpcUpdate = 0;
        this._npcClock = 0;
    }
    
    initializeMaps() {
        // 新宿都市エリア
        this.maps.shinjuku_city = {
            name: '新宿 - 中央区画',
            bgColor: '#1a1a2e',
            gridColor: '#0f3460',
            encounterRate: 'low',  // 街の中心部は比較的安全
            area: 'city',
            bgm: 'shinjuku_city',  // BGM追加
            buildings: [
                // 左上のビル（移動経路を確保するため位置調整）
                { x: 50, y: 50, width: 80, height: 60, color: '#2a3555', borderColor: '#4a5575', type: 'building' },
                // 中央上のビル（北の出口から離す）
                { x: 550, y: 50, width: 90, height: 70, color: '#253550', borderColor: '#455570', type: 'office' },
                // 右側のビル（東の出口から離す）
                { x: 650, y: 180, width: 70, height: 80, color: '#2a3a55', borderColor: '#4a5a75', type: 'building' },
                // 左下のビル（西の出口から離す）
                { x: 50, y: 320, width: 100, height: 70, color: '#283555', borderColor: '#485575', type: 'office' },
                // 中央下のビル（南の出口から離す）
                { x: 550, y: 320, width: 85, height: 65, color: '#2a3050', borderColor: '#4a5070', type: 'building' }
            ],
            exits: [
                { x: 0, y: 200, width: 30, height: 200, to: 'subway_entrance', direction: 'west' },
                { x: 770, y: 200, width: 30, height: 200, to: 'tokyo_gov', direction: 'east' },
                { x: 300, y: 0, width: 200, height: 20, to: 'shrine_path', direction: 'north' },
                { x: 300, y: 410, width: 200, height: 20, to: 'shopping_district', direction: 'south' }
            ],
            npcs: [
                { x: 300, y: 200, emoji: '👤', name: '感情を失った市民', dialogue: '...。' },
                {
                    x: 450,
                    y: 350,
                    emoji: '🧙‍♀️',
                    name: 'アカリ',
                    dialogue: 'カイト、この街の異常を感じる？AIの支配が強まっているわ。',
                    questFlag: 'metAkari',
                    questDialogue: 'カイト！神威の力に目覚めたのね。地下鉄の様子がおかしいの。一緒に調べに行きましょう！'
                }
            ]
        };
        
        // 地下鉄エリア
        this.maps.subway_entrance = {
            name: '新宿駅 - 地下通路',
            bgColor: '#0a0a0a',
            gridColor: '#2a2a2a',
            encounterRate: 'medium',  // 地下は少し危険
            area: 'subway',
            bgm: 'subway',  // BGM追加
            buildings: [
                // 上の壁
                { x: 130, y: 120, width: 420, height: 35, color: '#2a2a2a', borderColor: '#4a4a4a', type: 'wall' },
                // 下の壁
                { x: 130, y: 375, width: 420, height: 35, color: '#2a2a2a', borderColor: '#4a4a4a', type: 'wall' },
                // 左の柱
                { x: 230, y: 220, width: 42, height: 125, color: '#3a3a3a', borderColor: '#5a5a5a', type: 'pillar' },
                // 右の柱
                { x: 528, y: 220, width: 42, height: 125, color: '#3a3a3a', borderColor: '#5a5a5a', type: 'pillar' }
            ],
            exits: [
                { x: 770, y: 200, width: 30, height: 200, to: 'shinjuku_city', direction: 'east' },
                { x: 0, y: 200, width: 30, height: 200, to: 'deep_tunnel', direction: 'west' }
            ],
            npcs: [
                { x: 400, y: 300, emoji: '🤖', name: 'パトロールドローン', dialogue: 'スキャン中...異常なし。', hostile: true }
            ]
        };
        
        // 植物園エリア
        this.maps.biodome_garden = {
            name: 'バイオドーム植物園',
            bgColor: '#0d1f0d',
            gridColor: '#1a3a1a',
            encounterRate: 'none',  // 管理された安全地帯
            area: 'garden',
            bgm: 'biodome',  // BGM追加
            buildings: [
                { x: 180, y: 170, width: 70, height: 70, color: '#2a4a2a', borderColor: '#4a6a4a', type: 'tree' },
                { x: 550, y: 170, width: 70, height: 70, color: '#2a4a2a', borderColor: '#4a6a4a', type: 'tree' },
                { x: 370, y: 260, width: 70, height: 105, color: '#3a5a5a', borderColor: '#5a7a7a', type: 'pond' },
                { x: 180, y: 330, width: 70, height: 55, color: '#2a4a2a', borderColor: '#4a6a4a', type: 'tree' },
                { x: 550, y: 330, width: 70, height: 55, color: '#2a4a2a', borderColor: '#4a6a4a', type: 'tree' }
            ],
            exits: [
                { x: 0, y: 200, width: 30, height: 200, to: 'shrine_path', direction: 'west' }
            ],
            npcs: [
                { x: 400, y: 300, emoji: '🛡️', name: 'リク', dialogue: '…誰だ。俺に、構うな。' }
            ]
        };
        
        // 闇市エリア
        this.maps.black_market = {
            name: '闇市 - 地下マーケット',
            bgColor: '#1a0a1a',
            gridColor: '#3a0a3a',
            encounterRate: 'low',  // 住民がいるので比較的安全
            area: 'market',
            bgm: 'black_market',  // BGM追加
            buildings: [
                { x: 70, y: 110, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' },
                { x: 165, y: 110, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' },
                { x: 260, y: 110, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' },
                { x: 485, y: 110, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' },
                { x: 580, y: 110, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' },
                { x: 675, y: 110, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' },
                { x: 70, y: 360, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' },
                { x: 165, y: 360, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' },
                { x: 580, y: 360, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' },
                { x: 675, y: 360, width: 55, height: 42, color: '#3a2a3a', borderColor: '#5a4a5a', type: 'stall' }
            ],
            exits: [
                { x: 770, y: 200, width: 30, height: 200, to: 'shopping_district', direction: 'east' }
            ],
            npcs: [
                {
                    x: 200,
                    y: 300,
                    emoji: '🧑‍💻',
                    name: 'ヤミ',
                    dialogue: 'ここならアークの監視も届かない。必要な物資があれば言ってくれ。',
                    questFlag: 'metYami',
                    questDialogue: 'よく来たね、カイト。神威の力を持つ者の噂は聞いていた。この闇市では、アークの目を逃れた者たちが集まっている。力を貸してくれないか？'
                },
                { x: 600, y: 300, emoji: '👨‍🔧', name: '闇市の案内人', dialogue: '珍しい品は闇市の奥の店で扱っている。入口から中へ入ってくれ。' }
            ]
        };
        
        // 神社エリア
        this.maps.shrine_path = {
            name: '明治神宮 - 参道',
            bgColor: '#1a1a0a',
            gridColor: '#2a2a1a',
            encounterRate: 'none',
            area: 'shrine',
            bgm: 'shrine',
            buildings: [
                { x: 370, y: 120, width: 70, height: 105, color: '#5a4a3a', borderColor: '#7a6a5a', type: 'torii', enterable: true, enterTo: 'shrine_inner' },
                { x: 130, y: 220, width: 42, height: 140, color: '#4a3a2a', borderColor: '#6a5a4a', type: 'lantern' },
                { x: 628, y: 220, width: 42, height: 140, color: '#4a3a2a', borderColor: '#6a5a4a', type: 'lantern' }
            ],
            exits: [
                { x: 300, y: 410, width: 200, height: 20, to: 'shinjuku_city', direction: 'south' },
                { x: 770, y: 200, width: 30, height: 200, to: 'biodome_garden', direction: 'east' },
                { x: 370, y: 100, width: 70, height: 20, to: 'shrine_inner', direction: 'north', label: '本殿へ' }
            ],
            npcs: [
                {
                    x: 400,
                    y: 280,
                    emoji: '👴',
                    name: '老神主',
                    dialogue: '神々の力は、まだこの地に眠っている...選ばれし者よ。',
                    questFlag: 'metPriest',
                    questDialogue: 'ついに来たか、神威を継ぐ者よ。この神社には古の神々の力が眠っている。東の植物園には、生命の力を司る神が宿る場所がある。訪ねてみるがよい。'
                }
            ],
            savePoint: { x: 400, y: 370, emoji: '⛩️', name: 'セーブポイント' }
        };
        
        // 都庁エリア
        this.maps.tokyo_gov = {
            name: '東京都庁 - エントランス',
            bgColor: '#0a0a1a',
            gridColor: '#1a1a3a',
            encounterRate: 'high',
            area: 'city',
            bgm: 'tokyo_gov',
            buildings: [
                // 上の壁
                { x: 230, y: 120, width: 280, height: 35, color: '#2a2a4a', borderColor: '#4a4a6a', type: 'wall' },
                // 下の壁
                { x: 230, y: 375, width: 280, height: 35, color: '#2a2a4a', borderColor: '#4a4a6a', type: 'wall' },
                // エレベーター（上階へ）
                { x: 370, y: 220, width: 70, height: 70, color: '#4a4a7a', borderColor: '#6a6a9a', type: 'elevator', enterable: true, enterTo: 'tokyo_gov_floor2' }
            ],
            exits: [
                { x: 0, y: 200, width: 30, height: 200, to: 'shinjuku_city', direction: 'west' },
                { x: 370, y: 200, width: 70, height: 20, to: 'tokyo_gov_floor2', direction: 'north', label: '2階へ' }
            ],
            npcs: [
                { x: 300, y: 300, emoji: '🤖', name: 'セキュリティドローン', dialogue: '警告：不正アクセスを検知。', hostile: true },
                { x: 500, y: 300, emoji: '🤖', name: 'セキュリティドローン', dialogue: '警告：不正アクセスを検知。', hostile: true }
            ]
        };
        
        // 深層地下トンネル（ダンジョン）
        this.maps.deep_tunnel = {
            name: '深層地下トンネル - 第1層',
            bgColor: '#0f0f0f',
            gridColor: '#2f1f1f',
            encounterRate: 'very_high',  // ダンジョンは高い遭遇率
            area: 'dungeon',
            bgm: 'dungeon',  // BGM追加
            buildings: [
                // 壁や障害物（外周壁を薄くして移動可能領域を拡大）
                { x: 0, y: 0, width: 800, height: 35, color: '#1f1f1f', borderColor: '#3f3f3f', type: 'wall' },
                { x: 0, y: 395, width: 800, height: 35, color: '#1f1f1f', borderColor: '#3f3f3f', type: 'wall' },
                { x: 0, y: 0, width: 35, height: 430, color: '#1f1f1f', borderColor: '#3f3f3f', type: 'wall' },
                { x: 765, y: 0, width: 35, height: 430, color: '#1f1f1f', borderColor: '#3f3f3f', type: 'wall' },

                // 内部の柱や障害物（サイズ縮小）
                { x: 210, y: 160, width: 28, height: 28, color: '#3f2f2f', borderColor: '#5f4f4f', type: 'pillar' },
                { x: 562, y: 160, width: 28, height: 28, color: '#3f2f2f', borderColor: '#5f4f4f', type: 'pillar' },
                { x: 210, y: 332, width: 28, height: 28, color: '#3f2f2f', borderColor: '#5f4f4f', type: 'pillar' },
                { x: 562, y: 332, width: 28, height: 28, color: '#3f2f2f', borderColor: '#5f4f4f', type: 'pillar' },
                { x: 386, y: 246, width: 28, height: 28, color: '#3f2f2f', borderColor: '#5f4f4f', type: 'pillar' },

                // 宝箱
                { x: 100, y: 350, width: 25, height: 25, color: '#8B6513', borderColor: '#CD8533', type: 'treasure' },
                { x: 675, y: 100, width: 25, height: 25, color: '#8B6513', borderColor: '#CD8533', type: 'treasure' }
            ],
            exits: [
                { x: 770, y: 200, width: 30, height: 200, to: 'subway_entrance', direction: 'east' },
                { x: 300, y: 410, width: 200, height: 20, to: 'deep_tunnel_2', direction: 'south' }
            ],
            npcs: [
                { x: 300, y: 200, emoji: '👹', name: 'シャドウエンティティ', dialogue: 'この領域は...我々のものだ。', hostile: true, level: 3 },
                { x: 500, y: 350, emoji: '🕷️', name: 'データスパイダー', dialogue: 'ジジジ...侵入者発見...', hostile: true, level: 2 },
                { x: 150, y: 360, emoji: '⚡', name: 'グリッチスピリット', dialogue: 'エラー...エラー...削除シマス...', hostile: true, level: 2 }
            ],
            treasures: [
                { x: 100, y: 350, item: 'ヒールポーション', opened: false },
                { x: 675, y: 100, item: 'エナジーコア', opened: false }
            ]
        };
        
        // 深層地下トンネル第2層
        this.maps.deep_tunnel_2 = {
            name: '深層地下トンネル - 第2層',
            bgColor: '#0a0a0f',
            gridColor: '#2f1f2f',
            encounterRate: 'extreme',
            area: 'dungeon',
            bgm: 'deep_dungeon',
            buildings: [
                { x: 0, y: 0, width: 800, height: 35, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                { x: 0, y: 395, width: 800, height: 35, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                { x: 0, y: 0, width: 35, height: 430, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                { x: 765, y: 0, width: 35, height: 430, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },

                // 複雑な迷路構造
                { x: 170, y: 110, width: 140, height: 28, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' },
                { x: 490, y: 110, width: 140, height: 28, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' },
                { x: 170, y: 342, width: 140, height: 28, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' },
                { x: 490, y: 342, width: 140, height: 28, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' },
                { x: 370, y: 210, width: 70, height: 100, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' }
            ],
            exits: [
                { x: 300, y: 0, width: 200, height: 20, to: 'deep_tunnel', direction: 'north' },
                { x: 300, y: 410, width: 200, height: 20, to: 'deep_tunnel_3', direction: 'south' }
            ],
            npcs: [
                { x: 200, y: 200, emoji: '💀', name: 'ネクロマンサー', dialogue: '死者の軍団よ、目覚めよ！', hostile: true, level: 5 },
                { x: 600, y: 200, emoji: '🐉', name: 'データドラゴン', dialogue: 'この深淵で眠りを妨げるとは...', hostile: true, level: 6 }
            ]
        };
        
        // 商業街エリア（ショップが充実）
        this.maps.shopping_district = {
            name: '渋谷商業街 - ショッピングモール',
            bgColor: '#1a1a3e',
            gridColor: '#3a3a5e',
            encounterRate: 'none',  // ショッピング街は安全
            area: 'town',
            bgm: 'shopping',  // BGM追加
            buildings: [
                // ショップ建物（サイズ縮小）
                { x: 70, y: 110, width: 84, height: 56, color: '#2a4a2a', borderColor: '#4a6a4a', type: 'weapon_shop' },
                { x: 220, y: 110, width: 84, height: 56, color: '#4a2a2a', borderColor: '#6a4a4a', type: 'armor_shop' },
                { x: 370, y: 110, width: 84, height: 56, color: '#2a2a4a', borderColor: '#4a4a6a', type: 'item_shop' },
                { x: 520, y: 110, width: 84, height: 56, color: '#4a4a2a', borderColor: '#6a6a4a', type: 'magic_shop' },

                { x: 70, y: 310, width: 84, height: 56, color: '#3a3a4a', borderColor: '#5a5a6a', type: 'inn' },
                { x: 220, y: 310, width: 84, height: 56, color: '#4a3a3a', borderColor: '#6a5a5a', type: 'bank' },
                { x: 520, y: 310, width: 84, height: 56, color: '#3a4a3a', borderColor: '#5a6a5a', type: 'guild' },

                // 中央広場
                { x: 320, y: 260, width: 140, height: 105, color: '#2e4e6e', borderColor: '#4e6e8e', type: 'plaza' }
            ],
            exits: [
                { x: 0, y: 200, width: 30, height: 200, to: 'black_market', direction: 'west' },
                { x: 770, y: 200, width: 30, height: 200, to: 'residential_area', direction: 'east' },
                { x: 300, y: 0, width: 200, height: 20, to: 'shinjuku_city', direction: 'north' }
            ],
            npcs: [
                { x: 112, y: 150, emoji: '🗡️', name: '武器店の呼び込み', dialogue: '武器店は建物の中だ。入口から入ってスタッフに話しかけてくれ。' },
                { x: 262, y: 150, emoji: '🛡️', name: '防具店の呼び込み', dialogue: '防具を買うなら店内のカウンターへどうぞ。' },
                { x: 412, y: 150, emoji: '🧪', name: '道具店の呼び込み', dialogue: '回復アイテムは道具店の中で扱っているよ。' },
                { x: 562, y: 150, emoji: '🔮', name: '魔法店の呼び込み', dialogue: '魔法具は店内のスタッフに聞いてくれ。' },

                { x: 112, y: 350, emoji: '🏠', name: '宿屋の案内人', dialogue: '休むなら宿屋の中で受付に声をかけてください。' },
                { x: 262, y: 350, emoji: '💰', name: '銀行の案内人', dialogue: '預け入れと引き出しは銀行内の窓口でお願いします。' },
                { x: 562, y: 350, emoji: '⚔️', name: 'ギルド案内人', dialogue: '依頼はギルドの中でギルドマスターに確認してくれ。' },

                { x: 390, y: 315, emoji: '👥', name: '街の住民', dialogue: 'この街は平和でいいところよ。でも最近、地下で変な音が...' }
            ]
        };
        
        // 住宅街エリア
        this.maps.residential_area = {
            name: '住宅街 - 平和な街並み',
            bgColor: '#1e2e1e',
            gridColor: '#2e4e2e',
            encounterRate: 'none',
            area: 'town',
            bgm: 'residential',
            buildings: [
                { x: 120, y: 110, width: 70, height: 56, color: '#3e4e3e', borderColor: '#5e6e5e', type: 'house', enterable: true, enterTo: 'house_1' },
                { x: 270, y: 110, width: 70, height: 56, color: '#4e3e3e', borderColor: '#6e5e5e', type: 'house' },
                { x: 520, y: 110, width: 70, height: 56, color: '#3e3e4e', borderColor: '#5e5e6e', type: 'house' },
                { x: 120, y: 310, width: 70, height: 56, color: '#4e4e3e', borderColor: '#6e6e5e', type: 'house' },
                { x: 520, y: 310, width: 70, height: 56, color: '#3e5e3e', borderColor: '#5e7e5e', type: 'house' },
                { x: 270, y: 210, width: 70, height: 56, color: '#5e3e3e', borderColor: '#7e5e5e', type: 'house' },
                { x: 420, y: 210, width: 70, height: 56, color: '#3e3e5e', borderColor: '#5e5e7e', type: 'house' }
            ],
            exits: [
                { x: 0, y: 200, width: 30, height: 200, to: 'shopping_district', direction: 'west' }
            ],
            npcs: [
                { x: 155, y: 145, emoji: '👨‍👩‍👧‍👦', name: '家族', dialogue: '平和な毎日に感謝しています。' },
                { x: 305, y: 200, emoji: '🐱', name: 'ミケ', dialogue: 'にゃーん（人懐っこい猫のようだ）' },
                { x: 555, y: 345, emoji: '👵', name: 'おばあさん', dialogue: '昔はもっと賑やかな街だったのよ...'},
                { x: 455, y: 370, emoji: '📮', name: '郵便ポスト', dialogue: '手紙を出しますか？（まだ実装されていません）' }
            ],
            savePoint: { x: 350, y: 250, emoji: '💤', name: '公園のベンチ' }
        };

        // ==========================================
        // ショップ内部マップ
        // ==========================================

        // 武器店内
        this.maps.shop_weapon = {
            name: '武器店 - リョウの店',
            image: 'assets/maps/shop_weapon.png',
            bgColor: '#111821',
            gridColor: 'transparent',
            encounterRate: 'none',
            area: 'shop',
            bgm: 'shop',
            drawProceduralObjects: false,
            walkableRects: [
                { x: 82, y: 168, width: 636, height: 238 },
                { x: 352, y: 120, width: 96, height: 64 },
                { x: 350, y: 405, width: 100, height: 45 }
            ],
            buildings: [
                { x: 0, y: 0, width: 800, height: 58, type: 'collision', collisionOnly: true },
                { x: 0, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 776, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 52, y: 82, width: 106, height: 186, type: 'collision', collisionOnly: true },
                { x: 642, y: 82, width: 106, height: 186, type: 'collision', collisionOnly: true },
                { x: 210, y: 250, width: 92, height: 80, type: 'collision', collisionOnly: true },
                { x: 498, y: 250, width: 92, height: 80, type: 'collision', collisionOnly: true }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 40, to: 'shopping_street_north', direction: 'south', spawnX: 119, spawnY: 196 }
            ],
            npcs: [
                { x: 400, y: 190, emoji: '🗡️', name: '武器商人リョウ', dialogue: 'いらっしゃい！最新の神器武器を取り揃えてるよ！', shop: true, shopType: 'weapons', static: true }
            ]
        };

        // 防具店内
        this.maps.shop_armor = {
            name: '防具店 - サクラの店',
            image: 'assets/maps/shop_armor.png',
            bgColor: '#171420',
            gridColor: 'transparent',
            encounterRate: 'none',
            area: 'shop',
            bgm: 'shop',
            drawProceduralObjects: false,
            walkableRects: [
                { x: 82, y: 170, width: 636, height: 236 },
                { x: 352, y: 120, width: 96, height: 70 },
                { x: 350, y: 405, width: 100, height: 45 }
            ],
            buildings: [
                { x: 0, y: 0, width: 800, height: 58, type: 'collision', collisionOnly: true },
                { x: 0, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 776, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 48, y: 76, width: 120, height: 204, type: 'collision', collisionOnly: true },
                { x: 632, y: 76, width: 120, height: 204, type: 'collision', collisionOnly: true },
                { x: 218, y: 240, width: 64, height: 88, type: 'collision', collisionOnly: true },
                { x: 518, y: 240, width: 64, height: 88, type: 'collision', collisionOnly: true }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 40, to: 'shopping_street_north', direction: 'south', spawnX: 120, spawnY: 385 }
            ],
            npcs: [
                { x: 400, y: 190, emoji: '🛡️', name: '防具商人サクラ', dialogue: 'お疲れさま！丈夫な防具なら任せて！', shop: true, shopType: 'armor', static: true }
            ]
        };

        // 道具店内
        this.maps.shop_item = {
            name: '道具店 - ユウキの店',
            image: 'assets/maps/shop_item.png',
            bgColor: '#101827',
            gridColor: 'transparent',
            encounterRate: 'none',
            area: 'shop',
            bgm: 'shop',
            drawProceduralObjects: false,
            walkableRects: [
                { x: 82, y: 170, width: 636, height: 236 },
                { x: 352, y: 120, width: 96, height: 70 },
                { x: 350, y: 405, width: 100, height: 45 }
            ],
            buildings: [
                { x: 0, y: 0, width: 800, height: 58, type: 'collision', collisionOnly: true },
                { x: 0, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 776, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 46, y: 78, width: 134, height: 228, type: 'collision', collisionOnly: true },
                { x: 620, y: 78, width: 134, height: 228, type: 'collision', collisionOnly: true },
                { x: 300, y: 250, width: 200, height: 75, type: 'collision', collisionOnly: true }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 40, to: 'shopping_street_north', direction: 'south', spawnX: 670, spawnY: 385 }
            ],
            npcs: [
                { x: 400, y: 190, emoji: '🧪', name: 'アイテム商人ユウキ', dialogue: 'ポーション、回復アイテム何でもあります！', shop: true, shopType: 'items', static: true }
            ]
        };

        // 魔法店内
        this.maps.shop_magic = {
            name: '魔法店 - ミコトの店',
            image: 'assets/maps/shop_magic.png',
            bgColor: '#171122',
            gridColor: 'transparent',
            encounterRate: 'none',
            area: 'shop',
            bgm: 'shop_magic',
            drawProceduralObjects: false,
            walkableRects: [
                { x: 82, y: 170, width: 636, height: 236 },
                { x: 352, y: 120, width: 96, height: 70 },
                { x: 350, y: 405, width: 100, height: 45 }
            ],
            buildings: [
                { x: 0, y: 0, width: 800, height: 58, type: 'collision', collisionOnly: true },
                { x: 0, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 776, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 46, y: 72, width: 102, height: 188, type: 'collision', collisionOnly: true },
                { x: 652, y: 72, width: 102, height: 188, type: 'collision', collisionOnly: true },
                { x: 156, y: 206, width: 108, height: 108, type: 'collision', collisionOnly: true },
                { x: 536, y: 206, width: 108, height: 108, type: 'collision', collisionOnly: true }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 40, to: 'shopping_street_north', direction: 'south', spawnX: 680, spawnY: 200 }
            ],
            npcs: [
                { x: 400, y: 190, emoji: '🔮', name: '魔法商人ミコト', dialogue: '古の魔法アイテムを求めるなら...', shop: true, shopType: 'magic', static: true }
            ]
        };

        // 宿屋内
        this.maps.shop_inn = {
            name: '宿屋 - やすらぎの宿',
            image: 'assets/maps/shop_inn.png',
            bgColor: '#201812',
            gridColor: 'transparent',
            encounterRate: 'none',
            area: 'shop',
            bgm: 'inn',
            drawProceduralObjects: false,
            walkableRects: [
                { x: 82, y: 158, width: 636, height: 248 },
                { x: 352, y: 108, width: 96, height: 72 },
                { x: 350, y: 405, width: 100, height: 45 }
            ],
            buildings: [
                { x: 0, y: 0, width: 800, height: 58, type: 'collision', collisionOnly: true },
                { x: 0, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 776, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 48, y: 150, width: 142, height: 100, type: 'collision', collisionOnly: true },
                { x: 610, y: 150, width: 142, height: 100, type: 'collision', collisionOnly: true },
                { x: 305, y: 270, width: 190, height: 80, type: 'collision', collisionOnly: true }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 40, to: 'shopping_street_south', direction: 'south', spawnX: 182, spawnY: 206 }
            ],
            npcs: [
                { x: 400, y: 180, emoji: '🏠', name: '宿屋の主人', dialogue: 'お疲れ様！ゆっくり休んでいってくださいな。', shop: true, shopType: 'inn', static: true }
            ],
            savePoint: { x: 400, y: 350, emoji: '🛏️', name: 'ベッド' }
        };

        // ギルド内
        this.maps.shop_guild = {
            name: '冒険者ギルド',
            image: 'assets/maps/shop_guild.png',
            bgColor: '#161a1e',
            gridColor: 'transparent',
            encounterRate: 'none',
            area: 'shop',
            bgm: 'guild',
            drawProceduralObjects: false,
            walkableRects: [
                { x: 82, y: 160, width: 636, height: 246 },
                { x: 352, y: 106, width: 96, height: 78 },
                { x: 350, y: 405, width: 100, height: 45 }
            ],
            buildings: [
                { x: 0, y: 0, width: 800, height: 58, type: 'collision', collisionOnly: true },
                { x: 0, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 776, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 48, y: 145, width: 122, height: 177, type: 'collision', collisionOnly: true },
                { x: 630, y: 145, width: 122, height: 177, type: 'collision', collisionOnly: true },
                { x: 250, y: 250, width: 110, height: 85, type: 'collision', collisionOnly: true },
                { x: 440, y: 250, width: 110, height: 85, type: 'collision', collisionOnly: true }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 40, to: 'shopping_street_south', direction: 'south', spawnX: 616, spawnY: 209 }
            ],
            npcs: [
                { x: 400, y: 185, emoji: '⚔️', name: 'ギルドマスター', dialogue: 'クエストの受注・報告はこちらで。', static: true },
                { x: 210, y: 350, emoji: '🧝', name: '冒険者A', dialogue: '最近、地下ダンジョンが活発だって噂だぜ。' },
                { x: 590, y: 350, emoji: '🧙', name: '冒険者B', dialogue: '神威の力...伝説だと思っていたが...' }
            ]
        };

        // 銀行内
        this.maps.shop_bank = {
            name: '新宿中央銀行',
            image: 'assets/maps/shop_bank.png',
            bgColor: '#121928',
            gridColor: 'transparent',
            encounterRate: 'none',
            area: 'shop',
            bgm: 'bank',
            drawProceduralObjects: false,
            walkableRects: [
                { x: 82, y: 170, width: 636, height: 236 },
                { x: 352, y: 110, width: 96, height: 78 },
                { x: 350, y: 405, width: 100, height: 45 }
            ],
            buildings: [
                { x: 0, y: 0, width: 800, height: 58, type: 'collision', collisionOnly: true },
                { x: 0, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 776, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 72, y: 205, width: 82, height: 121, type: 'collision', collisionOnly: true },
                { x: 650, y: 205, width: 82, height: 121, type: 'collision', collisionOnly: true },
                { x: 330, y: 245, width: 140, height: 115, type: 'collision', collisionOnly: true }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 40, to: 'shopping_street_south', direction: 'south', spawnX: 205, spawnY: 404 }
            ],
            npcs: [
                { x: 400, y: 185, emoji: '💰', name: '銀行員', dialogue: 'お金の預入・引出しをどうぞ。', static: true }
            ]
        };

        // 闇市の裏商店内
        this.maps.shop_black_market = {
            name: '闇市 - 裏商店',
            image: 'assets/maps/shop_black_market.png',
            bgColor: '#120c18',
            gridColor: 'transparent',
            encounterRate: 'none',
            area: 'shop',
            bgm: 'black_market',
            drawProceduralObjects: false,
            walkableRects: [
                { x: 82, y: 176, width: 636, height: 230 },
                { x: 352, y: 122, width: 96, height: 76 },
                { x: 350, y: 405, width: 100, height: 45 }
            ],
            buildings: [
                { x: 0, y: 0, width: 800, height: 58, type: 'collision', collisionOnly: true },
                { x: 0, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 776, y: 0, width: 24, height: 450, type: 'collision', collisionOnly: true },
                { x: 48, y: 90, width: 120, height: 202, type: 'collision', collisionOnly: true },
                { x: 632, y: 90, width: 120, height: 202, type: 'collision', collisionOnly: true },
                { x: 284, y: 252, width: 232, height: 82, type: 'collision', collisionOnly: true }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 40, to: 'black_market_entrance', direction: 'south', spawnX: 460, spawnY: 260 }
            ],
            npcs: [
                { x: 400, y: 190, emoji: '👨‍🔧', name: '闇商人', dialogue: '珍しい神器があるよ...高いけどね。', shop: true, shopType: 'black_market', static: true }
            ]
        };

        // ==========================================
        // 施設内部マップ
        // ==========================================

        // 民家1
        this.maps.house_1 = {
            name: '民家',
            bgColor: '#2a2a2a',
            gridColor: '#3a3a3a',
            encounterRate: 'none',
            area: 'house',
            bgm: 'residential',
            buildings: [
                { x: 50, y: 50, width: 150, height: 100, color: '#4a3a3a', borderColor: '#6a5a5a', type: 'bed' },
                { x: 600, y: 50, width: 150, height: 100, color: '#3a4a3a', borderColor: '#5a6a5a', type: 'kitchen' },
                { x: 300, y: 200, width: 200, height: 100, color: '#3a3a4a', borderColor: '#5a5a6a', type: 'living_table' }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 20, to: 'residential_area', direction: 'south', spawnX: 165, spawnY: 240 }
            ],
            npcs: [
                { x: 400, y: 250, emoji: '👨', name: '住人', dialogue: 'うちは普通の家だよ。でも地下に何かあるって噂が...' }
            ],
            treasures: [
                { x: 700, y: 350, item: 'ヒールポーション', opened: false }
            ]
        };

        // 神社本殿内
        this.maps.shrine_inner = {
            name: '明治神宮 - 本殿',
            bgColor: '#1a1a0a',
            gridColor: '#2a2a1a',
            encounterRate: 'none',
            area: 'shrine',
            bgm: 'shrine_inner',
            buildings: [
                { x: 300, y: 50, width: 200, height: 80, color: '#5a4a2a', borderColor: '#7a6a4a', type: 'altar' },
                { x: 100, y: 150, width: 60, height: 150, color: '#4a3a1a', borderColor: '#6a5a3a', type: 'shrine_pillar' },
                { x: 640, y: 150, width: 60, height: 150, color: '#4a3a1a', borderColor: '#6a5a3a', type: 'shrine_pillar' },
                { x: 350, y: 200, width: 100, height: 60, color: '#6a5a3a', borderColor: '#8a7a5a', type: 'offering_box' }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 20, to: 'shrine_path', direction: 'south', spawnX: 400, spawnY: 280 }
            ],
            npcs: [
                { x: 400, y: 100, emoji: '⛩️', name: '御神体', dialogue: '（神聖な力を感じる...）' }
            ],
            savePoint: { x: 400, y: 300, emoji: '✨', name: '神聖なる祭壇' }
        };

        // 都庁2階
        this.maps.tokyo_gov_floor2 = {
            name: '東京都庁 - 2階',
            bgColor: '#0a0a1a',
            gridColor: '#1a1a3a',
            encounterRate: 'high',
            area: 'dungeon',
            bgm: 'tokyo_gov',
            buildings: [
                { x: 0, y: 0, width: 800, height: 35, color: '#1a1a3a', borderColor: '#3a3a5a', type: 'wall' },
                { x: 0, y: 395, width: 800, height: 35, color: '#1a1a3a', borderColor: '#3a3a5a', type: 'wall' },
                { x: 0, y: 0, width: 35, height: 430, color: '#1a1a3a', borderColor: '#3a3a5a', type: 'wall' },
                { x: 765, y: 0, width: 35, height: 430, color: '#1a1a3a', borderColor: '#3a3a5a', type: 'wall' },
                { x: 200, y: 150, width: 150, height: 100, color: '#2a2a4a', borderColor: '#4a4a6a', type: 'server_room' },
                { x: 450, y: 150, width: 150, height: 100, color: '#2a2a4a', borderColor: '#4a4a6a', type: 'control_room' }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 20, to: 'tokyo_gov', direction: 'south', spawnX: 405, spawnY: 280 },
                { x: 350, y: 0, width: 100, height: 20, to: 'tokyo_gov_floor3', direction: 'north' }
            ],
            npcs: [
                { x: 300, y: 285, emoji: '🤖', name: 'ガードロボ', dialogue: '侵入者を排除する。', hostile: true, level: 4 },
                { x: 500, y: 285, emoji: '🤖', name: 'ガードロボ', dialogue: '侵入者を排除する。', hostile: true, level: 4 }
            ]
        };

        // 都庁3階（ボスエリア前）
        this.maps.tokyo_gov_floor3 = {
            name: '東京都庁 - 最上階',
            bgColor: '#050510',
            gridColor: '#151530',
            encounterRate: 'very_high',
            area: 'dungeon',
            bgm: 'boss_area',
            buildings: [
                { x: 0, y: 0, width: 800, height: 35, color: '#1a1a3a', borderColor: '#3a3a5a', type: 'wall' },
                { x: 0, y: 395, width: 800, height: 35, color: '#1a1a3a', borderColor: '#3a3a5a', type: 'wall' },
                { x: 0, y: 0, width: 35, height: 430, color: '#1a1a3a', borderColor: '#3a3a5a', type: 'wall' },
                { x: 765, y: 0, width: 35, height: 430, color: '#1a1a3a', borderColor: '#3a3a5a', type: 'wall' },
                { x: 300, y: 100, width: 200, height: 150, color: '#4a1a1a', borderColor: '#6a3a3a', type: 'boss_throne' }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 20, to: 'tokyo_gov_floor2', direction: 'south' }
            ],
            npcs: [
                { x: 400, y: 180, emoji: '🦾', name: 'アーク・プライム', dialogue: '人間よ...お前たちの時代は終わりだ。', hostile: true, level: 35, boss: true }
            ],
            savePoint: { x: 170, y: 350, emoji: '💠', name: '緊急セーブポイント' }
        };

        // ==========================================
        // ダンジョン追加階層
        // ==========================================

        // 深層地下トンネル第3層
        this.maps.deep_tunnel_3 = {
            name: '深層地下トンネル - 第3層',
            bgColor: '#080810',
            gridColor: '#1f1f2f',
            encounterRate: 'extreme',
            area: 'dungeon',
            bgm: 'deep_dungeon',
            buildings: [
                { x: 0, y: 0, width: 800, height: 35, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                { x: 0, y: 395, width: 800, height: 35, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                { x: 0, y: 0, width: 35, height: 430, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                { x: 765, y: 0, width: 35, height: 430, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                // 複雑な迷路
                { x: 100, y: 100, width: 200, height: 25, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' },
                { x: 500, y: 100, width: 200, height: 25, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' },
                { x: 250, y: 200, width: 25, height: 150, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' },
                { x: 525, y: 200, width: 25, height: 150, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' },
                { x: 350, y: 300, width: 100, height: 25, color: '#2a2a3f', borderColor: '#4a4a5f', type: 'wall' }
            ],
            exits: [
                { x: 350, y: 0, width: 100, height: 20, to: 'deep_tunnel_2', direction: 'north' },
                { x: 350, y: 410, width: 100, height: 20, to: 'deep_tunnel_4', direction: 'south' }
            ],
            npcs: [
                { x: 150, y: 250, emoji: '👻', name: 'ファントム', dialogue: 'ウゥゥ...', hostile: true, level: 6 },
                { x: 650, y: 250, emoji: '🦇', name: 'ダークバット群', dialogue: 'キィィィ！', hostile: true, level: 5 },
                { x: 400, y: 350, emoji: '💀', name: 'スケルトンナイト', dialogue: '...侵入者を...排除...', hostile: true, level: 7 }
            ],
            treasures: [
                { x: 100, y: 350, item: 'メガヒールポーション', opened: false },
                { x: 700, y: 100, item: 'パワーリング', opened: false }
            ]
        };

        // 深層地下トンネル第4層
        this.maps.deep_tunnel_4 = {
            name: '深層地下トンネル - 第4層（最深部）',
            bgColor: '#050508',
            gridColor: '#151520',
            encounterRate: 'extreme',
            area: 'dungeon',
            bgm: 'abyss',
            buildings: [
                { x: 0, y: 0, width: 800, height: 35, color: '#0f0f1f', borderColor: '#2f2f3f', type: 'wall' },
                { x: 0, y: 395, width: 800, height: 35, color: '#0f0f1f', borderColor: '#2f2f3f', type: 'wall' },
                { x: 0, y: 0, width: 35, height: 430, color: '#0f0f1f', borderColor: '#2f2f3f', type: 'wall' },
                { x: 765, y: 0, width: 35, height: 430, color: '#0f0f1f', borderColor: '#2f2f3f', type: 'wall' },
                // 中央のボス部屋への道
                { x: 100, y: 150, width: 250, height: 25, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                { x: 450, y: 150, width: 250, height: 25, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                { x: 100, y: 300, width: 250, height: 25, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' },
                { x: 450, y: 300, width: 250, height: 25, color: '#1a1a2f', borderColor: '#3a3a4f', type: 'wall' }
            ],
            exits: [
                { x: 350, y: 0, width: 100, height: 20, to: 'deep_tunnel_3', direction: 'north' },
                { x: 350, y: 410, width: 100, height: 20, to: 'deep_tunnel_boss', direction: 'south' }
            ],
            npcs: [
                { x: 200, y: 220, emoji: '🕷️', name: 'クイーンスパイダー', dialogue: 'シャアアア...', hostile: true, level: 8 },
                { x: 600, y: 220, emoji: '👹', name: 'デーモンロード', dialogue: '愚かな人間め...', hostile: true, level: 8 }
            ],
            treasures: [
                { x: 100, y: 80, item: 'エリクサー', opened: false }
            ],
            // 旧 y:350 は壁の中（判定距離50に届かず使えなかった）→ 床の上へ
            savePoint: { x: 700, y: 300, emoji: '🔮', name: '古代の魔法陣' }
        };

        // 深層地下トンネル ボス部屋
        this.maps.deep_tunnel_boss = {
            name: '深淵の玉座',
            bgColor: '#030305',
            gridColor: '#101015',
            encounterRate: 'none',
            area: 'dungeon',
            bgm: 'boss_battle',
            buildings: [
                { x: 0, y: 0, width: 800, height: 35, color: '#0a0a1a', borderColor: '#2a2a3a', type: 'wall' },
                { x: 0, y: 395, width: 800, height: 35, color: '#0a0a1a', borderColor: '#2a2a3a', type: 'wall' },
                { x: 0, y: 0, width: 35, height: 430, color: '#0a0a1a', borderColor: '#2a2a3a', type: 'wall' },
                { x: 765, y: 0, width: 35, height: 430, color: '#0a0a1a', borderColor: '#2a2a3a', type: 'wall' },
                // ボスの玉座
                { x: 300, y: 80, width: 200, height: 120, color: '#3a1a3a', borderColor: '#5a3a5a', type: 'dark_throne' }
            ],
            exits: [
                { x: 350, y: 410, width: 100, height: 20, to: 'deep_tunnel_4', direction: 'south' }
            ],
            npcs: [
                // ★真・デウス(八百万の審判)=本編の真の最終決戦。リヴァイアサン撃破後に出現(isNPCHidden:!leviathanDefeated||trueDeus_defeated)。
                //   会話起動ボス(hostile:false)。撃破で true_deus_ending → gameCleared(真エンディング)。BASE座標(prepareが×1.55)。
                { x: 400, y: 150, emoji: '🌟', name: '真・デウス', hostile: false, boss: true, bossKey: 'true_deus', dialogue: 'カイトよ。貴様が本当に八百万の神威を担えるか…試させてもらおう。', defeatedDialogue: '…そうか。人の意志とは、かくも強いものか。紋様よ、完全に解き放たれよ。' }
            ],
            treasures: [
                { x: 400, y: 350, item: '神威の欠片', opened: false }
            ]
        };
    }

    applyScreenMapOverrides() {
        const screenMaps = {
            shinjuku_center_plaza: {
                name: '新宿 - 中央広場',
                image: 'assets/maps/shinjuku_center_plaza.png',
                bgColor: '#101626',
                gridColor: 'transparent',
                encounterRate: 'low',
                area: 'city',
                bgm: 'shinjuku_city',
                // map-editor.html (タイルペイント版) で生成
                walkableRects: [
                    { x: 296, y: 128, width: 200, height: 200 },
                    { x: 104, y: 200, width: 192, height: 48  },
                    { x: 496, y: 200, width: 160, height: 48  },
                    { x: 200, y: 128, width: 88,  height: 48  },
                    { x: 376, y: 336, width: 56,  height: 72  },
                    { x: 496, y: 136, width: 56,  height: 64  },
                    { x: 584, y: 24,  width: 24,  height: 136 },
                    { x: 368, y: 80,  width: 56,  height: 48  },
                    { x: 664, y: 248, width: 88,  height: 24  },
                    { x: 24,  y: 224, width: 80,  height: 24  },
                    { x: 656, y: 232, width: 112, height: 16  },
                    { x: 232, y: 176, width: 64,  height: 24  },
                    { x: 496, y: 248, width: 48,  height: 32  },
                    { x: 280, y: 248, width: 16,  height: 72  },
                    { x: 552, y: 144, width: 32,  height: 32  },
                    { x: 496, y: 280, width: 40,  height: 24  },
                    { x: 168, y: 128, width: 32,  height: 24  },
                    { x: 496, y: 304, width: 32,  height: 24  },
                    { x: 48,  y: 248, width: 80,  height: 8   },
                    { x: 360, y: 328, width: 80,  height: 8   },
                    { x: 576, y: 72,  width: 8,   height: 72  },
                    { x: 256, y: 248, width: 24,  height: 24  },
                    { x: 608, y: 32,  width: 8,   height: 48  },
                    { x: 552, y: 176, width: 16,  height: 24  },
                    { x: 736, y: 216, width: 24,  height: 16  },
                    { x: 424, y: 88,  width: 8,   height: 40  },
                    { x: 288, y: 136, width: 8,   height: 40  },
                    { x: 184, y: 152, width: 16,  height: 16  },
                    { x: 584, y: 160, width: 16,  height: 16  },
                    { x: 360, y: 88,  width: 8,   height: 24  },
                    { x: 656, y: 208, width: 8,   height: 24  },
                    { x: 32,  y: 216, width: 24,  height: 8   },
                    { x: 216, y: 176, width: 16,  height: 8   },
                    { x: 96,  y: 208, width: 8,   height: 16  },
                    { x: 720, y: 224, width: 16,  height: 8   },
                    { x: 248, y: 248, width: 8,   height: 16  },
                    { x: 656, y: 248, width: 8,   height: 16  },
                    { x: 264, y: 272, width: 16,  height: 8   },
                    { x: 432, y: 96,  width: 8,   height: 8   },
                    { x: 472, y: 120, width: 8,   height: 8   },
                    { x: 176, y: 152, width: 8,   height: 8   },
                    { x: 664, y: 224, width: 8,   height: 8   },
                    { x: 760, y: 224, width: 8,   height: 8   },
                    { x: 272, y: 280, width: 8,   height: 8   }
                ],
                buildings: [
                    // 外周の壁のみ（建物群は walkable に含まれていない範囲が自動的に通行不可）
                    { x: 0,   y: 0,   width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 426, width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true },
                    { x: 776, y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 出口は walkable と十分にオーバーラップさせて 3px歩幅でも確実にトリガーする
                    { x: 370, y: 40,  width: 51, height: 60, to: 'shrine_south_gate',     direction: 'north', spawnX: 400, spawnY: 365 },
                    { x: 360, y: 395, width: 80, height: 55, to: 'shopping_street_north', direction: 'south', spawnX: 400, spawnY: 85  },
                    { x: 740, y: 215, width: 55, height: 50, to: 'tokyo_gov_approach',    direction: 'east',  spawnX: 50,  spawnY: 220 },
                    { x: 6,   y: 210, width: 30, height: 60, to: 'shinjuku_station_gate', direction: 'west',  spawnX: 715, spawnY: 235 }
                ],
                npcs: [
                    { x: 360, y: 250, emoji: '👤', name: '感情を失った市民', dialogue: '...。' }
                    // ★アカリは shinjuku_station_gate へ移設（開幕至近の即加入を廃止し、駅で出会う設計）
                ]
            },
            shinjuku_station_gate: {
                name: '新宿駅 - 改札前',
                image: 'assets/maps/shinjuku_station_gate.png',
                bgColor: '#101014',
                gridColor: 'transparent',
                encounterRate: 'medium',
                area: 'subway',
                bgm: 'subway',
                // map-editor.html (タイルペイント版) で生成
                walkableRects: [
                    { x: 168, y: 240, width: 408, height: 48  },
                    { x: 64,  y: 128, width: 216, height: 56  },
                    { x: 520, y: 296, width: 80,  height: 104 },
                    { x: 688, y: 176, width: 72,  height: 104 },
                    { x: 328, y: 120, width: 112, height: 56  },
                    { x: 224, y: 288, width: 48,  height: 120 },
                    { x: 504, y: 96,  width: 88,  height: 64  },
                    { x: 56,  y: 392, width: 168, height: 32  },
                    { x: 512, y: 168, width: 64,  height: 72  },
                    { x: 592, y: 240, width: 96,  height: 48  },
                    { x: 160, y: 200, width: 96,  height: 40  },
                    { x: 336, y: 184, width: 64,  height: 56  },
                    { x: 328, y: 296, width: 112, height: 32  },
                    { x: 176, y: 96,  width: 104, height: 32  },
                    { x: 64,  y: 184, width: 208, height: 16  },
                    { x: 312, y: 288, width: 296, height: 8   },
                    { x: 728, y: 280, width: 40,  height: 56  },
                    { x: 72,  y: 200, width: 56,  height: 32  },
                    { x: 440, y: 136, width: 64,  height: 24  },
                    { x: 32,  y: 144, width: 32,  height: 40  },
                    { x: 488, y: 296, width: 32,  height: 32  },
                    { x: 184, y: 288, width: 40,  height: 24  },
                    { x: 480, y: 160, width: 104, height: 8   },
                    { x: 336, y: 328, width: 96,  height: 8   },
                    { x: 72,  y: 112, width: 40,  height: 16  },
                    { x: 256, y: 232, width: 80,  height: 8   },
                    { x: 400, y: 232, width: 80,  height: 8   },
                    { x: 576, y: 248, width: 16,  height: 40  },
                    { x: 344, y: 112, width: 72,  height: 8   },
                    { x: 336, y: 176, width: 72,  height: 8   },
                    { x: 760, y: 184, width: 16,  height: 32  },
                    { x: 760, y: 216, width: 8,   height: 64  },
                    { x: 648, y: 288, width: 64,  height: 8   },
                    { x: 768, y: 304, width: 16,  height: 32  },
                    { x: 680, y: 184, width: 8,   height: 56  },
                    { x: 592, y: 104, width: 8,   height: 48  },
                    { x: 320, y: 120, width: 8,   height: 48  },
                    { x: 656, y: 296, width: 48,  height: 8   },
                    { x: 184, y: 88,  width: 40,  height: 8   },
                    { x: 736, y: 336, width: 40,  height: 8   },
                    { x: 224, y: 408, width: 40,  height: 8   },
                    { x: 496, y: 104, width: 8,   height: 32  },
                    { x: 664, y: 304, width: 32,  height: 8   },
                    { x: 512, y: 368, width: 8,   height: 32  },
                    { x: 168, y: 104, width: 8,   height: 24  },
                    { x: 136, y: 120, width: 24,  height: 8   },
                    { x: 488, y: 168, width: 24,  height: 8   },
                    { x: 736, y: 168, width: 24,  height: 8   },
                    { x: 40,  y: 184, width: 24,  height: 8   },
                    { x: 400, y: 224, width: 24,  height: 8   },
                    { x: 160, y: 240, width: 8,   height: 24  },
                    { x: 688, y: 280, width: 24,  height: 8   },
                    { x: 480, y: 296, width: 8,   height: 24  },
                    { x: 496, y: 328, width: 24,  height: 8   },
                    { x: 272, y: 336, width: 8,   height: 24  },
                    { x: 48,  y: 392, width: 8,   height: 24  },
                    { x: 88,  y: 104, width: 16,  height: 8   },
                    { x: 488, y: 120, width: 8,   height: 16  },
                    { x: 312, y: 128, width: 8,   height: 16  },
                    { x: 280, y: 144, width: 8,   height: 16  },
                    { x: 24,  y: 152, width: 8,   height: 16  },
                    { x: 440, y: 160, width: 16,  height: 8   },
                    { x: 576, y: 192, width: 8,   height: 16  },
                    { x: 288, y: 224, width: 16,  height: 8   },
                    { x: 168, y: 288, width: 16,  height: 8   },
                    { x: 312, y: 296, width: 16,  height: 8   },
                    { x: 512, y: 336, width: 8,   height: 16  },
                    { x: 224, y: 416, width: 16,  height: 8   },
                    { x: 64,  y: 120, width: 8,   height: 8   },
                    { x: 112, y: 120, width: 8,   height: 8   },
                    { x: 464, y: 128, width: 8,   height: 8   },
                    { x: 464, y: 160, width: 8,   height: 8   },
                    { x: 440, y: 168, width: 8,   height: 8   },
                    { x: 504, y: 176, width: 8,   height: 8   },
                    { x: 576, y: 176, width: 8,   height: 8   },
                    { x: 400, y: 216, width: 8,   height: 8   },
                    { x: 256, y: 224, width: 8,   height: 8   },
                    { x: 488, y: 232, width: 8,   height: 8   },
                    { x: 504, y: 232, width: 8,   height: 8   },
                    { x: 672, y: 232, width: 8,   height: 8   },
                    { x: 176, y: 296, width: 8,   height: 8   },
                    { x: 768, y: 296, width: 8,   height: 8   },
                    { x: 320, y: 304, width: 8,   height: 8   },
                    { x: 216, y: 312, width: 8,   height: 8   },
                    { x: 720, y: 312, width: 8,   height: 8   },
                    { x: 272, y: 320, width: 8,   height: 8   },
                    { x: 216, y: 384, width: 8,   height: 8   },
                    { x: 144, y: 424, width: 8,   height: 8   },
                    { x: 168, y: 424, width: 8,   height: 8   }
                ],
                buildings: [
                    // 外周の壁のみ
                    { x: 0,   y: 0,   width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 426, width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true },
                    { x: 776, y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 東 → 新宿中央広場、南 → 地下コンコース
                    // ※ 西側 (72, 231) は隣接マップ未定義のため一旦保留
                    { x: 761, y: 207, width: 38, height: 104, to: 'shinjuku_center_plaza', direction: 'east',  spawnX: 85,  spawnY: 235 },
                    { x: 516, y: 396, width: 82, height: 48,  to: 'subway_concourse_a',    direction: 'south', spawnX: 670, spawnY: 130 }
                ],
                npcs: [
                    // 街の異変の演出。非hostile（アカリ加入前にカイト単騎の強制戦を起こさない）
                    // 故障した巡視ドローンが構内をふらつく演出（有界roam・可動域内で棄却サンプリング）
                    { x: 400, y: 240, emoji: '🤖', name: 'パトロールドローン', dialogue: '警告…エラー…感情反応を…検知…システム…不安定…', move: { type: 'roam', radius: 45, wait: [500, 1400] } },
                    // アカリ（駆け寄り型）。駅の西寄りに居て、近づくとカイトへ走り寄る
                    { x: 180, y: 300, emoji: '🧙‍♀️', name: 'アカリ', dialogue: 'カイト…無事だったのね。この子たち、様子がおかしいの。', questFlag: 'metAkari', questDialogue: 'カイト！来てくれたのね。地下鉄の異変、一緒に確かめましょう。' }
                ]
            },
            subway_concourse_a: {
                name: '新宿駅 - 地下コンコースA',
                image: 'assets/maps/subway_concourse_a.png',
                bgColor: '#08090d',
                gridColor: 'transparent',
                encounterRate: 'low',  // ★第1章は単騎で抜ける区間。遭遇頻度を下げて単騎クリア可能に(要実機調整)
                area: 'subway',
                bgm: 'subway',
                // map-editor.html (タイルペイント版) で生成
                walkableRects: [
                    { x: 104, y: 208, width: 656, height: 24 },
                    { x: 104, y: 112, width: 600, height: 16 },
                    { x: 392, y: 320, width: 312, height: 24 },
                    { x: 104, y: 128, width: 80,  height: 80 },
                    { x: 640, y: 128, width: 64,  height: 80 },
                    { x: 112, y: 232, width: 600, height: 8  },
                    { x: 648, y: 256, width: 56,  height: 64 },
                    { x: 128, y: 264, width: 40,  height: 80 },
                    { x: 104, y: 96,  width: 192, height: 16 },
                    { x: 480, y: 96,  width: 160, height: 16 },
                    { x: 112, y: 240, width: 312, height: 8  },
                    { x: 320, y: 128, width: 280, height: 8  },
                    { x: 368, y: 296, width: 88,  height: 24 },
                    { x: 168, y: 320, width: 224, height: 8  },
                    { x: 400, y: 344, width: 224, height: 8  },
                    { x: 168, y: 328, width: 208, height: 8  },
                    { x: 648, y: 80,  width: 48,  height: 32 },
                    { x: 352, y: 136, width: 184, height: 8  },
                    { x: 184, y: 200, width: 168, height: 8  },
                    { x: 200, y: 336, width: 160, height: 8  },
                    { x: 656, y: 344, width: 40,  height: 32 },
                    { x: 392, y: 88,  width: 48,  height: 24 },
                    { x: 56,  y: 200, width: 48,  height: 24 },
                    { x: 496, y: 200, width: 144, height: 8  },
                    { x: 648, y: 240, width: 64,  height: 16 },
                    { x: 224, y: 344, width: 120, height: 8  },
                    { x: 496, y: 240, width: 112, height: 8  },
                    { x: 488, y: 88,  width: 104, height: 8  },
                    { x: 224, y: 248, width: 96,  height: 8  },
                    { x: 496, y: 248, width: 96,  height: 8  },
                    { x: 184, y: 192, width: 80,  height: 8  },
                    { x: 520, y: 352, width: 40,  height: 16 },
                    { x: 120, y: 248, width: 64,  height: 8  },
                    { x: 376, y: 288, width: 64,  height: 8  },
                    { x: 128, y: 344, width: 32,  height: 16 },
                    { x: 704, y: 200, width: 56,  height: 8  },
                    { x: 128, y: 256, width: 48,  height: 8  },
                    { x: 168, y: 272, width: 8,   height: 48 },
                    { x: 296, y: 104, width: 40,  height: 8  },
                    { x: 560, y: 136, width: 40,  height: 8  },
                    { x: 96,  y: 128, width: 8,   height: 32 },
                    { x: 728, y: 232, width: 32,  height: 8  },
                    { x: 352, y: 304, width: 16,  height: 16 },
                    { x: 408, y: 80,  width: 24,  height: 8  },
                    { x: 120, y: 88,  width: 24,  height: 8  },
                    { x: 568, y: 144, width: 24,  height: 8  },
                    { x: 272, y: 192, width: 24,  height: 8  },
                    { x: 360, y: 200, width: 24,  height: 8  },
                    { x: 728, y: 240, width: 24,  height: 8  },
                    { x: 176, y: 312, width: 24,  height: 8  },
                    { x: 208, y: 312, width: 24,  height: 8  },
                    { x: 624, y: 312, width: 24,  height: 8  },
                    { x: 648, y: 344, width: 8,   height: 24 },
                    { x: 408, y: 352, width: 24,  height: 8  },
                    { x: 528, y: 368, width: 24,  height: 8  },
                    { x: 672, y: 72,  width: 16,  height: 8  },
                    { x: 344, y: 104, width: 16,  height: 8  },
                    { x: 624, y: 128, width: 16,  height: 8  },
                    { x: 64,  y: 224, width: 16,  height: 8  },
                    { x: 632, y: 240, width: 16,  height: 8  },
                    { x: 456, y: 304, width: 8,   height: 16 },
                    { x: 336, y: 312, width: 16,  height: 8  },
                    { x: 136, y: 360, width: 16,  height: 8  },
                    { x: 440, y: 96,  width: 8,   height: 8  },
                    { x: 640, y: 104, width: 8,   height: 8  },
                    { x: 696, y: 104, width: 8,   height: 8  },
                    { x: 184, y: 184, width: 8,   height: 8  },
                    { x: 96,  y: 192, width: 8,   height: 8  },
                    { x: 600, y: 192, width: 8,   height: 8  },
                    { x: 632, y: 192, width: 8,   height: 8  },
                    { x: 88,  y: 224, width: 8,   height: 8  },
                    { x: 384, y: 328, width: 8,   height: 8  },
                    { x: 184, y: 336, width: 8,   height: 8  }
                ],
                buildings: [
                    // 外周の壁のみ
                    { x: 0,   y: 0,   width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 426, width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true },
                    { x: 776, y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 北 → 新宿駅 改札前。spawnは station_gate の南通路（出口手前）
                    // ※ 西 (35, 199) と 南 (399, 359) は隣接マップ未定義のため保留
                    { x: 653, y: 34, width: 43, height: 59, to: 'shinjuku_station_gate', direction: 'north', spawnX: 550, spawnY: 380 }
                ],
                npcs: [
                    { x: 400, y: 245, emoji: '🤖', name: '暴走ドローン', dialogue: '警告...感情反応を検知。', hostile: true }
                    // ★リクはバイオドーム(植物園)で第2章に加入する設計に戻した(堕神戦)。ここには配置しない。
                ]
            },
            shopping_street_north: {
                name: '渋谷商業街 - 北通り',
                image: 'assets/maps/shopping_street_north.png',
                bgColor: '#14142a',
                gridColor: 'transparent',
                encounterRate: 'none',
                area: 'town',
                bgm: 'shopping',
                // walkability-editor で生成（shopping_district レイアウトを反映）
                walkableRects: [
                    { x: 329, y: 54,  width: 124, height: 139 },
                    { x: 360, y: 24,  width: 60,  height: 30  },
                    { x: 230, y: 86,  width: 97,  height: 81  },
                    { x: 3,   y: 156, width: 272, height: 63  },
                    { x: 213, y: 222, width: 62,  height: 66  },
                    { x: 231, y: 286, width: 130, height: 37  },
                    { x: 312, y: 165, width: 50,  height: 118 },
                    { x: 455, y: 92,  width: 110, height: 88  },
                    { x: 507, y: 184, width: 293, height: 35  },
                    { x: 565, y: 162, width: 231, height: 21  },
                    { x: 662, y: 139, width: 27,  height: 19  },
                    { x: 425, y: 184, width: 42,  height: 143 },
                    { x: 364, y: 267, width: 59,  height: 33  },
                    { x: 331, y: 327, width: 28,  height: 79  },
                    { x: 423, y: 330, width: 30,  height: 74  },
                    { x: 28,  y: 366, width: 738, height: 39  },
                    { x: 361, y: 343, width: 63,  height: 22  },
                    { x: 506, y: 226, width: 62,  height: 101 }
                ],
                buildings: [
                    { x: 278, y: 172, width: 36,  height: 110, type: 'collision', collisionOnly: true },
                    { x: 359, y: 197, width: 65,  height: 65,  type: 'collision', collisionOnly: true },
                    { x: 468, y: 184, width: 36,  height: 94,  type: 'collision', collisionOnly: true },
                    { x: 456, y: 36,  width: 123, height: 51,  type: 'collision', collisionOnly: true },
                    { x: 568, y: 90,  width: 90,  height: 70,  type: 'collision', collisionOnly: true },
                    { x: 693, y: 93,  width: 107, height: 68,  type: 'collision', collisionOnly: true },
                    { x: 586, y: 222, width: 181, height: 68,  type: 'collision', collisionOnly: true },
                    { x: 697, y: 292, width: 70,  height: 73,  type: 'collision', collisionOnly: true },
                    { x: 572, y: 296, width: 78,  height: 69,  type: 'collision', collisionOnly: true },
                    { x: 456, y: 328, width: 113, height: 47,  type: 'collision', collisionOnly: true },
                    { x: 363, y: 304, width: 59,  height: 36,  type: 'collision', collisionOnly: true },
                    { x: 34,  y: 223, width: 176, height: 66,  type: 'collision', collisionOnly: true },
                    { x: 140, y: 291, width: 89,  height: 75,  type: 'collision', collisionOnly: true },
                    { x: 232, y: 328, width: 96,  height: 43,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 292, width: 97,  height: 75,  type: 'collision', collisionOnly: true },
                    { x: 417, y: 411, width: 380, height: 26,  type: 'collision', collisionOnly: true },
                    { x: 1,   y: 410, width: 361, height: 30,  type: 'collision', collisionOnly: true },
                    { x: 135, y: 86,  width: 92,  height: 76,  type: 'collision', collisionOnly: true },
                    { x: 227, y: 22,  width: 101, height: 58,  type: 'collision', collisionOnly: true },
                    { x: 333, y: 27,  width: 26,  height: 22,  type: 'collision', collisionOnly: true },
                    { x: 422, y: 27,  width: 29,  height: 19,  type: 'collision', collisionOnly: true },
                    { x: 1,   y: 82,  width: 98,  height: 69,  type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 本道（北↔中央広場、南↔南通り）
                    { x: 367, y: 25,  width: 50, height: 38, to: 'shinjuku_center_plaza', direction: 'north', spawnX: 400, spawnY: 365 },
                    { x: 364, y: 402, width: 46, height: 35, to: 'shopping_street_south', direction: 'south', spawnX: 400, spawnY: 85  },
                    // 4店舗入口（位置で割当: 上=武器/魔法 下=防具/道具）
                    // ※ 必要なら shop_weapon/shop_armor/shop_item/shop_magic のマッピングを変更
                    { x: 99,  y: 147, width: 40, height: 37, to: 'shop_weapon', direction: 'north', spawnX: 400, spawnY: 380, visible: false, autoEnter: true },
                    { x: 660, y: 149, width: 35, height: 41, to: 'shop_magic',  direction: 'north', spawnX: 400, spawnY: 380, visible: false, autoEnter: true },
                    { x: 104, y: 342, width: 31, height: 28, to: 'shop_armor',  direction: 'north', spawnX: 400, spawnY: 380, visible: false, autoEnter: true },
                    { x: 656, y: 352, width: 34, height: 27, to: 'shop_item',   direction: 'north', spawnX: 400, spawnY: 380, visible: false, autoEnter: true }
                ],
                npcs: [
                    // ★(110,270)は防具店の屋根角に重なって見えたため、店上の歩道帯(y185)へ移設(2026-07-12・可動free=3確認済)
                    { x: 130, y: 185, image: 'assets/characters/sprites/merchant_weapon_walk.png', emoji: '🗡️', name: '武器店の呼び込み', dialogue: '武器店は左上の入口から入って、店内スタッフに話しかけてくれ。', static: true },
                    { x: 245, y: 270, image: 'assets/characters/sprites/merchant_armor_walk.png', emoji: '🛡️', name: '防具店の呼び込み', dialogue: '防具店は左下の建物だ。入口に立てば入れる。', static: true },
                    { x: 555, y: 270, image: 'assets/characters/sprites/merchant_item_walk.png', emoji: '🧪', name: '道具店の呼び込み', dialogue: '道具店は右下。買い物は店内カウンターでどうぞ。', static: true },
                    // ★(695,270)は道具店のファサードに重なって見えたため、店上の歩道帯(y185)へ移設(2026-07-12・可動free=4確認済)
                    { x: 670, y: 185, image: 'assets/characters/sprites/merchant_magic_walk.png', emoji: '🔮', name: '魔法店の呼び込み', dialogue: '魔法店は右上の入口だ。中のミコトに聞いてくれ。', static: true }
                ]
            },
            shopping_street_south: {
                name: '渋谷商業街 - 南広場',
                image: 'assets/maps/shopping_street_south.png',
                bgColor: '#17182d',
                gridColor: 'transparent',
                encounterRate: 'none',
                area: 'town',
                bgm: 'shopping',
                // map-editor.html (タイルペイント版) で生成
                walkableRects: [
                    { x: 368, y: 144, width: 96,  height: 304 },
                    { x: 16,  y: 416, width: 352, height: 32 },
                    { x: 512, y: 240, width: 184, height: 48 },
                    { x: 112, y: 192, width: 128, height: 64 },
                    { x: 464, y: 416, width: 328, height: 24 },
                    { x: 256, y: 224, width: 112, height: 56 },
                    { x: 728, y: 288, width: 40,  height: 128 },
                    { x: 376, y: 56,  width: 56,  height: 88 },
                    { x: 584, y: 192, width: 136, height: 32 },
                    { x: 32,  y: 296, width: 40,  height: 104 },
                    { x: 344, y: 280, width: 24,  height: 136 },
                    { x: 504, y: 200, width: 80,  height: 40 },
                    { x: 40,  y: 152, width: 32,  height: 72 },
                    { x: 464, y: 440, width: 272, height: 8 },
                    { x: 56,  y: 72,  width: 24,  height: 80 },
                    { x: 464, y: 224, width: 40,  height: 48 },
                    { x: 464, y: 360, width: 32,  height: 56 },
                    { x: 320, y: 352, width: 24,  height: 64 },
                    { x: 544, y: 392, width: 56,  height: 24 },
                    { x: 160, y: 160, width: 40,  height: 32 },
                    { x: 664, y: 288, width: 32,  height: 40 },
                    { x: 184, y: 408, width: 136, height: 8 },
                    { x: 600, y: 160, width: 32,  height: 32 },
                    { x: 584, y: 224, width: 128, height: 8 },
                    { x: 16,  y: 408, width: 128, height: 8 },
                    { x: 608, y: 448, width: 128, height: 8 },
                    { x: 72,  y: 192, width: 40,  height: 24 },
                    { x: 584, y: 232, width: 120, height: 8 },
                    { x: 184, y: 384, width: 32,  height: 24 },
                    { x: 368, y: 56,  width: 8,   height: 64 },
                    { x: 464, y: 160, width: 8,   height: 64 },
                    { x: 240, y: 208, width: 32,  height: 16 },
                    { x: 240, y: 224, width: 16,  height: 32 },
                    { x: 728, y: 272, width: 32,  height: 16 },
                    { x: 768, y: 352, width: 8,   height: 64 },
                    { x: 376, y: 48,  width: 48,  height: 8 },
                    { x: 32,  y: 280, width: 24,  height: 16 },
                    { x: 24,  y: 296, width: 8,   height: 48 },
                    { x: 744, y: 440, width: 48,  height: 8 },
                    { x: 80,  y: 80,  width: 8,   height: 40 },
                    { x: 504, y: 240, width: 8,   height: 40 },
                    { x: 312, y: 368, width: 8,   height: 40 },
                    { x: 40,  y: 400, width: 40,  height: 8 },
                    { x: 600, y: 408, width: 40,  height: 8 },
                    { x: 48,  y: 120, width: 8,   height: 32 },
                    { x: 176, y: 144, width: 16,  height: 16 },
                    { x: 352, y: 208, width: 16,  height: 16 },
                    { x: 720, y: 304, width: 8,   height: 32 },
                    { x: 464, y: 344, width: 16,  height: 16 },
                    { x: 496, y: 400, width: 16,  height: 16 },
                    { x: 600, y: 152, width: 24,  height: 8 },
                    { x: 592, y: 168, width: 8,   height: 24 },
                    { x: 32,  y: 200, width: 8,   height: 24 },
                    { x: 648, y: 408, width: 24,  height: 8 },
                    { x: 704, y: 408, width: 24,  height: 8 },
                    { x: 8,   y: 416, width: 8,   height: 24 },
                    { x: 368, y: 128, width: 8,   height: 16 },
                    { x: 632, y: 176, width: 8,   height: 16 },
                    { x: 720, y: 200, width: 8,   height: 16 },
                    { x: 72,  y: 216, width: 16,  height: 8 },
                    { x: 96,  y: 216, width: 16,  height: 8 },
                    { x: 272, y: 216, width: 16,  height: 8 },
                    { x: 248, y: 256, width: 8,   height: 16 },
                    { x: 464, y: 272, width: 8,   height: 16 },
                    { x: 648, y: 288, width: 16,  height: 8 },
                    { x: 328, y: 344, width: 16,  height: 8 },
                    { x: 568, y: 384, width: 16,  height: 8 },
                    { x: 536, y: 400, width: 8,   height: 16 },
                    { x: 776, y: 400, width: 8,   height: 16 },
                    { x: 512, y: 408, width: 16,  height: 8 },
                    { x: 680, y: 408, width: 16,  height: 8 },
                    { x: 792, y: 424, width: 8,   height: 16 },
                    { x: 440, y: 136, width: 8,   height: 8 },
                    { x: 168, y: 152, width: 8,   height: 8 },
                    { x: 72,  y: 184, width: 8,   height: 8 },
                    { x: 584, y: 184, width: 8,   height: 8 },
                    { x: 240, y: 200, width: 8,   height: 8 },
                    { x: 360, y: 200, width: 8,   height: 8 },
                    { x: 344, y: 216, width: 8,   height: 8 },
                    { x: 480, y: 216, width: 8,   height: 8 },
                    { x: 496, y: 216, width: 8,   height: 8 },
                    { x: 736, y: 264, width: 8,   height: 8 },
                    { x: 336, y: 280, width: 8,   height: 8 },
                    { x: 56,  y: 288, width: 8,   height: 8 },
                    { x: 464, y: 336, width: 8,   height: 8 },
                    { x: 480, y: 352, width: 8,   height: 8 },
                    { x: 256, y: 400, width: 8,   height: 8 },
                    { x: 304, y: 400, width: 8,   height: 8 },
                    { x: 720, y: 400, width: 8,   height: 8 },
                    { x: 784, y: 408, width: 8,   height: 8 }
                ],
                buildings: [
                    // 外周の壁のみ
                    { x: 0,   y: 0,   width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 426, width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true },
                    { x: 776, y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 本道
                    { x: 375, y: 15,  width: 52, height: 52, to: 'shopping_street_north', direction: 'north', spawnX: 400, spawnY: 365 },
                    { x: 732, y: 266, width: 35, height: 50, to: 'residential_street',    direction: 'east',  spawnX: 85,  spawnY: 235 },
                    { x: 24,  y: 296, width: 48, height: 96, to: 'black_market_entrance', direction: 'west',  spawnX: 700, spawnY: 200, visible: false, autoEnter: true },
                    // 店舗入口（位置で割当: 上左=宿屋, 上右=ギルド, 下左=銀行）
                    { x: 163, y: 134, width: 38, height: 54, to: 'shop_inn',   direction: 'north', spawnX: 400, spawnY: 380, visible: false, autoEnter: true },
                    { x: 594, y: 145, width: 43, height: 48, to: 'shop_guild', direction: 'north', spawnX: 400, spawnY: 380, visible: false, autoEnter: true },
                    { x: 189, y: 366, width: 27, height: 48, to: 'shop_bank',  direction: 'north', spawnX: 400, spawnY: 380, visible: false, autoEnter: true }
                    // ※ (546, 379) の出口は隣接マップ未定義のため一旦保留
                ],
                npcs: [
                    { x: 160, y: 240, image: 'assets/characters/sprites/innkeeper_walk.png', emoji: '🏠', name: '宿屋の案内人', dialogue: '宿泊は建物の中の受付でお願いします。', static: true },
                    { x: 400, y: 250, image: 'assets/characters/sprites/banker_walk.png', emoji: '💰', name: '銀行の案内人', dialogue: '銀行機能は店内の窓口で使えます。', static: true },
                    { x: 645, y: 240, image: 'assets/characters/sprites/guildmaster_walk.png', emoji: '⚔️', name: 'ギルド案内人', dialogue: 'ギルドの依頼は中のギルドマスターに聞いてください。', static: true },
                    { x: 150, y: 305, image: 'assets/characters/sprites/dark_merchant_walk.png', emoji: '🕵️', name: '路地裏の男', dialogue: '…探し物か？ この先、西の路地の奥に裏の市場がある。紫のネオン門に向かって進みな。', facing: 'left', static: true }
                ]
            },
            black_market_entrance: {
                name: '闇市 - 入口路地',
                image: 'assets/maps/black_market_entrance.png',
                bgColor: '#180b1b',
                gridColor: 'transparent',
                encounterRate: 'low',
                area: 'market',
                bgm: 'black_market',
                // map-editor.html (タイルペイント版) で生成
                walkableRects: [
                    { x: 368, y: 136, width: 304, height: 32 },
                    { x: 152, y: 224, width: 168, height: 48 },
                    { x: 272, y: 192, width: 272, height: 24 },
                    { x: 128, y: 104, width: 152, height: 24 },
                    { x: 528, y: 288, width: 80,  height: 40 },
                    { x: 272, y: 272, width: 48,  height: 64 },
                    { x: 304, y: 152, width: 64,  height: 40 },
                    { x: 360, y: 368, width: 72,  height: 32 },
                    { x: 64,  y: 216, width: 272, height: 8 },
                    { x: 280, y: 336, width: 256, height: 8 },
                    { x: 384, y: 96,  width: 48,  height: 40 },
                    { x: 496, y: 216, width: 48,  height: 40 },
                    { x: 152, y: 304, width: 48,  height: 40 },
                    { x: 288, y: 344, width: 240, height: 8 },
                    { x: 688, y: 232, width: 32,  height: 56 },
                    { x: 368, y: 168, width: 216, height: 8 },
                    { x: 80,  y: 224, width: 72,  height: 24 },
                    { x: 152, y: 272, width: 72,  height: 24 },
                    { x: 608, y: 296, width: 104, height: 16 },
                    { x: 368, y: 176, width: 200, height: 8 },
                    { x: 296, y: 352, width: 200, height: 8 },
                    { x: 368, y: 184, width: 184, height: 8 },
                    { x: 656, y: 168, width: 32,  height: 40 },
                    { x: 328, y: 360, width: 144, height: 8 },
                    { x: 520, y: 256, width: 32,  height: 32 },
                    { x: 416, y: 328, width: 120, height: 8 },
                    { x: 144, y: 360, width: 40,  height: 24 },
                    { x: 368, y: 400, width: 56,  height: 16 },
                    { x: 280, y: 112, width: 16,  height: 48 },
                    { x: 752, y: 176, width: 24,  height: 32 },
                    { x: 688, y: 200, width: 64,  height: 16 },
                    { x: 40,  y: 184, width: 32,  height: 24 },
                    { x: 144, y: 344, width: 48,  height: 16 },
                    { x: 584, y: 128, width: 80,  height: 8 },
                    { x: 608, y: 312, width: 80,  height: 8 },
                    { x: 672, y: 216, width: 72,  height: 8 },
                    { x: 120, y: 248, width: 32,  height: 16 },
                    { x: 152, y: 296, width: 64,  height: 8 },
                    { x: 608, y: 320, width: 64,  height: 8 },
                    { x: 120, y: 96,  width: 56,  height: 8 },
                    { x: 656, y: 288, width: 56,  height: 8 },
                    { x: 368, y: 112, width: 16,  height: 24 },
                    { x: 184, y: 128, width: 48,  height: 8 },
                    { x: 72,  y: 200, width: 24,  height: 16 },
                    { x: 480, y: 216, width: 16,  height: 24 },
                    { x: 264, y: 272, width: 8,   height: 48 },
                    { x: 152, y: 384, width: 24,  height: 16 },
                    { x: 240, y: 128, width: 40,  height: 8 },
                    { x: 296, y: 128, width: 8,   height: 40 },
                    { x: 688, y: 224, width: 40,  height: 8 },
                    { x: 488, y: 320, width: 40,  height: 8 },
                    { x: 672, y: 152, width: 16,  height: 16 },
                    { x: 288, y: 176, width: 16,  height: 16 },
                    { x: 736, y: 184, width: 16,  height: 16 },
                    { x: 256, y: 200, width: 16,  height: 16 },
                    { x: 320, y: 320, width: 16,  height: 16 },
                    { x: 392, y: 88,  width: 24,  height: 8 },
                    { x: 432, y: 112, width: 8,   height: 24 },
                    { x: 344, y: 144, width: 24,  height: 8 },
                    { x: 664, y: 208, width: 24,  height: 8 },
                    { x: 120, y: 104, width: 8,   height: 16 },
                    { x: 360, y: 120, width: 8,   height: 16 },
                    { x: 304, y: 136, width: 8,   height: 16 },
                    { x: 48,  y: 176, width: 16,  height: 8 },
                    { x: 776, y: 184, width: 8,   height: 16 },
                    { x: 720, y: 192, width: 16,  height: 8 },
                    { x: 56,  y: 208, width: 16,  height: 8 },
                    { x: 256, y: 272, width: 8,   height: 16 },
                    { x: 520, y: 304, width: 8,   height: 16 },
                    { x: 344, y: 368, width: 16,  height: 8 },
                    { x: 384, y: 416, width: 16,  height: 8 },
                    { x: 376, y: 104, width: 8,   height: 8 },
                    { x: 616, y: 120, width: 8,   height: 8 },
                    { x: 272, y: 136, width: 8,   height: 8 },
                    { x: 312, y: 144, width: 8,   height: 8 },
                    { x: 672, y: 144, width: 8,   height: 8 },
                    { x: 288, y: 160, width: 8,   height: 8 },
                    { x: 592, y: 168, width: 8,   height: 8 },
                    { x: 280, y: 184, width: 8,   height: 8 },
                    { x: 32,  y: 192, width: 8,   height: 8 },
                    { x: 72,  y: 192, width: 8,   height: 8 },
                    { x: 688, y: 192, width: 8,   height: 8 },
                    { x: 96,  y: 208, width: 8,   height: 8 },
                    { x: 184, y: 208, width: 8,   height: 8 },
                    { x: 224, y: 208, width: 8,   height: 8 },
                    { x: 248, y: 208, width: 8,   height: 8 },
                    { x: 752, y: 208, width: 8,   height: 8 },
                    { x: 472, y: 216, width: 8,   height: 8 },
                    { x: 72,  y: 224, width: 8,   height: 8 },
                    { x: 488, y: 240, width: 8,   height: 8 },
                    { x: 112, y: 248, width: 8,   height: 8 },
                    { x: 544, y: 248, width: 8,   height: 8 },
                    { x: 552, y: 280, width: 8,   height: 8 },
                    { x: 680, y: 280, width: 8,   height: 8 },
                    { x: 520, y: 288, width: 8,   height: 8 },
                    { x: 320, y: 312, width: 8,   height: 8 },
                    { x: 512, y: 312, width: 8,   height: 8 },
                    { x: 336, y: 328, width: 8,   height: 8 },
                    { x: 352, y: 376, width: 8,   height: 8 },
                    { x: 144, y: 384, width: 8,   height: 8 },
                    { x: 360, y: 400, width: 8,   height: 8 }
                ],
                buildings: [
                    // 外周の壁のみ
                    { x: 0,   y: 0,   width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 426, width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true },
                    { x: 776, y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 東 → 渋谷商業街(南)。spawnは shopping_street_south の左端 walkable 内
                    { x: 752, y: 182, width: 32, height: 32, to: 'shopping_street_south', direction: 'east', spawnX: 50, spawnY: 200 },
                    { x: 432, y: 234, width: 56, height: 54, to: 'shop_black_market', direction: 'north', spawnX: 400, spawnY: 380, visible: false, autoEnter: true }
                    // ※ 西 (37, 182) と 南 (361, 389) の出口は隣接マップ未定義のため保留
                ],
                npcs: [
                    {
                        x: 360,
                        y: 240,
                        emoji: '🧑‍💻',
                        name: 'ヤミ',
                        dialogue: 'ここならアークの監視も届かない。必要な物資があれば言ってくれ。',
                        questFlag: 'metYami',
                        questDialogue: 'よく来たね、カイト。神威の力を持つ者の噂は聞いていた。この闇市では、アークの目を逃れた者たちが集まっている。力を貸してくれないか？',
                        static: true
                    },
                    { x: 460, y: 260, image: 'assets/characters/sprites/dark_merchant_walk.png', emoji: '👨‍🔧', name: '闇市の案内人', dialogue: '珍しい品は奥の裏商店で扱っている。入口で決定キーを押して中へ入ってくれ。', static: true }
                ]
            },
            residential_street: {
                name: '住宅街 - 東通り',
                image: 'assets/maps/residential_street.png',
                bgColor: '#17251d',
                gridColor: 'transparent',
                encounterRate: 'none',
                area: 'town',
                bgm: 'residential',
                // map-editor.html (タイルペイント版) で生成
                walkableRects: [
                    { x: 40,  y: 192, width: 760, height: 64 },
                    { x: 176, y: 256, width: 584, height: 8 },
                    { x: 296, y: 184, width: 272, height: 8 },
                    { x: 8,   y: 192, width: 32,  height: 48 },
                    { x: 96,  y: 184, width: 160, height: 8 },
                    { x: 680, y: 128, width: 16,  height: 56 },
                    { x: 688, y: 184, width: 112, height: 8 },
                    { x: 648, y: 104, width: 24,  height: 32 },
                    { x: 720, y: 112, width: 32,  height: 24 },
                    { x: 704, y: 128, width: 16,  height: 32 },
                    { x: 696, y: 136, width: 8,   height: 48 },
                    { x: 672, y: 120, width: 8,   height: 40 },
                    { x: 0,   y: 200, width: 8,   height: 32 },
                    { x: 768, y: 256, width: 32,  height: 8 },
                    { x: 720, y: 136, width: 24,  height: 8 },
                    { x: 704, y: 160, width: 8,   height: 24 },
                    { x: 16,  y: 240, width: 24,  height: 8 },
                    { x: 640, y: 112, width: 8,   height: 16 },
                    { x: 656, y: 136, width: 16,  height: 8 },
                    { x: 720, y: 144, width: 16,  height: 8 },
                    { x: 736, y: 104, width: 8,   height: 8 },
                    { x: 712, y: 120, width: 8,   height: 8 },
                    { x: 664, y: 144, width: 8,   height: 8 },
                    { x: 368, y: 176, width: 8,   height: 8 },
                    { x: 24,  y: 184, width: 8,   height: 8 }
                ],
                buildings: [
                    // 外周の壁のみ
                    { x: 0,   y: 0,   width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 426, width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true },
                    { x: 776, y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 西 → 渋谷商業街(南)。spawnは shopping_street_south の東 walkable 内
                    { x: 1,   y: 192, width: 42, height: 57, to: 'shopping_street_south', direction: 'west', spawnX: 685, spawnY: 290 }
                    // ※ 東 (764, 198) は隣接マップ未定義のため一旦保留
                ],
                npcs: [
                    // 公園を散歩するおばあさん（小さな有界roam・高齢者らしく長め休憩）
                    { x: 380, y: 240, emoji: '👵', name: 'おばあさん', dialogue: '昔はもっと賑やかな街だったのよ...', move: { type: 'roam', radius: 22, wait: [1400, 3000] } },
                    { x: 540, y: 250, emoji: '📮', name: '郵便ポスト', dialogue: '手紙を出しますか？（まだ実装されていません）', static: true }
                ],
                savePoint: { x: 320, y: 260, emoji: '💤', name: '公園のベンチ' }
            },
            shrine_south_gate: {
                name: '明治神宮 - 南参道',
                image: 'assets/maps/shrine_south_gate.png',
                bgColor: '#11180c',
                gridColor: 'transparent',
                encounterRate: 'none',
                area: 'shrine',
                bgm: 'shrine',
                // map-editor.html (タイルペイント版) で生成
                walkableRects: [
                    { x: 376, y: 56,  width: 56,  height: 360 },
                    { x: 624, y: 168, width: 144, height: 48 },
                    { x: 488, y: 304, width: 224, height: 16 },
                    { x: 304, y: 304, width: 72,  height: 48 },
                    { x: 496, y: 120, width: 64,  height: 48 },
                    { x: 256, y: 112, width: 120, height: 24 },
                    { x: 264, y: 136, width: 32,  height: 72 },
                    { x: 664, y: 232, width: 24,  height: 72 },
                    { x: 256, y: 264, width: 40,  height: 40 },
                    { x: 432, y: 104, width: 88,  height: 16 },
                    { x: 368, y: 136, width: 8,   height: 168 },
                    { x: 584, y: 160, width: 40,  height: 32 },
                    { x: 192, y: 232, width: 80,  height: 16 },
                    { x: 512, y: 288, width: 80,  height: 16 },
                    { x: 648, y: 216, width: 144, height: 8 },
                    { x: 160, y: 216, width: 128, height: 8 },
                    { x: 176, y: 224, width: 104, height: 8 },
                    { x: 376, y: 40,  width: 48,  height: 16 },
                    { x: 352, y: 80,  width: 24,  height: 32 },
                    { x: 128, y: 160, width: 24,  height: 32 },
                    { x: 152, y: 184, width: 24,  height: 32 },
                    { x: 768, y: 184, width: 24,  height: 32 },
                    { x: 272, y: 304, width: 32,  height: 24 },
                    { x: 584, y: 320, width: 96,  height: 8 },
                    { x: 432, y: 64,  width: 16,  height: 40 },
                    { x: 352, y: 136, width: 16,  height: 40 },
                    { x: 560, y: 136, width: 16,  height: 40 },
                    { x: 360, y: 216, width: 8,   height: 72 },
                    { x: 432, y: 328, width: 72,  height: 8 },
                    { x: 464, y: 120, width: 32,  height: 16 },
                    { x: 296, y: 160, width: 16,  height: 32 },
                    { x: 248, y: 248, width: 32,  height: 16 },
                    { x: 432, y: 336, width: 64,  height: 8 },
                    { x: 368, y: 352, width: 8,   height: 64 },
                    { x: 272, y: 104, width: 56,  height: 8 },
                    { x: 456, y: 320, width: 56,  height: 8 },
                    { x: 656, y: 240, width: 8,   height: 48 },
                    { x: 688, y: 288, width: 24,  height: 16 },
                    { x: 432, y: 344, width: 48,  height: 8 },
                    { x: 248, y: 208, width: 40,  height: 8 },
                    { x: 656, y: 224, width: 40,  height: 8 },
                    { x: 608, y: 328, width: 40,  height: 8 },
                    { x: 320, y: 352, width: 40,  height: 8 },
                    { x: 448, y: 88,  width: 16,  height: 16 },
                    { x: 432, y: 120, width: 8,   height: 32 },
                    { x: 592, y: 192, width: 32,  height: 8 },
                    { x: 176, y: 200, width: 16,  height: 16 },
                    { x: 296, y: 288, width: 16,  height: 16 },
                    { x: 520, y: 112, width: 24,  height: 8 },
                    { x: 328, y: 136, width: 24,  height: 8 },
                    { x: 576, y: 160, width: 8,   height: 24 },
                    { x: 360, y: 176, width: 8,   height: 24 },
                    { x: 792, y: 192, width: 8,   height: 24 },
                    { x: 248, y: 264, width: 8,   height: 24 },
                    { x: 280, y: 328, width: 24,  height: 8 },
                    { x: 432, y: 352, width: 24,  height: 8 },
                    { x: 360, y: 72,  width: 16,  height: 8 },
                    { x: 296, y: 144, width: 8,   height: 16 },
                    { x: 576, y: 152, width: 16,  height: 8 },
                    { x: 152, y: 168, width: 8,   height: 16 },
                    { x: 768, y: 176, width: 16,  height: 8 },
                    { x: 136, y: 192, width: 16,  height: 8 },
                    { x: 608, y: 200, width: 16,  height: 8 },
                    { x: 544, y: 280, width: 16,  height: 8 },
                    { x: 312, y: 296, width: 16,  height: 8 },
                    { x: 592, y: 296, width: 16,  height: 8 },
                    { x: 472, y: 312, width: 16,  height: 8 },
                    { x: 376, y: 416, width: 16,  height: 8 },
                    { x: 448, y: 80,  width: 8,   height: 8 },
                    { x: 464, y: 96,  width: 8,   height: 8 },
                    { x: 456, y: 120, width: 8,   height: 8 },
                    { x: 560, y: 128, width: 8,   height: 8 },
                    { x: 256, y: 136, width: 8,   height: 8 },
                    { x: 256, y: 152, width: 8,   height: 8 },
                    { x: 120, y: 168, width: 8,   height: 8 },
                    { x: 552, y: 168, width: 8,   height: 8 },
                    { x: 160, y: 176, width: 8,   height: 8 },
                    { x: 176, y: 192, width: 8,   height: 8 },
                    { x: 296, y: 192, width: 8,   height: 8 },
                    { x: 144, y: 200, width: 8,   height: 8 },
                    { x: 256, y: 200, width: 8,   height: 8 },
                    { x: 192, y: 208, width: 8,   height: 8 },
                    { x: 184, y: 232, width: 8,   height: 8 },
                    { x: 352, y: 232, width: 8,   height: 8 },
                    { x: 272, y: 240, width: 8,   height: 8 },
                    { x: 280, y: 256, width: 8,   height: 8 },
                    { x: 296, y: 280, width: 8,   height: 8 },
                    { x: 688, y: 280, width: 8,   height: 8 },
                    { x: 360, y: 296, width: 8,   height: 8 },
                    { x: 504, y: 296, width: 8,   height: 8 },
                    { x: 264, y: 304, width: 8,   height: 8 },
                    { x: 296, y: 336, width: 8,   height: 8 },
                    { x: 432, y: 376, width: 8,   height: 8 },
                    { x: 432, y: 400, width: 8,   height: 8 },
                    { x: 416, y: 416, width: 8,   height: 8 }
                ],
                buildings: [
                    // 外周の壁のみ
                    { x: 0,   y: 0,   width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 426, width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true },
                    { x: 776, y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 南 → 新宿中央広場、東 → バイオドーム
                    { x: 372, y: 384, width: 64, height: 40, to: 'shinjuku_center_plaza', direction: 'south', spawnX: 400, spawnY: 130 },
                    { x: 763, y: 177, width: 34, height: 43, to: 'biodome_gate',          direction: 'east',  spawnX: 85,  spawnY: 235 }
                    // ※ 北 (374, 38) は神宮の奥（shrine_path）として未実装のため保留
                ],
                npcs: [
                    {
                        x: 400,
                        y: 245,
                        emoji: '👴',
                        name: '老神主',
                        dialogue: '神々の力は、まだこの地に眠っている...選ばれし者よ。',
                        questFlag: 'metPriest',
                        questDialogue: 'ついに来たか、神威を継ぐ者よ。この神社には古の神々の力が眠っている。東の植物園には、生命の力を司る神が宿る場所がある。訪ねてみるがよい。',
                        static: true
                    }
                ],
                savePoint: { x: 400, y: 360, emoji: '⛩️', name: 'セーブポイント' }
            },
            tokyo_gov_approach: {
                name: '東京都庁 - アーク前庭',
                image: 'assets/maps/tokyo_gov_approach.png',
                bgColor: '#0a0c18',
                gridColor: 'transparent',
                encounterRate: 'high',
                area: 'city',
                bgm: 'tokyo_gov',
                // map-editor.html (タイルペイント版) で生成
                walkableRects: [
                    { x: 344, y: 120, width: 112, height: 256 },
                    { x: 96,  y: 264, width: 248, height: 24 },
                    { x: 480, y: 248, width: 144, height: 40 },
                    { x: 456, y: 352, width: 240, height: 24 },
                    { x: 64,  y: 160, width: 48,  height: 104 },
                    { x: 680, y: 200, width: 120, height: 40 },
                    { x: 104, y: 360, width: 240, height: 16 },
                    { x: 240, y: 104, width: 56,  height: 64 },
                    { x: 464, y: 128, width: 96,  height: 32 },
                    { x: 368, y: 80,  width: 72,  height: 40 },
                    { x: 8,   y: 200, width: 56,  height: 40 },
                    { x: 656, y: 296, width: 40,  height: 56 },
                    { x: 576, y: 168, width: 88,  height: 24 },
                    { x: 184, y: 376, width: 264, height: 8 },
                    { x: 680, y: 160, width: 80,  height: 24 },
                    { x: 680, y: 240, width: 56,  height: 32 },
                    { x: 624, y: 256, width: 56,  height: 32 },
                    { x: 168, y: 152, width: 72,  height: 24 },
                    { x: 176, y: 256, width: 168, height: 8 },
                    { x: 104, y: 296, width: 40,  height: 32 },
                    { x: 360, y: 392, width: 80,  height: 16 },
                    { x: 296, y: 120, width: 48,  height: 24 },
                    { x: 136, y: 160, width: 32,  height: 32 },
                    { x: 104, y: 328, width: 32,  height: 32 },
                    { x: 192, y: 336, width: 40,  height: 24 },
                    { x: 488, y: 160, width: 112, height: 8 },
                    { x: 552, y: 88,  width: 24,  height: 32 },
                    { x: 584, y: 224, width: 32,  height: 24 },
                    { x: 568, y: 288, width: 48,  height: 16 },
                    { x: 248, y: 352, width: 96,  height: 8 },
                    { x: 552, y: 376, width: 96,  height: 8 },
                    { x: 112, y: 176, width: 8,   height: 88 },
                    { x: 360, y: 384, width: 88,  height: 8 },
                    { x: 496, y: 120, width: 72,  height: 8 },
                    { x: 288, y: 168, width: 24,  height: 24 },
                    { x: 680, y: 184, width: 72,  height: 8 },
                    { x: 192, y: 232, width: 24,  height: 24 },
                    { x: 456, y: 256, width: 24,  height: 24 },
                    { x: 104, y: 288, width: 72,  height: 8 },
                    { x: 104, y: 376, width: 72,  height: 8 },
                    { x: 184, y: 384, width: 72,  height: 8 },
                    { x: 296, y: 144, width: 32,  height: 16 },
                    { x: 168, y: 176, width: 64,  height: 8 },
                    { x: 192, y: 288, width: 64,  height: 8 },
                    { x: 488, y: 288, width: 32,  height: 16 },
                    { x: 456, y: 344, width: 64,  height: 8 },
                    { x: 368, y: 408, width: 64,  height: 8 },
                    { x: 376, y: 72,  width: 56,  height: 8 },
                    { x: 680, y: 192, width: 56,  height: 8 },
                    { x: 648, y: 288, width: 56,  height: 8 },
                    { x: 192, y: 296, width: 56,  height: 8 },
                    { x: 568, y: 384, width: 56,  height: 8 },
                    { x: 560, y: 144, width: 24,  height: 16 },
                    { x: 48,  y: 152, width: 48,  height: 8 },
                    { x: 48,  y: 160, width: 16,  height: 24 },
                    { x: 608, y: 160, width: 48,  height: 8 },
                    { x: 488, y: 168, width: 48,  height: 8 },
                    { x: 496, y: 176, width: 24,  height: 16 },
                    { x: 640, y: 192, width: 24,  height: 16 },
                    { x: 336, y: 208, width: 8,   height: 48 },
                    { x: 72,  y: 264, width: 24,  height: 16 },
                    { x: 680, y: 272, width: 48,  height: 8 },
                    { x: 280, y: 288, width: 48,  height: 8 },
                    { x: 336, y: 160, width: 8,   height: 40 },
                    { x: 184, y: 184, width: 40,  height: 8 },
                    { x: 152, y: 352, width: 40,  height: 8 },
                    { x: 440, y: 88,  width: 8,   height: 32 },
                    { x: 232, y: 96,  width: 32,  height: 8 },
                    { x: 536, y: 104, width: 16,  height: 16 },
                    { x: 128, y: 168, width: 8,   height: 32 },
                    { x: 584, y: 192, width: 32,  height: 8 },
                    { x: 0,   y: 208, width: 8,   height: 32 },
                    { x: 680, y: 280, width: 32,  height: 8 },
                    { x: 200, y: 304, width: 32,  height: 8 },
                    { x: 576, y: 304, width: 32,  height: 8 },
                    { x: 576, y: 344, width: 32,  height: 8 },
                    { x: 360, y: 96,  width: 8,   height: 24 },
                    { x: 320, y: 112, width: 24,  height: 8 },
                    { x: 216, y: 144, width: 24,  height: 8 },
                    { x: 296, y: 160, width: 24,  height: 8 },
                    { x: 552, y: 168, width: 24,  height: 8 },
                    { x: 136, y: 192, width: 24,  height: 8 },
                    { x: 192, y: 192, width: 24,  height: 8 },
                    { x: 456, y: 224, width: 8,   height: 24 },
                    { x: 544, y: 288, width: 24,  height: 8 },
                    { x: 304, y: 296, width: 24,  height: 8 },
                    { x: 648, y: 296, width: 8,   height: 24 },
                    { x: 528, y: 344, width: 24,  height: 8 },
                    { x: 664, y: 376, width: 24,  height: 8 },
                    { x: 104, y: 384, width: 24,  height: 8 },
                    { x: 136, y: 384, width: 24,  height: 8 },
                    { x: 576, y: 96,  width: 8,   height: 16 },
                    { x: 232, y: 104, width: 8,   height: 16 },
                    { x: 456, y: 136, width: 8,   height: 16 },
                    { x: 144, y: 152, width: 16,  height: 8 },
                    { x: 728, y: 152, width: 16,  height: 8 },
                    { x: 240, y: 168, width: 16,  height: 8 },
                    { x: 272, y: 168, width: 16,  height: 8 },
                    { x: 592, y: 200, width: 16,  height: 8 },
                    { x: 576, y: 232, width: 8,   height: 16 },
                    { x: 616, y: 232, width: 8,   height: 16 },
                    { x: 184, y: 240, width: 8,   height: 16 },
                    { x: 464, y: 248, width: 16,  height: 8 },
                    { x: 208, y: 312, width: 16,  height: 8 },
                    { x: 376, y: 416, width: 16,  height: 8 },
                    { x: 544, y: 96,  width: 8,   height: 8 },
                    { x: 528, y: 112, width: 8,   height: 8 },
                    { x: 584, y: 152, width: 8,   height: 8 },
                    { x: 40,  y: 168, width: 8,   height: 8 },
                    { x: 280, y: 176, width: 8,   height: 8 },
                    { x: 488, y: 176, width: 8,   height: 8 },
                    { x: 568, y: 176, width: 8,   height: 8 },
                    { x: 144, y: 200, width: 8,   height: 8 },
                    { x: 568, y: 240, width: 8,   height: 8 },
                    { x: 216, y: 248, width: 8,   height: 8 },
                    { x: 120, y: 256, width: 8,   height: 8 },
                    { x: 480, y: 288, width: 8,   height: 8 },
                    { x: 288, y: 296, width: 8,   height: 8 },
                    { x: 184, y: 344, width: 8,   height: 8 },
                    { x: 232, y: 344, width: 8,   height: 8 },
                    { x: 336, y: 344, width: 8,   height: 8 },
                    { x: 136, y: 352, width: 8,   height: 8 }
                ],
                buildings: [
                    // 外周の壁のみ
                    { x: 0,   y: 0,   width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 426, width: 800, height: 24,  type: 'collision', collisionOnly: true },
                    { x: 0,   y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true },
                    { x: 776, y: 0,   width: 24,  height: 450, type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 西 → 新宿中央広場。spawnは center_plaza の東側 walkable 内
                    { x: 6, y: 206, width: 33, height: 33, to: 'shinjuku_center_plaza', direction: 'west', spawnX: 660, spawnY: 240 },
                    // 北 → 都庁2階（中央上部の入口）。spawnは floor2 の下側
                    { x: 352, y: 28, width: 96, height: 30, to: 'tokyo_gov_floor2', direction: 'north', spawnX: 400, spawnY: 380 }
                ],
                npcs: [
                    { x: 340, y: 320, emoji: '🤖', name: 'セキュリティドローン', dialogue: '警告：不正アクセスを検知。', hostile: true },
                    { x: 460, y: 320, emoji: '🤖', name: 'セキュリティドローン', dialogue: '警告：不正アクセスを検知。', hostile: true }
                ]
            },
            biodome_gate: {
                name: 'バイオドーム - 西ゲート',
                image: 'assets/maps/biodome_gate.png',
                bgColor: '#0d1f16',
                gridColor: 'transparent',
                encounterRate: 'none',
                area: 'garden',
                bgm: 'biodome',
                // walkability-editor で生成（biodome_garden レイアウトを反映）
                walkableRects: [
                    { x: 417, y: 71,  width: 32,  height: 87  },
                    { x: 371, y: 159, width: 123, height: 42  },
                    { x: 37,  y: 199, width: 761, height: 59  },
                    { x: 177, y: 156, width: 27,  height: 41  },
                    { x: 252, y: 156, width: 23,  height: 40  },
                    { x: 205, y: 178, width: 43,  height: 17  },
                    { x: 201, y: 260, width: 67,  height: 41  },
                    { x: 269, y: 261, width: 229, height: 9   },
                    { x: 366, y: 273, width: 132, height: 43  },
                    { x: 413, y: 321, width: 45,  height: 76  },
                    { x: 406, y: 399, width: 17,  height: 18  },
                    { x: 444, y: 401, width: 14,  height: 16  },
                    { x: 615, y: 260, width: 77,  height: 14  },
                    { x: 614, y: 276, width: 32,  height: 119 },
                    { x: 408, y: 421, width: 51,  height: 24  }
                ],
                buildings: [
                    { x: 452, y: 71,  width: 348, height: 87,  type: 'collision', collisionOnly: true },
                    { x: 499, y: 161, width: 106, height: 40,  type: 'collision', collisionOnly: true },
                    { x: 657, y: 166, width: 143, height: 29,  type: 'collision', collisionOnly: true },
                    { x: 461, y: 318, width: 50,  height: 123, type: 'collision', collisionOnly: true },
                    { x: 500, y: 263, width: 111, height: 55,  type: 'collision', collisionOnly: true },
                    { x: 513, y: 319, width: 96,  height: 45,  type: 'collision', collisionOnly: true },
                    { x: 514, y: 367, width: 64,  height: 82,  type: 'collision', collisionOnly: true },
                    { x: 582, y: 400, width: 217, height: 48,  type: 'collision', collisionOnly: true },
                    { x: 649, y: 279, width: 147, height: 115, type: 'collision', collisionOnly: true },
                    { x: 696, y: 257, width: 102, height: 18,  type: 'collision', collisionOnly: true },
                    { x: 1,   y: 77,  width: 414, height: 76,  type: 'collision', collisionOnly: true },
                    { x: 278, y: 155, width: 94,  height: 36,  type: 'collision', collisionOnly: true },
                    { x: 46,  y: 157, width: 127, height: 34,  type: 'collision', collisionOnly: true },
                    { x: 207, y: 156, width: 42,  height: 17,  type: 'collision', collisionOnly: true },
                    { x: 31,  y: 265, width: 168, height: 125, type: 'collision', collisionOnly: true },
                    { x: 202, y: 304, width: 67,  height: 84,  type: 'collision', collisionOnly: true },
                    { x: 269, y: 272, width: 95,  height: 112, type: 'collision', collisionOnly: true },
                    { x: 366, y: 316, width: 45,  height: 68,  type: 'collision', collisionOnly: true },
                    { x: 32,  y: 390, width: 369, height: 59,  type: 'collision', collisionOnly: true },
                    { x: 425, y: 399, width: 16,  height: 19,  type: 'collision', collisionOnly: true }
                ],
                exits: [
                    // 西 → 明治神宮 南参道。spawnは shrine の東側 walkable 内
                    { x: 1, y: 186, width: 39, height: 89, to: 'shrine_south_gate', direction: 'west', spawnX: 700, spawnY: 195 }
                    // ※ 北 (414, 54) と 東 (754, 207) と 南 (415, 384) は隣接マップ未定義のため保留
                ],
                npcs: [
                    // ★リク加入は植物園(第2章・堕神戦)。x/yは【BASE座標】=prepareScrollableMapが×worldScale(1.55)してWORLD化する。
                    //   2026-07-12: 旧(620,340)はスナップ先が右下植え込みの上に見えたため、正面広場(620,235)へ正式移設
                    //   (検証ハーネスで walkable/free=4 確認済・スナップ不要の素の可動点)。
                    //   名前'リク'を checkInteractions が engageRiku へ流す。isNPCHiddenが rikuJoined で非表示化。
                    { x: 620, y: 235, emoji: '🛡️', name: 'リク', dialogue: '…誰だ。俺に、構うな。' }
                ]
            }
        };

        Object.values(screenMaps).forEach(map => this.prepareScrollableMap(map));
        Object.assign(this.maps, screenMaps);
        this.applyLegacyImageFallbacks();
        this.applyWalkabilityOverrides();
    }

    applyWalkabilityOverrides() {
        const previewParam = (() => {
            try {
                const params = new URLSearchParams(window.location.search || '');
                return params.get('walkabilityPreview');
            } catch {
                return null;
            }
        })();
        const overridesDisabled = previewParam === '0' || previewParam === 'false' || previewParam === 'off';
        const previewEnabled = previewParam === '1' || previewParam === 'true' || previewParam === 'on';

        if (overridesDisabled) return;

        const overrides = {};

        // 1) ソース焼き込みデフォルト（全端末・本番で有効。最も低い優先度）
        const baked = (typeof window !== 'undefined' && window.MAP_WALKABILITY_DEFAULTS) || null;
        if (baked) {
            Object.entries(baked).forEach(([mapId, data]) => {
                overrides[mapId] = { ...(overrides[mapId] || {}), ...(data || {}) };
            });
        }

        // 2) localStorage（エディタの即時プレビュー。?walkabilityPreview=1 の時のみ適用。
        //    通常プレイで常に焼き込みを上書きすると「最新ベイクが反映されない」
        //    「古いエディタ保存が残り続ける」事故の温床になるため v11 で導入したゲート）
        if (previewEnabled && typeof localStorage !== 'undefined') {
            const storageKeys = [
                'rpg-map-editor-v1',
                'deusCodeWalkabilityOverrides'
            ];

            storageKeys.forEach(storageKey => {
                try {
                    const stored = JSON.parse(localStorage.getItem(storageKey) || '{}');
                    Object.entries(stored).forEach(([mapId, data]) => {
                        overrides[mapId] = {
                            ...(overrides[mapId] || {}),
                            ...(data || {})
                        };
                    });
                } catch (error) {
                    console.warn(`[Map] Failed to parse ${storageKey}:`, error);
                }
            });
        }

        if (Object.keys(overrides).length === 0) return;

        Object.entries(overrides).forEach(([mapId, data]) => {
            const targetMapId = this.normalizeMapId(mapId);
            const map = this.maps[targetMapId] || this.maps[mapId];
            if (!map || !data) return;

            const scale = map.worldScale || 1;
            const normalizeRect = rect => {
                const x = Number(rect.x);
                const y = Number(rect.y);
                const width = Number(rect.width);
                const height = Number(rect.height);
                if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
                return {
                    x: Math.round(x * scale),
                    y: Math.round(y * scale),
                    width: Math.round(width * scale),
                    height: Math.round(height * scale)
                };
            };

            const normalizeExit = exit => {
                if (!exit.to) return null;
                const rect = normalizeRect(exit);
                if (!rect) return null;

                const spawnX = Number(exit.spawnX);
                const spawnY = Number(exit.spawnY);
                return {
                    ...exit,
                    ...rect,
                    to: exit.to || '',
                    // 店舗エディタが省略した南口の向きは元のマップ定義から引き継ぐ。
                    direction: exit.direction || map.exits?.find(e => e.to === exit.to)?.direction || '',
                    spawnX: Number.isFinite(spawnX) ? Math.round(spawnX) : undefined,
                    spawnY: Number.isFinite(spawnY) ? Math.round(spawnY) : undefined
                };
            };

            if (Array.isArray(data.walkableRects)) {
                // 空配列が来たら whitelist を解除＝「全域可動モード」（障害物 collisionRects だけで判定）。
                // 非空ならその矩形群で whitelist。キー自体が無い場合はソース定義を維持。
                map.walkableRects = data.walkableRects.map(normalizeRect).filter(Boolean);
            }

            if (Array.isArray(data.collisionRects)) {
                map.buildings = data.collisionRects
                    .map(normalizeRect)
                    .filter(Boolean)
                    .map(rect => ({
                        ...rect,
                        type: 'collision',
                        collisionOnly: true
                    }));
            }

            if (Array.isArray(data.exits)) {
                const exits = data.exits.map(normalizeExit).filter(Boolean);
                if (exits.length > 0) map.exits = exits;
            }

            // ★可動域の手動調整(エディタ由来) — WORLD座標で保存(collisionRectsのBASE慣習とは別機構)。
            //   walkAllow=緑(強制歩行可・carve)、walkBlock=赤(追加ブロック)。isMapPositionWalkableが直接参照。
            //   object-layer/scale経路に干渉しないよう、ここではスケールせずWORLDのまま保持する。
            const worldRect = rect => {
                const x = Number(rect.x), y = Number(rect.y), w = Number(rect.width), h = Number(rect.height);
                if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return null;
                return { x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h) };
            };
            if (Array.isArray(data.walkAllow)) map.walkAllow = data.walkAllow.map(worldRect).filter(Boolean);
            if (Array.isArray(data.walkBlock)) map.walkBlock = data.walkBlock.map(worldRect).filter(Boolean);
            // ★原・非可動域(buildings)のうち、エディタで「削除」された矩形(WORLD座標)。判定時にスキップ=真の削除。
            if (Array.isArray(data.collDelete)) map.collDelete = data.collDelete.map(worldRect).filter(Boolean);
            // ★作り直しモード: trueなら原の非可動域(whitelist/footprint等)を無視し、既定で全可動。
            //   walkBlock(赤)で引いた壁だけが非可動になる。大きすぎる原の壁を破棄して引き直す用。
            if ('ignoreBaseCollision' in data) map.ignoreBaseCollision = !!data.ignoreBaseCollision;

            this.constrainMapNPCsToWalkable(map);
            console.log(`[Map] Applied walkability override: ${mapId} -> ${targetMapId}`);
        });
    }

    isObjectLayerMap(mapOrId) {
        const map = typeof mapOrId === 'string'
            ? this.maps[this.normalizeMapId(mapOrId)]
            : mapOrId;
        return !!(map && map.objectLayer === true && Array.isArray(map.objects));
    }

    isCurrentObjectLayerMap() {
        return this.isObjectLayerMap(this.currentMap);
    }

    applyObjectLayerDefinitions() {
        const payload = {};
        const baked = (typeof window !== 'undefined' && window.MAP_OBJECTS) || null;
        if (baked) {
            Object.entries(baked).forEach(([mapId, data]) => {
                payload[mapId] = { ...(payload[mapId] || {}), ...(data || {}) };
            });
        }

        const previewEnabled = (() => {
            try {
                const params = new URLSearchParams(window.location.search || '');
                const value = params.get('objectsPreview');
                return value === '1' || value === 'true' || value === 'on';
            } catch {
                return false;
            }
        })();

        if (previewEnabled && typeof localStorage !== 'undefined') {
            try {
                const stored = JSON.parse(localStorage.getItem('deusCodeMapObjects') || '{}');
                Object.entries(stored).forEach(([mapId, data]) => {
                    payload[mapId] = { ...(payload[mapId] || {}), ...(data || {}) };
                });
            } catch (error) {
                console.warn('[Map] Failed to parse object-layer preview data:', error);
            }
        }

        Object.entries(payload).forEach(([mapId, data]) => {
            const targetMapId = this.normalizeMapId(mapId);
            const map = this.maps[targetMapId] || this.maps[mapId];
            if (!map || !data || !Array.isArray(data.objects)) return;

            const scale = map.worldScale || 1;
            const objects = data.objects
                .map((object, index) => this.resolveMapObject(object, scale, index))
                .filter(Boolean);

            if (typeof data.image === 'string' && data.image) {
                map.image = data.image;
            }
            if (Array.isArray(data.exits)) {
                const exits = data.exits
                    .map(exit => this.resolveObjectLayerExit(exit, scale))
                    .filter(Boolean);
                if (exits.length > 0) map.exits = exits;
            }
            map.objectLayer = true;
            map.objectSource = data.objects.map(object => ({ ...object }));
            map.objects = objects;
            // ★MAP_OBJECTS側のnpcs(ボス/加入NPC)を注入。従来は未注入でアルコン/リヴァイ/真デウスが
            //   どのアクティブマップにも現れず第3章以降がsoftlockしていた。座標はBASE→×scaleでWORLD化し、
            //   既存npcs(雑魚/ドローン等)へマージ(重複idは除外)。isNPCHidden/名前ハンドラがそのまま発火する。
            if (Array.isArray(data.npcs) && data.npcs.length) {
                const existing = map.npcs || [];
                const seen = new Set(existing.map(n => n && (n.id || n.name)));
                const injected = data.npcs
                    .filter(n => n && !seen.has(n.id || n.name))
                    .map(n => ({ ...n, x: Math.round((Number(n.x) || 0) * scale), y: Math.round((Number(n.y) || 0) * scale) }));
                map.npcs = [...existing, ...injected];
            }
            map.walkableRects = [];
            map.drawProceduralObjects = false;
            this.rebuildObjectLayerCollisions(map);
            this.constrainMapNPCsToWalkable(map);
            console.log(`[Map] Applied object layer: ${mapId} -> ${targetMapId} (${objects.length} objects)`);
        });
    }

    resolveObjectLayerExit(exit, scale = 1) {
        if (!exit || !exit.to) return null;
        const x = Number(exit.x);
        const y = Number(exit.y);
        const width = Number(exit.width);
        const height = Number(exit.height);
        if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;

        const spawnX = Number(exit.spawnX);
        const spawnY = Number(exit.spawnY);
        return {
            ...exit,
            x: Math.round(x * scale),
            y: Math.round(y * scale),
            width: Math.round(width * scale),
            height: Math.round(height * scale),
            to: exit.to,
            direction: exit.direction || '',
            spawnX: Number.isFinite(spawnX) ? Math.round(spawnX) : undefined,
            spawnY: Number.isFinite(spawnY) ? Math.round(spawnY) : undefined
        };
    }

    resolveMapObject(object, scale = 1, index = 0) {
        if (!object || !object.kind) return null;
        const catalog = (typeof window !== 'undefined' && window.OBJECT_CATALOG) || {};
        const defaults = catalog[object.kind] || {};
        const baseFootprint = {
            ...(defaults.footprint || {}),
            ...(object.footprint || {})
        };
        const merged = {
            ...defaults,
            ...object,
            footprint: baseFootprint
        };

        const x = Number(merged.x);
        const y = Number(merged.y);
        if (![x, y].every(Number.isFinite)) return null;

        const w = Number.isFinite(Number(merged.w)) ? Number(merged.w) : 0;
        const h = Number.isFinite(Number(merged.h)) ? Number(merged.h) : 0;
        const fpW = Number(baseFootprint.w);
        const fpH = Number(baseFootprint.h);
        if (![fpW, fpH].every(Number.isFinite) || fpW <= 0 || fpH <= 0) return null;

        const scaled = {
            ...merged,
            id: merged.id || `${merged.kind}_${index}`,
            x: Math.round(x * scale),
            y: Math.round(y * scale),
            w: Math.round(w * scale),
            h: Math.round(h * scale),
            footprint: {
                w: Math.round(fpW * scale),
                h: Math.round(fpH * scale)
            },
            solid: merged.solid !== false,
            visible: merged.visible !== false,
            __objectLayer: true
        };

        if (Number.isFinite(Number(merged.z))) {
            scaled.z = Math.round(Number(merged.z) * scale);
        }

        return scaled;
    }

    getObjectFootprintRect(object) {
        if (!object || !object.footprint) return null;
        const width = Number(object.footprint.w);
        const height = Number(object.footprint.h);
        if (![object.x, object.y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
        return {
            x: Math.round(object.x - width / 2),
            y: Math.round(object.y - height),
            width: Math.round(width),
            height: Math.round(height)
        };
    }

    rebuildObjectLayerCollisions(map) {
        if (!this.isObjectLayerMap(map)) return;
        map.buildings = map.objects
            .filter(object => object.solid !== false)
            .map(object => {
                const rect = this.getObjectFootprintRect(object);
                if (!rect) return null;
                return {
                    ...rect,
                    type: 'collision',
                    collisionOnly: true,
                    objectLayer: true,
                    objectKind: object.kind,
                    objectId: object.id
                };
            })
            .filter(Boolean);
    }

    prepareScrollableMap(map) {
        if (!map || map.preparedForScroll) return;

        const scale = 1.55;
        map.preparedForScroll = true;
        map.worldScale = scale;
        map.worldWidth = Math.round(this.baseWidth * scale);
        map.worldHeight = Math.round(this.baseHeight * scale);

        const scaleRect = rect => ({
            ...rect,
            x: Math.round(rect.x * scale),
            y: Math.round(rect.y * scale),
            width: Math.round(rect.width * scale),
            height: Math.round(rect.height * scale)
        });

        if (map.walkableRects) map.walkableRects = map.walkableRects.map(scaleRect);
        if (map.buildings) map.buildings = map.buildings.map(scaleRect);
        if (map.exits) map.exits = map.exits.map(scaleRect);
        if (map.npcs) {
            map.npcs = map.npcs.map(npc => {
                const sx = Math.round(npc.x * scale);
                const sy = Math.round(npc.y * scale);
                return {
                    ...npc,
                    x: sx,
                    y: sy,
                    originX: sx,
                    originY: sy,
                    wanderPhase: Math.random() * Math.PI * 2, // 位相(将来の表情・タイミング差異用に保持)
                    facing: npc.facing || 'down',
                    animTime: 0,
                    isMoving: false,
                    // 宣言的 move フィールド(BASE座標)から徘徊コントローラを構築。
                    // move 無し/static は null=静止（既存NPCの挙動を完全維持）。
                    _patrol: this.buildPatrolController(npc, scale, sx, sy)
                };
            });
            this.constrainMapNPCsToWalkable(map);
        }
        if (map.savePoint) {
            map.savePoint = {
                ...map.savePoint,
                x: Math.round(map.savePoint.x * scale),
                y: Math.round(map.savePoint.y * scale)
            };
        }
    }

    applyLegacyImageFallbacks() {
        const fallbackMapImages = {
            shinjuku_city: 'assets/maps/shinjuku_center_plaza.png',
            subway_entrance: 'assets/maps/shinjuku_station_gate.png',
            biodome_garden: 'assets/maps/biodome_gate.png',
            black_market: 'assets/maps/black_market_entrance.png',
            shrine_path: 'assets/maps/shrine_south_gate.png',
            tokyo_gov: 'assets/maps/tokyo_gov_approach.png',
            deep_tunnel: 'assets/maps/subway_concourse_a.png',
            deep_tunnel_2: 'assets/maps/subway_concourse_a.png',
            deep_tunnel_3: 'assets/maps/subway_concourse_a.png',
            deep_tunnel_4: 'assets/maps/subway_concourse_a.png',
            // deep_tunnel_boss(深淵の玉座): 流用の都庁街路は完全不整合、画像なしのvoidは空きすぎ→
            //   clean subway(地下の大広間)を背景に、発光する玉座(dark_throne)と真・デウスを据える。
            deep_tunnel_boss: 'assets/maps/subway_concourse_a_clean_v1.png',
            shopping_district: 'assets/maps/shopping_street_north.png',
            residential_area: 'assets/maps/residential_street.png',
            house_1: 'assets/maps/house_1.png',
            shrine_inner: 'assets/maps/shrine_south_gate.png',
            tokyo_gov_floor2: 'assets/maps/tokyo_gov_floor2.png',
            tokyo_gov_floor3: 'assets/maps/tokyo_gov_floor3.png'
        };

        // legacy マップ用の詳細 walkable データ（walkability-editor で生成）
        const legacyWalkabilityDetails = {
            deep_tunnel_boss: {
                walkableRects: [
                    { x: 226, y: 94,  width: 71,  height: 82  },
                    { x: 299, y: 116, width: 151, height: 58  },
                    { x: 452, y: 103, width: 116, height: 47  },
                    { x: 484, y: 151, width: 46,  height: 80  },
                    { x: 532, y: 148, width: 130, height: 24  },
                    { x: 282, y: 180, width: 37,  height: 46  },
                    { x: 344, y: 175, width: 107, height: 232 },
                    { x: 186, y: 270, width: 432, height: 39  },
                    { x: 178, y: 227, width: 51,  height: 46  },
                    { x: 158, y: 251, width: 122, height: 33  },
                    { x: 574, y: 174, width: 45,  height: 28  },
                    { x: 683, y: 151, width: 67,  height: 30  },
                    { x: 682, y: 182, width: 48,  height: 111 },
                    { x: 646, y: 267, width: 54,  height: 113 },
                    { x: 453, y: 357, width: 193, height: 24  },
                    { x: 574, y: 332, width: 46,  height: 23  },
                    { x: 732, y: 208, width: 50,  height: 32  },
                    { x: 32,  y: 154, width: 87,  height: 31  },
                    { x: 72,  y: 191, width: 49,  height: 85  },
                    { x: 3,   y: 204, width: 65,  height: 36  },
                    { x: 92,  y: 283, width: 63,  height: 98  },
                    { x: 127, y: 266, width: 29,  height: 14  },
                    { x: 157, y: 356, width: 187, height: 25  },
                    { x: 188, y: 335, width: 41,  height: 17  }
                ],
                collisionRects: [
                    { x: 453, y: 154, width: 30,  height: 113 },
                    { x: 488, y: 233, width: 43,  height: 26  },
                    { x: 529, y: 175, width: 44,  height: 75  },
                    { x: 576, y: 207, width: 48,  height: 17  },
                    { x: 620, y: 182, width: 26,  height: 74  },
                    { x: 648, y: 199, width: 33,  height: 68  },
                    { x: 666, y: 148, width: 14,  height: 52  },
                    { x: 677, y: 136, width: 90,  height: 13  },
                    { x: 732, y: 186, width: 68,  height: 17  },
                    { x: 751, y: 152, width: 49,  height: 26  },
                    { x: 570, y: 59,  width: 102, height: 88  },
                    { x: 4,   y: 75,  width: 221, height: 78  },
                    { x: 95,  y: 3,   width: 246, height: 63  },
                    { x: 247, y: 71,  width: 104, height: 20  },
                    { x: 298, y: 93,  width: 54,  height: 21  },
                    { x: 230, y: 179, width: 50,  height: 68  },
                    { x: 122, y: 157, width: 11,  height: 104 },
                    { x: 156, y: 178, width: 21,  height: 74  },
                    { x: 180, y: 206, width: 46,  height: 17  },
                    { x: 137, y: 211, width: 20,  height: 51  },
                    { x: 1,   y: 157, width: 28,  height: 40  },
                    { x: 30,  y: 188, width: 40,  height: 13  },
                    { x: 4,   y: 244, width: 54,  height: 37  },
                    { x: 4,   y: 281, width: 85,  height: 155 },
                    { x: 90,  y: 387, width: 91,  height: 52  },
                    { x: 182, y: 384, width: 163, height: 59  },
                    { x: 157, y: 287, width: 28,  height: 64  },
                    { x: 186, y: 316, width: 56,  height: 15  },
                    { x: 233, y: 310, width: 86,  height: 44  },
                    { x: 320, y: 179, width: 23,  height: 73  },
                    { x: 284, y: 231, width: 33,  height: 27  },
                    { x: 323, y: 312, width: 20,  height: 34  },
                    { x: 462, y: 310, width: 109, height: 45  },
                    { x: 574, y: 317, width: 43,  height: 13  },
                    { x: 623, y: 285, width: 21,  height: 61  },
                    { x: 736, y: 244, width: 64,  height: 190 },
                    { x: 705, y: 296, width: 28,  height: 83  },
                    { x: 452, y: 383, width: 284, height: 54  }
                ]
            },
            tokyo_gov_floor3: {
                walkableRects: [
                    { x: 49,  y: 160, width: 73,  height: 26  },
                    { x: 3,   y: 203, width: 115, height: 51  },
                    { x: 67,  y: 161, width: 48,  height: 129 },
                    { x: 89,  y: 260, width: 263, height: 28  },
                    { x: 352, y: 259, width: 378, height: 30  },
                    { x: 684, y: 168, width: 73,  height: 15  },
                    { x: 685, y: 186, width: 47,  height: 98  },
                    { x: 734, y: 206, width: 51,  height: 32  },
                    { x: 352, y: 88,  width: 99,  height: 321 },
                    { x: 270, y: 119, width: 84,  height: 50  },
                    { x: 453, y: 115, width: 80,  height: 49  },
                    { x: 105, y: 287, width: 45,  height: 87  },
                    { x: 155, y: 349, width: 548, height: 26  },
                    { x: 644, y: 292, width: 57,  height: 57  }
                ],
                collisionRects: [
                    { x: 451, y: 168, width: 40,  height: 87  },
                    { x: 497, y: 219, width: 184, height: 36  },
                    { x: 636, y: 132, width: 46,  height: 80  },
                    { x: 688, y: 90,  width: 111, height: 72  },
                    { x: 761, y: 164, width: 32,  height: 19  },
                    { x: 738, y: 187, width: 47,  height: 14  },
                    { x: 737, y: 243, width: 57,  height: 197 },
                    { x: 626, y: 378, width: 105, height: 53  },
                    { x: 705, y: 293, width: 28,  height: 82  },
                    { x: 455, y: 292, width: 186, height: 54  },
                    { x: 154, y: 294, width: 196, height: 54  },
                    { x: 106, y: 379, width: 242, height: 60  },
                    { x: 455, y: 379, width: 168, height: 56  },
                    { x: 123, y: 149, width: 144, height: 108 },
                    { x: 269, y: 173, width: 82,  height: 83  },
                    { x: 275, y: 63,  width: 73,  height: 53  },
                    { x: 454, y: 74,  width: 82,  height: 37  },
                    { x: 538, y: 120, width: 95,  height: 49  },
                    { x: 497, y: 169, width: 37,  height: 25  },
                    { x: 0,   y: 98,  width: 127, height: 59  },
                    { x: 0,   y: 161, width: 42,  height: 38  },
                    { x: 5,   y: 262, width: 59,  height: 31  },
                    { x: 30,  y: 294, width: 70,  height: 88  }
                ]
            }
        };

        Object.entries(fallbackMapImages).forEach(([mapId, image]) => {
            const map = this.maps[mapId];
            if (!map) return;

            map.image = map.image || image;
            map.gridColor = 'transparent';
            map.drawProceduralObjects = false;

            const detail = legacyWalkabilityDetails[mapId];
            if (detail && Array.isArray(detail.walkableRects) && detail.walkableRects.length > 0) {
                map.walkableRects = detail.walkableRects.map(rect => ({ ...rect }));
                map.buildings = (detail.collisionRects || []).map(rect => ({
                    ...rect,
                    type: 'collision',
                    collisionOnly: true
                }));
            } else {
                map.buildings = [];
                map.walkableRects = [
                    { x: 18, y: 18, width: this.baseWidth - 36, height: this.baseHeight - 36 }
                ];
            }

            this.prepareScrollableMap(map);
        });

        this.retargetLegacyExits();
    }

    retargetLegacyExits() {
        const retargets = {
            shopping_district: 'shopping_street_north',
            residential_area: 'residential_street',
            shinjuku_city: 'shinjuku_center_plaza',
            subway_entrance: 'shinjuku_station_gate',
            shrine_path: 'shrine_south_gate',
            tokyo_gov: 'tokyo_gov_approach'
        };

        const screenMapIds = new Set([
            'shinjuku_center_plaza',
            'shinjuku_station_gate',
            'subway_concourse_a',
            'shopping_street_north',
            'shopping_street_south',
            'black_market_entrance',
            'residential_street',
            'shrine_south_gate',
            'tokyo_gov_approach',
            'biodome_gate'
        ]);

        Object.entries(this.maps).forEach(([mapId, map]) => {
            if (screenMapIds.has(mapId)) return;
            (map.exits || []).forEach(exit => {
                if (retargets[exit.to]) exit.to = retargets[exit.to];
            });
        });
    }

    applyShopImageMapOverrides() {
        const shopMapIds = [
            'shop_weapon',
            'shop_armor',
            'shop_item',
            'shop_magic',
            'shop_inn',
            'shop_guild',
            'shop_bank',
            'shop_black_market'
        ];

        const shopNpcLayouts = {
            shop_weapon: {
                '武器商人リョウ': { x: 400, y: 292 }
            },
            shop_armor: {
                '防具商人サクラ': { x: 400, y: 292 }
            },
            shop_item: {
                'アイテム商人ユウキ': { x: 400, y: 292 }
            },
            shop_magic: {
                '魔法商人ミコト': { x: 400, y: 292 }
            },
            shop_inn: {
                '宿屋の主人': { x: 400, y: 292 }
            },
            shop_guild: {
                'ギルドマスター': { x: 400, y: 292 },
                '冒険者A': { x: 300, y: 355 },
                '冒険者B': { x: 500, y: 355 }
            },
            shop_bank: {
                // 入口から入ってすぐの正面（通り道）に立たないよう、中央カウンターの前の右寄りへ
                '銀行員': { x: 505, y: 322 }
            },
            shop_black_market: {
                '闇商人': { x: 400, y: 292 }
            }
        };

        // walkability-editor で個別調整したショップの詳細データ
        const shopWalkabilityDetails = {
            shop_weapon: {
                walkableRects: [ { x: 16, y: 58, width: 768, height: 392 } ],
                collisionRects: [ { x: 0, y: 0, width: 800, height: 140 }, { x: 0, y: 140, width: 155, height: 90 }, { x: 645, y: 140, width: 155, height: 90 }, { x: 0, y: 230, width: 115, height: 170 }, { x: 685, y: 230, width: 115, height: 170 }, { x: 260, y: 177, width: 280, height: 85 }, { x: 0, y: 397, width: 310, height: 53 }, { x: 490, y: 397, width: 310, height: 53 }, { x: 310, y: 367, width: 43, height: 83 }, { x: 447, y: 367, width: 43, height: 83 } ]
            },
            shop_armor: {
                walkableRects: [ { x: 16, y: 58, width: 768, height: 392 } ],
                collisionRects: [ { x: 0, y: 0, width: 800, height: 145 }, { x: 0, y: 145, width: 157, height: 78 }, { x: 0, y: 223, width: 123, height: 177 }, { x: 643, y: 145, width: 157, height: 78 }, { x: 680, y: 223, width: 120, height: 177 }, { x: 650, y: 297, width: 30, height: 66 }, { x: 260, y: 177, width: 280, height: 93 }, { x: 0, y: 397, width: 310, height: 53 }, { x: 490, y: 397, width: 310, height: 53 }, { x: 310, y: 363, width: 43, height: 87 }, { x: 447, y: 363, width: 43, height: 87 } ]
            },
            shop_item: {
                walkableRects: [ { x: 16, y: 58, width: 768, height: 392 } ],
                collisionRects: [ { x: 0, y: 0, width: 800, height: 140 }, { x: 0, y: 140, width: 150, height: 87 }, { x: 0, y: 227, width: 117, height: 173 }, { x: 650, y: 140, width: 150, height: 87 }, { x: 663, y: 227, width: 137, height: 173 }, { x: 247, y: 177, width: 306, height: 90 }, { x: 0, y: 397, width: 303, height: 53 }, { x: 497, y: 397, width: 303, height: 53 }, { x: 303, y: 363, width: 50, height: 87 }, { x: 447, y: 363, width: 50, height: 87 } ]
            },
            shop_magic: {
                walkableRects: [ { x: 16, y: 58, width: 768, height: 392 } ],
                collisionRects: [ { x: 0, y: 0, width: 800, height: 140 }, { x: 0, y: 140, width: 150, height: 80 }, { x: 0, y: 220, width: 100, height: 180 }, { x: 107, y: 303, width: 30, height: 70 }, { x: 110, y: 370, width: 57, height: 30 }, { x: 677, y: 140, width: 123, height: 80 }, { x: 700, y: 220, width: 100, height: 180 }, { x: 663, y: 303, width: 27, height: 70 }, { x: 630, y: 363, width: 70, height: 37 }, { x: 227, y: 163, width: 60, height: 110 }, { x: 513, y: 163, width: 60, height: 110 }, { x: 280, y: 193, width: 240, height: 80 }, { x: 0, y: 400, width: 297, height: 50 }, { x: 503, y: 400, width: 297, height: 50 }, { x: 297, y: 360, width: 40, height: 90 }, { x: 463, y: 360, width: 40, height: 90 } ]
            },
            shop_inn: {
                walkableRects: [ { x: 16, y: 58, width: 768, height: 392 } ],
                collisionRects: [ { x: 0, y: 0, width: 800, height: 100 }, { x: 0, y: 40, width: 140, height: 250 }, { x: 140, y: 150, width: 62, height: 90 }, { x: 200, y: 100, width: 50, height: 43 }, { x: 660, y: 40, width: 140, height: 250 }, { x: 598, y: 150, width: 62, height: 90 }, { x: 527, y: 100, width: 53, height: 43 }, { x: 277, y: 133, width: 246, height: 90 }, { x: 117, y: 287, width: 126, height: 113 }, { x: 73, y: 280, width: 34, height: 120 }, { x: 557, y: 287, width: 126, height: 113 }, { x: 693, y: 280, width: 34, height: 120 }, { x: 0, y: 290, width: 73, height: 110 }, { x: 727, y: 290, width: 73, height: 110 }, { x: 0, y: 400, width: 293, height: 50 }, { x: 507, y: 400, width: 293, height: 50 }, { x: 293, y: 360, width: 54, height: 90 }, { x: 453, y: 360, width: 54, height: 90 } ]
            },
            shop_guild: {
                walkableRects: [ { x: 16, y: 58, width: 768, height: 392 } ],
                collisionRects: [ { x: 0, y: 0, width: 800, height: 145 }, { x: 0, y: 145, width: 103, height: 32 }, { x: 0, y: 177, width: 77, height: 223 }, { x: 73, y: 320, width: 24, height: 27 }, { x: 50, y: 357, width: 23, height: 40 }, { x: 700, y: 145, width: 100, height: 255 }, { x: 273, y: 153, width: 254, height: 84 }, { x: 120, y: 230, width: 140, height: 143 }, { x: 540, y: 230, width: 140, height: 143 }, { x: 0, y: 397, width: 323, height: 53 }, { x: 477, y: 397, width: 323, height: 53 }, { x: 323, y: 360, width: 27, height: 90 }, { x: 450, y: 360, width: 27, height: 90 } ]
            },
            shop_bank: {
                walkableRects: [ { x: 16, y: 58, width: 768, height: 392 } ],
                // 絵に合わせて直した（以前は中央カウンターに判定が無く素通りでき、何も無い床に壁があった）
                collisionRects: [ { x: 0, y: 0, width: 800, height: 56 }, { x: 0, y: 56, width: 88, height: 338 }, { x: 776, y: 56, width: 24, height: 394 }, { x: 18, y: 40, width: 117, height: 150 }, { x: 195, y: 66, width: 32, height: 54 }, { x: 230, y: 56, width: 330, height: 118 }, { x: 560, y: 24, width: 150, height: 120 }, { x: 694, y: 170, width: 96, height: 192 }, { x: 240, y: 205, width: 305, height: 95 }, { x: 290, y: 352, width: 46, height: 82 }, { x: 440, y: 352, width: 46, height: 82 }, { x: 100, y: 335, width: 36, height: 45 }, { x: 640, y: 335, width: 36, height: 45 } ]
            },
            shop_black_market: {
                walkableRects: [ { x: 16, y: 58, width: 768, height: 392 } ],
                collisionRects: [ { x: 0, y: 0, width: 800, height: 130 }, { x: 0, y: 130, width: 110, height: 90 }, { x: 0, y: 220, width: 93, height: 153 }, { x: 137, y: 143, width: 113, height: 107 }, { x: 93, y: 280, width: 164, height: 93 }, { x: 253, y: 307, width: 27, height: 40 }, { x: 297, y: 130, width: 206, height: 67 }, { x: 577, y: 150, width: 73, height: 97 }, { x: 537, y: 193, width: 36, height: 67 }, { x: 693, y: 130, width: 107, height: 243 }, { x: 493, y: 253, width: 50, height: 120 }, { x: 547, y: 280, width: 146, height: 80 }, { x: 0, y: 400, width: 317, height: 50 }, { x: 483, y: 400, width: 317, height: 50 }, { x: 317, y: 370, width: 33, height: 80 }, { x: 450, y: 370, width: 33, height: 80 } ]
            }
        };

        shopMapIds.forEach(mapId => {
            const map = this.maps[mapId];
            if (!map) return;

            map.gridColor = 'transparent';
            map.drawProceduralObjects = false;

            const detail = shopWalkabilityDetails[mapId];
            if (detail && Array.isArray(detail.walkableRects) && detail.walkableRects.length > 0) {
                map.walkableRects = detail.walkableRects.map(rect => ({ ...rect }));
                map.buildings = (detail.collisionRects || []).map(rect => ({
                    ...rect,
                    type: 'collision',
                    collisionOnly: true
                }));
            } else {
                map.walkableRects = [
                    { x: 24, y: 72, width: 752, height: 354 }
                ];
                map.buildings = [
                    { x: 0, y: 0, width: 800, height: 24, type: 'collision', collisionOnly: true },
                    { x: 0, y: 0, width: 18, height: 450, type: 'collision', collisionOnly: true },
                    { x: 782, y: 0, width: 18, height: 450, type: 'collision', collisionOnly: true },
                    { x: 0, y: 426, width: 800, height: 24, type: 'collision', collisionOnly: true },
                    { x: 48, y: 112, width: 170, height: 230, type: 'collision', collisionOnly: true },
                    { x: 582, y: 112, width: 170, height: 230, type: 'collision', collisionOnly: true },
                    { x: 235, y: 126, width: 330, height: 96, type: 'collision', collisionOnly: true }
                ];
            }

            const npcLayout = shopNpcLayouts[mapId] || {};
            (map.npcs || []).forEach(npc => {
                const layout = npcLayout[npc.name];
                if (!layout) return;

                npc.x = layout.x;
                npc.y = layout.y;
                npc.originX = layout.x;
                npc.originY = layout.y;
                npc.facing = 'down';
                if (this.isShopStaffNPC(npc)) {
                    npc.static = true;
                } else if (/^冒険者/.test(npc.name || '')) {
                    npc.static = false;
                }
            });

            this.constrainMapNPCsToWalkable(map);
        });
    }

    removeLegacyMapDuplicates() {
        const legacyAliases = {
            shinjuku_city: 'shinjuku_center_plaza',
            subway_entrance: 'shinjuku_station_gate',
            biodome_garden: 'biodome_gate',
            shrine_path: 'shrine_south_gate',
            tokyo_gov: 'tokyo_gov_approach',
            shopping_district: 'shopping_street_north',
            residential_area: 'residential_street',
            black_market: 'black_market_entrance'
        };

        Object.entries(legacyAliases).forEach(([legacyId, canonicalId]) => {
            if (this.maps[canonicalId]) delete this.maps[legacyId];
        });
    }

    getMapScale(mapId = this.currentMap) {
        const map = this.maps[mapId];
        return map && map.worldScale ? map.worldScale : 1;
    }

    normalizeMapId(mapId) {
        const aliases = {
            shopping_district: 'shopping_street_north',
            residential_area: 'residential_street',
            shinjuku_city: 'shinjuku_center_plaza',
            subway_entrance: 'shinjuku_station_gate',
            black_market: 'black_market_entrance',
            shrine_path: 'shrine_south_gate',
            tokyo_gov: 'tokyo_gov_approach',
            biodome_garden: 'biodome_gate'
        };

        return aliases[mapId] || mapId;
    }

    getMapBounds(mapId = this.currentMap) {
        const map = this.maps[mapId];
        return {
            width: map && map.worldWidth ? map.worldWidth : this.baseWidth,
            height: map && map.worldHeight ? map.worldHeight : this.baseHeight
        };
    }

    updateCamera(playerX, playerY, canvas) {
        const bounds = this.getMapBounds();
        this.camera.x = Math.max(0, Math.min(bounds.width - canvas.width, playerX - canvas.width / 2));
        this.camera.y = Math.max(0, Math.min(bounds.height - canvas.height, playerY - canvas.height / 2));
    }

    worldToScreenPoint(x, y) {
        // 整数スナップ: 描画先を非整数にしないことで移動中スプライトの滲み/チラつきを防ぐ
        return {
            x: Math.round(x - this.camera.x),
            y: Math.round(y - this.camera.y)
        };
    }

    // ★全遷移共通: 来た扉(目的地B側の「Aへ戻る出口」=入ってきた扉)の真ん前に、マップ内を向いて出す。
    //   扉ボックスの内側エッジへ最小オフセットでアンカー→findClearSpawnPointで歩行可へスナップ。
    //   出発側の手書きspawnXYは場所ごとにバラつくため、通常遷移はこれで「来た扉の前」に統一する。
    returnDoorSpawn(map, scale) {
        if (!this.previousMap || !map || !Array.isArray(map.exits)) return null;
        const from = this.normalizeMapId(this.previousMap);
        const back = map.exits.find(e => this.normalizeMapId(e.to) === from);
        if (!back) return null;
        const WW = this.baseWidth * scale, WH = this.baseHeight * scale;
        const cx = back.x + (back.width || 0) / 2, cy = back.y + (back.height || 0) / 2;
        // 扉のある辺を direction(無ければ座標)で判定 → 内向き法線と facing。
        let edge = back.direction;
        if (!edge) {
            if (cx < WW * 0.15) edge = 'west';
            else if (cx > WW * 0.85) edge = 'east';
            else if (cy < WH * 0.15) edge = 'north';
            else edge = 'south';
        }
        const FACE = { west: 'right', east: 'left', north: 'down', south: 'up' };
        const NRM = { west: { ox: 1, oy: 0 }, east: { ox: -1, oy: 0 }, north: { ox: 0, oy: 1 }, south: { ox: 0, oy: -1 } };
        const nrm = NRM[edge] || { ox: 0, oy: 1 };
        const pad = Math.round(8 * scale);
        let ax, ay;
        if (edge === 'south') { ax = cx; ay = back.y - pad; }
        else if (edge === 'north') { ax = cx; ay = back.y + (back.height || 0) + pad; }
        else if (edge === 'west') { ax = back.x + (back.width || 0) + pad; ay = cy; }
        else { ax = back.x - pad; ay = cy; }
        const p = this.findClearSpawnPoint(map, Math.round(ax), Math.round(ay), 24, 3, nrm);
        return { x: p.x, y: p.y, facing: FACE[edge] || 'down' };
    }

    getSpawnPoint(exit, canvas) {
        const targetMap = this.normalizeMapId(exit.to);
        const map = this.maps[targetMap];
        const scale = this.getMapScale(targetMap);
        let spawn;
        const FACE = { north: 'up', south: 'down', west: 'left', east: 'right' };

        // エディタで確定した spawnX/spawnY が正本。通常遷移でも必ず最優先する。
        // 自動扉アンカーは座標未設定時だけのフォールバックに限定する。
        if (Number.isFinite(exit.spawnX) && Number.isFinite(exit.spawnY)) {
            const safe = this.keepArrivalClearOfBackExit(map, targetMap,
                this.findSafeSpawnPoint(map, Math.round(exit.spawnX * scale), Math.round(exit.spawnY * scale), 24));
            const facing = exit.spawnFace || FACE[exit.direction] || null;
            this._pendingSpawnFrom = null;
            this._pendingSpawnTo = null;
            return facing ? { x: safe.x, y: safe.y, facing } : safe;
        }

        // spawnXY 未設定のフォールバック: 来た扉の前へ自動アンカー → 進入方向 → 中央。
        const anchored = this.returnDoorSpawn(map, scale);
        if (anchored) {
            this._pendingSpawnFrom = null;
            this._pendingSpawnTo = null;
            return anchored;
        }

        const width = (canvas ? canvas.width : this.baseWidth) * scale;
        const height = (canvas ? canvas.height : this.baseHeight) * scale;

        if (exit.direction === 'north') spawn = { x: Math.round(width / 2), y: Math.round(height - 90 * scale) };
        else if (exit.direction === 'south') spawn = { x: Math.round(width / 2), y: Math.round(70 * scale) };
        else if (exit.direction === 'west') spawn = { x: Math.round(width - 90 * scale), y: Math.round(height / 2) };
        else if (exit.direction === 'east') spawn = { x: Math.round(90 * scale), y: Math.round(height / 2) };
        else spawn = { x: Math.round(width / 2), y: Math.round(height / 2) };

        // 片道出口等のフォールバックでも出発方向から内向き facing を与える。
        const sp = this.keepArrivalClearOfBackExit(map, targetMap, this.findSafeSpawnPoint(map, spawn.x, spawn.y, 24));
        this._pendingSpawnFrom = null;
        this._pendingSpawnTo = null;
        return FACE[exit.direction] ? { x: sp.x, y: sp.y, facing: FACE[exit.direction] } : sp;
    }

    getOptimizedImagePath(path) {
        if (typeof path !== 'string') return path;
        if (path.startsWith('assets/characters/sprites/') && (path.endsWith('_walk.png') || path.endsWith('_idle.png'))) {
            return path;
        }
        const webpEligible = (
            path.startsWith('assets/maps/') ||
            path.startsWith('assets/characters/') ||
            path.startsWith('assets/enemies/') ||
            path.startsWith('assets/objects/')
        );
        if (webpEligible && path.endsWith('.png')) {
            return path.replace(/\.png$/, '.webp');
        }
        return path;
    }

    getOptimizedMapImagePath(path) {
        return this.getOptimizedImagePath(path);
    }

    loadImageWithFallback(cache, cacheKey, originalPath, label = 'Image') {
        if (!originalPath) return null;
        if (cache[cacheKey]) return cache[cacheKey];

        const image = new Image();
        const optimizedPath = this.getOptimizedImagePath(originalPath);
        let usingFallback = optimizedPath === originalPath;

        image.decoding = 'async';
        image.onload = () => {
            console.log(`[${label}] Loaded image: ${usingFallback ? originalPath : optimizedPath}`);
        };
        image.onerror = () => {
            if (!usingFallback) {
                console.warn(`[${label}] Failed to load optimized image: ${optimizedPath}. Falling back to ${originalPath}`);
                usingFallback = true;
                image.src = `${originalPath}?v=${this.assetVersion}`;
                return;
            }
            console.warn(`[${label}] Failed to load image: ${originalPath}`);
        };

        cache[cacheKey] = image;
        image.src = `${optimizedPath}?v=${this.assetVersion}`;
        return image;
    }

    loadMapImage(mapOrId) {
        const map = typeof mapOrId === 'string'
            ? this.maps[this.normalizeMapId(mapOrId)]
            : mapOrId;
        if (!map || !map.image) return null;
        return this.loadImageWithFallback(this.mapImages, map.image, map.image, 'Map');
    }

    loadSpriteImage(path) {
        if (!path) return null;
        return this.loadImageWithFallback(this.spriteImages, path, path, 'Sprite');
    }

    loadObjectImage(path) {
        if (!path) return null;
        return this.loadImageWithFallback(this.objectImages, path, path, 'Object');
    }

    preloadMapImages(mapId = this.currentMap) {
        this.loadMapImage(mapId);
    }

    preloadAdjacentMapImages(mapId = this.currentMap) {
        const map = this.maps[this.normalizeMapId(mapId)];
        if (!map || !Array.isArray(map.exits)) return;

        const adjacentMapIds = new Set();
        map.exits.forEach(exit => {
            const targetMapId = exit && exit.to ? this.normalizeMapId(exit.to) : null;
            if (targetMapId && this.maps[targetMapId]) adjacentMapIds.add(targetMapId);
        });

        adjacentMapIds.forEach(targetMapId => this.loadMapImage(targetMapId));
    }

    preloadSpriteImages(mapId = this.currentMap) {
        const map = this.maps[this.normalizeMapId(mapId)];
        if (!map || !Array.isArray(map.npcs)) return;

        map.npcs.forEach(npc => {
            const path = this.getNPCSpritePath(npc);
            this.loadSpriteImage(path);
            const idlePath = this.getIdleSpritePath(path);
            if (idlePath) this.loadSpriteImage(idlePath);
        });
    }

    preloadObjectImages(mapId = this.currentMap) {
        const map = this.maps[this.normalizeMapId(mapId)];
        if (!map) return;

        if (map.savePoint) {
            this.loadObjectImage(this.getSavePointSpritePath(map.savePoint));
        }

        if (!Array.isArray(map.objects)) return;

        map.objects.forEach(object => {
            if (object.visible === false || !object.sprite) return;
            this.loadObjectImage(object.sprite);
        });
    }

    getNPCSpritePath(npc) {
        const explicit = npc.image || this.npcSpriteMap[npc.name];
        if (explicit) return explicit;
        // 名前/画像未登録の"人"NPCは静止絵文字で固まり「動かない」印象の主因。
        // 人型の絵文字なら汎用市民スプライトを名前ハッシュで決定的に割り当て、
        // 徘徊エンジンのコマ送りに乗せて街に動きを出す（敵・ロボ等の非人型は除外）。
        if (npc.hostile) return null;
        const personEmoji = ['👤','🧑','👨','👩','🧓','👴','👵','🧒','👦','👧','🧕','👲','💂','🕵','🧙','🧛','👮','👷','🤵','👸','🤴','🙍','🙎','🧝'];
        const e = npc.emoji || '';
        const isPerson = personEmoji.some(p => e.startsWith(p));
        if (!isPerson) return null;
        const pool = [
            'assets/characters/sprites/npc_citizen_male_walk.png',
            'assets/characters/sprites/npc_citizen_female_walk.png',
            'assets/characters/sprites/npc_resident_walk.png',
            'assets/characters/sprites/npc_worker_walk.png',
            'assets/characters/sprites/npc_elder_walk.png'
        ];
        let h = 0;
        const key = npc.name || e;
        for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
        return pool[h % pool.length];
    }

    isCharacterWalkSpritePath(path) {
        return typeof path === 'string' &&
            /assets\/characters\/sprites\/[^/]+_walk\.(?:png|webp)(?:\?|$)/.test(path);
    }

    shouldAutoRoamNPC(npc) {
        if (!npc || npc.static || npc.hostile || npc.boss || npc.questFlag || npc.shop) return false;
        if (['アカリ', 'リク', 'ヤミ', '老神主'].includes(npc.name || '')) return false;
        return this.isCharacterWalkSpritePath(this.getNPCSpritePath(npc));
    }

    getNPCMotionSpec(npc) {
        if (npc && npc.move && npc.move.type && npc.move.type !== 'static') return npc.move;
        if (!this.shouldAutoRoamNPC(npc)) return null;
        return {
            type: 'roam',
            radius: this.npcMotion.defaultRoamRadius,
            wait: [...this.npcMotion.defaultWait]
        };
    }

    initializeNPCMotionControllers() {
        Object.values(this.maps).forEach(map => {
            if (!map || !Array.isArray(map.npcs)) return;
            const scale = map.worldScale || 1;
            map.npcs.forEach(npc => {
                if (!npc || !Number.isFinite(npc.x) || !Number.isFinite(npc.y)) return;
                npc.facing = npc.facing || 'down';
                npc.animTime = Number.isFinite(npc.animTime) ? npc.animTime : 0;
                npc.isMoving = false;
                npc.originX = Number.isFinite(npc.originX) ? npc.originX : npc.x;
                npc.originY = Number.isFinite(npc.originY) ? npc.originY : npc.y;

                const motion = this.getNPCMotionSpec(npc);
                npc._motionSource = npc.move && motion ? 'explicit' : (motion ? 'ambient' : 'static');
                npc._patrol = motion
                    ? this.buildPatrolController(npc, scale, npc.x, npc.y, motion)
                    : null;
            });
            this.constrainMapNPCsToWalkable(map);
        });
    }

    getSavePointSpritePath(savePoint) {
        if (!savePoint) return null;
        if (savePoint.image) return savePoint.image;
        const name = savePoint.name || '';
        if (name.includes('ベンチ')) return 'assets/objects/city_bench.png';
        return 'assets/objects/save_point.png';
    }

    isShopStaffNPC(npc, spritePath = null) {
        if (!npc) return false;
        const path = spritePath || this.getNPCSpritePath(npc) || '';
        const name = npc.name || '';
        return Boolean(
            npc.shop ||
            /merchant_|innkeeper|banker|guildmaster|dark_merchant/.test(path) ||
            /商人|店|宿屋|銀行|ギルド|闇市/.test(name)
        );
    }

    drawShopStaffMarker(ctx, x, y) {
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        ctx.fillStyle = 'rgba(5, 8, 14, 0.86)';
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(10, 0);
        ctx.lineTo(0, 10);
        ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#f5d76e';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(6, 0);
        ctx.lineTo(0, 6);
        ctx.lineTo(-6, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff7b0';
        ctx.fillRect(-1, -4, 2, 8);
        ctx.fillRect(-4, -1, 8, 2);
        ctx.restore();
    }

    isWalkSpriteSheet(spritePath, sprite) {
        return Boolean(
            spritePath &&
            spritePath.includes('/sprites/') &&
            sprite &&
            sprite.naturalWidth >= this.walkSprite.frameWidth * this.walkSprite.frames &&
            sprite.naturalHeight >= this.walkSprite.frameHeight * 4
        );
    }

    getDirectionRow(direction = 'down') {
        return this.walkSprite.rows[direction] ?? this.walkSprite.rows.down;
    }

    computeWalkFrame(facing, isMoving, animTimeMs) {
        const ws = this.walkSprite;
        const row = ws.rows[facing] ?? ws.rows.down;
        let col;
        if (!isMoving) { col = ws.idleFrame; }
        else { const seq = ws.frameSequence; const idx = Math.floor((animTimeMs / 1000) * ws.fps) % seq.length; col = seq[idx]; }
        return { sx: col * ws.frameWidth, sy: row * ws.frameHeight, sw: ws.frameWidth, sh: ws.frameHeight };
    }

    getAnimClockMs() {
        return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    }

    // 名前などの文字列から決まる位相(乱数なし)。全員が同じ拍で上下しないようにずらす。
    getAnimPhaseMs(key, periodMs = this.idleSprite.cycleMs) {
        const s = String(key == null ? '' : key);
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
        return h % periodMs;
    }

    getIdleSpritePath(walkPath) {
        if (!this.isCharacterWalkSpritePath(walkPath)) return null;
        return walkPath.split('?')[0].replace(/_walk\.(?:png|webp)$/, '_idle.png');
    }

    // 待機シートは読み込み済み・歩行シートと同じ寸法の時だけ使う(違えば歩行シート列0へ戻る)。
    isUsableIdleSheet(idleImage, walkImage) {
        const ws = this.walkSprite;
        return Boolean(
            idleImage && walkImage && idleImage.complete && idleImage.naturalWidth > 0 &&
            idleImage.naturalWidth === walkImage.naturalWidth &&
            idleImage.naturalHeight === walkImage.naturalHeight &&
            idleImage.naturalWidth >= ws.frameWidth * ws.frames &&
            idleImage.naturalHeight >= ws.frameHeight * 4
        );
    }

    computeIdleFrame(facing, clockMs, phaseMs = 0) {
        const ws = this.walkSprite, is = this.idleSprite;
        const row = ws.rows[facing] ?? ws.rows.down;
        const t = (((clockMs + phaseMs) % is.cycleMs) + is.cycleMs) % is.cycleMs;
        const col = Math.min(is.frames - 1, Math.floor((t / is.cycleMs) * is.frames));
        return { sx: col * ws.frameWidth, sy: row * ws.frameHeight, sw: ws.frameWidth, sh: ws.frameHeight };
    }

    // 同じ歩行画像をキーにして、登録した向きだけGIF由来の短いPNG列で上書き。
    // 未登録・読込中・壊れた列は従来の歩行/待機シートを使う。
    registerFieldClips(walkImage, actor, facing, timing) {
        if (!this.fieldClips) this.fieldClips = new WeakMap();
        const directions = this.fieldClips.get(walkImage) || {};
        const clips = {};
        for (const motion of ['walk', 'idle']) {
            const delays = timing[motion];
            if (!Array.isArray(delays) || !delays.length || delays.length > 16 ||
                !delays.every(ms => Number.isFinite(ms) && ms > 0)) continue;
            let cycle = 0;
            const ends = delays.map(ms => (cycle += ms));
            const image = new Image();
            image.decoding = 'async';
            image.src = `assets/characters/animations/${actor}_${facing}_${motion}.png`;
            clips[motion] = {image, ends, cycle};
        }
        directions[facing] = clips;
        this.fieldClips.set(walkImage, directions);
    }

    // 表示中の向き・動作だけ読み込み、同じ素材を使う店員と呼び込みで共有。
    getNPCClip(npc, path) {
        if (!path || npc.hostile || npc.boss || typeof window === 'undefined') return null;
        const cast = window.castTiming;
        const actor = cast?.actors[path.split('?')[0].replace(/\.webp$/, '.png')];
        if (!actor) return null;
        const drone = actor === 'patrol_drone';
        const facing = drone && !npc.isMoving ? 'original' : (npc.facing || 'down');
        const motion = !npc.isMoving ? 'idle' : drone ? 'roam' : 'walk';
        const key = actor + '_' + facing + '_' + motion;
        const delays = cast.clips[key];
        if (!delays) return null;

        const cache = this.npcClips ||= new Map();
        let clip = cache.get(key);
        if (clip) {
            cache.delete(key);
        } else {
            let cycle = 0;
            const ends = delays.map(ms => (cycle += ms));
            const image = new Image();
            image.decoding = 'async';
            image.src = 'assets/characters/animations/' + key + '.png';
            clip = {image, ends, cycle};
            if (cache.size >= 24) cache.delete(cache.keys().next().value);
        }
        cache.set(key, clip);
        return this.readFieldFrame(clip, npc.isMoving, npc.animTime || 0,
            this.getAnimClockMs(), this.getAnimPhaseMs(this.getNPCAnimPhaseKey(npc)));
    }

    readFieldFrame(clip, isMoving, animTimeMs, clockMs, phaseMs) {
        if (clip && clip.image.complete) {
            const {frameWidth: sw, frameHeight: sh} = this.walkSprite;
            const {image, ends, cycle} = clip;
            if (image.naturalWidth === sw * ends.length && image.naturalHeight === sh) {
                const t = (isMoving ? animTimeMs : clockMs + phaseMs) % cycle;
                const col = ends.findIndex(end => t < end);
                return {image, idle: !isMoving, sx: col * sw, sy: 0, sw, sh};
            }
        }
        return null;
    }

    selectCharacterFrame(walkImage, idleImage, facing, isMoving, animTimeMs, clockMs, phaseMs = 0) {
        const clip = this.fieldClips?.get(walkImage)?.[facing]?.[isMoving ? 'walk' : 'idle'];
        const frame = this.readFieldFrame(clip, isMoving, animTimeMs, clockMs, phaseMs);
        if (frame) return frame;
        if (!isMoving && this.isUsableIdleSheet(idleImage, walkImage)) {
            return Object.assign({ image: idleImage, idle: true }, this.computeIdleFrame(facing, clockMs, phaseMs));
        }
        return Object.assign({ image: walkImage, idle: false }, this.computeWalkFrame(facing, isMoving, animTimeMs));
    }

    // 歩行コマの時計を実時間で進める(描画の頻度で歩く見え方が変わらない)。NPC の updateNPCs と同じ上限で丸める。
    advanceAnimTime(entity, key) {
        const now = this.getAnimClockMs();
        if (!this._animLastAt) this._animLastAt = {};
        const prev = this._animLastAt[key];
        this._animLastAt[key] = now;
        const raw = Number.isFinite(prev) ? now - prev : 16;
        const dt = Math.max(1, Math.min(this.npcMotion.maxDeltaMs, raw));
        entity.animTime = (entity.animTime || 0) + dt;
        return dt;
    }

    // 浮く1枚絵: 敵データで type が drone の敵の画像(index.html で battleSystem から渡す)。
    setHoverSpritePaths(paths) {
        this.hoverSpritePaths = new Set((paths || [])
            .filter(p => typeof p === 'string')
            .map(p => p.split('?')[0].replace(/\.webp$/, '.png')));
    }

    getNPCAmbientKind(npc, spritePath) {
        if (!npc || typeof spritePath !== 'string') return 'none';
        if (this.isCharacterWalkSpritePath(spritePath)) return 'none';
        if (spritePath.includes('/objects/')) return 'none';
        const key = spritePath.split('?')[0].replace(/\.webp$/, '.png');
        if (this.hoverSpritePaths && this.hoverSpritePaths.has(key)) return 'hover';
        if (npc.hostile || npc.boss) return 'breathe';
        return 'none';
    }

    computeAmbientMotion(kind, clockMs, phaseMs = 0) {
        const am = this.ambientMotion;
        if (kind === 'hover') {
            const a = (2 * Math.PI * (clockMs + phaseMs)) / am.hoverPeriodMs;
            return { dy: -Math.round(((1 - Math.cos(a)) / 2) * am.hoverAmplitudePx), sy: 1 };
        }
        if (kind === 'breathe') {
            const a = (2 * Math.PI * (clockMs + phaseMs)) / am.breathePeriodMs;
            return { dy: 0, sy: 1 + am.breatheScale * Math.sin(a) };
        }
        return { dy: 0, sy: 1 };
    }

    getNPCAnimPhaseKey(npc) {
        const ox = Number.isFinite(npc.originX) ? npc.originX : npc.x;
        const oy = Number.isFinite(npc.originY) ? npc.originY : npc.y;
        return `${npc.id || npc.name || npc.emoji || ''}@${Math.round(ox)},${Math.round(oy)}`;
    }

    computeWalkJuice() {
        // 歩行シートには4枚の実動作があるため、描画側で伸縮・傾斜を重ねない。
        // 足元を固定したフルフレーム再生に統一し、浮遊やゴム状の変形を防ぐ。
        return { sx: 1, sy: 1, sway: 0, lean: 0 };
    }

    updateFacingFromDelta(npc, dx, dy) {
        if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) return;

        if (Math.abs(dx) > Math.abs(dy)) {
            npc.facing = dx > 0 ? 'right' : 'left';
        } else {
            npc.facing = dy > 0 ? 'down' : 'up';
        }
    }

    // ==========================================
    // NPC徘徊コントローラ（意図駆動・歩行アニメ恒常化）
    // ------------------------------------------
    // 設計: 「移動量を測って isMoving を推定」する旧方式を廃し、
    // 駆け寄りNPC(updateApproachNPCs)/プレイヤーと同じ「意図で駆動」へ統一する。
    // 1歩 commit したら無条件で isMoving=true & animTime+=16 → 脚スプライトが必ず循環。
    // 全パターン(pingpong/patrol/roam)を stepTowards 1関数に集約し可動域ゲートを一元化。
    // ==========================================

    // 宣言データ move:{type,...}（BASE座標）→ ランタイム徘徊コントローラ。
    // move 無し/static/不正 は null（=静止）。pingpong終点・patrol各点・roam半径を ×scale。
    buildPatrolController(npc, scale, sx, sy, moveSpec = null) {
        const mv = moveSpec || npc.move;
        if (npc.static || !mv || !mv.type || mv.type === 'static') return null;
        const sp = p => ({ x: Math.round(p.x * scale), y: Math.round(p.y * scale) });
        if (mv.type === 'pingpong' && mv.to) {
            return { type: 'pingpong', b: sp(mv.to), toB: true, wait: mv.wait || 0, mode: 'walk', timer: 0 };
        }
        if (mv.type === 'patrol' && Array.isArray(mv.points) && mv.points.length) {
            return { type: 'patrol', points: mv.points.map(sp), idx: 0, dir: 1, loop: mv.loop !== false, wait: mv.wait || 0, mode: 'walk', timer: 0 };
        }
        if (mv.type === 'roam') {
            const radius = Math.round((mv.radius != null ? mv.radius : (npc.hostile ? 18 : 12)) * scale);
            return { type: 'roam', radius, target: { x: sx, y: sy }, wait: mv.wait != null ? mv.wait : [800, 2200], mode: 'pick', timer: 0 };
        }
        return null;
    }

    // 現在の目標点。pingpongのA端とpatrolのフォールバックは「補正後の原点」を生で参照し、
    // 安全網が origin を動かしても自動追従する（origin単一ソース）。
    currentPatrolTarget(npc, pat) {
        if (pat.type === 'pingpong') return pat.toB ? pat.b : { x: npc.originX, y: npc.originY };
        if (pat.type === 'patrol') return pat.points[pat.idx] || { x: npc.originX, y: npc.originY };
        return pat.target; // roam
    }

    // pingpong=反転 / patrol=次waypoint(loop循環 or 非loopバウンス)。roamは呼ばない（pause→pick経路）。
    advancePatrol(npc, pat) {
        if (pat.type === 'pingpong') { pat.toB = !pat.toB; return; }
        if (pat.type === 'patrol') {
            const n = pat.points.length;
            if (n <= 1) return;
            if (pat.loop) { pat.idx = (pat.idx + 1) % n; return; }
            let next = pat.idx + pat.dir;
            if (next >= n || next < 0) { pat.dir = -pat.dir; next = pat.idx + pat.dir; }
            pat.idx = Math.max(0, Math.min(n - 1, next));
        }
    }

    rollWait(wait) {
        if (Array.isArray(wait)) { const a = wait[0] || 0, b = wait[1] || a; return a + Math.random() * Math.max(0, b - a); }
        return wait || 0;
    }

    // origin中心・半径内の歩行可能点を棄却サンプリングで1点。遠方ドリフトを構造的に防ぐ。
    pickRoamTarget(map, ox, oy, radius, npc = null) {
        for (let i = 0; i < 24; i++) {
            const ang = Math.random() * Math.PI * 2;
            const r = radius * (0.35 + Math.random() * 0.65);
            const x = Math.round(ox + Math.cos(ang) * r);
            const y = Math.round(oy + Math.sin(ang) * r);
            if (this.isNPCMovementPositionAvailable(map, npc, x, y)) return { x, y };
        }
        return { x: ox, y: oy };
    }

    isNPCMovementPositionAvailable(map, npc, x, y) {
        const cfg = this.npcMotion;
        if (!this.isMapPositionWalkable(map, x, y, cfg.bodySize)) return false;
        if (this.isPointInsideExit(map, x, y, true)) return false;

        const player = (typeof window !== 'undefined') ? window.player : null;
        if (player && Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(x - player.x, y - player.y) < cfg.playerSeparation) {
            return false;
        }

        return !(map.npcs || []).some(other => {
            if (!other || other === npc || !Number.isFinite(other.x) || !Number.isFinite(other.y)) return false;
            return Math.hypot(x - other.x, y - other.y) < cfg.separation;
        });
    }

    // 目標へ固定速度(px/frame)で1歩。歩けた時だけ npc.x/y を更新。
    // 戻り: {arrived:到達, moved:今フレーム移動した, blocked:壁で進めない, vx/vy:目標方向(向き用)}。
    stepTowards(npc, target, speed, map) {
        const dx = target.x - npc.x, dy = target.y - npc.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= Math.max(speed, 1.0)) {
            if (this.isNPCMovementPositionAvailable(map, npc, target.x, target.y)) { npc.x = target.x; npc.y = target.y; }
            return { arrived: true, moved: false, blocked: false, vx: dx, vy: dy };
        }
        const nx = npc.x + (dx / dist) * speed;
        const ny = npc.y + (dy / dist) * speed;
        if (this.isNPCMovementPositionAvailable(map, npc, nx, ny)) {
            npc.x = nx; npc.y = ny;
            return { arrived: false, moved: true, blocked: false, vx: dx, vy: dy };
        }
        return { arrived: false, moved: false, blocked: true, vx: dx, vy: dy };
    }

    // 1体ぶんの徘徊状態機械を進める。移動⇔歩行フレーム、到達/壁で目標切替（+任意pause）。
    tickPatrol(npc, pat, map, speed, dt) {
        if (pat.mode === 'pause') {
            npc.isMoving = false;
            pat.timer -= dt; // 待機はリアルtimeで減算（壁時計に一致）
            if (pat.timer <= 0) pat.mode = (pat.type === 'roam') ? 'pick' : 'walk';
            return;
        }
        if (pat.type === 'roam' && pat.mode === 'pick') {
            pat.target = this.pickRoamTarget(map, npc.originX, npc.originY, pat.radius, npc);
            pat.mode = 'walk';
        }
        const tgt = this.currentPatrolTarget(npc, pat);
        const res = this.stepTowards(npc, tgt, speed, map);
        if (res.moved) {
            npc.isMoving = true;
            npc.animTime = (npc.animTime || 0) + dt;
            this.updateFacingFromDelta(npc, res.vx, res.vy);
        } else {
            npc.isMoving = false;
        }
        if (res.arrived || res.blocked) {
            if (pat.type === 'roam') {
                pat.mode = 'pause';
                pat.timer = this.rollWait(pat.wait);
            } else {
                this.advancePatrol(npc, pat);
                if (pat.wait) { pat.mode = 'pause'; pat.timer = this.rollWait(pat.wait); }
            }
        }
    }

    // ==========================================
    // ショップ建物から内部への遷移を追加
    // ==========================================

    // 建物入口チェック（ドアや入口に近づいた時）
    checkBuildingEntrance(playerX, playerY) {
        const map = this.maps[this.currentMap];
        if (!map || !map.buildings) return null;

        const interactionRange = 40;

        for (const building of map.buildings) {
            if (!building.enterable && !this.getBuildingEnterMap(building.type)) continue;

            // 建物の入口位置（建物の下端中央）
            const entranceX = building.x + building.width / 2;
            const entranceY = building.y + building.height;

            const distance = Math.sqrt(
                Math.pow(playerX - entranceX, 2) +
                Math.pow(playerY - entranceY, 2)
            );

            if (distance < interactionRange) {
                const targetMap = building.enterTo || this.getBuildingEnterMap(building.type);
                if (targetMap && this.maps[targetMap]) {
                    return { building: building, targetMap: targetMap };
                }
            }
        }

        return null;
    }

    // 建物タイプから内部マップIDを取得
    getBuildingEnterMap(buildingType) {
        const buildingMapMapping = {
            'weapon_shop': 'shop_weapon',
            'armor_shop': 'shop_armor',
            'item_shop': 'shop_item',
            'magic_shop': 'shop_magic',
            'inn': 'shop_inn',
            'guild': 'shop_guild',
            'bank': 'shop_bank',
            'house': null  // 個別に設定
        };
        return buildingMapMapping[buildingType] || null;
    }

    drawMapSymbol(ctx, kind, x, y, size = 32) {
        const s = size / 32;
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        ctx.lineWidth = Math.max(1, 2 * s);
        ctx.strokeStyle = '#4ef7ff';
        ctx.fillStyle = 'rgba(5, 12, 22, 0.94)';

        const rect = (rx, ry, rw, rh, fill = ctx.fillStyle, stroke = ctx.strokeStyle) => {
            ctx.fillStyle = fill;
            ctx.strokeStyle = stroke;
            ctx.fillRect(rx * s, ry * s, rw * s, rh * s);
            ctx.strokeRect(rx * s + 0.5, ry * s + 0.5, rw * s - 1, rh * s - 1);
        };
        const line = (x1, y1, x2, y2, color = '#9ffcff') => {
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(x1 * s, y1 * s);
            ctx.lineTo(x2 * s, y2 * s);
            ctx.stroke();
        };
        const circle = (cx, cy, r, fill, stroke = '#4ef7ff') => {
            ctx.fillStyle = fill;
            ctx.strokeStyle = stroke;
            ctx.beginPath();
            ctx.arc(cx * s, cy * s, r * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        };

        switch (kind) {
            case 'building':
            case 'office':
                rect(-12, -14, 24, 28, '#142338', '#2fcfff');
                for (let wy = -10; wy <= 6; wy += 8) {
                    for (let wx = -7; wx <= 5; wx += 6) rect(wx, wy, 3, 3, '#6eeaff', '#6eeaff');
                }
                break;
            case 'tree':
                rect(-2, 2, 4, 12, '#4a2f1a', '#6b4528');
                circle(-5, -1, 8, '#174c38', '#5ee7a8');
                circle(5, 0, 8, '#123e34', '#48c891');
                circle(0, -8, 8, '#1b6245', '#68f0b1');
                break;
            case 'torii':
            case 'shrine':
                line(-13, -12, 13, -12, '#ff7e62');
                line(-10, -7, 10, -7, '#ffb06a');
                line(-8, -7, -8, 13, '#ff7e62');
                line(8, -7, 8, 13, '#ff7e62');
                line(-12, 13, 12, 13, '#4ef7ff');
                break;
            case 'stall':
                rect(-13, -4, 26, 18, '#142338', '#55e5ff');
                rect(-15, -13, 30, 9, '#23314d', '#ffe470');
                line(-8, -13, -8, -4, '#ff67b5');
                line(0, -13, 0, -4, '#7df8ff');
                line(8, -13, 8, -4, '#ff67b5');
                break;
            case 'pillar':
                rect(-8, -14, 16, 5, '#25334c', '#d6f8ff');
                rect(-5, -9, 10, 20, '#1b2538', '#9cdcff');
                rect(-10, 11, 20, 4, '#25334c', '#d6f8ff');
                break;
            case 'treasure':
                rect(-12, -6, 24, 18, '#4d3218', '#ffd15d');
                line(-12, 0, 12, 0, '#ffd15d');
                circle(0, 2, 3, '#ffe36f', '#fff3aa');
                break;
            case 'weapon_shop':
                line(-11, 10, 11, -12, '#d9faff');
                line(11, 10, -11, -12, '#d9faff');
                rect(-3, -3, 6, 6, '#15233a', '#ffd15d');
                break;
            case 'armor_shop':
                ctx.fillStyle = '#1a3150';
                ctx.strokeStyle = '#7df8ff';
                ctx.beginPath();
                ctx.moveTo(0, -14);
                ctx.lineTo(12, -8);
                ctx.lineTo(9, 7);
                ctx.lineTo(0, 15);
                ctx.lineTo(-9, 7);
                ctx.lineTo(-12, -8);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                line(0, -10, 0, 11, '#ffe36f');
                break;
            case 'item_shop':
                rect(-6, -13, 12, 6, '#26354d', '#bffcff');
                rect(-9, -7, 18, 20, '#113f37', '#7dffd2');
                circle(0, 3, 5, '#60ffc5', '#d8fff2');
                break;
            case 'magic_shop':
                ctx.fillStyle = '#24305a';
                ctx.strokeStyle = '#ff78ff';
                ctx.beginPath();
                ctx.moveTo(0, -15);
                ctx.lineTo(11, 0);
                ctx.lineTo(0, 15);
                ctx.lineTo(-11, 0);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                circle(0, 0, 4, '#7df8ff', '#dffcff');
                break;
            case 'inn':
            case 'house':
                ctx.fillStyle = '#203149';
                ctx.strokeStyle = '#9ffcff';
                ctx.beginPath();
                ctx.moveTo(-14 * s, -2 * s);
                ctx.lineTo(0, -15 * s);
                ctx.lineTo(14 * s, -2 * s);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                rect(-11, -2, 22, 16, '#15243a', '#72dfff');
                break;
            case 'pond':
                ctx.fillStyle = 'rgba(62, 189, 255, 0.55)';
                ctx.strokeStyle = '#a9f7ff';
                ctx.beginPath();
                ctx.ellipse(0, 0, 14 * s, 8 * s, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                line(-9, -1, 8, -4, '#e0ffff');
                break;
            case 'elevator':
                rect(-12, -14, 24, 28, '#101c2c', '#70eaff');
                line(0, -13, 0, 13, '#70eaff');
                circle(9, -7, 2, '#ff6868', '#ffd6d6');
                circle(9, 0, 2, '#77ff8f', '#d7ffe0');
                break;
            case 'warning':
                ctx.fillStyle = 'rgba(255, 80, 80, 0.7)';
                ctx.strokeStyle = '#ffe36f';
                ctx.beginPath();
                ctx.moveTo(0, -14 * s);
                ctx.lineTo(14 * s, 12 * s);
                ctx.lineTo(-14 * s, 12 * s);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                line(0, -6, 0, 5, '#fff4b4');
                circle(0, 10, 1.8, '#fff4b4', '#fff4b4');
                break;
            case 'lantern':
                rect(-7, -10, 14, 20, '#5a2516', '#ffc36b');
                circle(0, 0, 6, 'rgba(255, 190, 76, 0.7)', '#ffe0a0');
                line(0, -15, 0, -10, '#bffcff');
                break;
            case 'bank':
                rect(-12, -11, 24, 24, '#142338', '#77eaff');
                circle(0, 0, 8, '#283f5e', '#ffe36f');
                line(-5, 0, 5, 0, '#ffe36f');
                break;
            case 'guild':
                line(-10, 10, 10, -12, '#d9faff');
                line(10, 10, -10, -12, '#d9faff');
                circle(0, 0, 6, '#26385a', '#ffe36f');
                break;
            case 'post_box':
                rect(-10, -16, 20, 30, '#1b2940', '#ff6b8b');
                rect(-7, -9, 14, 4, '#0a111d', '#ffdce4');
                circle(0, 7, 3, '#5be7ff', '#e0ffff');
                break;
            case 'sacred_relic':
                ctx.fillStyle = '#173342';
                ctx.strokeStyle = '#ffe36f';
                ctx.beginPath();
                ctx.moveTo(0, -17 * s);
                ctx.lineTo(10 * s, -3 * s);
                ctx.lineTo(5 * s, 15 * s);
                ctx.lineTo(-5 * s, 15 * s);
                ctx.lineTo(-10 * s, -3 * s);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                circle(0, -1, 5, '#9ffcff', '#f2ffff');
                break;
            case 'save_point':
            default:
                circle(0, 0, 13, 'rgba(28, 232, 255, 0.2)', '#4ef7ff');
                ctx.strokeStyle = '#dffcff';
                ctx.beginPath();
                ctx.moveTo(0, -13 * s);
                ctx.lineTo(5 * s, -4 * s);
                ctx.lineTo(13 * s, 0);
                ctx.lineTo(5 * s, 4 * s);
                ctx.lineTo(0, 13 * s);
                ctx.lineTo(-5 * s, 4 * s);
                ctx.lineTo(-13 * s, 0);
                ctx.lineTo(-5 * s, -4 * s);
                ctx.closePath();
                ctx.stroke();
                circle(0, 0, 3, '#dffcff', '#dffcff');
                break;
        }
        ctx.restore();
    }

    drawNPCVisualFallback(ctx, npc, position) {
        const name = npc && npc.name ? npc.name : '';
        if (name.includes('郵便')) {
            this.drawMapSymbol(ctx, 'post_box', position.x, position.y - 20, 36);
            return;
        }
        if (name.includes('御神体')) {
            this.drawMapSymbol(ctx, 'sacred_relic', position.x, position.y - 22, 42);
            return;
        }
        if (npc && (npc.boss || npc.hostile)) {
            this.drawMapSymbol(ctx, 'warning', position.x, position.y - 24, npc.boss ? 46 : 36);
            return;
        }

        ctx.save();
        ctx.translate(Math.round(position.x), Math.round(position.y));
        ctx.fillStyle = '#111824';
        ctx.strokeStyle = '#8af8ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -35, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1b3348';
        ctx.strokeStyle = '#59dfff';
        ctx.fillRect(-11, -26, 22, 25);
        ctx.strokeRect(-11, -26, 22, 25);
        ctx.fillStyle = '#0b1018';
        ctx.fillRect(-8, 0, 7, 14);
        ctx.fillRect(1, 0, 7, 14);
        ctx.restore();
    }

    drawSavePoint(ctx, savePoint) {
        if (!savePoint) return;
        const position = this.worldToScreenPoint(savePoint.x, savePoint.y);
        const spritePath = this.getSavePointSpritePath(savePoint);
        const sprite = spritePath ? this.loadObjectImage(spritePath) : null;
        const w = savePoint.name && savePoint.name.includes('ベンチ') ? 76 : 42;
        const h = savePoint.name && savePoint.name.includes('ベンチ') ? 38 : 54;

        ctx.save();
        ctx.strokeStyle = 'rgba(44, 255, 246, 0.52)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(position.x, position.y - Math.round(h * 0.36), Math.max(18, Math.round(w * 0.36)), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        if (sprite && sprite.complete && sprite.naturalWidth > 0) {
            const smoothing = ctx.imageSmoothingEnabled;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(sprite, Math.round(position.x - w / 2), Math.round(position.y - h), w, h);
            ctx.imageSmoothingEnabled = smoothing;
        } else {
            const kind = savePoint.name && savePoint.name.includes('ベンチ') ? 'house' : 'save_point';
            this.drawMapSymbol(ctx, kind, position.x, position.y - 22, kind === 'house' ? 30 : 38);
        }
    }
    
    // 現在のマップを描画
    drawCurrentMap(ctx, canvas) {
        const map = this.maps[this.currentMap];
        if (!map) return;
        
        // 背景色
        ctx.fillStyle = map.bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const mapImage = map.image ? this.loadMapImage(map) : null;
        if (mapImage && mapImage.complete && mapImage.naturalWidth > 0) {
            const bounds = this.getMapBounds();
            ctx.drawImage(mapImage, -this.camera.x, -this.camera.y, bounds.width, bounds.height);
        }
        
        // グリッド
        if (map.gridColor && map.gridColor !== 'transparent') {
            ctx.strokeStyle = map.gridColor;
            ctx.lineWidth = 1;
            for (let x = 0; x < canvas.width; x += this.tileSize) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, canvas.height);
                ctx.stroke();
            }
            for (let y = 0; y < canvas.height; y += this.tileSize) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(canvas.width, y);
                ctx.stroke();
            }
        }
        
        // 建物・オブジェクト
        if (map.drawProceduralObjects === false) {
            return;
        }

        map.buildings.forEach(building => {
            if (building.collisionOnly) {
                return;
            }

            building = {
                ...building,
                x: building.x - this.camera.x,
                y: building.y - this.camera.y
            };

            if (
                building.x + building.width < 0 ||
                building.y + building.height < 0 ||
                building.x > canvas.width ||
                building.y > canvas.height
            ) {
                return;
            }

            // ★深層ダンジョン(area='dungeon'): 黒い塗り潰しの"穴"でなく、床が透ける暗い障壁＋発光縁で
            //   ダンジョン壁らしく見せる（玉座=紫の発光／通常壁=シアンの発光）。装飾(🏢/窓)はスキップ。
            if (map.area === 'dungeon') {
                const isThrone = building.type === 'dark_throne';
                ctx.save();
                ctx.globalAlpha = isThrone ? 0.6 : 0.4;
                ctx.fillStyle = building.color;
                ctx.fillRect(building.x, building.y, building.width, building.height);
                ctx.restore();
                ctx.strokeStyle = isThrone ? 'rgba(196,120,224,0.75)' : 'rgba(96,188,214,0.5)';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(building.x + 0.75, building.y + 0.75, building.width - 1.5, building.height - 1.5);
                return;
            }

            // 建物の背景色
            ctx.fillStyle = building.color;
            ctx.fillRect(building.x, building.y, building.width, building.height);

            // 建物の枠線（視認性向上）
            ctx.strokeStyle = building.borderColor || '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(building.x, building.y, building.width, building.height);

            // タイプに応じた装飾
            if (building.type === 'building' || building.type === 'office') {
                // 都市の建物（ビル風）
                this.drawMapSymbol(ctx, building.type, building.x + building.width/2, building.y + building.height/2, 34);

                // 窓の表現
                ctx.fillStyle = 'rgba(255, 255, 200, 0.3)';
                for (let i = 0; i < 3; i++) {
                    for (let j = 0; j < 2; j++) {
                        const wx = building.x + 10 + i * 20;
                        const wy = building.y + 10 + j * 20;
                        if (wx + 8 < building.x + building.width && wy + 8 < building.y + building.height) {
                            ctx.fillRect(wx, wy, 8, 8);
                        }
                    }
                }
            } else if (building.type === 'tree') {
                this.drawMapSymbol(ctx, 'tree', building.x + building.width/2, building.y + building.height/2, 30);
            } else if (building.type === 'torii') {
                this.drawMapSymbol(ctx, 'torii', building.x + building.width/2, building.y + building.height/2, 48);
            } else if (building.type === 'stall') {
                this.drawMapSymbol(ctx, 'stall', building.x + building.width/2, building.y + building.height/2, 30);
            } else if (building.type === 'pillar') {
                this.drawMapSymbol(ctx, 'pillar', building.x + building.width/2, building.y + building.height/2, 30);
            } else if (building.type === 'treasure') {
                this.drawMapSymbol(ctx, 'treasure', building.x + building.width/2, building.y + building.height/2, 30);
            } else if (building.type === 'weapon_shop') {
                this.drawMapSymbol(ctx, 'weapon_shop', building.x + building.width/2, building.y + building.height/2, 32);
                ctx.font = '10px Courier New';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('武器店', building.x + building.width/2, building.y + building.height/2 + 15);
            } else if (building.type === 'armor_shop') {
                this.drawMapSymbol(ctx, 'armor_shop', building.x + building.width/2, building.y + building.height/2, 32);
                ctx.font = '10px Courier New';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('防具店', building.x + building.width/2, building.y + building.height/2 + 15);
            } else if (building.type === 'item_shop') {
                this.drawMapSymbol(ctx, 'item_shop', building.x + building.width/2, building.y + building.height/2, 32);
                ctx.font = '10px Courier New';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('道具店', building.x + building.width/2, building.y + building.height/2 + 15);
            } else if (building.type === 'magic_shop') {
                this.drawMapSymbol(ctx, 'magic_shop', building.x + building.width/2, building.y + building.height/2, 32);
                ctx.font = '10px Courier New';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('魔法店', building.x + building.width/2, building.y + building.height/2 + 15);
            } else if (building.type === 'inn') {
                this.drawMapSymbol(ctx, 'inn', building.x + building.width/2, building.y + building.height/2, 32);
                ctx.font = '10px Courier New';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('宿屋', building.x + building.width/2, building.y + building.height/2 + 15);
            } else if (building.type === 'house') {
                this.drawMapSymbol(ctx, 'house', building.x + building.width/2, building.y + building.height/2, 30);
            } else if (building.type === 'wall') {
                // 壁の表現（レンガ模様）
                ctx.fillStyle = 'rgba(100, 100, 100, 0.3)';
                const brickWidth = 20;
                const brickHeight = 10;
                for (let y = 0; y < building.height; y += brickHeight) {
                    for (let x = 0; x < building.width; x += brickWidth) {
                        const offset = (y / brickHeight) % 2 === 0 ? 0 : brickWidth / 2;
                        ctx.strokeRect(building.x + x + offset, building.y + y, brickWidth, brickHeight);
                    }
                }
            } else if (building.type === 'pond') {
                // 池の表現
                this.drawMapSymbol(ctx, 'pond', building.x + building.width/2, building.y + building.height/2, 34);
            } else if (building.type === 'elevator') {
                // エレベーターの表現
                this.drawMapSymbol(ctx, 'elevator', building.x + building.width/2, building.y + building.height/2, 36);

                // エレベーターボタン
                ctx.fillStyle = '#ff6666';
                ctx.fillRect(building.x + building.width - 15, building.y + 10, 8, 8);
                ctx.fillStyle = '#66ff66';
                ctx.fillRect(building.x + building.width - 15, building.y + 25, 8, 8);
            } else if (building.type === 'plaza') {
                // 広場の表現
                ctx.fillStyle = 'rgba(100, 150, 200, 0.2)';
                ctx.fillRect(building.x, building.y, building.width, building.height);
                ctx.font = '16px Arial';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('広場', building.x + building.width/2, building.y + building.height/2);
            } else if (building.type === 'boss_area') {
                // ボスエリアの表現（赤く警告的に）
                ctx.fillStyle = 'rgba(200, 50, 50, 0.3)';
                ctx.fillRect(building.x, building.y, building.width, building.height);
                this.drawMapSymbol(ctx, 'warning', building.x + building.width/2, building.y + building.height/2, 40);
            } else if (building.type === 'shrine') {
                // 神社の表現
                this.drawMapSymbol(ctx, 'shrine', building.x + building.width/2, building.y + building.height/2, 38);
            } else if (building.type === 'lantern') {
                // 灯篭の表現
                this.drawMapSymbol(ctx, 'lantern', building.x + building.width/2, building.y + building.height/2, 32);
            } else if (building.type === 'bank') {
                // 銀行の表現
                this.drawMapSymbol(ctx, 'bank', building.x + building.width/2, building.y + building.height/2, 32);
                ctx.font = '10px Courier New';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('銀行', building.x + building.width/2, building.y + building.height/2 + 15);
            } else if (building.type === 'guild') {
                // ギルドの表現
                this.drawMapSymbol(ctx, 'guild', building.x + building.width/2, building.y + building.height/2, 32);
                ctx.font = '10px Courier New';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('ギルド', building.x + building.width/2, building.y + building.height/2 + 15);
            }
        });
        
        // セーブポイント
        if (map.savePoint) {
            this.drawSavePoint(ctx, map.savePoint);
        }
    }
    
    // NPCを描画
    // storyFlags に応じて消えるべきNPCか（撃破ボス・加入済み仲間）。
    // 描画・接触判定・衝突すべてで参照し、リロード/セーブをまたいで永続させる。
    isNPCHidden(npc, storyFlags) {
        if (!npc) return false;
        // 敵シンボルはイベント用ボスのみ表示。他の敵はランダムエンカウント扱いでマップから消す
        if (npc.hostile && npc.name !== '暴走ドローン' && npc.name !== 'アーク・プライム') return true;
        if (!storyFlags) return false;
        switch (npc.name) {
            // 仲間になったキャラはマップから消す（パーティにいるのに立っている矛盾を防ぐ）
            case 'アカリ': return !!storyFlags.akariJoined;  // 加入(akariJoined)後のみ消す。chapter1_started/metAkariを加入前に立てる設計に変えたため分離(さもないと加入前にNPCが消えるsoft-lock)
            case 'リク': return !!storyFlags.rikuJoined;
            case 'ヤミ': return !!storyFlags.yamiJoined;
            // 撃破したボスは消す
            case '暴走ドローン': return !!(storyFlags.bossDefeated || storyFlags.chapter1_complete) || !storyFlags.akariReunited;  // ★再会(単騎で地下鉄入り)後にΩ出現→そこでアカリ乱入加入
            // アーク・プライムは都庁入場(enteredGov=ヤミ加入後に解放)まで出現しない＋撃破後も消す
            case 'アーク・プライム': return !storyFlags.enteredGov || !!storyFlags.arcDefeated;
            // Phase3: アルコン・デウスは都庁入場後に出現・撃破後消える
            case 'アルコン・デウス': return !storyFlags.enteredGov || !!storyFlags.archonDefeated;
            // 終章: リヴァイアサンはアーク撃破後(本編の続き)に出現・撃破後消える
            case 'リヴァイアサン・コア': return !storyFlags.arcDefeated || !!storyFlags.leviathanDefeated;
            // Phase4: 真・デウスはリヴァイアサン撃破後に出現・撃破後消える
            case '真・デウス': return !storyFlags.leviathanDefeated || !!storyFlags.trueDeus_defeated;
            default: return false;
        }
    }

    drawObjectFallback(ctx, object, position) {
        if (!object || object.visible === false) return;

        const w = Math.max(12, object.w || (object.footprint ? object.footprint.w : 28));
        const h = Math.max(18, object.h || 40);
        const left = Math.round(position.x - w / 2);
        const top = Math.round(position.y - h);
        const colorMap = {
            street_planter: ['#244b3b', '#3f8b69'],
            vending_machine: ['#13283a', '#28b7e8'],
            holo_sign: ['#101a2c', '#25f4ff'],
            street_lamp: ['#1b2534', '#9ff5ff'],
            shop_counter: ['#1b2534', '#b8f7ff'],
            shelf_wall: ['#171f2b', '#60d9ff']
        };
        const [fill, stroke] = colorMap[object.kind] || ['#1a2230', '#34f5ff'];

        ctx.save();
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.globalAlpha *= 0.92;

        if (object.kind === 'street_lamp') {
            ctx.beginPath();
            ctx.moveTo(position.x, top + 10);
            ctx.lineTo(position.x, position.y - 6);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(position.x, top + 8, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else if (object.kind === 'holo_sign') {
            ctx.fillRect(left + 6, top + 10, w - 12, h - 20);
            ctx.strokeRect(left + 6, top + 10, w - 12, h - 20);
            ctx.beginPath();
            ctx.moveTo(left + w / 2, top + 16);
            ctx.lineTo(left + w - 12, top + h / 2);
            ctx.lineTo(left + w / 2, top + h - 16);
            ctx.lineTo(left + 12, top + h / 2);
            ctx.closePath();
            ctx.stroke();
        } else {
            ctx.fillRect(left, top, w, h);
            ctx.strokeRect(left, top, w, h);
            ctx.fillStyle = 'rgba(255,255,255,0.18)';
            ctx.fillRect(left + 6, top + 8, Math.max(4, w - 12), 4);
        }

        ctx.restore();
    }

    drawObject(ctx, object) {
        if (!object || object.visible === false) return;

        const position = this.worldToScreenPoint(object.x, object.y);
        const w = object.w || 0;
        const h = object.h || 0;
        if (w <= 0 || h <= 0) return;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.ellipse(position.x, position.y + 3, Math.max(10, w * 0.28), 6, 0, 0, Math.PI * 2);
        ctx.fill();

        const sprite = object.sprite ? this.loadObjectImage(object.sprite) : null;
        if (sprite && sprite.complete && sprite.naturalWidth > 0) {
            const dx = Math.round(position.x - w / 2);
            const dy = Math.round(position.y - h);
            const smoothing = ctx.imageSmoothingEnabled;
            ctx.imageSmoothingEnabled = false;
            if (object.flip) {
                ctx.save();
                ctx.translate(dx + w, dy);
                ctx.scale(-1, 1);
                ctx.drawImage(sprite, 0, 0, w, h);
                ctx.restore();
            } else {
                ctx.drawImage(sprite, dx, dy, w, h);
            }
            if (object.closed) {
                // 闇市の閉じた門は、入れる店と同じ紫の素材。遮断帯を付けて区別する。
                ctx.save();
                const left = dx + Math.round(w * .16);
                const top = dy + Math.round(h * .58);
                const length = Math.round(w * .68);
                ctx.fillStyle = '#201d24';
                ctx.fillRect(left, top, length, 12);
                ctx.fillStyle = '#ffc250';
                for (let x = left + 2; x + 9 <= left + length; x += 13) {
                    for (let i = 0; i < 8; i++) ctx.fillRect(x + 4 - (i >> 1), top + 2 + i, 5, 1);
                }
                ctx.restore();
            }
            ctx.imageSmoothingEnabled = smoothing;
            return;
        }

        this.drawObjectFallback(ctx, object, position);
    }

    drawSingleNPC(ctx, npc, storyFlags) {
        if (!npc || this.isNPCHidden(npc, storyFlags)) return;

        const position = this.worldToScreenPoint(npc.x, npc.y);
        if (position.x < -64 || position.x > this.baseWidth + 64 ||
            position.y < -32 || position.y > this.baseHeight + 100) return;
        const spritePath = this.getNPCSpritePath(npc);
        const frame = this.getNPCClip(npc, spritePath);
        const sprite = !frame && spritePath ? this.loadSpriteImage(spritePath) : null;
        const shopStaff = this.isShopStaffNPC(npc, spritePath);

        // 影（NPCも濃く・大きく）
        const shadowRadiusX = npc.boss ? 28 : (npc.hostile ? 19 : 16);
        const shadowRadiusY = npc.boss ? 9 : (npc.hostile ? 7 : 6);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.beginPath();
        ctx.ellipse(position.x, position.y + 4, shadowRadiusX, shadowRadiusY, 0, 0, Math.PI * 2);
        ctx.fill();

        if (frame || (sprite && sprite.complete && sprite.naturalWidth > 0)) {
            if (frame && !this.isCharacterWalkSpritePath(spritePath)) {
                // ドローンの上下動はコマに含まれる。元の浮遊演出は重ねない。
                ctx.drawImage(frame.image, frame.sx, frame.sy, frame.sw, frame.sh,
                    position.x - 25, position.y - 49, 50, 64);
            } else if (frame || this.isWalkSpriteSheet(spritePath, sprite)) {
                const f = frame || this.selectCharacterFrame(sprite, this.loadSpriteImage(this.getIdleSpritePath(spritePath)),
                    npc.facing, npc.isMoving, npc.animTime || 0, this.getAnimClockMs(), this.getAnimPhaseMs(this.getNPCAnimPhaseKey(npc)));
                const juice = this.computeWalkJuice(npc.isMoving, npc.animTime || 0);
                const baseDw = npc.hostile ? 56 : 50, baseDh = npc.hostile ? 72 : 64;
                const dw = Math.round(baseDw * juice.sx), dh = Math.round(baseDh * juice.sy);
                const footX = Math.round(position.x + juice.sway);
                const footY = Math.round(position.y + 6);
                const ps = ctx.imageSmoothingEnabled;
                ctx.save();
                ctx.imageSmoothingEnabled = false;
                ctx.translate(footX, footY);
                if (juice.lean) ctx.rotate(juice.lean);
                ctx.drawImage(f.image, f.sx, f.sy, f.sw, f.sh, -Math.round(dw / 2), -dh, dw, dh);
                ctx.restore();
                ctx.imageSmoothingEnabled = ps;
            } else {
                // 1枚絵: 描き直さず描画側の変形だけ。影(上で描画済み)と下端の位置は変えない。
                const size = npc.boss ? 72 : (npc.hostile ? 50 : 44);
                const baseH = size * 1.25;
                const bottom = position.y - size + baseH;
                const kind = this.getNPCAmbientKind(npc, spritePath);
                const motion = kind === 'none'
                    ? { dy: 0, sy: 1 }
                    : this.computeAmbientMotion(kind, this.getAnimClockMs(), this.getAnimPhaseMs(this.getNPCAnimPhaseKey(npc)));
                const h = baseH * motion.sy;
                ctx.drawImage(sprite, position.x - size / 2, bottom - h + motion.dy, size, h);
            }
        } else {
            this.drawNPCVisualFallback(ctx, npc, position);
        }

        // クエストマーカー表示（ストーリーNPC用）
        if (npc.questFlag && storyFlags) {
            // フラグが立っていない場合、クエストマーカーを表示
            if (!storyFlags[npc.questFlag]) {
                ctx.font = '16px Arial';
                ctx.fillStyle = '#ffff00';
                ctx.fillText('！', position.x - 20, position.y - 15);

                // 光るエフェクト
                ctx.strokeStyle = 'rgba(255, 255, 0, 0.5)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(position.x - 20, position.y - 20, 10, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        if (shopStaff && !npc.questFlag) {
            this.drawShopStaffMarker(ctx, position.x + 18, position.y - 24);
        }
    }

    drawWorldEntities(ctx, player, storyFlags, drawPlayerCallback) {
        const map = this.maps[this.currentMap];
        if (!this.isObjectLayerMap(map)) {
            this.drawNPCs(ctx, storyFlags);
            if (typeof drawPlayerCallback === 'function') drawPlayerCallback();
            return;
        }

        const drawables = [];
        let order = 0;

        (map.objects || []).forEach(object => {
            if (!object || object.visible === false) return;
            if (!object.sprite && (!object.w || !object.h)) return;
            drawables.push({
                type: 'object',
                depth: Number.isFinite(object.z) ? object.z : object.y,
                order: order++,
                object
            });
        });

        (map.npcs || []).forEach(npc => {
            if (this.isNPCHidden(npc, storyFlags)) return;
            drawables.push({
                type: 'npc',
                depth: npc.y,
                order: order++,
                npc
            });
        });

        if (player) {
            drawables.push({
                type: 'player',
                depth: player.y,
                order: order++,
                player
            });
        }

        drawables
            .sort((a, b) => (a.depth - b.depth) || (a.order - b.order))
            .forEach(entry => {
                if (entry.type === 'object') {
                    const o = entry.object;
                    // Fade foreground objects only where they cover the player's body.
                    // Keep collision geometry and painter order unchanged.
                    const scale = this.getMapScale(this.currentMap);
                    const overlapsPlayer = player && entry.depth > player.y &&
                        o.x + o.w / 2 > player.x - 18 * scale &&
                        o.x - o.w / 2 < player.x + 18 * scale &&
                        o.y > player.y - 64 * scale && o.y - o.h < player.y;
                    ctx.save();
                    if (overlapsPlayer) ctx.globalAlpha *= 0.45;
                    this.drawObject(ctx, o);
                    ctx.restore();
                }
                else if (entry.type === 'npc') this.drawSingleNPC(ctx, entry.npc, storyFlags);
                else if (entry.type === 'player' && typeof drawPlayerCallback === 'function') drawPlayerCallback();
            });
    }

    // Render after world entities so foreground art cannot hide navigation hints.
    drawExitGuides(ctx, canvas, player = null) {
        const map = this.maps[this.currentMap];
        if (!map) return;
        const arrows = { north: '↑', south: '↓', east: '→', west: '←' };
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const occupied = [];
        for (const actor of [player, ...(map.npcs || [])]) {
            if (!actor || (actor !== player && this.isNPCHidden(actor, window.storyFlags))) continue;
            const {x,y} = this.worldToScreenPoint(actor.x, actor.y);
            occupied.push({left:x-25, right:x+30, top:y-64, bottom:y+9});
        }
        for (const exit of (map.exits || [])) {
            const target = this.maps[this.normalizeMapId(exit.to)];
            if (!target || this.evalExitGate(exit)) continue;
            // Hidden non-door exits may be secrets; do not reveal them.
            if (exit.visible === false && !exit.autoEnter) continue;
            // guideDx/guideDy（データ座標）: 案内が人物などに重なる出口だけ、ラベルの位置をずらす
            const gs = this.getMapScale(this.currentMap);
            const p = this.worldToScreenPoint(exit.x + exit.width / 2 + (exit.guideDx || 0) * gs,
                exit.y + exit.height / 2 + (exit.guideDy || 0) * gs);
            if (p.x < -24 || p.x > canvas.width + 24 || p.y < -24 || p.y > canvas.height + 24) continue;
            // 自動扉は「入る向き(requireFacing)」で矢印を出す（駅の地下入口は direction:south と
            //   requireFacing:up が食い違い、上へ入る扉に ↓ が出ていた）
            const facingEdge = { up: 'north', down: 'south', left: 'west', right: 'east' }[exit.requireFacing];
            const arrowDir = (exit.autoEnter && facingEdge) || exit.direction;
            const label = (arrows[arrowDir] || '◇') + ' ' + (target.name || exit.to);
            const width = Math.min(canvas.width - 16, ctx.measureText(label).width + 18);
            const half = width / 2;
            const x = Math.max(half + 8, Math.min(canvas.width - half - 8, p.x));
            const y = Math.max(16, Math.min(canvas.height - 16, p.y));
            // 優先位置は扉の上。北端の階段では左右に逃がし、頭や足元を隠さない。
            const above = arrowDir !== 'south' && !exit.guideDy ? y - 46 : y;
            const candidates = [[x,above],[x,y],[x,y-72],[x,y+40],
                [x+half+35,y],[x-half-35,y],[x,y+72],[x,y-100]];
            const [cx,cy] = candidates.find(([a,b]) =>
                a-half >= 7 && a+half <= canvas.width-7 && b >= 16 && b <= canvas.height-16 &&
                !occupied.some(r => a+half > r.left && a-half < r.right && b+13 > r.top && b-13 < r.bottom)
            ) || [x,y];
            occupied.push({left:cx-half-4,right:cx+half+4,top:cy-13,bottom:cy+13});
            ctx.fillStyle = 'rgba(4,12,24,0.90)';
            ctx.fillRect(cx - half, cy - 12, width, 24);
            ctx.strokeStyle = '#83e7ff';
            ctx.lineWidth = 1;
            ctx.strokeRect(cx - half, cy - 12, width, 24);
            ctx.fillStyle = '#ecfbff';
            ctx.fillText(label, cx, cy, width - 12);
        }
        ctx.restore();
    }
    drawNPCs(ctx, storyFlags) {
        const map = this.maps[this.currentMap];
        if (!map || !map.npcs) return;

        map.npcs.forEach(npc => {
            this.drawSingleNPC(ctx, npc, storyFlags);
        });
    }

    updateNPCs() {
        const now = performance.now();
        const measuredDt = this._lastNpcUpdate ? (now - this._lastNpcUpdate) : 16;
        const dt = Math.max(1, Math.min(this.npcMotion.maxDeltaMs, measuredDt));
        this._lastNpcUpdate = now;
        this._npcClock = now;
        const map = this.maps[this.currentMap];
        if (!map || !map.npcs) return;

        // 会話・オープニング・メッセージ表示中は NPC の徘徊を停止
        // （NPCがプレイヤーに寄ってきて詰まるのを防ぐ）
        const paused = (
            (typeof window !== 'undefined' && window.storyEventSystem && window.storyEventSystem.isEventPlaying) ||
            (typeof window !== 'undefined' && window.openingTypewriterActive) ||
            (typeof window !== 'undefined' && window.isMessageShown === true) ||
            (typeof isMessageShown !== 'undefined' && isMessageShown === true)
        );
        this._npcPaused = paused;
        if (paused) {
            map.npcs.forEach(npc => { npc.isMoving = false; });
            return;
        }

        map.npcs.forEach(npc => {
            const pat = npc._patrol;
            if (!pat || npc.static) { if (!npc._approaching) npc.isMoving = false; return; }

            // 安全網: 何らかの理由で可動域外にいるNPCを最近傍の可動域へ戻し原点を再設定
            if (!this.isMapPositionWalkable(map, npc.x, npc.y, this.npcMotion.bodySize)) {
                const corrected = this.findNearestWalkablePoint(map, npc.x, npc.y, this.npcMotion.bodySize);
                npc.x = corrected.x;
                npc.y = corrected.y;
                npc.originX = corrected.x;
                npc.originY = corrected.y;
            }

            const pixelsPerSecond = npc.hostile ? this.npcMotion.hostileSpeed : this.npcMotion.citizenSpeed;
            const speed = pixelsPerSecond * dt / 1000;
            this.tickPatrol(npc, pat, map, speed, dt);
        });
    }

    constrainMapNPCsToWalkable(map) {
        if (!map || !map.npcs) return;
        if (!this.isObjectLayerMap(map) && (!map.walkableRects || map.walkableRects.length === 0)) return;

        map.npcs.forEach(npc => {
            if (npc.static && this.isShopStaffNPC(npc)) return;
            if (this.isMapPositionWalkable(map, npc.x, npc.y, 22)) {
                npc.originX = npc.originX ?? npc.x;
                npc.originY = npc.originY ?? npc.y;
                return;
            }

            const corrected = this.findNearestWalkablePoint(map, npc.x, npc.y, 22);
            npc.x = corrected.x;
            npc.y = corrected.y;
            npc.originX = corrected.x;
            npc.originY = corrected.y;
        });
    }

    // 指定座標がwalkableRects内かつcollision矩形に重ならないかを判定
    isPositionWalkable(x, y, size = 24) {
        const map = this.maps[this.currentMap];
        return this.isMapPositionWalkable(map, x, y, size);
    }

    isPointInsideRect(x, y, rect) {
        return (
            x >= rect.x &&
            x <= rect.x + rect.width &&
            y >= rect.y &&
            y <= rect.y + rect.height
        );
    }

    isBoxCoveredByWalkableRects(box, walkableRects) {
        if (!walkableRects || walkableRects.length === 0) return true;

        const centerX = (box.left + box.right) / 2;
        const centerY = (box.top + box.bottom) / 2;
        const points = [
            { x: centerX, y: centerY },
            { x: box.left, y: box.top },
            { x: box.right, y: box.top },
            { x: box.left, y: box.bottom },
            { x: box.right, y: box.bottom },
            { x: centerX, y: box.top },
            { x: centerX, y: box.bottom },
            { x: box.left, y: centerY },
            { x: box.right, y: centerY }
        ];

        return points.every(point => (
            walkableRects.some(rect => this.isPointInsideRect(point.x, point.y, rect))
        ));
    }

    isMapPositionWalkable(map, x, y, size = 24) {
        if (!map) return false;

        const radius = size / 2;
        const boundsWidth = map.worldWidth || this.baseWidth;
        const boundsHeight = map.worldHeight || this.baseHeight;
        const box = {
            left: x - radius,
            right: x + radius,
            top: y - radius,
            bottom: y + radius
        };

        if (
            box.left < 0 ||
            box.top < 0 ||
            box.right > boundsWidth ||
            box.bottom > boundsHeight
        ) {
            return false;
        }

        // ★可動域手動調整(緑=強制歩行可): box が完全に内側なら、壁/障害物より優先して歩行可。
        if (map.walkAllow && map.walkAllow.length) {
            for (const w of map.walkAllow) {
                if (box.left >= w.x && box.right <= w.x + w.width && box.top >= w.y && box.bottom <= w.y + w.height) return true;
            }
        }

        // ★作り直しモード(ignoreBaseCollision): 原設定(whitelist/footprint等の元の非可動域)を無視。
        //   既定で全可動 → 下の walkBlock(赤)で引いた壁だけが非可動になる。
        if (!map.ignoreBaseCollision) {
            if (!this.isObjectLayerMap(map) && map.walkableRects && map.walkableRects.length > 0) {
                if (!this.isBoxCoveredByWalkableRects(box, map.walkableRects)) return false;
            }

            if (map.buildings) {
                const del = map.collDelete;
                for (const b of map.buildings) {
                    // エディタで「削除」された原・非可動域はスキップ(=歩ける)。
                    if (del && del.length && del.some(d => Math.abs(d.x - b.x) <= 2 && Math.abs(d.y - b.y) <= 2 && Math.abs(d.width - b.width) <= 2 && Math.abs(d.height - b.height) <= 2)) continue;
                    if (
                        box.right > b.x &&
                        box.left < b.x + b.width &&
                        box.bottom > b.y &&
                        box.top < b.y + b.height
                    ) {
                        return false;
                    }
                }
            }
        }

        // ★可動域手動調整(赤=追加ブロック): box が重なれば歩行不可。
        if (map.walkBlock && map.walkBlock.length) {
            for (const b of map.walkBlock) {
                if (box.right > b.x && box.left < b.x + b.width && box.bottom > b.y && box.top < b.y + b.height) return false;
            }
        }

        return true;
    }

    findNearestWalkablePoint(map, x, y, size = 24) {
        if (!map) return { x, y };

        const boundsWidth = map.worldWidth || this.baseWidth;
        const boundsHeight = map.worldHeight || this.baseHeight;
        const radius = size / 2;
        const clampCandidate = candidate => ({
            x: Math.max(radius, Math.min(boundsWidth - radius, candidate.x)),
            y: Math.max(radius, Math.min(boundsHeight - radius, candidate.y))
        });

        if (this.isObjectLayerMap(map) || !map.walkableRects || map.walkableRects.length === 0) {
            const origin = clampCandidate({ x, y });
            if (this.isMapPositionWalkable(map, origin.x, origin.y, size)) {
                return { x: Math.round(origin.x), y: Math.round(origin.y) };
            }

            const directions = 16;
            for (let distance = 10; distance <= 320; distance += 10) {
                for (let i = 0; i < directions; i++) {
                    const angle = (Math.PI * 2 * i) / directions;
                    const candidate = clampCandidate({
                        x: origin.x + Math.cos(angle) * distance,
                        y: origin.y + Math.sin(angle) * distance
                    });
                    if (this.isMapPositionWalkable(map, candidate.x, candidate.y, size)) {
                        return { x: Math.round(candidate.x), y: Math.round(candidate.y) };
                    }
                }
            }

            return { x: Math.round(origin.x), y: Math.round(origin.y) };
        }

        const candidates = [];

        map.walkableRects.forEach(rect => {
            const minX = rect.x + radius;
            const maxX = rect.x + rect.width - radius;
            const minY = rect.y + radius;
            const maxY = rect.y + rect.height - radius;
            if (minX > maxX || minY > maxY) return;

            const clamped = {
                x: Math.max(minX, Math.min(maxX, x)),
                y: Math.max(minY, Math.min(maxY, y))
            };
            candidates.push(clamped);
            candidates.push({ x: (minX + maxX) / 2, y: (minY + maxY) / 2 });
        });

        let best = { x, y };
        let bestDistance = Infinity;

        candidates.forEach(candidate => {
            if (!this.isMapPositionWalkable(map, candidate.x, candidate.y, size)) return;
            const distance = Math.hypot(candidate.x - x, candidate.y - y);
            if (distance < bestDistance) {
                best = candidate;
                bestDistance = distance;
            }
        });

        return {
            x: Math.round(best.x),
            y: Math.round(best.y)
        };
    }

    isPointInsideExit(map, x, y, includeHidden = true) {
        if (!map || !map.exits) return false;
        return map.exits.some(exit => {
            if (!includeHidden && exit.visible === false) return false;
            return (
                x >= exit.x &&
                x <= exit.x + exit.width &&
                y >= exit.y &&
                y <= exit.y + exit.height
            );
        });
    }

    isSafeSpawnPoint(map, x, y, size = 24) {
        return this.isMapPositionWalkable(map, x, y, size) && !this.isPointInsideExit(map, x, y, true);
    }

    // ある地点が「壁/NPC/ドアに塞がれず実際に動ける」かを4方向で数える。
    // 店から出た直後にドア直下の楔へ嵌まり込んで動けなくなる/再入店ループする
    // 問題を防ぐため、findSafeSpawnPoint（最寄りの歩行可1px）より厳しい基準。
    spawnFreeDirections(map, x, y, size = 24, probe = 16) {
        if (!map) return 0;
        const npcs = map.npcs || [];
        const npcBlocked = (px, py) => npcs.some(n => {
            if (this.isNPCHidden && this.isNPCHidden(n, (typeof window !== 'undefined') ? window.storyFlags : null)) return false;
            return Math.hypot(px - n.x, py - n.y) < (size / 2 + 14);
        });
        const dirs = [[probe, 0], [-probe, 0], [0, probe], [0, -probe]];
        let free = 0;
        for (const [dx, dy] of dirs) {
            const nx = x + dx, ny = y + dy;
            // 歩行可能・出口(ドア)の中でない・NPCに塞がれていない＝そちらへ一歩出られる
            if (this.isMapPositionWalkable(map, nx, ny, size) &&
                !this.isPointInsideExit(map, nx, ny, true) &&
                !npcBlocked(nx, ny)) {
                free++;
            }
        }
        return free;
    }

    // 店退出スポーン用：アンカー近傍で「3方向以上に動ける」開けた床を探す。
    // outward = 街路側(プレイヤーが立つ側)への単位法線 {ox,oy}。既定は下(0,1)。
    // 見つからなければ従来の findSafeSpawnPoint にフォールバック。
    findClearSpawnPoint(map, x, y, size = 24, minFree = 3, outward = { ox: 0, oy: 1 }) {
        if (!map) return { x: Math.round(x), y: Math.round(y) };
        const ok = (px, py) => this.isSafeSpawnPoint(map, px, py, size) &&
            this.spawnFreeDirections(map, px, py, size) >= minFree;
        if (ok(x, y)) return { x: Math.round(x), y: Math.round(y) };
        // アンカー(x,y)=玄関マット(ドア正面・街路側)。距離のみで選ぶと cramped 店で
        // ドア正面が什器/壁に塞がれ、最近傍の「横の角」や「ドア脇」へ落ちて横ズレ・
        // ドア脇湧きになる。街路に直交する横ずれと「ドアへ戻る向き」を強く嫌い、
        // outward 方向(街路側)の正面軸へ寄せるコストで採点する。
        const { ox, oy } = outward;
        const W_LAT = 3;     // 街路に直交する横ずれ1pxの重み（マット軸を強く優先）
        const W_BACK = 2.5;  // ドア側へ戻る1pxの重み（街路側=outwardを優先）
        let best = null, bestCost = Infinity;
        for (let r = 8; r <= 240; r += 8) {
            for (let a = 0; a < 360; a += 15) {
                const rad = a * Math.PI / 180;
                const px = x + Math.cos(rad) * r, py = y + Math.sin(rad) * r;
                const dx = px - x, dy = py - y;
                const fwd = dx * ox + dy * oy;        // 街路方向(+)=前進 / (-)=ドアへ戻る
                const lat = dx * (-oy) + dy * ox;     // 街路に直交=横ずれ
                const cost = Math.abs(lat) * W_LAT + (fwd >= 0 ? fwd : -fwd * W_BACK);
                if (cost >= bestCost) continue;
                if (ok(px, py)) { best = { x: px, y: py }; bestCost = cost; }
            }
        }
        if (best) return { x: Math.round(best.x), y: Math.round(best.y) };
        // クリアな点が無ければ従来挙動
        return this.findSafeSpawnPoint(map, x, y, size);
    }

    findSafeSpawnPoint(map, x, y, size = 24) {
        if (!map) return { x, y };
        if (this.isSafeSpawnPoint(map, x, y, size)) {
            return { x: Math.round(x), y: Math.round(y) };
        }

        const radius = size / 2;
        const candidates = [
            { x, y },
            this.findNearestWalkablePoint(map, x, y, size)
        ];

        (map.exits || []).forEach(exit => {
            const centerX = exit.x + exit.width / 2;
            const centerY = exit.y + exit.height / 2;
            const margin = Math.max(36, size + 12);
            candidates.push(
                { x: centerX, y: exit.y - margin },
                { x: centerX, y: exit.y + exit.height + margin },
                { x: exit.x - margin, y: centerY },
                { x: exit.x + exit.width + margin, y: centerY }
            );
        });

        [36, 64, 96, 140, 180].forEach(offset => {
            candidates.push(
                { x: x + offset, y },
                { x: x - offset, y },
                { x, y: y + offset },
                { x, y: y - offset },
                { x: x + offset, y: y + offset },
                { x: x - offset, y: y + offset },
                { x: x + offset, y: y - offset },
                { x: x - offset, y: y - offset }
            );
        });

        (map.walkableRects || []).forEach(rect => {
            const minX = rect.x + radius;
            const maxX = rect.x + rect.width - radius;
            const minY = rect.y + radius;
            const maxY = rect.y + rect.height - radius;
            if (minX > maxX || minY > maxY) return;
            candidates.push(
                { x: Math.max(minX, Math.min(maxX, x)), y: Math.max(minY, Math.min(maxY, y)) },
                { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
            );
        });

        let best = null;
        let bestDistance = Infinity;
        candidates.forEach(candidate => {
            if (!candidate) return;
            if (!this.isSafeSpawnPoint(map, candidate.x, candidate.y, size)) return;
            const distance = Math.hypot(candidate.x - x, candidate.y - y);
            if (distance < bestDistance) {
                best = candidate;
                bestDistance = distance;
            }
        });

        if (best) {
            return { x: Math.round(best.x), y: Math.round(best.y) };
        }

        const nearest = this.findNearestWalkablePoint(map, x, y, size);
        return { x: Math.round(nearest.x), y: Math.round(nearest.y) };
    }

    getNow() {
        return (typeof performance !== 'undefined' && typeof performance.now === 'function')
            ? performance.now()
            : Date.now();
    }

    startTransitionCooldown(ms = this.transitionCooldownMs) {
        this.transitionCooldownUntil = Math.max(this.transitionCooldownUntil || 0, this.getNow() + ms);
    }

    isTransitionCoolingDown() {
        return this.getNow() < (this.transitionCooldownUntil || 0);
    }

    // 接触出口の実効範囲（プレイヤーの体の箱＋余白が出口箱に重なる中心位置の範囲）。
    // 発火判定・到着点・戻り出口の武装で同じ範囲を使う。
    contactTriggerRect(exit, mapId = this.currentMap) {
        const P = 12 + Math.max(8, Math.round(8 * this.getMapScale(mapId)));
        return { L: exit.x - P, T: exit.y - P, R: exit.x + exit.width + P, B: exit.y + exit.height + P };
    }

    // 今いるマップの「来た所へ戻る出口」か
    isBackExit(exit) {
        const backTo = this.previousMap ? this.normalizeMapId(this.previousMap) : null;
        return !!backTo && this.normalizeMapId(exit.to) === backTo;
    }

    // ★到着点は戻り出口（接触）の実効範囲の外に置く。範囲内に出すと、一度外へ出るまで戻り出口が
    //   効かず（逆戻り防止の武装待ち）、すぐ戻りたい時に「回り込む」動きが要った。
    //   範囲の外側 ARRIVAL_CLEARANCE px まで、出口から離れる向き（出口の direction の内向きを優先）へ押し出す。
    keepArrivalClearOfBackExit(map, mapId, point) {
        const from = this._pendingSpawnFrom || this.previousMap;
        if (!map || !from || !point) return point;
        const back = (map.exits || []).find(e => !e.autoEnter && e.visible !== false &&
            this.normalizeMapId(e.to) === this.normalizeMapId(from));
        if (!back) return point;
        const G = 6; // ARRIVAL_CLEARANCE
        const t = this.contactTriggerRect(back, mapId);
        if (!(point.x > t.L - G && point.x < t.R + G && point.y > t.T - G && point.y < t.B + G)) return point;
        const sides = [
            { edge: 'north', x: point.x, y: t.B + G, dx: 0, dy: 1 },
            { edge: 'south', x: point.x, y: t.T - G, dx: 0, dy: -1 },
            { edge: 'west', x: t.R + G, y: point.y, dx: 1, dy: 0 },
            { edge: 'east', x: t.L - G, y: point.y, dx: -1, dy: 0 }
        ];
        const cost = s => (s.edge === back.direction ? 0 : 10000) + Math.hypot(s.x - point.x, s.y - point.y);
        sides.sort((a, b) => cost(a) - cost(b));
        for (const s of sides) {
            for (let extra = 0; extra <= 30; extra += 3) {
                const x = Math.round(s.x + s.dx * extra), y = Math.round(s.y + s.dy * extra);
                if (this.isSafeSpawnPoint(map, x, y, 24)) return { x, y };
            }
        }
        return point;
    }

    // 到着点へ置いた直後の締め（index.html の runMapTransition から呼ぶ）。
    //  - 戻り出口の武装: 到着点が戻り出口の範囲外なら即武装（範囲内なら従来通り一度出るまで待つ）
    //  - 押しっぱなしの方向キーを控える: 離すか変えるまで戻り出口は発火しない（押し続けで戻されない）
    //  - 遷移クールダウンを解く: 解かないと到着後約0.7秒は出口も武装も効かないまま歩けてしまい、
    //    出口を素通りしたり、戻り出口の中で武装されず回り込みが要ったりした
    finishArrival(x, y, heldKey = null) {
        const map = this.maps[this.currentMap];
        const back = map && (map.exits || []).find(e => !e.autoEnter && e.visible !== false && this.isBackExit(e));
        if (back) {
            const t = this.contactTriggerRect(back);
            this._backExitArmed = !(x >= t.L && x <= t.R && y >= t.T && y <= t.B);
        } else {
            this._backExitArmed = true;
        }
        this._arrivalHeldKey = heldKey || null;
        this.transitionCooldownUntil = 0;
    }

    // 毎フレームの方向キー（"x,y" か null）。到着時に押していたキーから変わったら控えを消す。
    noteMoveInput(key) {
        if (this._arrivalHeldKey && key !== this._arrivalHeldKey) this._arrivalHeldKey = null;
    }

    // マップ遷移チェック
    checkMapTransition(playerX, playerY, playerFacing = null) {
        const map = this.maps[this.currentMap];
        if (!map || this.transitioning || this.isTransitionCoolingDown()) return null;

        for (const exit of (map.exits || [])) {
            // autoEnterドアは接触では発火させない（checkAutoEnterAheadの「向きを合わせて
            // 歩き込んだ時」のみ）。退店スポーンがドア余白に掛かっても再入店ループしない
            if (exit.autoEnter) continue;
            if (exit.visible === false) continue;

            // 方向制限付きの出口（建物入口など）はプレイヤーの向きが一致する時だけ反応
            if (exit.requireFacing && playerFacing && exit.requireFacing !== playerFacing) continue;

            // ★中心1点ではなくプレイヤーの体(箱)が出口箱に重なったら発火＝少し広く、脇をすり抜けない。
            //   ドアは上の requireFacing/autoEnter ゲートで誤発火を防止。
            const t = this.contactTriggerRect(exit);
            const inTrig = playerX >= t.L && playerX <= t.R && playerY >= t.T && playerY <= t.B;

            // ★逆戻り防止: 戻り出口(来た扉)は、到着後プレイヤーが一度トリガーから出るまで発火させない。
            //   位置ベースで「一度離れたら武装」（到着点が範囲外なら finishArrival で即武装）。
            //   さらに到着時に押していた方向キーを押し続けている間も発火させない。
            if (this.isBackExit(exit)) {
                if (!this._backExitArmed) {
                    if (!inTrig) this._backExitArmed = true; // 一度出た → 以後は通常通り発火（=戻れる）
                    continue;
                }
                if (this._arrivalHeldKey) continue;
            }

            if (inTrig) {
                // ロック/章進行フラグゲートのチェック（どの出口かも返し、案内の重複表示を防ぐ）
                const gate = this.evalExitGate(exit);
                if (gate) return { ...gate, exit };

                return { nextMap: this.normalizeMapId(exit.to), exit: exit };
            }
        }

        return null;
    }

    checkMapEntranceInteraction(playerX, playerY) {
        const map = this.maps[this.currentMap];
        if (!map || !map.exits || this.transitioning || this.isTransitionCoolingDown()) return null;

        // worldScale(1.55等)のマップでは入口ボックスも拡大される為、Z判定半径も同率で拡大する。
        // （拡大しないと退出スポーンが入口中心から ~47px 離れ、固定34pxでは再入店できない）
        const rangeScale = (map.worldScale && map.worldScale > 0) ? map.worldScale : 1;
        const interactionRange = 34 * rangeScale;

        for (const exit of map.exits) {
            if (exit.visible !== false) continue;

            const centerX = exit.x + exit.width / 2;
            const centerY = exit.y + exit.height / 2;
            const distance = Math.sqrt(
                Math.pow(playerX - centerX, 2) +
                Math.pow(playerY - centerY, 2)
            );

            if (distance < interactionRange || (
                playerX >= exit.x && playerX <= exit.x + exit.width &&
                playerY >= exit.y && playerY <= exit.y + exit.height
            )) {
                return { nextMap: this.normalizeMapId(exit.to), exit };
            }
        }

        return null;
    }
    
    // 前方の自動入口チェック（ドアへ向かって歩けば Z 無しで入店）。
    // 「ドアの正面・手前 reach 内に、横位置も重なって、requireFacing の向きで歩いている」時だけ発火。
    // 向き(requireFacing)ゲートで素通り誤発火を防ぎつつ、到達したら入店できるよう前面帯を広く取る。
    // reach/横許容は worldScale 連動（退出スポーン位置=28*scale 下までを覆い、歩き込みで確実に入店）。
    checkAutoEnterAhead(playerX, playerY, facing, reach = null) {
        const map = this.maps[this.currentMap];
        if (!map || !map.exits || this.transitioning || this.isTransitionCoolingDown()) return null;
        if (!facing) return null;

        const scale = (map.worldScale && map.worldScale > 0) ? map.worldScale : 1;
        const R = reach != null ? reach : Math.round(28 * scale);   // ドア正面手前この距離まで＝到達帯
        const LAT = Math.round(14 * scale);                         // ドア軸からの横許容（体幅＋余白）

        for (const exit of map.exits) {
            if (!exit.autoEnter) continue;          // 自動入口のみ対象（街の端の出口は対象外）
            if (exit.requireFacing && exit.requireFacing !== facing) continue;  // 素通り誤発火の防止ゲート
            if (this._arrivalHeldKey && this.isBackExit(exit)) continue;        // 押し続けで戻されない
            const L = exit.x, Rt = exit.x + exit.width, T = exit.y, B = exit.y + exit.height;
            // 侵入方向(requireFacing)の手前側＝街路側に居て、横方向にドアと重なる時のみ発火。
            // 内側(箱の中)〜手前 reach までを許容し、ドアに歩き込むほど確実に入れる。
            let hit = false;
            if (facing === 'up')         hit = playerX >= L - LAT && playerX <= Rt + LAT && playerY >= T && playerY <= B + R;
            else if (facing === 'down')  hit = playerX >= L - LAT && playerX <= Rt + LAT && playerY <= B && playerY >= T - R;
            else if (facing === 'left')  hit = playerY >= T - LAT && playerY <= B + LAT && playerX >= L && playerX <= Rt + R;
            else if (facing === 'right') hit = playerY >= T - LAT && playerY <= B + LAT && playerX <= Rt && playerX >= L - R;
            if (!hit) continue;
            const gate = this.evalExitGate(exit);
            if (gate) return { ...gate, exit };
            return { nextMap: this.normalizeMapId(exit.to), exit };
        }

        return null;
    }

    // マップ遷移実行
    transitionToMap(mapId) {
        mapId = this.normalizeMapId(mapId);
        if (!this.maps[mapId] || this.transitioning) return false;
        if (mapId !== this.currentMap) this.onLeaveMap?.();

        // 遷移元マップを記録（getSpawnPoint で「戻り先の入口」を特定する為。
        // currentMap は下の setTimeout 内で書き換わり、getSpawnPoint 実行時には
        // 既に遷移先になっている為、ここで控える）
        this.previousMap = this.currentMap;
        this._pendingSpawnFrom = this.previousMap;
        this._pendingSpawnTo = mapId;
        // ★逆戻り防止: 到着先の「戻り出口」は、プレイヤーが一度そのトリガーから出るまで武装解除。
        this._backExitArmed = false;

        this.loadMapImage(mapId);
        this.preloadSpriteImages(mapId);
        this.preloadObjectImages(mapId);
        
        this.transitioning = true;
        this.startTransitionCooldown();
        
        // フェードアウト効果
        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            // 暗転カーテン演出（index.html 側 API・無ければ canvas フェードのみ）
            if (window.mapTransitionFX) window.mapTransitionFX.begin();
            canvas.style.opacity = '0';

            setTimeout(() => {
                this.currentMap = mapId;
                canvas.style.opacity = '1';
                if (window.mapTransitionFX) window.mapTransitionFX.end();
                this.transitioning = false;
                this.startTransitionCooldown();

                // マップ名表示
                this.showMapName();

                // BGM切り替え（新しいBGMシステムを使用）
                const newMap = this.maps[mapId];
                if (newMap && newMap.bgm && window.bgmSystem) {
                    // フィールドBGM切り替えメソッドを使用（適切なフラグ管理）
                    window.bgmSystem.changeFieldBGM(newMap.bgm);
                } else if (newMap && !newMap.bgm) {
                    console.log(`[Map] No BGM defined for map: ${newMap.name}`);
                }

                // デバッグ: 遷移完了
                console.log(`Map transition completed! New map: ${this.currentMap}`);
                setTimeout(() => this.preloadAdjacentMapImages(mapId), 250);
            }, 300);
        } else {
            this.currentMap = mapId;
            this.transitioning = false;
            this.startTransitionCooldown();
            setTimeout(() => this.preloadAdjacentMapImages(mapId), 250);
        }
        
        return true;
    }
    
    // マップ名表示
    showMapName() {
        const map = this.maps[this.currentMap];
        if (!map) return;

        // 場所名バナー（index.html 側 API・約1.9秒表示）
        if (window.mapTransitionFX) {
            window.mapTransitionFX.showLocation(map.name);
            return;
        }

        // フォールバック: 従来の messageBox 表示
        const messageBox = document.getElementById('messageBox');
        if (messageBox) {
            messageBox.textContent = `${map.name}に 入った`;
            
            setTimeout(() => {
                messageBox.textContent = '';
            }, 2000);
        }
    }
    
    // NPC対話チェック
    checkNPCInteraction(playerX, playerY) {
        const map = this.maps[this.currentMap];
        if (!map || !map.npcs) return null;

        const interactionRange = 50;
        const storyFlags = (typeof window !== 'undefined') ? window.storyFlags : null;

        for (const npc of map.npcs) {
            if (this.isNPCHidden(npc, storyFlags)) continue; // 撃破/加入済みは話しかけ不可
            const distance = Math.sqrt(
                Math.pow(playerX - npc.x, 2) +
                Math.pow(playerY - npc.y, 2)
            );

            if (distance < interactionRange) {
                return npc;
            }
        }

        return null;
    }

    // 駆け寄り型NPC（リク/ヤミ/神主）: 近づくと主人公へ走り寄り、到達したら会話用にそのNPCを返す。
    // 戻り値が non-null の時、呼び出し側が会話を発火する。
    updateApproachNPCs(playerX, playerY, storyFlags) {
        const map = this.maps[this.currentMap];
        if (!map || !map.npcs) return null;
        const APPROACH = { 'アカリ': true, 'リク': true, 'ヤミ': true, '老神主': true };
        const TRIGGER = 132, REACH = 40, GIVEUP = 240, SPEED = 2.4;
        for (const npc of map.npcs) {
            if (!APPROACH[npc.name]) continue;
            if (this.isNPCHidden(npc, storyFlags)) continue;
            if (npc._approachDone) continue;
            if (npc.name === '老神主' && storyFlags && storyFlags.metPriest) continue;

            const dx = playerX - npc.x, dy = playerY - npc.y;
            const dist = Math.hypot(dx, dy);
            const faceDir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');

            if (npc._approaching) {
                if (dist <= REACH) {
                    npc._approaching = false;
                    npc._approachDone = true;
                    npc.isMoving = false;
                    npc.facing = faceDir;
                    return npc; // 到達 → 会話トリガー
                }
                if (dist > GIVEUP) { npc._approaching = false; npc.isMoving = false; continue; }
                const len = dist || 1;
                const nx = npc.x + (dx / len) * SPEED;
                const ny = npc.y + (dy / len) * SPEED;
                // ★壁/建物/可動域編集にめり込まないよう、移動の確定は isMapPositionWalkable に通す
                //   （プレイヤー移動と同じ唯一の関所。壁に当たったら軸スライドで沿って進む）。
                //   到達(REACH)/会話トリガーは壁で詰まらせない為このまま据え置き(GIVEUP=240で旅程は上限あり)。
                const fromX = npc.x, fromY = npc.y;
                if (this.isMapPositionWalkable(map, nx, ny, 22)) { npc.x = nx; npc.y = ny; }
                else if (this.isMapPositionWalkable(map, nx, npc.y, 22)) { npc.x = nx; }
                else if (this.isMapPositionWalkable(map, npc.x, ny, 22)) { npc.y = ny; }
                // 壁に詰まって軸スライドでわずかにしか進めない時(主人公がほぼ真横の壁の向こう等)は、
                // その場で足踏みせず立って待つ。主人公が近づけば REACH で会話になる。
                npc.isMoving = Math.hypot(npc.x - fromX, npc.y - fromY) >= SPEED * 0.25;
                if (npc.isMoving) this.advanceAnimTime(npc, `approach:${npc.name}`);
                npc.facing = faceDir;
            } else if (dist <= TRIGGER && dist > REACH) {
                npc._approaching = true;
            }
        }
        return null;
    }
    
    // エンカウント率取得
    getEncounterRate() {
        const map = this.maps[this.currentMap];
        if (!map) return 'medium';
        
        return map.encounterRate || 'medium';
    }
    
    // 現在のエリア取得
    getCurrentArea() {
        const map = this.maps[this.currentMap];
        if (!map) return 'city';

        return map.area || 'city';
    }

    // 現在マップの難易度帯（敵"種"テーブル・tier・推奨レベル帯）。
    // 物語の章進行(quest-system)に対応する一貫した難易度カーブの正準定義。
    // mapId 前方一致で判定（deep_tunnel_2 等の派生も拾う）。battle-system が参照。
    getEncounterZone() {
        const id = this.normalizeMapId(this.currentMap) || '';
        // 順序重要: 長い接頭辞から判定
        if (id.startsWith('tokyo_gov')) return { table: 'gov', tier: 4, levelRange: [16, 19] };
        if (id.startsWith('deep_tunnel')) return { table: 'dungeon', tier: 5, levelRange: [20, 28] };
        if (id.startsWith('subway')) return { table: 'subway', tier: 2, levelRange: [4, 6] };
        if (id.startsWith('shrine')) return { table: 'shrine', tier: 2, levelRange: [7, 9] };
        if (id.startsWith('biodome')) return { table: 'garden', tier: 3, levelRange: [10, 12] };
        if (id.startsWith('black_market')) return { table: 'market', tier: 3, levelRange: [13, 15] };
        // 広場・駅・商店街・住宅街など序盤の街
        return { table: 'city', tier: 1, levelRange: [1, 3] };
    }

    // 出口のゲート評価（locked / requiredFlag）。施錠ならメッセージ付きで返す。
    // requiredFlag は window.storyFlags を参照し、未達なら通さない（章進行ゲート）。
    evalExitGate(exit) {
        if (!exit) return null;
        if (exit.locked) {
            return { locked: true, requirement: exit.requirement, message: exit.lockedMsg || `${exit.requirement}が必要です` };
        }
        if (exit.requiredFlag) {
            const flags = (typeof window !== 'undefined' && window.storyFlags) || {};
            if (!flags[exit.requiredFlag]) {
                return { locked: true, requirement: exit.requiredFlag, message: exit.lockedMsg || 'まだ ここから先へは 進めないようだ…' };
            }
        }
        return null;
    }

    // 衝突判定（建物）
    checkBuildingCollision(x, y, playerSize = 24) {
        const map = this.maps[this.currentMap];
        if (!map) return false;

        // 出口ゾーンは通行可能（遷移トリガーのため）。
        if ((map.exits || []).some(exit => this.isPointInsideRect(x, y, exit))) return false;

        // ★衝突＝「歩行可能でない」。可動域判定の唯一の関所 isMapPositionWalkable に委譲する。
        //   これで walkAllow(緑)/walkBlock(赤)/collDelete(削除)/ignoreBaseCollision/whitelist/buildings/bounds
        //   をプレイヤー移動でも完全に反映する（旧実装は同ロジックを二重化しており、可動域編集が
        //   isMapPositionWalkable 側にしか入らず実機の移動に効かなかった＝動けない原因）。
        return !this.isMapPositionWalkable(map, x, y, playerSize);
    }
    
    // 衝突判定（NPC）
    // oldX/oldY を渡すと「現在NPCと重なっている場合は離れる方向への移動を許可」
    // ＝NPCに挟まれて詰まる事を防ぐ「逃げモード」
    checkNPCCollision(x, y, playerSize = 24, oldX = null, oldY = null) {
        const map = this.maps[this.currentMap];
        if (!map || !map.npcs) return false;

        const playerRadius = playerSize / 2;
        const npcRadius = 14; // NPC衝突半径を縮小（旧20で詰まりやすかった）
        const threshold = playerRadius + npcRadius;
        const useEscapeMode = oldX !== null && oldY !== null;
        const storyFlags = (typeof window !== 'undefined') ? window.storyFlags : null;

        for (const npc of map.npcs) {
            if (this.isNPCHidden(npc, storyFlags)) continue; // 撃破/加入済みは衝突しない
            const newDist = Math.hypot(x - npc.x, y - npc.y);
            if (newDist >= threshold) continue;

            if (useEscapeMode) {
                const oldDist = Math.hypot(oldX - npc.x, oldY - npc.y);
                // 既にNPCに重なっている場合、「離れる動き」なら許可
                if (oldDist < threshold && newDist >= oldDist) {
                    continue;
                }
            }
            return true;
        }

        return false;
    }
    
    // 総合衝突判定
    checkCollision(x, y, playerSize = 24, oldX = null, oldY = null) {
        return this.checkBuildingCollision(x, y, playerSize) ||
               this.checkNPCCollision(x, y, playerSize, oldX, oldY);
    }
    
    // 宝箱チェック
    checkTreasureInteraction(playerX, playerY) {
        const map = this.maps[this.currentMap];
        if (!map || !map.treasures) return null;
        
        const interactionRange = 40;
        
        for (const treasure of map.treasures) {
            if (treasure.opened) continue;
            
            const distance = Math.sqrt(
                Math.pow(playerX - treasure.x, 2) + 
                Math.pow(playerY - treasure.y, 2)
            );
            
            if (distance < interactionRange) {
                return treasure;
            }
        }
        
        return null;
    }
    
    // 宝箱を開く
    openTreasure(treasure) {
        if (treasure && !treasure.opened) {
            treasure.opened = true;
            return treasure.item;
        }
        return null;
    }
}

// ==========================================
// ショップシステム (Shop System)
// ==========================================

class ShopSystem {
    constructor() {
        // 装備システムとアイテムシステムのデータを参照
        this.selectedItemIndex = 0;
        this.shopItems = [];
        this.currentShopkeeper = null;
        this.shopData = {
            weapons: [
                { id: 'wooden_sword', equipmentId: 'wooden_sword' },
                { id: 'steel_saber', equipmentId: 'steel_saber' },
                { id: 'officer_blade', equipmentId: 'officer_blade' },
                { id: 'riot_breaker', equipmentId: 'riot_breaker' },
                { id: 'pulse_greatsword', equipmentId: 'pulse_greatsword' },
                { id: 'apprentice_staff', equipmentId: 'apprentice_staff' },
                { id: 'oak_staff', equipmentId: 'oak_staff' },
                { id: 'rune_staff', equipmentId: 'rune_staff' },
                { id: 'sorcerer_staff', equipmentId: 'sorcerer_staff' },
                { id: 'archmage_staff', equipmentId: 'archmage_staff' },
                { id: 'acolyte_rod', equipmentId: 'acolyte_rod' },
                { id: 'prayer_rod', equipmentId: 'prayer_rod' },
                { id: 'saint_rod', equipmentId: 'saint_rod' },
                { id: 'cleric_rod', equipmentId: 'cleric_rod' },
                { id: 'bishop_rod', equipmentId: 'bishop_rod' }
            ],
            armor: [
                { id: 'cloth_hat', equipmentId: 'cloth_hat' },
                { id: 'scale_coif', equipmentId: 'scale_coif' },
                { id: 'riot_visor', equipmentId: 'riot_visor' },
                { id: 'guardian_helm', equipmentId: 'guardian_helm' },
                { id: 'sage_circlet', equipmentId: 'sage_circlet' },
                { id: 'cloth_armor', equipmentId: 'cloth_armor' },
                { id: 'woven_robe', equipmentId: 'woven_robe' },
                { id: 'scale_vest', equipmentId: 'scale_vest' },
                { id: 'silk_robe', equipmentId: 'silk_robe' },
                { id: 'riot_plate', equipmentId: 'riot_plate' },
                { id: 'arcane_robe', equipmentId: 'arcane_robe' },
                { id: 'guardian_carapace', equipmentId: 'guardian_carapace' },
                { id: 'mystic_veil_robe', equipmentId: 'mystic_veil_robe' },
                { id: 'scale_gauntlets', equipmentId: 'scale_gauntlets' },
                { id: 'riot_grips', equipmentId: 'riot_grips' },
                { id: 'guardian_gauntlets', equipmentId: 'guardian_gauntlets' },
                { id: 'health_ring', equipmentId: 'health_ring' },
                { id: 'power_ring', equipmentId: 'power_ring' },
                { id: 'defense_ring', equipmentId: 'defense_ring' },
                { id: 'mana_amulet', equipmentId: 'mana_amulet' },
                { id: 'glass_charm', equipmentId: 'glass_charm' },
                { id: 'crystal_charm', equipmentId: 'crystal_charm' },
                { id: 'sage_charm', equipmentId: 'sage_charm' },
                { id: 'astral_orb', equipmentId: 'astral_orb' },
                { id: 'berserker_band', equipmentId: 'berserker_band' },
                { id: 'iron_will_pendant', equipmentId: 'iron_will_pendant' }
            ],
            items: [
                { id: 'heal_potion', itemId: 'heal_potion' },
                { id: 'mega_heal_potion', itemId: 'mega_heal_potion' },
                { id: 'full_heal_potion', itemId: 'full_heal_potion' },
                { id: 'revival_stone', itemId: 'revival_stone' },
                { id: 'energy_core', itemId: 'energy_core' },
                { id: 'mega_energy_core', itemId: 'mega_energy_core' },
                { id: 'elixir', itemId: 'elixir' },
                { id: 'attack_boost', itemId: 'attack_boost' },
                { id: 'defense_boost', itemId: 'defense_boost' },
                { id: 'speed_boost', itemId: 'speed_boost' },
                { id: 'escape_rope', itemId: 'escape_rope' }
            ],
            magic: [
                { id: 'heal', magicId: 'heal' },
                { id: 'fire_bolt', magicId: 'fire_bolt' },
                { id: 'protect', magicId: 'protect' },
                { id: 'ice_lance', magicId: 'ice_lance' },
                { id: 'haste', magicId: 'haste' },
                { id: 'mega_heal', magicId: 'mega_heal' },
                { id: 'revive', magicId: 'revive' },
                { id: 'thunder_strike', magicId: 'thunder_strike' },
                { id: 'kamui_storm', magicId: 'kamui_storm' },
                { id: 'explosion', magicId: 'explosion' },
                { id: 'kamui_blessing', magicId: 'kamui_blessing' }
            ],
            black_market: [
                { id: 'railgun_lance', equipmentId: 'railgun_lance' },
                { id: 'titan_cleaver', equipmentId: 'titan_cleaver' },
                { id: 'warlock_staff', equipmentId: 'warlock_staff' },
                { id: 'sage_lord_staff', equipmentId: 'sage_lord_staff' },
                { id: 'cardinal_rod', equipmentId: 'cardinal_rod' },
                { id: 'seraph_rod', equipmentId: 'seraph_rod' },
                { id: 'titan_helm', equipmentId: 'titan_helm' },
                { id: 'aegis_helm', equipmentId: 'aegis_helm' },
                { id: 'fortress_helm', equipmentId: 'fortress_helm' },
                { id: 'titan_armor', equipmentId: 'titan_armor' },
                { id: 'phantom_robe', equipmentId: 'phantom_robe' },
                { id: 'void_robe', equipmentId: 'void_robe' },
                { id: 'celestial_robe', equipmentId: 'celestial_robe' },
                { id: 'aegis_frame', equipmentId: 'aegis_frame' },
                { id: 'fortress_mail', equipmentId: 'fortress_mail' },
                { id: 'titan_fists', equipmentId: 'titan_fists' },
                { id: 'aegis_gauntlets', equipmentId: 'aegis_gauntlets' },
                { id: 'fortress_gauntlets', equipmentId: 'fortress_gauntlets' },
                { id: 'nebula_orb', equipmentId: 'nebula_orb' },
                { id: 'eclipse_orb', equipmentId: 'eclipse_orb' },
                { id: 'galaxy_orb', equipmentId: 'galaxy_orb' },
                { id: 'warlord_emblem', equipmentId: 'warlord_emblem' },
                { id: 'bastion_core', equipmentId: 'bastion_core' },
                { id: 'kamui_talisman', equipmentId: 'kamui_talisman' },
                { id: 'ragnarok_edge', equipmentId: 'ragnarok_edge' },
                { id: 'deus_executioner', equipmentId: 'deus_executioner' },
                { id: 'colossus_plate', equipmentId: 'colossus_plate' },
                { id: 'elixir', itemId: 'elixir' },
                { id: 'kamui_storm', magicId: 'kamui_storm' },
                { id: 'kamui_blessing', magicId: 'kamui_blessing' }
            ]
        };

        this.currentShop = null;
        this.isShopOpen = false;
        this.commonShopItemsPerPage = 3;
        this.shopItemsPerPage = this.commonShopItemsPerPage;
    }
    
    // ショップアイテムの詳細情報を取得
    getItemDetails(shopType, itemIndex) {
        const list = this.shopData[shopType];
        if (!Array.isArray(list)) return null;
        const shopItem = list[itemIndex];
        if (!shopItem) return null;
        
        // 装備の場合
        if (shopItem.equipmentId && window.equipmentSystem) {
            const equipment = window.equipmentSystem.equipmentDatabase[shopItem.equipmentId];
            if (equipment) {
                return {
                    ...equipment,
                    isEquipment: true
                };
            }
        }
        
        // 魔法の場合
        if (shopItem.magicId && window.magicSystem) {
            const magic = window.magicSystem.magicDatabase[shopItem.magicId];
            if (magic) {
                const learned = window.magicSystem.hasLearned(shopItem.magicId, window.player);
                return {
                    ...magic,
                    isMagic: true,
                    alreadyLearned: learned
                };
            }
        }
        
        // アイテムの場合
        if (shopItem.itemId && window.itemSystem) {
            const item = window.itemSystem.itemDatabase[shopItem.itemId];
            if (item) {
                return {
                    ...item,
                    isItem: true
                };
            }
        }
        
        return null;
    }

    getShopRoleNames(details) {
        const labels = { 'all-rounder': 'カイト', tank: 'リク', healer: 'アカリ', mage: 'ヤミ' };
        const order = ['all-rounder', 'tank', 'healer', 'mage'];
        const roles = Array.isArray(details && details.allowedRoles) && details.allowedRoles.length
            ? details.allowedRoles
            : order;
        return order.filter((role) => roles.includes(role)).map((role) => labels[role] || role);
    }

    getShopItemCategory(details) {
        if (!details) return { label: '不明', shortLabel: '不明', order: 999, slotOrder: 99 };
        if (details.isMagic) return { label: '魔法', shortLabel: '魔法', order: 800, slotOrder: 0 };
        if (details.isItem) return { label: '道具', shortLabel: '道具', order: 700, slotOrder: 0 };
        if (!details.isEquipment) return { label: 'その他', shortLabel: 'その他', order: 950, slotOrder: 0 };

        const slot = details.slot || details.type || 'equipment';
        if (slot === 'weapon') {
            const roles = Array.isArray(details.allowedRoles) ? details.allowedRoles : [];
            const id = String(details.id || '');
            const name = String(details.name || '');
            const isRod = /rod|ロッド/.test(id) || /ロッド/.test(name) || (roles.includes('healer') && !roles.includes('mage') && !roles.includes('tank'));
            const isStaff = /staff|杖/.test(id) || /杖/.test(name) || (roles.includes('mage') && !roles.includes('healer') && !roles.includes('tank'));
            if (isRod) return { label: 'ロッド', shortLabel: 'ロッド', order: 120, slotOrder: 12, slotLabel: '武器' };
            if (isStaff) return { label: '杖', shortLabel: '杖', order: 110, slotOrder: 11, slotLabel: '武器' };
            return { label: '剣', shortLabel: '剣', order: 100, slotOrder: 10, slotLabel: '武器' };
        }

        const slotLabels = { head: '頭防具', body: '体防具', hands: '腕防具', accessory: 'アクセサリ' };
        const slotShort = { head: '頭防具', body: '体防具', hands: '腕防具', accessory: 'アクセサリ' };
        const slotOrder = { head: 200, body: 210, hands: 220, accessory: 230 }[slot] || 600;
        const slotLabel = slotLabels[slot] || '装備';
        const shortSlot = slotShort[slot] || slotLabel;
        return {
            label: slotLabel,
            shortLabel: shortSlot,
            slotLabel,
            order: slotOrder,
            slotOrder
        };
    }

    getShopCategoryGroups(shopType) {
        const list = this.shopData[shopType];
        if (!Array.isArray(list)) return [];
        const groups = new Map();
        this.getDisplayShopItems(shopType).forEach((entry) => {
            const category = entry.category || this.getShopItemCategory(entry.details);
            const key = `cat:${category.order || 999}:${category.label || 'その他'}`;
            const details = entry.details || {};
            if (!groups.has(key)) {
                groups.set(key, {
                    key,
                    label: category.label || 'その他',
                    shortLabel: category.shortLabel || category.label || 'その他',
                    order: category.order || 999,
                    count: 0,
                    minPrice: Number.POSITIVE_INFINITY,
                    examples: []
                });
            }
            const group = groups.get(key);
            group.count++;
            if (Number.isFinite(details.price)) group.minPrice = Math.min(group.minPrice, details.price);
            if (details.name && group.examples.length < 3) group.examples.push(details.name);
        });
        return Array.from(groups.values()).map(group => ({
            ...group,
            minPrice: Number.isFinite(group.minPrice) ? group.minPrice : 0
        })).sort((a, b) => (a.order || 999) - (b.order || 999) || String(a.label).localeCompare(String(b.label), 'ja'));
    }

    getDisplayShopItems(shopType, categoryKey = null) {
        const list = this.shopData[shopType];
        if (!Array.isArray(list)) return [];
        const entries = list.map((raw, shopIndex) => {
            const details = this.getItemDetails(shopType, shopIndex);
            const category = this.getShopItemCategory(details);
            return { raw, shopIndex, details, category };
        }).sort((a, b) => {
            const ca = a.category || {}, cb = b.category || {};
            const da = a.details || {}, db = b.details || {};
            return (ca.order || 999) - (cb.order || 999)
                || (da.requiredLevel || 0) - (db.requiredLevel || 0)
                || (da.price || 0) - (db.price || 0)
                || String(da.name || '').localeCompare(String(db.name || ''), 'ja');
        });
        if (!categoryKey) return entries;
        return entries.filter((entry) => {
            const category = entry.category || this.getShopItemCategory(entry.details);
            return `cat:${category.order || 999}:${category.label || 'その他'}` === categoryKey;
        });
    }
    
    // ショップを開く
    openShop(shopType, shopkeeper) {
        const supportedTypes = [...Object.keys(this.shopData), 'inn'];
        if (!supportedTypes.includes(shopType)) {
            const name = shopkeeper && shopkeeper.name ? shopkeeper.name : '?';
            const dialogue = shopkeeper && shopkeeper.dialogue ? shopkeeper.dialogue : '...';
            if (typeof window.showMessage === 'function') {
                window.showMessage(`${name}: 「${dialogue}」`);
            } else {
                console.log(`[Shop] ${name}: ${dialogue} (shopType '${shopType}' は未実装)`);
            }
            return;
        }
        // ★闇市ゲート: ヤミ合流(yamiJoined)まで闇商人は売らない。会話は可・在庫は出さない。
        if (shopType === 'black_market') {
            const flags = (typeof window !== 'undefined' && window.storyFlags) || {};
            if (!flags.yamiJoined) {
                const name = shopkeeper && shopkeeper.name ? shopkeeper.name : '闇商人';
                const line = '…まだ お前さんには 売れねえな。 信用ってやつが 要るんだよ。';
                if (typeof window.showMessage === 'function') {
                    window.showMessage(`${name}: 「${line}」`);
                } else {
                    console.log(`[Shop] ${name}: ${line} (black_market locked: yamiJoined未達)`);
                }
                return;
            }
        }
        this.currentShop = shopType;
        this.currentShopkeeper = shopkeeper;
        this.isShopOpen = true;
        this.selectedItemIndex = 0;
        this.showShopUI(shopType, shopkeeper);
    }
    
    // ショップUIを表示
    showShopUI(shopType, shopkeeper) {
        // 既存のショップUIを削除
        const existing = document.getElementById('shopUI');
        if (existing) {
            existing.remove();
        }

        // 宿屋は別UI
        if (shopType === 'inn') {
            this.showInnUI(shopkeeper);
            return;
        }

        const titleMap = {
            weapons: '🗡️ 武器店',
            armor: '🛡️ 防具店',
            items: '🧪 道具店',
            magic: '🔮 魔法店',
            black_market: '🕶️ 闇市'
        };
        const shopTitle = titleMap[shopType] || '🏪 一般店';

        const items = this.shopData[shopType] || this.shopData.items;
        this.shopItems = items;
        this.shopItemsPerPage = this.commonShopItemsPerPage;
        this.shopType = shopType;
        this.shopTitle = shopTitle;
        this.shopkeeper = shopkeeper;
        this.selectedItemIndex = 0;

        // ★全画面FF風(UIPanel)へ委譲。商品データ/購入(buyItem)/宿屋(stayAtInn)は本クラスを流用。
        //   入力は中央ルータの UIPanel.handleKey が isShopOpen の旧ハンドラより先に処理する。
        if (typeof window.openShopMenu === 'function') { window.openShopMenu(shopType, shopkeeper); return; }

        // 旧フォールバック（UIPanel未ロード環境）: 独自オーバーレイUI
        const viewport = document.getElementById('uiLayer') || document.querySelector('.game-viewport');
        if (!viewport) {
            console.error('[ShopSystem] #uiLayer / .game-viewport not found');
            return;
        }

        const overlay = document.createElement('div');
        overlay.id = 'shopUI';
        overlay.className = 'shop-overlay';
        overlay.innerHTML = `
            <div class="shop-container shop-list-panel">
                <div class="shop-title" id="shopTitleEl"></div>
                <div class="shop-keeper-line" id="shopKeeperLine"></div>
                <div class="shop-meta">
                    <span class="shop-gold">所持: <span id="shopPlayerGold">0</span> G</span>
                    <span class="shop-page-indicator" id="shopPageIndicator">1 / 1</span>
                </div>
                <div class="shop-items" id="shopItems"></div>
                <div class="shop-hint">↑↓ 選択 / ←→ ページ切替 / Z 購入 / X 閉じる</div>
            </div>
        `;
        viewport.appendChild(overlay);

        this.renderShopUI();
        this.setupShopKeyboard();
    }

    // ショップUI内容を再描画（ページ切替やステート反映）
    renderShopUI() {
        const overlay = document.getElementById('shopUI');
        if (!overlay) return;

        // 宿屋モードは別レンダラ
        if (this.shopType === 'inn') {
            this.renderInnUI();
            return;
        }

        const titleEl = overlay.querySelector('#shopTitleEl');
        const keeperEl = overlay.querySelector('#shopKeeperLine');
        const goldEl = overlay.querySelector('#shopPlayerGold');
        const pageEl = overlay.querySelector('#shopPageIndicator');
        const itemsEl = overlay.querySelector('#shopItems');
        if (!titleEl || !keeperEl || !goldEl || !pageEl || !itemsEl) return;

        if (titleEl) titleEl.textContent = this.shopTitle || '';
        if (keeperEl) {
            const dialogue = (this.shopkeeper && this.shopkeeper.dialogue) || '';
            keeperEl.textContent = dialogue ? `「${dialogue}」` : '';
        }
        if (goldEl) goldEl.textContent = window.player ? window.player.gold : 0;

        const items = this.shopItems || [];
        const perPage = this.shopItemsPerPage || this.commonShopItemsPerPage || 3;
        const totalPages = Math.max(1, Math.ceil(items.length / perPage));
        const currentPage = Math.floor(this.selectedItemIndex / perPage);
        if (pageEl) pageEl.textContent = `${currentPage + 1} / ${totalPages}`;

        itemsEl.innerHTML = '';
        const start = currentPage * perPage;
        const end = Math.min(items.length, start + perPage);
        for (let i = start; i < end; i++) {
            const details = this.getItemDetails(this.shopType, i);
            if (!details) {
                continue;
            }

            let statsText = '';
            if (details.attack > 0) statsText += ` 攻+${details.attack}`;
            if (details.defense > 0) statsText += ` 防+${details.defense}`;
            if (details.hp > 0) statsText += ` HP+${details.hp}`;
            if (details.mp > 0) statsText += ` MP+${details.mp}`;

            // レベル表示は魔法のみ（武器/防具は購入レベル制限を撤廃＝所持金のみで購入可）
            const levelReq = (details.isMagic && details.requiredLevel) ? ` (Lv.${details.requiredLevel}〜)` : '';
            const emoji = details.emoji || '';
            const name = details.name || '';
            const desc = (details.description || '') + statsText;

            const entry = document.createElement('div');
            entry.className = 'shop-item-entry' + (i === this.selectedItemIndex ? ' selected' : '');

            // 所持金不足/レベル不足は淡く
            const player = window.player;
            const cantAfford = player && player.gold < (details.price || 0);
            const lvLocked = details.isMagic && player && details.requiredLevel && player.level < details.requiredLevel;
            const alreadyLearned = details.alreadyLearned;
            if (cantAfford || lvLocked || alreadyLearned) {
                entry.classList.add('disabled');
            }

            entry.innerHTML = `
                <div class="shop-item-info">
                    <div class="shop-item-name">${emoji} ${name}${levelReq}${alreadyLearned ? ' (習得済み)' : ''}</div>
                    <div class="shop-item-desc">${desc}</div>
                </div>
                <div class="shop-item-price">${details.price || 0} G</div>
            `;
            itemsEl.appendChild(entry);
        }

        // ページに足りない分は空行で埋め、レイアウトを安定させる
        const filled = end - start;
        for (let k = filled; k < perPage; k++) {
            const placeholder = document.createElement('div');
            placeholder.className = 'shop-item-entry shop-empty-row';
            placeholder.style.visibility = 'hidden';
            itemsEl.appendChild(placeholder);
        }
    }

    // キーボード操作のセットアップ
    setupShopKeyboard() {
        if (this.shopKeyHandler) {
            document.removeEventListener('keydown', this.shopKeyHandler, true);
        }
        this.shopKeyHandler = (e) => {
            this.handleKeyboardInput(e);
        };

        document.addEventListener('keydown', this.shopKeyHandler, true);
    }

    handleKeyboardInput(e) {
        if (!this.isShopOpen) return;

        // 実際に処理するキーのみブロック（F5/F12/Tab 等のブラウザ操作は通す）
        const handledKeys = [
            'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
            'Enter', 'z', 'Z', 'x', 'X', ' ', 'Escape'
        ];
        if (!handledKeys.includes(e.key)) return;

        e.preventDefault();
        if (typeof e.stopImmediatePropagation === 'function') {
            e.stopImmediatePropagation();
        } else if (typeof e.stopPropagation === 'function') {
            e.stopPropagation();
        }

        const items = this.shopItems || [];
        const perPage = this.shopItemsPerPage || this.commonShopItemsPerPage || 3;

        if (this.shopType === 'inn') {
            // 宿屋: 左右で 宿泊/やめる、Enter/Z/Space で決定
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                this.innSelectedOption = (this.innSelectedOption === 0) ? 1 : 0;
                this.renderShopUI();
                return;
            }
            if (e.key === 'Enter' || e.key === 'z' || e.key === 'Z' || e.key === ' ') {
                if (this.innSelectedOption === 0) {
                    this.stayAtInn();
                } else {
                    this.closeShop();
                }
                return;
            }
            if (e.key === 'x' || e.key === 'X' || e.key === 'Escape') {
                this.closeShop();
            }
            return;
        }

        if (e.key === 'ArrowUp') {
            if (items.length === 0) return;
            this.selectedItemIndex = Math.max(0, this.selectedItemIndex - 1);
            this.renderShopUI();
        } else if (e.key === 'ArrowDown') {
            if (items.length === 0) return;
            this.selectedItemIndex = Math.min(items.length - 1, this.selectedItemIndex + 1);
            this.renderShopUI();
        } else if (e.key === 'ArrowLeft') {
            if (items.length === 0) return;
            const currentPage = Math.floor(this.selectedItemIndex / perPage);
            if (currentPage > 0) {
                this.selectedItemIndex = Math.max(0, (currentPage - 1) * perPage);
                this.renderShopUI();
            }
        } else if (e.key === 'ArrowRight') {
            if (items.length === 0) return;
            const currentPage = Math.floor(this.selectedItemIndex / perPage);
            const totalPages = Math.max(1, Math.ceil(items.length / perPage));
            if (currentPage < totalPages - 1) {
                this.selectedItemIndex = Math.min(items.length - 1, (currentPage + 1) * perPage);
                this.renderShopUI();
            }
        } else if (e.key === 'Enter' || e.key === 'z' || e.key === 'Z' || e.key === ' ') {
            this.buyItem(this.shopType, this.selectedItemIndex);
        } else if (e.key === 'x' || e.key === 'X' || e.key === 'Escape') {
            this.closeShop();
        }
    }

    // 宿屋UI（在 viewport）
    showInnUI(shopkeeper) {
        const existing = document.getElementById('shopUI');
        if (existing) existing.remove();

        const viewport = document.getElementById('uiLayer') || document.querySelector('.game-viewport');
        if (!viewport) {
            console.error('[ShopSystem] #uiLayer / .game-viewport not found');
            return;
        }

        this.shopType = 'inn';
        this.shopkeeper = shopkeeper;
        this.innSelectedOption = 0; // 0: 宿泊, 1: やめる

        const overlay = document.createElement('div');
        overlay.id = 'shopUI';
        overlay.className = 'shop-overlay';
        overlay.innerHTML = `
            <div class="shop-container shop-inn-panel">
                <div class="shop-title" id="shopTitleEl">🏠 ${shopkeeper.name || ''}の宿屋</div>
                <div class="shop-keeper-line">「${shopkeeper.dialogue || ''}」</div>
                <div class="shop-inn-body">
                    <div>一晩 ぐっすり休みますか？</div>
                    <div class="shop-inn-price">50 G</div>
                    <div style="font-size:12px; color:#88aab8;">HP・MP が全回復します</div>
                </div>
                <div class="shop-inn-options" id="shopInnOptions"></div>
                <div class="shop-hint">←→ 選択 / Z 決定 / X 閉じる</div>
            </div>
        `;
        viewport.appendChild(overlay);

        this.isShopOpen = true;
        this.currentShopkeeper = shopkeeper;
        this.renderShopUI();
        this.setupShopKeyboard();
    }

    // 宿屋UIの内容更新
    renderInnUI() {
        const optionsEl = document.querySelector('#shopUI #shopInnOptions');
        if (!optionsEl) return;
        const labels = ['宿泊する (50 G)', 'やめる'];
        optionsEl.innerHTML = '';
        labels.forEach((text, idx) => {
            const btn = document.createElement('div');
            btn.className = 'shop-inn-option' + (idx === this.innSelectedOption ? ' selected' : '');
            btn.textContent = text;
            optionsEl.appendChild(btn);
        });
    }

    // アイテム購入
    buyItem(shopType, itemIndex) {
        const shopItem = this.shopData[shopType][itemIndex];
        const player = window.player;

        if (!player) {
            this.showShopNotice('プレイヤーが見つかりません');
            return;
        }

        const itemDetails = this.getItemDetails(shopType, itemIndex);
        if (!itemDetails) {
            this.showShopNotice('アイテム情報が見つかりません');
            return;
        }

        if (player.gold < itemDetails.price) {
            this.showShopNotice('ゴールドが足りません');
            return { success: false, message: 'ゴールドが足りません' };
        }

        // 武器/防具/アイテムの購入レベル制限は撤廃（所持金が足りれば購入可）。
        // 魔法のみ magicSystem.buyMagic 側で習得レベル要件を維持する。

        let success = false;
        let message = '';

        if (shopItem.magicId && window.magicSystem) {
            const result = window.magicSystem.buyMagic(shopItem.magicId, player);
            if (!result.success) {
                this.showShopNotice(result.message);
                return { success: false, message: result.message };
            }
            success = true;
            message = result.message;
        } else if (shopItem.equipmentId && window.equipmentSystem) {
            player.gold -= itemDetails.price;
            window.equipmentSystem.addEquipment(shopItem.equipmentId, 1);
            success = true;
            message = `${itemDetails.name} を購入した！\n${itemDetails.price} G を支払った。`;
        } else if (shopItem.itemId && window.itemSystem) {
            player.gold -= itemDetails.price;
            window.itemSystem.addItem(shopItem.itemId, 1);
            success = true;
            message = `${itemDetails.name} を購入した！\n${itemDetails.price} G を支払った。`;
        } else {
            this.showShopNotice('購入システムに問題があります');
            return;
        }

        if (success) {
            this.showShopNotice(message);
            if (window.updateUI) window.updateUI();
            this.renderShopUI();
            return { success: true, message };
        }
        return { success: false, message: message || '購入できなかった' };
    }

    // 宿屋に泊まる
    stayAtInn() {
        const player = window.player;
        if (player && player.gold < 50) {
            this.showShopNotice('ゴールドが足りません');
            return;
        }
        if (player) {
            player.gold -= 50;
            player.hp = player.maxHp;
            player.mp = player.maxMp;
            // ★パーティメンバー回復。正しいアクセサは window.partySystem.getMembers()。
            //   旧コードは存在しない window.party.members を見ており仲間が回復していなかった。
            const members = (window.partySystem && typeof window.partySystem.getMembers === 'function')
                ? window.partySystem.getMembers() : [];
            members.forEach(m => {
                if (m && typeof m === 'object') {
                    if (typeof m.maxHp !== 'undefined') m.hp = m.maxHp;
                    if (typeof m.maxMp !== 'undefined') m.mp = m.maxMp;
                }
            });
            // ステータス異常も宿泊で解消（休息）
            members.concat(player).forEach(m => { if (m && m.statusAilments) m.statusAilments = {}; });
        }
        if (window.updateUI) window.updateUI();
        this.showShopNotice('ぐっすり眠った…\nHP・MP が全回復した！', () => {
            this.closeShop();
        });
    }

    // ショップ内に通知を表示（パネル流用 → 自動で閉じる）
    showShopNotice(text, onClose) {
        if (window.GameMessagePanel && typeof window.GameMessagePanel.showDescription === 'function') {
            const safe = String(text == null ? '' : text)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/\n/g, '<br>');
            window.GameMessagePanel.showDescription(safe);
            // 既存タイマーを破棄（連続購入時の多重発火防止）
            if (this.shopNoticeAutoCloseTimer) clearTimeout(this.shopNoticeAutoCloseTimer);
            // 1.6 秒後に自動で閉じる（ショップのキー入力と競合しないように）
            this.shopNoticeAutoCloseTimer = setTimeout(() => {
                if (window.GameMessagePanel && typeof window.GameMessagePanel.hide === 'function') {
                    window.GameMessagePanel.hide();
                }
                if (typeof onClose === 'function') onClose();
            }, 1600);
            return;
        }
        // フォールバック: viewport 内モーダル
        if (typeof window.showGameModal === 'function') {
            window.showGameModal({
                title: '',
                body: text,
                options: [{ label: 'OK', value: 'ok' }],
                onSelect: () => {
                    if (typeof onClose === 'function') onClose();
                }
            });
        }
    }

    // ショップを閉じる
    closeShop() {
        const shopUI = document.getElementById('shopUI');
        if (shopUI) {
            shopUI.remove();
        }
        if (this.shopKeyHandler) {
            document.removeEventListener('keydown', this.shopKeyHandler, true);
            this.shopKeyHandler = null;
        }
        if (this.shopNoticeAutoCloseTimer) {
            clearTimeout(this.shopNoticeAutoCloseTimer);
            this.shopNoticeAutoCloseTimer = null;
        }
        // 表示中のメッセージパネルも閉じる
        if (window.GameMessagePanel && typeof window.GameMessagePanel.hide === 'function') {
            window.GameMessagePanel.hide();
        }
        this.isShopOpen = false;
        this.currentShop = null;
        this.shopType = null;
        this.selectedItemIndex = 0;
        this.shopItems = [];
        this.shopkeeper = null;
        this.innSelectedOption = 0;
    }
}

// グローバルにエクスポート
window.MapSystem = MapSystem;
window.ShopSystem = ShopSystem;
window.gameShop = new ShopSystem();
