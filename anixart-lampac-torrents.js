/**
 * Anixart -> Lampac torrent search bridge for Lampa
 * Add this plugin AFTER the Anixart plugin.
 * Adds a whole-anime torrent search action to Anixart release cards.
 */
(function () {
    'use strict';

    if (window.__anixartLampacTorrentBridge) return;
    window.__anixartLampacTorrentBridge = true;

    function install() {
        var Lampa = window.Lampa;
        var $ = window.jQuery || window.$;
        if (!Lampa || !Lampa.Activity || !$) return false;

        function addButton(header) {
            if (header.getAttribute('data-lampac-torrent-added') === '1') return;

            var titleNode = header.querySelector('.full-start-new__title');
            var originalNode = header.querySelector('.full-start-new__tagline');
            var title = titleNode ? titleNode.textContent.trim() : '';
            var original = originalNode ? originalNode.textContent.trim() : '';
            if (!title) return;

            var year = '';
            var text = header.textContent || '';
            var match = text.match(/\\b(19|20)\\d{2}\\b/);
            if (match) year = match[0];

            var line = document.createElement('div');
            line.className = 'items-line layer--visible layer--render anixart-lampac-torrent-line';
            line.innerHTML =
                '<div class="items-line__head">' +
                    '<div class="items-line__title">Торренты</div>' +
                '</div>' +
                '<div class="items-line__body" style="padding:0.5em 1.5em;">' +
                    '<div class="full-descr__tag selector anixart-lampac-torrent-button">' +
                        '<div>Найти торренты через Lampac</div>' +
                    '</div>' +
                '</div>';

            header.insertAdjacentElement('afterend', line);
            header.setAttribute('data-lampac-torrent-added', '1');

            $(line).find('.anixart-lampac-torrent-button').on('hover:enter', function () {
                var movie = {
                    title: title,
                    original_title: original || title,
                    original_name: original || title,
                    name: title,
                    year: year,
                    original_language: 'ja'
                };

                Lampa.Activity.push({
                    url: '',
                    title: 'Торренты — ' + title,
                    component: 'lampac',
                    movie: movie,
                    search: title,
                    search_one: title,
                    search_two: original || title,
                    page: 1,
                    // Force Lampac to open its PidTor torrent parser, not a regular online source.
                    lampac_custom_select: 'pidtor'
                });
            });
        }

        function scan() {
            document.querySelectorAll('.full-start-new').forEach(addButton);
        }

        scan();
        if (window.MutationObserver && document.body) {
            var observer = new MutationObserver(scan);
            observer.observe(document.body, { childList: true, subtree: true });
        }
        return true;
    }

    function wait() {
        var tries = 0;
        var timer = setInterval(function () {
            tries++;
            if (install() || tries >= 60) clearInterval(timer);
        }, 500);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', wait);
    } else {
        wait();
    }
})();
