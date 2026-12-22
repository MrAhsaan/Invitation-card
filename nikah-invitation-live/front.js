// Walking couple video (muted: the wedding song plays separately)
const still = document.querySelector('.couple, .stage');
if (still) still.outerHTML = `<video class="walk" src="art/walk.mp4" poster="art/walk.jpg" muted loop playsinline preload="auto" aria-label="The couple walking hand in hand through a palace garden"></video>`;
const walk = document.querySelector('.walk');
if (walk) {
  walk.muted = true;
  const start = () => { walk.currentTime = 0; walk.play().catch(() => {}); };
  document.querySelector('#open').addEventListener('click', start);
  document.querySelector('#skip').addEventListener('click', start);
}

// Gold fold lines on the envelope
const folds = {t: '0,0 100,0 50,52', l: '0,0 50,50 0,100', r: '100,0 50,50 100,100', b: '0,100 50,48 100,100'};
for (const [side, points] of Object.entries(folds))
  document.querySelector('.flap.' + side).innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="${points}"/></svg>`;

// Twinkles
for (let i = 0; i < 18; i++) {
  const s = document.createElement('i');
  s.className = 'twinkle';
  s.style.cssText = `left:${Math.random() * 96}%;top:${Math.random() * 96}%;animation-delay:${-Math.random() * 4}s`;
  document.querySelector('#gate .gate-ui').append(s);

  // Play the video a few times, then keep a still picture
if (walk) {
  const TIMES = 1;                 // how many times the video plays
  const LAST = 'art/couple.jpg';   // picture that stays afterwards
  let plays = 0;

  walk.loop = false;
  walk.addEventListener('ended', () => {
    plays++;
    if (plays < TIMES) {
      walk.currentTime = 0;
      walk.play();
      return;
    }
    const picture = new Image();
    picture.className = 'walk';
    picture.alt = 'The couple';
    picture.onload = () => {
      walk.replaceWith(picture);
      picture.animate([{opacity: 0}, {opacity: 1}], 1500);
    };
    picture.src = LAST;
  });
}
}
