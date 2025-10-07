document.addEventListener("DOMContentLoaded", () => {
	const topbar = document.querySelector(".topbar");
	const toggle = document.querySelector(".menu-toggle");
	const panel = document.getElementById("mobile-nav");

	if (!topbar || !toggle || !panel) return;

	let closingTimer;

	function openMenu() {
		clearTimeout(closingTimer);
		panel.hidden = false; // reveal first for CSS transitions
		topbar.classList.add("is-open");
		toggle.setAttribute("aria-expanded", "true");
		document.body.style.overflow = "hidden";
	}

	function closeMenu() {
		topbar.classList.remove("is-open");
		toggle.setAttribute("aria-expanded", "false");
		document.body.style.overflow = "";
		// hide after slide-out finishes (match your CSS, e.g. .35s)
		closingTimer = setTimeout(() => {
			panel.hidden = true;
		}, 350);
	}

	// toggle
	toggle.addEventListener("click", () => {
		topbar.classList.contains("is-open") ? closeMenu() : openMenu();
	});

	// ESC to close
	window.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && topbar.classList.contains("is-open")) closeMenu();
	});

	// close when a link inside the drawer is clicked
	panel.addEventListener("click", (e) => {
		if (e.target.matches("a")) closeMenu();
	});

	// close when clicking outside (overlay area)
	document.addEventListener("click", (e) => {
		if (!topbar.classList.contains("is-open")) return;
		if (!panel.contains(e.target) && !toggle.contains(e.target)) closeMenu();
	});

	// tiny entrance effect (no GSAP)
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	if (!reduce) document.documentElement.classList.add("in");
});
