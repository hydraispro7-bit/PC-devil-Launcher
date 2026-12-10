import React, { useState, useEffect, useRef } from 'react';
import * as skinview3d from 'skinview3d';
import {
  Home, Users, Gamepad2, Box, Info, Settings, Play, Edit3, Plus,
  Copy, Share2, Search, Minus, Square, X, Shield, Cpu, HardDrive, ExternalLink
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [username, setUsername] = useState('TheDevilOP');
  const [accountType, setAccountType] = useState('local');
  const [msAuth, setMsAuth] = useState(null);

  // Instance & PC Backend States
  const [instances, setInstances] = useState([
    { id: 1, name: 'Minecraft 1.21.11', version: '1.21.11', loader: 'Fabric', icon: '🔥' },
    { id: 2, name: 'PvP Optimization 1.21.4', version: '1.21.4', loader: 'NeoForge', icon: '⚔️' }
  ]);
  const [selectedInstance, setSelectedInstance] = useState(instances[0]);
  const [ram, setRam] = useState(4096);
  const [javaList, setJavaList] = useState([{ name: 'Java 21 (JDK 21)', path: 'javaw' }]);
  const [selectedJava, setSelectedJava] = useState('Java 21');
  const [selectedJavaPath, setSelectedJavaPath] = useState('javaw');
  const [launchStatus, setLaunchStatus] = useState('');
  const [friendsSubTab, setFriendsSubTab] = useState('FRIENDS');
  const [showNewInstanceModal, setShowNewInstanceModal] = useState(false);

  const skinCanvasRef = useRef(null);

  // Initialize 3D Skin Viewer on Home Screen
  useEffect(() => {
    if (activeTab !== 'home' || !skinCanvasRef.current) return;
    const viewer = new skinview3d.SkinViewer({
      canvas: skinCanvasRef.current,
      width: 220,
      height: 290,
      skin: `https://minotar.net/skin/${username}`
    });
    viewer.animation = new skinview3d.WalkingAnimation();
    viewer.animation.speed = 0.6;
    viewer.zoom = 0.88;
    return () => viewer.dispose();
  }, [activeTab, username]);

  // Detect Windows JDKs on mount
  useEffect(() => {
    if (window.launcherAPI) {
      window.launcherAPI.detectJava().then((list) => {
        if (list?.length) {
          setJavaList(list);
          setSelectedJava(list[0].name);
          setSelectedJavaPath(list[0].path);
        }
      });
      window.launcherAPI.onLaunchProgress((data) => {
        setLaunchStatus(`Downloading ${data.type}: ${data.percent}%`);
      });
    }
  }, []);

  const handleLaunch = async () => {
    setLaunchStatus('Initializing JVM...');
    if (!window.launcherAPI) {
      setTimeout(() => setLaunchStatus('Running in Browser Preview Mode'), 1200);
      return;
    }
    const res = await window.launcherAPI.launchGame({
      username,
      accountType,
      msAuth,
      version: selectedInstance.version,
      loader: selectedInstance.loader,
      ram,
      javaPath: selectedJavaPath
    });
    setLaunchStatus(res.success ? 'Minecraft Launched!' : `Error: ${res.error}`);
  };

  const handleMicrosoftLogin = async () => {
    if (!window.launcherAPI) return;
    const res = await window.launcherAPI.loginMicrosoft();
    if (res.success) {
      setMsAuth(res.profile);
      setUsername(res.profile.name);
      setAccountType('microsoft');
    }
  };

  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'friends', icon: Users, label: 'Friends' },
    { id: 'controls', icon: Gamepad2, label: 'Controls' },
    { id: 'mods', icon: Box, label: 'Mods' },
    { id: 'about', icon: Info, label: 'About' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <div className="h-screen w-screen flex flex-col justify-between p-4 relative select-none">
      {/* TOP HEADER */}
      <header className="drag-region flex items-center justify-between px-3 py-2 glass-card rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg crimson-gradient flex items-center justify-center font-black text-sm shadow-crimsonGlow">
            D
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold tracking-wider text-sm text-white">
              DEVIL LAUNCHER PRO
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full crimson-gradient uppercase tracking-widest shadow-crimsonGlow">
              CRIMSON EDITION
            </span>
          </div>
        </div>

        {/* Social Links, Active Account & Window Controls */}
        <div className="no-drag flex items-center gap-3">
          <a href="https://youtube.com" target="_blank" rel="noreferrer"
             className="text-xs px-3 py-1 rounded-full bg-white/5 hover:bg-crimsonBright/20 border border-crimsonBright/30 transition">
            YouTube
          </a>
          <a href="https://discord.com" target="_blank" rel="noreferrer"
             className="text-xs px-3 py-1 rounded-full bg-white/5 hover:bg-crimsonBright/20 border border-crimsonBright/30 transition">
            Discord
          </a>

          <button
            onClick={handleMicrosoftLogin}
            className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#19090D] border border-crimsonBright/50 text-xs font-semibold hover:shadow-crimsonGlow transition"
          >
            <span className={`w-2 h-2 rounded-full ${accountType === 'microsoft' ? 'bg-emerald-400' : 'bg-crimsonBright'}`} />
            {username} ({accountType === 'microsoft' ? 'MSA' : 'LOCAL'})
          </button>

          {/* Custom Window Buttons */}
          <div className="flex items-center gap-1 ml-2 border-l border-white/10 pl-3">
            <button onClick={() => window.launcherAPI?.windowControl('minimize')}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-gray-300">
              <Minus size={14} />
            </button>
            <button onClick={() => window.launcherAPI?.windowControl('maximize')}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-gray-300">
              <Square size={12} />
            </button>
            <button onClick={() => window.launcherAPI?.windowControl('close')}
                    className="p-1.5 rounded-lg hover:bg-crimsonBright text-gray-300 hover:text-white transition">
              <X size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex items-center gap-5 my-3 overflow-hidden">
        {/* LEFT FLOATING PILL DOCK */}
        <aside className="glass-card rounded-full py-4 px-2.5 flex flex-col items-center gap-4 shadow-crimsonBorder">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={item.label}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 ${
                  isActive
                    ? 'crimson-gradient text-white shadow-crimsonGlow scale-105'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={20} />
              </button>
            );
          })}
        </aside>

        {/* DYNAMIC CENTER SCREEN */}
        <main className="flex-1 h-full flex flex-col justify-between overflow-y-auto pr-1">
          {/* ==================== 1. HOME SCREEN ==================== */}
          {activeTab === 'home' && (
            <div className="flex-1 flex flex-col items-center justify-between py-2">
              {/* Centered 3D Skin + Username Tag */}
              <div className="flex flex-col items-center justify-center my-auto">
                <div className="px-4 py-1 rounded-full glass-card border-crimsonBright/50 text-xs font-bold tracking-wider text-rose-200 mb-1 shadow-crimsonBorder">
                  {username}
                </div>
                <canvas ref={skinCanvasRef} className="drop-shadow-[0_12px_24px_rgba(225,29,72,0.35)]" />

                {/* Glowing Pill LAUNCH Button + Edit Icon */}
                <div className="flex items-center gap-3 mt-2">
                  <button
                    onClick={handleLaunch}
                    className="crimson-gradient px-12 py-3.5 rounded-full font-black tracking-widest text-base flex items-center gap-3 shadow-crimsonGlow hover:scale-105 active:scale-95 transition"
                  >
                    <Play size={20} fill="white" />
                    LAUNCH
                  </button>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:border-crimsonBright hover:shadow-crimsonGlow transition"
                  >
                    <Edit3 size={18} className="text-rose-400" />
                  </button>
                </div>

                {/* Java / RAM / Loader Info Pill */}
                <div className="mt-3 px-4 py-1.5 rounded-full bg-black/60 border border-crimsonBright/30 text-xs text-gray-300 font-medium">
                  {selectedJava.split(' ')[0]} {selectedJava.split(' ')[1] || '21'} • {ram} MB RAM • {selectedInstance.loader}
                </div>

                {launchStatus && (
                  <p className="mt-2 text-xs font-semibold text-rose-400 animate-pulse">{launchStatus}</p>
                )}
              </div>

              {/* Bottom Horizontal Instance Carousel */}
              <div className="w-full">
                <div className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-2 px-1">
                  Instances
                </div>
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {instances.map((inst) => {
                    const active = selectedInstance.id === inst.id;
                    return (
                      <div
                        key={inst.id}
                        onClick={() => setSelectedInstance(inst)}
                        className={`min-w-[210px] p-3.5 rounded-2xl cursor-pointer transition flex items-center gap-3 ${
                          active
                            ? 'glass-card border-crimsonBright shadow-crimsonGlow'
                            : 'glass-card opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl crimson-gradient flex items-center justify-center text-lg">
                          {inst.icon}
                        </div>
                        <div>
                          <div className="font-bold text-sm">{inst.name}</div>
                          <div className="text-xs text-rose-400">{inst.loader} • {inst.version}</div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Dashed + New Instance Card */}
                  <button
                    onClick={() => setShowNewInstanceModal(true)}
                    className="min-w-[190px] h-[68px] rounded-2xl border-2 border-dashed border-crimsonBright/50 hover:border-crimsonBright hover:bg-crimsonBright/10 flex items-center justify-center gap-2 text-xs font-bold text-rose-300 transition"
                  >
                    <Plus size={18} />
                    New Instance
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. FRIENDS HUB ==================== */}
          {activeTab === 'friends' && (
            <div className="grid grid-cols-12 gap-4 h-full">
              {/* Left Profile Card */}
              <div className="col-span-4 glass-card rounded-3xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-crimsonBright/20 text-rose-400 border border-crimsonBright/40">
                      {accountType.toUpperCase()}
                    </span>
                    <span className="text-xs text-emerald-400 font-semibold">● Online</span>
                  </div>

                  <div className="mt-4 flex flex-col items-center text-center">
                    <img
                      src={`https://minotar.net/helm/${username}/72.png`}
                      alt="Avatar"
                      className="w-18 h-18 rounded-2xl border-2 border-crimsonBright shadow-crimsonGlow"
                    />
                    <h2 className="mt-3 font-extrabold text-lg">{username}</h2>
                    <div className="mt-1 flex items-center gap-2 bg-black/50 px-3 py-1 rounded-full border border-white/10 text-xs text-gray-300">
                      <span>{username}#7310</span>
                      <button onClick={() => navigator.clipboard.writeText(`${username}#7310`)} title="Copy">
                        <Copy size={12} className="text-rose-400 hover:text-white" />
                      </button>
                      <Share2 size={12} className="text-rose-400 cursor-pointer" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-5">
                    <div className="bg-black/40 rounded-2xl p-3 text-center border border-white/5">
                      <div className="text-lg font-black text-white">0</div>
                      <div className="text-[11px] text-gray-400">Friends</div>
                    </div>
                    <div className="bg-black/40 rounded-2xl p-3 text-center border border-white/5">
                      <div className="text-lg font-black text-rose-400">0</div>
                      <div className="text-[11px] text-gray-400">Favorites</div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 mt-4">
                  <button className="w-full py-2.5 rounded-xl crimson-gradient font-bold text-xs tracking-wider shadow-crimsonGlow">
                    + ADD FRIEND
                  </button>
                  <button className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-crimsonBright/40 font-bold text-xs tracking-wider">
                    SERVER HUB
                  </button>
                </div>
              </div>

              {/* Right Panel */}
              <div className="col-span-8 glass-card rounded-3xl p-5 flex flex-col">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-full px-4 py-2 flex-1">
                    <Search size={15} className="text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search players by Friend Code..."
                      className="bg-transparent text-xs outline-none w-full text-white"
                    />
                  </div>
                  <div className="flex bg-black/60 p-1 rounded-full border border-crimsonBright/30">
                    {['FRIENDS', 'MULTIPLAYER', 'VOICE'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setFriendsSubTab(tab)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                          friendsSubTab === tab ? 'crimson-gradient text-white' : 'text-gray-400'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
                  <div className="w-16 h-16 rounded-full crimson-gradient/20 border border-crimsonBright/40 flex items-center justify-center mb-3">
                    <Users size={28} className="text-rose-400" />
                  </div>
                  <h3 className="font-extrabold text-lg">Build Your Squad</h3>
                  <p className="text-xs text-gray-400 max-w-sm mt-1">
                    Share your Friend Code <span className="text-rose-400 font-semibold">{username}#7310</span> or invite teammates directly to join your Minecraft Java session.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 3. ABOUT PAGE ==================== */}
          {activeTab === 'about' && (
            <div className="grid grid-cols-12 gap-4 h-full">
              {/* Left Official Links */}
              <div className="col-span-5 glass-card rounded-3xl p-5 flex flex-col justify-between">
                <div>
                  <h2 className="font-black text-base tracking-wide text-rose-400 uppercase">Official Links</h2>
                  <p className="text-xs text-gray-400 mt-1">Connect with the DEVIL LAUNCHER PRO community & updates.</p>

                  <div className="flex flex-col gap-2.5 mt-4">
                    {[
                      { label: 'Discord Community', url: 'https://discord.com' },
                      { label: 'YouTube Channel', url: 'https://youtube.com' },
                      { label: 'Official Website', url: 'https://github.com' },
                      { label: 'GitHub Repository', url: 'https://github.com' }
                    ].map((link) => (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between px-4 py-3 rounded-2xl bg-black/40 hover:bg-crimsonBright/15 border border-crimsonBright/30 text-xs font-bold transition"
                      >
                        <span>{link.label}</span>
                        <ExternalLink size={14} className="text-rose-400" />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="text-[11px] text-gray-500 border-t border-white/10 pt-3">
                  Open-Source Engine Credits: Electron, React, Skinview3D, MCLC, LWJGL & Minecraft Java Runtime.
                </div>
              </div>

              {/* Right Creator Cards (TheDevilOP + 7HYDRAA) */}
              <div className="col-span-7 glass-card rounded-3xl p-5 flex flex-col justify-between">
                <div>
                  <h2 className="font-black text-base tracking-wide text-rose-400 uppercase mb-4">
                    Leadership & Core Team
                  </h2>

                  {/* Owner / Lead Developer */}
                  <div className="p-4 rounded-2xl bg-black/50 border border-crimsonBright/50 shadow-crimsonBorder flex items-center gap-4 mb-3">
                    <img
                      src="https://minotar.net/helm/TheDevilOP/64.png"
                      alt="TheDevilOP"
                      className="w-16 h-16 rounded-2xl border-2 border-crimsonBright"
                    />
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black crimson-gradient uppercase tracking-wider">
                        OWNER / LEAD DEVELOPER
                      </span>
                      <h3 className="text-xl font-black mt-1">TheDevilOP</h3>
                      <p className="text-xs text-gray-400">
                        Creator & Architect of DEVIL LAUNCHER PRO (Crimson Edition).
                      </p>
                    </div>
                  </div>

                  {/* Co-Founder: 7HYDRAA */}
                  <div className="p-4 rounded-2xl bg-black/50 border border-crimsonBright/50 shadow-crimsonBorder flex items-center gap-4">
                    <img
                      src="https://minotar.net/helm/7HYDRAA/64.png"
                      alt="7HYDRAA"
                      className="w-16 h-16 rounded-2xl border-2 border-crimsonBright"
                    />
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black crimson-gradient uppercase tracking-wider">
                        CO-FOUNDER
                      </span>
                      <h3 className="text-xl font-black mt-1">7HYDRAA</h3>
                      <p className="text-xs text-gray-400">
                        Co-Founder, Core Strategy & Desktop Edition Partner.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-crimsonDark/80 border border-crimsonBright/20 text-xs text-gray-300">
                  DEVIL LAUNCHER PRO v1.0.0 Desktop Edition • Built for low-latency Java PvP & modded performance.
                </div>
              </div>
            </div>
          )}

          {/* ==================== 4. SETTINGS (PC JAVA, RAM, ACCOUNT) ==================== */}
          {activeTab === 'settings' && (
            <div className="glass-card rounded-3xl p-6 flex flex-col gap-5">
              <h2 className="font-black text-base tracking-wide text-rose-400 uppercase">
                Desktop Runtime & Account Settings
              </h2>

              {/* Offline Username */}
              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1.5">Offline / Local Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setAccountType('local');
                  }}
                  className="w-full max-w-md px-4 py-2.5 rounded-xl bg-black/60 border border-crimsonBright/40 text-sm outline-none focus:border-crimsonBright"
                />
              </div>

              {/* Desktop RAM Slider (2GB - 16GB) */}
              <div>
                <div className="flex justify-between max-w-md text-xs font-bold mb-1.5">
                  <span className="flex items-center gap-1.5"><HardDrive size={14} className="text-rose-400" /> Allocated Memory (RAM)</span>
                  <span className="text-rose-400">{ram} MB ({(ram / 1024).toFixed(1)} GB)</span>
                </div>
                <input
                  type="range"
                  min="2048"
                  max="16384"
                  step="512"
                  value={ram}
                  onChange={(e) => setRam(Number(e.target.value))}
                  className="w-full max-w-md accent-[#E11D48]"
                />
              </div>

              {/* Native Windows Java Path Selector */}
              <div>
                <label className="text-xs font-bold text-gray-300 flex items-center gap-1.5 mb-1.5">
                  <Cpu size={14} className="text-rose-400" /> Detected PC Java Runtime (JDK 8 / 17 / 21)
                </label>
                <select
                  value={selectedJavaPath}
                  onChange={(e) => {
                    const chosen = javaList.find((j) => j.path === e.target.value);
                    setSelectedJavaPath(e.target.value);
                    if (chosen) setSelectedJava(chosen.name);
                  }}
                  className="w-full max-w-md px-4 py-2.5 rounded-xl bg-black/60 border border-crimsonBright/40 text-xs text-white outline-none"
                >
                  {javaList.map((j, i) => (
                    <option key={i} value={j.path}>{j.name} ({j.path})</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* ==================== 5. MODS & CONTROLS PLACEHOLDERS ==================== */}
          {(activeTab === 'mods' || activeTab === 'controls') && (
            <div className="glass-card rounded-3xl p-6 h-full flex flex-col justify-center items-center text-center">
              <Shield size={36} className="text-rose-400 mb-3" />
              <h2 className="font-black text-lg uppercase">
                {activeTab === 'mods' ? 'Modrinth & Loader Manager' : 'PC Keybinds & Mouse Profiles'}
              </h2>
              <p className="text-xs text-gray-400 max-w-md mt-1">
                {activeTab === 'mods'
                  ? `Active Loader: ${selectedInstance.loader} (${selectedInstance.version}). Drop .jar mods into %appdata%/.devil-launcher/mods.`
                  : 'Native Raw Mouse Input, ToggleSprint, and 1.21 PvP hotkeys are active automatically on PC.'}
              </p>
            </div>
          )}
        </main>
      </div>

      {/* NEW INSTANCE MODAL (Fabric, Forge, NeoForge, Quilt) */}
      {showNewInstanceModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass-card rounded-3xl p-6 w-96 border-crimsonBright">
            <h3 className="font-black text-base uppercase text-rose-400 mb-3">Create New Instance</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                const newInst = {
                  id: Date.now(),
                  name: formData.get('name') || 'Custom Profile',
                  version: formData.get('version'),
                  loader: formData.get('loader'),
                  icon: '⚡'
                };
                setInstances([...instances, newInst]);
                setSelectedInstance(newInst);
                setShowNewInstanceModal(false);
              }}
              className="flex flex-col gap-3"
            >
              <input name="name" placeholder="Instance Name (e.g. Crystal PvP)" required
                     className="px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs" />
              <select name="version" className="px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs">
                <option value="1.21.11">Minecraft 1.21.11</option>
                <option value="1.21.4">Minecraft 1.21.4</option>
                <option value="1.20.4">Minecraft 1.20.4</option>
                <option value="1.8.9">Minecraft 1.8.9</option>
              </select>
              <select name="loader" className="px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs">
                <option value="Vanilla">Vanilla</option>
                <option value="Fabric">Fabric</option>
                <option value="Forge">Forge</option>
                <option value="NeoForge">NeoForge</option>
                <option value="Quilt">Quilt</option>
              </select>
              <div className="flex justify-end gap-2 mt-2">
                <button type="button" onClick={() => setShowNewInstanceModal(false)}
                        className="px-4 py-2 rounded-xl text-xs bg-white/10">Cancel</button>
                <button type="submit"
                        className="px-5 py-2 rounded-xl text-xs font-bold crimson-gradient shadow-crimsonGlow">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}