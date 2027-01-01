import { ArrowUpRight } from 'lucide-react';
import { PAGE_HASH } from '../lib/appRoutes';
import { BackLink } from './BackLink';

const ELECTRON_GEOMETRIES = [
  { count: '2', shape: '直线形' },
  { count: '3', shape: '平面三角形' },
  { count: '4', shape: '四面体形' },
  { count: '5', shape: '三角双锥形' },
  { count: '6', shape: '八面体形' },
];

export function MethodSection() {
  return (
    <section className="method-section" id="method" aria-labelledby="method-heading">
      <div className="container">
        <BackLink href={PAGE_HASH.home} tone="light">
          返回学习总览
        </BackLink>
        <div className="method-intro">
          <div>
            <span className="eyebrow eyebrow--light">
              <span className="eyebrow-number">02</span>
              三步诊断法
              <span className="eyebrow-en">THE METHOD</span>
            </span>
            <h1 className="section-title section-title--light" id="method-heading">
              看到新分子，
              <br />
              只问三个问题。
            </h1>
          </div>
          <p className="method-lede">
            VSEPR 不是一堆需要背下来的形状。
            <br />
            它只是电子域互相“躲开”的结果。
          </p>
        </div>

        <div className="method-grid">
          <article className="method-card">
            <div className="method-card-top">
              <span className="method-step">STEP 01</span>
              <span className="method-watermark" aria-hidden="true">
                01
              </span>
            </div>
            <h2>先数电子域</h2>
            <p>
              成键域 + 孤电子对。双键、三键都只算 <strong>1 个成键域</strong>，孤电子对也要计入总数。
            </p>
            <div className="token-row" aria-label="水分子中心氧原子的电子域计数示例">
              <span className="token token--x">2 σ</span>
              <span className="token-operator">+</span>
              <span className="token token--e">2 lp</span>
              <span className="token-operator">=</span>
              <span className="token token--total">4 电子域</span>
            </div>
            <span className="method-caption">示例：H₂O 的中心 O 原子</span>
          </article>

          <article className="method-card">
            <div className="method-card-top">
              <span className="method-step">STEP 02</span>
              <span className="method-watermark" aria-hidden="true">
                02
              </span>
            </div>
            <h2>再定电子对构型</h2>
            <p>
              把所有电子域一起排开，让排斥最小。先不管分子最后长什么样——
              <strong>这一步只看电子域。</strong>
            </p>
            <div className="geometry-list" aria-label="电子域数与电子对构型">
              {ELECTRON_GEOMETRIES.map((item) => (
                <span className="geometry-token" key={item.count}>
                  <strong>{item.count}</strong>
                  {item.shape}
                </span>
              ))}
            </div>
            <span className="method-caption">电子域数 → 电子对构型</span>
          </article>

          <article className="method-card">
            <div className="method-card-top">
              <span className="method-step">STEP 03</span>
              <span className="method-watermark" aria-hidden="true">
                03
              </span>
            </div>
            <h2>去掉孤对看外形</h2>
            <p>
              孤对不画进分子构型，但它会挤压键角。最后再看键的极性是否抵消，判断分子有没有极性。
            </p>
            <div className="angle-ladder" aria-label="孤对电子数增加时键角的变化">
              <span className="angle-step">
                <strong>109°28′</strong>
                <small>CH₄ · 0 对</small>
              </span>
              <i aria-hidden="true">→</i>
              <span className="angle-step">
                <strong>107°18′</strong>
                <small>NH₃ · 1 对</small>
              </span>
              <i aria-hidden="true">→</i>
              <span className="angle-step is-accent">
                <strong>104°30′</strong>
                <small>H₂O · 2 对</small>
              </span>
            </div>
            <span className="method-caption">同周期、同杂化时：孤对越多，键角越小</span>
          </article>
        </div>

        <div className="mnemonic-box">
          <span className="mnemonic-tag">一句话带走</span>
          <p>
            先数域，再定型；去掉孤对看外形。
            <br />
            键有极性看对称，孤对越多角越小。
          </p>
          <a className="mnemonic-cta" href={PAGE_HASH.lab}>
            用 3D 验证
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
