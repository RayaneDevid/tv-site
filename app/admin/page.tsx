"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Video } from "@/lib/types";

/* ═══════════════════════════════════════════════════
	 ADMIN DASHBOARD — Cinematic dark theme
	 ═══════════════════════════════════════════════════ */

function IconPlay() {
	return (
		<svg width="48" height="48" viewBox="0 0 48 48" fill="none">
			<circle cx="24" cy="24" r="23" stroke="white" strokeWidth="2" opacity="0.9" />
			<polygon points="20,16 34,24 20,32" fill="white" />
		</svg>
	);
}
function IconUpload() {
	return (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>);
}
function IconTrash() {
	return (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>);
}
function IconExternal() {
	return (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" /></svg>);
}
function IconVideo() {
	return (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></svg>);
}
function IconImage() {
	return (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>);
}
function IconCheck() {
	return (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>);
}
function IconLock() {
	return (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>);
}

export default function AdminPage() {
	const [token, setToken] = useState<string | null>(null);
	const [password, setPassword] = useState("");
	const [loginError, setLoginError] = useState("");
	const [loginLoading, setLoginLoading] = useState(false);

	const [videos, setVideos] = useState<Video[]>([]);
	const [loadingVideos, setLoadingVideos] = useState(false);

	const [uploadTitle, setUploadTitle] = useState("");
	const [videoFile, setVideoFile] = useState<File | null>(null);
	const [thumbFile, setThumbFile] = useState<File | null>(null);
	const [uploading, setUploading] = useState(false);
	const [uploadError, setUploadError] = useState("");
	const [uploadSuccess, setUploadSuccess] = useState("");

	const [deletingId, setDeletingId] = useState<string | null>(null);

	const videoInputRef = useRef<HTMLInputElement>(null);
	const thumbInputRef = useRef<HTMLInputElement>(null);

	// ── LOGIN ──
	const handleLogin = async () => {
		setLoginError(""); setLoginLoading(true);
		try {
			const res = await fetch("/api/admin/login", {
				method: "POST", headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ password }),
			});
			const data = await res.json();
			if (!res.ok) { setLoginError(data.error || "Erreur."); return; }
			setToken(data.token); setPassword("");
		} catch { setLoginError("Impossible de contacter le serveur."); }
		finally { setLoginLoading(false); }
	};

	// ── FETCH ──
	const fetchVideos = useCallback(async () => {
		setLoadingVideos(true);
		try { const r = await fetch("/api/videos"); const d = await r.json(); setVideos(d.videos || []); }
		catch { } finally { setLoadingVideos(false); }
	}, []);
	useEffect(() => { if (token) fetchVideos(); }, [token, fetchVideos]);

	// ── UPLOAD (3 étapes : signed URLs → upload direct → confirm) ──
	const handleUpload = async () => {
		setUploadError(""); setUploadSuccess("");
		if (!uploadTitle.trim()) { setUploadError("Le titre est requis."); return; }
		if (!videoFile) { setUploadError("Sélectionne un fichier vidéo."); return; }
		if (!thumbFile) { setUploadError("Sélectionne une thumbnail."); return; }
		setUploading(true);
		try {
			const videoExt = videoFile.name.split(".").pop() || "mp4";
			const thumbExt = thumbFile.name.split(".").pop() || "jpg";

			// Étape 1 : récupérer les signed URLs
			setUploadError(""); setUploadSuccess("");
			const step1 = await fetch("/api/admin/upload", {
				method: "POST",
				headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
				body: JSON.stringify({ title: uploadTitle.trim(), videoExt, thumbExt }),
			});
			const urls = await step1.json();
			if (!step1.ok) { setUploadError(urls.error || "Échec étape 1."); return; }

			// Étape 2a : upload vidéo directement vers Supabase
			const videoUp = await fetch(urls.videoUploadUrl, {
				method: "PUT",
				headers: { "Content-Type": videoFile.type },
				body: videoFile,
			});
			if (!videoUp.ok) { setUploadError("Échec upload vidéo vers Supabase."); return; }

			// Étape 2b : upload thumbnail directement vers Supabase
			const thumbUp = await fetch(urls.thumbUploadUrl, {
				method: "PUT",
				headers: { "Content-Type": thumbFile.type },
				body: thumbFile,
			});
			if (!thumbUp.ok) { setUploadError("Échec upload thumbnail vers Supabase."); return; }

			// Étape 3 : confirmer et enregistrer en base
			const step3 = await fetch("/api/admin/confirm", {
				method: "POST",
				headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
				body: JSON.stringify({
					id: urls.id,
					title: uploadTitle.trim(),
					videoPublicUrl: urls.videoPublicUrl,
					thumbPublicUrl: urls.thumbPublicUrl,
				}),
			});
			const confirm = await step3.json();
			if (!step3.ok) { setUploadError(confirm.error || "Échec confirmation."); return; }

			setUploadSuccess(`"${uploadTitle}" uploadée !`);
			setUploadTitle(""); setVideoFile(null); setThumbFile(null);
			if (videoInputRef.current) videoInputRef.current.value = "";
			if (thumbInputRef.current) thumbInputRef.current.value = "";
			fetchVideos();
		} catch { setUploadError("Erreur réseau."); }
		finally { setUploading(false); }
	};

	// ── DELETE ──
	const handleDelete = async (id: string, title: string) => {
		if (!confirm(`Supprimer "${title}" ?`)) return;
		setDeletingId(id);
		try {
			const res = await fetch("/api/admin/delete", {
				method: "DELETE", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
				body: JSON.stringify({ id }),
			});
			if (!res.ok) { const d = await res.json(); alert(d.error || "Erreur."); return; }
			fetchVideos();
		} catch { alert("Erreur réseau."); } finally { setDeletingId(null); }
	};

	/* ══════════════════════════════════════════════
		 LOGIN SCREEN
		 ══════════════════════════════════════════════ */
	if (!token) {
		return (
			<main className="noise min-h-screen flex items-center justify-center relative overflow-hidden px-4">
				<div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(230,120,30,0.06)_0%,transparent_70%)] blur-3xl pointer-events-none" />
				<div className="relative z-10 w-full max-w-[380px] animate-scale-in">
					<div className="text-center mb-8">
						<div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#e6781e] to-[#f5a623] mb-5 shadow-lg shadow-[rgba(230,120,30,0.25)]">
							<IconLock />
						</div>
						<h1 className="font-display text-2xl font-bold text-white">Connexion Admin</h1>
						<p className="mt-2 text-sm text-[#6a667a]">Entrez votre mot de passe pour continuer</p>
					</div>
					<div className="glass rounded-2xl p-7">
						<div className="space-y-5">
							<div>
								<label className="block text-xs font-medium text-[#8a8698] mb-2 tracking-wide uppercase font-display">Mot de passe</label>
								<input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
									onKeyDown={(e) => e.key === "Enter" && handleLogin()} placeholder="••••••••••"
									className="input-field" autoFocus />
							</div>
							{loginError && (
								<div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[rgba(230,57,70,0.08)] border border-[rgba(230,57,70,0.15)]">
									<span className="text-sm text-[#e63946]">{loginError}</span>
								</div>
							)}
							<button onClick={handleLogin} disabled={loginLoading || !password} className="btn-primary w-full font-display text-sm tracking-wide">
								{loginLoading ? (
									<span className="inline-flex items-center gap-2">
										<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
										Connexion...
									</span>
								) : "Se connecter"}
							</button>
						</div>
					</div>
				</div>
			</main>
		);
	}

	/* ══════════════════════════════════════════════
		 DASHBOARD
		 ══════════════════════════════════════════════ */
	return (
		<main className="noise min-h-screen relative">
			{/* Header */}
			<header className="glass sticky top-0 z-50 border-b border-[rgba(255,255,255,0.04)]">
				<div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
					<div className="flex items-center gap-4">
						<div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#e6781e] to-[#f5a623] flex items-center justify-center shadow-md shadow-[rgba(230,120,30,0.2)]">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3" /></svg>
						</div>
						<h1 className="font-display text-base font-bold text-white leading-none">TV<span className="text-[#e6781e]">Admin</span></h1>
						<div className="hidden sm:flex items-center gap-1.5 ml-2 px-3 py-1 rounded-full bg-[#16161f] border border-[rgba(255,255,255,0.04)]">
							<div className="w-1.5 h-1.5 rounded-full bg-[#2ec4b6] animate-pulse" />
							<span className="text-xs text-[#6a667a] font-display">{videos.length} vidéo{videos.length !== 1 ? "s" : ""}</span>
						</div>
					</div>
					<button onClick={() => { setToken(null); setVideos([]); }}
						className="text-xs text-[#6a667a] hover:text-[#e63946] transition-colors font-display tracking-wide uppercase">
						Déconnexion
					</button>
				</div>
			</header>

			<div className="max-w-6xl mx-auto px-6 py-10 space-y-12">
				{/* ── UPLOAD SECTION ── */}
				<section className="animate-fade-up">
					<div className="flex items-center gap-3 mb-6">
						<div className="w-8 h-8 rounded-lg bg-[#16161f] border border-[rgba(255,255,255,0.06)] flex items-center justify-center text-[#e6781e]"><IconUpload /></div>
						<h2 className="font-display text-lg font-semibold text-white">Ajouter une vidéo</h2>
					</div>
					<div className="glass rounded-2xl p-7">
						<div className="mb-6">
							<label className="block text-xs font-medium text-[#8a8698] mb-2 tracking-wide uppercase font-display">Titre</label>
							<input type="text" value={uploadTitle} onChange={(e) => setUploadTitle(e.target.value)}
								placeholder="ex: Naruto vs Pain — Combat complet" className="input-field" />
						</div>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
							<div>
								<label className="block text-xs font-medium text-[#8a8698] mb-2 tracking-wide uppercase font-display">Fichier vidéo</label>
								<label className={`file-input ${videoFile ? "has-file" : ""}`}>
									<input ref={videoInputRef} type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
									<div className="flex flex-col items-center gap-2">
										{videoFile ? (<><span className="text-[#2ec4b6]"><IconCheck /></span><span className="text-sm text-[#b0aaba] truncate max-w-[200px]">{videoFile.name}</span><span className="text-xs text-[#6a667a]">{(videoFile.size / 1024 / 1024).toFixed(1)} Mo</span></>) : (<><span className="text-[#6a667a]"><IconVideo /></span><span className="text-sm text-[#6a667a]">.mp4, .webm</span><span className="text-xs text-[#4a4658]">Cliquer pour sélectionner</span></>)}
									</div>
								</label>
							</div>
							<div>
								<label className="block text-xs font-medium text-[#8a8698] mb-2 tracking-wide uppercase font-display">Thumbnail</label>
								<label className={`file-input ${thumbFile ? "has-file" : ""}`}>
									<input ref={thumbInputRef} type="file" accept="image/*" onChange={(e) => setThumbFile(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
									<div className="flex flex-col items-center gap-2">
										{thumbFile ? (<><span className="text-[#2ec4b6]"><IconCheck /></span><span className="text-sm text-[#b0aaba] truncate max-w-[200px]">{thumbFile.name}</span><span className="text-xs text-[#6a667a]">{(thumbFile.size / 1024 / 1024).toFixed(2)} Mo</span></>) : (<><span className="text-[#6a667a]"><IconImage /></span><span className="text-sm text-[#6a667a]">.jpg, .png, .webp</span><span className="text-xs text-[#4a4658]">Cliquer pour sélectionner</span></>)}
									</div>
								</label>
							</div>
						</div>
						{uploadError && (<div className="mb-4 px-4 py-3 rounded-xl bg-[rgba(230,57,70,0.08)] border border-[rgba(230,57,70,0.15)]"><span className="text-sm text-[#e63946]">{uploadError}</span></div>)}
						{uploadSuccess && (<div className="mb-4 px-4 py-3 rounded-xl bg-[rgba(46,196,182,0.08)] border border-[rgba(46,196,182,0.15)]"><span className="text-sm text-[#2ec4b6]">{uploadSuccess}</span></div>)}
						<button onClick={handleUpload} disabled={uploading} className="btn-primary font-display text-sm tracking-wide inline-flex items-center gap-2">
							{uploading ? (<><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Upload en cours...</>) : (<><IconUpload />Uploader</>)}
						</button>
					</div>
				</section>

				{/* ── VIDEO GRID ── */}
				<section>
					<div className="flex items-center justify-between mb-6">
						<div className="flex items-center gap-3">
							<div className="w-8 h-8 rounded-lg bg-[#16161f] border border-[rgba(255,255,255,0.06)] flex items-center justify-center text-[#e6781e]"><IconVideo /></div>
							<h2 className="font-display text-lg font-semibold text-white">Bibliothèque</h2>
						</div>
						<button onClick={fetchVideos} className="text-xs text-[#6a667a] hover:text-[#e6781e] transition-colors font-display tracking-wide uppercase">Rafraîchir</button>
					</div>

					{loadingVideos ? (
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
							{[...Array(6)].map((_, i) => (
								<div key={i} className="rounded-2xl overflow-hidden bg-[#0e0e16] border border-[rgba(255,255,255,0.04)]">
									<div className="aspect-video shimmer" />
									<div className="p-4 space-y-3"><div className="h-4 w-3/4 rounded shimmer" /><div className="h-3 w-1/3 rounded shimmer" /></div>
								</div>
							))}
						</div>
					) : videos.length === 0 ? (
						<div className="glass rounded-2xl py-20 text-center">
							<div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#16161f] border border-[rgba(255,255,255,0.06)] mb-4 text-[#4a4658]"><IconVideo /></div>
							<p className="text-[#6a667a] text-sm">Aucune vidéo pour l&apos;instant.</p>
							<p className="text-[#4a4658] text-xs mt-1">Utilise le formulaire ci-dessus pour en ajouter.</p>
						</div>
					) : (
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
							{videos.map((video, i) => (
								<div key={video.id} className="card-hover rounded-2xl overflow-hidden bg-[#0e0e16] animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
									{/* Thumbnail */}
									<div className="relative aspect-video bg-[#16161f] overflow-hidden">
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover thumb-zoom" />
										<div className="play-overlay absolute inset-0 bg-black/40 flex items-center justify-center"><IconPlay /></div>
										<div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-[10px] text-white/80 font-display">
											{new Date(video.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
										</div>
									</div>
									{/* Info */}
									<div className="p-4">
										<h3 className="font-display font-semibold text-white text-sm leading-snug line-clamp-2">{video.title}</h3>
										<div className="flex items-center gap-2 mt-4">
											<a href={video.url} target="_blank" rel="noopener noreferrer"
												className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs rounded-lg bg-[#16161f] border border-[rgba(255,255,255,0.04)] text-[#8a8698] hover:text-white hover:border-[rgba(255,255,255,0.1)] transition-all duration-200">
												Ouvrir <IconExternal />
											</a>
											<button onClick={() => handleDelete(video.id, video.title)} disabled={deletingId === video.id}
												className="flex items-center justify-center w-9 h-9 rounded-lg bg-[rgba(230,57,70,0.06)] border border-[rgba(230,57,70,0.1)] text-[#e63946]/60 hover:text-[#e63946] hover:bg-[rgba(230,57,70,0.12)] hover:border-[rgba(230,57,70,0.2)] transition-all duration-200 disabled:opacity-30">
												{deletingId === video.id ? (<span className="w-3.5 h-3.5 border-2 border-[#e63946]/30 border-t-[#e63946] rounded-full animate-spin" />) : (<IconTrash />)}
											</button>
										</div>
									</div>
								</div>
							))}
						</div>
					)}
				</section>
			</div>
		</main>
	);
}