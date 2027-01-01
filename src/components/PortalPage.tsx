import { ArrowRight, ArrowUpRight, Check, Download, Lightbulb } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { PAGE_HASH } from '../lib/appRoutes';
import { buildCatalogItems } from '../lib/catalog';
import { isDesktopApp } from '../lib/desktopRuntime';
import { DOWNLOAD_LINKS } from '../lib/downloads';
import { LogoMark } from './ui';
import './PortalPage.css';

const MODEL_COUNT = buildCatalogItems().length;
const QUESTION_COUNT = QUIZ_QUESTIONS.length;

function LabPreview() {
  return (
    <div className="portal-lab-art" aria-hidden="true">
      <svg
        className="portal-molecule"
        viewBox="0 0 340 128"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="portal-oxygen" cx="32%" cy="26%" r="78%">
            <stop offset="0%" stopColor="#ffc0a6" />
            <stop offset="42%" stopColor="#f17d5f" />
            <stop offset="100%" stopColor="#a8422f" />
          </radialGradient>
          <radialGradient id="portal-hydrogen" cx="32%" cy="25%" r="80%">
            <stop offset="0%" stopColor="#fffefa" />
            <stop offset="68%" stopColor="#e8e4d8" />
            <stop offset="100%" stopColor="#9ba89f" />
          </radialGradient>
        </defs>

        <g fill="none" stroke="rgba(217, 244, 92, 0.22)" strokeWidth="1">
          <ellipse cx="170" cy="67" rx="146" ry="35" transform="rotate(-12 170 67)" strokeDasharray="2 8" />
          <ellipse cx="170" cy="67" rx="114" ry="47" transform="rotate(33 170 67)" strokeDasharray="1 9" />
        </g>

        <g stroke="rgba(217, 244, 92, 0.7)" strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M154 31 158 28M164 27 168 24" />
          <path d="M177 27 181 30M187 30 191 33" />
        </g>

        <g stroke="#8fa99b" strokeWidth="8" strokeLinecap="round">
          <path d="M170 53 113 93" />
          <path d="M170 53 228 94" />
        </g>
        <g stroke="rgba(255, 255, 255, 0.22)" strokeWidth="2" strokeLinecap="round">
          <path d="M168 51 113 90" />
          <path d="M172 51 227 91" />
        </g>

        <path
          d="M148.6 68Q170 88.5 191.4 68"
          fill="none"
          stroke="rgba(217, 244, 92, 0.86)"
          strokeWidth="1.5"
          strokeDasharray="2 4"
          strokeLinecap="round"
        />

        <circle cx="113" cy="93" r="20" fill="url(#portal-hydrogen)" stroke="rgba(18, 36, 29, 0.28)" strokeWidth="1" />
        <circle cx="228" cy="94" r="20" fill="url(#portal-hydrogen)" stroke="rgba(18, 36, 29, 0.28)" strokeWidth="1" />
        <circle cx="170" cy="53" r="30" fill="url(#portal-oxygen)" stroke="rgba(255, 255, 255, 0.28)" strokeWidth="1" />

        <g className="portal-atom-letter" textAnchor="middle">
          <text x="113" y="93" dy="0.35em" fill="#12241d">
            H
          </text>
          <text x="228" y="94" dy="0.35em" fill="#12241d">
            H
          </text>
          <text x="170" y="53" dy="0.35em" fill="#fff9f0">
            O
          </text>
        </g>
      </svg>

      <span className="portal-art-chip portal-art-chip--angle">104°30′</span>
      <span className="portal-art-chip portal-art-chip--shape">V 形</span>
    </div>
  );
}

function EquationPreview() {
  return (
    <div className="portal-equation-art" aria-hidden="true">
      <div className="portal-equation-board">
        <span className="portal-equation-tag">REACTION PREVIEW / 02</span>
        <div className="portal-equation-formula">
          <span>2H₂ + O₂</span>
          <span className="portal-equation-arrow">
            <small>点燃</small>
            <i>→</i>
          </span>
          <span>2H₂O</span>
        </div>
        <div className="portal-equation-foot">
          <span>
            <i />
            配平 · 2 : 1 : 2
          </span>
          <span className="is-soon">即将上线</span>
        </div>
      </div>
    </div>
  );
}

function QuizPreview() {
  return (
    <div className="portal-quiz-art" aria-hidden="true">
      <div className="portal-quiz-slip">
        <div className="portal-quiz-slip-head">
          <span>选择你的答案</span>
          <span>01 / 05</span>
        </div>
        <div className="portal-quiz-choices">
          <span>A</span>
          <span>B</span>
          <span className="is-picked">
            C
            <Check size={11} strokeWidth={2.8} />
          </span>
          <span>D</span>
        </div>
        <div className="portal-quiz-feedback">
          <span className="portal-quiz-feedback-icon">
            <Lightbulb size={14} strokeWidth={2} />
          </span>
          <span>
            <strong>解析已展开</strong>
            <small>选完立刻看懂为什么</small>
          </span>
        </div>
      </div>
    </div>
  );
}

export function PortalPage() {
  const desktopApp = isDesktopApp();
  return (
    <div className="portal-page">
      <section className="portal-hero" aria-labelledby="portal-heading">
        <div className="container portal-hero-inner">
          <div className="portal-hero-copy">
            <span className="portal-kicker">
              <i aria-hidden="true" />
              构见 · 学习总览
            </span>
            <h1 className="portal-title" id="portal-heading">
              看懂分子，<span className="portal-title-accent">不止一条路。</span>
            </h1>
          </div>
          <div className="portal-hero-aside">
            <p className="portal-lede">
              观察、推理、检验——三个入口，三块独立的学习空间。从任意一处开始，按自己的节奏，把分子结构看明白。
            </p>
            <p className="portal-hero-note">三处随时可切换，也都可以单独访问。</p>
          </div>
        </div>
      </section>

      <section className="portal-choices" aria-label="选择学习入口">
        <div className="container portal-grid">
          <a className="portal-entry portal-entry--lab" href={PAGE_HASH.lab}>
            <div className="portal-entry-head">
              <span className="portal-entry-index">01</span>
              <span className="portal-entry-mode">观察 · OBSERVE</span>
              <span className="portal-entry-arrow" aria-hidden="true">
                ↗
              </span>
            </div>
            <div className="portal-entry-art">
              <LabPreview />
            </div>
            <div className="portal-entry-body">
              <h2>3D 建模</h2>
              <p>先搜再选。{MODEL_COUNT} 个教材模型，按名称、分子式或官能团找到它，再去 3D 里看清结构。</p>
            </div>
            <div className="portal-entry-foot">
              <ul className="portal-entry-tags" aria-label="内容特点">
                <li>{MODEL_COUNT} 个模型</li>
                <li>搜索 · 目录</li>
              </ul>
              <span className="portal-entry-go">
                进入分子检索
                <ArrowRight size={15} strokeWidth={2.3} aria-hidden="true" />
              </span>
            </div>
          </a>

          <a className="portal-entry portal-entry--method" href={PAGE_HASH.equations}>
            <div className="portal-entry-head">
              <span className="portal-entry-index">02</span>
              <span className="portal-entry-mode">反应 · REACTION</span>
              <span className="portal-entry-arrow" aria-hidden="true">
                ↗
              </span>
            </div>
            <div className="portal-entry-art">
              <EquationPreview />
            </div>
            <div className="portal-entry-body">
              <h2>化学方程式</h2>
              <p>配平、反应条件与方程式书写——新的化学方程式学习板块正在准备中。</p>
            </div>
            <div className="portal-entry-foot">
              <ul className="portal-entry-tags" aria-label="内容特点">
                <li>即将上线</li>
                <li>敬请期待</li>
              </ul>
              <span className="portal-entry-go">
                查看方程式
                <ArrowRight size={15} strokeWidth={2.3} aria-hidden="true" />
              </span>
            </div>
          </a>

          <a className="portal-entry portal-entry--quiz" href={PAGE_HASH.quiz}>
            <div className="portal-entry-head">
              <span className="portal-entry-index">03</span>
              <span className="portal-entry-mode">练习 · PRACTICE</span>
              <span className="portal-entry-arrow" aria-hidden="true">
                ↗
              </span>
            </div>
            <div className="portal-entry-art">
              <QuizPreview />
            </div>
            <div className="portal-entry-body">
              <h2>知识题库</h2>
              <p>{QUESTION_COUNT} 道高频易错题，选完立即看解析；还可进入 3D 模型，把推理亲手验证一遍。</p>
            </div>
            <div className="portal-entry-foot">
              <ul className="portal-entry-tags" aria-label="内容特点">
                <li>{QUESTION_COUNT} 道题</li>
                <li>即时解析</li>
              </ul>
              <span className="portal-entry-go">
                打开题库
                <ArrowRight size={15} strokeWidth={2.3} aria-hidden="true" />
              </span>
            </div>
          </a>
        </div>

        <div className="container portal-path">
          <span className="portal-path-label">第一次来，可以这样走</span>
          <ol className="portal-path-steps" aria-label="推荐学习顺序">
            <li>
              <a href={PAGE_HASH.lab}>看模型</a>
            </li>
            <li className="portal-path-sep" aria-hidden="true">
              →
            </li>
            <li>
              <a href={PAGE_HASH.equations}>看方程式</a>
            </li>
            <li className="portal-path-sep" aria-hidden="true">
              →
            </li>
            <li>
              <a href={PAGE_HASH.quiz}>做练习</a>
            </li>
          </ol>
          <span className="portal-path-note">每次只专注一件事，也随时可以换一条路。</span>
        </div>

        {!desktopApp && (
        <section className="container portal-download" aria-labelledby="portal-download-title">
          <div className="portal-download-brand">
            <LogoMark className="portal-download-logo" />
            <div className="portal-download-copy">
              <span className="portal-download-kicker">桌面软件 · WINDOWS 10/11 x64</span>
              <h2 id="portal-download-title">把构见装进电脑，离线也能用。</h2>
              <p>安装版与免安装便携版可选，3D 建模、知识题库与全部模型资源随软件一起带走。</p>
            </div>
          </div>
          <div className="portal-download-actions">
            <a
              className="portal-download-primary"
              href={DOWNLOAD_LINKS.windowsInstaller}
              target="_blank"
              rel="noreferrer"
            >
              <Download size={16} strokeWidth={2.2} aria-hidden="true" />
              下载安装版
            </a>
            <a
              className="portal-download-secondary"
              href={DOWNLOAD_LINKS.windowsPortable}
              target="_blank"
              rel="noreferrer"
            >
              免安装便携版
            </a>
            <a
              className="portal-download-versions"
              href={DOWNLOAD_LINKS.releases}
              target="_blank"
              rel="noreferrer"
            >
              版本说明
              <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </div>
          <p className="portal-download-note">
            免费 Windows 桌面软件。当前安装包未做代码签名；若系统提示未知发布者，请选择“更多信息 → 仍要运行”。
          </p>
        </section>
        )}
      </section>
    </div>
  );
}
