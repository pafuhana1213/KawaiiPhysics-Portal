import React from 'react';
import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {translate} from '@docusaurus/Translate';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import clsx from 'clsx';
import styles from './styles.module.css';

export function VersionBadge({
  children,
  variant = 'version',
}: {
  children: ReactNode;
  variant?: 'version' | 'experimental' | 'neutral';
}) {
  return (
    <span
      className={clsx(
        styles.badge,
        variant === 'version' && styles.badgeVersion,
        variant === 'experimental' && styles.badgeExperimental,
        variant === 'neutral' && styles.badgeNeutral,
      )}>
      {children}
    </span>
  );
}

export function FeatureLead({
  id,
  since,
  experimental = false,
  audience,
  sample,
  children,
}: {
  id?: string;
  since?: string;
  experimental?: boolean;
  audience?: string;
  sample?: string;
  children: ReactNode;
}) {
  const brokenLinks = useBrokenLinks();
  if (id) {
    brokenLinks.collectAnchor(id);
  }
  const hasBadges = Boolean(since || experimental || audience || sample);
  return (
    <div id={id} className={styles.leadBlock}>
      {hasBadges && (
        <div className={styles.badgeRow}>
          {since && <VersionBadge variant="version">{since}</VersionBadge>}
          {experimental && (
            <VersionBadge variant="experimental">
              {translate({id: 'docUI.badge.experimental', message: '実験的機能'})}
            </VersionBadge>
          )}
          {audience && <VersionBadge variant="neutral">{audience}</VersionBadge>}
          {sample && (
            <VersionBadge variant="neutral">
              {translate({id: 'docUI.badge.sample', message: '公式サンプル: {sample}'}, {sample})}
            </VersionBadge>
          )}
        </div>
      )}
      <p className={styles.leadSummary}>{children}</p>
    </div>
  );
}

export interface ProblemSolutionItem {
  problem: string;
  solution: string;
}

export function ProblemSolution({
  title,
  items,
}: {
  title?: string;
  items: ProblemSolutionItem[];
}) {
  const heading =
    title ?? translate({id: 'docUI.problemSolution.title', message: 'こんな課題を解決します'});
  const problemLabel = translate({id: 'docUI.problemSolution.problem', message: 'よくある課題'});
  const solutionLabel = translate({id: 'docUI.problemSolution.solution', message: 'この機能で解決'});

  return (
    <div className={styles.benefitSection}>
      <div className={styles.benefitHeader}>{heading}</div>
      <div className={styles.benefitList}>
        {items.map((item, idx) => (
          <div key={idx} className={styles.benefitRow}>
            <div className={styles.benefitProblem}>
              <div className={clsx(styles.benefitTag, styles.benefitTagProblem)}>{problemLabel}</div>
              <div>{item.problem}</div>
            </div>
            <div className={styles.benefitArrow} aria-hidden="true">
              →
            </div>
            <div className={styles.benefitSolution}>
              <div className={clsx(styles.benefitTag, styles.benefitTagSolution)}>
                {solutionLabel}
              </div>
              <div>{item.solution}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DocCardGrid({
  columns = 2,
  children,
}: {
  columns?: 2 | 3;
  children: ReactNode;
}) {
  return (
    <div className={clsx(styles.cardGrid, columns === 3 && styles.cardGridThree)}>
      {children}
    </div>
  );
}

export function DocCard({
  to,
  eyebrow,
  title,
  description,
  badge,
  cta,
}: {
  to: string;
  eyebrow?: string;
  title: string;
  description: string;
  badge?: string;
  cta?: string;
}) {
  const ctaLabel = cta ?? translate({id: 'docUI.card.defaultCta', message: 'ページを見る →'});
  return (
    <Link to={to} className={styles.card}>
      {(eyebrow || badge) && (
        <div className={styles.cardMeta}>
          {eyebrow && <span className={styles.cardEyebrow}>{eyebrow}</span>}
          {badge && <VersionBadge variant="version">{badge}</VersionBadge>}
        </div>
      )}
      <div className={styles.cardTitle}>{title}</div>
      <p className={styles.cardDesc}>{description}</p>
      <div className={styles.cardFooter}>{ctaLabel}</div>
    </Link>
  );
}

export function ParamMeta({
  type,
  defaultValue,
  range,
  displayName,
  category,
  since,
}: {
  type: string;
  defaultValue?: string;
  range?: string;
  displayName?: string;
  category?: string;
  since?: string;
}) {
  return (
    <div className={styles.paramMeta}>
      <span className={styles.paramChip}>
        <span className={styles.paramLabel}>
          {translate({id: 'docUI.param.type', message: '型'})}
        </span>
        <span className={styles.paramValue}>{type}</span>
      </span>
      {defaultValue !== undefined && (
        <span className={styles.paramChip}>
          <span className={styles.paramLabel}>
            {translate({id: 'docUI.param.default', message: 'デフォルト'})}
          </span>
          <span className={styles.paramValue}>{defaultValue}</span>
        </span>
      )}
      {range && (
        <span className={styles.paramChip}>
          <span className={styles.paramLabel}>
            {translate({id: 'docUI.param.range', message: '範囲'})}
          </span>
          <span className={styles.paramValue}>{range}</span>
        </span>
      )}
      {displayName && (
        <span className={styles.paramChip}>
          <span className={styles.paramLabel}>
            {translate({id: 'docUI.param.displayName', message: 'UI名'})}
          </span>
          <span className={styles.paramValue}>{displayName}</span>
        </span>
      )}
      {category && (
        <span className={styles.paramChip}>
          <span className={styles.paramLabel}>
            {translate({id: 'docUI.param.category', message: 'カテゴリ'})}
          </span>
          <span className={styles.paramValue}>{category}</span>
        </span>
      )}
      {since && <VersionBadge variant="version">{since}</VersionBadge>}
    </div>
  );
}

export interface RecipeLinkItem {
  symptom: string;
  hint: string;
  to: string;
}

export function RecipeGrid({items}: {items: RecipeLinkItem[]}) {
  return (
    <div className={styles.recipeGrid}>
      {items.map((item, idx) => (
        <Link key={idx} to={item.to} className={styles.recipeItem}>
          <div>
            <div className={styles.recipeSymptom}>{item.symptom}</div>
            <div className={styles.recipeHint}>{item.hint}</div>
          </div>
          <span className={styles.recipeArrow} aria-hidden="true">
            →
          </span>
        </Link>
      ))}
    </div>
  );
}
