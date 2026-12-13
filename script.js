Shery.imageEffect("#back", {
    style: 5,
    gooey: true, // Moved safely to the main options object
    config: {
        "a": { "value": 2, "range": [0, 30] },
        "b": { "value": -0.91, "range": [-1, 1] },
        "zindex": { "value": -9996999, "range": [-9999999, 9999999] },
        "aspect": { "value": 2.1875719535735985 },
        "ignoreShapeAspect": { "value": true },
        "shapePosition": { "value": { "x": 0, "y": 0 } },
        "shapeScale": { "value": { "x": 0.5, "y": 0.5 } },
        "shapeEdgeSoftness": { "value": 0, "range": [0, 0.5] },
        "shapeRadius": { "value": 0, "range": [0, 2] },
        "currentScroll": { "value": 0 },
        "scrollLerp": { "value": 0.07 },
        "gooey": { "value": true }, // Keeps gooey active in shader

        /* FIX 1: Turn this to TRUE so your images loop endlessly on click */
        "infiniteGooey": { "value": true },

        /* FIX 2: Control how fast/slow the click transition happens */
        "durationIn": { "value": 1.5, "range": [0.1, 5] },
        "durationOut": { "value": 1.0, "range": [0.1, 5] },

        "growSize": { "value": 3.99, "range": [1, 15] },
        "displaceAmount": { "value": 0.5 },
        "masker": { "value": false },
        "maskVal": { "value": 1, "range": [1, 5] },
        "scrollType": { "value": 0 },
        "geoVertex": { "range": [1, 64], "value": 1 },
        "noEffectGooey": { "value": true },
        "onMouse": { "value": 0 },
        "noise_speed": { "value": 0.2, "range": [0, 10] },
        "metaball": { "value": 0.14, "range": [0, 2] },
        "discard_threshold": { "value": 0.46, "range": [0, 1] },
        "antialias_threshold": { "value": 0, "range": [0, 0.1] },
        "noise_height": { "value": 0.44, "range": [0, 2] },
        "noise_scale": { "value": 10.69, "range": [0, 100] }
    }
});

// ===== UI (everything below is new) =====
const tracks = [
    { title: "Starboy",            artist: "The Weeknd",    length: 230, accent: "#ff4d5e" },
    { title: "Brooklyn Baby",      artist: "Lana Del Rey",  length: 351, accent: "#f0b98d" },
    { title: "back to friends",    artist: "sombr",         length: 199, accent: "#8db8ff" },
    { title: "Houdini",            artist: "Dua Lipa",      length: 185, accent: "#ff72bd" },
    { title: "BIRDS OF A FEATHER", artist: "Billie Eilish", length: 210, accent: "#8fe3c0" }
];

const $ = s => document.querySelector(s);
const elems = document.querySelectorAll(".elem");
const cards = document.querySelectorAll(".album-card");
const back = $("#back");
const player = $("#heroright");
const fill = $(".progress-bar-fill");
const metaEls = [".track-title", ".artist-name"];

let index = 0, locked = false, playing = false, seconds = 0;

const format = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function drawTime() {
    $("#current-time").textContent = format(seconds);
    fill.style.width = (seconds / tracks[index].length) * 100 + "%";
}

function setPlaying(state) {
    playing = state;
    player.classList.toggle("playing", state);
    $("#play-icon").setAttribute("d", state ? "M7 5h4v14H7zm6 0h4v14h-4z" : "M8 5v14l11-7z");
    $("#play-trigger").setAttribute("aria-label", state ? "Pause" : "Play");
    $("#listen span").textContent = state ? "Pause" : "Listen Now";
}

// Initial positions
elems.forEach(el => gsap.set([...el.children].slice(1), { yPercent: 110 }));
gsap.set(cards, { opacity: 0 });
gsap.set(cards[0], { opacity: 1 });
document.documentElement.style.setProperty("--accent", tracks[0].accent);

function showSlide(next) {
    const prev = index;
    index = next;
    const track = tracks[next];
    document.documentElement.style.setProperty("--accent", track.accent);

    // Headlines roll over, one line after another
    elems.forEach((el, i) => {
        const lines = el.children;
        gsap.to(lines[prev], { yPercent: -110, skewY: -4, duration: 0.9, delay: i * 0.08, ease: "expo.inOut" });
        gsap.fromTo(lines[next], { yPercent: 110, skewY: 6 },
            { yPercent: 0, skewY: 0, duration: 0.9, delay: i * 0.08, ease: "expo.inOut" });
    });

    // Album art wipes in from the right
    gsap.set(cards, { zIndex: 1 });
    gsap.set(cards[prev], { zIndex: 2 });
    gsap.set(cards[next], { zIndex: 3, opacity: 1 });
    gsap.fromTo(cards[next],
        { clipPath: "inset(0% 0% 0% 100% round 16px)", scale: 1.15 },
        { clipPath: "inset(0% 0% 0% 0% round 16px)", scale: 1, duration: 0.9, ease: "expo.inOut",
          onComplete: () => { gsap.set(cards[prev], { opacity: 0 }); } });

    // Song details
    gsap.timeline()
        .to(metaEls, { opacity: 0, y: -10, duration: 0.25, stagger: 0.04 })
        .add(() => {
            $(".track-title").textContent = track.title;
            $(".artist-name").textContent = track.artist;
            $("#total-time").textContent = format(track.length);
            seconds = 0;
            drawTime();
            $("#like").setAttribute("aria-pressed", "false");
        })
        .fromTo(metaEls, { y: 12 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "power3.out" });
}

// Follow the same event Shery uses, with the same 1s lock (durationOut)
back.addEventListener("mousedown", e => {
    if (e.button !== 0 || locked) return;
    locked = true;
    gsap.delayedCall(1, () => { locked = false; });
    showSlide((index + 1) % tracks.length);
});

// Lets player buttons drive the Shery background too
function nextTrack() {
    const target = back.querySelector("canvas") || back;
    target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
}

$("#next-track").addEventListener("click", nextTrack);
$("#prev-track").addEventListener("click", () => { seconds = 0; drawTime(); });
$("#play-trigger").addEventListener("click", () => setPlaying(!playing));
$("#listen").addEventListener("click", () => setPlaying(!playing));
$("#like").addEventListener("click", e => {
    const liked = e.currentTarget.getAttribute("aria-pressed") !== "true";
    e.currentTarget.setAttribute("aria-pressed", liked);
    gsap.fromTo(e.currentTarget, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
});
$(".progress-bar-container").addEventListener("click", e => {
    const box = e.currentTarget.getBoundingClientRect();
    seconds = ((e.clientX - box.left) / box.width) * tracks[index].length;
    drawTime();
});

// Visual playback (no audio files yet)
setInterval(() => {
    if (!playing) return;
    seconds += 0.25;
    if (seconds >= tracks[index].length) {
        seconds = 0;
        nextTrack();
    }
    drawTime();
}, 250);

drawTime();
