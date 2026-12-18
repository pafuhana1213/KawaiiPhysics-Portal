import {useState, type ReactNode} from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import {translate} from '@docusaurus/Translate';

import styles from './adoption.module.css';
import {adoptionData} from '../data/adoptionData';
import type {GameTitle, YearData} from '../data/adoptionData';
import VideoModal from '../components/VideoModal';
import YouTubePlayButton from '../components/YouTubePlayButton';

// Featured titles for the hero section
const featuredVideoIds = [
  'O56vQEZ_j8w', // ロマサガ2
  'yQBy6JXQ78U', // P3R
  'uspZCOUWfRY', // TEKKEN 8
  'kXZoKdr-xeo', // Lies of P
  '6WuqxGg0yek', // MGS Delta
  '0OqTeE3y1x0', // SILENT HILL f
];

function VideoCard({game, onPlay}: {game: GameTitle; onPlay: (videoId: string) => void}) {
  if (!game.videoId) {
    return (
      <div className={styles.videoCard}>
        <div className={styles.noVideo}>
          <span>{game.name}</span>
        </div>
        <div className={styles.videoInfo}>
          <div className={styles.gameName}>{game.name}</div>
          {game.releaseNote && <div className={styles.gameCompany}>{game.releaseNote}</div>}
          {game.company && <div className={styles.gameCompany}>{game.company}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.videoCard} onClick={() => onPlay(game.videoId!)}>
      <div className={styles.thumbnail}>
        <img
          src={`https://img.youtube.com/vi/${game.videoId}/mqdefault.jpg`}
          alt={game.name}
          loading="lazy"
        />
        <div className={styles.playButton}>
          <YouTubePlayButton />
        </div>
      </div>
      <div className={styles.videoInfo}>
        <div className={styles.gameName}>{game.name}</div>
        {game.releaseNote && <div className={styles.gameCompany}>{game.releaseNote}</div>}
        {game.company && <div className={styles.gameCompany}>{game.company}</div>}
      </div>
    </div>
  );
}

function HeroSection() {
  return (
    <div className={styles.hero}>
      <div className={styles.heroBackground}>
        {featuredVideoIds.map((id, index) => (
          <img
            key={id}
            src={`https://img.youtube.com/vi/${id}/${id === '6WuqxGg0yek' ? 'hqdefault' : 'maxresdefault'}.jpg`}
            onError={({currentTarget}) => {
              const fallback = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
              if (currentTarget.src !== fallback) {
                currentTarget.src = fallback;
              }
            }}
            alt=""
            className={styles.heroBgImage}
            style={{animationDelay: `${index * 5}s`}}
            loading={index === 0 ? undefined : 'lazy'}
          />
        ))}
      </div>
      <div className={styles.heroOverlay} />
      <div className={styles.heroContent}>
        <Heading as="h1" className={styles.heroTitle}>
          {translate({id: 'adoption.title', message: '採用実績'})}
        </Heading>
        <p className={styles.heroSubtitle}>
          {translate({
            id: 'adoption.heroText',
            message: '多くの素晴らしいプロジェクトで採用されています！',
          })}
        </p>
      </div>
    </div>
  );
}

function YearSection({
  data,
  onPlay,
}: {
  data: YearData;
  onPlay: (videoId: string) => void;
}) {
  return (
    <div className={styles.yearSection}>
      <Heading as="h2" className={styles.yearTitle}>
        {data.year}
        <span className={styles.titleCount}>({data.titles.length})</span>
      </Heading>
      <div className={styles.videoGrid}>
        {data.titles.map((game, index) => (
          <VideoCard key={index} game={game} onPlay={onPlay} />
        ))}
      </div>
    </div>
  );
}

export default function AdoptionPage(): ReactNode {
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  return (
    <Layout
      title={translate({id: 'adoption.title', message: '採用実績'})}
      description={translate({
        id: 'adoption.description',
        message: 'KawaiiPhysicsを採用いただいた商用タイトル一覧',
      })}>
      <main>
        <HeroSection />

        <div className={clsx('container', styles.content)}>
          <div className={styles.callout}>
            <p className={styles.calloutText}>
              {translate({
                id: 'adoption.callout.line1',
                message:
                  'すべての作品を把握しきれていないため、ご採用いただいた際にはぜひご連絡ください。',
              })}
              <br />
              {translate({
                id: 'adoption.callout.line2',
                message:
                  '開発者の方でなくても、ゲームのライセンス表記などで見かけた際はお知らせいただけると嬉しいです。',
              })}
            </p>
            <div className={styles.calloutButtons}>
              <a
                href="https://github.com/pafuhana1213/KawaiiPhysics/discussions/65"
                className={styles.calloutButton}
                target="_blank"
                rel="noopener noreferrer"
              >
                {translate({id: 'adoption.callout.reportGithub', message: 'GitHub で報告'})}
              </a>
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSch6P1V9F0g2Ff_mD-NliharAEy_1emFGMkKZAXytFaLsQKJg/viewform?usp=send_form"
                className={styles.calloutButton}
                target="_blank"
                rel="noopener noreferrer"
              >
                {translate({id: 'adoption.callout.reportForm', message: 'フォームで報告'})}
              </a>
            </div>
          </div>

          {adoptionData.map((yearData) => (
            <YearSection key={yearData.year} data={yearData} onPlay={setActiveVideo} />
          ))}

          <div className={styles.note}>
            <p>
              {translate({
                id: 'adoption.rs3du.sourceNote',
                message: 'ロマンシング サガ3 デスティニーユナイテッドは2027年2月4日発売予定です（Steam版は2月5日）。公式PCライセンスに Kawaii Physics の記載があります。',
              })}{' '}
              <a href={translate({id: 'adoption.rs3du.officialSiteUrl', message: 'https://www.jp.square-enix.com/rs3r/', description: 'Official site URL for the current locale'})} target="_blank" rel="noopener noreferrer">
                {translate({id: 'adoption.rs3du.officialSite', message: '公式サイト'})}
              </a>{' / '}
              <a href="https://store.jp.square-enix.com/estore/pages/sp_romasaga3_du.aspx" target="_blank" rel="noopener noreferrer">
                {translate({id: 'adoption.rs3du.releaseInfo', message: '発売情報'})}
              </a>{' / '}
              <a href="https://www.square-enix-games.com/en_GB/documents/romancing-saga-3-destinies-united-pc-installer-software-and-associated-plug-ins-content-protection-disclosure" target="_blank" rel="noopener noreferrer">
                {translate({id: 'adoption.rs3du.pcLicense', message: '公式PCライセンス'})}
              </a>
            </p>
            <p>
              {translate({
                id: 'adoption.note',
                message:
                  '※ 公開情報をもとに作成しています。掲載内容に問題がある場合はお知らせください。',
              })}
            </p>
          </div>

          <div className={styles.copyrights}>
            <Heading as="h2" className={styles.copyrightsTitle}>
              {translate({id: 'adoption.copyrights', message: '著作権表示'})}
            </Heading>
            <div className={styles.copyrightsList}>
              <p>© Cygames, Inc.</p>
              <p>
                (C) 2026 MARVEL
                <br />
                (C)2026 Sony Interactive Entertainment Inc.
                <br />
                Developed by ARC SYSTEM WORKS CO., LTD
              </p>
              <p>© 2026 Fictions, Inc. All other marks and trademarks are the property of their respective owners. All rights reserved.</p>
              <p>© SQUARE ENIX</p>
              <p>© Netmarble Corp. All Rights Reserved.</p>
              <p>© Hotta Studio, a Perfect World company. All Rights Reserved.</p>
              <p>©2026 ELEMENTA</p>
              <p>©GPTRACK50 Inc. ALL RIGHTS RESERVED.</p>
              <p>© 2026 YerkDiff</p>
              <p>© NetEase Interactive Entertainment Pte. Ltd.</p>
              <p>©SEGA. All rights reserved.</p>
              <p>© GungHo Online Entertainment, Inc.</p>
              <p>
                DUNE: AWAKENING TM &amp; © 2025 Legendary. DUNE, DUNE: AWAKENING, LEGENDARY, and the Knot logo are registered trademarks of Legendary. Used with permission by Funcom. All Rights Reserved.
                <br />
                Funcom and the Funcom logo are trademarks of Funcom Oslo AS.
              </p>
              <p>Mandragora: Whispers of the Witch Tree © 2025 All rights reserved. Developed by Primal Game Studio Ltd. Published by Knights Peak Interactive — a division of MY.GAMES Holdings LTD.</p>
              <p>©2026 Nacon. Dragonkin: The Banished ©2026 Published by Nacon and developed by EKO Software. All Rights Reserved</p>
              <p>©Konami Digital Entertainment</p>
              <p>© SNK CORPORATION ALL RIGHTS RESERVED.</p>
              <p>©Nitroplus</p>
              <p>©2025 Sandfall Interactive SAS - Published by Kepler Interactive Limited.</p>
              <p>©KOEI TECMO GAMES. All rights reserved.</p>
              <p>©2025 YUKE'S ©2025 D3PUBLISHER</p>
              <p>©2024 Kadokawa Games / Dragami Games</p>
              <p>©ATLUS ©SEGA All rights reserved.</p>
              <p>©KURO GAMES. ALL RIGHTS RESERVED.</p>
              <p>©2024 SHIFT UP Corporation</p>
              <p>©Pocketpair, Inc.</p>
              <p>©バード・スタジオ／集英社 ©Bandai Namco Entertainment Inc.</p>
              <p>©Nintendo</p>
              <p>©Bandai Namco Entertainment Inc.</p>
              <p>©Cygames, Inc. Developed by ARC SYSTEM WORKS</p>
              <p>©2023 Marvelous Inc.</p>
              <p>© NEOWIZ. All Rights Reserved.</p>
              <p>©2023 TOYBOX Inc./Millennium Kitchen Co., Ltd</p>
              <p>©Spike Chunsoft Co., Ltd. All Rights Reserved.</p>
              <p>©BANDAI NAMCO Online Inc. ©BANDAI NAMCO Studios Inc.</p>
              <p>©774inc.</p>
              <p>© 2022 ARMOR PROJECT/BIRD STUDIO/SQUARE ENIX</p>
              <p>© 2022 SQUARE ENIX CO., LTD. All Rights Reserved.</p>
              <p>© 2022 SQUARE ENIX CO., LTD. All Rights Reserved. © Silvertone, Inc.</p>
              <p>©創通・サンライズ ©創通・サンライズ・MBS</p>
              <p>©2022 Proxima Beta Pte. Ltd. All rights reserved. ©Hotta Studio.</p>
              <p>©1997, 2021 SQUARE ENIX CO., LTD. All Rights Reserved.</p>
              <p>©Marvelous Inc. Developed by Grasshopper Manufacture Inc.</p>
              <p>SCARLET NEXUS & ©BANDAI NAMCO Entertainment Inc.</p>
              <p>© FURYU Corporation.</p>
              <p>© 1995, 2020 SQUARE ENIX CO.,LTD. All Rights Reserved.</p>
              <p>©MIXI</p>
            </div>
          </div>
        </div>

        {activeVideo && (
          <VideoModal isOpen onClose={() => setActiveVideo(null)} videoId={activeVideo} />
        )}
      </main>
    </Layout>
  );
}
