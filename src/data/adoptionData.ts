import {translate} from '@docusaurus/Translate';

export interface GameTitle {
  name: string;
  company?: string;
  videoId?: string;
  releaseNote?: string;
}

export interface YearData {
  year: number;
  titles: GameTitle[];
}

export const adoptionData: YearData[] = [
    {
      year: 2027,
      titles: [
        {name: translate({id: 'adoption.game.rs3du', message: 'ロマンシング サガ3 デスティニーユナイテッド'}), company: 'SQUARE ENIX', videoId: 'ltcuGGKR8aU', releaseNote: translate({id: 'adoption.release.rs3du', message: '2027年2月4日発売予定'})},
        {name: 'Fate/EXTRA Record', company: 'TYPE-MOON / Meteorise / Aniplex', videoId: 'fx1tWpvpagA', releaseNote: translate({id: 'adoption.release.fateExtraRecord', message: '2027年1月28日発売予定'})},
      ],
    },
    {
      year: 2026,
      titles: [
        {name: translate({id: 'adoption.game.silverPalace', message: '白銀の城'}), company: 'Elementa', videoId: 'XkGBDco8B70'},
        {name: translate({id: 'adoption.game.dqm4', message: 'ドラゴンクエストモンスターズ4 枯れ木の国のビアンカ・フローラ'}), company: 'SQUARE ENIX', videoId: 'd3pGz7nXMxo'},
        {name: translate({id: 'adoption.game.whereTheSeedsFall', message: '崩落の国'}), company: translate({id: 'adoption.company.cygamesEdgeZereo', message: 'CygamesEdge / ゼレオ'}), videoId: '1K9JOa0--bM'},
        {name: 'Stupid Never Dies', company: 'GPTRACK50 / SEGA', videoId: 'OV0uchJoqM8'},
        {name: translate({id: 'adoption.game.dw2Remastered', message: '真・三國無双２ with 猛将伝 Remastered'}), company: 'KOEI TECMO', videoId: 'nNfwe314QJY'},
        {name: 'Scarlet Skips', company: 'Yerk Games', videoId: '3ev2bVpMtiw'},
        {name: 'MARVEL Tokon: Fighting Souls', company: 'ARC SYSTEM WORKS / SIE', videoId: '2sXxUOqoAGA'},
        {name: 'BEAST OF REINCARNATION', company: 'Game Freak / Fictions', videoId: 'zPAv3JEvtCs'},
        {name: translate({id: 'adoption.game.yoshi', message: 'ヨッシーとフカシギの図鑑'}), company: 'Good-Feel / Nintendo', videoId: 'Ous3BQj3kRk'},
        {name: 'NTE: Neverness to Everness', company: 'Hotta Studio / Perfect World Games', videoId: 'GlPM4ip7JZU'},
        {name: translate({id: 'adoption.game.mongil', message: 'モンギル：STAR DIVE'}), company: 'Netmarble', videoId: 'XP5ox8qitl0'},
        {name: 'ROMEO IS A DEAD MAN', company: 'Grasshopper Manufacture', videoId: 'ceog9nU0ucs'},
        {name: translate({id: 'adoption.game.dq7', message: 'ドラゴンクエストVII Reimagined'}), company: 'SQUARE ENIX', videoId: 'pJJdXusrAzg'},
      ],
    },
    {
      year: 2025,
      titles: [
        {name: 'VRホタルイカ DIVE', company: translate({id: 'adoption.company.tarkHotaruika', message: 'TARK / ほたるいかミュージアム'}), videoId: 'SiXpbqfIa6Q'},
        {name: 'LET IT DIE: INFERNO', company: 'SUPERTRICK GAMES / GungHo', videoId: 'IG1_suiRsYI'},
        {name: translate({id: 'adoption.game.zenshinMachineGirl', message: 'ゼンシンマシンガール'}), company: "YUKE'S / D3 PUBLISHER", videoId: 'x4BewvaBCmI'},
        {name: 'SILENT HILL f', company: 'KONAMI', videoId: '0OqTeE3y1x0'},
        {name: translate({id: 'adoption.game.sonicRacing', message: 'ソニックレーシング クロスワールド'}), company: 'SEGA', videoId: 'Ks_Uxuhz6nc'},
        {name: 'METAL GEAR SOLID Δ: SNAKE EATER', company: 'KONAMI', videoId: '6WuqxGg0yek'},
        {name: 'Dune: Awakening', company: 'Funcom', videoId: 'ztdVjiRpYfo'},
        {name: 'Die For You / Mori Calliope', company: translate({id: 'adoption.company.zukunCover', message: '東映ツークン研究所 / カバー'}), videoId: 'ykuVlT8Yi4g'},
        {name: translate({id: 'adoption.game.fatalFury', message: '餓狼伝説 City of the Wolves'}), company: 'SNK CORPORATION', videoId: 'uBBsQiifm5w'},
        {name: 'Dolls Nest', company: translate({id: 'adoption.company.nitroplus', message: 'ニトロプラス'}), videoId: 'XJZ-VX4QSw8'},
        {name: 'Clair Obscur: Expedition 33', company: 'Sandfall Interactive / Kepler Interactive', videoId: 'ejgW-upPMgk'},
        {name: 'Mandragora: Whispers of the Witch Tree', company: 'Primal Game Studio / Knights Peak', videoId: 'TINlLOWsf6w'},
        {name: 'Dragonkin: The Banished', company: 'Eko Software / Nacon', videoId: '9tT30t0TURI'},
        {name: 'Ninja Gaiden 2 Black', company: 'Team NINJA / KOEI TECMO', videoId: '45eAlLDQA6I'},
      ],
    },
    {
      year: 2024,
      titles: [
        {name: translate({id: 'adoption.game.rs2', message: 'ロマンシング サガ2 リベンジオブザセブン'}), company: 'SQUARE ENIX', videoId: 'O56vQEZ_j8w'},
        {name: translate({id: 'adoption.game.lollipopChainsaw', message: 'ロリポップチェーンソー RePOP'}), company: 'Dragami Games', videoId: 'GQfduytrjNI'},
        {name: translate({id: 'adoption.game.visionsOfMana', message: '聖剣伝説 VISIONS of MANA'}), company: 'SQUARE ENIX', videoId: 'k7MGvDzHJ00'},
        {name: translate({id: 'adoption.game.smt5v', message: '真・女神転生V Vengeance'}), company: 'ATLUS / SEGA', videoId: 'TZaGO8Os_fw'},
        {name: translate({id: 'adoption.game.wutheringWaves', message: '鳴潮 (Wuthering Waves)'}), company: 'KURO GAMES', videoId: 'jeIouRAxR1E'},
        {name: 'Stellar Blade', company: 'SHIFT UP / SIE', videoId: 'SdfD9pDXvow'},
        {name: 'SAND LAND', company: 'Bandai Namco Entertainment', videoId: 'mOkfVX-eHIQ'},
        {name: translate({id: 'adoption.game.toraera', message: 'とらえら / あるびぃ'}), company: 'MIXI', videoId: 'GIbbEzX96NQ'},
        {name: translate({id: 'adoption.game.princessPeach', message: 'プリンセスピーチ Showtime!'}), company: 'Nintendo', videoId: 'ZPVuFRzHsFU'},
        {name: translate({id: 'adoption.game.persona3r', message: 'ペルソナ3 リロード'}), company: 'ATLUS / SEGA', videoId: 'yQBy6JXQ78U'},
        {name: translate({id: 'adoption.game.jjk', message: '呪術廻戦 戦華双乱'}), company: 'Bandai Namco Entertainment', videoId: 'C06OoAdE7-w'},
        {name: 'TEKKEN 8', company: 'Bandai Namco Entertainment', videoId: 'uspZCOUWfRY'},
        {name: translate({id: 'adoption.game.palworld', message: 'パルワールド'}), company: 'Pocketpair', videoId: '1fpGg9wNM9A'},
      ],
    },
    {
      year: 2023,
      titles: [
        {name: translate({id: 'adoption.game.gbvsr', message: 'グランブルーファンタジーヴァーサス -ライジング-'}), company: 'Cygames / ARC SYSTEM WORKS', videoId: 'pKKFK-luWOw'},
        {name: 'FREDERICA', company: 'Marvelous', videoId: 'alvGKkvz-a8'},
        {name: 'Lies of P', company: 'NEOWIZ', videoId: 'kXZoKdr-xeo'},
        {name: translate({id: 'adoption.game.natsumon', message: 'なつもん！ 20世紀の夏休み'}), company: 'Spike Chunsoft', videoId: '3Ofz97sZ6ZI'},
        {name: translate({id: 'adoption.game.rainCode', message: '超探偵事件簿 レインコード'}), company: 'Spike Chunsoft', videoId: 'RGI05R8P_0Y'},
        {name: 'BLUE PROTOCOL', company: 'Bandai Namco Online / Bandai Namco Studios', videoId: 'xtzsuQgSPsU'},
        {name: 'NANASHI Sing up vol.1', company: '774inc.', videoId: 'jHP8bx_IXPQ'},
      ],
    },
    {
      year: 2022,
      titles: [
        {name: translate({id: 'adoption.game.dqTreasures', message: 'ドラゴンクエスト トレジャーズ 蒼き瞳と大空の羅針盤'}), company: 'SQUARE ENIX', videoId: 'lnxdSgrfIFo'},
        {name: 'HARVESTELLA', company: 'SQUARE ENIX', videoId: 'jGrBvKF8xGw'},
        {name: translate({id: 'adoption.game.diofield', message: 'ディオフィールドクロニクル'}), company: 'SQUARE ENIX', videoId: 'MnAkc29rL0U'},
        {name: translate({id: 'adoption.game.gundamEvo', message: 'ガンダムエボリューション'}), company: translate({id: 'adoption.company.bnOnline', message: 'バンダイナムコオンライン'}), videoId: 'Xll1G4pW4tU'},
        {name: translate({id: 'adoption.game.towerOfFantasy', message: 'Tower of Fantasy（幻塔）'}), company: 'Hotta Studio / Proxima Beta', videoId: 'hMkJWe4nlIQ'},
        {name: 'THE KING OF FIGHTERS XV', company: 'SNK CORPORATION', videoId: 'VVrjFY7bfn0'},
        {name: translate({id: 'adoption.game.bdBrilliantLights', message: 'ブレイブリーデフォルト ブリリアントライツ'}), company: 'SQUARE ENIX', videoId: 'pyXh2WjCkJA'},
      ],
    },
    {
      year: 2021,
      titles: [
        {name: 'FINAL FANTASY VII THE FIRST SOLDIER', company: 'SQUARE ENIX', videoId: 'VZ4pd8huTzk'},
        {name: translate({id: 'adoption.game.smt5', message: '真・女神転生V'}), company: 'ATLUS / SEGA', videoId: 'bhOp46wNy-Q'},
        {name: 'No More Heroes III', company: 'Marvelous / Grasshopper Manufacture', videoId: 'aTWgYghqaF8'},
        {name: 'SCARLET NEXUS', company: 'Bandai Namco Entertainment', videoId: 'xWC2d0ZrOk4'},
        {name: 'Caligula2', company: 'FURYU Corporation', videoId: 'fngwHf3aIGg'},
        {name: 'BRAVELY DEFAULT II', company: 'SQUARE ENIX', videoId: 'MX1-vxefI6I'},
      ],
    },
    {
      year: 2020,
      titles: [
        {name: translate({id: 'adoption.game.trialsOfMana', message: '聖剣伝説3 TRIALS of MANA'}), company: 'SQUARE ENIX', videoId: '_sQhI6W1Vpo'},
      ],
    },
];
