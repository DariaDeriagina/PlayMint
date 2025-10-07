(function () {
	const prefersReduced = window.matchMedia(
		"(prefers-reduced-motion: reduce)"
	).matches;
	const desktopMQ = window.matchMedia("(min-width: 960px)");

	if (prefersReduced || !desktopMQ.matches) return;
	if (typeof gsap === "undefined") return;

	const stage = document.querySelector(".stage");
	const art = document.querySelector(".art");
	const wheel = document.querySelector(".art__wheel");
	const chips = Array.from(document.querySelectorAll(".art__chip"));
	if (!stage || !art || !wheel || chips.length === 0) return;

	// Base setup
	gsap.set([wheel, ...chips], {
		transformPerspective: 800,
		transformStyle: "preserve-3d",
		willChange: "transform",
	});
	gsap.set(wheel, { transformOrigin: "50% 50%" });

	// 1) Wheel: constant spin + breathing scale
	gsap.to(wheel, {
		rotate: 360,
		duration: 18,
		ease: "none",
		repeat: -1,
	});
	gsap.to(wheel, {
		scale: 1.02,
		duration: 2.6,
		yoyo: true,
		repeat: -1,
		ease: "sine.inOut",
	});

	// 2) Chips: idle bounce + spin with slight desync
	chips.forEach((el, i) => {
		const delay = i * 0.25;
		gsap.to(el, {
			y: i % 2 ? "+=14" : "-=14",
			duration: 2 + i * 0.35,
			yoyo: true,
			repeat: -1,
			ease: "sine.inOut",
			delay,
		});
		gsap.to(el, {
			rotation: i % 2 ? "+=360" : "-=360",
			duration: 12 + i * 1.5,
			ease: "none",
			repeat: -1,
			delay,
		});
	});

	// 3) Mint glow pulse (subtle)
	const mintGlow = "drop-shadow(0 0 18px rgba(83,255,189,.25))";
	gsap.to([wheel, ...chips], {
		filter: (i, t) => `${t.style.filter} ${mintGlow}`,
		duration: 2.8,
		yoyo: true,
		repeat: -1,
		ease: "sine.inOut",
	});

	// 4) Parallax + micro-orbit following the cursor
	let raf = null;
	const center = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
	let target = { x: 0, y: 0 };

	function onMove(e) {
		target.x = (e.clientX - center.x) / center.x; // -1..1
		target.y = (e.clientY - center.y) / center.y; // -1..1
		if (!raf) raf = requestAnimationFrame(applyParallax);
	}

	function applyParallax() {
		raf = null;

		// Wheel: drift + slight tilt based on pointer
		gsap.to(wheel, {
			x: target.x * 18,
			y: target.y * 14,
			rotateX: target.y * -4,
			rotateY: target.x * 4,
			duration: 0.5,
			ease: "power2.out",
		});

		// Chips: parallax + light orbit around the wheel center
		chips.forEach((el, i) => {
			const depth = parseFloat(el.dataset.depth || 0.4); // 0..1
			const orbit = 10 + i * 6; // orbit radius in px
			gsap.to(el, {
				x:
					target.x * 34 * depth +
					Math.sin(performance.now() / (1200 + i * 300)) * orbit,
				y:
					target.y * 34 * depth +
					Math.cos(performance.now() / (1400 + i * 320)) * orbit,
				rotationY: target.x * 6 * depth,
				duration: 0.5,
				ease: "power2.out",
			});
		});
	}

	window.addEventListener("mousemove", onMove, { passive: true });

	// Handle resize/leave-desktop
	function teardown() {
		gsap.globalTimeline.clear();
		window.removeEventListener("mousemove", onMove);
	}
	desktopMQ.addEventListener("change", (ev) => {
		if (!ev.matches) teardown();
	});
})();
