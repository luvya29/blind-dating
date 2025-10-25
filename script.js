// Simple cookie helpers
function setCookie(name, value, days = 7) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + expires + '; path=/';
}
function getCookie(name) {
  return document.cookie.split('; ').find(row => row.startsWith(name + '='))?.split('=')[1];
}

let api = null;

window.onload = () => {
  const savedCode = getCookie('roomCode');
  if (savedCode) {
    document.getElementById('roomCode').value = decodeURIComponent(savedCode);
  }

  document.getElementById('joinBtn').addEventListener('click', joinRoom);
  document.getElementById('toggleMic').addEventListener('click', () => api?.executeCommand('toggleAudio'));
  document.getElementById('toggleCam').addEventListener('click', () => api?.executeCommand('toggleVideo'));
  document.getElementById('leaveBtn').addEventListener('click', leaveRoom);
};

function joinRoom() {
  const code = document.getElementById('roomCode').value.trim();
  if (!code) return alert('Enter a room code!');

  setCookie('roomCode', code);
  startJitsi(code);
}

function startJitsi(roomCode) {
  document.getElementById('jitsi-container').style.display = 'block';
  document.getElementById('controls').style.display = 'block';

  const domain = "meet.jit.si";
  const options = {
    roomName: roomCode,
    width: "100%",
    height: 500,
    parentNode: document.getElementById('jitsi-container'),
    userInfo: { displayName: "Guest_" + Math.floor(Math.random() * 1000) },
    configOverwrite: {
      startWithAudioMuted: true,
      startWithVideoMuted: true,
      prejoinPageEnabled: false
    },
    interfaceConfigOverwrite: {
      SHOW_JITSI_WATERMARK: false,
      TOOLBAR_BUTTONS: [
        'microphone', 'camera', 'chat', 'raisehand', 'tileview', 'hangup'
      ]
    }
  };
  api = new JitsiMeetExternalAPI(domain, options);

  api.addListener('videoConferenceJoined', () => {
    console.log('Joined room:', roomCode);
  });
  api.addListener('participantJoined', p => console.log('Joined:', p.displayName));
  api.addListener('participantLeft', p => console.log('Left:', p.id));
}

function leaveRoom() {
  if (api) {
    api.executeCommand('hangup');
    api.dispose();
    api = null;
  }
  document.getElementById('jitsi-container').innerHTML = '';
  document.getElementById('jitsi-container').style.display = 'none';
  document.getElementById('controls').style.display = 'none';
}
