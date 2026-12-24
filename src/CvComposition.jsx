import React from 'react';
import { staticFile } from 'remotion';

export const CV_WIDTH = 1489;
export const CV_HEIGHT = 2105;

const asset = (file) => staticFile(`assets/logos/${file}`);

function ContactIcon({ type }) {
  if (type === 'wifi') return <svg viewBox="0 0 24 24"><path d="M2.4 8.7a15 15 0 0 1 19.2 0M5.5 12.1a10.3 10.3 0 0 1 13 0M8.8 15.5a5.5 5.5 0 0 1 6.4 0M12 19.1h.01"/></svg>;
  if (type === 'mail') return <svg viewBox="0 0 24 24"><rect x="2.8" y="5.3" width="18.4" height="13.4" rx="1.1"/><path d="m3.5 6.2 8.5 6.9 8.5-6.9"/></svg>;
  if (type === 'phone') return <svg viewBox="0 0 24 24"><path d="M6.5 2.8 9.3 7l-1.8 2.2c1.3 2.8 3.4 4.9 6.2 6.2l2.2-1.8 4.2 2.8-1.2 4.3c-6.7.7-15.3-7.9-14.6-14.6Z"/></svg>;
  if (type === 'pin') return <svg viewBox="0 0 24 24"><path d="M12 21.5s7-6.5 7-12.1a7 7 0 1 0-14 0c0 5.6 7 12.1 7 12.1Z"/><circle cx="12" cy="9.4" r="2.45"/></svg>;
  return <img src={asset('github.svg')} alt="" />;
}

const SectionTitle = ({ children }) => <h2 className="section-title">{children}</h2>;

const Skill = ({ children }) => <span className="skill">{children}</span>;

function SkillRows({ rows }) {
  return rows.map((row) => (
    <div className="skills" key={row[0]}>
      {row.map((skill) => <Skill key={skill}>{skill}</Skill>)}
    </div>
  ));
}

const defaultSkills = {
  conceptual: [
    ['Applied Statistics'],
    ['Econometrics', 'Computational Finance'],
    ['Fixed Income Pricing'],
    ['Derivative Pricing']
  ],
  implementation: [
    ['DevOps', 'Advanced Python'],
    ['Rust', 'Linux'],
    ['C++', 'LLM Engineering (LangGraph)']
  ]
};

const proof = {
  paper: (
    <>
      <h3 className="proof-heading">Papers / Publications</h3>
      <p>Published a paper on Volatility Risk Premium and Skew in Options Markets.</p>
      <p>Link: <a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5111542">https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5111542</a></p>
    </>
  ),
  'open-source': (
    <>
      <h3 className="proof-heading">Open Source Contribution</h3>
      <p>Built an open source Python library called compare-datasets which robustly tests two Python DataFrames for equality</p>
      <p>Source Code: <a href="https://github.com/piper-of-dawn/compare_datasets">https://github.com/piper-of-dawn/compare_datasets</a><br />Documentation: <a href="https://www.compare-datasets.kumarshantanu.com/">https://www.compare-datasets.kumarshantanu.com/</a></p>
    </>
  ),
  blog: (
    <>
      <h3 className="proof-heading">Blog</h3>
      <p>Link: <a href="https://www.kumarshantanu.com">https://www.kumarshantanu.com</a></p>
    </>
  )
};

function TimelineItem({ className = '', logo, date, title, school, children }) {
  return (
    <article className={`timeline-item ${className}`}>
      <div className="timeline-logo"><img src={asset(logo)} alt="" /></div>
      <div className="timeline-line" />
      <div className="timeline-copy">
        <div className="date">{date}</div>
        <h3>{title}</h3>
        <div className="institution">{school}</div>
        <p className="description">{children}</p>
      </div>
    </article>
  );
}

function Experience({ compact, brand, date, title, team, children, bodyClassName = '' }) {
  return (
    <article className={`experience ${brand.toLowerCase()}`}>
      <div className="experience-logo">
        {brand === 'HSBC' ? <img src={asset('hsbc.svg')} alt="HSBC" /> : brand === 'Citi' ? <img src={asset('citi.png')} alt="Citi" /> : null}
        {brand === 'UBS' && <img src={asset('ubs.svg')} alt="UBS" />}
      </div>
      <div className="experience-line" />
      <div className="experience-copy">
        {compact ? <>
          <div className="employer-row"><h3>{brand}</h3><span className="date">{date}</span></div>
          <div className="role-detail">{brand === 'HSBC' ? 'Software Engineer · Contractor via Quanteam UK' : `${title} · ${team}`}</div>
        </> : <>
          <div className="date">{date}</div>
          <h3>{title}</h3>
          <div className="institution">{team}, <strong className="company-name">{brand}</strong></div>
        </>}
        <div className={`description experience-body ${bodyClassName}`}>{children}</div>
      </div>
    </article>
  );
}

export function CvComposition({ role }) {
  const skills = role?.skills ?? defaultSkills;
  const experience = role?.experience;

  const workColumn = (
    <section className="work-column">
      <section className="experience-section">
        <SectionTitle>Professional Experience</SectionTitle>
        <Experience compact={role?.experienceFirst} brand="HSBC" date="May 2025 - Present" title="Software Engineer (Contractor)" team="Counterparty Credit Risk Derivative Pricing">
          <p>{experience?.hsbc ?? <>- Quantitative analyst working on pricing, risk, and analytics systems at a global investment bank (through contracting agency Quanteam UK).<br />- Build and maintain high-performance C++/Python pipelines for large-scale financial computations.<br />- Handle implementation of pricing and risk models and have been instrumental in building autonomous LLM-powered analytics agents with LangGraph.</>}</p>
        </Experience>
        <Experience compact={role?.experienceFirst} brand="UBS" date="November 2022 - May 2025" title="Model Developer" team="Quantitative Risk Methodology">
          <p>{experience?.ubs ?? <>Responsible for <strong>risk-based capital estimation</strong> for regulatory reporting. This involves estimating loss distributions of Illiquid Positions of UBS over 500k Monte Carlo scenario simulations. Earlier, I was working on developing and <strong>maintaining PD, LGD, and EAD forecasting models</strong> for IFRS-9 and CECL in UBS&apos;s US Mortgages portfolio. The role required advanced expertise in Python, model methodology, and cloud infrastructure.</>}</p>
        </Experience>
        <Experience compact={role?.experienceFirst} brand="Citi" date="June 2021 - October 2022" title="Model Validator" team="Model Risk Management">
          <p>{experience?.citi ?? "Validated high-risk econometric Retail Loss Forecasting Models for CCAR reporting for Credit Cards portfolio of Citi. I was also involved automation of internal workflow tracking and management using Python."}</p>
        </Experience>
        <Experience compact={role?.experienceFirst} brand="Citi" date="June 2020" title="Model Validation Intern" team="Model Risk Management">
          <p>The project involved development and enhancement of data quality guidelines for improving the model validation framework at Citi. I was awarded a permanent offer at Citi in lieu of the contributions at this internship.</p>
        </Experience>
      </section>

      <section className="proof-section">
        <SectionTitle>Proof of Work</SectionTitle>
        {role?.experienceFirst ? <div className="selected-work">
          <a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5111542">Volatility Risk Premium and Skew in Options Markets ↗</a>
          <p>Research paper published on SSRN.</p>
          <a href="https://github.com/piper-of-dawn/compare_datasets">compare-datasets ↗</a>
          <p>Open-source Python library for testing DataFrame equality. <a href="https://www.compare-datasets.kumarshantanu.com/">Documentation ↗</a></p>
        </div> : (role?.proofOrder ?? Object.keys(proof)).map((item) => (
          <React.Fragment key={item}>{proof[item]}</React.Fragment>
        ))}
      </section>
    </section>
  );
  const educationColumn = (
    <section className="education-column">
      <section className="skills-section">
        <SectionTitle>Current Skill Stack</SectionTitle>
        <h3 className="mini-title">Conceptual / Theoretical</h3>
        <SkillRows rows={skills.conceptual} />
        <h3 className="mini-title implementation">Implementation</h3>
        <SkillRows rows={skills.implementation} />
      </section>

      <section className="education-section">
        <SectionTitle>Formal Education</SectionTitle>
        <TimelineItem logo="igidr.png" date="June 2019 - June 2021" title="Masters of Science in Economics" school="IGIDR, Mumbai">
          My majors is Macroeconomics and minors is in Econometrics. I published my Masters thesis on empirical analysis of changes in nighttime luminosity in India using geospatial data. I was also a member of Placement and Internship Cell, IGIDR.
        </TimelineItem>
        <TimelineItem logo="worldquant.png" date="Nov 2022 - Nov 2024" title="Masters of Science in Financial Engineering" school="WorldQuant University (Distance)">
          I earned another Master&apos;s degree in Financial Engineering (along with a fulltime job at UBS), which has given me a deep understanding of computational finance and asset pricing. I also published my thesis on empirical analysis on volatility risk premium and skew in options markets.
        </TimelineItem>
        <TimelineItem className="bachelors" logo="delhi.png" date="June 2015 - June 2018" title="Bachelors in Economics" school="Kirorimal College, University of Delhi">
          Along with my Bachelors Degree, I was a part of several co-curricular activities in my college including the Placement Cell, KMC.
        </TimelineItem>
      </section>

      <section className="certifications-section">
        <SectionTitle>Certifications</SectionTitle>
        <TimelineItem className="certification" logo="Cfa-institute-logo.svg.png" date="June 2026 (Level I)" title={<>CFA Level II Candidate <span className="certification-result">(CFA Level I Passed)</span></>} school="CFA Institute">
          Developed working knowledge of fixed income, derivatives, alternative investments, and financial-statement analysis.
        </TimelineItem>
      </section>
      <section className="eligibility-section">
        <SectionTitle>Work Eligibility</SectionTitle>
        <p>- Poland ({role?.polandEligibility ?? "EU Blue Card holder, free to change employers"})<br />- India (as a citizen)<br />- Open to opportunities in Europe, United States, Australia and India</p>
      </section>
    </section>
  );

  return (
    <div className={role?.experienceFirst ? "cv-page role-cv" : "cv-page"}>
      <header>
        <section className="intro">
          <h1><span>KUMAR</span> SHANTANU</h1>
          {role?.subtitle && <div className="professional-subtitle">{role.subtitle}</div>}
          <p>{role?.intro ?? "I am a quantitative analyst on contract at HSBC, where I maintain high-performance systems for derivatives pricing and counterparty credit risk. At UBS, I worked on regulatory risk and econometric models. At Citi, I validated retail credit card loss models. I am deeply interested in factor-based asset allocation, portfolio management, and computational finance. My core skills are applied statistics, econometrics, and fixed-income and derivatives pricing. I use Python in production and work with C++, Rust, Docker, Linux machines, and automation. I have a Master of Science in Economics and a second master's degree in Financial Engineering. I am a Level II candidate in the CFA Program."}</p>
        </section>
        <aside className="contact-card" aria-label="Contact information">
          <div><ContactIcon type="wifi" /><a href="https://www.kumarshantanu.com">www.kumarshantanu.com</a></div>
          <div><ContactIcon type="mail" /><a href="mailto:kumarshan25@gmail.com">kumarshan25@gmail.com</a></div>
          <div><ContactIcon type="phone" /><a href="tel:+48884052851">+48 884052851</a></div>
          <div><ContactIcon type="pin" /><span>Krakow, Poland</span></div>
          <div><ContactIcon type="github" /><a href="https://github.com/piper-of-dawn">github.com/piper-of-dawn</a></div>
        </aside>
      </header>

      <div className="columns">
        {role?.experienceFirst ? <>{workColumn}{educationColumn}</> : <>{educationColumn}{workColumn}</>}
      </div>
    </div>
  );
}
