import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx(styles.hero)}>
      <div className="container">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <div className={styles.badge}>收纳 × 内容创作</div>
            <Heading as="h1" className={styles.title}>
              {siteConfig.title}
            </Heading>
            <p className={styles.subtitle}>{siteConfig.tagline}</p>
            <p className={styles.lead}>
              从收纳方法论、空间规划到工具清单与变现路径：用一套「可复用」的系统，
              把家越住越轻盈。
            </p>
            <div className={styles.ctaRow}>
              <Link className="button button--primary button--lg" to="/docs/home-storage/">
                开始阅读
              </Link>
              <Link
                className="button button--secondary button--lg"
                to="/docs/home-storage/toolkit">
                进入工具包
              </Link>
            </div>
            <div className={styles.metaRow}>
              <div className={styles.metaItem}>
                <div className={styles.metaValue}>15</div>
                <div className={styles.metaLabel}>篇核心文档</div>
              </div>
              <div className={styles.metaItem}>
                <div className={styles.metaValue}>01–14</div>
                <div className={styles.metaLabel}>循序结构</div>
              </div>
              <div className={styles.metaItem}>
                <div className={styles.metaValue}>可扩展</div>
                <div className={styles.metaLabel}>面向更多文档集</div>
              </div>
            </div>
          </div>
          <div className={styles.heroArt} aria-hidden="true">
            <div className={styles.shelfCard}>
              <div className={styles.shelfHeader}>
                <div className={styles.dot} />
                <div className={styles.dot} />
                <div className={styles.dot} />
              </div>
              <div className={styles.shelfBody}>
                <div className={clsx(styles.box, styles.boxA)} />
                <div className={clsx(styles.box, styles.boxB)} />
                <div className={clsx(styles.box, styles.boxC)} />
                <div className={clsx(styles.box, styles.boxD)} />
                <div className={clsx(styles.box, styles.boxE)} />
                <div className={clsx(styles.box, styles.boxF)} />
              </div>
              <div className={styles.shelfFooter}>
                <div className={styles.shelfHint}>“让每样东西都有位置”</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

const sections = [
  {
    title: '理论基础',
    to: '/docs/home-storage/01',
    desc: '断舍离、空间管理与收纳黄金法则，先搭系统再谈工具。',
  },
  {
    title: '空间实战',
    to: '/docs/home-storage/02',
    desc: '玄关/客厅/厨房/卧室等高频场景，一套动线与分区逻辑通吃。',
  },
  {
    title: '技巧指南',
    to: '/docs/home-storage/03',
    desc: '快速上手的整理方法、分类策略与维持机制。',
  },
  {
    title: '工具与产品',
    to: '/docs/home-storage/04',
    desc: '选品维度、收纳工具配置与避坑清单。',
  },
  {
    title: '内容与变现',
    to: '/docs/home-storage/content-strategy',
    desc: '抖音内容结构、脚本模板与变现路径，适配收纳垂类。',
  },
  {
    title: '常见问题',
    to: '/docs/home-storage/faq',
    desc: '高频误区、执行阻力与复盘问题，一次性讲清。',
  },
];

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description="家居收纳完全指南：方法论、空间规划、技巧实战、工具清单与内容变现。">
      <HomepageHeader />
      <main>
        <section className={styles.section}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <Heading as="h2" className={styles.sectionTitle}>
                快速进入
              </Heading>
              <p className={styles.sectionSubtitle}>
                以「目录导航」为起点，也可以按你的目标直达模块。
              </p>
            </div>
            <div className={styles.grid}>
              {sections.map((item) => (
                <Link key={item.to} to={item.to} className={styles.card}>
                  <div className={styles.cardTitle}>{item.title}</div>
                  <div className={styles.cardDesc}>{item.desc}</div>
                  <div className={styles.cardAction}>打开 →</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.callout}>
          <div className="container">
            <div className={styles.calloutInner}>
              <div>
                <Heading as="h2" className={styles.calloutTitle}>
                  批量上站：把本地 Markdown 变成网站
                </Heading>
                <p className={styles.calloutDesc}>
                  已内置导入脚本：自动加 front matter、按数字排序、修复相对链接、复制资源文件。
                </p>
              </div>
              <div className={styles.calloutActions}>
                <Link className="button button--primary" to="/docs/home-storage/toolkit">
                  查看工具包
                </Link>
                <Link className="button button--secondary" to="/docs/home-storage/">
                  打开目录
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
