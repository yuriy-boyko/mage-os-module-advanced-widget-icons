/**
 * A slide-out with a grid of icons, a search and a filter by set. It knows nothing about widgets: the options say where
 * the icons come from and what happens with the chosen one.
 */
define([
    'jquery',
    'mage/translate',
    'MageOS_AdvancedWidgetIcons/js/icon-source',
    'Magento_Ui/js/modal/modal'
], function ($, $t, source) {
    'use strict';

    // icons drawn at once; more when the end of the grid comes near
    var STEP = 240;

    /**
     * How well an icon matches: 0 is best, -1 is not at all
     *
     * @param {Object} icon
     * @param {String[]} words
     * @returns {Number}
     */
    function rank(icon, words) {
        var file = icon.name.toLowerCase().split('/').pop(),
            result = 0,
            isFound = words.every(function (word) {
                var position = (' ' + file.replace(/[-_]/g, ' ')).indexOf(' ' + word),
                    isTag;

                if (position === 0) {
                    return true;
                }
                if (position > 0 || icon.name.toLowerCase().indexOf(word) !== -1) {
                    result = Math.max(result, 1);

                    return true;
                }
                isTag = icon.tags.some(function (tag) {
                    return tag.toLowerCase().indexOf(word) !== -1;
                });
                result = Math.max(result, 2);

                return isTag;
            });

        if (isFound && file === words.join('-')) {
            return -0.5;
        }

        return isFound ? result : -1;
    }

    /**
     * @param {Object[]} icons
     * @param {String} text
     * @returns {Object[]} the icons found, the best first
     */
    function search(icons, text) {
        var words = text.toLowerCase().split(/[\s\-_\/]+/).filter(Boolean);

        if (!words.length) {
            return icons;
        }

        return icons.map(function (icon, index) {
            return {icon: icon, index: index, rank: rank(icon, words)};
        }).filter(function (found) {
            return found.rank !== -1;
        }).sort(function (a, b) {
            return a.rank - b.rank || a.index - b.index;
        }).map(function (found) {
            return found.icon;
        });
    }

    /**
     * @param {Object} options
     * @param {Object[]} options.sets {code, label} of the sets to choose from
     * @param {String} options.defaultSet code of the set shown first, empty for all
     * @param {Function} options.load gives a promise of the icons of a set (its code), or of all when there are no sets
     * @param {Function} options.selected gives the name of the icon chosen now
     * @param {Function} options.apply called with the chosen icon
     * @returns {Function} opens the slide-out; its argument is the element that gets the focus back
     */
    return function (options) {
        var $dialog = null,
            $opener = $(),
            $search, $set, $note, $grid,
            // the icons found, and how many of them are drawn
            found = [],
            drawn = 0,
            // an answer that comes after another set was chosen, or after closing, is not shown
            current = 0,
            icons = [];

        /**
         * @param {Object} icon
         * @returns {HTMLElement}
         */
        function createButton(icon) {
            var themes = icon.themes.length ? $t('Only in: %1').replace('%1', icon.themes.join(', ')) : '';

            return $('<button type="button" class="mageos-icon-choice" tabindex="-1"></button>')
                .attr({title: themes ? icon.name + '\n' + themes : icon.name, 'data-icon': icon.name})
                .attr('aria-pressed', icon.name === options.selected() ? 'true' : 'false')
                .append(source.image(icon), $('<span></span>').text(icon.name.split('/').pop()),
                    themes ? $('<small></small>').text(themes) : null)[0];
        }

        /**
         * Draws the next icons
         */
        function drawMore() {
            $grid.append(found.slice(drawn, drawn + STEP).map(createButton));
            drawn = Math.min(drawn + STEP, found.length);
        }

        /**
         * Draws more until the visible part of the slide-out is full
         */
        function fill() {
            var scroller = $grid.closest('.modal-inner-wrap')[0] || document.documentElement;

            while (drawn < found.length && $grid.is(':visible')
                && $grid[0].getBoundingClientRect().bottom < scroller.getBoundingClientRect().bottom + 600) {
                drawMore();
            }
        }

        /**
         * Shows what the search finds
         */
        function showFound() {
            var first;

            found = search(icons, String($search.val()));
            drawn = 0;
            $grid.empty();
            $note.text(found.length ? $t('%1 icons').replace('%1', found.length) : $t('No icons found.'));
            drawMore();
            fill();
            // one icon can be reached with the Tab key, the others with the arrow keys
            first = $grid.children('[aria-pressed="true"]')[0] || $grid.children()[0];
            $(first).attr('tabindex', 0);
        }

        /**
         * Loads the icons of the chosen set, or of all
         */
        function load() {
            var request = ++current,
                chosen = String($set.val() || ''),
                codes = options.sets.map(function (set) {
                    return set.code;
                }).filter(function (code) {
                    return !chosen || code === chosen;
                }),
                requests = options.sets.length ? codes.map(options.load) : [options.load()];

            $grid.empty();
            $note.text($t('Loading...'));
            $.when.apply($, requests).done(function () {
                if (request === current) {
                    icons = Array.prototype.concat.apply([], arguments);
                    showFound();
                }
            }).fail(function () {
                if (request === current) {
                    icons = found = [];
                    $note.text($t('The icons could not be loaded.'));
                }
            });
        }

        /**
         * Moves the focus in the grid with the arrow keys
         *
         * @param {jQuery.Event} event
         */
        function moveFocus(event) {
            var $choices = $grid.children(),
                index = $choices.index(event.currentTarget),
                top = $choices[0].offsetTop,
                columns = $choices.filter(function () {
                    return this.offsetTop === top;
                }).length,
                steps = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns},
                target;

            if (event.key === 'Home') {
                target = 0;
            } else if (event.key === 'End') {
                target = $choices.length - 1;
            } else if (steps[event.key]) {
                target = index + steps[event.key];
            } else {
                return;
            }
            event.preventDefault();
            if (target >= $choices.length && drawn < found.length) {
                drawMore();
                $choices = $grid.children();
            }
            if ($choices[target]) {
                $choices.attr('tabindex', -1);
                $choices.eq(target).attr('tabindex', 0).trigger('focus');
            }
        }

        /**
         * Creates the slide-out once
         */
        function createDialog() {
            var timer;

            $search = $('<input type="search" class="admin__control-text mageos-icon-search">')
                .attr({placeholder: $t('Search icons'), 'aria-label': $t('Search icons')})
                .on('input', function () {
                    clearTimeout(timer);
                    timer = setTimeout(showFound, 120);
                });
            $set = $('<select class="admin__control-select mageos-icon-set"></select>')
                .attr('aria-label', $t('Icon set'))
                .append($('<option value=""></option>').text($t('All sets')), options.sets.map(function (set) {
                    return $('<option></option>').val(set.code).text(set.label);
                }))
                .val(options.defaultSet)
                .toggle(options.sets.length > 1)
                .on('change', load);
            $note = $('<p class="mageos-icon-note" aria-live="polite"></p>');
            $grid = $('<div class="mageos-icon-grid" role="group"></div>').attr('aria-label', $t('Icons'))
                .on('click', '.mageos-icon-choice', function () {
                    var name = $(this).attr('data-icon');

                    options.apply(found.filter(function (icon) {
                        return icon.name === name;
                    })[0]);
                    $dialog.modal('closeModal');
                })
                .on('keydown', '.mageos-icon-choice', moveFocus);
            $dialog = $('<div class="mageos-icon-picker"></div>')
                .append($('<div class="mageos-icon-filter"></div>').append($search, $set), $note, $grid);
            $dialog.modal({
                type: 'slide',
                title: $t('Select Icon'),
                responsive: true,
                innerScroll: true,
                buttons: [],
                opened: function () {
                    fill();
                    $search.trigger('focus');
                },
                closed: function () {
                    current++;
                    $grid.empty();
                    $opener.trigger('focus');
                }
            });
            // the part that scrolls differs between the admin themes; scroll events don't bubble, but can be captured
            $dialog.closest('.modal-slide')[0].addEventListener('scroll', fill, true);
        }

        return function (opener) {
            $opener = $(opener);
            if (!$dialog) {
                createDialog();
            }
            $search.val('');
            load();
            $dialog.modal('openModal');
        };
    };
});
