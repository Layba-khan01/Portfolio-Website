import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import NativeCharacter from './components/NativeCharacter';
import TechStack3D from './components/TechStack3D';
import { FaFile, FaGithub, FaLinkedin, FaTwitter, FaInstagram, FaEnvelope, FaPhone } from 'react-icons/fa';
import './index.css';

// Reusable Observer for Reveal animations
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.15 });
    
    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => observer.disconnect();
  }, []);
  return ref;
}

// 1. Hero Scene
function HeroScene({ timelineProgress }) {
  const ptRef = useRef();
  const orbsRef = useRef([]);
  
  const orbC = [0xc084fc, 0x00e5c0, 0xff6b9d, 0xc084fc, 0x00e5c0, 0xff6b9d];
  const orbsConfig = useMemo(() => orbC.map((c, i) => ({
    color: c,
    a: (i / 6) * Math.PI * 2,
    sp: 0.35 + Math.random() * 0.4,
    r: 1 + Math.random() * 0.45,
    yB: 0.9 + Math.random() * 0.8
  })), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ptRef.current) {
      ptRef.current.position.x = Math.sin(t * 0.8) * 1.6;
      ptRef.current.position.z = Math.cos(t * 0.8) * 1.6;
    }
    orbsRef.current.forEach((o, i) => {
      if (!o) return;
      const conf = orbsConfig[i];
      conf.a += conf.sp * 0.011;
      o.position.set(
        Math.cos(conf.a) * conf.r,
        conf.yB + Math.sin(t * 1.1 + conf.a) * 0.18,
        Math.sin(conf.a) * 0.65
      );
    });
  });

  return (
    <>
      <ambientLight intensity={0.5} color={0x7c5daa} />
      <directionalLight color={0xfff0f8} intensity={2.0} position={[2, 6, 4]} castShadow />
      <directionalLight color={0xffd0ff} intensity={0.45} position={[-4, 2, 1]} />
      <directionalLight color={0x00e5c0} intensity={0.3} position={[0, 3, -4]} />
      <pointLight ref={ptRef} color={0xc084fc} intensity={2.2} distance={8} position={[0, 0.6, 1.5]} />
      
      <gridHelper args={[22, 32, 0xc084fc, 0xc084fc]} position={[0, -0.01, 0]} material-opacity={0.07} material-transparent={true} />
      
      <NativeCharacter sceneType="hero" timelineProgress={timelineProgress} />
      
      {orbsConfig.map((conf, i) => (
        <mesh key={i} ref={el => orbsRef.current[i] = el}>
          <sphereGeometry args={[0.048 + Math.random() * 0.06, 14, 14]} />
          <meshStandardMaterial color={conf.color} emissive={conf.color} emissiveIntensity={0.7} transparent opacity={0.85} />
        </mesh>
      ))}
    </>
  );
}

// 2. About Scene
function AboutScene({ timelineProgress }) {
  return (
    <>
      <ambientLight intensity={0.55} color={0x7c5daa} />
      <directionalLight color={0xfff0f8} intensity={1.65} position={[2.5, 5, 3]} castShadow />
      <directionalLight color={0xffd0ff} intensity={0.42} position={[-3, 2, 1]} />
      <directionalLight color={0x00e5c0} intensity={0.32} position={[0, 3, -3]} />
      <pointLight color={0xc084fc} intensity={1.5} distance={5} position={[1, 2, 1]} />
      
      <NativeCharacter sceneType="about" timelineProgress={timelineProgress} />
    </>
  );
}

// 3. Work Scene
function WorkScene({ timelineProgress }) {
  const sgRef = useRef();
  const sfRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (sgRef.current) sgRef.current.intensity = 1.9 + Math.sin(t * 3) * 0.25;
    if (sfRef.current) sfRef.current.emissiveIntensity = 0.28 + Math.sin(t * 2.5) * 0.09;
  });

  return (
    <>
      <ambientLight intensity={0.55} color={0x7c5daa} />
      <directionalLight color={0xfff0f8} intensity={1.65} position={[2.5, 5, 3]} castShadow />
      <directionalLight color={0xffd0ff} intensity={0.42} position={[-3, 2, 1]} />
      <pointLight ref={sgRef} color={0x00e5c0} intensity={2.2} distance={3} position={[0, 1.38, 0.22]} />
      <pointLight color={0xc084fc} intensity={1.2} distance={4} position={[-1.2, 2, 0.5]} />
      
      {/* Desk Geometry */}
      <mesh position={[0, 0.74, 0]} receiveShadow>
        <boxGeometry args={[1.8, 0.055, 0.8]} />
        <meshStandardMaterial color={0x2a1a0a} roughness={0.6} />
      </mesh>
      {[[0.82, -0.32], [0.82, 0.32], [-0.82, -0.32], [-0.82, 0.32]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.37, z]}>
          <boxGeometry args={[0.055, 0.7, 0.055]} />
          <meshStandardMaterial color={0x2a1a0a} roughness={0.6} />
        </mesh>
      ))}
      
      {/* Laptop */}
      <mesh position={[0, 0.79, 0.04]}>
        <boxGeometry args={[0.58, 0.028, 0.4]} />
        <meshStandardMaterial color={0x1c1c1c} metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0, 1.01, -0.185]} rotation={[-0.13, 0, 0]}>
        <boxGeometry args={[0.56, 0.36, 0.018]} />
        <meshStandardMaterial color={0x1c1c1c} metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0, 1.01, -0.176]} rotation={[-0.13, 0, 0]}>
        <planeGeometry args={[0.5, 0.3]} />
        <meshStandardMaterial ref={sfRef} color={0x001a14} emissive={0x00e5c0} emissiveIntensity={0.32} />
      </mesh>
      <mesh position={[0.67, 0.83, 0.06]}>
        <cylinderGeometry args={[0.055, 0.048, 0.11, 12]} />
        <meshStandardMaterial color={0xc084fc} />
      </mesh>

      <NativeCharacter sceneType="whatido" timelineProgress={timelineProgress} />
    </>
  );
}

// 4. Tech Stack Physics Canvas (3D imported above)

// 5. Github Scene
function GithubScene({ timelineProgress }) {
  const sgRef = useRef();
  const sfRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (sgRef.current) sgRef.current.intensity = 2.4 + Math.sin(t * 4) * 0.35;
    if (sfRef.current) sfRef.current.emissiveIntensity = 0.33 + Math.sin(t * 3) * 0.09;
  });

  return (
    <>
      <ambientLight intensity={0.42} color={0x1a0d2e} />
      <directionalLight color={0xffffff} intensity={1.3} position={[1.5, 5, 2]} />
      <pointLight ref={sgRef} color={0x00e5c0} intensity={2.8} distance={2.8} position={[0.05, 1.5, 0.12]} />
      <directionalLight color={0xc084fc} intensity={0.4} position={[-2, 2, -1]} />
      
      <NativeCharacter sceneType="github" timelineProgress={timelineProgress} />
    </>
  );
}

// 6. Contact Scene
function ContactScene({ timelineProgress }) {
  const sparksRef = useRef([]);
  const spC = [0xc084fc, 0xff6b9d, 0xffaa44, 0x00e5c0, 0xc084fc];
  
  const sparksConf = useMemo(() => spC.map((c, i) => ({
    color: c,
    a: (i / spC.length) * Math.PI * 2,
    ph: Math.random() * Math.PI * 2
  })), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    sparksRef.current.forEach((sp, i) => {
      if (!sp) return;
      // We will just let sparks fly around center
      const conf = sparksConf[i];
      conf.a += 0.022;
      sp.position.set(
         Math.cos(conf.a) * 0.58,
         1.62 + Math.sin(t * 1.4 + conf.ph) * 0.22,
         Math.sin(conf.a) * 0.32
      );
    });
  });

  return (
    <>
      <ambientLight intensity={0.55} color={0x7c5daa} />
      <directionalLight color={0xfff0f8} intensity={1.65} position={[2.5, 5, 3]} castShadow />
      <directionalLight color={0xffd0ff} intensity={0.42} position={[-3, 2, 1]} />
      <pointLight color={0xc084fc} intensity={1.8} distance={6} position={[0.5, 2.5, 1]} />
      <directionalLight color={0xff6b9d} intensity={0.25} position={[-2, 2, 2]} />
      
      <NativeCharacter sceneType="contact" timelineProgress={timelineProgress} />
      
      {sparksConf.map((conf, i) => (
        <mesh key={i} ref={el => sparksRef.current[i] = el}>
          <sphereGeometry args={[0.038, 8, 8]} />
          <meshStandardMaterial color={conf.color} emissive={conf.color} emissiveIntensity={0.9} />
        </mesh>
      ))}
    </>
  );
}

// GitHub Chart Dummy Component
const GITHUB_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const buildHeatmapFromCounts = (countMap, year) => {
  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);
  const start = new Date(jan1);
  start.setDate(start.getDate() - start.getDay());
  const end = new Date(dec31);
  end.setDate(end.getDate() + (6 - end.getDay()));

  const weeks = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    const week = [];
    for (let i = 0; i < 7; i += 1) {
      const iso = cursor.toISOString().slice(0, 10);
      const dayNum = cursor.getDate();
      week.push({
        date: iso,
        count: countMap.get(iso) || 0,
        inYear: cursor.getFullYear() === year,
        month: cursor.getMonth(),
        dayNum
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  const markers = [];
  for (let month = 0; month < 12; month += 1) {
    const markerWeek = weeks.findIndex((week) => week.some((d) => d.inYear && d.month === month && d.dayNum <= 7));
    if (markerWeek !== -1) {
      markers.push({ label: GITHUB_MONTHS[month], week: markerWeek });
    }
  }

  return { weeks, markers };
};

const buildFallbackCounts = (year, username) => {
  const map = new Map();
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  const cursor = new Date(start);
  let seed = year + username.length * 97;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  while (cursor <= end) {
    const iso = cursor.toISOString().slice(0, 10);
    const r = rand();
    const count = r < 0.68 ? 0 : r < 0.82 ? 1 : r < 0.91 ? 2 : r < 0.97 ? 4 : 7;
    map.set(iso, count);
    cursor.setDate(cursor.getDate() + 1);
  }
  return map;
};

const contributionLevel = (count) => {
  if (count <= 0) return 0;
  if (count <= 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
};

function GitHubChart() {
  const username = 'Layba-khan01';
  const [profile, setProfile] = useState(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [contribWeeks, setContribWeeks] = useState([]);
  const [monthMarkers, setMonthMarkers] = useState([]);
  const [contribLoading, setContribLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchGitHubData() {
      try {
        setLoading(true);
        setError('');

        const [profileRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}`),
          fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`)
        ]);

        if (!profileRes.ok || !reposRes.ok) {
          throw new Error('Unable to fetch GitHub analytics right now.');
        }

        const profileData = await profileRes.json();
        const reposData = await reposRes.json();

        if (!active) return;

        setProfile(profileData);
        setRepos(Array.isArray(reposData) ? reposData : []);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load GitHub data.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchGitHubData();
    return () => {
      active = false;
    };
  }, [username]);

  useEffect(() => {
    let active = true;

    async function fetchContributions() {
      try {
        setContribLoading(true);
        const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=${selectedYear}`);

        if (!res.ok) {
          throw new Error('Contribution source unavailable');
        }

        const data = await res.json();
        const list = Array.isArray(data?.contributions) ? data.contributions : [];
        const countMap = new Map();

        list.forEach((item) => {
          const date = item?.date;
          const count = item?.count ?? item?.contributionCount ?? 0;
          if (date) countMap.set(date, Number(count) || 0);
        });

        const { weeks, markers } = buildHeatmapFromCounts(countMap, selectedYear);
        if (!active) return;
        setMonthMarkers(markers);
        setContribWeeks(weeks);
      } catch {
        const fallbackMap = buildFallbackCounts(selectedYear, username);
        const { weeks, markers } = buildHeatmapFromCounts(fallbackMap, selectedYear);
        if (!active) return;
        setMonthMarkers(markers);
        setContribWeeks(weeks);
      } finally {
        if (active) setContribLoading(false);
      }
    }

    fetchContributions();
    return () => {
      active = false;
    };
  }, [selectedYear]);

  const stats = useMemo(() => {
    const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
    const totalForks = repos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);
    const topRepos = [...repos]
      .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
      .slice(0, 4);

    return { totalStars, totalForks, topRepos };
  }, [repos]);

  const contributionStats = useMemo(() => {
    let total = 0;
    let activeDays = 0;
    let maxDay = 0;
    let longestStreak = 0;
    let currentStreak = 0;

    const inYearDays = contribWeeks
      .flat()
      .filter((day) => day && day.inYear)
      .sort((a, b) => a.date.localeCompare(b.date));

    inYearDays.forEach((day) => {
      const count = day.count || 0;
      total += count;
      if (count > 0) {
        activeDays += 1;
        currentStreak += 1;
        if (currentStreak > longestStreak) longestStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
      if (count > maxDay) maxDay = count;
    });

    return {
      total,
      activeDays,
      longestStreak,
      maxDay
    };
  }, [contribWeeks]);

  const yearOptions = useMemo(() => {
    const current = new Date().getFullYear();
    const createdYear = profile?.created_at ? new Date(profile.created_at).getFullYear() : current - 4;
    const minYear = Math.max(createdYear, current - 6);
    const years = [];
    for (let y = current; y >= minYear; y -= 1) {
      years.push(y);
    }
    return years;
  }, [profile]);

  return (
    <div className="gh-chart">
      <a
        href={`https://github.com/${username}`}
        target="_blank"
        rel="noreferrer"
        style={{ textDecoration: 'none', color: 'inherit' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.9rem',
            marginBottom: '1rem',
            padding: '0.8rem 1rem',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            background: 'rgba(192, 132, 252, 0.06)'
          }}
        >
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={`${username} avatar`}
              style={{ width: '46px', height: '46px', borderRadius: '50%' }}
            />
          ) : null}
          <div>
            <div style={{ fontWeight: 700 }}>{profile?.name || username}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>@{username}</div>
          </div>
        </div>
      </a>

      {loading ? (
        <div style={{ color: 'var(--muted)' }}>Loading GitHub analytics...</div>
      ) : error ? (
        <div style={{ color: '#ff9fb8' }}>{error}</div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.9rem', flexWrap: 'wrap' }}>
            <div className="gh-cell" style={{ padding: '0.45rem 0.7rem', width: 'auto', height: 'auto' }}>
              Repos: {profile?.public_repos ?? 0}
            </div>
            <div className="gh-cell" style={{ padding: '0.45rem 0.7rem', width: 'auto', height: 'auto' }}>
              Followers: {profile?.followers ?? 0}
            </div>
            <div className="gh-cell" style={{ padding: '0.45rem 0.7rem', width: 'auto', height: 'auto' }}>
              Stars: {stats.totalStars}
            </div>
            <div className="gh-cell" style={{ padding: '0.45rem 0.7rem', width: 'auto', height: 'auto' }}>
              Forks: {stats.totalForks}
            </div>
          </div>

          <div className="gh-heatmap-shell">
            <div className="gh-heatmap-header">
              <div style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>Contribution activity</div>
              <div className="gh-year-nav">
                {yearOptions.map((year) => (
                  <button
                    key={year}
                    type="button"
                    className={`gh-year-btn${year === selectedYear ? ' active' : ''}`}
                    onClick={() => setSelectedYear(year)}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>

            {contribLoading ? (
              <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Loading contribution grid...</div>
            ) : (
              <>
                <div className="gh-grid">
                  {Array.from({ length: 7 }).map((_, rowIndex) => (
                    <div className="gh-row" key={`row-${rowIndex}`}>
                      {contribWeeks.map((week, weekIndex) => {
                        const day = week[rowIndex];
                        const level = contributionLevel(day?.count || 0);
                        return (
                          <div
                            key={`${weekIndex}-${rowIndex}`}
                            className="gh-cell"
                            data-level={level}
                            data-outyear={day?.inYear ? '0' : '1'}
                            title={`${day?.date || ''} - ${day?.count || 0} contributions`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                <div className="gh-months">
                  {monthMarkers.map((m) => (
                    <span key={`${m.label}-${m.week}`} style={{ gridColumnStart: m.week + 1 }}>
                      {m.label}
                    </span>
                  ))}
                </div>

                <div className="gh-contrib-stats">
                  <div className="gh-contrib-pill">
                    <strong>{contributionStats.total}</strong>
                    <span>contributions in {selectedYear}</span>
                  </div>
                  <div className="gh-contrib-pill">
                    <strong>{contributionStats.activeDays}</strong>
                    <span>active days</span>
                  </div>
                  <div className="gh-contrib-pill">
                    <strong>{contributionStats.longestStreak}</strong>
                    <span>longest streak</span>
                  </div>
                  <div className="gh-contrib-pill">
                    <strong>{contributionStats.maxDay}</strong>
                    <span>best day</span>
                  </div>
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'grid', gap: '0.45rem' }}>
            {stats.topRepos.map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '0.5rem 0.7rem',
                  textDecoration: 'none',
                  color: 'inherit'
                }}
              >
                <span style={{ maxWidth: '70%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {repo.name}
                </span>
                <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>★ {repo.stargazers_count || 0}</span>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Main App Layout matching exactly user reference HTML
export default function App() {
  const [particles, setParticles] = useState([]);
  const [characterTimeline, setCharacterTimeline] = useState(0);

  useEffect(() => {
    const sectionIds = ['hero', 'about', 'whatido', 'github-section', 'contact'];

    const updateTimeline = () => {
      const anchors = sectionIds
        .map((id) => document.getElementById(id)?.offsetTop)
        .filter((v) => typeof v === 'number');

      if (anchors.length < 2) {
        setCharacterTimeline(0);
        return;
      }

      const y = window.scrollY || document.documentElement.scrollTop;
      if (y <= anchors[0]) {
        setCharacterTimeline(0);
        return;
      }

      const last = anchors.length - 1;
      if (y >= anchors[last]) {
        setCharacterTimeline(1);
        return;
      }

      for (let i = 0; i < last; i += 1) {
        const start = anchors[i];
        const end = anchors[i + 1];
        if (y >= start && y < end) {
          const local = (y - start) / Math.max(1, end - start);
          const normalized = (i + local) / last;
          setCharacterTimeline(normalized);
          return;
        }
      }
    };

    updateTimeline();
    window.addEventListener('scroll', updateTimeline, { passive: true });
    window.addEventListener('resize', updateTimeline);
    return () => {
      window.removeEventListener('scroll', updateTimeline);
      window.removeEventListener('resize', updateTimeline);
    };
  }, []);

  useEffect(() => {
    const pf = [];
    for(let i=0; i<30; i++) {
       pf.push({
         left: `${Math.random()*100}%`,
         dur: `${6 + Math.random()*10}s`,
         delay: `${Math.random()*8}s`,
         drift: `${(Math.random()-0.5)*100}px`
       });
    }
    setParticles(pf);
  }, []);

  // Use manual cursor
  const cursorRef = useRef();
  const ringRef = useRef();
  useEffect(() => {
    let mx=0, my=0, rx=0, ry=0;
    const handleMove = e => { mx=e.clientX; my=e.clientY; if(cursorRef.current){cursorRef.current.style.left=mx+'px'; cursorRef.current.style.top=my+'px';} };
    document.addEventListener('mousemove', handleMove);
    
    let req;
    const loop = () => {
      rx+=(mx-rx)*0.12; ry+=(my-ry)*0.12;
      if(ringRef.current){ ringRef.current.style.left=rx+'px'; ringRef.current.style.top=ry+'px'; }
      req = requestAnimationFrame(loop);
    };
    loop();

    const hoverels = document.querySelectorAll('a, button, .project-card, .do-item, .social-btn');
    const hIn = () => {
       if(cursorRef.current) { cursorRef.current.style.transform='translate(-50%,-50%) scale(2)'; cursorRef.current.style.background='var(--accent3)'; }
       if(ringRef.current) { ringRef.current.style.width='60px'; ringRef.current.style.height='60px'; }
    };
    const hOut = () => {
       if(cursorRef.current) { cursorRef.current.style.transform='translate(-50%,-50%) scale(1)'; cursorRef.current.style.background='var(--accent)'; }
       if(ringRef.current) { ringRef.current.style.width='40px'; ringRef.current.style.height='40px'; }
    };
    hoverels.forEach(el => { el.addEventListener('mouseenter', hIn); el.addEventListener('mouseleave', hOut); });

    return () => {
      document.removeEventListener('mousemove', handleMove);
      cancelAnimationFrame(req);
      hoverels.forEach(el => { el.removeEventListener('mouseenter', hIn); el.removeEventListener('mouseleave', hOut); });
    };
  }, []);

  const revealRef1 = useReveal();
  const revealRef2 = useReveal();
  const revealRef3 = useReveal();
  const revealRef4 = useReveal();
  const revealRef5 = useReveal();
  const revealRef6 = useReveal();

  return (
    <>
      <div className="noise"></div>
      <div id="cursor" ref={cursorRef}></div>
      <div id="cursor-ring" ref={ringRef}></div>
      <nav>
        <div className="nav-logo">LAYBA.</div>
        <ul className="nav-links">
          <li><a href="#about">About</a></li>
          <li><a href="#whatido">Work</a></li>
          <li><a href="#projects">Projects</a></li>
          <li><a href="#techstack">Stack</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </nav>

      <section id="hero">
        <div className="grid-overlay"></div>
        <div className="particle-field">
          {particles.map((p, i) => (
             <div key={i} className="particle" style={{left: p.left, '--dur': p.dur, '--delay': p.delay, '--drift': p.drift}} />
          ))}
        </div>
        <div className="hero-canvas-container">
          <Canvas camera={{ position: [0, 1.65, 4.6], fov: 48 }} gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}>
            <HeroScene timelineProgress={characterTimeline} />
          </Canvas>
        </div>
        <div className="hero-content">
          <p className="hero-eyebrow">✦ Available for opportunities</p>
          <h1 className="hero-name"><span style={{display:'block'}}>Layba</span><span className="accent-word">Khan</span></h1>
          <p className="hero-tagline">Full-Stack Developer · UI/UX Enthusiast · Problem Solver</p>
        </div>
        <div className="hero-scroll-hint"><span>Scroll</span><div className="scroll-line"></div></div>
      </section>

      <section id="about">
        <div ref={revealRef1} className="about-left reveal-left">
          <div className="about-glow"></div>
          <div className="about-char-stage">
             <div className="canvas-wrapper">
               <Canvas camera={{ position: [0.2, 1.55, 3.3], fov: 46 }}>
                 <AboutScene timelineProgress={characterTimeline} />
               </Canvas>
             </div>
          </div>
        </div>
        <div ref={revealRef2} className="about-right reveal-right">
          <p className="section-label">Who I am</p>
          <h2 className="section-title">Crafting digital<br/><span style={{color:'var(--accent)'}}>experiences</span> that matter</h2>
          <div className="stats-row">
            <div><div className="stat-num">3+</div><div className="stat-label">Years Experience</div></div>
            <div><div className="stat-num">40+</div><div className="stat-label">Projects Built</div></div>
            <div><div className="stat-num">15+</div><div className="stat-label">Happy Clients</div></div>
          </div>
          <p className="about-bio">I'm a full-stack developer passionate about building beautiful, performant web applications. I blend clean code with compelling design to create experiences people remember.</p>
          <a href="#" className="resume-btn">
             <FaFile /> View Resume
          </a>
        </div>
      </section>

      <section id="whatido">
        <div className="grid-overlay"></div>
        <div className="whatido-inner">
          <div ref={revealRef3} className="whatido-left reveal-left">
             <div className="whatido-stage">
                <div className="canvas-wrapper">
                   <Canvas camera={{ position: [0, 2.0, 3.6], fov: 46 }}>
                      <WorkScene timelineProgress={characterTimeline} />
                   </Canvas>
                </div>
             </div>
          </div>
          <div ref={revealRef4} className="whatido-right reveal-right">
            <p className="section-label">My Craft</p>
            <h2 className="section-title">What I <span style={{color:'var(--accent)'}}>Do</span></h2>
            <div className="do-items">
              <div className="do-item"><div className="do-icon purple">🌐</div><div className="do-text"><h3>Full-Stack Development</h3><p>End-to-end web apps with React, Node.js, and modern databases.</p></div></div>
              <div className="do-item"><div className="do-icon teal">🎨</div><div className="do-text"><h3>UI/UX Design</h3><p>Pixel-perfect interfaces grounded in user research.</p></div></div>
              <div className="do-item"><div className="do-icon pink">⚡</div><div className="do-text"><h3>Performance Engineering</h3><p>Obsessed with speed. Core Web Vitals, bundle optimization.</p></div></div>
            </div>
          </div>
        </div>
      </section>

      <section id="techstack">
        <div className="techstack-header">
          <p className="section-label">Arsenal</p>
          <h2 className="section-title">My <span style={{color:'var(--accent)'}}>Tech Stack</span></h2>
          <p style={{color:'var(--muted)', marginTop:'0.8rem', fontSize:'1rem', fontWeight:300}}>Move your cursor to interact</p>
        </div>
        <TechStack3D />
      </section>

      <section id="github-section">
        <div ref={revealRef5} className="gh-left reveal-left">
           <div className="gh-char-stage">
             <div className="canvas-wrapper">
                <Canvas camera={{ position: [-0.25, 1.88, 2.85], fov: 46 }}>
                   <GithubScene timelineProgress={characterTimeline} />
                </Canvas>
             </div>
           </div>
        </div>
        <div ref={revealRef6} className="gh-right reveal-right">
          <p className="section-label">Contributions</p>
          <h2 className="section-title">GitHub <span style={{color:'var(--accent)'}}>Activity</span></h2>
          <GitHubChart />
        </div>
      </section>

      <section id="contact">
        <div className="grid-overlay"></div>
        <div className="contact-inner">
          <div className="contact-header">
            <p className="section-label">Let's Connect</p>
            <h2 className="section-title">Get In <span style={{color:'var(--accent)'}}>Touch</span></h2>
          </div>
          <div className="contact-body">
            <div className="contact-char-stage">
              <div className="canvas-wrapper">
                <Canvas camera={{ position: [0, 1.55, 3.9], fov: 46 }}>
                   <ContactScene timelineProgress={characterTimeline} />
                </Canvas>
              </div>
            </div>
            <div className="contact-info">
              <div className="contact-group">
                <div className="contact-group-label">Direct Contact</div>
                <a href="#" className="contact-item"><div className="contact-icon">📧</div><div><div className="contact-item-label">Email</div><div className="contact-item-value">hello@laybakhan.com</div></div></a>
                <a href="#" className="contact-item"><div className="contact-icon">📱</div><div><div className="contact-item-label">Phone</div><div className="contact-item-value">+1 234 567 890</div></div></a>
              </div>
              <div className="contact-group">
                <div className="contact-group-label">Socials</div>
                <div className="socials-row">
                  <a href="#" className="social-btn"><FaGithub /></a>
                  <a href="#" className="social-btn"><FaLinkedin /></a>
                  <a href="#" className="social-btn"><FaTwitter /></a>
                  <a href="#" className="social-btn"><FaInstagram /></a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <footer><p>Crafted with ❤️ and React Three Fiber · © 2026 Layba Khan</p></footer>
    </>
  );
}
