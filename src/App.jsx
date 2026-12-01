import { createContext, useContext, useEffect, useRef, useState } from "react";
import imageAssets from "./image-assets.json";
import {
  ChevronRight,
  Copy,
  Mail,
  MessageCircle,
  Phone,
} from "lucide-react";

const navItems = [
  { label: "经历", href: "#experience" },
  { label: "项目", href: "#projects" },
  { label: "联系", href: "#contact" },
];

const personalTags = ["26岁", "ENFJ", "4年经验", "杭州", "本科"];

const workExperiences = [
  {
    period: "2023 - NOW",
    company: "泛微网络科技",
    details: ["OA办公系统", "售前部", "UI设计"],
  },
  {
    period: "2022 - 2023",
    company: "翔创科技",
    details: ["养殖金融", "研发部", "初级产品、UI设计"],
  },
];

const projects = [
  {
    id: "crm",
    copyKey: 0,
    tabLabel: "CRM",
    title: "CRM销售管理系统",
    description:
      "围绕销售线索、客户跟进、商机推进与数据看板搭建的一套 B 端产品设计，强调高频任务效率、信息层级与跨角色协作。",
    image: assetPath("/assets/project-crm-cover.png"),
    gallery: portfolioPages("portfolio-crm", 39, 2),
    tags: ["CRM", "SaaS", "B端体验", "数据看板"],
    meta: "PC端",
  },
  {
    id: "xiangchuang",
    copyKey: 1,
    title: "翔创官网",
    description:
      "围绕企业品牌展示、业务介绍与线索转化进行官网体验优化，后续可补充视觉稿、页面结构与上线沉淀。",
    image: assetPath("/assets/project-xiangchuang-cover.png"),
    externalUrl: "https://innovationai.com.cn/#/",
    tags: ["官网设计", "品牌表达", "转化链路"],
    meta: "Web端",
  },
  {
    id: "rongchang",
    copyKey: 2,
    title: "荣昌数智贷",
    description:
      "面向金融业务场景的产品体验设计，后续可补充核心流程、风控信息层级、表单体验与关键页面截图。",
    image: assetPath("/assets/project-rongchang-cover.png?v=20260829"),
    gallery: portfolioPages("portfolio-rongchang", 7),
    tags: ["金融产品", "流程设计", "表单体验"],
    meta: "移动端",
  },
  {
    id: "dashboard",
    copyKey: 3,
    title: "数据大屏",
    description:
      "聚焦数据指标、驾驶舱布局与动态展示节奏，后续可补充大屏视觉、数据模块与动效说明。",
    image: assetPath("/assets/project-dashboard-cover.png"),
    gallery: portfolioPages("portfolio-dashboard", 7),
    tags: ["数据可视化", "大屏设计", "指标看板"],
    meta: "大屏端",
  },
];

const projectTabs = projects.map((project) => project.tabLabel || project.title);

const heroTitle = "孟肖依的个人作品集网站";
const legacyHeroTitle = "孟肖依的个人网站";
const designStatement = "设计观-小的细节有序组合而成好的设计";
const contactValue = "13099056059";
const contactPhoneDisplay = "130 9905 6059";
const contactEmail = "443370547@qq.com";
const editableCopyStorageKey = "mengxiaoyi-portfolio-copy";

/* V2.1: conservative device hints; visual content is always identical. */
const richMotion = typeof window !== "undefined" &&
  window.matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  (navigator.hardwareConcurrency || 4) >= 8 &&
  (!navigator.deviceMemory || navigator.deviceMemory >= 8) &&
  !navigator.connection?.saveData &&
  !/^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType || "");
const starCount = richMotion ? 14 : 9;
if (typeof document !== "undefined") {
  document.documentElement.dataset.portfolioMotion = richMotion ? "full" : "lite";
}
const pointerTimes = new WeakMap();
function allowPointerMotion(event, allowLite = false) {
  if (event.pointerType === "touch" || document.hidden || (!richMotion && !allowLite)) return false;
  const now = performance.now(), target = event.currentTarget;
  if (!target || now - (pointerTimes.get(target) ?? -Infinity) < (richMotion ? 33 : 55)) return false;
  pointerTimes.set(target, now);
  return true;
}
function observeMotion() {
  const root = document.documentElement;
  const sync = () => { root.dataset.pageHidden = String(document.hidden); };
  sync();
  document.addEventListener("visibilitychange", sync);
  const sections = document.querySelectorAll("main > section");
  let observer;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.dataset.motionVisible = String(entry.isIntersecting);
    }, {threshold: 0});
    sections.forEach(section => observer.observe(section));
  } else {
    sections.forEach(section => { section.dataset.motionVisible = "true"; });
  }
  return () => { observer?.disconnect(); document.removeEventListener("visibilitychange", sync); };
}
const frameCallbacks = new WeakMap();
let frameObserver;
function watchPortfolioFrame(node, update) {
  if (!node) return;
  if (!("IntersectionObserver" in window)) { update(true); return; }
  if (!frameObserver) frameObserver = new IntersectionObserver(entries => {
    for (const entry of entries) frameCallbacks.get(entry.target)?.(entry.isIntersecting);
  }, {rootMargin: "900px 0px"});
  frameCallbacks.set(node, update);
  frameObserver.observe(node);
  return () => { frameObserver.unobserve(node); frameCallbacks.delete(node); };
}


function assetPath(path) {
  const optimized = imageAssets[path.split("?")[0]];
  return `${import.meta.env.BASE_URL}${(optimized?.src || path).replace(/^\/+/, "")}`;
}

const imageMetadata = Object.fromEntries(
  Object.values(imageAssets).map((entry) => [assetPath(entry.src), entry]),
);

function OptimizedImage({ src, loading = "lazy", sizes = "100vw", ...props }) {
  const imageRef = useRef(null);
  const nearViewport = useNearViewport(imageRef);
  const shouldLoad = loading === "eager" || nearViewport;
  const metadata = imageMetadata[src];
  return (
    <img
      {...props}
      ref={imageRef}
      src={shouldLoad ? src : undefined}
      width={metadata?.width}
      height={metadata?.height}
      srcSet={shouldLoad && metadata?.small
        ? `${assetPath(metadata.small)} ${metadata.smallWidth}w, ${src} ${metadata.width}w`
        : undefined}
      sizes={metadata?.small ? sizes : undefined}
      loading={loading}
      decoding="async"
    />
  );
}

function useNearViewport(ref) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: "400px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return near;
}

function HeroBackground() {
  const [posterReady, setPosterReady] = useState(false);
  const [loadVideo, setLoadVideo] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const connection = navigator.connection;
    if (!richMotion || !("IntersectionObserver" in window) || !posterReady || connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType || "") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Let the poster and text paint before downloading decorative motion.
    const timer = window.setTimeout(() => {
      if (!document.hidden && window.scrollY < window.innerHeight * 0.75) setLoadVideo(true);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [posterReady]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !loadVideo) return;
    let visible = false;
    const updatePlayback = () => {
      if (visible && !document.hidden) video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      updatePlayback();
    }, { threshold: [0, 0.2] });
    observer.observe(video);
    document.addEventListener("visibilitychange", updatePlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updatePlayback);
      video.pause();
    };
  }, [loadVideo]);

  return (
    <>
      <OptimizedImage className="hero-video" src={assetPath("/assets/hero-poster.png")}
        loading="eager" fetchPriority="high" alt="" aria-hidden="true"
        onLoad={() => setPosterReady(true)} onError={() => setPosterReady(true)} />
      {loadVideo && <video ref={videoRef} className="hero-video" muted loop playsInline
        preload="none" aria-hidden="true" src={assetPath("/assets/hero-background.mp4")} />}
    </>
  );
}

function portfolioPages(folder, count, padLength = 0) {
  return Array.from({ length: count }, (_, index) => {
    const pageNumber = String(index + 1).padStart(padLength, "0");
    return assetPath(`/assets/${folder}/page-${pageNumber}.jpg`);
  });
}

function projectLink(project) {
  if (project.externalUrl) return project.externalUrl;
  return assetPath(`/?portfolio=${encodeURIComponent(project.id)}`);
}

function getPortfolioProjectFromUrl() {
  if (typeof window === "undefined") return null;

  const projectId = new URLSearchParams(window.location.search).get("portfolio");
  return projects.find((project) => project.id === projectId && project.gallery) || null;
}

const readEditableCopy = () => {
  if (typeof window === "undefined") return {};

  try {
    const savedCopy = JSON.parse(window.localStorage.getItem(editableCopyStorageKey) || "{}");
    if (savedCopy["hero.title"] === legacyHeroTitle) {
      savedCopy["hero.title"] = heroTitle;
      window.localStorage.setItem(editableCopyStorageKey, JSON.stringify(savedCopy));
    }
    return savedCopy;
  } catch {
    return {};
  }
};

const EditableCopyContext = createContext({});

// Keep the component type stable so ordinary state updates preserve text and refs.
function EditableText({ as: Tag = "span", copyId, children, elementRef, ...props }) {
  const copy = useContext(EditableCopyContext);
  return (
    <Tag {...props} ref={elementRef}>
      {Object.prototype.hasOwnProperty.call(copy, copyId) ? copy[copyId] : children}
    </Tag>
  );
}

// Pointer particles update only this small overlay, never the page content.
function StarTrails({ experienceRef }) {
  const [stars, setStars] = useState([]);
  const overlayRef = useRef(null);

  useEffect(() => {
    const main = overlayRef.current?.parentElement;
    if (!main || !richMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers = new Set();
    let lastFrame = 0;
    let nextId = 0;
    const onPointerMove = (event) => {
      const now = performance.now();
      if (document.hidden || event.pointerType === "touch" || now - lastFrame < 100) return;
      lastFrame = now;
      const section = experienceRef.current;
      if (section?.contains(event.target)) {
        const rect = section.getBoundingClientRect();
        section.style.setProperty("--about-x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
        section.style.setProperty("--about-y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
      }
      const id = nextId++;
      const star = { id, x: event.clientX, y: event.clientY, size: 4 + (id % 4),
        driftX: id % 2 === 0 ? -10 : 10, driftY: -18 - (id % 5) * 4 };
      setStars((items) => [...items.slice(-5), star]);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        setStars((items) => items.filter((item) => item.id !== id));
      }, 600);
      timers.add(timer);
    };
    main.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      main.removeEventListener("pointermove", onPointerMove);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [experienceRef]);

  return (
    <div ref={overlayRef} className="star-trails global-star-trails" aria-hidden="true">
      {stars.map((star) => <span key={star.id} style={{
        "--trail-x": `${star.x}px`, "--trail-y": `${star.y}px`,
        "--trail-size": `${star.size}px`, "--trail-dx": `${star.driftX}px`,
        "--trail-dy": `${star.driftY}px`,
      }} />)}
    </div>
  );
}

function App() {
  const [copyNotice, setCopyNotice] = useState("");
  const [isTopVisible, setIsTopVisible] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.location.hash === "" || window.location.hash === "#top";
  });
  const [isExperienceVisible, setIsExperienceVisible] = useState(false);
  const [isIntroCompact, setIsIntroCompact] = useState(false);
  const [isProjectsVisible, setIsProjectsVisible] = useState(false);
  const [isContactVisible, setIsContactVisible] = useState(false);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [editableCopy] = useState(readEditableCopy);
  const topRef = useRef(null);
  const experienceRef = useRef(null);
  const projectsRef = useRef(null);
  const contactRef = useRef(null);
  const experienceNear = useNearViewport(experienceRef);
  const projectsNear = useNearViewport(projectsRef);
  const introCardRef = useRef(null);
  const introTitleRef = useRef(null);
  const introTextRef = useRef(null);
  const introRoleRef = useRef(null);
  const copyTimerRef = useRef(null);
  useEffect(() => observeMotion(), []);

  const getCopy = (copyId, fallback) => {
    if (Object.prototype.hasOwnProperty.call(editableCopy, copyId)) {
      return editableCopy[copyId];
    }

    return fallback;
  };


  useEffect(() => {
    const section = topRef.current;
    if (!section) return undefined;

    if (!("IntersectionObserver" in window)) {
      const updateTopVisibility = () => {
        setIsTopVisible(window.scrollY < window.innerHeight * 0.45);
      };

      updateTopVisibility();
      window.addEventListener("scroll", updateTopVisibility, { passive: true });
      return () => window.removeEventListener("scroll", updateTopVisibility);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsTopVisible(entry.isIntersecting && entry.intersectionRatio > 0.45);
      },
      { threshold: [0, 0.45, 0.7] },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = experienceRef.current;
    if (!section) return undefined;

    if (!("IntersectionObserver" in window)) {
      setIsExperienceVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsExperienceVisible(entry.isIntersecting);
      },
      { threshold: 0.36 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = projectsRef.current;
    if (!section) return undefined;

    if (!("IntersectionObserver" in window)) {
      setIsProjectsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsProjectsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = contactRef.current;
    if (!section) return undefined;

    if (!("IntersectionObserver" in window)) {
      setIsContactVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsContactVisible(entry.isIntersecting);
      },
      { threshold: 0.38 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const card = introCardRef.current;
    const title = introTitleRef.current;
    const introText = introTextRef.current;
    const role = introRoleRef.current;
    if (!card || !title || !introText || !role) return undefined;

    const measureIntro = () => {
      const cardStyle = window.getComputedStyle(card);
      const titleStyle = window.getComputedStyle(title);
      const paddingX =
        (parseFloat(cardStyle.paddingLeft) || 0) + (parseFloat(cardStyle.paddingRight) || 0);
      const gap = parseFloat(cardStyle.columnGap) || 0;
      const photoWidth = parseFloat(cardStyle.getPropertyValue("--intro-photo-w")) || 0;
      const textWidthWithPhoto = card.clientWidth - paddingX - gap - photoWidth;
      const lineHeight = parseFloat(titleStyle.lineHeight) || title.clientHeight;
      const titleIsWrapped = title.scrollHeight > lineHeight * 1.35;
      const textBottom = introText.getBoundingClientRect().bottom;
      const roleTop = role.getBoundingClientRect().top;
      const contentIsTouching = roleTop - textBottom < 24;

      setIsIntroCompact((previous) => {
        if (textWidthWithPhoto > 482 && !titleIsWrapped) return false;
        if (previous) return textWidthWithPhoto < 506;
        return textWidthWithPhoto < 442 || titleIsWrapped || contentIsTouching;
      });
    };

    measureIntro();

    const observer = new ResizeObserver(measureIntro);
    observer.observe(card);
    window.addEventListener("resize", measureIntro);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measureIntro);
    };
  }, []);

  const moveHeroLight = (event) => {
    if (!allowPointerMotion(event)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    event.currentTarget.style.setProperty("--spot-x", `${x}%`);
    event.currentTarget.style.setProperty("--spot-y", `${y}%`);
  };

  const moveTitleLight = (event) => {
    if (!allowPointerMotion(event)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    event.currentTarget.style.setProperty("--title-x", `${x}%`);
    event.currentTarget.style.setProperty("--title-y", `${y}%`);
  };


  const moveProjectLight = (event) => {
    if (!allowPointerMotion(event, true)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const rotateY = ((event.clientX - rect.left) / rect.width - 0.5) * 5;
    const rotateX = (((event.clientY - rect.top) / rect.height - 0.5) * -5);
    const panX = ((event.clientX - rect.left) / rect.width - 0.5) * -10;
    const panY = ((event.clientY - rect.top) / rect.height - 0.5) * -8;

    event.currentTarget.style.setProperty("--project-x", `${x}%`);
    event.currentTarget.style.setProperty("--project-y", `${y}%`);
    event.currentTarget.style.setProperty("--project-tilt-x", `${rotateX}deg`);
    event.currentTarget.style.setProperty("--project-tilt-y", `${rotateY}deg`);
    event.currentTarget.style.setProperty("--project-pan-x", `${panX}px`);
    event.currentTarget.style.setProperty("--project-pan-y", `${panY}px`);
  };

  const resetProjectLight = (event) => {
    event.currentTarget.style.setProperty("--project-x", "50%");
    event.currentTarget.style.setProperty("--project-y", "42%");
    event.currentTarget.style.setProperty("--project-tilt-x", "0deg");
    event.currentTarget.style.setProperty("--project-tilt-y", "0deg");
    event.currentTarget.style.setProperty("--project-pan-x", "0px");
    event.currentTarget.style.setProperty("--project-pan-y", "0px");
  };

  const jumpToSection = (event, href) => {
    event.preventDefault();
    const section = document.querySelector(href);
    if (!section) return;

    window.history.pushState(null, "", href);
    window.scrollTo({
      top: section.offsetTop,
      behavior: "auto",
    });
  };

  const copyValue = async (value) => {
    const currentContactValue = value;

    try {
      await navigator.clipboard.writeText(currentContactValue);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = currentContactValue;
      textArea.setAttribute("readonly", "");
      textArea.style.position = "fixed";
      textArea.style.top = "-999px";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }

    setCopyNotice("复制成功，请尽快联系哦～");
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopyNotice("");
    }, 2200);
  };

  const copyContact = () => copyValue(contactValue);

  const activeProject = projects[activeProjectIndex];
  const previousProjectIndex = (activeProjectIndex + projects.length - 1) % projects.length;
  const nextProjectIndex = (activeProjectIndex + 1) % projects.length;
  const previousProject = projects[previousProjectIndex];
  const nextProject = projects[nextProjectIndex];

  const changeProject = (nextIndex) => {
    setActiveProjectIndex((nextIndex + projects.length) % projects.length);
  };

  const currentDesignStatement = getCopy("hero.designStatement", designStatement);
  const portfolioProject = getPortfolioProjectFromUrl();

  if (portfolioProject) {
    return (
      <PortfolioDetailPage
        project={portfolioProject}
        copyNotice={copyNotice}
        onContactClick={copyContact}
      />
    );
  }

  return (
    <EditableCopyContext.Provider value={editableCopy}>
    <main
      style={{ "--about-floor-bg": experienceNear || projectsNear
        ? `url("${assetPath("/assets/about-floor-bg.png")}")` : "none" }}
    >
      <div className="global-ambient" aria-hidden="true">
        <div className="global-aurora" />
        <div className="global-rotating-glow" />
        <div className="contact-starfield global-site-starfield">
          {Array.from({ length: starCount }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
      </div>
      <StarTrails experienceRef={experienceRef} />
      <header className={`site-nav ${isTopVisible ? "is-top-visible" : ""}`}>
        <a className="hero-period" href="#top" aria-label="回到首页" onClick={(event) => jumpToSection(event, "#top")}>
          <EditableText copyId="hero.period">UI&UX Designer 2022-2026</EditableText>
        </a>
        <div className="nav-actions">
          <nav className="nav-links" aria-label="页面导航">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={(event) => jumpToSection(event, item.href)}>
                <EditableText copyId={`nav.${item.href}`}>{item.label}</EditableText>
              </a>
            ))}
          </nav>
          <button
            className="nav-contact"
            type="button"
            onClick={copyContact}
          >
            <Phone size={18} />
            <EditableText copyId="nav.contact">联系我</EditableText>
          </button>
        </div>
      </header>
      <div
        className={`copy-toast ${copyNotice ? "is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        {copyNotice}
      </div>
      <section
        className="hero"
        id="top"
        ref={topRef}
        onPointerMove={moveHeroLight}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty("--spot-x", "63%");
          event.currentTarget.style.setProperty("--spot-y", "49%");
        }}
      >
        <HeroBackground />
        <div className="hero-gradient" />
        <div className="hero-beam" />
        <div className="hero-noise" />
        <div className="hero-right-glow" aria-hidden="true" />
        <div className="contact-starfield hero-starfield" aria-hidden="true">
          {Array.from({ length: starCount }).map((_, index) => (
            <span key={index} />
          ))}
        </div>

        <div className="hero-content">
          <div className="hero-statement">
            <EditableText
              as="h1"
              className="hero-title"
              copyId="hero.title"
              onPointerMove={moveTitleLight}
            >
              {heroTitle}
            </EditableText>
            <p
              className="hero-lead"
              aria-label={currentDesignStatement}
            >
              {[...currentDesignStatement].map((char, index) => (
                <span
                  aria-hidden="true"
                  key={`${char}-${index}`}
                  style={{ "--char-index": index }}
                >
                  {char}
                </span>
              ))}
            </p>
          </div>
          <div className="hero-actions">
            <a className="primary-action" href="#projects">
              <EditableText copyId="hero.primaryAction">查看精选项目</EditableText>
              <ChevronRight size={18} />
            </a>
            <a className="ghost-action" href="#experience">
              <EditableText copyId="hero.secondaryAction">了解经历</EditableText>
            </a>
          </div>
        </div>
        <EditableText as="p" className="hero-vertical" copyId="hero.backgroundText" aria-hidden="true">
          PORTFOLIO
        </EditableText>
      </section>

      <section
        ref={experienceRef}
        className={`section experience-section ${isExperienceVisible ? "is-visible" : ""}`}
        id="experience"
      >
        <div className="personal-grid-bg" aria-hidden="true" />
        <div className="experience-aurora" aria-hidden="true" />
        <div className="contact-starfield experience-starfield" aria-hidden="true">
          {Array.from({ length: starCount }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
        <div className="container personal-layout">
          <div className="personal-left">
            <article
              className={`personal-card intro-card ${isIntroCompact ? "is-compact" : ""}`}
              ref={introCardRef}
            >
              <div className="intro-copy">
                <EditableText as="h2" copyId="intro.title" elementRef={introTitleRef}>
                  HI,I'M 孟肖依
                </EditableText>
                <p ref={introTextRef}>
                  <EditableText copyId="intro.copy" className="intro-main-text">
                    4 年 B 端产品体验设计经验，有较强的逻辑思维且能保持较高的审美水平。
                    个人优势为曾负责初级产品规划，对业务目标、需求分析和产品逻辑有深入理解，
                  </EditableText>
                  <EditableText copyId="intro.copyHighlight" className="intro-copy-highlight">
                    不只是关注界面，更关注设计如何解决业务问题。
                  </EditableText>
                </p>
                <strong ref={introRoleRef}>
                  <EditableText copyId="intro.roleFull" className="role-full">
                    UI、UX设计 &amp; 初级产品
                  </EditableText>
                  <EditableText copyId="intro.roleShort" className="role-short">
                    UI设计 &amp; 初级产品
                  </EditableText>
                </strong>
              </div>
              <div className="id-photo-card">
                <OptimizedImage src={assetPath("/assets/profile-id-photo.png")} alt="孟肖依证件照" />
              </div>
            </article>

            <article className="personal-card facts-card">
              <EditableText as="h3" copyId="facts.title">关于我</EditableText>
              <div className="facts-list">
                {personalTags.map((tag, index) => (
                  <EditableText as="span" copyId={`facts.tag.${index}`} key={tag}>
                    {tag}
                  </EditableText>
                ))}
              </div>
            </article>
          </div>

          <article className="personal-card career-card">
            <EditableText as="h3" copyId="career.title">工作经历</EditableText>
            <div className="career-timeline">
              <div className="career-line">
                <OptimizedImage src={assetPath("/assets/career-glow-arrow.png")} alt="" aria-hidden="true" />
              </div>
              <div className="career-list">
                {workExperiences.map((item, itemIndex) => (
                  <div className="career-item" key={`${item.period}-${item.company}`}>
                    <EditableText as="span" copyId={`career.${itemIndex}.period`}>
                      {item.period}
                    </EditableText>
                    <EditableText as="h4" copyId={`career.${itemIndex}.company`}>
                      {item.company}
                    </EditableText>
                    <p>
                      {item.details.map((detail, index) => (
                        <span className="career-detail" key={detail}>
                          {index > 0 && <i aria-hidden="true">|</i>}
                          <EditableText
                            copyId={`career.${itemIndex}.detail.${index}`}
                            className="career-detail-text"
                          >
                            {detail}
                          </EditableText>
                        </span>
                      ))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      </section>

      <section
        ref={projectsRef}
        className={`section projects-section ${isProjectsVisible ? "is-visible" : ""}`}
        id="projects"
      >
        <div className="project-glow-dock" aria-hidden="true" />
        <div className="contact-starfield project-starfield" aria-hidden="true">
          {Array.from({ length: starCount }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
        <div className="container project-showcase-container">
          <EditableText as="p" className="project-bg-word" copyId="projects.backgroundText">
            SELECTED WORK
          </EditableText>

          <nav className="project-tabs" aria-label="项目分类">
            {projectTabs.map((tab, tabIndex) => (
              <button
                type="button"
                className={tabIndex === activeProjectIndex ? "is-active" : ""}
                aria-pressed={tabIndex === activeProjectIndex}
                onClick={() => changeProject(tabIndex)}
                key={tab}
              >
                <EditableText as="span" copyId={`projects.tab.${projects[tabIndex].copyKey}`}>
                  {tab}
                </EditableText>
              </button>
            ))}
          </nav>

          <div className="project-showcase">
            <button
              className="showcase-arrow showcase-arrow-left"
              aria-label="上一个项目"
              onClick={() => changeProject(previousProjectIndex)}
            >
              <ChevronRight size={28} strokeWidth={2.2} />
            </button>

            <article className="project-peek project-peek-left" aria-label="上一个项目预览">
              <OptimizedImage src={previousProject.image} alt={`${previousProject.title}作品图片`} />
              <div>
                <EditableText as="span" copyId={`project.${previousProject.copyKey}.meta`}>
                  {previousProject.meta}
                </EditableText>
                <EditableText as="strong" copyId={`project.${previousProject.copyKey}.title`}>
                  {previousProject.title}
                </EditableText>
              </div>
            </article>

            <a
              className="project-hero-card"
              href={projectLink(activeProject)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`打开${activeProject.title}详情`}
              onPointerMove={moveProjectLight}
              onPointerLeave={resetProjectLight}
            >
              <OptimizedImage
                className="project-cover-image"
                key={activeProject.title}
                src={activeProject.image}
                alt={`${activeProject.title}作品封面`}
              />
            </a>

            <article className="project-peek project-peek-right" aria-label="下一个项目预览">
              <OptimizedImage src={nextProject.image} alt={`${nextProject.title}作品图片`} />
              <div>
                <EditableText as="span" copyId={`project.${nextProject.copyKey}.meta`}>
                  {nextProject.meta}
                </EditableText>
                <EditableText as="strong" copyId={`project.${nextProject.copyKey}.title`}>
                  {nextProject.title}
                </EditableText>
              </div>
            </article>

            <button
              className="showcase-arrow showcase-arrow-right"
              aria-label="下一个项目"
              onClick={() => changeProject(nextProjectIndex)}
            >
              <ChevronRight size={28} strokeWidth={2.2} />
            </button>
          </div>

          <div className="project-mobile-list" aria-label="项目作品列表">
            {projects.map((project) => (
              <a
                className="project-mobile-card"
                href={projectLink(project)}
                target="_blank"
                rel="noopener noreferrer"
                key={project.title}
              >
                <OptimizedImage src={project.image} alt={`${project.title}作品封面`} />
                <div>
                  <EditableText as="span" copyId={`project.${project.copyKey}.meta`}>
                    {project.meta}
                  </EditableText>
                  <EditableText as="strong" copyId={`project.${project.copyKey}.title`}>
                    {project.title}
                  </EditableText>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section
        ref={contactRef}
        className={`contact-section ${isContactVisible ? "is-visible" : ""}`}
        id="contact"
      >
        <OptimizedImage className="contact-bg-image" src={assetPath("/assets/contact-ending-bg.png")} alt="" aria-hidden="true" />
        <div className="contact-starfield" aria-hidden="true">
          {Array.from({ length: starCount }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
        <div className="container contact-layout">
          <div className="contact-thanks">
            <OptimizedImage className="contact-thanks-line" src={assetPath("/assets/contact-thanks-line.png")} alt="" aria-hidden="true" />
            <EditableText
              as="h2"
              className="hero-title contact-thanks-title"
              copyId="contact.title"
              onPointerMove={moveTitleLight}
            >
              感谢观看
            </EditableText>
          </div>
          <div className="contact-panel">
            <OptimizedImage className="contact-qr" src={assetPath("/assets/contact-wechat-qr.png")} alt="微信二维码" />
            <div className="contact-info">
              <div className="contact-row">
                <Phone size={18} />
                <EditableText as="span" copyId="contact.phoneLabel">电话</EditableText>
                <EditableText as="em" copyId="contact.phoneDisplay">{contactPhoneDisplay}</EditableText>
                <div className="contact-copy-wrap">
                  <button
                    type="button"
                    aria-label="复制手机号"
                    onClick={() => copyValue(contactValue)}
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>
              <div className="contact-row">
                <MessageCircle size={18} />
                <EditableText as="span" copyId="contact.wechatLabel">微信</EditableText>
                <EditableText as="em" copyId="contact.wechatDisplay">{contactPhoneDisplay}</EditableText>
                <div className="contact-copy-wrap">
                  <button
                    type="button"
                    aria-label="复制微信号"
                    onClick={() => copyValue(contactValue)}
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>
              <div className="contact-row">
                <Mail size={18} />
                <EditableText as="span" copyId="contact.emailLabel">邮箱</EditableText>
                <EditableText as="em" copyId="contact.email">{contactEmail}</EditableText>
                <div className="contact-copy-wrap">
                  <button
                    type="button"
                    aria-label="复制邮箱"
                    onClick={() => copyValue(contactEmail)}
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </main>
    </EditableCopyContext.Provider>
  );
}

// Mount only nearby tiles; fixed aspect ratios preserve scroll position when unloading.
function PortfolioTile({ tile, alt, first }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(first);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    }, { rootMargin: "900px 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="portfolio-tile" style={{ aspectRatio: `${tile.width} / ${tile.height}` }}>
      {visible && <img src={assetPath(tile.src)}
        srcSet={`${assetPath(tile.small)} ${tile.smallWidth}w, ${assetPath(tile.src)} ${tile.width}w`}
        sizes="(max-width: 1200px) 90vw, 1080px"
        width={tile.width} height={tile.height} alt={alt}
        decoding="async" fetchPriority={first ? "high" : "auto"}
        draggable={false} onDragStart={(event) => event.preventDefault()} />}
    </div>
  );
}

function SegmentedPortfolioGallery({ project }) {
  return (
    <div className="portfolio-detail-pages portfolio-long-pages"
      onContextMenu={(event) => event.preventDefault()}>
      {project.gallery.map((page, pageIndex) => (
        <figure className="portfolio-long-page" key={pageIndex}
          aria-label={`${project.detailTitle}作品集第${pageIndex + 1}页`}>
          {page.segments.map((tile, tileIndex) => (
            <PortfolioTile key={tile.src} tile={tile} first={pageIndex === 0 && tileIndex === 0}
              alt={`${project.detailTitle}作品集第${pageIndex + 1}页，第${tileIndex + 1}部分`} />
          ))}
        </figure>
      ))}
    </div>
  );
}


function PortfolioPageFrame({ src, title, index }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(index === 0);
  useEffect(() => watchPortfolioFrame(ref.current, setVisible), []);
  const metadata = imageMetadata[src];
  return (
    <figure ref={ref} className="portfolio-detail-page-frame">
      {visible && <img
        src={src}
        srcSet={metadata?.small ? `${assetPath(metadata.small)} ${metadata.smallWidth}w, ${src} ${metadata.width}w` : undefined}
        sizes={metadata?.small ? "(max-width: 900px) 94vw, 1500px" : undefined}
        width={metadata?.width} height={metadata?.height}
        alt={`${title}作品集第${index + 1}页`}
        loading="eager" decoding="async"
        fetchPriority={index === 0 ? "high" : "auto"}
        draggable={false} onContextMenu={(event) => event.preventDefault()}
      />}
    </figure>
  );
}

function PortfolioDetailPage({ project, copyNotice, onContactClick }) {
  return (
    <main className="portfolio-detail-page">
      <div className="global-ambient" aria-hidden="true">
        <div className="global-aurora" />
        <div className="global-rotating-glow" />
        <div className="contact-starfield global-site-starfield">
          {Array.from({ length: starCount }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
      </div>

      <button
        className="portfolio-detail-contact"
        type="button"
        onClick={onContactClick}
      >
        <Phone size={18} />
        联系我
      </button>

      <div
        className={`copy-toast copy-toast-center ${copyNotice ? "is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        {copyNotice}
      </div>

      <header className="portfolio-detail-heading">
        <span>{project.meta}</span>
        <h1>{project.detailTitle || project.title}</h1>
      </header>

      {project.segmented ? <SegmentedPortfolioGallery project={project} /> : (
      <div className="portfolio-detail-pages">
        {project.gallery.map((page, index) => (
          <PortfolioPageFrame key={page} src={page} title={project.title} index={index} />
        ))}
      </div>
      )}
    </main>
  );
}

export default App;
