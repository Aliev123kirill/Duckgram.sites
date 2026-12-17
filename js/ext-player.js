(function () {
    'use strict';

    function initExtPlayer() {
        var player = document.getElementById('ext-video-wrap');
        var video = document.getElementById('ext-video');
        if (!player || !video) return;

        var bigPlay = document.getElementById('evp-bigplay');
        var playBtn = document.getElementById('evp-play');
        var track = document.getElementById('evp-track');
        var fill = document.getElementById('evp-fill');
        var thumb = document.getElementById('evp-thumb');
        var timeEl = document.getElementById('evp-time');
        var muteBtn = document.getElementById('evp-mute');
        var fullBtn = document.getElementById('evp-full');

        function fmt(t) {
            if (!isFinite(t) || t < 0) t = 0;
            var m = Math.floor(t / 60);
            var s = Math.floor(t % 60);
            return m + ':' + (s < 10 ? '0' : '') + s;
        }

        function updateTime() {
            var dur = video.duration || 0;
            timeEl.textContent = fmt(video.currentTime) + ' / ' + fmt(dur);
        }

        function updateProgress() {
            var dur = video.duration || 0;
            var pct = dur > 0 ? (video.currentTime / dur) * 100 : 0;
            pct = Math.max(0, Math.min(100, pct));
            fill.style.width = pct + '%';
            thumb.style.left = pct + '%';
            updateTime();
        }

        function tr(key, fallback) {
            return (window.DuckGramI18n && window.DuckGramI18n.t) ? window.DuckGramI18n.t(key, fallback) : fallback;
        }

        function setLabel(el, key, fallback) {
            if (!el) return;
            el.setAttribute('aria-label', tr(key, fallback));
        }

        function syncPlayState() {
            var playing = !video.paused && !video.ended;
            playBtn.classList.toggle('is-playing', playing);
            bigPlay.classList.toggle('hidden', playing);
            setLabel(playBtn, playing ? 'ext.video.pause' : 'ext.video.play', playing ? 'Пауза' : 'Воспроизвести');
            setLabel(bigPlay, playing ? 'ext.video.pause' : 'ext.video.play', playing ? 'Пауза' : 'Воспроизвести видео');
        }

        function togglePlay() {
            if (video.paused || video.ended) {
                var p = video.play();
                if (p && p.catch) p.catch(function () {});
            } else {
                video.pause();
            }
        }

        playBtn.addEventListener('click', togglePlay);
        bigPlay.addEventListener('click', togglePlay);
        video.addEventListener('click', togglePlay);
        video.addEventListener('dblclick', function (e) {
            e.preventDefault();
            toggleFullscreen();
        });

        video.addEventListener('play', syncPlayState);
        video.addEventListener('pause', syncPlayState);
        video.addEventListener('ended', syncPlayState);
        video.addEventListener('loadedmetadata', updateProgress);
        video.addEventListener('durationchange', updateProgress);
        video.addEventListener('timeupdate', updateProgress);

        video.addEventListener('error', function () {
            timeEl.textContent = 'Видео недоступно';
        });

        function seekFromClientX(clientX) {
            var rect = track.getBoundingClientRect();
            if (!rect.width) return;
            var ratio = (clientX - rect.left) / rect.width;
            ratio = Math.max(0, Math.min(1, ratio));
            var dur = video.duration;
            if (isFinite(dur) && dur > 0) {
                video.currentTime = ratio * dur;
                updateProgress();
            }
        }

        var dragging = false;
        track.addEventListener('pointerdown', function (e) {
            dragging = true;
            if (track.setPointerCapture) {
                try { track.setPointerCapture(e.pointerId); } catch (err) {}
            }
            seekFromClientX(e.clientX);
            e.preventDefault();
        });
        track.addEventListener('click', function (e) {
            seekFromClientX(e.clientX);
        });
        track.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            seekFromClientX(e.clientX);
        });
        function endDrag(e) {
            if (!dragging) return;
            dragging = false;
            if (track.releasePointerCapture) {
                try { track.releasePointerCapture(e.pointerId); } catch (err) {}
            }
        }
        track.addEventListener('pointerup', endDrag);
        track.addEventListener('pointercancel', endDrag);

        track.addEventListener('keydown', function (e) {
            var dur = video.duration || 0;
            if (e.key === 'ArrowRight') {
                video.currentTime = Math.min(dur, video.currentTime + 5);
                e.preventDefault();
            } else if (e.key === 'ArrowLeft') {
                video.currentTime = Math.max(0, video.currentTime - 5);
                e.preventDefault();
            } else if (e.key === ' ' || e.key === 'Enter') {
                togglePlay();
                e.preventDefault();
            }
        });

        function syncMute() {
            muteBtn.classList.toggle('is-muted', video.muted || video.volume === 0);
            setLabel(muteBtn, video.muted ? 'ext.video.unmute' : 'ext.video.mute', video.muted ? 'Включить звук' : 'Выключить звук');
        }
        muteBtn.addEventListener('click', function () {
            video.muted = !video.muted;
            syncMute();
        });
        video.addEventListener('volumechange', syncMute);
        syncMute();

        function requestFull(target) {
            var fn = target.requestFullscreen || target.webkitRequestFullscreen;
            if (!fn) return Promise.reject();
            return Promise.resolve(fn.call(target));
        }

        function toggleFullscreen() {
            var current = document.fullscreenElement || document.webkitFullscreenElement;
            if (current) {
                var exit = document.exitFullscreen || document.webkitExitFullscreen;
                if (exit) exit.call(document);
                return;
            }
            requestFull(player).catch(function () {
                if (video.webkitEnterFullscreen) {
                    video.webkitEnterFullscreen();
                } else {
                    requestFull(video).catch(function () {});
                }
            });
        }

        function syncFullscreen() {
            var active = !!(document.fullscreenElement || document.webkitFullscreenElement);
            fullBtn.classList.toggle('is-fs', active);
            setLabel(fullBtn, active ? 'ext.video.exitfs' : 'ext.video.fullscreen', active ? 'Выйти из полноэкранного режима' : 'На весь экран');
        }
        fullBtn.addEventListener('click', toggleFullscreen);
        document.addEventListener('fullscreenchange', syncFullscreen);
        document.addEventListener('webkitfullscreenchange', syncFullscreen);

        player.addEventListener('keydown', function (e) {
            if (e.target === track || e.target === video) return;
            if (e.key === ' ' || e.key === 'k') {
                togglePlay();
                e.preventDefault();
            } else if (e.key === 'm') {
                video.muted = !video.muted;
                syncMute();
            } else if (e.key === 'f') {
                toggleFullscreen();
            }
        });

        updateProgress();
        syncPlayState();
        syncFullscreen();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initExtPlayer);
    } else {
        initExtPlayer();
    }
})();
