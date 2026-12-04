export const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  scan: false,
  enter: false,
  r: false,
};

export function attachInput() {
  window.addEventListener('keydown', (e) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        input.left = true; break;
      case 'ArrowRight':
      case 'KeyD':
        input.right = true; break;
      case 'ArrowUp':
      case 'KeyW':
        input.up = true; break;
      case 'ArrowDown':
      case 'KeyS':
        input.down = true; break;
      case 'KeyE':
        input.scan = true; break;
      case 'Enter':
        input.enter = true; break;
      case 'KeyR':
        input.r = true; break;
    }
  });
  window.addEventListener('keyup', (e) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        input.left = false; break;
      case 'ArrowRight':
      case 'KeyD':
        input.right = false; break;
      case 'ArrowUp':
      case 'KeyW':
        input.up = false; break;
      case 'ArrowDown':
      case 'KeyS':
        input.down = false; break;
      case 'KeyE':
        input.scan = false; break;
      case 'Enter':
        input.enter = false; break;
      case 'KeyR':
        input.r = false; break;
    }
  });
}
